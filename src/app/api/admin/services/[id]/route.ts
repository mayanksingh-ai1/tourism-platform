import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth-guard";
import { createAuditLog } from "@/lib/auth";
import { UpdateServiceSchema } from "@/lib/validations/admin";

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
    const service = await db.service.findUnique({
      where: { id },
      include: {
        _count: { select: { bookings: true } },
      },
    });

    if (!service) {
      return NextResponse.json({ success: false, error: "Service not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, service });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch service details", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { id } = await params;
    const json = await req.json();
    const result = UpdateServiceSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed for service update",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const currentService = await db.service.findUnique({ where: { id } });
    if (!currentService) {
      return NextResponse.json({ success: false, error: "Service not found" }, { status: 404 });
    }

    const updated = await db.service.update({
      where: { id },
      data: result.data,
    });

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "SERVICE_UPDATE",
        entityType: "Service",
        entityId: updated.id,
        details: {
          before: { price: currentService.price, isActive: currentService.isActive },
          after: { price: updated.price, isActive: updated.isActive },
        },
        note: `Updated service "${updated.name}".`,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Service updated successfully.",
      service: updated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update service", details: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdminApiAuth(req, "ADMIN");
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const { id } = await params;
    const service = await db.service.findUnique({
      where: { id },
      include: { _count: { select: { bookings: true } } },
    });

    if (!service) {
      return NextResponse.json({ success: false, error: "Service not found" }, { status: 404 });
    }

    const deactivated = await db.service.update({
      where: { id },
      data: { isActive: false },
    });

    if (auth.adminUser) {
      await createAuditLog({
        adminId: auth.adminUser.id,
        adminEmail: auth.adminUser.email,
        adminName: auth.adminUser.name,
        action: "SERVICE_DEACTIVATE",
        entityType: "Service",
        entityId: id,
        details: { previousActive: service.isActive },
        note: `Safely deactivated service "${service.name}".`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Service "${service.name}" has been deactivated.`,
      service: deactivated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to deactivate service", details: String(error) },
      { status: 500 }
    );
  }
}
