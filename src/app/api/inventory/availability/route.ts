import { NextRequest, NextResponse } from "next/server";
import { checkAvailability } from "@/lib/inventory-engine";
import { HOTELS_DATA } from "@/lib/data/hotel-data";
import type { DestinationType } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const hotelId = searchParams.get("hotelId");
    const roomId = searchParams.get("roomId");
    const checkInDate = searchParams.get("checkIn") || searchParams.get("checkInDate");
    const checkOutDate = searchParams.get("checkOut") || searchParams.get("checkOutDate");
    const roomCount = parseInt(searchParams.get("roomCount") || "1", 10);
    const adults = parseInt(searchParams.get("adults") || "2", 10);
    const children = parseInt(searchParams.get("children") || "0", 10);
    const destination = searchParams.get("destination") as DestinationType | null;

    if (!hotelId) {
      return NextResponse.json(
        { success: false, error: "hotelId query parameter is required." },
        { status: 400 }
      );
    }

    if (!checkInDate || !checkOutDate) {
      return NextResponse.json(
        { success: false, error: "Both checkIn and checkOut dates are required (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    // Resolve hotel by id or slug
    const hotel = HOTELS_DATA.find((h) => h.id === hotelId || h.slug === hotelId);
    if (!hotel) {
      return NextResponse.json(
        { success: false, error: `Hotel '${hotelId}' not found.` },
        { status: 404 }
      );
    }

    // If a specific roomId was requested
    if (roomId) {
      const room = hotel.rooms.find((r) => r.id === roomId || r.slug === roomId);
      if (!room) {
        return NextResponse.json(
          { success: false, error: `Room '${roomId}' not found in hotel '${hotel.name}'.` },
          { status: 404 }
        );
      }

      const result = await checkAvailability({
        destination: destination || hotel.destination,
        hotelId: hotel.id,
        roomId: room.id,
        checkInDate,
        checkOutDate,
        roomCount: isNaN(roomCount) ? 1 : roomCount,
        adults: isNaN(adults) ? 2 : adults,
        children: isNaN(children) ? 0 : children,
      });

      return NextResponse.json({
        success: true,
        hotelName: hotel.name,
        roomName: room.name,
        ...result,
      });
    }

    // If no specific room was requested, return availability for ALL rooms in the hotel
    const roomResults = await Promise.all(
      hotel.rooms.map(async (r) => {
        const res = await checkAvailability({
          destination: destination || hotel.destination,
          hotelId: hotel.id,
          roomId: r.id,
          checkInDate,
          checkOutDate,
          roomCount: isNaN(roomCount) ? 1 : roomCount,
          adults: isNaN(adults) ? 2 : adults,
          children: isNaN(children) ? 0 : children,
        });

        return {
          roomName: r.name,
          roomType: r.type,
          basePrice: r.basePrice,
          ...res,
        };
      })
    );

    const hasAnyAvailable = roomResults.some((r) => r.isAvailable);

    return NextResponse.json({
      success: true,
      hotelId: hotel.id,
      hotelName: hotel.name,
      checkInDate,
      checkOutDate,
      hasAvailableRooms: hasAnyAvailable,
      rooms: roomResults,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Internal server error checking availability.", details: String(error) },
      { status: 500 }
    );
  }
}
