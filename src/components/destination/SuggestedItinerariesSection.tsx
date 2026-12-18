"use client";

import React, { useState } from "react";
import {
  Clock,
  Compass,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { SUGGESTED_ITINERARIES } from "@/lib/data/destination-data";
import type { DestinationType, SuggestedItinerary } from "@/lib/types";

interface SuggestedItinerariesSectionProps {
  currentDestination?: DestinationType;
}

export function SuggestedItinerariesSection({
  currentDestination,
}: SuggestedItinerariesSectionProps) {
  const filteredItineraries = currentDestination
    ? SUGGESTED_ITINERARIES.filter(
        (it) => it.destination === currentDestination || it.destination === "BOTH"
      )
    : SUGGESTED_ITINERARIES;

  const [activeItineraryId, setActiveItineraryId] = useState<string>(
    filteredItineraries[0]?.id || "vns-one-day"
  );

  const activeItinerary =
    filteredItineraries.find((it) => it.id === activeItineraryId) ||
    filteredItineraries[0];

  const handleEnquireItineraryWhatsApp = (itinerary: SuggestedItinerary) => {
    let msg = `*NAMASTE! SUGGESTED ITINERARY ENQUIRY*\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `🗓️ *Itinerary:* ${itinerary.title}\n`;
    msg += `⏱️ *Duration:* ${itinerary.durationDays} Day${itinerary.durationDays > 1 ? "s" : ""}\n`;
    msg += `💰 *Est. Local Tariff:* ${itinerary.estimatedBudget}\n\n`;
    msg += `I am interested in following this sightseeing plan. Could you assist with hotel room availability and optional boat/cab arrangements?\n\n`;
    msg += `_(Note: Custom dates & room choices apply with zero compulsory bundles.)_`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/919876543210?text=${encoded}`, "_blank");
  };

  return (
    <section id="itineraries" className="py-16 bg-stone-50 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300">
            <Compass className="w-3.5 h-3.5 text-amber-600" />
            <span>Expert Curated Travel Planning</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-stone-900 font-serif tracking-tight">
            Suggested Sightseeing Itineraries
          </h2>

          <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
            Optimized route plans designed by local historians and pilgrims.
          </p>

          {/* Mandatory Business Rule Highlight */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-300/80 text-amber-950 text-xs font-semibold shadow-2xs">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Notice:</strong> These are recommendations only. Our platform never forces customers to purchase pre-packaged bundles. You have full freedom to book rooms only or pick individual services.
            </span>
          </div>
        </div>

        {/* Tab Pills for Itinerary Selection */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-10">
          {filteredItineraries.map((it) => (
            <button
              key={it.id}
              onClick={() => setActiveItineraryId(it.id)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                activeItineraryId === it.id
                  ? "bg-amber-800 text-white shadow-md"
                  : "bg-white text-stone-700 hover:bg-stone-200 border border-stone-200"
              }`}
            >
              {it.title.split(":")[0]} ({it.durationDays}D)
            </button>
          ))}
        </div>

        {/* Active Itinerary Details Box */}
        {activeItinerary && (
          <div className="rounded-3xl bg-white border border-stone-200 shadow-md overflow-hidden animate-in fade-in duration-300">
            {/* Header Banner */}
            <div className="p-6 sm:p-8 bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge variant="heritage" className="text-xs font-bold">
                  {activeItinerary.durationDays} Day Suggested Route
                </Badge>
                <Badge variant="default" className="bg-white/20 text-white text-xs">
                  Best for: {activeItinerary.bestFor}
                </Badge>
              </div>

              <h3 className="text-2xl sm:text-3xl font-black font-serif tracking-tight text-white">
                {activeItinerary.title}
              </h3>
              <p className="text-amber-200 text-sm mt-1">
                {activeItinerary.tagline}
              </p>
              <p className="text-stone-300 text-xs sm:text-sm leading-relaxed mt-3 max-w-3xl">
                {activeItinerary.overview}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-6 text-xs text-stone-300 pt-4 border-t border-white/10">
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Est. Local Budget:</span>
                  <span className="font-semibold text-amber-200">{activeItinerary.estimatedBudget}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Independent Choice:</span>
                  <span className="font-semibold text-emerald-300">100% Modular — Zero Forced Packages</span>
                </div>
              </div>
            </div>

            {/* Daily Timeline Stops */}
            <div className="p-6 sm:p-8 space-y-8">
              {activeItinerary.days.map((day) => (
                <div key={day.dayNumber} className="space-y-4">
                  <div className="flex items-center gap-3 pb-2 border-b border-stone-200">
                    <span className="px-3 py-1 rounded-xl bg-amber-800 text-white font-black text-xs">
                      Day {day.dayNumber}
                    </span>
                    <div>
                      <h4 className="font-bold text-stone-900 text-base font-serif">
                        {day.title}
                      </h4>
                      <p className="text-xs text-stone-500 font-medium">{day.theme}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {day.stops.map((stop, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 hover:bg-amber-50/40 transition-colors space-y-2 flex flex-col justify-between"
                      >
                        <div>
                          <div className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{stop.timeSlot}</span>
                          </div>
                          <h5 className="font-bold text-stone-900 text-sm font-serif mt-1">
                            {stop.attractionName}
                          </h5>
                          <p className="text-xs text-stone-600 leading-relaxed mt-1">
                            {stop.activity}
                          </p>
                        </div>

                        <div className="pt-2 text-[10px] font-semibold text-stone-400 border-t border-stone-100 flex items-center justify-between">
                          <span>Stop #{sIdx + 1}</span>
                          <span>Est: {stop.estimatedDuration}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Local Travel Tips */}
              {activeItinerary.travelTips && (
                <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <h5 className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    Local Travel Insights for This Route:
                  </h5>
                  <ul className="space-y-1 text-xs text-amber-900">
                    {activeItinerary.travelTips.map((tip, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Bottom Enquire Action Bar */}
            <div className="p-5 sm:p-6 bg-stone-100/80 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-stone-600">
                Want to customize this route or verify hotel availability on these dates?
              </div>
              <Button
                type="button"
                onClick={() => handleEnquireItineraryWhatsApp(activeItinerary)}
                variant="whatsapp"
                size="sm"
                className="w-full sm:w-auto gap-2 font-bold text-xs shadow-md"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Discuss This Itinerary on WhatsApp</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
