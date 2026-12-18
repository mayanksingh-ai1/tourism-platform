import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  formatINR,
  calculateNights,
  buildWhatsAppEnquiryUrl,
  buildGeneralWhatsAppUrl,
} from "../src/lib/utils";
import {
  DESTINATIONS,
  HOTELS,
  ATTRACTIONS,
  STANDALONE_SERVICES,
} from "../src/lib/data/mock-data";
import type { BookingEnquiryPayload } from "../src/lib/types";

describe("Architecture & Utility Suite - Phase 1", () => {
  test("Currency formatting formats INR properly", () => {
    const formatted = formatINR(4500);
    assert.match(formatted, /4,500/);
    assert.match(formatted, /₹/);
  });

  test("Night calculation handles multiple dates accurately", () => {
    assert.equal(calculateNights("2026-11-01", "2026-11-03"), 2);
    assert.equal(calculateNights("2026-11-01", "2026-11-02"), 1);
    assert.equal(calculateNights("2026-11-01", "2026-11-01"), 1); // Edge case fallback
  });

  test("WhatsApp enquiry builder encodes structured message with independent pricing", () => {
    const mockEnquiry: BookingEnquiryPayload = {
      destination: "VARANASI",
      hotelId: "hotel-brijrama-varanasi",
      hotelName: "BrijRama Palace",
      roomId: "brij-varanasi-nadidhara",
      roomName: "Nadidhara River-View Suite",
      checkInDate: "2026-11-10",
      checkOutDate: "2026-11-12",
      adults: 2,
      children: 1,
      roomCount: 1,
      guestName: "Pooja Hegde",
      guestEmail: "pooja@example.com",
      guestPhone: "+91 98765 43210",
      whatsappNumber: "+91 98765 43210",
      specialRequests: "Ganga aarti view preferred",
      selectedServices: [
        {
          serviceId: "svc-dawn-boat-ride",
          serviceName: "Dawn Subah-e-Benares Rowing Boat Tour",
          unitPrice: 650,
          quantity: 2,
        },
      ],
      calculatedRoomTotal: 33000,
      calculatedServicesTotal: 1300,
      calculatedGrandTotal: 34300,
    };

    const url = buildWhatsAppEnquiryUrl(mockEnquiry, "919876543210");
    assert.ok(url.startsWith("https://wa.me/919876543210?text="));
    const decoded = decodeURIComponent(url);

    assert.ok(decoded.includes("BrijRama Palace"));
    assert.ok(decoded.includes("Nadidhara River-View Suite"));
    assert.ok(decoded.includes("Pooja Hegde"));
    assert.ok(decoded.includes("Dawn Subah-e-Benares Rowing Boat Tour"));
    assert.ok(decoded.includes("34,300"));
  });

  test("General WhatsApp link builder works for custom topics", () => {
    const url = buildGeneralWhatsAppUrl("Boat Rides");
    assert.ok(url.includes("wa.me/919876543210"));
    assert.ok(url.includes("Boat%20Rides"));
  });

  test("Destinations data contains both Varanasi and Mirzapur with full metadata", () => {
    const destIds = DESTINATIONS.map((d) => d.id);
    assert.ok(destIds.includes("VARANASI"));
    assert.ok(destIds.includes("MIRZAPUR"));

    const varanasi = DESTINATIONS.find((d) => d.id === "VARANASI");
    assert.ok(varanasi);
    assert.ok(varanasi.highlights.length >= 4);

    const mirzapur = DESTINATIONS.find((d) => d.id === "MIRZAPUR");
    assert.ok(mirzapur);
    assert.ok(mirzapur.highlights.length >= 4);
  });

  test("Hotels have valid rooms, physical inventory and direct base pricing", () => {
    assert.ok(HOTELS.length >= 4);
    for (const hotel of HOTELS) {
      assert.ok(hotel.name.length > 0);
      assert.ok(hotel.startingPrice > 0);
      assert.ok(hotel.rooms.length > 0);
      for (const room of hotel.rooms) {
        assert.ok(room.basePrice >= hotel.startingPrice);
        assert.ok(room.availableCount > 0);
        assert.ok(room.maxAdults >= 1);
      }
    }
  });

  test("Modular services adhere to independent pricing business rule (no forced bundle)", () => {
    assert.ok(STANDALONE_SERVICES.length >= 5);
    for (const service of STANDALONE_SERVICES) {
      assert.ok(service.price > 0, `Service ${service.name} must have standalone price`);
      assert.ok(service.pricingUnit.length > 0, `Service ${service.name} must specify unit`);
      assert.ok(service.highlights.length > 0);
    }
  });

  test("Attractions cover key heritage sites across both regions", () => {
    const varanasiAttractions = ATTRACTIONS.filter((a) => a.destination === "VARANASI");
    const mirzapurAttractions = ATTRACTIONS.filter((a) => a.destination === "MIRZAPUR");

    assert.ok(varanasiAttractions.length >= 3, "Varanasi must have key ghats and corridor");
    assert.ok(mirzapurAttractions.length >= 3, "Mirzapur must have temple, fort and falls");

    const vnsNames = varanasiAttractions.map((a) => a.name.toLowerCase());
    assert.ok(vnsNames.some((n) => n.includes("vishwanath")));
    assert.ok(vnsNames.some((n) => n.includes("dashashwamedh")));

    const mzpNames = mirzapurAttractions.map((a) => a.name.toLowerCase());
    assert.ok(mzpNames.some((n) => n.includes("vindhyavasini")));
    assert.ok(mzpNames.some((n) => n.includes("chunar")));
  });
});
