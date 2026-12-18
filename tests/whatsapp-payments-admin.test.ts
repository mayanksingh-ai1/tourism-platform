import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { db } from "../src/lib/db";
import { hashPassword, createSession } from "../src/lib/auth";
import {
  getAdminWhatsAppNumber,
  formatAdminBookingNotificationMessage,
  generateAdminBookingWhatsAppUrl,
  DEFAULT_ADMIN_WHATSAPP_NUMBER,
} from "../src/lib/whatsapp";
import { verifyInventoryInvariant } from "../src/lib/inventory-engine";

import { POST as createBookingHandler } from "../src/app/api/bookings/route";
import { PATCH as patchBookingHandler } from "../src/app/api/bookings/[bookingId]/route";
import { POST as verifyPaymentHandler } from "../src/app/api/admin/payments/verify/route";
import { POST as rejectPaymentHandler } from "../src/app/api/admin/payments/reject/route";
import { POST as refundPaymentHandler } from "../src/app/api/admin/payments/refund/route";
import { GET as getOverviewHandler } from "../src/app/api/admin/overview/route";
import { GET as getReportsHandler } from "../src/app/api/admin/reports/route";
import { PUT as putSettingsHandler } from "../src/app/api/admin/settings/route";
import { PATCH as patchAdminBookingDetailHandler } from "../src/app/api/admin/bookings/[id]/route";

describe("Phase 8 & 9: WhatsApp Booking, Manual Payment Management & Admin Operations Suite", () => {
  let superAdminId: string;
  let adminId: string;
  let staffId: string;
  let customerId: string;

  let adminCookieHeader: string;
  let staffCookieHeader: string;
  let customerCookieHeader: string;

  let testHotelId: string;
  let testRoomId: string;

  before(async () => {
    // 1. Setup Users
    const passwordHash = await hashPassword("SecureAdminPass@2026");

    const superAdmin = await db.user.upsert({
      where: { email: "suite_super_p89@kashivindhya.com" },
      update: { role: "SUPER_ADMIN" },
      create: {
        name: "Super Administrator",
        email: "suite_super_p89@kashivindhya.com",
        passwordHash,
        role: "SUPER_ADMIN",
      },
    });
    superAdminId = superAdmin.id;

    const admin = await db.user.upsert({
      where: { email: "suite_admin_p89@kashivindhya.com" },
      update: { role: "ADMIN" },
      create: {
        name: "Operations Admin",
        email: "suite_admin_p89@kashivindhya.com",
        passwordHash,
        role: "ADMIN",
      },
    });
    adminId = admin.id;
    const adminSess = await createSession(adminId);
    adminCookieHeader = `kashivindhya_session=${adminSess}`;

    const staff = await db.user.upsert({
      where: { email: "suite_staff_p89@kashivindhya.com" },
      update: { role: "STAFF" },
      create: {
        name: "Desk Staff",
        email: "suite_staff_p89@kashivindhya.com",
        passwordHash,
        role: "STAFF",
      },
    });
    staffId = staff.id;
    const staffSess = await createSession(staffId);
    staffCookieHeader = `kashivindhya_session=${staffSess}`;

    const customer = await db.user.upsert({
      where: { email: "suite_customer_p89@example.com" },
      update: { role: "CUSTOMER" },
      create: {
        name: "Ramesh Sharma",
        email: "suite_customer_p89@example.com",
        phone: "9876543210",
        whatsappNumber: "9876543210",
        passwordHash,
        role: "CUSTOMER",
      },
    });
    customerId = customer.id;
    const customerSess = await createSession(customerId);
    customerCookieHeader = `kashivindhya_session=${customerSess}`;

    // 2. Fetch or create test hotel & room
    const hotel = await db.hotel.findFirst({
      where: { destination: "VARANASI", isActive: true },
      include: { rooms: { where: { isActive: true } } },
    });

    if (hotel && hotel.rooms.length > 0) {
      testHotelId = hotel.id;
      testRoomId = hotel.rooms[0].id;
    } else {
      const createdHotel = await db.hotel.create({
        data: {
          name: "Test Varanasi Heritage Haveli",
          slug: `test-varanasi-haveli-${Date.now()}`,
          destination: "VARANASI",
          address: "Ghat Road, Varanasi",
          landmark: "Near Dashashwamedh Ghat",
          tagline: "Spiritual stay",
          description: "Comfortable stay near the holy river Ganga.",
          featuredImage: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc",
          rooms: {
            create: {
              name: "Deluxe Ganga View",
              slug: `deluxe-ganga-${Date.now()}`,
              type: "DELUXE",
              basePrice: 4500,
              totalInventory: 5,
              description: "Spacious riverside room",
            },
          },
        },
        include: { rooms: true },
      });
      testHotelId = createdHotel.id;
      testRoomId = createdHotel.rooms[0].id;
    }
  });

  // 1. WhatsApp Configuration & Formatting
  describe("1. Centralized WhatsApp Configuration & Message Formatting", () => {
    test("Centralized WhatsApp number defaults to official number 918957798493", () => {
      const number = getAdminWhatsAppNumber();
      assert.strictEqual(number, DEFAULT_ADMIN_WHATSAPP_NUMBER);
      assert.strictEqual(number, "918957798493");
    });

    test("Formats admin notification message exactly according to Phase 8 specification", () => {
      const message = formatAdminBookingNotificationMessage({
        bookingCode: "KV-2026-1234",
        guestName: "Arun Patel",
        guestPhone: "9876543210",
        destination: "VARANASI",
        hotelName: "BrijRama Palace",
        roomName: "Royal Heritage Suite",
        checkInDate: "2026-11-10",
        checkOutDate: "2026-11-13",
        adults: 2,
        children: 1,
        additionalServices: ["Sunrise Boat Tour", "Sattvic Thali"],
        estimatedAmount: 18500,
        status: "ENQUIRY_RECEIVED",
      });

      assert.match(message, /Hello KashiVindhya Admin,/);
      assert.match(message, /A new booking enquiry has been received\./);
      assert.match(message, /Booking Reference: KV-2026-1234/);
      assert.match(message, /Customer Name: Arun Patel/);
      assert.match(message, /Customer Phone: 9876543210/);
      assert.match(message, /Destination: VARANASI/);
      assert.match(message, /Hotel: BrijRama Palace/);
      assert.match(message, /Room Category: Royal Heritage Suite/);
      assert.match(message, /Check-in: 2026-11-10/);
      assert.match(message, /Check-out: 2026-11-13/);
      assert.match(message, /Guests: 3/);
      assert.match(message, /Additional Services: Sunrise Boat Tour, Sattvic Thali/);
      assert.match(message, /Estimated Amount: ₹18,500/);
      assert.match(message, /Booking Status: ENQUIRY_RECEIVED/);
      assert.match(message, /Please contact the customer\./);
    });

    test("Generates valid URL encoded wa.me Click-to-Chat link", () => {
      const url = generateAdminBookingWhatsAppUrl({
        bookingCode: "KV-2026-9999",
        guestName: "Pooja Singh",
        guestPhone: "9123456789",
        destination: "MIRZAPUR",
        hotelName: "Vindhya Resort",
        roomName: "Standard Room",
        checkInDate: "2026-11-15",
        checkOutDate: "2026-11-17",
        estimatedAmount: 7000,
      });

      assert.ok(url.startsWith("https://wa.me/918957798493?text="));
      assert.ok(url.includes(encodeURIComponent("KV-2026-9999")));
      assert.ok(url.includes(encodeURIComponent("Pooja Singh")));
    });
  });

  // 2. Customer Booking Submission & Duplicate Prevention
  describe("2. Customer Booking Workflow & Duplicate Prevention", () => {
    let createdBookingCode: string;
    let createdBookingId: string;
    const testCustomerEmail = `suite_cust_${Date.now()}_${Math.random().toString(36).substring(2, 6)}@example.com`;

    test("POST /api/bookings submits enquiry, initializes NOT_RECEIVED payment, and holds inventory", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      const checkInStr = futureDate.toISOString().split("T")[0];
      futureDate.setDate(futureDate.getDate() + 2);
      const checkOutStr = futureDate.toISOString().split("T")[0];

      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: customerCookieHeader,
        },
        body: JSON.stringify({
          hotelId: testHotelId,
          roomId: testRoomId,
          checkInDate: checkInStr,
          checkOutDate: checkOutStr,
          roomCount: 1,
          adults: 2,
          children: 0,
          guestName: "Ramesh Sharma",
          guestEmail: testCustomerEmail,
          guestPhone: "9876543210",
        }),
      });

      const res = await createBookingHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 201);
      assert.strictEqual(json.success, true);
      assert.ok(json.booking.bookingCode.startsWith("KV-"));
      assert.strictEqual(json.booking.status, "ENQUIRY_RECEIVED");
      assert.ok(json.whatsappUrl.startsWith("https://wa.me/918957798493"));

      createdBookingCode = json.booking.bookingCode;
      createdBookingId = json.booking.id;

      // Verify PostgreSQL records
      const bookingDb = await db.booking.findUnique({
        where: { id: createdBookingId },
        include: { payments: true },
      });

      assert.ok(bookingDb);
      assert.strictEqual(bookingDb.paymentStatus, "NOT_RECEIVED");
      assert.strictEqual(bookingDb.payments.length, 1);
      assert.strictEqual(bookingDb.payments[0].status, "NOT_RECEIVED");
      assert.strictEqual(bookingDb.payments[0].amount, bookingDb.grandTotal);
    });

    test("POST /api/bookings prevents immediate duplicate submission within 30 seconds", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      const checkInStr = futureDate.toISOString().split("T")[0];
      futureDate.setDate(futureDate.getDate() + 2);
      const checkOutStr = futureDate.toISOString().split("T")[0];

      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: customerCookieHeader,
        },
        body: JSON.stringify({
          hotelId: testHotelId,
          roomId: testRoomId,
          checkInDate: checkInStr,
          checkOutDate: checkOutStr,
          roomCount: 1,
          adults: 2,
          children: 0,
          guestName: "Ramesh Sharma",
          guestEmail: testCustomerEmail,
          guestPhone: "9876543210",
        }),
      });

      const res = await createBookingHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.isDuplicate, true);
      assert.strictEqual(json.booking.bookingCode, createdBookingCode);
    });

    test("POST /api/bookings rejects check-in in the past with 400", async () => {
      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: testHotelId,
          roomId: testRoomId,
          checkInDate: "2020-01-01",
          checkOutDate: "2020-01-03",
          roomCount: 1,
          adults: 2,
          children: 0,
          guestName: "Past Guest",
          guestEmail: "past@example.com",
          guestPhone: "9876543210",
        }),
      });

      const res = await createBookingHandler(req);
      assert.strictEqual(res.status, 400);
    });

    test("PATCH /api/bookings/[id] allows customer to report manual payment UTR", async () => {
      const req = new NextRequest(`http://localhost:3000/api/bookings/${createdBookingCode}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: customerCookieHeader,
        },
        body: JSON.stringify({
          action: "REPORT_PAYMENT",
          transactionRef: "UTR987654321012",
          paymentMethod: "UPI_TRANSFER",
        }),
      });

      const res = await patchBookingHandler(req, {
        params: Promise.resolve({ bookingId: createdBookingCode }),
      });
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.booking.paymentStatus, "PAYMENT_REPORTED");
      assert.strictEqual(json.booking.paymentReference, "UTR987654321012");

      // Verify payment record in DB
      const paymentDb = await db.payment.findFirst({
        where: { bookingId: createdBookingId, status: "PAYMENT_REPORTED" },
      });
      assert.ok(paymentDb);
      assert.strictEqual(paymentDb.transactionRef, "UTR987654321012");
    });
  });

  // 3. Manual Payment Verification, Role RBAC & Atomic Concurrency Safety
  describe("3. Payment Verification & Booking Confirmation Lifecycle", () => {
    let testBookingId: string;
    let testCheckInStr: string;

    before(async () => {
      // Create a fresh enquiry for payment verification testing
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 14);
      testCheckInStr = futureDate.toISOString().split("T")[0];
      futureDate.setDate(futureDate.getDate() + 1);
      const testCheckOutStr = futureDate.toISOString().split("T")[0];

      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: customerCookieHeader,
        },
        body: JSON.stringify({
          hotelId: testHotelId,
          roomId: testRoomId,
          checkInDate: testCheckInStr,
          checkOutDate: testCheckOutStr,
          roomCount: 1,
          adults: 2,
          children: 0,
          guestName: "Verification Tester",
          guestEmail: `verify_${Date.now()}_${Math.random().toString(36).substring(2, 6)}@example.com`,
          guestPhone: "9988776655",
        }),
      });

      const res = await createBookingHandler(req);
      const json = await res.json();
      testBookingId = json.booking.id;
    });

    test("Direct transition to CONFIRMED is rejected if payment is NOT_RECEIVED", async () => {
      const req = new NextRequest(`http://localhost:3000/api/admin/bookings/${testBookingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: adminCookieHeader,
        },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });

      const res = await patchAdminBookingDetailHandler(req, {
        params: Promise.resolve({ id: testBookingId }),
      });
      const json = await res.json();

      assert.strictEqual(res.status, 400);
      assert.match(json.error, /PAYMENT_VERIFIED/);
    });

    test("STAFF role cannot verify payment (requires minimum ADMIN role)", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/payments/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: staffCookieHeader,
        },
        body: JSON.stringify({
          bookingId: testBookingId,
          transactionRef: "STAFF_UNAUTHORIZED",
        }),
      });

      const res = await verifyPaymentHandler(req);
      assert.strictEqual(res.status, 403);
    });

    test("ADMIN role successfully verifies payment, converts held room to booked, and confirms booking", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/payments/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          bookingId: testBookingId,
          transactionRef: "HDFC99887766",
          internalNotes: "Verified via bank mobile app",
        }),
      });

      const res = await verifyPaymentHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.booking.status, "CONFIRMED");
      assert.strictEqual(json.booking.paymentStatus, "PAYMENT_VERIFIED");
      assert.strictEqual(json.payment.status, "PAYMENT_VERIFIED");

      // Verify inventory invariant
      const invCheck = await verifyInventoryInvariant(testRoomId, testCheckInStr);
      assert.strictEqual(invCheck.isValid, true);
      assert.strictEqual(invCheck.total, invCheck.available + invCheck.held + invCheck.booked);
      assert.ok(invCheck.booked >= 1);
    });

    test("Second call to verify is idempotent and returns already confirmed", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/payments/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: adminCookieHeader,
        },
        body: JSON.stringify({ bookingId: testBookingId }),
      });

      const res = await verifyPaymentHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.success, true);
      assert.match(json.message, /already verified/);
    });

    test("ADMIN records refund, sets REFUNDED status, and restores booked inventory", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/payments/refund", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          bookingId: testBookingId,
          refundAmount: 4500,
          refundReason: "Customer emergency medical cancellation",
        }),
      });

      const res = await refundPaymentHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.booking.status, "CANCELLED");
      assert.strictEqual(json.booking.paymentStatus, "REFUNDED");
      assert.strictEqual(json.payment.status, "REFUNDED");

      // Verify inventory invariant restored
      const invCheck = await verifyInventoryInvariant(testRoomId, testCheckInStr);
      assert.strictEqual(invCheck.isValid, true);
      assert.strictEqual(invCheck.total, invCheck.available + invCheck.held + invCheck.booked);
    });
  });

  // 4. Payment Rejection Workflow
  describe("4. Payment Rejection Workflow", () => {
    let rejectBookingId: string;

    before(async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 20);
      const s = futureDate.toISOString().split("T")[0];
      futureDate.setDate(futureDate.getDate() + 1);
      const e = futureDate.toISOString().split("T")[0];

      const req = new NextRequest("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: testHotelId,
          roomId: testRoomId,
          checkInDate: s,
          checkOutDate: e,
          roomCount: 1,
          adults: 1,
          children: 0,
          guestName: "Reject Tester",
          guestEmail: `reject_${Date.now()}_${Math.random().toString(36).substring(2, 6)}@example.com`,
          guestPhone: "9112233445",
        }),
      });

      const res = await createBookingHandler(req);
      const json = await res.json();
      rejectBookingId = json.booking.id;
    });

    test("POST /api/admin/payments/reject requires mandatory rejection reason", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/payments/reject", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          bookingId: rejectBookingId,
          rejectionReason: "", // invalid empty reason
        }),
      });

      const res = await rejectPaymentHandler(req);
      assert.strictEqual(res.status, 400);
    });

    test("POST /api/admin/payments/reject updates status to PAYMENT_REJECTED and REJECTED", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/payments/reject", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          bookingId: rejectBookingId,
          rejectionReason: "Fake UTR submitted; bank confirms no funds received",
        }),
      });

      const res = await rejectPaymentHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.booking.status, "REJECTED");
      assert.strictEqual(json.booking.paymentStatus, "PAYMENT_REJECTED");
      assert.strictEqual(json.booking.rejectionReason, "Fake UTR submitted; bank confirms no funds received");
    });
  });

  // 5. Admin Dashboard Metrics, Reports & Settings
  describe("5. Admin Dashboard Metrics, Reports & Settings Operations", () => {
    test("GET /api/admin/overview returns real metrics with today's enquiries", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/overview", {
        headers: { cookie: staffCookieHeader },
      });

      const res = await getOverviewHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.success, true);
      assert.ok(typeof json.stats.todaysEnquiries === "number");
      assert.ok(typeof json.stats.paymentPending === "number");
      assert.ok(typeof json.stats.paymentVerified === "number");
      assert.ok(typeof json.stats.totalCustomers === "number");
    });

    test("GET /api/admin/reports generates aggregated destination and hotel breakdown", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/reports", {
        headers: { cookie: staffCookieHeader },
      });

      const res = await getReportsHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.success, true);
      assert.ok(json.destinationStats.VARANASI);
      assert.ok(json.destinationStats.MIRZAPUR);
      assert.ok(Array.isArray(json.hotelStats));
      assert.ok(Array.isArray(json.servicePopularity));
    });

    test("GET /api/admin/reports?export=csv returns valid text/csv format", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/reports?export=csv", {
        headers: { cookie: staffCookieHeader },
      });

      const res = await getReportsHandler(req);
      const contentType = res.headers.get("content-type") || "";
      const text = await res.text();

      assert.strictEqual(res.status, 200);
      assert.ok(contentType.includes("text/csv"));
      assert.ok(text.includes("Booking Code,Guest Name,Guest Email"));
    });

    test("STAFF cannot update platform settings (requires minimum ADMIN role)", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          cookie: staffCookieHeader,
        },
        body: JSON.stringify({ businessName: "Staff Tampering Attempt" }),
      });

      const res = await putSettingsHandler(req);
      assert.strictEqual(res.status, 403);
    });

    test("ADMIN can update platform settings and persists in PostgreSQL SystemSetting table", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          businessName: "KashiVindhya Premium Hospitality",
          adminWhatsAppNumber: "918957798493",
        }),
      });

      const res = await putSettingsHandler(req);
      const json = await res.json();

      assert.strictEqual(res.status, 200);
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.settings.businessName, "KashiVindhya Premium Hospitality");

      // Verify DB persistence
      const settingDb = await db.systemSetting.findUnique({
        where: { key: "businessName" },
      });
      assert.ok(settingDb);
      assert.strictEqual(settingDb.value, "KashiVindhya Premium Hospitality");
    });
  });

  after(async () => {
    // Clean up test sessions & users
    try {
      await db.session.deleteMany({
        where: { userId: { in: [superAdminId, adminId, staffId, customerId] } },
      });
    } catch {
      // Ignored
    }
  });
});
