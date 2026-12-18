import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { CreateRoomSchema, UpdateRoomSchema } from "@/lib/validations/admin";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { searchParams } = new URL(req.url);
    const hotelId = searchParams.get("hotelId");

    const where: Record<string, unknown> = {};
    if (hotelId) {
      where.hotelId = hotelId;
    }

    const rooms = await db.room.findMany({
      where,
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            destination: true,
          },
        },
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      count: rooms.length,
      rooms,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch rooms", details: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const body = await req.json();
    // Normalize body if nested under { hotelId, room } (for backward compatibility)
    const normalized = body.room ? { ...body.room, hotelId: body.hotelId } : body;

    const result = CreateRoomSchema.safeParse(normalized);
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for room creation",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = result.data;
    const hotel = await db.hotel.findUnique({ where: { id: data.hotelId } });
    if (!hotel) {
      return NextResponse.json({ success: false, error: "Associated hotel not found" }, { status: 404 });
    }

    const baseSlug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    let slug = baseSlug;
    const existing = await db.room.findUnique({
      where: {
        hotelId_slug: {
          hotelId: data.hotelId,
          slug,
        },
      },
    });

    if (existing) {
      slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const room = await db.room.create({
      data: {
        hotelId: data.hotelId,
        name: data.name,
        slug,
        type: data.type,
        basePrice: data.basePrice,
        weekendPrice: data.weekendPrice,
        extraAdultPrice: data.extraAdultPrice,
        extraChildPrice: data.extraChildPrice,
        maxAdults: data.maxAdults,
        maxChildren: data.maxChildren,
        maxGuests: data.maxGuests,
        bedConfig: data.bedConfig,
        numBeds: data.numBeds,
        hasAc: data.hasAc,
        hasAttachedBathroom: data.hasAttachedBathroom,
        totalInventory: data.totalInventory,
        description: data.description,
        amenities: data.amenities,
        images: data.images,
        isActive: data.isActive,
      },
    });

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "ROOM_CREATE",
        entityType: "Room",
        entityId: room.id,
        details: { name: room.name, hotelId: room.hotelId, basePrice: room.basePrice },
        note: `Created room category "${room.name}" for hotel "${hotel.name}".`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Room category created successfully in PostgreSQL.",
      room,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to create room category", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const body = await req.json();
    const id = body.id || body.roomId;

    if (!id) {
      return NextResponse.json({ success: false, error: "Room ID is required" }, { status: 400 });
    }

    const result = UpdateRoomSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for room update",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const currentRoom = await db.room.findUnique({ where: { id } });
    if (!currentRoom) {
      return NextResponse.json({ success: false, error: "Room not found" }, { status: 404 });
    }

    const updated = await db.room.update({
      where: { id },
      data: result.data,
    });

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "ROOM_UPDATE",
        entityType: "Room",
        entityId: updated.id,
        details: {
          before: { basePrice: currentRoom.basePrice, isActive: currentRoom.isActive },
          after: { basePrice: updated.basePrice, isActive: updated.isActive },
        },
        note: `Updated room category "${updated.name}".`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Room updated successfully.",
      room: updated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update room", details: String(error) },
      { status: 500 }
    );
  }
}
