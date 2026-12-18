import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { getHotelBySlug, HOTELS_DATA } from "@/lib/data/hotel-data";
import { ALL_SERVICES, calculateServicePrice } from "@/lib/data/services-data";
import { calculateNights, isDateInPast } from "@/lib/pricing-calculator";
import { createHold, releaseHold } from "@/lib/inventory-engine";
import { CreateBookingEnquirySchema } from "@/lib/validations/booking";
import { generateAdminBookingWhatsAppUrl } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  let holdTokenCreated: string | null = null;

  try {
    const json = await req.json();
    const parseResult = CreateBookingEnquirySchema.safeParse(json);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parseResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parseResult.data;

    // 1. Validate dates
    if (isDateInPast(input.checkInDate)) {
      return NextResponse.json(
        { success: false, error: "Check-in date cannot be in the past." },
        { status: 400 }
      );
    }

    const nights = calculateNights(input.checkInDate, input.checkOutDate);
    if (nights <= 0) {
      return NextResponse.json(
        { success: false, error: "Check-out date must be at least 1 day after check-in." },
        { status: 400 }
      );
    }

    // 2. Validate Hotel & Room
    let hotel = HOTELS_DATA.find((h) => h.id === input.hotelId || h.slug === input.hotelId);
    if (!hotel) {
      const dbHotel = await db.hotel.findFirst({
        where: { OR: [{ id: input.hotelId }, { slug: input.hotelId }] },
      });
      if (dbHotel) {
        hotel = getHotelBySlug(dbHotel.slug);
      }
    }

    if (!hotel) {
      return NextResponse.json(
        { success: false, error: "The requested hotel was not found or is inactive." },
        { status: 404 }
      );
    }

    const room = hotel.rooms.find((r) => r.id === input.roomId || r.slug === input.roomId);
    if (!room) {
      return NextResponse.json(
        { success: false, error: "The requested room category was not found in this hotel." },
        { status: 404 }
      );
    }

    // Validate guest capacity
    const maxCapacityPerRoom = (room.maxAdults || 2) + (room.maxChildren || 1);
    const totalGuests = input.adults + input.children;
    if (totalGuests > maxCapacityPerRoom * input.roomCount) {
      return NextResponse.json(
        {
          success: false,
          error: `Guest count exceeds capacity. ${input.roomCount} ${room.name} can accommodate up to ${maxCapacityPerRoom * input.roomCount} guests.`,
        },
        { status: 400 }
      );
    }

    // 2.5 Duplicate submission prevention (within 30-second window for exact same stay & guest)
    const recentDuplicate = await db.booking.findFirst({
      where: {
        guestEmail: input.guestEmail,
        roomId: room.id,
        checkInDate: new Date(input.checkInDate + "T00:00:00Z"),
        checkOutDate: new Date(input.checkOutDate + "T00:00:00Z"),
        createdAt: { gte: new Date(Date.now() - 30 * 1000) },
      },
      include: {
        hotel: { select: { id: true, name: true, slug: true, landmark: true, destination: true } },
        room: { select: { id: true, name: true, type: true } },
        services: {
          include: {
            service: { select: { name: true, category: true, pricingUnit: true } },
          },
        },
      },
    });

    if (recentDuplicate) {
      const whatsappUrl = generateAdminBookingWhatsAppUrl({
        bookingCode: recentDuplicate.bookingCode,
        guestName: recentDuplicate.guestName,
        guestPhone: recentDuplicate.guestPhone,
        destination: recentDuplicate.hotel.destination,
        hotelName: recentDuplicate.hotel.name,
        roomName: recentDuplicate.room.name,
        checkInDate: input.checkInDate,
        checkOutDate: input.checkOutDate,
        totalGuests: recentDuplicate.adults + recentDuplicate.children,
        additionalServices: recentDuplicate.services.map((s) => s.service.name),
        estimatedAmount: recentDuplicate.grandTotal,
        status: recentDuplicate.status,
      });

      return NextResponse.json(
        {
          success: true,
          message: "A booking enquiry with these details was already submitted moments ago.",
          isDuplicate: true,
          booking: {
            id: recentDuplicate.id,
            bookingCode: recentDuplicate.bookingCode,
            status: recentDuplicate.status,
            guestName: recentDuplicate.guestName,
            grandTotal: recentDuplicate.grandTotal,
            hotelName: recentDuplicate.hotel.name,
            roomName: recentDuplicate.room.name,
            checkInDate: recentDuplicate.checkInDate,
            checkOutDate: recentDuplicate.checkOutDate,
            holdToken: recentDuplicate.holdToken,
          },
          whatsappUrl,
        },
        { status: 200 }
      );
    }

    // 3. Atomically acquire 15-Minute Concurrency-Safe Inventory Hold (Phase 4 engine)
    const holdResult = await createHold(
      {
        hotelId: hotel.id,
        roomId: room.id,
        checkInDate: input.checkInDate,
        checkOutDate: input.checkOutDate,
        roomCount: input.roomCount,
        guestName: input.guestName,
        guestPhone: input.guestPhone,
      },
      15 // 15-minute temporary hold
    );

    if (!holdResult.success || !holdResult.holdToken) {
      return NextResponse.json(
        {
          success: false,
          error: holdResult.error || "Rooms are unavailable for your selected dates.",
        },
        { status: 409 } // 409 Conflict
      );
    }

    holdTokenCreated = holdResult.holdToken;

    // 4. Calculate authoritative server-side pricing
    const roomRatePerNight = room.basePrice;
    const roomTotal = roomRatePerNight * nights * input.roomCount;

    // 5. Calculate authoritative server-side optional services
    const verifiedServicesList: {
      serviceId: string;
      name: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      serviceDate?: string;
    }[] = [];

    let servicesTotal = 0;

    if (input.selectedServices && input.selectedServices.length > 0) {
      for (const item of input.selectedServices) {
        const svc = ALL_SERVICES.find((s) => s.id === item.serviceId || s.slug === item.serviceId);
        if (!svc) {
          throw new Error(`Optional service with ID '${item.serviceId}' is invalid or unlisted.`);
        }

        const calculated = calculateServicePrice(svc, item.quantity);
        verifiedServicesList.push({
          serviceId: svc.id,
          name: svc.name,
          quantity: calculated.quantity,
          unitPrice: calculated.unitPrice,
          totalPrice: calculated.totalPrice,
          serviceDate: item.serviceDate,
        });

        servicesTotal += calculated.totalPrice;
      }
    }

    const grandTotal = roomTotal + servicesTotal;

    // 6. Check customer session (derive authenticated user identity safely)
    const sessionUser = await getSessionUser(req);
    let userId: string | null = sessionUser ? sessionUser.id : null;

    if (!userId) {
      // Check if user exists by guestEmail to link booking
      const existingUser = await db.user.findUnique({
        where: { email: input.guestEmail },
      });
      if (existingUser) {
        userId = existingUser.id;
      }
    }

    // 7. Generate unique booking reference code (e.g. KV-2026-8942)
    const year = new Date().getFullYear();
    let bookingCode = "";
    let isUnique = false;

    while (!isUnique) {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      bookingCode = `KV-${year}-${randomSuffix}`;
      const duplicate = await db.booking.findUnique({
        where: { bookingCode },
      });
      if (!duplicate) isUnique = true;
    }

    // 8. Persist Booking & BookingServiceItems in PostgreSQL
    const booking = await db.booking.create({
      data: {
        bookingCode,
        userId,
        guestName: input.guestName,
        guestEmail: input.guestEmail,
        guestPhone: input.guestPhone,
        whatsappNumber: input.whatsappNumber || input.guestPhone,
        hotelId: hotel.id,
        roomId: room.id,
        holdToken: holdResult.holdToken,
        checkInDate: new Date(input.checkInDate + "T00:00:00Z"),
        checkOutDate: new Date(input.checkOutDate + "T00:00:00Z"),
        nights,
        adults: input.adults,
        children: input.children,
        roomCount: input.roomCount,
        roomRatePerNight,
        roomTotal,
        servicesTotal,
        grandTotal,
        status: "ENQUIRY_RECEIVED",
        paymentStatus: "NOT_RECEIVED",
        adminNotes: input.specialRequests || null,
        services: {
          create: verifiedServicesList.map((s) => ({
            serviceId: s.serviceId,
            quantity: s.quantity,
            unitPrice: s.unitPrice,
            totalPrice: s.totalPrice,
            serviceDate: s.serviceDate ? new Date(s.serviceDate + "T00:00:00Z") : null,
          })),
        },
      },
      include: {
        hotel: { select: { id: true, name: true, slug: true, landmark: true, destination: true } },
        room: { select: { id: true, name: true, type: true } },
        services: {
          include: {
            service: { select: { name: true, category: true, pricingUnit: true } },
          },
        },
      },
    });

    // 8.5 Initialize Payment record in PostgreSQL
    await db.payment.create({
      data: {
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        amount: grandTotal,
        paymentMethod: "UPI_TRANSFER",
        status: "NOT_RECEIVED",
      },
    });

    // 9. Generate WhatsApp Click-to-Chat URL targeting official admin concierge number
    const whatsappUrl = generateAdminBookingWhatsAppUrl({
      bookingCode,
      guestName: input.guestName,
      guestPhone: input.guestPhone,
      destination: hotel.destination,
      hotelName: hotel.name,
      roomName: room.name,
      checkInDate: input.checkInDate,
      checkOutDate: input.checkOutDate,
      totalGuests: input.adults + input.children,
      additionalServices: verifiedServicesList.map((s) => s.name),
      estimatedAmount: grandTotal,
      status: "ENQUIRY_RECEIVED",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Booking enquiry submitted successfully and saved in database.",
        booking: {
          id: booking.id,
          bookingCode: booking.bookingCode,
          status: booking.status,
          guestName: booking.guestName,
          guestEmail: booking.guestEmail,
          checkInDate: input.checkInDate,
          checkOutDate: input.checkOutDate,
          nights: booking.nights,
          roomCount: booking.roomCount,
          adults: booking.adults,
          children: booking.children,
          hotelName: hotel.name,
          roomName: room.name,
          roomTotal: booking.roomTotal,
          servicesTotal: booking.servicesTotal,
          grandTotal: booking.grandTotal,
          holdToken: holdResult.holdToken,
          holdExpiresAt: holdResult.expiresAt,
          services: verifiedServicesList,
        },
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    // Critical rollback: If booking persistence failed, release temporary inventory hold
    if (holdTokenCreated) {
      try {
        await releaseHold(holdTokenCreated);
      } catch {
        // Rollback attempt logged
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: "Failed to process booking enquiry",
        details: String(error),
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const sessionUser = await getSessionUser(req);

    if (!sessionUser) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Sign in to view your bookings" },
        { status: 401 }
      );
    }

    const bookings = await db.booking.findMany({
      where: { userId: sessionUser.id },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            slug: true,
            landmark: true,
            destination: true,
            featuredImage: true,
          },
        },
        room: {
          select: {
            id: true,
            name: true,
            type: true,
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
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to retrieve bookings", details: String(error) },
      { status: 500 }
    );
  }
}
