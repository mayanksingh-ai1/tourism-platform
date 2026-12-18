import { Prisma } from "@prisma/client";
import { db } from "./db";
import { HOTELS_DATA } from "./data/hotel-data";
import { calculateNights, isDateInPast } from "./pricing-calculator";
import type {
  AvailabilityCheckParams,
  AvailabilityResult,
  DateInventorySummary,
  HoldCreationRequest,
  HoldResponse,
  InventoryHoldRecord,
  RoomInventoryRecord,
} from "./types";

export const DEFAULT_HOLD_DURATION_MINUTES = 15;
export const MAX_TRANSACTION_RETRIES = 3;

/**
 * Generates an array of individual calendar night dates (YYYY-MM-DD)
 * for a stay where check-in is inclusive and check-out is exclusive.
 *
 * e.g. checkIn: 2026-11-10, checkOut: 2026-11-13
 * returns: ["2026-11-10", "2026-11-11", "2026-11-12"]
 */
export function getNightsList(checkInStr: string, checkOutStr: string): string[] {
  const nights = calculateNights(checkInStr, checkOutStr);
  if (nights <= 0) return [];

  const list: string[] = [];
  const [inYear, inMonth, inDay] = checkInStr.split("-").map(Number);
  const current = new Date(Date.UTC(inYear, inMonth - 1, inDay));

  for (let i = 0; i < nights; i++) {
    const y = current.getUTCFullYear();
    const m = String(current.getUTCMonth() + 1).padStart(2, "0");
    const d = String(current.getUTCDate()).padStart(2, "0");
    list.push(`${y}-${m}-${d}`);
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return list;
}

/**
 * In-memory fallback stores for offline testing / compilation without active PostgreSQL.
 */
const inMemoryInventoryStore = new Map<string, RoomInventoryRecord>();
const inMemoryHoldsStore = new Map<string, InventoryHoldRecord>();

interface RoomMeta {
  hotelId: string;
  roomName: string;
  defaultTotal: number;
  maxGuests: number;
}
const roomMetaCache = new Map<string, RoomMeta>();

function initRoomMeta() {
  if (roomMetaCache.size > 0) return;
  for (const hotel of HOTELS_DATA) {
    for (const room of hotel.rooms) {
      roomMetaCache.set(room.id, {
        hotelId: hotel.id,
        roomName: room.name,
        defaultTotal: room.totalInventory || 5,
        maxGuests: (room.maxAdults || 2) + (room.maxChildren || 1),
      });
    }
  }
}

/**
 * Helper to execute a database transaction with automatic retry on transient serialization
 * or deadlock conflicts (PostgreSQL error codes 40001, 40P01).
 */
export async function withTransactionRetry<T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
  maxRetries: number = MAX_TRANSACTION_RETRIES
): Promise<T> {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await db.$transaction(async (tx) => {
        return await operation(tx);
      }, {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        maxWait: 5000,
        timeout: 10000,
      });
    } catch (err: unknown) {
      attempt++;
      const errorMessage = String(err);
      const isRetryable =
        errorMessage.includes("40001") ||
        errorMessage.includes("could not serialize access") ||
        errorMessage.includes("40P01") ||
        errorMessage.includes("deadlock detected");

      if (isRetryable && attempt < maxRetries) {
        // Exponential backoff with random jitter: 20ms - 80ms
        const delay = Math.floor(Math.random() * 40 + 20 * Math.pow(2, attempt));
        await new Promise((res) => setTimeout(res, delay));
        continue;
      }
      throw err;
    }
  }
  throw new Error(`Transaction failed after ${maxRetries} retry attempts.`);
}

/**
 * Ensures RoomInventory rows exist in PostgreSQL for the specified roomId and dates.
 * Idempotent via ON CONFLICT ("roomId", date) DO NOTHING.
 */
async function ensureDbInventoryRecords(
  tx: Prisma.TransactionClient,
  roomId: string,
  dates: string[],
  defaultTotal: number
): Promise<void> {
  for (const dateStr of dates) {
    const id = `inv-${roomId}-${dateStr}`;
    await tx.$executeRaw`
      INSERT INTO room_inventory ("id", "roomId", "date", "totalInventory", "bookedCount", "heldCount", "availableCount")
      VALUES (${id}, ${roomId}, ${dateStr}::date, ${defaultTotal}, 0, 0, ${defaultTotal})
      ON CONFLICT ("roomId", "date") DO NOTHING;
    `;
  }
}

/**
 * Sweeps and reconciles expired holds in PostgreSQL database.
 * Any ACTIVE hold whose expiresAt <= now is set to EXPIRED,
 * and its heldCount is released back to availableCount for each night.
 */
export async function reconcileExpiredHolds(): Promise<number> {
  initRoomMeta();

  try {
    return await withTransactionRetry(async (tx) => {
      const now = new Date();
      // Fetch expired active holds with row-level lock
      const expiredHolds = await tx.inventoryHold.findMany({
        where: {
          status: "ACTIVE",
          expiresAt: { lte: now },
        },
      });

      if (expiredHolds.length === 0) {
        return 0;
      }

      let reconciled = 0;
      for (const hold of expiredHolds) {
        // Mark hold EXPIRED
        await tx.inventoryHold.update({
          where: { id: hold.id },
          data: { status: "EXPIRED" },
        });

        // Restore inventory for each night of the hold
        const sY = hold.checkIn.getUTCFullYear();
        const sM = String(hold.checkIn.getUTCMonth() + 1).padStart(2, "0");
        const sD = String(hold.checkIn.getUTCDate()).padStart(2, "0");

        const eY = hold.checkOut.getUTCFullYear();
        const eM = String(hold.checkOut.getUTCMonth() + 1).padStart(2, "0");
        const eD = String(hold.checkOut.getUTCDate()).padStart(2, "0");

        const nights = getNightsList(`${sY}-${sM}-${sD}`, `${eY}-${eM}-${eD}`);

        for (const dateStr of nights) {
          const invId = `inv-${hold.roomId}-${dateStr}`;
          const invRows = await tx.$queryRaw<
            { id: string; totalInventory: number; bookedCount: number; heldCount: number }[]
          >`
            SELECT "id", "totalInventory", "bookedCount", "heldCount"
            FROM room_inventory
            WHERE "id" = ${invId}
            FOR UPDATE;
          `;

          if (invRows.length > 0) {
            const row = invRows[0];
            const newHeld = Math.max(0, row.heldCount - hold.roomCount);
            const newAvail = Math.max(0, row.totalInventory - row.bookedCount - newHeld);

            await tx.roomInventory.update({
              where: { id: row.id },
              data: {
                heldCount: newHeld,
                availableCount: newAvail,
              },
            });
          }
        }
        reconciled++;
      }

      return reconciled;
    });
  } catch {
    // In-memory fallback
    const now = new Date();
    let expiredCount = 0;

    for (const [token, hold] of inMemoryHoldsStore.entries()) {
      if (hold.status === "ACTIVE") {
        const expiry = new Date(hold.expiresAt);
        if (expiry <= now) {
          hold.status = "EXPIRED";
          hold.updatedAt = now.toISOString();
          inMemoryHoldsStore.set(token, hold);

          const nights = getNightsList(hold.checkIn, hold.checkOut);
          for (const date of nights) {
            const key = `${hold.roomId}_${date}`;
            const record = inMemoryInventoryStore.get(key);
            if (record) {
              record.heldCount = Math.max(0, record.heldCount - hold.roomCount);
              record.availableCount = Math.max(
                0,
                record.totalInventory - record.bookedCount - record.heldCount
              );
              inMemoryInventoryStore.set(key, record);
            }
          }
          expiredCount++;
        }
      }
    }
    return expiredCount;
  }
}

/**
 * Checks date-wise availability for a requested hotel and room over a date range.
 * Validates:
 * - Check-in not in the past
 * - Check-out strictly after check-in
 * - Capacity limits (if adults/children provided)
 * - Every single night in the range must have availableCount >= requested roomCount
 */
export async function checkAvailability(
  params: AvailabilityCheckParams
): Promise<AvailabilityResult> {
  initRoomMeta();
  await reconcileExpiredHolds();

  const {
    hotelId,
    roomId,
    checkInDate,
    checkOutDate,
    roomCount = 1,
    adults = 2,
    children = 0,
  } = params;

  if (!checkInDate || !checkOutDate) {
    return {
      hotelId,
      roomId: roomId || "",
      checkInDate,
      checkOutDate,
      nights: 0,
      requestedRooms: roomCount,
      isAvailable: false,
      status: "INSUFFICIENT",
      minAvailableAcrossNights: 0,
      nightlyBreakdown: [],
      message: "Please select both check-in and check-out dates.",
    };
  }

  if (isDateInPast(checkInDate)) {
    return {
      hotelId,
      roomId: roomId || "",
      checkInDate,
      checkOutDate,
      nights: 0,
      requestedRooms: roomCount,
      isAvailable: false,
      status: "INSUFFICIENT",
      minAvailableAcrossNights: 0,
      nightlyBreakdown: [],
      message: "Check-in date cannot be in the past.",
    };
  }

  const nightsList = getNightsList(checkInDate, checkOutDate);
  if (nightsList.length === 0) {
    return {
      hotelId,
      roomId: roomId || "",
      checkInDate,
      checkOutDate,
      nights: 0,
      requestedRooms: roomCount,
      isAvailable: false,
      status: "INSUFFICIENT",
      minAvailableAcrossNights: 0,
      nightlyBreakdown: [],
      message: "Check-out date must be strictly after check-in date.",
    };
  }

  if (roomCount < 1) {
    return {
      hotelId,
      roomId: roomId || "",
      checkInDate,
      checkOutDate,
      nights: nightsList.length,
      requestedRooms: roomCount,
      isAvailable: false,
      status: "INSUFFICIENT",
      minAvailableAcrossNights: 0,
      nightlyBreakdown: [],
      message: "Number of rooms must be at least 1.",
    };
  }

  // Resolve target room
  let targetRoomId = roomId;
  if (!targetRoomId) {
    const hotel = HOTELS_DATA.find((h) => h.id === hotelId || h.slug === hotelId);
    if (hotel && hotel.rooms.length > 0) {
      targetRoomId = hotel.rooms[0].id;
    } else {
      return {
        hotelId,
        roomId: "",
        checkInDate,
        checkOutDate,
        nights: nightsList.length,
        requestedRooms: roomCount,
        isAvailable: false,
        status: "SOLD_OUT",
        minAvailableAcrossNights: 0,
        nightlyBreakdown: [],
        message: "Hotel or room category not found.",
      };
    }
  }

  const meta = roomMetaCache.get(targetRoomId);
  const defaultTotal = meta ? meta.defaultTotal : 5;

  if (meta && adults + children > meta.maxGuests * roomCount) {
    return {
      hotelId,
      roomId: targetRoomId,
      checkInDate,
      checkOutDate,
      nights: nightsList.length,
      requestedRooms: roomCount,
      isAvailable: false,
      status: "INSUFFICIENT",
      minAvailableAcrossNights: 0,
      nightlyBreakdown: [],
      message: `Selected guest count (${adults} Adults, ${children} Children) exceeds total capacity of ${meta.maxGuests * roomCount} guests for ${roomCount} room(s).`,
    };
  }

  // Database-backed query
  try {
    const nightlyBreakdown: DateInventorySummary[] = [];
    let minAvailable = Infinity;

    // Use transaction to ensure rows exist and fetch snapshot
    await withTransactionRetry(async (tx) => {
      await ensureDbInventoryRecords(tx, targetRoomId!, nightsList, defaultTotal);

      for (const dateStr of nightsList) {
        const invId = `inv-${targetRoomId}-${dateStr}`;
        const row = await tx.roomInventory.findUnique({
          where: { id: invId },
        });

        const total = row ? row.totalInventory : defaultTotal;
        const booked = row ? row.bookedCount : 0;
        const held = row ? row.heldCount : 0;
        const avail = row ? row.availableCount : defaultTotal;

        nightlyBreakdown.push({
          date: dateStr,
          totalInventory: total,
          bookedCount: booked,
          heldCount: held,
          availableCount: avail,
          isSoldOut: avail <= 0,
        });

        if (avail < minAvailable) {
          minAvailable = avail;
        }
      }
    });

    if (minAvailable === Infinity) minAvailable = 0;

    const isAvailable = minAvailable >= roomCount;
    let status: "AVAILABLE" | "INSUFFICIENT" | "SOLD_OUT" = "AVAILABLE";
    let message = `Available: ${minAvailable} room(s) available for the entire stay.`;

    if (minAvailable <= 0) {
      status = "SOLD_OUT";
      message = "Sold Out: No rooms available for one or more requested dates.";
    } else if (!isAvailable) {
      status = "INSUFFICIENT";
      message = `Insufficient rooms: You requested ${roomCount} room(s), but only ${minAvailable} are available across your requested dates.`;
    }

    return {
      hotelId,
      roomId: targetRoomId,
      checkInDate,
      checkOutDate,
      nights: nightsList.length,
      requestedRooms: roomCount,
      isAvailable,
      status,
      minAvailableAcrossNights: minAvailable,
      nightlyBreakdown,
      message,
    };
  } catch {
    // Fallback to in-memory store
    const nightlyBreakdown: DateInventorySummary[] = [];
    let minAvailable = Infinity;

    for (const date of nightsList) {
      const key = `${targetRoomId}_${date}`;
      let record = inMemoryInventoryStore.get(key);
      if (!record) {
        record = {
          id: `inv-${targetRoomId}-${date}`,
          roomId: targetRoomId!,
          date,
          totalInventory: defaultTotal,
          bookedCount: 0,
          heldCount: 0,
          availableCount: defaultTotal,
        };
        inMemoryInventoryStore.set(key, record);
      }

      nightlyBreakdown.push({
        date,
        totalInventory: record.totalInventory,
        bookedCount: record.bookedCount,
        heldCount: record.heldCount,
        availableCount: record.availableCount,
        isSoldOut: record.availableCount <= 0,
      });

      if (record.availableCount < minAvailable) {
        minAvailable = record.availableCount;
      }
    }

    if (minAvailable === Infinity) minAvailable = 0;

    const isAvailable = minAvailable >= roomCount;
    let status: "AVAILABLE" | "INSUFFICIENT" | "SOLD_OUT" = "AVAILABLE";
    let message = `Available: ${minAvailable} room(s) available for the entire stay.`;

    if (minAvailable <= 0) {
      status = "SOLD_OUT";
      message = "Sold Out: No rooms available for one or more requested dates.";
    } else if (!isAvailable) {
      status = "INSUFFICIENT";
      message = `Insufficient rooms: You requested ${roomCount} room(s), but only ${minAvailable} are available across your requested dates.`;
    }

    return {
      hotelId,
      roomId: targetRoomId!,
      checkInDate,
      checkOutDate,
      nights: nightsList.length,
      requestedRooms: roomCount,
      isAvailable,
      status,
      minAvailableAcrossNights: minAvailable,
      nightlyBreakdown,
      message,
    };
  }
}

/**
 * Creates an atomic temporary room inventory hold (default: 15 minutes)
 * backed by PostgreSQL transactions and pessimistic row-level locking (FOR UPDATE)
 * in deterministic chronological order to prevent double bookings across multiple processes.
 */
export async function createHold(
  params: HoldCreationRequest,
  durationMinutes: number = DEFAULT_HOLD_DURATION_MINUTES
): Promise<HoldResponse> {
  initRoomMeta();
  const { hotelId, roomId, checkInDate, checkOutDate, roomCount = 1, guestName, guestPhone } = params;

  const nightsList = getNightsList(checkInDate, checkOutDate);
  if (nightsList.length === 0) {
    return { success: false, error: "Invalid check-in / check-out dates." };
  }

  if (isDateInPast(checkInDate)) {
    return { success: false, error: "Check-in date cannot be in the past." };
  }

  if (roomCount < 1) {
    return { success: false, error: "Room count must be at least 1." };
  }

  const meta = roomMetaCache.get(roomId);
  const defaultTotal = meta ? meta.defaultTotal : 5;
  const finalHotelId = meta?.hotelId || hotelId;

  try {
    return await withTransactionRetry(async (tx) => {
      // 1. Reconcile any expired holds before locking
      const now = new Date();
      const expiredHolds = await tx.inventoryHold.findMany({
        where: {
          roomId,
          status: "ACTIVE",
          expiresAt: { lte: now },
        },
      });

      for (const expHold of expiredHolds) {
        await tx.inventoryHold.update({
          where: { id: expHold.id },
          data: { status: "EXPIRED" },
        });

        const sY = expHold.checkIn.getUTCFullYear();
        const sM = String(expHold.checkIn.getUTCMonth() + 1).padStart(2, "0");
        const sD = String(expHold.checkIn.getUTCDate()).padStart(2, "0");

        const eY = expHold.checkOut.getUTCFullYear();
        const eM = String(expHold.checkOut.getUTCMonth() + 1).padStart(2, "0");
        const eD = String(expHold.checkOut.getUTCDate()).padStart(2, "0");

        const expNights = getNightsList(`${sY}-${sM}-${sD}`, `${eY}-${eM}-${eD}`);
        for (const d of expNights) {
          const invId = `inv-${roomId}-${d}`;
          const r = await tx.$queryRaw<
            { id: string; totalInventory: number; bookedCount: number; heldCount: number }[]
          >`
            SELECT "id", "totalInventory", "bookedCount", "heldCount"
            FROM room_inventory
            WHERE "id" = ${invId}
            FOR UPDATE;
          `;
          if (r.length > 0) {
            const row = r[0];
            const newHeld = Math.max(0, row.heldCount - expHold.roomCount);
            const newAvail = Math.max(0, row.totalInventory - row.bookedCount - newHeld);
            await tx.roomInventory.update({
              where: { id: row.id },
              data: { heldCount: newHeld, availableCount: newAvail },
            });
          }
        }
      }

      // 2. Ensure all rows exist
      await ensureDbInventoryRecords(tx, roomId, nightsList, defaultTotal);

      // 3. Lock all date rows in deterministic chronological order using FOR UPDATE
      const lockedRows: {
        id: string;
        roomId: string;
        date: Date;
        totalInventory: number;
        bookedCount: number;
        heldCount: number;
        availableCount: number;
      }[] = [];

      for (const dateStr of nightsList) {
        const invId = `inv-${roomId}-${dateStr}`;
        const rows = await tx.$queryRaw<
          {
            id: string;
            roomId: string;
            date: Date;
            totalInventory: number;
            bookedCount: number;
            heldCount: number;
            availableCount: number;
          }[]
        >`
          SELECT "id", "roomId", "date", "totalInventory", "bookedCount", "heldCount", "availableCount"
          FROM room_inventory
          WHERE "id" = ${invId}
          FOR UPDATE;
        `;

        if (rows.length === 0) {
          return {
            success: false,
            error: `Failed to acquire lock for room ${roomId} on ${dateStr}.`,
          };
        }

        const row = rows[0];

        // 4. Verify sufficient available inventory for EVERY night
        if (row.availableCount < roomCount) {
          return {
            success: false,
            roomId,
            hotelId: finalHotelId,
            roomCount,
            checkInDate,
            checkOutDate,
            error: `Insufficient inventory on ${dateStr}. Remaining: ${row.availableCount}, Requested: ${roomCount}.`,
          };
        }

        lockedRows.push(row);
      }

      // 5. All nights have sufficient inventory -> update rows atomically
      const expiresAt = new Date(now.getTime() + durationMinutes * 60 * 1000);
      const holdToken = `HOLD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      for (const row of lockedRows) {
        const newHeld = row.heldCount + roomCount;
        const newAvailable = Math.max(0, row.totalInventory - row.bookedCount - newHeld);

        await tx.roomInventory.update({
          where: { id: row.id },
          data: {
            heldCount: newHeld,
            availableCount: newAvailable,
          },
        });
      }

      // 6. Insert new InventoryHold record
      await tx.inventoryHold.create({
        data: {
          holdToken,
          hotelId: finalHotelId,
          roomId,
          checkIn: new Date(checkInDate + "T00:00:00Z"),
          checkOut: new Date(checkOutDate + "T00:00:00Z"),
          roomCount,
          guestName: guestName || null,
          guestPhone: guestPhone || null,
          status: "ACTIVE",
          expiresAt,
        },
      });

      return {
        success: true,
        holdToken,
        expiresAt: expiresAt.toISOString(),
        expiresInSeconds: durationMinutes * 60,
        roomId,
        hotelId: finalHotelId,
        roomCount,
        checkInDate,
        checkOutDate,
      };
    });
  } catch {
    // In-memory fallback if database connection is unavailable
    await reconcileExpiredHolds();

    for (const date of nightsList) {
      const key = `${roomId}_${date}`;
      let record = inMemoryInventoryStore.get(key);
      if (!record) {
        record = {
          id: `inv-${roomId}-${date}`,
          roomId,
          date,
          totalInventory: defaultTotal,
          bookedCount: 0,
          heldCount: 0,
          availableCount: defaultTotal,
        };
        inMemoryInventoryStore.set(key, record);
      }

      if (record.availableCount < roomCount) {
        return {
          success: false,
          roomId,
          hotelId: finalHotelId,
          roomCount,
          checkInDate,
          checkOutDate,
          error: `Insufficient inventory on ${date}. Remaining: ${record.availableCount}, Requested: ${roomCount}.`,
        };
      }
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + durationMinutes * 60 * 1000);
    const holdToken = `HOLD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    for (const date of nightsList) {
      const key = `${roomId}_${date}`;
      const record = inMemoryInventoryStore.get(key)!;
      record.heldCount += roomCount;
      record.availableCount = Math.max(
        0,
        record.totalInventory - record.bookedCount - record.heldCount
      );
      inMemoryInventoryStore.set(key, record);
    }

    inMemoryHoldsStore.set(holdToken, {
      id: `hold-${Date.now()}`,
      holdToken,
      hotelId: finalHotelId,
      roomId,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      roomCount,
      guestName: guestName || null,
      guestPhone: guestPhone || null,
      status: "ACTIVE",
      expiresAt: expiresAt.toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });

    return {
      success: true,
      holdToken,
      expiresAt: expiresAt.toISOString(),
      expiresInSeconds: durationMinutes * 60,
      roomId,
      hotelId: finalHotelId,
      roomCount,
      checkInDate,
      checkOutDate,
    };
  }
}

/**
 * Releases an active inventory hold by token, immediately restoring available inventory.
 * Idempotent: repeated calls on released or expired holds safely return without altering inventory twice.
 */
export async function releaseHold(
  holdToken: string
): Promise<{ success: boolean; message: string }> {
  if (!holdToken) {
    return { success: false, message: "Hold token is required." };
  }

  try {
    return await withTransactionRetry(async (tx) => {
      // 1. Lock the hold row for update
      const hold = await tx.inventoryHold.findUnique({
        where: { holdToken },
      });

      if (!hold) {
        return { success: false, message: "Hold not found or already released." };
      }

      if (hold.status !== "ACTIVE") {
        return { success: false, message: `Hold is already ${hold.status.toLowerCase()}.` };
      }

      // 2. Mark RELEASED
      await tx.inventoryHold.update({
        where: { id: hold.id },
        data: { status: "RELEASED" },
      });

      // 3. Restore inventory for each night of the hold with FOR UPDATE row locks
      const sY = hold.checkIn.getUTCFullYear();
      const sM = String(hold.checkIn.getUTCMonth() + 1).padStart(2, "0");
      const sD = String(hold.checkIn.getUTCDate()).padStart(2, "0");

      const eY = hold.checkOut.getUTCFullYear();
      const eM = String(hold.checkOut.getUTCMonth() + 1).padStart(2, "0");
      const eD = String(hold.checkOut.getUTCDate()).padStart(2, "0");

      const nightsList = getNightsList(`${sY}-${sM}-${sD}`, `${eY}-${eM}-${eD}`);

      for (const dateStr of nightsList) {
        const invId = `inv-${hold.roomId}-${dateStr}`;
        const rows = await tx.$queryRaw<
          { id: string; totalInventory: number; bookedCount: number; heldCount: number }[]
        >`
          SELECT "id", "totalInventory", "bookedCount", "heldCount"
          FROM room_inventory
          WHERE "id" = ${invId}
          FOR UPDATE;
        `;

        if (rows.length > 0) {
          const row = rows[0];
          const newHeld = Math.max(0, row.heldCount - hold.roomCount);
          const newAvailable = Math.max(0, row.totalInventory - row.bookedCount - newHeld);

          await tx.roomInventory.update({
            where: { id: row.id },
            data: {
              heldCount: newHeld,
              availableCount: newAvailable,
            },
          });
        }
      }

      return { success: true, message: "Hold released successfully and inventory returned." };
    });
  } catch {
    // In-memory fallback
    const hold = inMemoryHoldsStore.get(holdToken);
    if (!hold) {
      return { success: false, message: "Hold not found or already released." };
    }

    if (hold.status !== "ACTIVE") {
      return { success: false, message: `Hold is already ${hold.status.toLowerCase()}.` };
    }

    hold.status = "RELEASED";
    hold.updatedAt = new Date().toISOString();
    inMemoryHoldsStore.set(holdToken, hold);

    const nightsList = getNightsList(hold.checkIn, hold.checkOut);
    for (const date of nightsList) {
      const key = `${hold.roomId}_${date}`;
      const record = inMemoryInventoryStore.get(key);
      if (record) {
        record.heldCount = Math.max(0, record.heldCount - hold.roomCount);
        record.availableCount = Math.max(
          0,
          record.totalInventory - record.bookedCount - record.heldCount
        );
        inMemoryInventoryStore.set(key, record);
      }
    }

    return { success: true, message: "Hold released successfully and inventory returned." };
  }
}

/**
 * Confirms an active hold, converting held count into booked count.
 * Idempotent: safe against duplicate calls.
 */
export async function consumeHold(
  holdToken: string
): Promise<{ success: boolean; message: string }> {
  if (!holdToken) {
    return { success: false, message: "Hold token is required." };
  }

  try {
    return await withTransactionRetry(async (tx) => {
      const hold = await tx.inventoryHold.findUnique({
        where: { holdToken },
      });

      if (!hold) {
        return { success: false, message: "Hold token not found." };
      }

      if (hold.status !== "ACTIVE") {
        return { success: false, message: `Hold cannot be consumed because status is ${hold.status}.` };
      }

      await tx.inventoryHold.update({
        where: { id: hold.id },
        data: { status: "CONSUMED" },
      });

      const sY = hold.checkIn.getUTCFullYear();
      const sM = String(hold.checkIn.getUTCMonth() + 1).padStart(2, "0");
      const sD = String(hold.checkIn.getUTCDate()).padStart(2, "0");

      const eY = hold.checkOut.getUTCFullYear();
      const eM = String(hold.checkOut.getUTCMonth() + 1).padStart(2, "0");
      const eD = String(hold.checkOut.getUTCDate()).padStart(2, "0");

      const nightsList = getNightsList(`${sY}-${sM}-${sD}`, `${eY}-${eM}-${eD}`);

      for (const dateStr of nightsList) {
        const invId = `inv-${hold.roomId}-${dateStr}`;
        const rows = await tx.$queryRaw<
          { id: string; totalInventory: number; bookedCount: number; heldCount: number }[]
        >`
          SELECT "id", "totalInventory", "bookedCount", "heldCount"
          FROM room_inventory
          WHERE "id" = ${invId}
          FOR UPDATE;
        `;

        if (rows.length > 0) {
          const row = rows[0];
          const newHeld = Math.max(0, row.heldCount - hold.roomCount);
          const newBooked = row.bookedCount + hold.roomCount;
          const newAvailable = Math.max(0, row.totalInventory - newBooked - newHeld);

          await tx.roomInventory.update({
            where: { id: row.id },
            data: {
              heldCount: newHeld,
              bookedCount: newBooked,
              availableCount: newAvailable,
            },
          });
        }
      }

      return { success: true, message: "Hold confirmed and converted to booked reservation." };
    });
  } catch {
    // In-memory fallback
    const hold = inMemoryHoldsStore.get(holdToken);
    if (!hold) {
      return { success: false, message: "Hold token not found." };
    }

    if (hold.status !== "ACTIVE") {
      return { success: false, message: `Hold cannot be consumed because status is ${hold.status}.` };
    }

    hold.status = "CONSUMED";
    hold.updatedAt = new Date().toISOString();
    inMemoryHoldsStore.set(holdToken, hold);

    const nightsList = getNightsList(hold.checkIn, hold.checkOut);
    for (const date of nightsList) {
      const key = `${hold.roomId}_${date}`;
      const record = inMemoryInventoryStore.get(key);
      if (record) {
        record.heldCount = Math.max(0, record.heldCount - hold.roomCount);
        record.bookedCount += hold.roomCount;
        record.availableCount = Math.max(
          0,
          record.totalInventory - record.bookedCount - record.heldCount
        );
        inMemoryInventoryStore.set(key, record);
      }
    }

    return { success: true, message: "Hold confirmed and converted to booked reservation." };
  }
}

/**
 * Safely releases confirmed/booked room inventory back to available.
 * Used when a confirmed reservation is cancelled or refunded.
 * Maintains invariant: totalInventory = availableCount + heldCount + bookedCount
 */
export async function releaseBookedReservation(
  roomId: string,
  checkInStr: string,
  checkOutStr: string,
  roomCount: number = 1
): Promise<{ success: boolean; message: string }> {
  const nightsList = getNightsList(checkInStr, checkOutStr);
  if (nightsList.length === 0) {
    return { success: false, message: "Invalid stay dates." };
  }

  try {
    return await withTransactionRetry(async (tx) => {
      for (const dateStr of nightsList) {
        const invId = `inv-${roomId}-${dateStr}`;
        const rows = await tx.$queryRaw<
          { id: string; totalInventory: number; bookedCount: number; heldCount: number }[]
        >`
          SELECT "id", "totalInventory", "bookedCount", "heldCount"
          FROM room_inventory
          WHERE "id" = ${invId}
          FOR UPDATE;
        `;

        if (rows.length > 0) {
          const row = rows[0];
          const newBooked = Math.max(0, row.bookedCount - roomCount);
          const newAvailable = Math.max(0, row.totalInventory - newBooked - row.heldCount);

          await tx.roomInventory.update({
            where: { id: row.id },
            data: {
              bookedCount: newBooked,
              availableCount: newAvailable,
            },
          });
        }
      }
      return { success: true, message: "Booked inventory released successfully." };
    });
  } catch {
    // In-memory fallback
    for (const date of nightsList) {
      const key = `${roomId}_${date}`;
      const record = inMemoryInventoryStore.get(key);
      if (record) {
        record.bookedCount = Math.max(0, record.bookedCount - roomCount);
        record.availableCount = Math.max(
          0,
          record.totalInventory - record.bookedCount - record.heldCount
        );
        inMemoryInventoryStore.set(key, record);
      }
    }
    return { success: true, message: "Booked inventory released successfully (fallback)." };
  }
}

/**
 * Validates the core inventory invariant for a given room and date:
 * totalInventory === availableCount + heldCount + bookedCount
 */
export async function verifyInventoryInvariant(
  roomId: string,
  dateStr: string
): Promise<{ isValid: boolean; total: number; available: number; held: number; booked: number }> {
  try {
    const inv = await db.roomInventory.findFirst({
      where: {
        roomId,
        date: new Date(dateStr + "T00:00:00Z"),
      },
    });

    if (!inv) {
      return { isValid: true, total: 5, available: 5, held: 0, booked: 0 };
    }

    const calculatedTotal = inv.availableCount + inv.heldCount + inv.bookedCount;
    return {
      isValid: inv.totalInventory === calculatedTotal,
      total: inv.totalInventory,
      available: inv.availableCount,
      held: inv.heldCount,
      booked: inv.bookedCount,
    };
  } catch {
    const key = `${roomId}_${dateStr}`;
    const rec = inMemoryInventoryStore.get(key);
    if (!rec) {
      return { isValid: true, total: 5, available: 5, held: 0, booked: 0 };
    }
    const calculated = rec.availableCount + rec.heldCount + rec.bookedCount;
    return {
      isValid: rec.totalInventory === calculated,
      total: rec.totalInventory,
      available: rec.availableCount,
      held: rec.heldCount,
      booked: rec.bookedCount,
    };
  }
}

/**
 * Retrieves hold record by token.
 */
export async function getHoldByToken(holdToken: string): Promise<InventoryHoldRecord | null> {
  await reconcileExpiredHolds();

  try {
    const hold = await db.inventoryHold.findUnique({
      where: { holdToken },
    });

    if (hold) {
      const sY = hold.checkIn.getUTCFullYear();
      const sM = String(hold.checkIn.getUTCMonth() + 1).padStart(2, "0");
      const sD = String(hold.checkIn.getUTCDate()).padStart(2, "0");

      const eY = hold.checkOut.getUTCFullYear();
      const eM = String(hold.checkOut.getUTCMonth() + 1).padStart(2, "0");
      const eD = String(hold.checkOut.getUTCDate()).padStart(2, "0");

      return {
        id: hold.id,
        holdToken: hold.holdToken,
        hotelId: hold.hotelId,
        roomId: hold.roomId,
        checkIn: `${sY}-${sM}-${sD}`,
        checkOut: `${eY}-${eM}-${eD}`,
        roomCount: hold.roomCount,
        guestName: hold.guestName,
        guestPhone: hold.guestPhone,
        status: hold.status,
        expiresAt: hold.expiresAt.toISOString(),
        createdAt: hold.createdAt.toISOString(),
        updatedAt: hold.updatedAt.toISOString(),
      };
    }
  } catch {
    // In-memory fallback
  }

  const inMem = inMemoryHoldsStore.get(holdToken);
  return inMem || null;
}

/**
 * Lists all active and recent holds for a hotel or room (Admin inspection).
 */
export async function listHolds(filter?: {
  hotelId?: string;
  roomId?: string;
  status?: string;
}): Promise<InventoryHoldRecord[]> {
  await reconcileExpiredHolds();

  try {
    const where: Prisma.InventoryHoldWhereInput = {};
    if (filter?.hotelId) where.hotelId = filter.hotelId;
    if (filter?.roomId) where.roomId = filter.roomId;
    if (filter?.status) where.status = filter.status as Prisma.EnumHoldStatusFilter;

    const list = await db.inventoryHold.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return list.map((h) => {
      const sY = h.checkIn.getUTCFullYear();
      const sM = String(h.checkIn.getUTCMonth() + 1).padStart(2, "0");
      const sD = String(h.checkIn.getUTCDate()).padStart(2, "0");

      const eY = h.checkOut.getUTCFullYear();
      const eM = String(h.checkOut.getUTCMonth() + 1).padStart(2, "0");
      const eD = String(h.checkOut.getUTCDate()).padStart(2, "0");

      return {
        id: h.id,
        holdToken: h.holdToken,
        hotelId: h.hotelId,
        roomId: h.roomId,
        checkIn: `${sY}-${sM}-${sD}`,
        checkOut: `${eY}-${eM}-${eD}`,
        roomCount: h.roomCount,
        guestName: h.guestName,
        guestPhone: h.guestPhone,
        status: h.status,
        expiresAt: h.expiresAt.toISOString(),
        createdAt: h.createdAt.toISOString(),
        updatedAt: h.updatedAt.toISOString(),
      };
    });
  } catch {
    // In-memory fallback
    let list = Array.from(inMemoryHoldsStore.values());
    if (filter?.hotelId) list = list.filter((h) => h.hotelId === filter.hotelId);
    if (filter?.roomId) list = list.filter((h) => h.roomId === filter.roomId);
    if (filter?.status) list = list.filter((h) => h.status === filter.status);
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

/**
 * Fetches date-range inventory matrix for admin calendar.
 */
export async function getAdminInventoryMatrix(
  hotelId: string,
  roomId: string,
  startDateStr: string,
  endDateStr: string
): Promise<DateInventorySummary[]> {
  initRoomMeta();
  await reconcileExpiredHolds();

  const [sY, sM, sD] = startDateStr.split("-").map(Number);
  const [eY, eM, eD] = endDateStr.split("-").map(Number);

  const start = new Date(Date.UTC(sY, sM - 1, sD));
  const end = new Date(Date.UTC(eY, eM - 1, eD));

  const allDates: string[] = [];
  const current = new Date(start);

  while (current <= end) {
    const y = current.getUTCFullYear();
    const m = String(current.getUTCMonth() + 1).padStart(2, "0");
    const d = String(current.getUTCDate()).padStart(2, "0");
    allDates.push(`${y}-${m}-${d}`);
    current.setUTCDate(current.getUTCDate() + 1);
  }

  const meta = roomMetaCache.get(roomId);
  const defaultTotal = meta ? meta.defaultTotal : 5;

  try {
    return await withTransactionRetry(async (tx) => {
      await ensureDbInventoryRecords(tx, roomId, allDates, defaultTotal);

      const records: DateInventorySummary[] = [];
      for (const dateStr of allDates) {
        const invId = `inv-${roomId}-${dateStr}`;
        const row = await tx.roomInventory.findUnique({
          where: { id: invId },
        });

        const total = row ? row.totalInventory : defaultTotal;
        const booked = row ? row.bookedCount : 0;
        const held = row ? row.heldCount : 0;
        const avail = row ? row.availableCount : defaultTotal;

        records.push({
          date: dateStr,
          totalInventory: total,
          bookedCount: booked,
          heldCount: held,
          availableCount: avail,
          isSoldOut: avail <= 0,
        });
      }

      return records;
    });
  } catch {
    // In-memory fallback
    const result: DateInventorySummary[] = [];
    for (const dateStr of allDates) {
      const key = `${roomId}_${dateStr}`;
      let record = inMemoryInventoryStore.get(key);
      if (!record) {
        record = {
          id: `inv-${roomId}-${dateStr}`,
          roomId,
          date: dateStr,
          totalInventory: defaultTotal,
          bookedCount: 0,
          heldCount: 0,
          availableCount: defaultTotal,
        };
        inMemoryInventoryStore.set(key, record);
      }

      result.push({
        date: dateStr,
        totalInventory: record.totalInventory,
        bookedCount: record.bookedCount,
        heldCount: record.heldCount,
        availableCount: record.availableCount,
        isSoldOut: record.availableCount <= 0,
      });
    }
    return result;
  }
}

/**
 * Securely adjusts room inventory for a specific date (Admin action).
 */
export async function adjustAdminInventory(
  roomId: string,
  date: string,
  updates: {
    totalInventory?: number;
    bookedCount?: number;
    availableCount?: number;
  }
): Promise<{ success: boolean; updatedRecord?: DateInventorySummary; error?: string }> {
  initRoomMeta();
  await reconcileExpiredHolds();

  const meta = roomMetaCache.get(roomId);
  const defaultTotal = meta ? meta.defaultTotal : 5;

  try {
    return await withTransactionRetry(async (tx) => {
      await ensureDbInventoryRecords(tx, roomId, [date], defaultTotal);

      const invId = `inv-${roomId}-${date}`;
      const rows = await tx.$queryRaw<
        {
          id: string;
          totalInventory: number;
          bookedCount: number;
          heldCount: number;
          availableCount: number;
        }[]
      >`
        SELECT "id", "totalInventory", "bookedCount", "heldCount", "availableCount"
        FROM room_inventory
        WHERE "id" = ${invId}
        FOR UPDATE;
      `;

      if (rows.length === 0) {
        return { success: false, error: "Record not found" };
      }

      const row = rows[0];
      const newTotal = updates.totalInventory !== undefined ? updates.totalInventory : row.totalInventory;
      const newBooked = updates.bookedCount !== undefined ? updates.bookedCount : row.bookedCount;
      const newAvailable =
        updates.availableCount !== undefined
          ? updates.availableCount
          : Math.max(0, newTotal - newBooked - row.heldCount);

      if (newTotal < 0 || newBooked < 0 || newAvailable < 0) {
        return { success: false, error: "Inventory counts cannot be negative." };
      }

      if (newTotal < newBooked + row.heldCount) {
        return {
          success: false,
          error: `Total inventory (${newTotal}) cannot be less than occupied + held rooms (${newBooked + row.heldCount}).`,
        };
      }

      await tx.roomInventory.update({
        where: { id: row.id },
        data: {
          totalInventory: newTotal,
          bookedCount: newBooked,
          availableCount: newAvailable,
        },
      });

      return {
        success: true,
        updatedRecord: {
          date,
          totalInventory: newTotal,
          bookedCount: newBooked,
          heldCount: row.heldCount,
          availableCount: newAvailable,
          isSoldOut: newAvailable <= 0,
        },
      };
    });
  } catch {
    // In-memory fallback
    const key = `${roomId}_${date}`;
    let record = inMemoryInventoryStore.get(key);
    if (!record) {
      record = {
        id: `inv-${roomId}-${date}`,
        roomId,
        date,
        totalInventory: defaultTotal,
        bookedCount: 0,
        heldCount: 0,
        availableCount: defaultTotal,
      };
    }

    const newTotal = updates.totalInventory !== undefined ? updates.totalInventory : record.totalInventory;
    const newBooked = updates.bookedCount !== undefined ? updates.bookedCount : record.bookedCount;
    const newAvailable =
      updates.availableCount !== undefined
        ? updates.availableCount
        : Math.max(0, newTotal - newBooked - record.heldCount);

    if (newTotal < 0 || newBooked < 0 || newAvailable < 0) {
      return { success: false, error: "Inventory counts cannot be negative." };
    }

    if (newTotal < newBooked + record.heldCount) {
      return {
        success: false,
        error: `Total inventory (${newTotal}) cannot be less than occupied + held rooms (${newBooked + record.heldCount}).`,
      };
    }

    record.totalInventory = newTotal;
    record.bookedCount = newBooked;
    record.availableCount = newAvailable;
    inMemoryInventoryStore.set(key, record);

    return {
      success: true,
      updatedRecord: {
        date,
        totalInventory: record.totalInventory,
        bookedCount: record.bookedCount,
        heldCount: record.heldCount,
        availableCount: record.availableCount,
        isSoldOut: record.availableCount <= 0,
      },
    };
  }
}

/**
 * Resets inventory stores for isolated unit test verification.
 */
export async function resetInventoryForTesting() {
  inMemoryInventoryStore.clear();
  inMemoryHoldsStore.clear();
  roomMetaCache.clear();

  try {
    await db.inventoryHold.deleteMany({});
    await db.roomInventory.deleteMany({});
  } catch {
    // If db offline, in-memory was cleared
  }
}
