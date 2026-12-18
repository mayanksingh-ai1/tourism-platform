"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFloatingButton } from "@/components/layout/whatsapp-floating-button";
import { DestinationHero } from "./DestinationHero";
import { AttractionExplorer } from "./AttractionExplorer";
import { TripBuilderDrawer } from "./TripBuilderDrawer";
import { SuggestedItinerariesSection } from "./SuggestedItinerariesSection";
import { SeasonalGuideSection } from "./SeasonalGuideSection";
import { CTABanner } from "@/components/sections/cta-banner";
import type { DestinationInfo, TouristAttraction } from "@/lib/types";

interface DestinationPageClientProps {
  destination: DestinationInfo;
  attractions: TouristAttraction[];
}

export function DestinationPageClient({
  destination,
  attractions,
}: DestinationPageClientProps) {
  const [selectedTripIds, setSelectedTripIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(`kashi_trip_${destination.id}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const saveTrip = (ids: string[]) => {
    setSelectedTripIds(ids);
    try {
      localStorage.setItem(`kashi_trip_${destination.id}`, JSON.stringify(ids));
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleTrip = (attraction: TouristAttraction) => {
    if (selectedTripIds.includes(attraction.id)) {
      const updated = selectedTripIds.filter((id) => id !== attraction.id);
      saveTrip(updated);
    } else {
      const updated = [...selectedTripIds, attraction.id];
      saveTrip(updated);
    }
  };

  const handleRemoveFromTrip = (id: string) => {
    const updated = selectedTripIds.filter((item) => item !== id);
    saveTrip(updated);
  };

  const handleClearTrip = () => {
    saveTrip([]);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...selectedTripIds];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    saveTrip(updated);
  };

  const handleMoveDown = (index: number) => {
    if (index >= selectedTripIds.length - 1) return;
    const updated = [...selectedTripIds];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    saveTrip(updated);
  };

  const selectedAttractions = selectedTripIds
    .map((id) => attractions.find((a) => a.id === id))
    .filter((a): a is TouristAttraction => a !== undefined);

  return (
    <div className="min-h-screen flex flex-col bg-white text-stone-900 selection:bg-amber-200 selection:text-amber-900">
      <Navbar />

      <main className="flex-1">
        {/* Destination Header Banner */}
        <DestinationHero destination={destination} />

        {/* Attractions Explorer Grid with Search, Filters & Detail Modal */}
        <AttractionExplorer
          attractions={attractions}
          destinationId={destination.id}
          destinationName={destination.name}
          selectedTripIds={selectedTripIds}
          onToggleTrip={handleToggleTrip}
        />

        {/* Personalized Sightseeing Trip Builder with Road Distance & Navigation */}
        <div className="py-12 bg-stone-100/60 border-b border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <TripBuilderDrawer
              selectedAttractions={selectedAttractions}
              onRemoveAttraction={handleRemoveFromTrip}
              onClearTrip={handleClearTrip}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
            />
          </div>
        </div>

        {/* Suggested Itineraries (1D, 2D, 3D) */}
        <SuggestedItinerariesSection currentDestination={destination.id} />

        {/* Seasonal Climate & Safety Protocols */}
        <SeasonalGuideSection destinationId={destination.id} />

        {/* Bottom Conversion CTA */}
        <CTABanner />
      </main>

      <Footer />
      <WhatsAppFloatingButton
        defaultMessage={`Namaste! I am exploring ${destination.name} and would like to inquire about hotel stays and sightseeing recommendations.`}
      />
    </div>
  );
}
