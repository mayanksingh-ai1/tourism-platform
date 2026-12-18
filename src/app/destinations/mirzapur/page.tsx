import React from "react";
import type { Metadata } from "next";
import { DESTINATIONS_META, ALL_ATTRACTIONS } from "@/lib/data/destination-data";
import { DestinationPageClient } from "@/components/destination/DestinationPageClient";

export const metadata: Metadata = {
  title: "Mirzapur & Vindhyachal Tourism: Waterfalls, Forts & Temples | KashiVindhya",
  description:
    "Discover the wonders of Mirzapur: Maa Vindhyavasini Shaktipeeth, historic Chunar Fort, Lakhaniya Dari canyon waterfalls, Wyndham Falls, and Tanda Dam. Build your personalized trip with direct local rates.",
  keywords: [
    "Mirzapur Tourist Places",
    "Maa Vindhyavasini Temple Vindhyachal",
    "Chunar Fort History Timings",
    "Lakhaniya Dari Waterfall Trek",
    "Wyndham Falls Windom Mirzapur",
    "Ashtabhuja Temple Ropeway",
    "Tanda Falls Mirzapur",
    "Mirzapur Waterfalls Best Season",
    "Sita Kund Vindhyachal",
  ],
  openGraph: {
    title: "Mirzapur & Vindhyachal Tourism & Waterfalls Guide",
    description:
      "Complete travel guide to Mirzapur: sacred Shaktipeeths, canyon treks, monsoon waterfalls, and Chunar Sandstone Fort.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "Mirzapur Waterfall and Canyon Landscape",
      },
    ],
  },
};

export default function MirzapurDestinationPage() {
  const destination = DESTINATIONS_META.MIRZAPUR;
  const mirzapurAttractions = ALL_ATTRACTIONS.filter(
    (a) => a.destination === "MIRZAPUR"
  );

  // Structured Data (JSON-LD) for Search Engines
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: "Mirzapur & Vindhyachal",
    description: destination.detailedOverview,
    touristType: ["Pilgrimage", "Nature", "Historical", "Adventure", "Eco-tourism"],
    geo: {
      "@type": "GeoCoordinates",
      latitude: 25.1337,
      longitude: 82.5644,
    },
    includesAttraction: mirzapurAttractions.map((a) => ({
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
        attractions={mirzapurAttractions}
      />
    </>
  );
}
