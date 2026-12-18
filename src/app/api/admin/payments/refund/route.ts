import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { releaseBookedReservation, releaseHold } from "@/lib/inventory-engine";
import { RefundPaymentSchema } from "@/lib/validations/admin";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const json = await req.json();
    const parsed = RefundPaymentSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid refund payload", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { bookingId, paymentId, refundAmount, refundReason, status } = parsed.data;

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

    // 1. If booking was confirmed, safely restore booked inventory to available
    if (booking.status === "CONFIRMED") {
      const sY = booking.checkInDate.getUTCFullYear();
      const sM = String(booking.checkInDate.getUTCMonth() + 1).padStart(2, "0");
      const sD = String(booking.checkInDate.getUTCDate()).padStart(2, "0");
      const eY = booking.checkOutDate.getUTCFullYear();
      const eM = String(booking.checkOutDate.getUTCMonth() + 1).padStart(2, "0");
      const eD = String(booking.checkOutDate.getUTCDate()).padStart(2, "0");
      await releaseBookedReservation(
        booking.roomId,
        `${sY}-${sM}-${sD}`,
        `${eY}-${eM}-${eD}`,
        booking.roomCount
      ).catch((err) => console.error("Failed to release booked inventory on refund:", err));
    } else if (booking.holdToken) {
      await releaseHold(booking.holdToken).catch((err) =>
        console.error("Failed to release hold on refund:", err)
      );
    }

    // 2. Update Payment record
    const payment = await db.payment.findFirst({
      where: { bookingId: booking.id },
      orderBy: { createdAt: "desc" },
    });

    const refundStatus = status || "REFUNDED";

    let updatedPayment;
    if (payment) {
      updatedPayment = await db.payment.update({
        where: { id: payment.id },
        data: {
          status: refundStatus,
          refundAmount,
          refundReason,
          refundedAt: new Date(),
          internalNotes: payment.internalNotes
            ? `${payment.internalNotes}\n[Refund recorded by ${adminUser.name}]: ₹${refundAmount} - ${refundReason}`
            : `[Refund recorded by ${adminUser.name}]: ₹${refundAmount} - ${refundReason}`,
        },
      });
    } else {
      updatedPayment = await db.payment.create({
        data: {
          bookingId: booking.id,
          bookingCode: booking.bookingCode,
          amount: booking.grandTotal,
          paymentMethod: booking.paymentMethod || "UPI_TRANSFER",
          status: refundStatus,
          refundAmount,
          refundReason,
          refundedAt: new Date(),
        },
      });
    }

    // 3. Update Booking to CANCELLED and REFUNDED
    const updatedBooking = await db.booking.update({
      where: { id: booking.id },
      data: {
        status: "CANCELLED",
        paymentStatus: refundStatus,
      },
    });

    // 4. Create immutable audit log
    await createAuditLog({
      adminId: adminUser.id,
      adminEmail: adminUser.email,
      adminName: adminUser.name,
      action: "PAYMENT_REFUNDED",
      entityType: "Payment",
      entityId: updatedPayment.id,
      details: {
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        refundAmount,
        refundReason,
        status: refundStatus,
      },
      note: `Refund of ₹${refundAmount} recorded by ${adminUser.name}: ${refundReason}`,
    });

    return NextResponse.json({
      success: true,
      message: `Refund of ₹${refundAmount} recorded successfully.`,
      booking: updatedBooking,
      payment: updatedPayment,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to process refund", details: String(error) },
      { status: 500 }
    );
  }
}
