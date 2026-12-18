import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, hasPermission, isAdminRole, type SessionUser } from "./auth";

export const DEFAULT_DEV_ADMIN_KEY = "kashivindhya_dev_admin_2026";

export interface AdminAuthCheckResult {
  isAuthorized: boolean;
  adminUser?: SessionUser;
  errorResponse?: NextResponse;
}

/**
 * Validates admin authentication and authorization for admin-restricted API routes synchronously
 * using static secret headers (x-admin-key or Authorization: Bearer).
 * Preserves backwards compatibility for existing automated test suites.
 */
export function validateAdminAuth(req: NextRequest): AdminAuthCheckResult {
  const configuredSecret =
    process.env.ADMIN_API_SECRET ||
    (process.env.NODE_ENV !== "production" ? DEFAULT_DEV_ADMIN_KEY : undefined);

  if (!configuredSecret) {
    return {
      isAuthorized: false,
      errorResponse: NextResponse.json(
        {
          error: "Unauthorized: Admin API secret is not configured in server environment.",
        },
        { status: 401 }
      ),
    };
  }

  // Extract from headers
  const adminKeyHeader = req.headers.get("x-admin-key");
  const authHeader = req.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.substring(7).trim()
    : null;

  const providedKey = adminKeyHeader || bearerToken;

  if (!providedKey || providedKey !== configuredSecret) {
    return {
      isAuthorized: false,
      errorResponse: NextResponse.json(
        {
          error: "Unauthorized: Invalid or missing admin credentials.",
          hint: "Provide valid admin secret via 'x-admin-key' or 'Authorization: Bearer <secret>' header.",
        },
        { status: 401 }
      ),
    };
  }

  return {
    isAuthorized: true,
    adminUser: {
      id: "system_admin_key",
      name: "System Admin Key",
      email: "admin@kashivindhya.com",
      phone: null,
      whatsappNumber: null,
      role: "SUPER_ADMIN",
    },
  };
}

/**
 * Async authoritative admin authentication & role-based authorization check.
 * Validates either:
 * 1. Verified database session cookie (Role: SUPER_ADMIN, ADMIN, STAFF).
 * 2. Static Admin API secret header (treated as SUPER_ADMIN system caller).
 */
export async function requireAdminApiAuth(
  req: NextRequest,
  minimumRequiredRole: "STAFF" | "ADMIN" | "SUPER_ADMIN" = "STAFF"
): Promise<AdminAuthCheckResult> {
  // 1. Check verified session cookie first
  const sessionUser = await getSessionUser(req);
  if (sessionUser) {
    if (!isAdminRole(sessionUser.role)) {
      return {
        isAuthorized: false,
        errorResponse: NextResponse.json(
          { error: "Forbidden: Customer accounts cannot access administrative APIs." },
          { status: 403 }
        ),
      };
    }

    if (!hasPermission(sessionUser.role, minimumRequiredRole)) {
      return {
        isAuthorized: false,
        errorResponse: NextResponse.json(
          {
            error: `Forbidden: Requires minimum ${minimumRequiredRole} privilege (current: ${sessionUser.role}).`,
          },
          { status: 403 }
        ),
      };
    }

    return {
      isAuthorized: true,
      adminUser: sessionUser,
    };
  }

  // 2. Check static secret headers (for CLI / tests / automated hooks)
  const keyCheck = validateAdminAuth(req);
  if (keyCheck.isAuthorized) {
    return keyCheck;
  }

  return {
    isAuthorized: false,
    errorResponse: NextResponse.json(
      {
        error: "Unauthorized: Active administrative session or valid admin API key is required.",
      },
      { status: 401 }
    ),
  };
}
