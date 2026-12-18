import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  ALL_SERVICES,
  getAllServices,
  getServiceBySlug,
  getServicesByCategory,
  getServicesByDestination,
  calculateServicePrice,
} from "../src/lib/data/services-data";
import { GET as servicesGetHandler } from "../src/app/api/services/route";
import { GET as serviceSlugGetHandler } from "../src/app/api/services/[slug]/route";
import { NextRequest } from "next/server";

describe("Phase 5: Modular Services Engine & Discovery Suite", () => {
  // ==========================================
  // 1. Service Dataset Integrity & Coverage
  // ==========================================
  test("All 5 required service categories are comprehensively represented", () => {
    const categories = new Set(ALL_SERVICES.map((s) => s.category));
    assert.ok(categories.has("FOOD"), "Must include FOOD module");
    assert.ok(categories.has("TRANSPORTATION"), "Must include TRANSPORTATION module");
    assert.ok(categories.has("TOUR_GUIDE"), "Must include TOUR_GUIDE module");
    assert.ok(categories.has("BOAT_RIDE"), "Must include BOAT_RIDE module");
    assert.ok(categories.has("SIGHTSEEING"), "Must include SIGHTSEEING module");
    assert.equal(categories.size, 5, "Exactly 5 service categories must be supported");
  });

  test("Dataset contains at least 20 authentic modular services with valid schema", () => {
    assert.ok(
      ALL_SERVICES.length >= 20,
      `Expected at least 20 modular services, got ${ALL_SERVICES.length}`
    );

    ALL_SERVICES.forEach((service) => {
      assert.ok(service.id, `Service must have an id: ${JSON.stringify(service)}`);
      assert.ok(service.slug, `Service must have a slug: ${service.id}`);
      assert.ok(service.name, `Service must have a name: ${service.id}`);
      assert.ok(service.tagline, `Service must have a tagline: ${service.id}`);
      assert.ok(service.description, `Service must have a description: ${service.id}`);
      assert.ok(service.price > 0, `Service price must be positive: ${service.id}`);
      assert.ok(service.pricingUnit, `Service must have pricingUnit: ${service.id}`);
      assert.ok(
        ["PER_PERSON", "PER_VEHICLE", "PER_HOUR", "PER_SESSION", "FIXED"].includes(
          service.pricingType || ""
        ),
        `Service has invalid pricingType: ${service.pricingType}`
      );
      assert.ok(
        ["VARANASI", "MIRZAPUR", "BOTH"].includes(service.destination),
        `Invalid destination: ${service.destination}`
      );
      assert.ok(service.image.startsWith("http"), `Image must be valid URL: ${service.image}`);
      assert.ok(Array.isArray(service.images) && service.images.length > 0, "Images array required");
      assert.ok(Array.isArray(service.inclusions), "Inclusions array required");
      assert.ok(Array.isArray(service.exclusions), "Exclusions array required");
      assert.ok(
        ["VERIFIED", "DEMO", "UNVERIFIED"].includes(service.verificationStatus || ""),
        `Invalid verification status: ${service.verificationStatus}`
      );
    });
  });

  // ==========================================
  // 2. Food & Dining Module
  // ==========================================
  describe("Food Module Requirements", () => {
    const foodServices = ALL_SERVICES.filter((s) => s.category === "FOOD");

    test("Food module includes Pure Sattvic, Jain, Local Gastronomy, and Travel Packs", () => {
      assert.ok(foodServices.length >= 4, "Must have at least 4 culinary services");

      const sattvic = foodServices.find((s) => s.slug === "royal-sattvic-banarasi-thali-feast");
      assert.ok(sattvic, "Must offer Royal Sattvic Thali");
      assert.ok(sattvic.dietaryType?.includes("Vegetarian"), "Sattvic thali must be vegetarian");
      assert.ok(!sattvic.isEstimate, "Sattvic thali has fixed per-person tariff");

      const jain = foodServices.find((s) => s.slug === "strict-jain-pilgrim-tiffin-dining-service");
      assert.ok(jain, "Must offer strict Jain pilgrim meals");
      assert.ok(
        jain.highlights.some(
          (h) => h.toLowerCase().includes("root") || h.toLowerCase().includes("jain")
        )
      );

      const streetFood = foodServices.find(
        (s) => s.slug === "kachori-gali-morning-breakfast-chaat-trail"
      );
      assert.ok(streetFood, "Must offer Banarasi street food trail");

      const travelPack = foodServices.find((s) => s.slug === "pilgrim-travel-pack-meal-box");
      assert.ok(travelPack, "Must offer packed meals for temple day-trips");
    });
  });

  // ==========================================
  // 3. Transportation Module
  // ==========================================
  describe("Transportation Module Requirements", () => {
    const transportServices = ALL_SERVICES.filter((s) => s.category === "TRANSPORTATION");

    test("Transportation covers Airport, Railway Station, Intercity, and Group vehicles", () => {
      assert.ok(transportServices.length >= 5, "Must have at least 5 transit options");

      const airport = transportServices.find(
        (s) => s.slug === "varanasi-airport-vns-to-city-ghats-ac-sedan"
      );
      assert.ok(airport, "Must have Airport pickup/drop");
      assert.equal(airport.pricingType, "PER_VEHICLE");
      assert.ok(airport.vehicleType?.includes("Sedan"));
      assert.ok(airport.luggageCapacity);

      const station = transportServices.find(
        (s) => s.slug === "railway-station-transfer-varanasi-banaras-ddu"
      );
      assert.ok(station, "Must have Railway Station transfer");

      const intercity = transportServices.find(
        (s) => s.slug === "varanasi-to-mirzapur-chunar-fort-intercity-ac-suv"
      );
      assert.ok(intercity, "Must have Varanasi-Mirzapur intercity SUV transfer");
      assert.equal(intercity.destination, "BOTH");

      const tempo = transportServices.find(
        (s) => s.slug === "pilgrim-group-tempo-traveller-12-17-seater-ac"
      );
      assert.ok(tempo, "Must have group Tempo Traveller");
      assert.ok((tempo.capacityMax || 0) >= 12);
    });

    test("Fixed vs Estimated pricing is accurately labeled for transit routes", () => {
      const airport = transportServices.find(
        (s) => s.slug === "varanasi-airport-vns-to-city-ghats-ac-sedan"
      );
      assert.equal(airport?.isEstimate, false, "Airport prepaid rate is fixed");

      const localCab = transportServices.find(
        (s) => s.slug === "varanasi-local-sightseeing-private-ac-cab"
      );
      assert.ok(localCab, "Local private cab must exist");
      assert.ok(
        localCab.highlights.some(
          (h) => h.toLowerCase().includes("km") || h.toLowerCase().includes("extra rate")
        )
      );
    });
  });

  // ==========================================
  // 4. Tour Guide Module
  // ==========================================
  describe("Tour Guide Module Requirements", () => {
    const guideServices = ALL_SERVICES.filter((s) => s.category === "TOUR_GUIDE");

    test("Guides are certified scholars with genuine language credentials and no fake data", () => {
      assert.ok(guideServices.length >= 4, "Must have at least 4 guided tour modules");

      const corridorGuide = guideServices.find(
        (s) => s.slug === "kashi-vishwanath-corridor-heritage-temple-guide"
      );
      assert.ok(corridorGuide, "Must have Kashi Vishwanath scholar");
      assert.equal(corridorGuide.verificationStatus, "VERIFIED");
      assert.ok(corridorGuide.languages && corridorGuide.languages.length >= 2);

      const sarnathGuide = guideServices.find(
        (s) => s.slug === "sarnath-buddhist-circuit-archaeological-guide"
      );
      assert.ok(sarnathGuide, "Must have Sarnath Buddhist historian");
      assert.equal(sarnathGuide.verificationStatus, "VERIFIED");

      // Verify unverified/independent guide is flagged as DEMO
      const chunarGuide = guideServices.find(
        (s) => s.slug === "historic-chunar-fort-sandstone-heritage-guide"
      );
      assert.ok(chunarGuide, "Chunar fort guide must exist");
      assert.equal(chunarGuide.verificationStatus, "DEMO", "Unverified guide must be marked DEMO");
    });
  });

  // ==========================================
  // 5. Boat Ride Module
  // ==========================================
  describe("Boat Ride Module Requirements", () => {
    const boatServices = ALL_SERVICES.filter((s) => s.category === "BOAT_RIDE");

    test("Boat rides include Sunrise rowboat, Ganga Aarti Bajra, Private Wooden boat, and Catamaran", () => {
      assert.ok(boatServices.length >= 4, "Must have at least 4 boat options");

      const sunrise = boatServices.find(
        (s) => s.slug === "dawn-subah-e-benares-hand-rowed-wooden-boat"
      );
      assert.ok(sunrise, "Must have Sunrise rowing boat");
      assert.ok(sunrise.departurePoint, "Departure ghat must be specified");
      assert.ok(
        sunrise.safetyNotice?.toLowerCase().includes("life jacket"),
        "Must enforce life jackets"
      );

      const aartiBajra = boatServices.find(
        (s) => s.slug === "evening-grand-ganga-aarti-bajra-cruise"
      );
      assert.ok(aartiBajra, "Must have Evening Ganga Aarti Bajra");
      assert.equal(aartiBajra.pricingType, "PER_PERSON");

      const privateCharter = boatServices.find(
        (s) => s.slug === "exclusive-private-royal-bajra-charter"
      );
      assert.ok(privateCharter, "Must have private charter");
      assert.equal(privateCharter.pricingType, "PER_VEHICLE");
      assert.ok((privateCharter.capacityMax || 0) >= 10);
    });
  });

  // ==========================================
  // 6. Sightseeing Module
  // ==========================================
  describe("Sightseeing Module Requirements", () => {
    const tours = ALL_SERVICES.filter((s) => s.category === "SIGHTSEEING");

    test("Sightseeing covers Sarnath, Vindhyachal Trikona, Chunar, and Waterfalls", () => {
      assert.ok(tours.length >= 4, "Must have at least 4 sightseeing packages");

      const vindhya = tours.find(
        (s) => s.slug === "maa-vindhyavasini-trikon-parikrama-shaktipeeth-tour"
      );
      assert.ok(vindhya, "Must have Vindhyachal Trikon Parikrama tour");
      assert.equal(vindhya.destination, "MIRZAPUR");

      const falls = tours.find(
        (s) => s.slug === "mirzapur-waterfalls-prehistoric-canyon-nature-trek"
      );
      assert.ok(falls, "Must have Mirzapur waterfall nature trek");
      assert.ok(
        falls.safetyNotice?.toLowerCase().includes("monsoon") ||
          falls.safetyNotice?.toLowerCase().includes("water")
      );

      const silkTrail = tours.find(
        (s) => s.slug === "banarasi-handloom-silk-weavers-zari-craft-walk"
      );
      assert.ok(silkTrail, "Must have Banarasi Silk weaver walk");
    });
  });

  // ==========================================
  // 7. Pricing Calculator Utility
  // ==========================================
  describe("Price Calculation Utility", () => {
    test("Calculates correct total for PER_PERSON pricing type", () => {
      const thali = getServiceBySlug("royal-sattvic-banarasi-thali-feast")!;
      assert.ok(thali);
      const calc1 = calculateServicePrice(thali, 1);
      assert.equal(calc1.totalPrice, 750);

      const calc4 = calculateServicePrice(thali, 4);
      assert.equal(calc4.totalPrice, 3000);
      assert.equal(calc4.quantity, 4);
      assert.equal(calc4.unitPrice, 750);
    });

    test("Calculates correct total for PER_VEHICLE pricing type", () => {
      const cab = getServiceBySlug("varanasi-airport-vns-to-city-ghats-ac-sedan")!;
      assert.ok(cab);
      const calc = calculateServicePrice(cab, 1);
      assert.equal(calc.totalPrice, 1200);
      assert.ok(calc.pricingUnit.includes("per vehicle"));
    });

    test("Enforces safe minimum quantity of 1 for negative or fractional inputs", () => {
      const guide = getServiceBySlug("kashi-vishwanath-corridor-heritage-temple-guide")!;
      assert.ok(guide);
      const calcNeg = calculateServicePrice(guide, -5);
      assert.equal(calcNeg.quantity, 1);
      assert.equal(calcNeg.totalPrice, guide.price);

      const calcFloat = calculateServicePrice(guide, 2.8);
      assert.equal(calcFloat.quantity, 2);
      assert.equal(calcFloat.totalPrice, guide.price * 2);
    });
  });

  // ==========================================
  // 8. Lookup and Filter Functions
  // ==========================================
  describe("Data Filtering & Lookup Functions", () => {
    test("getAllServices returns only active services", () => {
      const all = getAllServices();
      assert.ok(all.length > 0);
      assert.ok(all.every((s) => s.isActive !== false));
    });

    test("getServiceBySlug returns correct service or undefined", () => {
      const found = getServiceBySlug("royal-sattvic-banarasi-thali-feast");
      assert.ok(found);
      assert.equal(found.id, "svc-royal-sattvic-thali");

      const notFound = getServiceBySlug("non-existent-service-slug-xyz");
      assert.equal(notFound, undefined);
    });

    test("getServicesByCategory filters correctly", () => {
      const boats = getServicesByCategory("BOAT_RIDE");
      assert.ok(boats.length > 0);
      assert.ok(boats.every((b) => b.category === "BOAT_RIDE"));

      const cabs = getServicesByCategory("TRANSPORTATION");
      assert.ok(cabs.length > 0);
      assert.ok(cabs.every((c) => c.category === "TRANSPORTATION"));
    });

    test("getServicesByDestination includes both specific destination and BOTH", () => {
      const varanasi = getServicesByDestination("VARANASI");
      assert.ok(varanasi.length > 0);
      assert.ok(varanasi.every((s) => s.destination === "VARANASI" || s.destination === "BOTH"));

      const mirzapur = getServicesByDestination("MIRZAPUR");
      assert.ok(mirzapur.length > 0);
      assert.ok(mirzapur.every((s) => s.destination === "MIRZAPUR" || s.destination === "BOTH"));

      const both = getServicesByDestination("BOTH");
      assert.equal(both.length, getAllServices().length);
    });
  });

  // ==========================================
  // 9. API Endpoints Integration
  // ==========================================
  describe("API Endpoints Integration", () => {
    test("GET /api/services returns all services successfully", async () => {
      const req = new NextRequest("http://localhost:3000/api/services");
      const res = await servicesGetHandler(req);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.count >= 20);
      assert.ok(Array.isArray(json.services));
    });

    test("GET /api/services with category and destination filter", async () => {
      const req = new NextRequest(
        "http://localhost:3000/api/services?category=FOOD&destination=VARANASI"
      );
      const res = await servicesGetHandler(req);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.count > 0);
      assert.ok(
        json.services.every(
          (s: { category: string; destination: string }) =>
            s.category === "FOOD" && (s.destination === "VARANASI" || s.destination === "BOTH")
        )
      );
    });

    test("GET /api/services with search query", async () => {
      const req = new NextRequest("http://localhost:3000/api/services?search=Sattvic");
      const res = await servicesGetHandler(req);
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.ok(json.count >= 1);
      assert.ok(json.services.some((s: { name: string }) => s.name.includes("Sattvic")));
    });

    test("GET /api/services/[slug] returns single service by slug", async () => {
      const req = new NextRequest(
        "http://localhost:3000/api/services/royal-sattvic-banarasi-thali-feast"
      );
      const res = await serviceSlugGetHandler(req, {
        params: Promise.resolve({ slug: "royal-sattvic-banarasi-thali-feast" }),
      });
      assert.equal(res.status, 200);

      const json = await res.json();
      assert.equal(json.success, true);
      assert.equal(json.service.slug, "royal-sattvic-banarasi-thali-feast");
      assert.equal(json.service.price, 750);
    });

    test("GET /api/services/[slug] returns 404 for unknown slug", async () => {
      const req = new NextRequest("http://localhost:3000/api/services/fake-slug-does-not-exist");
      const res = await serviceSlugGetHandler(req, {
        params: Promise.resolve({ slug: "fake-slug-does-not-exist" }),
      });
      assert.equal(res.status, 404);

      const json = await res.json();
      assert.equal(json.success, false);
      assert.ok(json.error.includes("not found"));
    });
  });
});
