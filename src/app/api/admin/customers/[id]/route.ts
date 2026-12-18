import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdminApiAuth(req, "STAFF");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { id } = await params;

    const customer = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        whatsappNumber: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        bookings: {
          include: {
            hotel: { select: { id: true, name: true, destination: true } },
            room: { select: { id: true, name: true } },
            payments: {
              select: {
                id: true,
                amount: true,
                status: true,
                paymentMethod: true,
                transactionRef: true,
                verifiedAt: true,
                verifiedBy: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ success: false, error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      customer,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch customer profile", details: String(error) },
      { status: 500 }
    );
  }
}
