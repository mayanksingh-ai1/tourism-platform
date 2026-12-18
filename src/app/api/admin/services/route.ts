import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { CreateServiceSchema } from "@/lib/validations/admin";
import { ServiceCategory } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const destination = searchParams.get("destination");
    const search = searchParams.get("search")?.trim();
    const activeOnly = searchParams.get("active") === "true";

    const where: Record<string, unknown> = {};

    if (category && Object.values(ServiceCategory).includes(category as ServiceCategory)) {
      where.category = category as ServiceCategory;
    }

    if (destination && (destination === "VARANASI" || destination === "MIRZAPUR")) {
      where.destination = destination;
    }

    if (activeOnly) {
      where.isActive = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { tagLine: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const services = await db.service.findMany({
      where,
      include: {
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch services", details: String(error) },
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
    const result = CreateServiceSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for service creation",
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

    let slug = baseSlug;
    const existing = await db.service.findUnique({ where: { slug } });
    if (existing) {
      slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const service = await db.service.create({
      data: {
        category: data.category,
        name: data.name,
        slug,
        destination: data.destination,
        tagLine: data.tagLine,
        description: data.description,
        price: data.price,
        pricingUnit: data.pricingUnit,
        pricingType: data.pricingType,
        duration: data.duration,
        highlights: data.highlights,
        image: data.image,
        images: data.images,
        inclusions: data.inclusions,
        exclusions: data.exclusions,
        instructions: data.instructions,
        safetyNotice: data.safetyNotice,
        cancellationPolicy: data.cancellationPolicy,
        capacityMin: data.capacityMin,
        capacityMax: data.capacityMax,
        departurePoint: data.departurePoint,
        servingTime: data.servingTime,
        dietaryType: data.dietaryType,
        languages: data.languages,
        vehicleType: data.vehicleType,
        luggageCapacity: data.luggageCapacity,
        isEstimate: data.isEstimate,
        verificationStatus: data.verificationStatus,
        providerName: data.providerName,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
      },
    });

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "SERVICE_CREATE",
        entityType: "Service",
        entityId: service.id,
        details: { name: service.name, category: service.category, price: service.price },
        note: `Created standalone modular service "${service.name}".`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Modular service created successfully.",
      service,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to create service", details: String(error) },
      { status: 500 }
    );
  }
}
