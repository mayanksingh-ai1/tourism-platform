import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  verifyPassword,
  createSession,
  checkRateLimit,
  isAdminRole,
  createAuditLog,
  AUTH_COOKIE_NAME,
  SESSION_EXPIRY_DAYS,
} from "@/lib/auth";
import { LoginInputSchema } from "@/lib/validations/auth";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local_admin";
    // Rate limit: Max 5 login attempts per minute per IP to prevent brute force
    if (!checkRateLimit(`admin_login_${ip}`, 5, 60000)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many admin login attempts. Please wait 60 seconds before retrying.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const result = LoginInputSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid login credentials format.",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password } = result.data;

    const user = await db.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid administrative credentials.",
        },
        { status: 401 }
      );
    }

    // Role-based gate: Normal customers can NEVER log into admin
    if (!isAdminRole(user.role)) {
      return NextResponse.json(
        {
          success: false,
          error: "Access denied: Customer accounts cannot access the administrative operations console.",
        },
        { status: 403 }
      );
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid administrative credentials.",
        },
        { status: 401 }
      );
    }

    // Create database session
    const sessionToken = await createSession(user.id);

    // Record audit log
    await createAuditLog({
      adminId: user.id,
      adminEmail: user.email,
      adminName: user.name,
      action: "ADMIN_LOGIN",
      entityType: "User",
      entityId: user.id,
      details: { role: user.role, ip },
      note: "Administrative session established.",
    });

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      whatsappNumber: user.whatsappNumber,
      role: user.role,
    };

    const response = NextResponse.json({
      success: true,
      message: "Administrative authentication successful.",
      user: safeUser,
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_EXPIRY_DAYS * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Internal administrative authentication error.",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
