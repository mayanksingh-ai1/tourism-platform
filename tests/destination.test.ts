import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  ALL_ATTRACTIONS,
  SUGGESTED_ITINERARIES,
  SEASONAL_GUIDE_DATA,
} from "../src/lib/data/destination-data";
import {
  calculateEstimatedRoadDistanceKm,
  calculateEstimatedTravelTimeMinutes,
  buildMultiStopGoogleMapsUrl,
  calculateItineraryTravelStats,
} from "../src/lib/geo-utils";

describe("Phase 2: Destination Exploration & Travel Planning Suite", () => {
  test("Varanasi destination covers all required attractions", () => {
    const varanasiAttractions = ALL_ATTRACTIONS.filter((a) => a.destination === "VARANASI");
    assert.equal(varanasiAttractions.length, 16, "Varanasi must have all 16 major places");

    const placeSlugs = varanasiAttractions.map((a) => a.slug);
    assert.ok(placeSlugs.includes("kashi-vishwanath-temple"));
    assert.ok(placeSlugs.includes("dashashwamedh-ghat"));
    assert.ok(placeSlugs.includes("assi-ghat"));
    assert.ok(placeSlugs.includes("manikarnika-ghat"));
    assert.ok(placeSlugs.includes("harishchandra-ghat"));
    assert.ok(placeSlugs.includes("namo-ghat"));
    assert.ok(placeSlugs.includes("sarnath-deer-park"));
    assert.ok(placeSlugs.includes("dhamek-stupa"));
    assert.ok(placeSlugs.includes("ramnagar-fort"));
    assert.ok(placeSlugs.includes("sankat-mochan-temple"));
    assert.ok(placeSlugs.includes("durga-kund-temple"));
    assert.ok(placeSlugs.includes("tulsi-manas-mandir"));
    assert.ok(placeSlugs.includes("kal-bhairav-temple"));
    assert.ok(placeSlugs.includes("bhu-bharat-kala-bhavan"));
    assert.ok(placeSlugs.includes("banarasi-silk-markets"));
    assert.ok(placeSlugs.includes("banarasi-food-attractions"));
  });

  test("Mirzapur destination covers all required attractions", () => {
    const mirzapurAttractions = ALL_ATTRACTIONS.filter((a) => a.destination === "MIRZAPUR");
    assert.ok(mirzapurAttractions.length >= 10, "Mirzapur must have at least 10 major places");

    const placeSlugs = mirzapurAttractions.map((a) => a.slug);
    assert.ok(placeSlugs.includes("maa-vindhyavasini-temple"));
    assert.ok(placeSlugs.includes("ashtabhuja-temple"));
    assert.ok(placeSlugs.includes("kali-khoh"));
    assert.ok(placeSlugs.includes("sita-kund"));
    assert.ok(placeSlugs.includes("chunar-fort"));
    assert.ok(placeSlugs.includes("wyndham-falls"));
    assert.ok(placeSlugs.includes("tanda-falls"));
    assert.ok(placeSlugs.includes("lakhaniya-dari"));
    assert.ok(placeSlugs.includes("jirgo-falls"));
    assert.ok(placeSlugs.includes("sirsi-falls"));
    assert.ok(placeSlugs.includes("pakka-ghat"));
  });

  test("Each tourist attraction has complete, verified mandatory fields", () => {
    for (const place of ALL_ATTRACTIONS) {
      assert.ok(place.name.length > 3, `Name invalid for ${place.id}`);
      assert.ok(place.slug.length > 2, `Slug invalid for ${place.id}`);
      assert.ok(place.shortDescription.length > 20, `Short description too short for ${place.name}`);
      assert.ok(place.detailedDescription.length > 50, `Detailed description missing for ${place.name}`);
      assert.ok(place.historicalSignificance.length > 30, `Significance missing for ${place.name}`);
      assert.ok(place.location.length > 5, `Location missing for ${place.name}`);
      assert.ok(place.howToReach.length > 10, `How to reach missing for ${place.name}`);
      assert.ok(place.visitingHours.length > 3, `Hours missing for ${place.name}`);
      assert.ok(place.entryFee.length > 2, `Entry fee missing for ${place.name}`);
      assert.ok(place.recommendedDuration.length > 2, `Duration missing for ${place.name}`);
      assert.ok(place.bestTimeToVisit.length > 2, `Best time missing for ${place.name}`);
      assert.ok(place.seasonalInfo.length > 5, `Seasonal info missing for ${place.name}`);
      assert.ok(place.photographyRestrictions.length > 5, `Photography rule missing for ${place.name}`);
      assert.ok(Array.isArray(place.nearbyAttractions), `Nearby attractions missing for ${place.name}`);
      assert.ok(place.googleMapsUrl.startsWith("https://maps.google.com"), `Google maps URL invalid for ${place.name}`);
      assert.ok(place.coordinates.lat > 20 && place.coordinates.lat < 30, `Lat coordinate invalid for ${place.name}`);
      assert.ok(place.coordinates.lng > 80 && place.coordinates.lng < 85, `Lng coordinate invalid for ${place.name}`);
      assert.ok(place.sourceUrl.startsWith("https://"), `Source URL missing for ${place.name}`);
      assert.ok(place.lastVerified.length >= 8, `Last verified date missing for ${place.name}`);
    }
  });

  test("Geo-utilities calculate realistic distances and travel times", () => {
    // Distance between Kashi Vishwanath (lat: 25.3109, lng: 83.0107) and Assi Ghat (lat: 25.2891, lng: 83.0068)
    const dist = calculateEstimatedRoadDistanceKm(25.3109, 83.0107, 25.2891, 83.0068);
    assert.ok(dist >= 2.5 && dist <= 4.5, `Estimated road distance was ${dist} km, expected 2.5-4.5 km`);

    const travelTime = calculateEstimatedTravelTimeMinutes(dist, false);
    assert.ok(travelTime >= 8 && travelTime <= 25, `Expected 8-25 mins, got ${travelTime}`);
  });

  test("Itinerary travel stats and multi-stop Google Maps link generation", () => {
    const subset = ALL_ATTRACTIONS.slice(0, 3);
    const stats = calculateItineraryTravelStats(subset);

    assert.equal(stats.legs.length, 2);
    assert.ok(stats.totalDistanceKm > 0);
    assert.ok(stats.totalTravelMinutes > 0);

    const mapsUrl = buildMultiStopGoogleMapsUrl(subset);
    assert.ok(mapsUrl.includes("https://www.google.com/maps/dir/?api=1"));
    assert.ok(mapsUrl.includes("origin="));
    assert.ok(mapsUrl.includes("destination="));
    assert.ok(mapsUrl.includes("waypoints="));
  });

  test("All 6 requested travel planning itineraries exist and have complete day stops", () => {
    assert.equal(SUGGESTED_ITINERARIES.length, 6);

    const itineraryIds = SUGGESTED_ITINERARIES.map((i) => i.id);
    assert.ok(itineraryIds.includes("vns-one-day"));
    assert.ok(itineraryIds.includes("vns-two-days"));
    assert.ok(itineraryIds.includes("vns-three-days"));
    assert.ok(itineraryIds.includes("mzp-one-day"));
    assert.ok(itineraryIds.includes("mzp-two-days"));
    assert.ok(itineraryIds.includes("vns-mzp-three-days"));

    for (const itinerary of SUGGESTED_ITINERARIES) {
      assert.ok(itinerary.days.length === itinerary.durationDays);
      assert.ok(itinerary.estimatedBudget.length > 5);
      for (const day of itinerary.days) {
        assert.ok(day.stops.length >= 2, `Day ${day.dayNumber} of ${itinerary.id} must have at least 2 stops`);
        for (const stop of day.stops) {
          assert.ok(stop.timeSlot.length > 0);
          assert.ok(stop.activity.length > 0);
        }
      }
    }
  });

  test("Seasonal guide covers both regions with climate and safety protocols", () => {
    assert.equal(SEASONAL_GUIDE_DATA.VARANASI.length, 3);
    assert.equal(SEASONAL_GUIDE_DATA.MIRZAPUR.length, 3);

    const vnsWinter = SEASONAL_GUIDE_DATA.VARANASI.find((s) => s.seasonName.includes("Winter"));
    assert.ok(vnsWinter);
    assert.ok(vnsWinter.recommendedExperiences.some((e) => e.toLowerCase().includes("deepawali")));

    const mzpMonsoon = SEASONAL_GUIDE_DATA.MIRZAPUR.find((s) => s.seasonName.includes("Monsoon"));
    assert.ok(mzpMonsoon);
    assert.equal(mzpMonsoon.waterfallCondition, "FULL_GLORY");
    assert.ok(mzpMonsoon.safetyAdvisory && mzpMonsoon.safetyAdvisory.length > 10);
  });
});
