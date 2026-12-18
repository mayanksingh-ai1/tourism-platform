import { test, describe, before } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { hashPassword, verifyPassword, AUTH_COOKIE_NAME } from "../src/lib/auth";
import { POST as registerHandler } from "../src/app/api/auth/register/route";
import { POST as loginHandler } from "../src/app/api/auth/login/route";
import { POST as logoutHandler } from "../src/app/api/auth/logout/route";
import { GET as meHandler, PUT as updateProfileHandler } from "../src/app/api/auth/me/route";
import { POST as createBookingHandler, GET as listBookingsHandler } from "../src/app/api/bookings/route";
import { GET as getBookingHandler, PATCH as cancelBookingHandler } from "../src/app/api/bookings/[bookingId]/route";
import { db } from "../src/lib/db";
import { HOTELS_DATA } from "../src/lib/data/hotel-data";

describe("Phase 6: Customer Authentication, Booking Submission & WhatsApp Flow Suite", () => {
  const testEmail = `test_guest_${Date.now()}@example.com`;
  const otherUserEmail = `other_guest_${Date.now()}@example.com`;
  const testPassword = "SecurePassword@123";
  let authCookieHeader = "";
  let otherAuthCookieHeader = "";
  let createdBookingCode = "";

  before(async () => {
    // Ensure clean state for test accounts if any leftovers
    try {
      await db.session.deleteMany({
        where: { user: { email: { in: [testEmail, otherUserEmail] } } },
      });
      await db.booking.deleteMany({
        where: { user: { email: { in: [testEmail, otherUserEmail] } } },
      });
      await db.user.deleteMany({
        where: { email: { in: [testEmail, otherUserEmail] } },
      });
    } catch {
      // Clean start
    }
  });

  // ==========================================
  // 1. Password Hashing & Crypto Security
  // ==========================================
  describe("Password Hashing & Cryptographic Security", () => {
    test("hashPassword produces bcrypt hash and does not match plaintext", async () => {
      const hash = await hashPassword(testPassword);
      assert.notEqual(hash, testPassword);
      assert.ok(hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$"));

      const isMatch = await verifyPassword(testPassword, hash);
      assert.equal(isMatch, true);

      const isWrongMatch = await verifyPassword("WrongPassword456", hash);
      assert.equal(isWrongMatch, false);
    });
  });

  // ==========================================
  // 2. Customer Registration Flow
  // ==========================================
  describe("Customer Registration Endpoint (POST /api/auth/register)", () => {
    test("Successfully registers a new customer with valid inputs", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Rahul Sharma",
          email: testEmail,
          phone: "9876543210",
          whatsappNumber: "9876543210",
          password: testPassword,
          confirmPassword: testPassword,
        }),
      });

      const res = await registerHandler(req);
      assert.equal(res.status, 201);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.user.email, testEmail);
      assert.equal(json.user.role, "CUSTOMER");
      assert.equal(json.user.passwordHash, undefined, "Must NEVER leak password hash");

      // Verify session cookie was set
      const setCookie = res.headers.get("set-cookie");
      assert.ok(setCookie && setCookie.includes(AUTH_COOKIE_NAME));
      authCookieHeader = setCookie.split(";")[0];
    });

    test("Rejects duplicate email registration with 409 Conflict", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Duplicate User",
          email: testEmail,
          phone: "9876543210",
          password: testPassword,
          confirmPassword: testPassword,
        }),
      });

      const res = await registerHandler(req);
      assert.equal(res.status, 409);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.ok(json.error.includes("already registered"));
    });

    test("Rejects invalid mobile or mismatched passwords with 400 Bad Request", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "R",
          email: "invalid-email",
          phone: "12345",
          password: "pass",
          confirmPassword: "pass2",
        }),
      });

      const res = await registerHandler(req);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.ok(json.details);
    });
  });

  // ==========================================
  // 3. Customer Login & Session Flow
  // ==========================================
  describe("Customer Login Endpoint (POST /api/auth/login)", () => {
    test("Successfully logs in with valid credentials and sets session cookie", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword,
        }),
      });

      const res = await loginHandler(req);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.user.email, testEmail);
      assert.equal(json.user.passwordHash, undefined);

      const setCookie = res.headers.get("set-cookie");
      assert.ok(setCookie && setCookie.includes(AUTH_COOKIE_NAME));
      authCookieHeader = setCookie.split(";")[0];
    });

    test("Rejects incorrect password with 401 Unauthorized", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          password: "WrongPassword!999",
        }),
      });

      const res = await loginHandler(req);
      assert.equal(res.status, 401);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.ok(json.error.includes("Invalid email or password"));
    });

    test("Rejects non-existent email with 401 Unauthorized", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "non_existent_ghost_user@example.com",
          password: "AnyPassword123",
        }),
      });

      const res = await loginHandler(req);
      assert.equal(res.status, 401);
    });
  });

  // ==========================================
  // 4. Session Validation & Profile Management
  // ==========================================
  describe("Session Verification & Profile Management (GET / PUT /api/auth/me)", () => {
    test("GET /api/auth/me returns authenticated user details when session cookie is provided", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/me", {
        headers: { Cookie: authCookieHeader },
      });

      const res = await meHandler(req);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.user.email, testEmail);
    });

    test("GET /api/auth/me rejects unauthenticated request with 401", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/me");
      const res = await meHandler(req);
      assert.equal(res.status, 401);
    });

    test("PUT /api/auth/me updates customer profile fields securely", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: authCookieHeader,
        },
        body: JSON.stringify({
          name: "Rahul Sharma Updated",
          phone: "9811223344",
        }),
      });

      const res = await updateProfileHandler(req);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.user.name, "Rahul Sharma Updated");
      assert.equal(json.user.phone, "9811223344");
    });
  });

  // ==========================================
  // 5. Room Booking Enquiry Flow & Inventory Hold
  // ==========================================
  describe("Room Booking Enquiry Flow (POST /api/bookings)", () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];
    const checkInDate = "2026-11-20";
    const checkOutDate = "2026-11-22"; // 2 nights

    test("Creates room booking enquiry with atomic 15-minute hold and server-side pricing", async () => {
      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: authCookieHeader,
        },
        body: JSON.stringify({
          hotelId: hotel.id,
          roomId: room.id,
          checkInDate,
          checkOutDate,
          adults: 2,
          children: 0,
          roomCount: 1,
          guestName: "Rahul Sharma",
          guestEmail: testEmail,
          guestPhone: "9876543210",
          whatsappNumber: "9876543210",
          selectedServices: [
            {
              serviceId: "svc-royal-sattvic-thali",
              quantity: 2, // 2 x ₹750 = ₹1,500
            },
          ],
          specialRequests: "River facing room requested",
        }),
      });

      const res = await createBookingHandler(req);
      assert.equal(res.status, 201);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.booking.bookingCode.startsWith("KV-"));
      createdBookingCode = json.booking.bookingCode;

      // Status invariants
      assert.equal(json.booking.status, "ENQUIRY_RECEIVED");
      assert.ok(json.booking.holdToken.startsWith("HOLD-"));
      assert.ok(json.booking.holdExpiresAt);

      // Price calculation validation: Room (2 nights * basePrice) + Service (2 * 750)
      const expectedRoomTotal = room.basePrice * 2 * 1;
      const expectedServicesTotal = 1500;
      assert.equal(json.booking.roomTotal, expectedRoomTotal);
      assert.equal(json.booking.servicesTotal, expectedServicesTotal);
      assert.equal(json.booking.grandTotal, expectedRoomTotal + expectedServicesTotal);

      // WhatsApp URL validation
      assert.ok(json.whatsappUrl.includes("wa.me/918957798493"));
      assert.ok(json.whatsappUrl.includes(createdBookingCode));
      assert.ok(json.whatsappUrl.includes(encodeURIComponent(hotel.name)));
    });

    test("Rejects booking enquiry with past check-in date", async () => {
      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: hotel.id,
          roomId: room.id,
          checkInDate: "2020-01-01",
          checkOutDate: "2020-01-03",
          adults: 2,
          roomCount: 1,
          guestName: "Rahul Sharma",
          guestEmail: testEmail,
          guestPhone: "9876543210",
        }),
      });

      const res = await createBookingHandler(req);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.ok(json.error.includes("past"));
    });

    test("Rejects booking enquiry where check-out is before check-in", async () => {
      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: hotel.id,
          roomId: room.id,
          checkInDate: "2026-11-25",
          checkOutDate: "2026-11-24",
          adults: 2,
          roomCount: 1,
          guestName: "Rahul Sharma",
          guestEmail: testEmail,
          guestPhone: "9876543210",
        }),
      });

      const res = await createBookingHandler(req);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.ok(json.error.includes("after check-in"));
    });

    test("Rejects booking enquiry exceeding room capacity", async () => {
      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: hotel.id,
          roomId: room.id,
          checkInDate: "2026-11-20",
          checkOutDate: "2026-11-22",
          adults: 15, // Room capacity is 3
          roomCount: 1,
          guestName: "Large Group",
          guestEmail: testEmail,
          guestPhone: "9876543210",
        }),
      });

      const res = await createBookingHandler(req);
      assert.equal(res.status, 400);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.ok(json.error.includes("exceeds capacity"));
    });
  });

  // ==========================================
  // 6. Customer Isolation & Authorization
  // ==========================================
  describe("Customer Data Isolation & Ownership Protection", () => {
    before(async () => {
      // Register a second customer
      const req = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Other Guest",
          email: otherUserEmail,
          phone: "9123456789",
          password: testPassword,
          confirmPassword: testPassword,
        }),
      });
      const res = await registerHandler(req);
      const setCookie = res.headers.get("set-cookie");
      if (setCookie) otherAuthCookieHeader = setCookie.split(";")[0];
    });

    test("Customer can view their own bookings via GET /api/bookings", async () => {
      const req = new NextRequest("http://localhost:3000/api/bookings", {
        headers: { Cookie: authCookieHeader },
      });

      const res = await listBookingsHandler(req);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.count >= 1);
      assert.ok(json.bookings.some((b: { bookingCode: string }) => b.bookingCode === createdBookingCode));
    });

    test("Customer cannot access another customer's booking (GET /api/bookings/[bookingId] returns 403)", async () => {
      const req = new NextRequest(
        `http://localhost:3000/api/bookings/${createdBookingCode}`,
        {
          headers: { Cookie: otherAuthCookieHeader }, // Authenticated as other customer
        }
      );

      const res = await getBookingHandler(req, {
        params: Promise.resolve({ bookingId: createdBookingCode }),
      });
      assert.equal(res.status, 403);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.ok(json.error.includes("not authorized"));
    });

    test("Customer can view their own booking detail", async () => {
      const req = new NextRequest(
        `http://localhost:3000/api/bookings/${createdBookingCode}`,
        {
          headers: { Cookie: authCookieHeader },
        }
      );

      const res = await getBookingHandler(req, {
        params: Promise.resolve({ bookingId: createdBookingCode }),
      });
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.booking.bookingCode, createdBookingCode);
    });

    test("Customer can cancel pending booking enquiry (PATCH /api/bookings/[bookingId])", async () => {
      const req = new NextRequest(
        `http://localhost:3000/api/bookings/${createdBookingCode}`,
        {
          method: "PATCH",
          headers: { Cookie: authCookieHeader },
        }
      );

      const res = await cancelBookingHandler(req, {
        params: Promise.resolve({ bookingId: createdBookingCode }),
      });
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.booking.status, "CANCELLED");
    });
  });

  // ==========================================
  // 7. Logout Flow
  // ==========================================
  describe("Logout Endpoint (POST /api/auth/logout)", () => {
    test("Destroys session and clears cookie", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/logout", {
        method: "POST",
        headers: { Cookie: authCookieHeader },
      });

      const res = await logoutHandler(req);
      assert.equal(res.status, 200);

      // Verify that subsequent getSession returns 401
      const meReq = new NextRequest("http://localhost:3000/api/auth/me", {
        headers: { Cookie: authCookieHeader },
      });
      const meRes = await meHandler(meReq);
      assert.equal(meRes.status, 401);
    });
  });
});
