import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, isAdminRole, createAuditLog } from "@/lib/auth";
import { releaseHold } from "@/lib/inventory-engine";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;
    const sessionUser = await getSessionUser(req);

    const booking = await db.booking.findFirst({
      where: {
        OR: [{ id: bookingId }, { bookingCode: bookingId }],
      },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            slug: true,
            landmark: true,
            destination: true,
            featuredImage: true,
            address: true,
            contactPhone: true,
          },
        },
        room: {
          select: {
            id: true,
            name: true,
            type: true,
            bedConfig: true,
            hasAc: true,
            hasAttachedBathroom: true,
          },
        },
        services: {
          include: {
            service: {
              select: {
                id: true,
                name: true,
                category: true,
                pricingUnit: true,
                pricingType: true,
              },
            },
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Booking enquiry not found" },
        { status: 404 }
      );
    }

    // Authorization & Ownership Verification
    if (booking.userId) {
      const isOwner = sessionUser && sessionUser.id === booking.userId;
      const isAdmin = sessionUser && isAdminRole(sessionUser.role);

      if (!isOwner && !isAdmin) {
        return NextResponse.json(
          {
            success: false,
            error: "Forbidden: You are not authorized to view this booking.",
          },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      booking,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to retrieve booking", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;
    const sessionUser = await getSessionUser(req);

    if (!sessionUser) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Sign in to manage your booking" },
        { status: 401 }
      );
    }

    const booking = await db.booking.findFirst({
      where: {
        OR: [{ id: bookingId }, { bookingCode: bookingId }],
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, error: "Booking not found" },
        { status: 404 }
      );
    }

    // Ownership check
    const isOwner = booking.userId === sessionUser.id;
    const isAdmin = isAdminRole(sessionUser.role);
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { success: false, error: "Forbidden: You do not own this booking" },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));

    // Customer manual payment reporting workflow
    if (body.action === "REPORT_PAYMENT" || body.transactionRef) {
      const transactionRef = String(body.transactionRef || "").trim();
      const paymentMethod = String(body.paymentMethod || "UPI_TRANSFER").trim();

      if (!transactionRef) {
        return NextResponse.json(
          { success: false, error: "Transaction reference / UTR number is required." },
          { status: 400 }
        );
      }

      if (booking.status === "CONFIRMED") {
        return NextResponse.json(
          { success: false, error: "Payment is already verified and booking is confirmed." },
          { status: 400 }
        );
      }

      const updatedBooking = await db.booking.update({
        where: { id: booking.id },
        data: {
          paymentStatus: "PAYMENT_REPORTED",
          paymentReference: transactionRef,
          paymentMethod,
          paymentReportedAt: new Date(),
        },
      });

      // Update or create payment record
      await db.payment.create({
        data: {
          bookingId: booking.id,
          bookingCode: booking.bookingCode,
          amount: booking.grandTotal,
          paymentMethod,
          transactionRef,
          status: "PAYMENT_REPORTED",
          reportedAt: new Date(),
        },
      });

      await createAuditLog({
        adminId: sessionUser.id,
        adminEmail: sessionUser.email,
        adminName: sessionUser.name,
        action: "CUSTOMER_PAYMENT_REPORTED",
        entityType: "Booking",
        entityId: booking.id,
        details: { transactionRef, paymentMethod, amount: booking.grandTotal },
        note: `Customer reported manual payment with UTR ${transactionRef}`,
      });

      return NextResponse.json({
        success: true,
        message: "Payment reported successfully. Admin will manually verify before confirming.",
        booking: updatedBooking,
      });
    }

    // Cancellation workflow
    if (booking.status === "CONFIRMED") {
      return NextResponse.json(
        {
          success: false,
          error: "Confirmed bookings cannot be cancelled directly. Please contact our concierge desk.",
        },
        { status: 400 }
      );
    }

    if (booking.status === "CANCELLED") {
      return NextResponse.json(
        { success: false, error: "This booking is already cancelled." },
        { status: 400 }
      );
    }

    // Safe release of temporary inventory hold if active
    if (booking.holdToken) {
      try {
        await releaseHold(booking.holdToken);
      } catch {
        // Logged release
      }
    }

    const updated = await db.booking.update({
      where: { id: booking.id },
      data: {
        status: "CANCELLED",
      },
    });

    await createAuditLog({
      adminId: sessionUser.id,
      adminEmail: sessionUser.email,
      adminName: sessionUser.name,
      action: "BOOKING_CANCELLED",
      entityType: "Booking",
      entityId: booking.id,
      details: { previousStatus: booking.status },
      note: isOwner ? "Booking cancelled by customer" : "Booking cancelled by administrator",
    });

    return NextResponse.json({
      success: true,
      message: "Booking enquiry cancelled successfully.",
      booking: updated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update booking", details: String(error) },
      { status: 500 }
    );
  }
}
