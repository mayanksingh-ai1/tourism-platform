"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Clock,
  Plus,
  Check,
  Eye,
  Sparkles,
  Flame,
  Building2,
  TreePine,
  Waves,
  Mountain,
  UtensilsCrossed,
} from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { AttractionDetailModal } from "./AttractionDetailModal";
import type {
  TouristAttraction,
  DestinationType,
} from "@/lib/types";

interface AttractionExplorerProps {
  attractions: TouristAttraction[];
  destinationId: DestinationType;
  destinationName: string;
  selectedTripIds: string[];
  onToggleTrip: (attraction: TouristAttraction) => void;
}

export function AttractionExplorer({
  attractions,
  destinationName,
  selectedTripIds,
  onToggleTrip,
}: AttractionExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"POPULARITY" | "NAME" | "DURATION">("POPULARITY");
  const [activeModalAttraction, setActiveModalAttraction] = useState<TouristAttraction | null>(null);

  const categories: { id: string; label: string; icon: React.ReactNode }[] = [
    { id: "ALL", label: "All Attractions", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: "RELIGIOUS", label: "Religious & Temples", icon: <Flame className="w-3.5 h-3.5 text-amber-600" /> },
    { id: "HISTORICAL", label: "Historical & Forts", icon: <Building2 className="w-3.5 h-3.5 text-stone-700" /> },
    { id: "NATURE", label: "Nature & Springs", icon: <TreePine className="w-3.5 h-3.5 text-emerald-600" /> },
    { id: "GHATS", label: "Ghats & Riverfront", icon: <Waves className="w-3.5 h-3.5 text-sky-600" /> },
    { id: "ADVENTURE", label: "Adventure & Canyons", icon: <Mountain className="w-3.5 h-3.5 text-purple-600" /> },
    { id: "CULTURAL", label: "Cultural, Markets & Food", icon: <UtensilsCrossed className="w-3.5 h-3.5 text-orange-600" /> },
  ];

  const filteredAndSortedAttractions = useMemo(() => {
    let result = [...attractions];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.shortDescription.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory !== "ALL") {
      result = result.filter((a) => a.category === selectedCategory);
    }

    // Sorting
    if (sortBy === "POPULARITY") {
      result.sort((a, b) => b.popularityScore - a.popularityScore);
    } else if (sortBy === "NAME") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "DURATION") {
      result.sort((a, b) => a.recommendedDuration.localeCompare(b.recommendedDuration));
    }

    return result;
  }, [attractions, searchQuery, selectedCategory, sortBy]);

  return (
    <section id="places" className="py-16 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 text-xs font-bold border border-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Explore Verified Tourist Places</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-stone-900 font-serif tracking-tight mt-2">
              Must-Visit Attractions in {destinationName}
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm mt-1 max-w-xl">
              Authentic historical insights, verified timings, official entry fees, and custom sightseeing trip planning.
            </p>
          </div>

          <div className="text-xs text-stone-500 font-semibold shrink-0">
            Showing {filteredAndSortedAttractions.length} of {attractions.length} Destinations
          </div>
        </div>

        {/* Search & Sort Control Strip */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by temple, ghat, fort, waterfall, food or tag..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50/70 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:bg-white transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-400 hover:text-stone-700"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
            <SlidersHorizontal className="w-4 h-4 text-stone-500" />
            <span className="text-xs font-semibold text-stone-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "POPULARITY" | "NAME" | "DURATION")}
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-600"
            >
              <option value="POPULARITY">Popularity & Footfall</option>
              <option value="NAME">Name (A – Z)</option>
              <option value="DURATION">Recommended Duration</option>
            </select>
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-8">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 ${
                selectedCategory === cat.id
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-700 hover:bg-amber-100/70 hover:text-stone-950"
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Attractions Grid */}
        {filteredAndSortedAttractions.length === 0 ? (
          <div className="py-16 text-center rounded-3xl bg-stone-50 border border-stone-200">
            <p className="text-stone-600 text-sm">
              No tourist places match your search criteria.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("ALL");
              }}
              className="mt-3 text-xs"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedAttractions.map((attraction) => {
              const isInTrip = selectedTripIds.includes(attraction.id);

              return (
                <div
                  key={attraction.id}
                  className="rounded-3xl border border-stone-200/90 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
                >
                  {/* Photo & Top Badges */}
                  <div>
                    <div className="relative h-52 overflow-hidden bg-stone-100">
                      <img
                        src={attraction.image}
                        alt={attraction.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <Badge variant="default" className="text-[10px] font-bold bg-white/95 text-stone-900 shadow-xs">
                          {attraction.category}
                        </Badge>
                      </div>

                      <div className="absolute bottom-3 right-3 bg-stone-900/90 text-white text-[11px] font-bold px-2 py-0.5 rounded-lg backdrop-blur-xs flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-300" />
                        <span>{attraction.recommendedDuration}</span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 space-y-3">
                      <div>
                        <h3 className="text-lg font-bold font-serif text-stone-900 group-hover:text-amber-800 transition-colors leading-snug">
                          {attraction.name}
                        </h3>
                        <p className="text-xs text-stone-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate">{attraction.location}</span>
                        </p>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                        {attraction.shortDescription}
                      </p>

                      {/* Specs Row */}
                      <div className="pt-2 border-t border-stone-100 grid grid-cols-2 gap-2 text-[11px] text-stone-500">
                        <div>
                          <span className="font-semibold text-stone-700 block">Hours:</span>
                          <span className="truncate block">{attraction.visitingHours.split("(")[0]}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-stone-700 block">Entry Fee:</span>
                          <span className="truncate block font-medium text-emerald-800">{attraction.entryFee.split(";")[0]}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="p-5 pt-0">
                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                      <Button
                        type="button"
                        onClick={() => setActiveModalAttraction(attraction)}
                        variant="outline"
                        size="sm"
                        className="text-xs font-semibold gap-1.5 flex-1"
                      >
                        <Eye className="w-3.5 h-3.5 text-stone-600" />
                        <span>Full Details</span>
                      </Button>

                      <Button
                        type="button"
                        onClick={() => onToggleTrip(attraction)}
                        variant={isInTrip ? "whatsapp" : "default"}
                        size="sm"
                        className="text-xs font-bold gap-1.5 flex-1 shadow-xs"
                      >
                        {isInTrip ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>In My Trip</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add to Trip</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Place Detail Modal */}
      <AttractionDetailModal
        attraction={activeModalAttraction}
        isOpen={!!activeModalAttraction}
        onClose={() => setActiveModalAttraction(null)}
        isInTrip={activeModalAttraction ? selectedTripIds.includes(activeModalAttraction.id) : false}
        onToggleTrip={onToggleTrip}
      />
    </section>
  );
}
