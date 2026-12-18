import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { UpdateHotelSchema } from "@/lib/validations/admin";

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
    const hotel = await db.hotel.findUnique({
      where: { id },
      include: {
        rooms: true,
        _count: { select: { bookings: true } },
      },
    });

    if (!hotel) {
      return NextResponse.json({ success: false, error: "Hotel not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, hotel });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch hotel details", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { id } = await params;
    const json = await req.json();
    const result = UpdateHotelSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for hotel update",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const currentHotel = await db.hotel.findUnique({ where: { id } });
    if (!currentHotel) {
      return NextResponse.json({ success: false, error: "Hotel not found" }, { status: 404 });
    }

    const updated = await db.hotel.update({
      where: { id },
      data: result.data,
    });

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "HOTEL_UPDATE",
        entityType: "Hotel",
        entityId: updated.id,
        details: { before: { name: currentHotel.name, isActive: currentHotel.isActive }, after: result.data },
        note: `Updated hotel "${updated.name}".`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Hotel updated successfully.",
      hotel: updated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update hotel", details: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdminApiAuth(req, "SUPER_ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { id } = await params;
    const hotel = await db.hotel.findUnique({
      where: { id },
      include: { _count: { select: { bookings: true } } },
    });

    if (!hotel) {
      return NextResponse.json({ success: false, error: "Hotel not found" }, { status: 404 });
    }

    // Safe archival / soft-deactivation: Never permanently delete hotels with booking history
    const deactivated = await db.hotel.update({
      where: { id },
      data: { isActive: false },
    });

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "HOTEL_DEACTIVATE",
        entityType: "Hotel",
        entityId: id,
        details: { previousActive: hotel.isActive, bookingCount: hotel._count.bookings },
        note: `Deactivated hotel "${hotel.name}" (Safe archival; preserved ${hotel._count.bookings} booking references).`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Hotel "${hotel.name}" has been safely deactivated to preserve historical reservations.`,
      hotel: deactivated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to deactivate hotel", details: String(error) },
      { status: 500 }
    );
  }
}
