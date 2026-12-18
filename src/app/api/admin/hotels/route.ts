import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { CreateHotelSchema } from "@/lib/validations/admin";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { searchParams } = new URL(req.url);
    const destination = searchParams.get("destination");
    const search = searchParams.get("search");
    const activeOnly = searchParams.get("active") === "true";

    const where: Record<string, unknown> = {};

    if (destination && (destination === "VARANASI" || destination === "MIRZAPUR")) {
      where.destination = destination;
    }

    if (activeOnly) {
      where.isActive = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
        { landmark: { contains: search, mode: "insensitive" } },
      ];
    }

    const hotels = await db.hotel.findMany({
      where,
      include: {
        rooms: {
          select: {
            id: true,
            name: true,
            basePrice: true,
            isActive: true,
          },
        },
        _count: {
          select: {
            bookings: true,
            rooms: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      count: hotels.length,
      hotels,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch hotels from database", details: String(error) },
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

    const json = await req.json();
    const result = CreateHotelSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for hotel creation",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = result.data;
    const baseSlug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    
    // Ensure slug uniqueness
    let slug = baseSlug;
    const existing = await db.hotel.findUnique({ where: { slug } });
    if (existing) {
      slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const hotel = await db.hotel.create({
      data: {
        name: data.name,
        slug,
        destination: data.destination,
        hotelCategory: data.hotelCategory,
        tagline: data.tagline,
        description: data.description,
        address: data.address,
        landmark: data.landmark,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        starRating: data.starRating,
        featuredImage: data.featuredImage,
        galleryImages: data.galleryImages,
        amenities: data.amenities,
        policies: data.policies,
        checkInTime: data.checkInTime,
        checkOutTime: data.checkOutTime,
        isDemo: data.isDemo,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
      },
    });

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "HOTEL_CREATE",
        entityType: "Hotel",
        entityId: hotel.id,
        details: { name: hotel.name, destination: hotel.destination, slug: hotel.slug },
        note: `Created new hotel "${hotel.name}" in ${hotel.destination}.`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Hotel created successfully in PostgreSQL.",
      hotel,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to create hotel", details: String(error) },
      { status: 500 }
    );
  }
}
