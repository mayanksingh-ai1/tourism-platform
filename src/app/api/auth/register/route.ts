import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, createSession, AUTH_COOKIE_NAME, SESSION_EXPIRY_DAYS } from "@/lib/auth";
import { RegisterInputSchema } from "@/lib/validations/auth";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = RegisterInputSchema.safeParse(json);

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

    const { name, email, phone, whatsappNumber, password } = result.data;

    // Check if user already exists
    const existing = await db.user.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "An account with this email address is already registered. Please sign in.",
        },
        { status: 409 }
      );
    }

    // Secure password hashing
    const passwordHash = await hashPassword(password);

    // Create user in PostgreSQL
    const user = await db.user.create({
      data: {
        name,
        email,
        phone,
        whatsappNumber: whatsappNumber || phone,
        passwordHash,
        role: "CUSTOMER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        whatsappNumber: true,
        role: true,
      },
    });

    // Create session
    const sessionToken = await createSession(user.id);

    const response = NextResponse.json(
      {
        success: true,
        message: "Registration successful. Welcome to KashiVindhya!",
        user,
      },
      { status: 201 }
    );

    // Set secure HTTP-only cookie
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
        error: "Internal server error during registration",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
