import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { consumeHold, getNightsList, withTransactionRetry } from "@/lib/inventory-engine";
import { VerifyPaymentSchema } from "@/lib/validations/admin";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const json = await req.json();
    const parsed = VerifyPaymentSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid payment verification payload", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { bookingId, paymentId, transactionRef, internalNotes } = parsed.data;

    if (!bookingId && !paymentId) {
      return NextResponse.json(
        { success: false, error: "Either bookingId or paymentId is required." },
        { status: 400 }
      );
    }

    // Retrieve booking
    const booking = await db.booking.findFirst({
      where: {
        OR: [
          ...(bookingId ? [{ id: bookingId }, { bookingCode: bookingId }] : []),
          ...(paymentId ? [{ payments: { some: { id: paymentId } } }] : []),
        ],
      },
      include: {
        payments: true,
        hotel: true,
        room: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ success: false, error: "Booking record not found." }, { status: 404 });
    }

    // Idempotency: If already verified and confirmed
    if (booking.paymentStatus === "PAYMENT_VERIFIED" && booking.status === "CONFIRMED") {
      return NextResponse.json({
        success: true,
        message: "Payment is already verified and booking is confirmed.",
        booking,
      });
    }

    const adminUser = auth.adminUser!;

    // 1. Atomically convert room inventory hold to booked reservation
    let holdConsumed = false;
    if (booking.holdToken) {
      const holdRes = await consumeHold(booking.holdToken);
      if (holdRes.success) {
        holdConsumed = true;
      }
    }

    // 1.5 If hold wasn't consumed (e.g. hold expired before payment was verified), book directly with row locks
    if (!holdConsumed) {
      const sY = booking.checkInDate.getUTCFullYear();
      const sM = String(booking.checkInDate.getUTCMonth() + 1).padStart(2, "0");
      const sD = String(booking.checkInDate.getUTCDate()).padStart(2, "0");
      const eY = booking.checkOutDate.getUTCFullYear();
      const eM = String(booking.checkOutDate.getUTCMonth() + 1).padStart(2, "0");
      const eD = String(booking.checkOutDate.getUTCDate()).padStart(2, "0");
      const nightsList = getNightsList(`${sY}-${sM}-${sD}`, `${eY}-${eM}-${eD}`);

      await withTransactionRetry(async (tx) => {
        for (const dateStr of nightsList) {
          const invId = `inv-${booking.roomId}-${dateStr}`;
          const rows = await tx.$queryRaw<
            { id: string; totalInventory: number; bookedCount: number; heldCount: number; availableCount: number }[]
          >`
            SELECT "id", "totalInventory", "bookedCount", "heldCount", "availableCount"
            FROM room_inventory
            WHERE "id" = ${invId}
            FOR UPDATE;
          `;

          if (rows.length > 0) {
            const row = rows[0];
            const newBooked = row.bookedCount + booking.roomCount;
            const newAvail = Math.max(0, row.totalInventory - newBooked - row.heldCount);
            await tx.roomInventory.update({
              where: { id: row.id },
              data: {
                bookedCount: newBooked,
                availableCount: newAvail,
              },
            });
          }
        }
      });
    }

    // 2. Update or create Payment record
    const refToUse = transactionRef || booking.paymentReference || `MANUAL-VERIFY-${Date.now()}`;
    const payment = await db.payment.findFirst({
      where: { bookingId: booking.id },
      orderBy: { createdAt: "desc" },
    });

    let updatedPayment;
    if (payment) {
      updatedPayment = await db.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAYMENT_VERIFIED",
          transactionRef: refToUse,
          verifiedAt: new Date(),
          verifiedBy: adminUser.name,
          internalNotes: internalNotes
            ? (payment.internalNotes ? `${payment.internalNotes}\n${internalNotes}` : internalNotes)
            : payment.internalNotes,
        },
      });
    } else {
      updatedPayment = await db.payment.create({
        data: {
          bookingId: booking.id,
          bookingCode: booking.bookingCode,
          amount: booking.grandTotal,
          paymentMethod: booking.paymentMethod || "UPI_TRANSFER",
          transactionRef: refToUse,
          status: "PAYMENT_VERIFIED",
          verifiedAt: new Date(),
          verifiedBy: adminUser.name,
          internalNotes: internalNotes || null,
        },
      });
    }

    // 3. Update Booking to CONFIRMED and PAYMENT_VERIFIED
    const updatedBooking = await db.booking.update({
      where: { id: booking.id },
      data: {
        paymentStatus: "PAYMENT_VERIFIED",
        status: "CONFIRMED",
        paymentReference: refToUse,
        verifiedAt: new Date(),
        verifiedBy: adminUser.name,
      },
      include: {
        hotel: true,
        room: true,
        payments: true,
      },
    });

    // 4. Create immutable audit log
    await createAuditLog({
      adminId: adminUser.id,
      adminEmail: adminUser.email,
      adminName: adminUser.name,
      action: "PAYMENT_VERIFIED",
      entityType: "Payment",
      entityId: updatedPayment.id,
      details: {
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        amount: booking.grandTotal,
        transactionRef: refToUse,
        holdConsumed,
      },
      note: `Payment manually verified and booking confirmed by ${adminUser.name}`,
    });

    return NextResponse.json({
      success: true,
      message: "Payment successfully verified and booking reservation confirmed.",
      booking: updatedBooking,
      payment: updatedPayment,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to verify payment", details: String(error) },
      { status: 500 }
    );
  }
}
