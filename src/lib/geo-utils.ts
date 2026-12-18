import type { TouristAttraction } from "./types";

/**
 * Calculates straight-line distance in kilometers between two geo-coordinates using the Haversine formula
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculates realistic road travel distance (applying a standard 1.3x road tortuosity multiplier)
 */
export function calculateEstimatedRoadDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const straightLine = calculateHaversineDistanceKm(lat1, lon1, lat2, lon2);
  // Indian city/rural roads typically feature a 1.25x - 1.4x curvature over straight line
  return Math.round(straightLine * 1.32 * 10) / 10;
}

/**
 * Estimates driving time in minutes based on location type
 */
export function calculateEstimatedTravelTimeMinutes(
  distanceKm: number,
  isIntercity = false
): number {
  // Dense Varanasi city alleys: ~15 km/h average traffic
  // Mirzapur highway/rural plateau: ~35-40 km/h average
  const avgSpeedKmh = isIntercity ? 38 : 18;
  const hours = distanceKm / avgSpeedKmh;
  const minutes = Math.round(hours * 60);
  return Math.max(5, minutes); // minimum 5 mins
}

/**
 * Builds a multi-stop Google Maps navigation direction link
 */
export function buildMultiStopGoogleMapsUrl(attractions: TouristAttraction[]): string {
  if (!attractions || attractions.length === 0) return "https://maps.google.com";
  if (attractions.length === 1) {
    return attractions[0].googleMapsUrl || `https://maps.google.com/?q=${attractions[0].coordinates.lat},${attractions[0].coordinates.lng}`;
  }

  const origin = `${attractions[0].coordinates.lat},${attractions[0].coordinates.lng}`;
  const destination = `${attractions[attractions.length - 1].coordinates.lat},${attractions[attractions.length - 1].coordinates.lng}`;

  let url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;

  if (attractions.length > 2) {
    const waypoints = attractions
      .slice(1, -1)
      .map((a) => `${a.coordinates.lat},${a.coordinates.lng}`)
      .join("|");
    url += `&waypoints=${encodeURIComponent(waypoints)}`;
  }

  return url;
}

/**
 * Calculates cumulative travel statistics for an ordered list of attractions
 */
export function calculateItineraryTravelStats(attractions: TouristAttraction[]): {
  totalDistanceKm: number;
  totalTravelMinutes: number;
  legs: { from: string; to: string; distanceKm: number; minutes: number }[];
} {
  if (attractions.length < 2) {
    return { totalDistanceKm: 0, totalTravelMinutes: 0, legs: [] };
  }

  let totalDistanceKm = 0;
  let totalTravelMinutes = 0;
  const legs = [];

  for (let i = 0; i < attractions.length - 1; i++) {
    const current = attractions[i];
    const next = attractions[i + 1];
    const isIntercity = current.destination !== next.destination || current.id.includes("chunar") || next.id.includes("chunar");
    const dist = calculateEstimatedRoadDistanceKm(
      current.coordinates.lat,
      current.coordinates.lng,
      next.coordinates.lat,
      next.coordinates.lng
    );
    const mins = calculateEstimatedTravelTimeMinutes(dist, isIntercity);

    totalDistanceKm += dist;
    totalTravelMinutes += mins;
    legs.push({
      from: current.name,
      to: next.name,
      distanceKm: dist,
      minutes: mins,
    });
  }

  return {
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    totalTravelMinutes,
    legs,
  };
}
