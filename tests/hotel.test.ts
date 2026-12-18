import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import type { RoomCategory } from "../src/lib/types";
import {
  HOTELS_DATA,
  getAllHotels,
  getHotelBySlug,
  getHotelsByDestination,
  getNearbyAttractionsForHotel,
} from "../src/lib/data/hotel-data";
import {
  calculateNights,
  calculatePriceBreakdown,
  buildHotelWhatsAppUrl,
  getApplicableGSTRate,
  GST_RATE_EXEMPT,
  GST_RATE_STANDARD,
  GST_RATE_LUXURY,
  BUSINESS_WHATSAPP_NUMBER,
} from "../src/lib/pricing-calculator";
import { validateImageFile, uploadImageToStorage } from "../src/lib/cloudinary";
import { validateAdminAuth, DEFAULT_DEV_ADMIN_KEY } from "../src/lib/auth-guard";

describe("Phase 3: Hotel Listing, Room Management & Pricing Suite (Audited)", () => {
  test("Hotels dataset covers both Varanasi and Mirzapur with authentic classification", () => {
    const allHotels = getAllHotels();
    assert.ok(allHotels.length >= 6, `Expected at least 6 hotels, found ${allHotels.length}`);

    const varanasiHotels = getHotelsByDestination("VARANASI");
    const mirzapurHotels = getHotelsByDestination("MIRZAPUR");

    assert.ok(varanasiHotels.length >= 3, "Expected at least 3 Varanasi hotels");
    assert.ok(mirzapurHotels.length >= 3, "Expected at least 3 Mirzapur hotels");

    for (const hotel of allHotels) {
      assert.ok(hotel.id, "Hotel must have an id");
      assert.ok(hotel.name, "Hotel must have a name");
      assert.ok(hotel.slug, "Hotel must have a slug");
      assert.ok(hotel.address, `Hotel ${hotel.name} must have a verified address`);
      assert.ok(hotel.landmark, `Hotel ${hotel.name} must have a landmark`);
      assert.ok(hotel.startingPrice > 0, `Hotel ${hotel.name} must have a starting price`);
      assert.ok(hotel.heroImage, `Hotel ${hotel.name} must have a hero image`);
      assert.ok(hotel.amenities.length > 0, `Hotel ${hotel.name} must have amenities`);
      assert.ok(hotel.policies.length > 0, `Hotel ${hotel.name} must have policies`);
      assert.ok(hotel.checkInTime, `Hotel ${hotel.name} must specify check-in time`);
      assert.ok(hotel.checkOutTime, `Hotel ${hotel.name} must specify check-out time`);
      assert.ok(hotel.rooms.length > 0, `Hotel ${hotel.name} must have rooms`);
      assert.ok(hotel.coordinates?.lat && hotel.coordinates?.lng, `Hotel ${hotel.name} must have coordinates`);
      assert.ok(
        hotel.verificationStatus === "VERIFIED" || hotel.verificationStatus === "DEMO",
        `Hotel ${hotel.name} must explicitly declare verificationStatus`
      );
    }

    // Verify that BrijRama Palace is strictly marked VERIFIED
    const brijrama = getHotelBySlug("brijrama-palace-heritage-grand-varanasi")!;
    assert.strictEqual(brijrama.verificationStatus, "VERIFIED");
    assert.strictEqual(brijrama.isDemo, false);

    // Verify simulated models carry DEMO disclosures
    const demoHotels = allHotels.filter((h) => h.isDemo);
    assert.ok(demoHotels.length >= 5, "Simulation/model hotels must have isDemo: true");
    for (const dh of demoHotels) {
      assert.strictEqual(dh.verificationStatus, "DEMO");
      assert.ok(
        dh.badges.some((b) => b.includes("DEMO")),
        `Demo hotel ${dh.name} must display a DEMO badge`
      );
    }
  });

  test("Room categories cover all 5 required types across the platform", () => {
    const allRooms = HOTELS_DATA.flatMap((h) => h.rooms);

    const categoriesFound = new Set(allRooms.map((r) => r.type));
    const requiredCategories = ["BUDGET", "STANDARD", "DELUXE", "PREMIUM", "FAMILY"];

    for (const cat of requiredCategories) {
      assert.ok(
        categoriesFound.has(cat as RoomCategory),
        `Platform must support room category ${cat}`
      );
    }

    for (const room of allRooms) {
      assert.ok(room.name, "Room must have a name");
      assert.ok(room.basePrice > 0, `Room ${room.name} must have positive basePrice`);
      assert.ok(room.maxAdults >= 1, `Room ${room.name} must have maxAdults >= 1`);
      assert.ok(
        (room.maxGuests ?? 3) >= room.maxAdults,
        `Room ${room.name} maxGuests must accommodate adults`
      );
      assert.strictEqual(typeof room.hasAc, "boolean", "Room must specify hasAc boolean");
      assert.strictEqual(typeof room.hasAttachedBathroom, "boolean", "Room must specify hasAttachedBathroom boolean");
    }
  });

  test("Slug lookup returns authentic hotel matching slug", () => {
    const palace = getHotelBySlug("brijrama-palace-heritage-grand-varanasi");
    assert.ok(palace, "BrijRama Palace must be resolvable by slug");
    assert.strictEqual(palace.destination, "VARANASI");
    assert.ok(palace.reviewScore >= 4.8);

    const chunar = getHotelBySlug("chunar-sandstone-fort-resort-mirzapur");
    assert.ok(chunar, "Chunar resort must be resolvable by slug");
    assert.strictEqual(chunar.destination, "MIRZAPUR");

    const nonExistent = getHotelBySlug("invalid-hotel-slug-xyz");
    assert.strictEqual(nonExistent, undefined);
  });

  test("calculateNights accurately handles valid, multi-day, and invalid date pairs", () => {
    assert.strictEqual(calculateNights("2026-12-01", "2026-12-02"), 1);
    assert.strictEqual(calculateNights("2026-12-01", "2026-12-05"), 4);
    assert.strictEqual(calculateNights("2026-12-01", "2026-12-01"), 0, "Same day checkout is 0 nights");
    assert.strictEqual(calculateNights("2026-12-05", "2026-12-01"), 0, "Checkout before checkin is 0 nights");
    assert.strictEqual(calculateNights("", "2026-12-01"), 0);
  });

  test("Pricing calculator implements official CBIC Notification 15/2025 hotel GST slabs", () => {
    // 1. Room tariff <= 1,000 INR/night -> 0% GST (Exempt)
    assert.strictEqual(getApplicableGSTRate(800), GST_RATE_EXEMPT);
    assert.strictEqual(getApplicableGSTRate(1000), GST_RATE_EXEMPT);

    const exemptCalc = calculatePriceBreakdown({
      basePrice: 900,
      roomCount: 1,
      checkInDate: "2026-12-10",
      checkOutDate: "2026-12-12", // 2 nights
      adults: 2,
      children: 0,
    });
    assert.strictEqual(exemptCalc.isValid, true);
    assert.strictEqual(exemptCalc.gstRate, 0.0);
    assert.strictEqual(exemptCalc.gstAmount, 0);
    assert.strictEqual(exemptCalc.grandTotal, 1800); // 900 * 2

    // 2. Room tariff > 1,000 and <= 7,500 INR/night -> 5% GST (CBIC Notification 15/2025)
    assert.strictEqual(getApplicableGSTRate(3000), GST_RATE_STANDARD);
    assert.strictEqual(getApplicableGSTRate(7500), GST_RATE_STANDARD);

    const standardCalc = calculatePriceBreakdown({
      basePrice: 3000,
      extraAdultPrice: 800,
      extraChildPrice: 400,
      roomCount: 1,
      checkInDate: "2026-12-10",
      checkOutDate: "2026-12-12", // 2 nights
      adults: 2,
      children: 0,
    });
    assert.strictEqual(standardCalc.isValid, true);
    assert.strictEqual(standardCalc.roomSubtotal, 6000);
    assert.strictEqual(standardCalc.gstRate, GST_RATE_STANDARD); // 5%
    assert.strictEqual(standardCalc.gstAmount, 300); // 6000 * 0.05
    assert.strictEqual(standardCalc.grandTotal, 6300); // 6000 + 300

    // 3. Room tariff > 7,500 INR/night -> 18% GST (Luxury bracket with ITC)
    assert.strictEqual(getApplicableGSTRate(10000), GST_RATE_LUXURY);

    const luxuryCalc = calculatePriceBreakdown({
      basePrice: 10000,
      extraAdultPrice: 1500,
      extraChildPrice: 800,
      roomCount: 1,
      checkInDate: "2026-12-10",
      checkOutDate: "2026-12-11", // 1 night
      adults: 2,
      children: 0,
    });
    assert.strictEqual(luxuryCalc.isValid, true);
    assert.strictEqual(luxuryCalc.gstRate, GST_RATE_LUXURY); // 18%
    assert.strictEqual(luxuryCalc.gstAmount, 1800); // 10000 * 0.18
    assert.strictEqual(luxuryCalc.grandTotal, 11800);
  });

  test("Pricing calculator calculates extra adults and children charges accurately", () => {
    const calcWithExtra = calculatePriceBreakdown({
      basePrice: 4000,
      extraAdultPrice: 800,
      extraChildPrice: 400,
      maxAdults: 3,
      maxChildren: 2,
      maxGuests: 5,
      roomCount: 1,
      checkInDate: "2026-12-10",
      checkOutDate: "2026-12-12", // 2 nights
      adults: 3, // 1 extra adult above base 2
      children: 2, // 1 extra child above base 1
    });

    assert.strictEqual(calcWithExtra.isValid, true);
    assert.strictEqual(calcWithExtra.roomSubtotal, 8000); // 4000 * 2
    assert.strictEqual(calcWithExtra.extraAdultsCount, 1);
    assert.strictEqual(calcWithExtra.extraAdultsTotal, 1600); // 1 * 800 * 2 nights
    assert.strictEqual(calcWithExtra.extraChildrenCount, 1);
    assert.strictEqual(calcWithExtra.extraChildrenTotal, 800); // 1 * 400 * 2 nights
    assert.strictEqual(calcWithExtra.subtotalBeforeTax, 10400); // 8000 + 1600 + 800
    // 5% GST on 10,400 = 520
    assert.strictEqual(calcWithExtra.gstRate, 0.05);
    assert.strictEqual(calcWithExtra.gstAmount, 520);
    assert.strictEqual(calcWithExtra.grandTotal, 10920);
  });

  test("Pricing calculator enforces capacity limits and date validations", () => {
    // 1. Guests exceed max capacity
    const overflowCalc = calculatePriceBreakdown({
      basePrice: 3000,
      maxAdults: 2,
      maxChildren: 1,
      maxGuests: 3,
      roomCount: 1,
      checkInDate: "2026-12-10",
      checkOutDate: "2026-12-12",
      adults: 3,
      children: 2, // Total 5 > 3
    });
    assert.strictEqual(overflowCalc.isValid, false);
    assert.ok(overflowCalc.validationError?.includes("exceeds maximum capacity"));

    // 2. Checkout on or before checkin
    const invalidDatesCalc = calculatePriceBreakdown({
      basePrice: 3000,
      roomCount: 1,
      checkInDate: "2026-12-15",
      checkOutDate: "2026-12-15",
      adults: 2,
      children: 0,
    });
    assert.strictEqual(invalidDatesCalc.isValid, false);

    // 3. Zero adults
    const zeroAdultsCalc = calculatePriceBreakdown({
      basePrice: 3000,
      roomCount: 1,
      checkInDate: "2026-12-10",
      checkOutDate: "2026-12-11",
      adults: 0,
      children: 2,
    });
    assert.strictEqual(zeroAdultsCalc.isValid, false);
  });

  test("WhatsApp inquiry URL targets dedicated phone with structured payload", () => {
    const hotel = HOTELS_DATA[0];
    const room = hotel.rooms[0];

    const breakdown = calculatePriceBreakdown({
      basePrice: room.basePrice,
      maxAdults: room.maxAdults,
      maxChildren: room.maxChildren,
      maxGuests: room.maxGuests || 3,
      roomCount: 1,
      checkInDate: "2026-12-20",
      checkOutDate: "2026-12-22",
      adults: 2,
      children: 0,
    });

    const url = buildHotelWhatsAppUrl({
      hotel,
      room,
      breakdown,
      checkInDate: "2026-12-20",
      checkOutDate: "2026-12-22",
      adults: 2,
      children: 0,
      roomCount: 1,
      guestName: "Arjun Verma",
    });

    assert.ok(url.startsWith(`https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=`));
    const decoded = decodeURIComponent(url);
    assert.ok(decoded.includes(hotel.name));
    assert.ok(decoded.includes(room.name));
    assert.ok(decoded.includes("2026-12-20"));
    assert.ok(decoded.includes("2026-12-22"));
    assert.ok(decoded.includes("Arjun Verma"));
    assert.ok(decoded.includes(breakdown.grandTotal.toLocaleString("en-IN")));
  });

  test("Image file validator accepts JPEG, PNG, WebP <= 5MB and rejects invalid files", () => {
    assert.strictEqual(validateImageFile("image/jpeg", 2 * 1024 * 1024).isValid, true);
    assert.strictEqual(validateImageFile("image/png", 4.9 * 1024 * 1024).isValid, true);
    assert.strictEqual(validateImageFile("image/webp", 100 * 1024).isValid, true);

    // Reject unsupported MIME
    const gifCheck = validateImageFile("image/gif", 500 * 1024);
    assert.strictEqual(gifCheck.isValid, false);
    assert.ok(gifCheck.error?.includes("Unsupported image format"));

    // Reject > 5MB
    const oversizeCheck = validateImageFile("image/jpeg", 6 * 1024 * 1024);
    assert.strictEqual(oversizeCheck.isValid, false);
    assert.ok(oversizeCheck.error?.includes("exceeds 5MB limit"));
  });

  test("Cloudinary mock uploads are strictly rejected in production environment", async () => {
    const env = process.env as Record<string, string | undefined>;
    const originalEnv = env.NODE_ENV;
    const originalCloudName = env.CLOUDINARY_CLOUD_NAME;

    try {
      // Temporarily simulate production with unconfigured Cloudinary credentials
      env.NODE_ENV = "production";
      delete env.CLOUDINARY_CLOUD_NAME;

      const dummyBuffer = Buffer.from("dummy-image-bytes");
      await assert.rejects(
        async () => {
          await uploadImageToStorage({
            buffer: dummyBuffer,
            filename: "test.jpg",
            mimeType: "image/jpeg",
          });
        },
        (err: Error) => {
          return (
            err.message.includes("Mock image uploads are strictly forbidden in production") &&
            err.message.includes("Cloudinary configuration missing in production")
          );
        }
      );
    } finally {
      env.NODE_ENV = originalEnv;
      if (originalCloudName) {
        env.CLOUDINARY_CLOUD_NAME = originalCloudName;
      }
    }
  });

  test("Admin authorization guard protects restricted endpoints with 401 when unauthorized", () => {
    // 1. Missing credentials
    const unauthReq = new NextRequest("http://localhost:3000/api/admin/hotels", {
      method: "POST",
    });
    const check1 = validateAdminAuth(unauthReq);
    assert.strictEqual(check1.isAuthorized, false);
    assert.strictEqual(check1.errorResponse?.status, 401);

    // 2. Invalid credentials
    const badKeyReq = new NextRequest("http://localhost:3000/api/admin/hotels", {
      method: "POST",
      headers: { "x-admin-key": "wrong_key_123" },
    });
    const check2 = validateAdminAuth(badKeyReq);
    assert.strictEqual(check2.isAuthorized, false);
    assert.strictEqual(check2.errorResponse?.status, 401);

    // 3. Valid credentials via x-admin-key
    const validKeyReq = new NextRequest("http://localhost:3000/api/admin/hotels", {
      method: "POST",
      headers: { "x-admin-key": DEFAULT_DEV_ADMIN_KEY },
    });
    const check3 = validateAdminAuth(validKeyReq);
    assert.strictEqual(check3.isAuthorized, true);

    // 4. Valid credentials via Bearer token
    const validBearerReq = new NextRequest("http://localhost:3000/api/admin/hotels", {
      method: "POST",
      headers: { Authorization: `Bearer ${DEFAULT_DEV_ADMIN_KEY}` },
    });
    const check4 = validateAdminAuth(validBearerReq);
    assert.strictEqual(check4.isAuthorized, true);
  });

  test("Nearby attractions calculation links Phase 2 destination data with road distances", () => {
    const palace = HOTELS_DATA.find((h) => h.id === "hotel-brijrama-varanasi")!;
    const nearby = getNearbyAttractionsForHotel(palace, 3);

    assert.strictEqual(nearby.length, 3);
    for (const match of nearby) {
      assert.strictEqual(match.attraction.destination, "VARANASI");
      assert.ok(match.distanceKm >= 0, "Distance must be non-negative");
    }

    // Nearby items must be sorted ascending by distance
    assert.ok(nearby[0].distanceKm <= nearby[1].distanceKm);
    assert.ok(nearby[1].distanceKm <= nearby[2].distanceKm);
  });
});
