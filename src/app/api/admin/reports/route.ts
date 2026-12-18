import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { searchParams } = new URL(req.url);
    const from = searchParams.get("from")?.trim();
    const to = searchParams.get("to")?.trim();
    const isCsvExport = searchParams.get("export") === "csv";

    const where: Prisma.BookingWhereInput = {};
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to + "T23:59:59.999Z");
    }

    // Retrieve all matching bookings with relations
    const bookings = await db.booking.findMany({
      where,
      include: {
        hotel: { select: { name: true, destination: true } },
        room: { select: { name: true, type: true } },
        services: {
          include: {
            service: { select: { name: true, category: true } },
          },
        },
        payments: {
          select: { status: true, amount: true, transactionRef: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Handle CSV Export
    if (isCsvExport) {
      const headers = [
        "Booking Code",
        "Guest Name",
        "Guest Email",
        "Guest Phone",
        "Destination",
        "Hotel",
        "Room Tier",
        "Check-In Date",
        "Check-Out Date",
        "Nights",
        "Room Count",
        "Grand Total (INR)",
        "Booking Status",
        "Payment Status",
        "Payment UTR",
        "Enquiry Date",
      ];

      const csvRows = [headers.join(",")];

      for (const b of bookings) {
        const checkIn = b.checkInDate.toISOString().split("T")[0];
        const checkOut = b.checkOutDate.toISOString().split("T")[0];
        const created = b.createdAt.toISOString().split("T")[0];
        const paymentRef = b.paymentReference || "";

        const row = [
          `"${b.bookingCode}"`,
          `"${b.guestName.replace(/"/g, '""')}"`,
          `"${b.guestEmail}"`,
          `"${b.guestPhone}"`,
          `"${b.hotel.destination}"`,
          `"${b.hotel.name.replace(/"/g, '""')}"`,
          `"${b.room.name.replace(/"/g, '""')}"`,
          `"${checkIn}"`,
          `"${checkOut}"`,
          b.nights,
          b.roomCount,
          b.grandTotal,
          `"${b.status}"`,
          `"${b.paymentStatus}"`,
          `"${paymentRef}"`,
          `"${created}"`,
        ];

        csvRows.push(row.join(","));
      }

      const csvContent = csvRows.join("\n");
      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="kashivindhya-bookings-report-${Date.now()}.csv"`,
        },
      });
    }

    // Compute Aggregations
    // 1. Destination-wise breakdown
    const destinationStats: Record<string, { count: number; totalRevenue: number; confirmedCount: number }> = {
      VARANASI: { count: 0, totalRevenue: 0, confirmedCount: 0 },
      MIRZAPUR: { count: 0, totalRevenue: 0, confirmedCount: 0 },
    };

    // 2. Hotel-wise breakdown
    const hotelStats: Record<string, { count: number; revenue: number; destination: string }> = {};

    // 3. Status breakdown
    const statusCounts: Record<string, number> = {
      ENQUIRY_RECEIVED: 0,
      PAYMENT_PENDING: 0,
      PAYMENT_VERIFIED: 0,
      CONFIRMED: 0,
      CANCELLED: 0,
      REJECTED: 0,
    };

    // 4. Payment status breakdown
    const paymentStatusCounts: Record<string, number> = {
      NOT_RECEIVED: 0,
      PAYMENT_REPORTED: 0,
      PAYMENT_VERIFIED: 0,
      PAYMENT_REJECTED: 0,
      REFUND_PENDING: 0,
      REFUNDED: 0,
    };

    // 5. Popularity of optional services
    const servicePopularity: Record<string, { name: string; category: string; count: number; revenue: number }> = {};

    // 6. Monthly trend (last 6 months)
    const monthlyStats: Record<string, { month: string; count: number; revenue: number }> = {};

    let totalRevenue = 0;
    let confirmedRevenue = 0;

    for (const b of bookings) {
      // Destination
      const dest = b.hotel.destination;
      if (destinationStats[dest]) {
        destinationStats[dest].count++;
        destinationStats[dest].totalRevenue += b.grandTotal;
        if (b.status === "CONFIRMED") {
          destinationStats[dest].confirmedCount++;
        }
      }

      // Hotel
      if (!hotelStats[b.hotel.name]) {
        hotelStats[b.hotel.name] = { count: 0, revenue: 0, destination: dest };
      }
      hotelStats[b.hotel.name].count++;
      hotelStats[b.hotel.name].revenue += b.grandTotal;

      // Status
      statusCounts[b.status] = (statusCounts[b.status] || 0) + 1;

      // Payment Status
      paymentStatusCounts[b.paymentStatus] = (paymentStatusCounts[b.paymentStatus] || 0) + 1;

      // Totals
      totalRevenue += b.grandTotal;
      if (b.status === "CONFIRMED") {
        confirmedRevenue += b.grandTotal;
      }

      // Services
      if (b.services) {
        for (const item of b.services) {
          const sName = item.service.name;
          if (!servicePopularity[sName]) {
            servicePopularity[sName] = {
              name: sName,
              category: item.service.category,
              count: 0,
              revenue: 0,
            };
          }
          servicePopularity[sName].count += item.quantity;
          servicePopularity[sName].revenue += item.totalPrice;
        }
      }

      // Monthly
      const monthKey = b.createdAt.toISOString().slice(0, 7); // YYYY-MM
      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { month: monthKey, count: 0, revenue: 0 };
      }
      monthlyStats[monthKey].count++;
      monthlyStats[monthKey].revenue += b.grandTotal;
    }

    return NextResponse.json({
      success: true,
      totalBookings: bookings.length,
      totalRevenue,
      confirmedRevenue,
      destinationStats,
      hotelStats: Object.entries(hotelStats).map(([name, data]) => ({ name, ...data })),
      statusCounts,
      paymentStatusCounts,
      servicePopularity: Object.values(servicePopularity).sort((a, b) => b.count - a.count),
      monthlyStats: Object.values(monthlyStats).sort((a, b) => a.month.localeCompare(b.month)),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to generate reports", details: String(error) },
      { status: 500 }
    );
  }
}
