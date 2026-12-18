import React from "react";
import type { Metadata } from "next";
import { DESTINATIONS_META, ALL_ATTRACTIONS } from "@/lib/data/destination-data";
import { DestinationPageClient } from "@/components/destination/DestinationPageClient";

export const metadata: Metadata = {
  title: "Varanasi (Kashi) Tourist Guide & Attractions | KashiVindhya",
  description:
    "Explore 16 top attractions in Varanasi (Kashi): Shri Kashi Vishwanath Dham, Dashashwamedh Ganga Aarti, Assi Ghat Subah-e-Benares, Sarnath, Ramnagar Fort, and Banarasi food. Plan custom sightseeing with zero forced packages.",
  keywords: [
    "Varanasi Tourist Places",
    "Kashi Vishwanath Temple Darshan",
    "Dashashwamedh Ghat Ganga Aarti Timings",
    "Assi Ghat Subah-e-Benares",
    "Sarnath Dhamek Stupa",
    "Ramnagar Fort Museum",
    "Sankat Mochan Temple Varanasi",
    "Banarasi Silk Sarees Chowk",
    "Kachori Gali Varanasi Food",
  ],
  openGraph: {
    title: "Varanasi (Kashi) Tourism & Sightseeing Guide",
    description:
      "Comprehensive, authentic guide to Varanasi: visiting hours, entry fees, dawn boat rides, and personalized sightseeing routes.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "Varanasi Ghats at Sunset",
      },
    ],
  },
};

export default function VaranasiDestinationPage() {
  const destination = DESTINATIONS_META.VARANASI;
  const varanasiAttractions = ALL_ATTRACTIONS.filter(
    (a) => a.destination === "VARANASI"
  );

  // Structured Data (JSON-LD) for Search Engines
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: "Varanasi (Kashi)",
    description: destination.detailedOverview,
    touristType: ["Spiritual", "Cultural", "Historical", "Pilgrimage"],
    geo: {
      "@type": "GeoCoordinates",
      latitude: 25.3176,
      longitude: 82.9739,
    },
    includesAttraction: varanasiAttractions.map((a) => ({
      "@type": "TouristAttraction",
      name: a.name,
      description: a.shortDescription,
      url: a.googleMapsUrl,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DestinationPageClient
        destination={destination}
        attractions={varanasiAttractions}
      />
    </>
  );
}
