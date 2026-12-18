"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Ticket,
  ChevronRight,
  Sparkles,
  Mountain,
  Flame,
} from "lucide-react";
import { DESTINATIONS, ATTRACTIONS } from "@/lib/data/mock-data";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import type { DestinationType } from "@/lib/types";

export function DestinationHighlights() {
  const [activeTab, setActiveTab] = useState<DestinationType>("VARANASI");

  const activeDestination =
    DESTINATIONS.find((d) => d.id === activeTab) || DESTINATIONS[0];
  const filteredAttractions = ATTRACTIONS.filter(
    (a) => a.destination === activeTab
  );

  return (
    <section id="destinations" className="py-20 bg-stone-50 border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 text-xs font-bold border border-amber-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Two Ancient Sacred Lands, One Unforgettable Journey</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-stone-900 font-serif tracking-tight">
            Explore Varanasi & Mirzapur
          </h2>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            From the spiritual energy of 84 crescent ghats to the ancient sandstone fortifications and roaring waterfalls of the Vindhyas.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="mt-8 flex justify-center">
          <div className="inline-flex p-1.5 bg-stone-200/80 rounded-2xl border border-stone-300/80">
            <button
              onClick={() => setActiveTab("VARANASI")}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm sm:text-base transition-all duration-200 ${
                activeTab === "VARANASI"
                  ? "bg-amber-800 text-white shadow-md"
                  : "text-stone-700 hover:text-stone-950"
              }`}
            >
              <Flame className="w-4 h-4 text-amber-300" />
              <span>Varanasi (Kashi)</span>
            </button>
            <button
              onClick={() => setActiveTab("MIRZAPUR")}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm sm:text-base transition-all duration-200 ${
                activeTab === "MIRZAPUR"
                  ? "bg-sky-800 text-white shadow-md"
                  : "text-stone-700 hover:text-stone-950"
              }`}
            >
              <Mountain className="w-4 h-4 text-sky-300" />
              <span>Mirzapur & Vindhyachal</span>
            </button>
          </div>
        </div>

        {/* Destination Hero Banner */}
        <div className="mt-10 rounded-3xl overflow-hidden bg-white border border-stone-200/90 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="relative h-72 sm:h-96 lg:h-auto min-h-[320px]">
              <img
                src={activeDestination.heroImage}
                alt={activeDestination.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
                <Badge variant="heritage" className="w-fit mb-2">
                  {activeDestination.id === "VARANASI"
                    ? "Eternal City of Light"
                    : "Sacred Shaktipeeth & Hills"}
                </Badge>
                <h3 className="text-2xl sm:text-3xl font-extrabold font-serif">
                  {activeDestination.name}
                </h3>
                <p className="text-amber-200 text-sm mt-1">
                  {activeDestination.tagline}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-stone-900 font-serif">
                  About {activeDestination.name}
                </h4>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {activeDestination.detailedOverview}
                </p>

                <div className="pt-2">
                  <h5 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2.5">
                    Signature Highlights
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {activeDestination.highlights.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-stone-700 bg-stone-50 p-2 rounded-lg border border-stone-200/60"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                        <span className="font-medium truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-stone-600">
                <div>
                  <span className="font-bold text-stone-800">Best Season: </span>
                  {activeDestination.bestTimeToVisit}
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/destinations/${activeDestination.id.toLowerCase()}`}>
                    <Button variant="sacred" size="sm" className="gap-1.5 font-bold shadow-xs">
                      <span>Explore All {activeDestination.name} Places</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tourist Places Grid */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl sm:text-2xl font-bold text-stone-900 font-serif">
              Iconic Places in {activeDestination.name}
            </h3>
            <span className="text-xs font-semibold text-stone-500">
              Showing {filteredAttractions.length} Attractions
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredAttractions.map((attraction) => (
              <Link
                key={attraction.id}
                href={`/destinations/${attraction.destination.toLowerCase()}/${attraction.slug}`}
                className="group rounded-2xl bg-white border border-stone-200/80 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="relative h-48 overflow-hidden bg-stone-100">
                  <img
                    src={attraction.image}
                    alt={attraction.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="default" className="text-[10px] font-bold">
                      {attraction.category}
                    </Badge>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h4 className="text-base font-bold text-stone-900 font-serif leading-snug group-hover:text-amber-800 transition-colors">
                      {attraction.name}
                    </h4>
                    <p className="text-xs text-stone-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{attraction.location}</span>
                    </p>
                    <p className="text-xs text-stone-600 leading-relaxed line-clamp-2 pt-1">
                      {attraction.shortDescription}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 space-y-1.5 text-[11px] text-stone-500">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-stone-400" />
                        Hours:
                      </span>
                      <span className="font-semibold text-stone-800">
                        {attraction.visitingHours.split("(")[0]}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Ticket className="w-3 h-3 text-stone-400" />
                        Entry:
                      </span>
                      <span className="font-semibold text-stone-800">
                        {attraction.entryFee.split(";")[0]}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
