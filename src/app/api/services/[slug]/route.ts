import { NextRequest, NextResponse } from "next/server";
import { db as prisma } from "@/lib/db";
import { getServiceBySlug } from "@/lib/data/services-data";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        { success: false, error: "Slug parameter is required" },
        { status: 400 }
      );
    }

    let service: Record<string, unknown> | null = null;

    // First attempt database query
    try {
      const dbService = await prisma.service.findUnique({
        where: { slug },
      });
      if (dbService && dbService.isActive) {
        service = {
          ...dbService,
          tagline: dbService.tagLine,
          isPopular: dbService.isFeatured,
        };
      }
    } catch {
      // Fallback silently to static data
    }

    // Fallback to in-memory verified dataset
    if (!service) {
      const fallback = getServiceBySlug(slug);
      if (fallback) {
        service = fallback as unknown as Record<string, unknown>;
      }
    }

    if (!service) {
      return NextResponse.json(
        { success: false, error: `Service not found for slug '${slug}'` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      service,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Internal error retrieving service", details: String(error) },
      { status: 500 }
    );
  }
}
