import { NextRequest, NextResponse } from "next/server";
import {
  createHold,
  releaseHold,
  getHoldByToken,
  DEFAULT_HOLD_DURATION_MINUTES,
} from "@/lib/inventory-engine";
import { HOTELS_DATA } from "@/lib/data/hotel-data";

/**
 * POST /api/inventory/hold
 * Creates a 15-minute temporary room inventory hold.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      hotelId,
      roomId,
      checkInDate,
      checkOutDate,
      roomCount = 1,
      guestName,
      guestPhone,
      durationMinutes = DEFAULT_HOLD_DURATION_MINUTES,
    } = body;

    if (!hotelId || !roomId || !checkInDate || !checkOutDate) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: hotelId, roomId, checkInDate, checkOutDate.",
        },
        { status: 400 }
      );
    }

    // Verify hotel and room exist
    const hotel = HOTELS_DATA.find((h) => h.id === hotelId || h.slug === hotelId);
    if (!hotel) {
      return NextResponse.json(
        { success: false, error: `Hotel '${hotelId}' not found.` },
        { status: 404 }
      );
    }

    const room = hotel.rooms.find((r) => r.id === roomId || r.slug === roomId);
    if (!room) {
      return NextResponse.json(
        { success: false, error: `Room '${roomId}' not found in hotel '${hotel.name}'.` },
        { status: 404 }
      );
    }

    const holdResult = await createHold(
      {
        hotelId: hotel.id,
        roomId: room.id,
        checkInDate,
        checkOutDate,
        roomCount: Number(roomCount) || 1,
        guestName,
        guestPhone,
      },
      Number(durationMinutes) || DEFAULT_HOLD_DURATION_MINUTES
    );

    if (!holdResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: holdResult.error || "Unable to secure room hold for requested dates.",
        },
        { status: 409 } // Conflict / Insufficient Inventory
      );
    }

    return NextResponse.json({
      message: `Room inventory held successfully for ${durationMinutes} minutes.`,
      ...holdResult,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to create inventory hold.", details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * GET /api/inventory/hold?holdToken=xyz
 * Retrieves active hold details and remaining seconds.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const holdToken = searchParams.get("holdToken");

    if (!holdToken) {
      return NextResponse.json(
        { success: false, error: "holdToken query parameter is required." },
        { status: 400 }
      );
    }

    const hold = await getHoldByToken(holdToken);
    if (!hold) {
      return NextResponse.json(
        { success: false, error: "Hold not found or has expired." },
        { status: 404 }
      );
    }

    const now = new Date();
    const expiry = new Date(hold.expiresAt);
    const remainingSeconds = Math.max(0, Math.floor((expiry.getTime() - now.getTime()) / 1000));
    const isExpired = remainingSeconds <= 0 || hold.status === "EXPIRED";

    return NextResponse.json({
      success: true,
      holdToken: hold.holdToken,
      status: isExpired ? "EXPIRED" : hold.status,
      hotelId: hold.hotelId,
      roomId: hold.roomId,
      checkInDate: hold.checkIn,
      checkOutDate: hold.checkOut,
      roomCount: hold.roomCount,
      guestName: hold.guestName,
      expiresAt: hold.expiresAt,
      remainingSeconds,
      isActive: hold.status === "ACTIVE" && !isExpired,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to inspect hold.", details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/inventory/hold
 * Releases an active inventory hold, freeing held rooms immediately.
 */
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let holdToken = searchParams.get("holdToken");

    // Also support JSON body if passed
    if (!holdToken) {
      try {
        const body = await req.json();
        holdToken = body?.holdToken;
      } catch {
        // body was empty or not json
      }
    }

    if (!holdToken) {
      return NextResponse.json(
        { success: false, error: "holdToken is required to release hold." },
        { status: 400 }
      );
    }

    const result = await releaseHold(holdToken);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to release hold.", details: String(error) },
      { status: 500 }
    );
  }
}
