import { NextRequest, NextResponse } from "next/server";
import { calculatePriceBreakdown } from "@/lib/pricing-calculator";
import type { PriceCalculationParams } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as PriceCalculationParams;

    if (typeof body.basePrice !== "number" || isNaN(body.basePrice)) {
      return NextResponse.json(
        { error: "Invalid basePrice provided" },
        { status: 400 }
      );
    }

    if (!body.checkInDate || !body.checkOutDate) {
      return NextResponse.json(
        { error: "checkInDate and checkOutDate are mandatory" },
        { status: 400 }
      );
    }

    const breakdown = calculatePriceBreakdown(body);

    return NextResponse.json({
      success: breakdown.isValid,
      breakdown,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal error calculating pricing", details: String(error) },
      { status: 500 }
    );
  }
}
