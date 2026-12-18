"use client";

import React, { useState } from "react";
import {
  Compass,
  Trash2,
  Navigation,
  MessageCircle,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  ArrowRight,
  Route,
  CheckCircle2,
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  calculateItineraryTravelStats,
  buildMultiStopGoogleMapsUrl,
} from "@/lib/geo-utils";
import type { TouristAttraction } from "@/lib/types";

interface TripBuilderDrawerProps {
  selectedAttractions: TouristAttraction[];
  onRemoveAttraction: (id: string) => void;
  onClearTrip: () => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}

export function TripBuilderDrawer({
  selectedAttractions,
  onRemoveAttraction,
  onClearTrip,
  onMoveUp,
  onMoveDown,
}: TripBuilderDrawerProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const stats = calculateItineraryTravelStats(selectedAttractions);
  const multiStopMapsUrl = buildMultiStopGoogleMapsUrl(selectedAttractions);

  if (selectedAttractions.length === 0) {
    return (
      <div id="my-trip" className="p-6 rounded-3xl bg-amber-50/70 border border-amber-200/80 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center mx-auto shadow-2xs">
          <Compass className="w-6 h-6" />
        </div>
        <h4 className="text-lg font-bold font-serif text-stone-900">
          Personalized Sightseeing Itinerary Planner
        </h4>
        <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
          Click <strong>&ldquo;+ Add to My Trip&rdquo;</strong> on any temple, ghat, fort, or waterfall to assemble your custom route. We will calculate estimated road distances, driving times, and a multi-stop Google Maps navigation route!
        </p>
      </div>
    );
  }

  const handleShareOnWhatsApp = () => {
    let msg = `*MY PERSONALIZED SIGHTSEEING ITINERARY*\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `📍 *Planned Stops:* ${selectedAttractions.length} Attractions\n`;
    msg += `🚗 *Est. Road Distance:* ~${stats.totalDistanceKm} km\n`;
    msg += `⏱️ *Est. Total Travel Time:* ~${stats.totalTravelMinutes} mins\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    selectedAttractions.forEach((a, idx) => {
      msg += `*${idx + 1}. ${a.name}*\n`;
      msg += `   📍 ${a.location}\n`;
      msg += `   ⏱️ Recommended: ${a.recommendedDuration}\n\n`;
    });

    msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `🗺️ *Google Maps Multi-Stop Route:*\n${multiStopMapsUrl}\n\n`;
    msg += `_Could you arrange a private vehicle/guide for this custom route?_`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/919876543210?text=${encoded}`, "_blank");
  };

  return (
    <div id="my-trip" className="rounded-3xl bg-white border border-amber-500/40 shadow-xl overflow-hidden">
      {/* Header Bar */}
      <div className="bg-gradient-to-r from-amber-900 via-stone-900 to-amber-950 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h3 className="text-lg sm:text-xl font-bold font-serif text-amber-100 flex items-center gap-2">
              <Route className="w-5 h-5 text-amber-400" />
              My Custom Sightseeing Itinerary
            </h3>
            <Badge variant="heritage" className="text-[11px] py-0 px-2 font-bold">
              {selectedAttractions.length} Place{selectedAttractions.length > 1 ? "s" : ""}
            </Badge>
          </div>
          <p className="text-xs text-stone-300 mt-1">
            Personalized route with automatic road distance estimation & Google Maps navigation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            onClick={onClearTrip}
            variant="outline"
            size="sm"
            className="text-xs text-stone-300 hover:text-white bg-white/10 hover:bg-white/20 border-white/20 h-8"
          >
            Clear Trip
          </Button>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Toggle itinerary view"
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 p-4 bg-amber-50/70 border-b border-amber-200/60 text-xs">
        <div className="space-y-0.5">
          <span className="text-[10px] font-bold text-stone-500 uppercase">Selected Places</span>
          <p className="font-extrabold text-stone-900 text-sm">
            {selectedAttractions.length} Destinations
          </p>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-bold text-stone-500 uppercase">Estimated Road Travel</span>
          <p className="font-extrabold text-amber-900 text-sm">
            ~{stats.totalDistanceKm} km
          </p>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-bold text-stone-500 uppercase">Estimated In-Transit Time</span>
          <p className="font-extrabold text-stone-900 text-sm">
            ~{stats.totalTravelMinutes} minutes
          </p>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-bold text-stone-500 uppercase">Navigation Ready</span>
          <p className="font-extrabold text-emerald-800 text-sm flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Google Maps Route
          </p>
        </div>
      </div>

      {/* Selected Attractions Ordered Sequence List */}
      <div className="p-4 sm:p-6 space-y-3">
        {selectedAttractions.map((attraction, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === selectedAttractions.length - 1;
          const nextLeg = stats.legs[idx];

          return (
            <React.Fragment key={attraction.id}>
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-amber-50/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-700 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                    {idx + 1}
                  </div>
                  <img
                    src={attraction.image}
                    alt={attraction.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <h5 className="font-bold text-stone-900 text-sm font-serif">
                      {attraction.name}
                    </h5>
                    <div className="text-[11px] text-stone-500 flex items-center gap-2">
                      <span className="text-amber-800 font-semibold">{attraction.category}</span>
                      <span>•</span>
                      <span>Recommended: {attraction.recommendedDuration}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  {/* Reorder Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={isFirst}
                      onClick={() => onMoveUp(idx)}
                      className="p-1 rounded text-stone-500 hover:text-stone-900 hover:bg-stone-200 disabled:opacity-30 disabled:pointer-events-none"
                      title="Move earlier in route"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={isLast}
                      onClick={() => onMoveDown(idx)}
                      className="p-1 rounded text-stone-500 hover:text-stone-900 hover:bg-stone-200 disabled:opacity-30 disabled:pointer-events-none"
                      title="Move later in route"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  <a
                    href={attraction.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-sky-700 hover:bg-sky-50 transition-colors"
                    title="Direct Google Maps link"
                  >
                    <Navigation className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onRemoveAttraction(attraction.id)}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Remove from trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Leg Travel Distance Indicator */}
              {nextLeg && (
                <div className="flex items-center gap-2 pl-6 py-0.5 text-[11px] text-stone-500 font-medium">
                  <div className="w-0.5 h-4 bg-amber-400/80 ml-3" />
                  <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md border border-amber-200">
                    Drive: ~{nextLeg.distanceKm} km (~{nextLeg.minutes} mins)
                  </span>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Action Bar */}
      <div className="p-4 sm:p-6 border-t border-stone-200 bg-stone-50/90 flex flex-col sm:flex-row items-center justify-between gap-3">
        <a
          href={multiStopMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto"
        >
          <Button variant="outline" size="sm" className="w-full sm:w-auto gap-2 font-bold text-xs">
            <Navigation className="w-4 h-4 text-sky-700" />
            <span>Open Multi-Stop Route in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
          </Button>
        </a>

        <Button
          type="button"
          onClick={handleShareOnWhatsApp}
          variant="whatsapp"
          size="sm"
          className="w-full sm:w-auto gap-2 font-bold text-xs shadow-md"
        >
          <MessageCircle className="w-4 h-4 fill-white" />
          <span>Send Itinerary via WhatsApp</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}
