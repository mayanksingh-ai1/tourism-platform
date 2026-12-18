"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ModularService, ServiceTypeCategory, DestinationType } from "@/lib/types";
import { formatCurrencyINR } from "@/lib/utils";
import {
  UtensilsCrossed,
  Car,
  UserCheck,
  Sailboat,
  Camera,
  Search,
  SlidersHorizontal,
  Check,
  X,
  ArrowUpDown,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Users,
  MessageCircle,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Luggage,
  type LucideIcon,
} from "lucide-react";

interface ServicesListingClientProps {
  initialServices: ModularService[];
}

type SortOption = "POPULAR" | "PRICE_ASC" | "PRICE_DESC" | "RATING" | "NAME_ASC";

const CATEGORY_TABS: {
  id: "ALL" | ServiceTypeCategory;
  label: string;
  icon: LucideIcon;
  color: string;
}[] = [
  { id: "ALL", label: "All Services", icon: Sparkles, color: "text-stone-700 bg-stone-100" },
  { id: "FOOD", label: "Food & Dining", icon: UtensilsCrossed, color: "text-orange-700 bg-orange-50" },
  { id: "TRANSPORTATION", label: "Transportation", icon: Car, color: "text-emerald-700 bg-emerald-50" },
  { id: "TOUR_GUIDE", label: "Tour Guides", icon: UserCheck, color: "text-amber-700 bg-amber-50" },
  { id: "BOAT_RIDE", label: "Boat Rides", icon: Sailboat, color: "text-sky-700 bg-sky-50" },
  { id: "SIGHTSEEING", label: "Sightseeing Tours", icon: Camera, color: "text-purple-700 bg-purple-50" },
];

export function ServicesListingClient({ initialServices }: ServicesListingClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | ServiceTypeCategory>("ALL");
  const [selectedDestination, setSelectedDestination] = useState<"ALL" | DestinationType>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceMax, setPriceMax] = useState<number>(10000);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>("POPULAR");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);

  // Toggle service selection for multi-service custom enquiry
  const toggleSelectService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetFilters = () => {
    setSelectedCategory("ALL");
    setSelectedDestination("ALL");
    setSearchQuery("");
    setPriceMax(10000);
    setVerifiedOnly(false);
    setSortBy("POPULAR");
  };

  // Filter and sort services
  const filteredServices = useMemo(() => {
    return initialServices
      .filter((service) => {
        // Category filter
        if (selectedCategory !== "ALL" && service.category !== selectedCategory) {
          return false;
        }

        // Destination filter
        if (selectedDestination !== "ALL") {
          if (service.destination !== selectedDestination && service.destination !== "BOTH") {
            return false;
          }
        }

        // Verified only
        if (verifiedOnly && service.verificationStatus !== "VERIFIED") {
          return false;
        }

        // Price filter
        if (service.price > priceMax) {
          return false;
        }

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = service.name.toLowerCase().includes(q);
          const matchTagline = service.tagline.toLowerCase().includes(q);
          const matchDesc = service.description.toLowerCase().includes(q);
          const matchHighlights = service.highlights?.some((h) => h.toLowerCase().includes(q));
          const matchDiet = service.dietaryType?.toLowerCase().includes(q);
          const matchVehicle = service.vehicleType?.toLowerCase().includes(q);
          if (!matchName && !matchTagline && !matchDesc && !matchHighlights && !matchDiet && !matchVehicle) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "PRICE_ASC") return a.price - b.price;
        if (sortBy === "PRICE_DESC") return b.price - a.price;
        if (sortBy === "RATING") return (b.rating || 0) - (a.rating || 0);
        if (sortBy === "NAME_ASC") return a.name.localeCompare(b.name);
        // Default: Popular first
        return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
      });
  }, [initialServices, selectedCategory, selectedDestination, priceMax, verifiedOnly, searchQuery, sortBy]);

  // Selected services for quick basket
  const basketServices = useMemo(() => {
    return initialServices.filter((s) => selectedServiceIds.includes(s.id));
  }, [initialServices, selectedServiceIds]);

  const basketSubtotal = useMemo(() => {
    return basketServices.reduce((sum, s) => sum + s.price, 0);
  }, [basketServices]);

  // Direct WhatsApp Enquiry for multi-selected services
  const handleEnquireBasket = () => {
    if (basketServices.length === 0) return;

    let msg = `*NAMASTE! OPTIONAL SERVICES ENQUIRY (KashiVindhya)*\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `I would like to enquire about the following independent services:\n\n`;

    basketServices.forEach((s, idx) => {
      msg += `${idx + 1}. *${s.name}*\n`;
      msg += `   • Category: ${s.category.replace("_", " ")}\n`;
      msg += `   • Price: ₹${s.price.toLocaleString("en-IN")} (${s.pricingUnit})\n`;
      msg += `   • Duration / Timing: ${s.duration || s.servingTime || "Standard"}\n\n`;
    });

    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `💰 *Services Subtotal:* ₹${basketSubtotal.toLocaleString("en-IN")}\n`;
    msg += `📌 *Note:* No compulsory hotel room or package attached. Standalone service enquiry.\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `_Please share date availability, pickup coordinates, and payment verification._`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/918957798493?text=${encoded}`, "_blank");
  };

  const getCategoryBadge = (category: ServiceTypeCategory) => {
    switch (category) {
      case "FOOD":
        return { label: "Food & Dining", color: "bg-orange-100 text-orange-800 border-orange-200", icon: UtensilsCrossed };
      case "TRANSPORTATION":
        return { label: "Cab / Transfer", color: "bg-emerald-100 text-emerald-800 border-emerald-200", icon: Car };
      case "TOUR_GUIDE":
        return { label: "Tour Guide", color: "bg-amber-100 text-amber-800 border-amber-200", icon: UserCheck };
      case "BOAT_RIDE":
        return { label: "Ganga Boat Ride", color: "bg-sky-100 text-sky-800 border-sky-200", icon: Sailboat };
      case "SIGHTSEEING":
        return { label: "Sightseeing Tour", color: "bg-purple-100 text-purple-800 border-purple-200", icon: Camera };
    }
  };

  return (
    <div className="space-y-8">
      {/* Category Navigation Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = selectedCategory === tab.id;
          const count =
            tab.id === "ALL"
              ? initialServices.length
              : initialServices.filter((s) => s.category === tab.id).length;

          return (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 border ${
                isActive
                  ? "bg-stone-900 text-white border-stone-900 shadow-md scale-102"
                  : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50 hover:border-stone-300"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-amber-400" : ""}`} />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                  isActive ? "bg-stone-800 text-amber-300" : "bg-stone-100 text-stone-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Keyword Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search services (e.g., Sattvic Thali, Airport Pickup, Bajra Cruise, Sarnath Guide)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 transition-all placeholder:text-stone-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Destination Filter */}
          <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl shrink-0">
            {(["ALL", "VARANASI", "MIRZAPUR"] as const).map((dest) => (
              <button
                key={dest}
                onClick={() => setSelectedDestination(dest)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedDestination === dest
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {dest === "ALL" ? "All Locations" : dest === "VARANASI" ? "Varanasi" : "Mirzapur"}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-stone-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs font-medium text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 cursor-pointer"
            >
              <option value="POPULAR">Most Popular</option>
              <option value="PRICE_ASC">Price: Low to High</option>
              <option value="PRICE_DESC">Price: High to Low</option>
              <option value="RATING">Top Rated</option>
              <option value="NAME_ASC">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Second Row: Verified Toggle & Max Price Slider */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-stone-100 text-xs text-stone-600">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-stone-900">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded border-stone-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
              />
              <span className="flex items-center gap-1 text-emerald-800 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified Services Only
              </span>
            </label>

            <span className="text-stone-300">|</span>

            <div className="flex items-center gap-2">
              <span>Max Price:</span>
              <input
                type="range"
                min="300"
                max="10000"
                step="100"
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="w-28 accent-amber-600 cursor-pointer"
              />
              <span className="font-bold text-stone-800 font-mono">₹{priceMax.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-stone-900">{filteredServices.length}</strong> of{" "}
              {initialServices.length} independent services
            </span>

            {(selectedCategory !== "ALL" ||
              selectedDestination !== "ALL" ||
              searchQuery ||
              priceMax < 10000 ||
              verifiedOnly) && (
              <button
                onClick={resetFilters}
                className="text-amber-700 hover:text-amber-800 font-semibold hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Service Cards Grid */}
      {filteredServices.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center max-w-md mx-auto space-y-4">
          <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-700">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-stone-900 text-base">No services match your filters</h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            Try adjusting your price range, clearing the search query, or selecting &quot;All Services&quot;.
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-semibold hover:bg-stone-800 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const badge = getCategoryBadge(service.category);
            const BadgeIcon = badge.icon;
            const isSelected = selectedServiceIds.includes(service.id);

            return (
              <div
                key={service.id}
                className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col overflow-hidden hover:shadow-lg ${
                  isSelected
                    ? "border-amber-600 ring-2 ring-amber-600/20"
                    : "border-stone-200 hover:border-amber-600/30"
                }`}
              >
                {/* Image Cover */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-stone-100 group">
                  <Image
                    src={service.image}
                    alt={service.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-black/20" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border backdrop-blur-md shadow-xs ${badge.color}`}
                    >
                      <BadgeIcon className="w-3 h-3" />
                      {badge.label}
                    </span>

                    {service.verificationStatus === "VERIFIED" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white shadow-xs">
                        <ShieldCheck className="w-3 h-3" />
                        VERIFIED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-stone-950 shadow-xs">
                        <AlertTriangle className="w-3 h-3" />
                        DEMO / PILOT
                      </span>
                    )}
                  </div>

                  {/* Bottom Image Overlay: Destination & Duration */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-[11px] font-medium">
                    <span className="bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-md">
                      📍 {service.destination === "BOTH" ? "Varanasi & Mirzapur" : service.destination === "VARANASI" ? "Varanasi" : "Mirzapur"}
                    </span>
                    {(service.duration || service.servingTime) && (
                      <span className="bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-md flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400" />
                        {service.duration || service.servingTime}
                      </span>
                    )}
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <Link
                      href={`/services/${service.slug}`}
                      className="group/title block font-serif font-bold text-stone-900 text-lg leading-snug hover:text-amber-700 transition-colors"
                    >
                      {service.name}
                    </Link>
                    <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                      {service.tagline}
                    </p>

                    {/* Specific module details */}
                    <div className="pt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {service.dietaryType && (
                        <span className="px-2 py-0.5 bg-orange-50 text-orange-800 rounded-md font-medium border border-orange-200">
                          🌱 {service.dietaryType}
                        </span>
                      )}
                      {service.vehicleType && (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-md font-medium border border-emerald-200">
                          🚗 {service.vehicleType}
                        </span>
                      )}
                      {service.luggageCapacity && (
                        <span className="px-2 py-0.5 bg-stone-100 text-stone-700 rounded-md font-medium flex items-center gap-1">
                          <Luggage className="w-3 h-3 text-stone-500" />
                          {service.luggageCapacity}
                        </span>
                      )}
                      {service.capacityMax && (
                        <span className="px-2 py-0.5 bg-stone-100 text-stone-700 rounded-md font-medium flex items-center gap-1">
                          <Users className="w-3 h-3 text-stone-500" />
                          Up to {service.capacityMax} guests
                        </span>
                      )}
                    </div>

                    {/* Top Highlights */}
                    {service.highlights && service.highlights.length > 0 && (
                      <ul className="pt-2 space-y-1">
                        {service.highlights.slice(0, 2).map((hl, idx) => (
                          <li
                            key={idx}
                            className="text-[11px] text-stone-600 flex items-start gap-1.5"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1 shrink-0" />
                            <span className="line-clamp-1">{hl}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Pricing and Action Footer */}
                  <div className="pt-4 border-t border-stone-100 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-xl font-black text-stone-900 font-mono">
                            {formatCurrencyINR(service.price)}
                          </span>
                          <span className="text-xs text-stone-500 font-medium">
                            / {service.pricingUnit}
                          </span>
                        </div>
                        <div className="text-[10px] text-stone-400">
                          {service.isEstimate ? "Estimated route rate" : "Direct tariff • No markups"}
                        </div>
                      </div>

                      {/* Select / Add button */}
                      <button
                        onClick={() => toggleSelectService(service.id)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-amber-600 text-white shadow-xs"
                            : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added
                          </>
                        ) : (
                          <>+ Add to Trip</>
                        )}
                      </button>
                    </div>

                    {/* Detail Link & Direct WhatsApp CTA */}
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/services/${service.slug}`}
                        className="w-full text-center py-2 px-3 rounded-xl border border-stone-200 hover:border-amber-600 text-stone-800 hover:text-amber-700 text-xs font-bold transition-colors flex items-center justify-center gap-1"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>

                      <a
                        href={`https://wa.me/918957798493?text=${encodeURIComponent(
                          `Namaste! I would like to book or enquire about "${service.name}" (${formatCurrencyINR(
                            service.price
                          )} / ${service.pricingUnit}) for Varanasi/Mirzapur.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full text-center py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-white" />
                        <span>Enquire</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Trip Customizer Bar when services are selected */}
      {selectedServiceIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-4 animate-in fade-in slide-in-from-bottom-6">
          <div className="bg-stone-900 text-white rounded-2xl p-4 shadow-2xl border border-stone-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shrink-0 shadow-xs">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-amber-400">
                  {selectedServiceIds.length} Independent {selectedServiceIds.length === 1 ? "Service" : "Services"} Selected
                </div>
                <div className="text-sm font-black font-mono">
                  Subtotal: ₹{basketSubtotal.toLocaleString("en-IN")}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedServiceIds([])}
                className="text-xs text-stone-400 hover:text-white px-2 py-1 rounded transition-colors"
              >
                Clear
              </button>

              <button
                onClick={handleEnquireBasket}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 shadow-md hover:scale-102"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Enquire Selected on WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
