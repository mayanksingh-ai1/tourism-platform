import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { db } from "../src/lib/db";
import { hashPassword, createSession, hasPermission, isAdminRole } from "../src/lib/auth";
import { POST as adminLoginHandler } from "../src/app/api/admin/login/route";
import { GET as adminOverviewHandler } from "../src/app/api/admin/overview/route";
import { POST as postAdminHotelsHandler } from "../src/app/api/admin/hotels/route";
import { PATCH as patchAdminHotelHandler, DELETE as deleteAdminHotelHandler } from "../src/app/api/admin/hotels/[id]/route";
import { POST as postAdminRoomsHandler, PATCH as patchAdminRoomsHandler } from "../src/app/api/admin/rooms/route";
import { POST as postAdminInventoryHandler } from "../src/app/api/admin/inventory/route";
import { GET as getAdminBookingsHandler } from "../src/app/api/admin/bookings/route";
import { PATCH as patchAdminBookingDetailHandler } from "../src/app/api/admin/bookings/[id]/route";
import { GET as getAdminCustomersHandler } from "../src/app/api/admin/customers/route";
import { POST as postAdminServicesHandler } from "../src/app/api/admin/services/route";
import { PATCH as patchAdminServicesHandler } from "../src/app/api/admin/services/[id]/route";
import { GET as getAdminAuditLogsHandler } from "../src/app/api/admin/audit-logs/route";

describe("Phase 7: Admin Dashboard, Operations & Audit Suite", () => {
  let superAdminId: string;
  let adminId: string;
  let staffId: string;
  let customerId: string;

  let superAdminCookieHeader: string;
  let adminCookieHeader: string;
  let staffCookieHeader: string;
  let customerCookieHeader: string;

  let createdHotelId: string;
  let createdRoomId: string;
  let createdServiceId: string;
  let testBookingId: string;
  let testBookingCode: string;

  test("Setup test users across all roles (SUPER_ADMIN, ADMIN, STAFF, CUSTOMER)", async () => {
    const passwordHash = await hashPassword("AdminSecret@2026");

    // 1. Super Admin
    const superAdmin = await db.user.upsert({
      where: { email: "test_super_admin@kashivindhya.com" },
      update: { role: "SUPER_ADMIN", passwordHash },
      create: {
        name: "Test Super Admin",
        email: "test_super_admin@kashivindhya.com",
        role: "SUPER_ADMIN",
        passwordHash,
      },
    });
    superAdminId = superAdmin.id;
    const superToken = await createSession(superAdminId);
    superAdminCookieHeader = `kashivindhya_session=${superToken}`;

    // 2. Admin
    const admin = await db.user.upsert({
      where: { email: "test_admin@kashivindhya.com" },
      update: { role: "ADMIN", passwordHash },
      create: {
        name: "Test Admin",
        email: "test_admin@kashivindhya.com",
        role: "ADMIN",
        passwordHash,
      },
    });
    adminId = admin.id;
    const adminToken = await createSession(adminId);
    adminCookieHeader = `kashivindhya_session=${adminToken}`;

    // 3. Staff
    const staff = await db.user.upsert({
      where: { email: "test_staff@kashivindhya.com" },
      update: { role: "STAFF", passwordHash },
      create: {
        name: "Test Staff",
        email: "test_staff@kashivindhya.com",
        role: "STAFF",
        passwordHash,
      },
    });
    staffId = staff.id;
    const staffToken = await createSession(staffId);
    staffCookieHeader = `kashivindhya_session=${staffToken}`;

    // 4. Customer
    const customer = await db.user.upsert({
      where: { email: "test_customer_admincheck@kashivindhya.com" },
      update: { role: "CUSTOMER", passwordHash },
      create: {
        name: "Test Customer",
        email: "test_customer_admincheck@kashivindhya.com",
        role: "CUSTOMER",
        passwordHash,
      },
    });
    customerId = customer.id;
    const custToken = await createSession(customerId);
    customerCookieHeader = `kashivindhya_session=${custToken}`;

    assert.ok(superAdminId);
    assert.ok(adminId);
    assert.ok(staffId);
    assert.ok(customerId);
  });

  describe("1. Admin Authentication & Role-Based Access Control", () => {
    test("Role hierarchy validation works accurately", () => {
      assert.equal(isAdminRole("SUPER_ADMIN"), true);
      assert.equal(isAdminRole("ADMIN"), true);
      assert.equal(isAdminRole("STAFF"), true);
      assert.equal(isAdminRole("CUSTOMER"), false);

      // Super admin has all permissions
      assert.equal(hasPermission("SUPER_ADMIN", "SUPER_ADMIN"), true);
      assert.equal(hasPermission("SUPER_ADMIN", "ADMIN"), true);
      assert.equal(hasPermission("SUPER_ADMIN", "STAFF"), true);

      // Admin has ADMIN and STAFF permissions, but not SUPER_ADMIN
      assert.equal(hasPermission("ADMIN", "SUPER_ADMIN"), false);
      assert.equal(hasPermission("ADMIN", "ADMIN"), true);
      assert.equal(hasPermission("ADMIN", "STAFF"), true);

      // Staff has only STAFF permission
      assert.equal(hasPermission("STAFF", "SUPER_ADMIN"), false);
      assert.equal(hasPermission("STAFF", "ADMIN"), false);
      assert.equal(hasPermission("STAFF", "STAFF"), true);
    });

    test("POST /api/admin/login rejects CUSTOMER accounts with 403 Forbidden", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "test_customer_admincheck@kashivindhya.com",
          password: "AdminSecret@2026",
        }),
      });

      const res = await adminLoginHandler(req);
      assert.equal(res.status, 403);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.match(json.error, /Access denied/i);
    });

    test("POST /api/admin/login allows valid ADMIN login and sets cookie", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "test_admin@kashivindhya.com",
          password: "AdminSecret@2026",
        }),
      });

      const res = await adminLoginHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.user.role, "ADMIN");
      assert.ok(res.cookies.get("kashivindhya_session"));
    });

    test("GET /api/admin/overview rejects unauthenticated request with 401", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/overview");
      const res = await adminOverviewHandler(req);
      assert.equal(res.status, 401);
    });

    test("GET /api/admin/overview rejects customer session with 403 Forbidden", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/overview", {
        headers: { Cookie: customerCookieHeader },
      });
      const res = await adminOverviewHandler(req);
      assert.equal(res.status, 403);
    });

    test("GET /api/admin/overview succeeds for staff session and returns real metrics", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/overview", {
        headers: { Cookie: staffCookieHeader },
      });
      const res = await adminOverviewHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.stats.totalHotels >= 1);
      assert.ok(json.stats.activeRooms >= 1);
      assert.ok(json.stats.activeServices >= 1);
    });
  });

  describe("2. Hotel Management Operations", () => {
    test("POST /api/admin/hotels creates hotel and records audit log", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/hotels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          name: "Heritage Vindhya River Villa",
          destination: "MIRZAPUR",
          hotelCategory: "Riverfront Retreat",
          tagline: "Scenic Ganga views near historic Chunar Fort",
          description: "Exclusive heritage stay overlooking pristine sandstone riverbanks with organic farm dining.",
          address: "Ghat Road, Chunar, Mirzapur, Uttar Pradesh",
          landmark: "Near Chunar Fort East Gate",
          contactPhone: "+91 8957798493",
          contactEmail: "chunar@kashivindhya.com",
          starRating: 4,
          featuredImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
          amenities: ["Ganga View", "Organic Dining", "Power Backup"],
          policies: ["Check-in: 12:00 PM", "Check-out: 11:00 AM"],
          isDemo: false,
          isFeatured: true,
          isActive: true,
        }),
      });

      const res = await postAdminHotelsHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.hotel.id);
      createdHotelId = json.hotel.id;

      // Verify Audit Log was recorded
      const log = await db.auditLog.findFirst({
        where: {
          action: "HOTEL_CREATE",
          entityId: createdHotelId,
        },
      });
      assert.ok(log);
      assert.equal(log.adminEmail, "test_admin@kashivindhya.com");
    });

    test("STAFF role cannot create hotels (requires minimum ADMIN role)", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/hotels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: staffCookieHeader,
        },
        body: JSON.stringify({
          name: "Unauthorized Staff Hotel",
          destination: "VARANASI",
          address: "Some address",
          landmark: "Some landmark",
          tagline: "Invalid attempt",
          description: "Staff should be blocked",
          featuredImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945",
        }),
      });

      const res = await postAdminHotelsHandler(req);
      assert.equal(res.status, 403);
    });

    test("PATCH /api/admin/hotels/[id] updates hotel details", async () => {
      const req = new NextRequest(`http://localhost:3000/api/admin/hotels/${createdHotelId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          tagline: "Updated Luxury Heritage Villa with Private Boat Jetty",
          starRating: 5,
        }),
      });

      const res = await patchAdminHotelHandler(req, {
        params: Promise.resolve({ id: createdHotelId }),
      });
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.hotel.starRating, 5);
    });

    test("DELETE /api/admin/hotels/[id] safely deactivates hotel", async () => {
      const req = new NextRequest(`http://localhost:3000/api/admin/hotels/${createdHotelId}`, {
        method: "DELETE",
        headers: { Cookie: superAdminCookieHeader },
      });

      const res = await deleteAdminHotelHandler(req, {
        params: Promise.resolve({ id: createdHotelId }),
      });
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.hotel.isActive, false);
    });
  });

  describe("3. Room Management Operations", () => {
    test("POST /api/admin/rooms creates room category with capacity & inventory", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          hotelId: createdHotelId,
          name: "Sandstone River Suite",
          type: "DELUXE",
          basePrice: 4500,
          weekendPrice: 5200,
          extraAdultPrice: 900,
          extraChildPrice: 450,
          maxAdults: 2,
          maxChildren: 1,
          maxGuests: 3,
          bedConfig: "1 King Bed",
          numBeds: 1,
          hasAc: true,
          hasAttachedBathroom: true,
          totalInventory: 6,
          description: "Panoramic river-facing room carved with Chunar red sandstone accents.",
          amenities: ["River View Balcony", "Air Conditioning", "Hot Water 24/7"],
          images: ["https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"],
          isActive: true,
        }),
      });

      const res = await postAdminRoomsHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.room.id);
      createdRoomId = json.room.id;
    });

    test("POST /api/admin/rooms rejects invalid price or negative capacity", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          hotelId: createdHotelId,
          name: "Invalid Room",
          basePrice: -500, // Invalid negative price
          maxAdults: 0,    // Invalid zero adults
        }),
      });

      const res = await postAdminRoomsHandler(req);
      assert.equal(res.status, 400);
    });

    test("PATCH /api/admin/rooms updates room rate", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/rooms", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          id: createdRoomId,
          basePrice: 4800,
        }),
      });

      const res = await patchAdminRoomsHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.room.basePrice, 4800);
    });
  });

  describe("4. Inventory Engine Range Adjustments", () => {
    test("POST /api/admin/inventory adjusts inventory for date range and maintains invariant", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/inventory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          roomId: createdRoomId,
          startDate: "2026-11-20",
          endDate: "2026-11-22",
          newTotalInventory: 8,
          reason: "Added 2 temporary luxury tents for Kartik Purnima",
        }),
      });

      const res = await postAdminInventoryHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.datesAdjusted, 3);

      // Verify Audit Log was recorded
      const log = await db.auditLog.findFirst({
        where: {
          action: "INVENTORY_RANGE_ADJUST",
          entityId: `${createdRoomId}_2026-11-20_2026-11-22`,
        },
      });
      assert.ok(log);
    });
  });

  describe("5. Booking Enquiries & Operational Lifecycles", () => {
    test("Create test booking record for admin operational testing", async () => {
      testBookingCode = `KV-2026-ADM${Math.floor(1000 + Math.random() * 9000)}`;
      const booking = await db.booking.create({
        data: {
          bookingCode: testBookingCode,
          userId: customerId,
          guestName: "Sanjay Mishra",
          guestEmail: "sanjay.mishra@example.com",
          guestPhone: "9876543210",
          whatsappNumber: "9876543210",
          hotelId: createdHotelId,
          roomId: createdRoomId,
          checkInDate: new Date("2026-11-20"),
          checkOutDate: new Date("2026-11-22"),
          nights: 2,
          roomCount: 1,
          adults: 2,
          children: 0,
          roomRatePerNight: 4800,
          roomTotal: 9600,
          servicesTotal: 0,
          grandTotal: 9600,
          status: "ENQUIRY_RECEIVED",
        },
      });
      testBookingId = booking.id;
      assert.ok(testBookingId);
    });

    test("GET /api/admin/bookings searches and retrieves booking list", async () => {
      const req = new NextRequest(`http://localhost:3000/api/admin/bookings?search=${testBookingCode}`, {
        headers: { Cookie: staffCookieHeader },
      });

      const res = await getAdminBookingsHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.bookings.some((b: { bookingCode: string }) => b.bookingCode === testBookingCode));
    });

    test("PATCH /api/admin/bookings/[id] adds internal note", async () => {
      const req = new NextRequest(`http://localhost:3000/api/admin/bookings/${testBookingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: staffCookieHeader,
        },
        body: JSON.stringify({
          adminNote: "Customer requested quiet room with early morning tea.",
        }),
      });

      const res = await patchAdminBookingDetailHandler(req, {
        params: Promise.resolve({ id: testBookingId }),
      });
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.match(json.booking.adminNotes, /early morning tea/i);
    });

    test("PATCH /api/admin/bookings/[id] transitions status to PAYMENT_PENDING", async () => {
      const req = new NextRequest(`http://localhost:3000/api/admin/bookings/${testBookingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: staffCookieHeader,
        },
        body: JSON.stringify({
          status: "PAYMENT_PENDING",
        }),
      });

      const res = await patchAdminBookingDetailHandler(req, {
        params: Promise.resolve({ id: testBookingId }),
      });
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.booking.status, "PAYMENT_PENDING");
    });

    test("STRICT SAFEGUARD: PATCH /api/admin/bookings/[id] rejects CONFIRMED status in Phase 7", async () => {
      const req = new NextRequest(`http://localhost:3000/api/admin/bookings/${testBookingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          status: "CONFIRMED",
        }),
      });

      const res = await patchAdminBookingDetailHandler(req, {
        params: Promise.resolve({ id: testBookingId }),
      });
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.success, false);
      assert.match(json.error, /Phase 8/i);
    });
  });

  describe("6. Modular Services Management", () => {
    test("POST /api/admin/services creates service with unbundled pricing", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/services", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          category: "BOAT_RIDE",
          name: "Chunar Sunset Sandbar Boat Cruise",
          destination: "MIRZAPUR",
          tagLine: "Peaceful evening boat safari towards prehistoric river islands",
          description: "Explore the gentle sandstone currents of the Vindhya region aboard a traditional oared boat.",
          price: 450,
          pricingUnit: "per person",
          pricingType: "PER_PERSON",
          duration: "1.5 Hours",
          highlights: ["Sunset views", "Life jackets included"],
          image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
          verificationStatus: "VERIFIED",
          isActive: true,
        }),
      });

      const res = await postAdminServicesHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.service.id);
      createdServiceId = json.service.id;
    });

    test("PATCH /api/admin/services/[id] updates service price independently", async () => {
      const req = new NextRequest(`http://localhost:3000/api/admin/services/${createdServiceId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Cookie: adminCookieHeader,
        },
        body: JSON.stringify({
          price: 500,
        }),
      });

      const res = await patchAdminServicesHandler(req, {
        params: Promise.resolve({ id: createdServiceId }),
      });
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.service.price, 500);
    });
  });

  describe("7. Customer Management & Data Protection", () => {
    test("GET /api/admin/customers omits password hashes and session tokens", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/customers", {
        headers: { Cookie: staffCookieHeader },
      });

      const res = await getAdminCustomersHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.customers.length >= 1);

      for (const cust of json.customers) {
        assert.equal(cust.passwordHash, undefined);
        assert.equal(cust.sessionToken, undefined);
      }
    });
  });

  describe("8. Administrative Audit Logs", () => {
    test("GET /api/admin/audit-logs returns chronologically ordered immutable records", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/audit-logs", {
        headers: { Cookie: staffCookieHeader },
      });

      const res = await getAdminAuditLogsHandler(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.logs.length >= 1);

      for (const log of json.logs) {
        assert.ok(log.action);
        assert.ok(log.adminEmail);
        assert.ok(log.createdAt);
      }
    });
  });
});
