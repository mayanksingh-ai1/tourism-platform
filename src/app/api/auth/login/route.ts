import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  verifyPassword,
  createSession,
  checkRateLimit,
  AUTH_COOKIE_NAME,
  SESSION_EXPIRY_DAYS,
} from "@/lib/auth";
import { LoginInputSchema } from "@/lib/validations/auth";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local_client";
    // Rate limit: Max 5 failed/login requests per minute per IP
    if (!checkRateLimit(`login_${ip}`, 10, 60000)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many login attempts. Please wait a minute and try again.",
        },
        { status: 429 }
      );
    }

    const json = await req.json();
    const result = LoginInputSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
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
          error: "Invalid email or password. Please verify your credentials.",
        },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password. Please verify your credentials.",
        },
        { status: 401 }
      );
    }

    // Create session token
    const sessionToken = await createSession(user.id);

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
      message: "Welcome back!",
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
        error: "Internal server error during authentication",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
