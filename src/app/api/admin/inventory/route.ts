import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import {
  getAdminInventoryMatrix,
  adjustAdminInventory,
  listHolds,
  releaseHold,
} from "@/lib/inventory-engine";
import { HOTELS_DATA } from "@/lib/data/hotel-data";
import { createAuditLog } from "@/lib/auth";
import { InventoryAdjustSchema } from "@/lib/validations/admin";
import { db } from "@/lib/db";

/**
 * GET /api/admin/inventory
 * Retrieves inventory matrix and active holds for a hotel/room across a date range.
 * Protected by admin authentication.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { searchParams } = new URL(req.url);
    const hotelId = searchParams.get("hotelId");
    const roomId = searchParams.get("roomId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!hotelId) {
      return NextResponse.json(
        { success: false, error: "hotelId query parameter is required." },
        { status: 400 }
      );
    }

    const hotel = HOTELS_DATA.find((h) => h.id === hotelId || h.slug === hotelId);
    if (!hotel) {
      return NextResponse.json(
        { success: false, error: `Hotel '${hotelId}' not found.` },
        { status: 404 }
      );
    }

    const now = new Date();
    const defaultStart =
      startDate ||
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const defaultEnd =
      endDate ||
      `${futureDate.getFullYear()}-${String(futureDate.getMonth() + 1).padStart(2, "0")}-${String(futureDate.getDate()).padStart(2, "0")}`;

    const targetRooms = roomId
      ? hotel.rooms.filter((r) => r.id === roomId || r.slug === roomId)
      : hotel.rooms;

    if (targetRooms.length === 0) {
      return NextResponse.json(
        { success: false, error: `No matching rooms found for hotel '${hotel.name}'.` },
        { status: 404 }
      );
    }

    const inventoryData = await Promise.all(
      targetRooms.map(async (r) => {
        const matrix = await getAdminInventoryMatrix(hotel.id, r.id, defaultStart, defaultEnd);
        return {
          roomId: r.id,
          roomName: r.name,
          roomType: r.type,
          basePrice: r.basePrice,
          totalInventory: r.totalInventory || 5,
          matrix,
        };
      })
    );

    const holds = await listHolds({ hotelId: hotel.id, roomId: roomId || undefined });

    return NextResponse.json({
      success: true,
      hotelId: hotel.id,
      hotelName: hotel.name,
      startDate: defaultStart,
      endDate: defaultEnd,
      rooms: inventoryData,
      activeHolds: holds,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to retrieve inventory data.", details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/inventory
 * Adjusts inventory counts (totalInventory, bookedCount, availableCount) for a room and date.
 * Protected by admin authentication.
 */
export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const body = await req.json();
    const { roomId, date, totalInventory, bookedCount, availableCount, releaseHoldToken } = body;

    // Force-release an existing hold
    if (releaseHoldToken) {
      const releaseRes = await releaseHold(releaseHoldToken);
      if (auth.adminUser) {
        await createAuditLog({
          adminId: auth.adminUser.id,
          adminEmail: auth.adminUser.email,
          adminName: auth.adminUser.name,
          action: "INVENTORY_HOLD_RELEASE",
          entityType: "InventoryHold",
          entityId: releaseHoldToken,
          note: `Force-released hold token ${releaseHoldToken}.`,
        });
      }

      return NextResponse.json({
        success: releaseRes.success,
        message: releaseRes.message,
      });
    }

    if (!roomId || !date) {
      return NextResponse.json(
        { success: false, error: "roomId and date (YYYY-MM-DD) are required for inventory update." },
        { status: 400 }
      );
    }

    const result = await adjustAdminInventory(roomId, date, {
      totalInventory: totalInventory !== undefined ? Number(totalInventory) : undefined,
      bookedCount: bookedCount !== undefined ? Number(bookedCount) : undefined,
      availableCount: availableCount !== undefined ? Number(availableCount) : undefined,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Inventory update failed." },
        { status: 400 }
      );
    }

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "INVENTORY_ADJUST",
        entityType: "RoomInventory",
        entityId: `${roomId}_${date}`,
        details: { roomId, date, totalInventory, bookedCount, availableCount },
        note: `Single-date inventory adjustment for room ${roomId} on ${date}.`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Inventory updated for room ${roomId} on ${date}.`,
      updatedRecord: result.updatedRecord,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update room inventory.", details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/inventory
 * Multi-day date-range inventory adjustment workflow with strict validation and audit logging.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const json = await req.json();
    const result = InventoryAdjustSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for inventory adjustment",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { roomId, startDate, endDate, newTotalInventory, reason } = result.data;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return NextResponse.json(
        { success: false, error: "End date must be greater than or equal to start date." },
        { status: 400 }
      );
    }

    // Verify room exists in database
    const room = await db.room.findUnique({
      where: { id: roomId },
      include: { hotel: { select: { name: true } } },
    });

    if (!room) {
      return NextResponse.json({ success: false, error: "Room not found." }, { status: 404 });
    }

    // Build dates array
    const dates: string[] = [];
    const cur = new Date(start);
    while (cur <= end) {
      const dStr = cur.toISOString().split("T")[0];
      dates.push(dStr);
      cur.setDate(cur.getDate() + 1);
    }

    // Apply adjustments date by date; if any fails due to invariant, report error
    const adjustedResults = [];
    for (const d of dates) {
      const adj = await adjustAdminInventory(roomId, d, {
        totalInventory: newTotalInventory,
      });

      if (!adj.success) {
        return NextResponse.json(
          {
            success: false,
            error: `Failed to adjust inventory on ${d}: ${adj.error}`,
          },
          { status: 400 }
        );
      }
      adjustedResults.push(adj.updatedRecord);
    }

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "INVENTORY_RANGE_ADJUST",
        entityType: "RoomInventory",
        entityId: `${roomId}_${startDate}_${endDate}`,
        details: {
          roomId,
          roomName: room.name,
          hotelName: room.hotel.name,
          startDate,
          endDate,
          datesCount: dates.length,
          newTotalInventory,
          reason,
        },
        note: `Range inventory adjustment: ${dates.length} days set to ${newTotalInventory} rooms. Reason: ${reason}`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Successfully adjusted inventory for ${dates.length} dates (${startDate} to ${endDate}) to ${newTotalInventory} rooms.`,
      datesAdjusted: dates.length,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to adjust inventory range.", details: String(error) },
      { status: 500 }
    );
  }
}
