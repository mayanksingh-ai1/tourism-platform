import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { releaseHold, consumeHold, releaseBookedReservation } from "@/lib/inventory-engine";
import { UpdateBookingAdminSchema } from "@/lib/validations/admin";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { id } = await params;

    const booking = await db.booking.findFirst({
      where: {
        OR: [{ id }, { bookingCode: id }],
      },
      include: {
        hotel: true,
        room: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
          },
        },
        services: {
          include: {
            service: true,
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 });
    }

    // Check inventory hold status if token exists
    let holdRecord = null;
    if (booking.holdToken) {
      holdRecord = await db.inventoryHold.findUnique({
        where: { holdToken: booking.holdToken },
      });
    }

    // Retrieve audit history for this booking
    const auditLogs = await db.auditLog.findMany({
      where: {
        entityType: "Booking",
        entityId: booking.id,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      booking,
      holdRecord,
      auditLogs,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to retrieve booking details", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { id } = await params;
    const json = await req.json();

    const result = UpdateBookingAdminSchema.safeParse(json);
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for booking operational update",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const booking = await db.booking.findFirst({
      where: {
        OR: [{ id }, { bookingCode: id }],
      },
    });

    if (!booking) {
      return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 });
    }

    // STRICT BUSINESS RULE: Booking cannot become CONFIRMED without PAYMENT_VERIFIED
    if (result.data.status === "CONFIRMED" && booking.paymentStatus !== "PAYMENT_VERIFIED") {
      return NextResponse.json(
        {
          success: false,
          error: "Strict Business Rule: Booking cannot become CONFIRMED without PAYMENT_VERIFIED in Phase 8. Please verify payment first.",
        },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    const adminUser = auth.adminUser!;
    const timestampStr = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

    // Handle admin internal note addition
    if (result.data.adminNote) {
      const formattedNote = `[${timestampStr} - ${adminUser.name} (${adminUser.role})]: ${result.data.adminNote}`;
      updateData.adminNotes = booking.adminNotes
        ? `${booking.adminNotes}\n\n${formattedNote}`
        : formattedNote;
    }

    // Handle operational status transition
    if (result.data.status && result.data.status !== booking.status) {
      // Role check for high-impact mutations
      if (
        (result.data.status === "CONFIRMED" || result.data.status === "CANCELLED") &&
        adminUser.role === "STAFF"
      ) {
        return NextResponse.json(
          { success: false, error: "Minimum ADMIN role required to confirm or cancel bookings." },
          { status: 403 }
        );
      }

      updateData.status = result.data.status;

      // When confirming: atomically consume hold to convert heldCount -> bookedCount
      if (result.data.status === "CONFIRMED") {
        if (booking.holdToken) {
          try {
            await consumeHold(booking.holdToken);
          } catch (err) {
            console.error("Failed to consume hold on admin confirmation:", err);
          }
        }
      }

      // If booking is cancelled: release inventory
      if (result.data.status === "CANCELLED") {
        if (booking.status === "CONFIRMED") {
          // Release booked inventory back to available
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
          ).catch((err) => console.error("Failed to release booked inventory:", err));
        } else if (booking.holdToken) {
          await releaseHold(booking.holdToken).catch((err) =>
            console.error("Failed to release hold on admin cancellation:", err)
          );
        }
      }

      // If booking is rejected: release hold if active
      if (result.data.status === "REJECTED" && booking.holdToken) {
        await releaseHold(booking.holdToken).catch((err) =>
          console.error("Failed to release hold on rejection:", err)
        );
      }
    }

    if (result.data.rejectionReason) {
      updateData.rejectionReason = result.data.rejectionReason;
    }

    const updatedBooking = await db.booking.update({
      where: { id: booking.id },
      data: updateData,
    });

    await createAuditLog({
      adminId: adminUser.id,
      adminEmail: adminUser.email,
      adminName: adminUser.name,
      action: "BOOKING_UPDATE",
      entityType: "Booking",
      entityId: booking.id,
      details: {
        previousStatus: booking.status,
        newStatus: result.data.status || booking.status,
        noteAdded: !!result.data.adminNote,
      },
      note: result.data.adminNote
        ? `Added internal note and updated status to ${result.data.status || booking.status}`
        : `Updated status from ${booking.status} to ${result.data.status}`,
    });

    return NextResponse.json({
      success: true,
      message: "Booking updated successfully",
      booking: updatedBooking,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update booking", details: String(error) },
      { status: 500 }
    );
  }
}
