import { NextRequest, NextResponse } from "next/server";
import { destroySession, AUTH_COOKIE_NAME, getSessionUser, createAuditLog } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const adminUser = await getSessionUser(req);
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;

    if (token) {
      await destroySession(token);
    }

    if (adminUser) {
      await createAuditLog({
        adminId: adminUser.id,
        adminEmail: adminUser.email,
        adminName: adminUser.name,
        action: "ADMIN_LOGOUT",
        entityType: "User",
        entityId: adminUser.id,
        note: "Administrative session terminated.",
      });
    }

    const response = NextResponse.json({
      success: true,
      message: "Admin signed out successfully.",
    });

    response.cookies.delete(AUTH_COOKIE_NAME);

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Internal error during logout.",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
