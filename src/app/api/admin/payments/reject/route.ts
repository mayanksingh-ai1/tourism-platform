import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { releaseHold } from "@/lib/inventory-engine";
import { RejectPaymentSchema } from "@/lib/validations/admin";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const json = await req.json();
    const parsed = RejectPaymentSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid payment rejection payload", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { bookingId, paymentId, rejectionReason } = parsed.data;

    if (!bookingId && !paymentId) {
      return NextResponse.json(
        { success: false, error: "Either bookingId or paymentId is required." },
        { status: 400 }
      );
    }

    const booking = await db.booking.findFirst({
      where: {
        OR: [
          ...(bookingId ? [{ id: bookingId }, { bookingCode: bookingId }] : []),
          ...(paymentId ? [{ payments: { some: { id: paymentId } } }] : []),
        ],
      },
      include: {
        payments: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ success: false, error: "Booking record not found." }, { status: 404 });
    }

    const adminUser = auth.adminUser!;

    // 1. Release hold if active
    if (booking.holdToken) {
      try {
        await releaseHold(booking.holdToken);
      } catch (err) {
        console.error("Failed to release hold on payment rejection:", err);
      }
    }

    // 2. Update Payment record
    const payment = await db.payment.findFirst({
      where: { bookingId: booking.id },
      orderBy: { createdAt: "desc" },
    });

    let updatedPayment;
    if (payment) {
      updatedPayment = await db.payment.update({
        where: { id: payment.id },
        data: {
          status: "PAYMENT_REJECTED",
          rejectionReason,
          internalNotes: payment.internalNotes
            ? `${payment.internalNotes}\n[Rejected by ${adminUser.name}]: ${rejectionReason}`
            : `[Rejected by ${adminUser.name}]: ${rejectionReason}`,
        },
      });
    } else {
      updatedPayment = await db.payment.create({
        data: {
          bookingId: booking.id,
          bookingCode: booking.bookingCode,
          amount: booking.grandTotal,
          paymentMethod: booking.paymentMethod || "UPI_TRANSFER",
          status: "PAYMENT_REJECTED",
          rejectionReason,
        },
      });
    }

    // 3. Update Booking
    const updatedBooking = await db.booking.update({
      where: { id: booking.id },
      data: {
        paymentStatus: "PAYMENT_REJECTED",
        status: "REJECTED",
        rejectionReason,
      },
    });

    // 4. Create immutable audit log
    await createAuditLog({
      adminId: adminUser.id,
      adminEmail: adminUser.email,
      adminName: adminUser.name,
      action: "PAYMENT_REJECTED",
      entityType: "Payment",
      entityId: updatedPayment.id,
      details: {
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        rejectionReason,
      },
      note: `Payment rejected by ${adminUser.name}: ${rejectionReason}`,
    });

    return NextResponse.json({
      success: true,
      message: "Payment successfully rejected with reason recorded.",
      booking: updatedBooking,
      payment: updatedPayment,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to reject payment", details: String(error) },
      { status: 500 }
    );
  }
}
