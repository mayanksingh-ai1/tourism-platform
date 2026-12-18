"use client";

import React, { useEffect } from "react";
import {
  X,
  MapPin,
  Clock,
  Ticket,
  Calendar,
  Camera,
  Navigation,
  ExternalLink,
  ShieldCheck,
  Plus,
  Check,
  CheckCircle2,
  Compass,
} from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import type { TouristAttraction } from "@/lib/types";

interface AttractionDetailModalProps {
  attraction: TouristAttraction | null;
  isOpen: boolean;
  onClose: () => void;
  isInTrip: boolean;
  onToggleTrip: (attraction: TouristAttraction) => void;
}

export function AttractionDetailModal({
  attraction,
  isOpen,
  onClose,
  isInTrip,
  onToggleTrip,
}: AttractionDetailModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !attraction) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Sticky Header Image Banner */}
        <div className="relative h-60 sm:h-72 bg-stone-950 shrink-0 overflow-hidden">
          <img
            src={attraction.image}
            alt={attraction.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-stone-900/80 hover:bg-stone-900 text-white flex items-center justify-center transition-colors border border-white/20 z-10"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badges on Image */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <Badge variant="heritage" className="font-bold">
              {attraction.category}
            </Badge>
            <Badge variant="default" className="bg-white text-stone-900 font-semibold">
              Popularity: {attraction.popularityScore}/100
            </Badge>
          </div>

          {/* Title on Image */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h3 className="text-xl sm:text-2xl font-black font-serif tracking-tight leading-tight">
              {attraction.name}
            </h3>
            <p className="text-xs text-amber-200/90 flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{attraction.location}</span>
            </p>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 text-stone-800 flex-1">
          {/* Quick Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-stone-50 border border-stone-200/70 text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-stone-400 uppercase text-[10px] flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-600" />
                Visiting Hours
              </span>
              <p className="font-semibold text-stone-900 leading-tight">
                {attraction.visitingHours}
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="font-bold text-stone-400 uppercase text-[10px] flex items-center gap-1">
                <Ticket className="w-3 h-3 text-amber-600" />
                Verified Entry Fee
              </span>
              <p className="font-semibold text-stone-900 leading-tight">
                {attraction.entryFee}
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="font-bold text-stone-400 uppercase text-[10px] flex items-center gap-1">
                <Calendar className="w-3 h-3 text-amber-600" />
                Recommended Time
              </span>
              <p className="font-semibold text-stone-900 leading-tight">
                {attraction.recommendedDuration}
              </p>
            </div>

            <div className="space-y-0.5">
              <span className="font-bold text-stone-400 uppercase text-[10px] flex items-center gap-1">
                <Compass className="w-3 h-3 text-amber-600" />
                Best Time
              </span>
              <p className="font-semibold text-stone-900 leading-tight">
                {attraction.bestTimeToVisit.split(";")[0]}
              </p>
            </div>
          </div>

          {/* Detailed Overview */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-stone-900 font-serif uppercase tracking-wider">
              About This Sacred / Historical Destination
            </h4>
            <p className="text-sm text-stone-600 leading-relaxed">
              {attraction.detailedDescription}
            </p>
          </div>

          {/* Historical or Religious Significance */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/60 space-y-2">
            <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              Historical & Religious Significance
            </h4>
            <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed">
              {attraction.historicalSignificance}
            </p>
          </div>

          {/* How to Reach & Photography */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 p-4 rounded-2xl bg-stone-50 border border-stone-200">
              <h5 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-sky-700" />
                How to Reach
              </h5>
              <p className="text-xs text-stone-600 leading-relaxed">
                {attraction.howToReach}
              </p>
            </div>

            <div className="space-y-1.5 p-4 rounded-2xl bg-stone-50 border border-stone-200">
              <h5 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-amber-700" />
                Photography Guidelines
              </h5>
              <p className="text-xs text-stone-600 leading-relaxed">
                {attraction.photographyRestrictions}
              </p>
            </div>
          </div>

          {/* Seasonal Info & Nearby Attractions */}
          <div className="space-y-3 pt-2">
            <div>
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                Seasonal Advice:{" "}
              </span>
              <span className="text-xs text-stone-700 font-medium">
                {attraction.seasonalInfo}
              </span>
            </div>

            {attraction.nearbyAttractions && attraction.nearbyAttractions.length > 0 && (
              <div>
                <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1.5">
                  Nearby Attractions:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {attraction.nearbyAttractions.map((nearby, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-stone-100 text-stone-700 px-2.5 py-1 rounded-lg border border-stone-200"
                    >
                      {nearby}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Official Verification Note & Source Link */}
          <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-stone-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                Verified through official tourism archives (Last audited: {attraction.lastVerified})
              </span>
            </div>
            <a
              href={attraction.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-800 hover:text-amber-950 font-semibold inline-flex items-center gap-1 underline-offset-2 hover:underline"
            >
              <span>Official Tourism Source</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="p-4 sm:p-5 border-t border-stone-200 bg-stone-50/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <a
            href={attraction.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto"
          >
            <Button variant="outline" size="sm" className="w-full sm:w-auto gap-2 text-xs font-semibold">
              <Navigation className="w-3.5 h-3.5 text-sky-700" />
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3 h-3 text-stone-400" />
            </Button>
          </a>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              type="button"
              onClick={() => onToggleTrip(attraction)}
              variant={isInTrip ? "whatsapp" : "sacred"}
              size="sm"
              className="w-full sm:w-auto gap-1.5 text-xs font-bold"
            >
              {isInTrip ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added to My Sightseeing Trip</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to My Sightseeing Trip</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
