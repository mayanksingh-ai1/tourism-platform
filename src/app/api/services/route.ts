import { NextRequest, NextResponse } from "next/server";
import { db as prisma } from "@/lib/db";
import { ALL_SERVICES } from "@/lib/data/services-data";
import type { ServiceTypeCategory, DestinationType } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") as ServiceTypeCategory | null;
    const destination = searchParams.get("destination") as DestinationType | "BOTH" | null;
    const search = searchParams.get("search")?.toLowerCase().trim() || "";
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : null;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : null;
    const sortBy = searchParams.get("sortBy") || "popular"; // popular, price_asc, price_desc, rating, name_asc
    const verifiedOnly = searchParams.get("verifiedOnly") === "true";

    // Attempt to read from PostgreSQL database
    let services: Record<string, unknown>[] = [];
    let dbSuccess = false;

    try {
      const whereClause: Prisma.ServiceWhereInput = { isActive: true };

      if (category) {
        whereClause.category = category;
      }

      if (destination && destination !== "BOTH") {
        whereClause.destination = destination;
      }

      if (verifiedOnly) {
        whereClause.verificationStatus = "VERIFIED";
      }

      if (minPrice !== null || maxPrice !== null) {
        whereClause.price = {};
        if (minPrice !== null && !isNaN(minPrice)) whereClause.price.gte = minPrice;
        if (maxPrice !== null && !isNaN(maxPrice)) whereClause.price.lte = maxPrice;
      }

      if (search) {
        whereClause.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { tagLine: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }

      const orderByClause: Prisma.ServiceOrderByWithRelationInput[] = [];
      if (sortBy === "price_asc") orderByClause.push({ price: "asc" });
      else if (sortBy === "price_desc") orderByClause.push({ price: "desc" });
      else if (sortBy === "rating") orderByClause.push({ rating: "desc" });
      else if (sortBy === "name_asc") orderByClause.push({ name: "asc" });
      else orderByClause.push({ isFeatured: "desc" }, { price: "asc" });

      const dbServices = await prisma.service.findMany({
        where: whereClause,
        orderBy: orderByClause,
      });

      if (dbServices && dbServices.length > 0) {
        services = dbServices.map((s) => ({
          ...s,
          tagline: s.tagLine,
          isPopular: s.isFeatured,
        }));
        dbSuccess = true;
      }
    } catch {
      // Fallback gracefully to memory dataset if database is unreachable or query errors
      dbSuccess = false;
    }

    if (!dbSuccess) {
      // Memory fallback from ALL_SERVICES
      let memServices = ALL_SERVICES.filter((s) => s.isActive !== false);

      if (category) {
        memServices = memServices.filter((s) => s.category === category);
      }

      if (destination && destination !== "BOTH") {
        memServices = memServices.filter(
          (s) => s.destination === destination || s.destination === "BOTH"
        );
      }

      if (verifiedOnly) {
        memServices = memServices.filter((s) => s.verificationStatus === "VERIFIED");
      }

      if (minPrice !== null && !isNaN(minPrice)) {
        memServices = memServices.filter((s) => s.price >= minPrice);
      }

      if (maxPrice !== null && !isNaN(maxPrice)) {
        memServices = memServices.filter((s) => s.price <= maxPrice);
      }

      if (search) {
        memServices = memServices.filter(
          (s) =>
            s.name.toLowerCase().includes(search) ||
            s.tagline.toLowerCase().includes(search) ||
            s.description.toLowerCase().includes(search)
        );
      }

      if (sortBy === "price_asc") {
        memServices.sort((a, b) => a.price - b.price);
      } else if (sortBy === "price_desc") {
        memServices.sort((a, b) => b.price - a.price);
      } else if (sortBy === "rating") {
        memServices.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      } else if (sortBy === "name_asc") {
        memServices.sort((a, b) => a.name.localeCompare(b.name));
      } else {
        // popular
        memServices.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
      }

      services = memServices as unknown as Record<string, unknown>[];
    }

    return NextResponse.json({
      success: true,
      count: services.length,
      source: dbSuccess ? "database" : "memory_fallback",
      services,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch services", details: String(error) },
      { status: 500 }
    );
  }
}
