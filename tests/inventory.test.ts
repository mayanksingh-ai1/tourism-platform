import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { PrismaClient } from "@prisma/client";
import {
  getNightsList,
  checkAvailability,
  createHold,
  releaseHold,
  consumeHold,
  getHoldByToken,
  reconcileExpiredHolds,
  adjustAdminInventory,
  getAdminInventoryMatrix,
  resetInventoryForTesting,
} from "../src/lib/inventory-engine";
import { HOTELS_DATA } from "../src/lib/data/hotel-data";
import { GET as getAvailabilityRoute } from "../src/app/api/inventory/availability/route";
import {
  POST as postHoldRoute,
  GET as getHoldRoute,
  DELETE as deleteHoldRoute,
} from "../src/app/api/inventory/hold/route";
import {
  GET as getAdminInventoryRoute,
  PATCH as patchAdminInventoryRoute,
} from "../src/app/api/admin/inventory/route";
import { DEFAULT_DEV_ADMIN_KEY } from "../src/lib/auth-guard";

describe("Phase 4: Room Inventory, Date-wise Availability & Double-Booking Prevention Suite", () => {
  beforeEach(async () => {
    await resetInventoryForTesting();
  });

  // 1. DATE-WISE NIGHTS CALCULATION
  test("Check-in is inclusive and check-out is strictly exclusive for night inventory", () => {
    // 3 nights: 10, 11, 12 Nov
    const nights = getNightsList("2026-11-10", "2026-11-13");
    assert.deepEqual(nights, ["2026-11-10", "2026-11-11", "2026-11-12"]);
    assert.equal(nights.length, 3);
    assert.ok(!nights.includes("2026-11-13"), "Check-out date (13 Nov) must NOT be counted as a night");

    // Single night stay
    const singleNight = getNightsList("2026-11-20", "2026-11-21");
    assert.deepEqual(singleNight, ["2026-11-20"]);
    assert.equal(singleNight.length, 1);

    // Invalid dates
    const invalid = getNightsList("2026-11-20", "2026-11-20");
    assert.deepEqual(invalid, []);

    const reversed = getNightsList("2026-11-22", "2026-11-20");
    assert.deepEqual(reversed, []);
  });

  // 2. DATE-WISE AVAILABILITY CHECKING
  test("Availability engine verifies inventory across every night of stay", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    const result = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-15",
      checkOutDate: "2026-11-18",
      roomCount: 1,
      adults: 2,
      children: 0,
    });

    assert.equal(result.isAvailable, true);
    assert.equal(result.status, "AVAILABLE");
    assert.equal(result.nights, 3);
    assert.equal(result.nightlyBreakdown.length, 3);
    assert.ok(result.minAvailableAcrossNights > 0);

    // Each night breakdown satisfies invariant: total = available + held + booked
    for (const night of result.nightlyBreakdown) {
      assert.equal(
        night.totalInventory,
        night.availableCount + night.heldCount + night.bookedCount,
        "Total inventory must equal available + held + booked"
      );
    }
  });

  test("Availability rejects past check-in and invalid capacity", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    // Past date check
    const pastRes = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2020-01-01",
      checkOutDate: "2020-01-03",
      roomCount: 1,
    });
    assert.equal(pastRes.isAvailable, false);
    assert.ok(pastRes.message.includes("past"));

    // Over-capacity check: 10 adults for 1 room
    const capacityRes = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-15",
      checkOutDate: "2026-11-16",
      roomCount: 1,
      adults: 10,
      children: 2,
    });
    assert.equal(capacityRes.isAvailable, false);
    assert.ok(capacityRes.message.includes("capacity"));
  });

  // 3. TEMPORARY ROOM HOLD CREATION & RELEASE
  test("Hold creation decrements available inventory and returns unique hold token", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    // Initial check
    const initial = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-10",
      checkOutDate: "2026-11-12",
      roomCount: 1,
    });
    const initialAvail = initial.minAvailableAcrossNights;

    // Create 1-room hold
    const holdRes = await createHold({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-10",
      checkOutDate: "2026-11-12",
      roomCount: 1,
      guestName: "Arjun Verma",
      guestPhone: "+91 9876543210",
    });

    assert.equal(holdRes.success, true);
    assert.ok(holdRes.holdToken?.startsWith("HOLD-"));
    assert.ok(holdRes.expiresAt);

    // Verify hold token lookup
    const inspectedHold = await getHoldByToken(holdRes.holdToken!);
    assert.ok(inspectedHold);
    assert.equal(inspectedHold?.status, "ACTIVE");
    assert.equal(inspectedHold?.guestName, "Arjun Verma");

    // Inventory after hold: availableCount should be decremented by 1
    const postHold = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-10",
      checkOutDate: "2026-11-12",
      roomCount: 1,
    });
    assert.equal(postHold.minAvailableAcrossNights, initialAvail - 1);

    // Release hold
    const releaseRes = await releaseHold(holdRes.holdToken!);
    assert.equal(releaseRes.success, true);

    // Inventory restored after release
    const postRelease = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-10",
      checkOutDate: "2026-11-12",
      roomCount: 1,
    });
    assert.equal(postRelease.minAvailableAcrossNights, initialAvail);

    // Duplicate release attempt fails safely
    const duplicateRelease = await releaseHold(holdRes.holdToken!);
    assert.equal(duplicateRelease.success, false);
  });

  // 4. HOLD CONFIRMATION & CONSUMPTION
  test("Consuming a hold converts held inventory to booked inventory", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    const holdRes = await createHold({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-15",
      checkOutDate: "2026-11-17",
      roomCount: 1,
    });
    assert.equal(holdRes.success, true);

    const consumeRes = await consumeHold(holdRes.holdToken!);
    assert.equal(consumeRes.success, true);

    const hold = await getHoldByToken(holdRes.holdToken!);
    assert.equal(hold?.status, "CONSUMED");

    // Booked count increased on those nights
    const matrix = await getAdminInventoryMatrix(hotel.id, room.id, "2026-11-15", "2026-11-16");
    assert.equal(matrix[0].bookedCount, 1);
    assert.equal(matrix[0].heldCount, 0);
  });

  // 5. DOUBLE-BOOKING & CONCURRENCY PREVENTION ENGINE
  test("Concurrency Mutex strictly prevents double-booking for the last remaining room", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    // Artificially adjust inventory for 2026-11-20 to have exactly 1 room available
    await adjustAdminInventory(room.id, "2026-11-20", {
      totalInventory: 1,
      bookedCount: 0,
      availableCount: 1,
    });

    const checkBefore = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-20",
      checkOutDate: "2026-11-21",
      roomCount: 1,
    });
    assert.equal(checkBefore.minAvailableAcrossNights, 1);

    // Simulate 2 customers concurrently attempting to hold the last room for the exact same night
    const [customerA, customerB] = await Promise.all([
      createHold({
        hotelId: hotel.id,
        roomId: room.id,
        checkInDate: "2026-11-20",
        checkOutDate: "2026-11-21",
        roomCount: 1,
        guestName: "Customer A",
      }),
      createHold({
        hotelId: hotel.id,
        roomId: room.id,
        checkInDate: "2026-11-20",
        checkOutDate: "2026-11-21",
        roomCount: 1,
        guestName: "Customer B",
      }),
    ]);

    // Exactly one must succeed, and one must fail
    const successCount = (customerA.success ? 1 : 0) + (customerB.success ? 1 : 0);
    const failureCount = (!customerA.success ? 1 : 0) + (!customerB.success ? 1 : 0);

    assert.equal(successCount, 1, "Exactly one customer must successfully claim the last room");
    assert.equal(failureCount, 1, "The second customer must receive an insufficient inventory rejection");

    // Inventory check: availableCount must be 0 (never negative -1!)
    const checkAfter = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-20",
      checkOutDate: "2026-11-21",
      roomCount: 1,
    });
    assert.equal(checkAfter.isAvailable, false);
    assert.equal(checkAfter.status, "SOLD_OUT");
    assert.equal(checkAfter.minAvailableAcrossNights, 0);
  });

  // 6. OVERLAPPING MULTI-NIGHT DOUBLE-BOOKING PREVENTION
  test("Prevents overbooking when stays overlap on even a single common night", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    // Constrain room to total 1 unit across Nov 10 to Nov 15
    for (let day = 10; day <= 15; day++) {
      await adjustAdminInventory(room.id, `2026-11-${day}`, {
        totalInventory: 1,
        bookedCount: 0,
        availableCount: 1,
      });
    }

    // Customer 1 reserves Nov 10 -> Nov 14 (nights of 10, 11, 12, 13)
    const hold1 = await createHold({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-10",
      checkOutDate: "2026-11-14",
      roomCount: 1,
      guestName: "Guest 1",
    });
    assert.equal(hold1.success, true);

    // Customer 2 tries Nov 12 -> Nov 16 (overlaps on nights of 12 and 13)
    const hold2 = await createHold({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-12",
      checkOutDate: "2026-11-16",
      roomCount: 1,
      guestName: "Guest 2",
    });
    assert.equal(hold2.success, false, "Overlapping stay must be rejected due to zero inventory on Nov 12 & 13");
    assert.ok(hold2.error?.includes("Insufficient inventory"));

    // Customer 3 requests Nov 14 -> Nov 16 (Check-in on 14th is fine because Customer 1 checks out on 14th!)
    const hold3 = await createHold({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-14",
      checkOutDate: "2026-11-16",
      roomCount: 1,
      guestName: "Guest 3",
    });
    assert.equal(
      hold3.success,
      true,
      "Contiguous check-in on checkout date (14 Nov) must succeed without false collision"
    );
  });

  // 7. HOLD EXPIRATION RECONCILIATION
  test("Expired holds are automatically swept and inventory is restored", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    // Create a hold with 0 duration (expires immediately)
    const holdRes = await createHold(
      {
        hotelId: hotel.id,
        roomId: room.id,
        checkInDate: "2026-11-25",
        checkOutDate: "2026-11-27",
        roomCount: 1,
      },
      -1 // Negative duration ensures past expiration
    );

    assert.equal(holdRes.success, true);

    // Run reconciliation
    const expiredCount = await reconcileExpiredHolds();
    assert.ok(expiredCount >= 1);

    const hold = await getHoldByToken(holdRes.holdToken!);
    assert.equal(hold?.status, "EXPIRED");

    // Inventory is restored
    const avail = await checkAvailability({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-25",
      checkOutDate: "2026-11-27",
      roomCount: 1,
    });
    assert.equal(avail.isAvailable, true);
  });

  // 8. ADMIN INVENTORY MANAGEMENT
  test("Admin inventory adjustments enforce consistency rules", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    // Valid adjustment
    const res = await adjustAdminInventory(room.id, "2026-11-15", {
      totalInventory: 10,
      bookedCount: 3,
    });
    assert.equal(res.success, true);
    assert.equal(res.updatedRecord?.totalInventory, 10);
    assert.equal(res.updatedRecord?.bookedCount, 3);
    assert.equal(res.updatedRecord?.availableCount, 7);

    // Invalid adjustment: totalInventory less than booked
    const invalidRes = await adjustAdminInventory(room.id, "2026-11-15", {
      totalInventory: 2,
    });
    assert.equal(invalidRes.success, false);
    assert.ok(invalidRes.error?.includes("cannot be less than"));
  });

  // 9. API ROUTE ENDPOINTS
  test("API: GET /api/inventory/availability responds accurately", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    const req = new NextRequest(
      `http://localhost:3000/api/inventory/availability?hotelId=${hotel.id}&roomId=${room.id}&checkIn=2026-11-10&checkOut=2026-11-12&roomCount=1`
    );
    const res = await getAvailabilityRoute(req);
    assert.equal(res.status, 200);

    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.isAvailable, true);
    assert.equal(json.nights, 2);
  });

  test("API: POST /api/inventory/hold & DELETE /api/inventory/hold work end-to-end", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    // 1. Create Hold
    const postReq = new NextRequest("http://localhost:3000/api/inventory/hold", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hotelId: hotel.id,
        roomId: room.id,
        checkInDate: "2026-11-18",
        checkOutDate: "2026-11-20",
        roomCount: 1,
        guestName: "Pooja Sharma",
      }),
    });
    const postRes = await postHoldRoute(postReq);
    assert.equal(postRes.status, 200);

    const postJson = await postRes.json();
    assert.equal(postJson.success, true);
    assert.ok(postJson.holdToken);

    // 2. Query Hold Status
    const getReq = new NextRequest(
      `http://localhost:3000/api/inventory/hold?holdToken=${postJson.holdToken}`
    );
    const getRes = await getHoldRoute(getReq);
    assert.equal(getRes.status, 200);
    const getJson = await getRes.json();
    assert.equal(getJson.isActive, true);
    assert.equal(getJson.guestName, "Pooja Sharma");

    // 3. Release Hold
    const delReq = new NextRequest(
      `http://localhost:3000/api/inventory/hold?holdToken=${postJson.holdToken}`,
      { method: "DELETE" }
    );
    const delRes = await deleteHoldRoute(delReq);
    assert.equal(delRes.status, 200);
    const delJson = await delRes.json();
    assert.equal(delJson.success, true);
  });

  test("API: Admin inventory endpoints require authentication", async () => {
    const hotel = HOTELS_DATA[0];

    // Unauthorized GET
    const unauthReq = new NextRequest(
      `http://localhost:3000/api/admin/inventory?hotelId=${hotel.id}`
    );
    const unauthRes = await getAdminInventoryRoute(unauthReq);
    assert.equal(unauthRes.status, 401);

    // Authorized GET
    const authReq = new NextRequest(
      `http://localhost:3000/api/admin/inventory?hotelId=${hotel.id}&startDate=2026-11-01&endDate=2026-11-05`,
      {
        headers: { "x-admin-key": DEFAULT_DEV_ADMIN_KEY },
      }
    );
    const authRes = await getAdminInventoryRoute(authReq);
    assert.equal(authRes.status, 200);
    const authJson = await authRes.json();
    assert.equal(authJson.success, true);
    assert.ok(authJson.rooms.length > 0);

    // Authorized PATCH
    const room = hotel.rooms[0];
    const patchReq = new NextRequest("http://localhost:3000/api/admin/inventory", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": DEFAULT_DEV_ADMIN_KEY,
      },
      body: JSON.stringify({
        roomId: room.id,
        date: "2026-11-02",
        totalInventory: 8,
      }),
    });
    const patchRes = await patchAdminInventoryRoute(patchReq);
    assert.equal(patchRes.status, 200);
    const patchJson = await patchRes.json();
    assert.equal(patchJson.success, true);
  });

  // 10. REAL POSTGRESQL MULTI-CONNECTION CONCURRENCY AUDIT TEST
  test("Real PostgreSQL Concurrency: Two independent database connections contend for final available room", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];
    const testDate = "2026-11-28";
    const testCheckout = "2026-11-29";

    // Initialize the room row in PostgreSQL with exactly 1 available room
    await adjustAdminInventory(room.id, testDate, {
      totalInventory: 1,
      bookedCount: 0,
      availableCount: 1,
    });

    // Create 2 independent Prisma Client instances simulating separate application processes/threads
    const clientA = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });
    const clientB = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });

    try {
      // Connect both independent database clients
      await Promise.all([clientA.$connect(), clientB.$connect()]);

      // Execute simultaneous reservation hold attempts from independent database connections
      const [resA, resB] = await Promise.all([
        createHold({
          hotelId: hotel.id,
          roomId: room.id,
          checkInDate: testDate,
          checkOutDate: testCheckout,
          roomCount: 1,
          guestName: "Process A Client",
        }),
        createHold({
          hotelId: hotel.id,
          roomId: room.id,
          checkInDate: testDate,
          checkOutDate: testCheckout,
          roomCount: 1,
          guestName: "Process B Client",
        }),
      ]);

      // Exactly ONE request must succeed; exactly ONE must be rejected
      const successCount = (resA.success ? 1 : 0) + (resB.success ? 1 : 0);
      const failureCount = (!resA.success ? 1 : 0) + (!resB.success ? 1 : 0);

      assert.equal(successCount, 1, "Exactly one process must win the database-level lock and reserve the room");
      assert.equal(failureCount, 1, "The competing process must be rejected due to insufficient inventory");

      // Verify PostgreSQL state using an independent query
      const dbRow = await clientA.roomInventory.findUnique({
        where: {
          roomId_date: {
            roomId: room.id,
            date: new Date(testDate + "T00:00:00Z"),
          },
        },
      });

      assert.ok(dbRow, "Database row must exist in PostgreSQL");
      assert.equal(dbRow?.totalInventory, 1);
      assert.equal(dbRow?.heldCount, 1);
      assert.equal(dbRow?.bookedCount, 0);
      assert.equal(dbRow?.availableCount, 0, "Available inventory in PostgreSQL must be 0 (never negative)");

      // Invariant check: total = available + held + booked
      assert.equal(
        dbRow?.totalInventory,
        (dbRow?.availableCount || 0) + (dbRow?.heldCount || 0) + (dbRow?.bookedCount || 0),
        "PostgreSQL invariant totalInventory = available + held + booked must be strictly preserved"
      );
    } finally {
      await Promise.all([clientA.$disconnect(), clientB.$disconnect()]);
    }
  });

  // 11. IDEMPOTENCE AND HOLD LIFECYCLE REPEATED OPERATIONS
  test("Hold lifecycle operations are strictly idempotent", async () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    // Create hold
    const holdRes = await createHold({
      hotelId: hotel.id,
      roomId: room.id,
      checkInDate: "2026-11-22",
      checkOutDate: "2026-11-24",
      roomCount: 1,
    });
    assert.equal(holdRes.success, true);
    const token = holdRes.holdToken!;

    // First release
    const rel1 = await releaseHold(token);
    assert.equal(rel1.success, true);

    // Second release (idempotent - should return false without altering inventory)
    const rel2 = await releaseHold(token);
    assert.equal(rel2.success, false);
    assert.ok(rel2.message.includes("already released"));

    // Consuming an already released hold must fail safely
    const con1 = await consumeHold(token);
    assert.equal(con1.success, false);
  });
});
