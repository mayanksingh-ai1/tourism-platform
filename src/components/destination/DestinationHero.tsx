import React from "react";
import Link from "next/link";
import {
  Calendar,
  Compass,
  ArrowLeft,
  Plane,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { Badge } from "../ui/badge";
import type { DestinationInfo } from "@/lib/types";

interface DestinationHeroProps {
  destination: DestinationInfo;
}

export function DestinationHero({ destination }: DestinationHeroProps) {
  const isVaranasi = destination.id === "VARANASI";

  return (
    <div className="relative overflow-hidden bg-stone-950 text-white">
      {/* Background Hero Image with Layered Gradient */}
      <div className="absolute inset-0 z-0">
        <img
          src={destination.heroImage}
          alt={`${destination.name} Panorama`}
          className="w-full h-full object-cover object-center opacity-40 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/40" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pb-20">
        {/* Navigation Breadcrumb / Back Link */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-200 hover:text-white transition-colors bg-white/10 hover:bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Main Platform</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href={isVaranasi ? "/destinations/mirzapur" : "/destinations/varanasi"}
              className="text-xs font-semibold text-stone-300 hover:text-amber-200 underline-offset-4 hover:underline"
            >
              Switch to {isVaranasi ? "Mirzapur" : "Varanasi"} →
            </Link>
          </div>
        </div>

        {/* Hero Title and Overview */}
        <div className="max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              variant={isVaranasi ? "heritage" : "secondary"}
              className="text-xs font-bold tracking-wide py-1 px-3"
            >
              {isVaranasi ? "Eternal City of Light (Kashi)" : "Shaktipeeths & Waterfalls"}
            </Badge>
            <Badge variant="outline" className="text-white border-white/20 bg-white/5 backdrop-blur-xs text-xs">
              {destination.keyAttractionsCount} Verified Heritage Places
            </Badge>
            <span className="text-xs text-amber-300/80 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Govt Verified Data
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-serif tracking-tight text-white leading-[1.1]">
            {destination.name}
          </h1>

          <p className="text-lg sm:text-xl font-medium text-amber-200/90 font-serif">
            {destination.tagline}
          </p>

          <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-3xl">
            {destination.detailedOverview}
          </p>
        </div>

        {/* Quick Travel Essentials Strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                Best Season to Visit
              </div>
              <div className="text-sm font-semibold text-white mt-0.5">
                {destination.bestTimeToVisit}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
              <Plane className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                Nearest Travel Hub
              </div>
              <div className="text-sm font-semibold text-white mt-0.5 truncate">
                {destination.nearestHub.split("/")[0]}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                Official Tourism Authority
              </div>
              <a
                href={destination.officialTourismPortal || "https://uptourism.gov.in"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-amber-200 hover:text-white transition-colors inline-flex items-center gap-1 mt-0.5"
              >
                <span>UP State Tourism Portal</span>
                <ExternalLink className="w-3 h-3 text-stone-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Quick Anchor Jumps */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs text-stone-300">
          <span className="font-semibold text-stone-400">Jump To:</span>
          <a
            href="#places"
            className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition-colors"
          >
            All Tourist Places ({destination.keyAttractionsCount})
          </a>
          <a
            href="#itineraries"
            className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition-colors"
          >
            Suggested Itineraries (1, 2, 3 Days)
          </a>
          <a
            href="#seasonal-guide"
            className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 transition-colors"
          >
            Seasonal & Safety Guide
          </a>
          <a
            href="#my-trip"
            className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 border border-amber-500/40 transition-colors font-semibold"
          >
            Personalized Trip Planner ✨
          </a>
        </div>
      </div>
    </div>
  );
}
