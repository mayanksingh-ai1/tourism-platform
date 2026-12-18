import bcrypt from "bcryptjs";
import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { db } from "./db";

export const AUTH_COOKIE_NAME = "kashivindhya_session";
export const SESSION_EXPIRY_DAYS = 30;

export type UserRole = "CUSTOMER" | "ADMIN" | "SUPER_ADMIN" | "STAFF";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  whatsappNumber: string | null;
  role: UserRole;
}

/**
 * Checks if a role is an authorized administrative role.
 */
export function isAdminRole(role: UserRole): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN" || role === "STAFF";
}

/**
 * Hierarchical role-based permission verification.
 * SUPER_ADMIN > ADMIN > STAFF.
 */
export function hasPermission(
  userRole: UserRole,
  minimumRequiredRole: "STAFF" | "ADMIN" | "SUPER_ADMIN"
): boolean {
  if (userRole === "SUPER_ADMIN") return true;
  if (userRole === "ADMIN") return minimumRequiredRole === "ADMIN" || minimumRequiredRole === "STAFF";
  if (userRole === "STAFF") return minimumRequiredRole === "STAFF";
  return false;
}

/**
 * Hashes a plaintext password using bcrypt with salt rounds of 12.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Compares a plaintext password with a stored bcrypt hash.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Creates a new secure database session for a user.
 */
export async function createSession(userId: string): Promise<string> {
  const sessionToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  await db.session.create({
    data: {
      sessionToken,
      userId,
      expiresAt,
    },
  });

  return sessionToken;
}

/**
 * Destroys a session record upon logout.
 */
export async function destroySession(sessionToken: string): Promise<void> {
  try {
    await db.session.deleteMany({
      where: { sessionToken },
    });
  } catch {
    // Ignore error if session was already removed
  }
}

/**
 * Retrieves the authenticated user from the current session cookie (or request headers).
 * Verifies session against the database and ensures it has not expired.
 */
export async function getSessionUser(req?: NextRequest | Request): Promise<SessionUser | null> {
  try {
    let token: string | undefined;

    // Check request cookies if request is provided
    if (req) {
      if ("cookies" in req && typeof (req as NextRequest).cookies?.get === "function") {
        token = (req as NextRequest).cookies.get(AUTH_COOKIE_NAME)?.value;
      } else {
        const cookieHeader = req.headers.get("cookie");
        if (cookieHeader) {
          const match = cookieHeader.match(new RegExp(`${AUTH_COOKIE_NAME}=([^;]+)`));
          if (match) token = match[1];
        }
      }
    }

    // Fall back to Next.js cookies() helper if not extracted from request
    if (!token) {
      try {
        const cookieStore = await cookies();
        token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
      } catch {
        // May fail outside request context, handled gracefully
      }
    }

    if (!token) return null;

    const session = await db.session.findUnique({
      where: { sessionToken: token },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            whatsappNumber: true,
            role: true,
          },
        },
      },
    });

    if (!session || session.expiresAt <= new Date()) {
      if (session) {
        // Expired session: cleanup asynchronously
        await db.session.delete({ where: { id: session.id } }).catch(() => {});
      }
      return null;
    }

    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      phone: session.user.phone,
      whatsappNumber: session.user.whatsappNumber,
      role: session.user.role as UserRole,
    };
  } catch {
    return null;
  }
}

/**
 * Creates an immutable audit log record for operational administrative actions.
 */
export async function createAuditLog({
  adminId,
  adminEmail,
  adminName,
  action,
  entityType,
  entityId,
  details,
  note,
}: {
  adminId: string;
  adminEmail: string;
  adminName: string;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown> | null;
  note?: string | null;
}) {
  try {
    return await db.auditLog.create({
      data: {
        adminId,
        adminEmail,
        adminName,
        action,
        entityType,
        entityId,
        details: details ? JSON.parse(JSON.stringify(details)) : undefined,
        note,
      },
    });
  } catch (err) {
    console.error("Audit log creation error:", err);
    return null;
  }
}

/**
 * Simple in-memory rate limiter to protect auth endpoints against brute force attempts.
 */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, limit: number = 5, windowMs: number = 60000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);

  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true; // Allowed
  }

  if (entry.count >= limit) {
    return false; // Rate limit exceeded
  }

  entry.count++;
  return true;
}
