import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);

    const [
      totalBookings,
      todaysEnquiries,
      pendingEnquiries,
      paymentPending,
      paymentReported,
      paymentVerified,
      confirmedBookings,
      cancelledBookings,
      totalHotels,
      activeHotels,
      activeRooms,
      activeServices,
      totalCustomers,
      recentBookings,
      recentAuditLogs,
    ] = await Promise.all([
      db.booking.count(),
      db.booking.count({ where: { createdAt: { gte: todayMidnight } } }),
      db.booking.count({ where: { status: "ENQUIRY_RECEIVED" } }),
      db.booking.count({ where: { paymentStatus: "NOT_RECEIVED" } }),
      db.booking.count({ where: { paymentStatus: "PAYMENT_REPORTED" } }),
      db.booking.count({ where: { paymentStatus: "PAYMENT_VERIFIED" } }),
      db.booking.count({ where: { status: "CONFIRMED" } }),
      db.booking.count({ where: { status: "CANCELLED" } }),
      db.hotel.count(),
      db.hotel.count({ where: { isActive: true } }),
      db.room.count({ where: { isActive: true } }),
      db.service.count({ where: { isActive: true } }),
      db.user.count({ where: { role: "CUSTOMER" } }),
      db.booking.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: {
          hotel: { select: { name: true, destination: true } },
          room: { select: { name: true } },
        },
      }),
      db.auditLog.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        totalBookings,
        todaysEnquiries,
        pendingEnquiries,
        awaitingPayment: paymentPending,
        paymentPending,
        paymentReported,
        paymentVerified,
        confirmedBookings,
        cancelledBookings,
        totalHotels,
        activeHotels,
        activeRooms,
        activeServices,
        totalCustomers,
      },
      recentBookings,
      recentAuditLogs,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to load admin overview metrics", details: String(error) },
      { status: 500 }
    );
  }
}
