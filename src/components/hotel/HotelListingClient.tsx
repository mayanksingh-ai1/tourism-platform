"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HotelData, DestinationType } from "@/lib/types";
import { formatCurrencyINR } from "@/lib/utils";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Star,
  Check,
  X,
  Wifi,
  Wind,
  Car,
  Utensils,
  ArrowUpDown,
  Building2,
  AlertTriangle,
} from "lucide-react";

interface HotelListingClientProps {
  initialHotels: HotelData[];
}

type SortOption = "PRICE_ASC" | "PRICE_DESC" | "NAME_ASC" | "RECENT";

const ALL_AMENITY_OPTIONS = [
  "Wi-Fi",
  "AC",
  "Parking",
  "Restaurant",
  "Room service",
  "Hot water",
  "Lift",
  "Power backup",
  "Family rooms",
];

export function HotelListingClient({ initialHotels }: HotelListingClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDestination, setSelectedDestination] = useState<DestinationType | "ALL">("ALL");
  const [priceMax, setPriceMax] = useState<number>(25000);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [requireAc, setRequireAc] = useState<boolean>(false);
  const [requireAttachedBathroom, setRequireAttachedBathroom] = useState<boolean>(false);
  const [requireFamilyFriendly, setRequireFamilyFriendly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>("PRICE_ASC");
  const [showFiltersMobile, setShowFiltersMobile] = useState<boolean>(false);

  // Toggle amenity
  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedDestination("ALL");
    setPriceMax(25000);
    setSelectedCategory("ALL");
    setSelectedAmenities([]);
    setRequireAc(false);
    setRequireAttachedBathroom(false);
    setRequireFamilyFriendly(false);
    setSortBy("PRICE_ASC");
  };

  // Active filter count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (selectedDestination !== "ALL") count++;
    if (priceMax < 25000) count++;
    if (selectedCategory !== "ALL") count++;
    count += selectedAmenities.length;
    if (requireAc) count++;
    if (requireAttachedBathroom) count++;
    if (requireFamilyFriendly) count++;
    return count;
  }, [
    searchQuery,
    selectedDestination,
    priceMax,
    selectedCategory,
    selectedAmenities,
    requireAc,
    requireAttachedBathroom,
    requireFamilyFriendly,
  ]);

  // Filter and Sort Pipeline
  const filteredHotels = useMemo(() => {
    return initialHotels.filter((hotel) => {
      // Destination filter
      if (selectedDestination !== "ALL" && hotel.destination !== selectedDestination) {
        return false;
      }

      // Search keyword filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = hotel.name.toLowerCase().includes(q);
        const matchesAddress = hotel.address.toLowerCase().includes(q);
        const matchesLandmark = hotel.landmark.toLowerCase().includes(q);
        const matchesTagline = hotel.tagline.toLowerCase().includes(q);
        if (!matchesName && !matchesAddress && !matchesLandmark && !matchesTagline) {
          return false;
        }
      }

      // Price filter
      if (hotel.startingPrice > priceMax) {
        return false;
      }

      // Room category filter
      if (selectedCategory !== "ALL") {
        const hasCategory = hotel.rooms.some(
          (room) => room.type === selectedCategory || room.type.toLowerCase().includes(selectedCategory.toLowerCase())
        );
        if (!hasCategory) return false;
      }

      // Amenities filter (must have all selected amenities)
      if (selectedAmenities.length > 0) {
        const hasAllAmenities = selectedAmenities.every((amenity) =>
          hotel.amenities.some((a) => a.toLowerCase().includes(amenity.toLowerCase()))
        );
        if (!hasAllAmenities) return false;
      }

      // AC filter (must offer at least one AC room)
      if (requireAc) {
        const hasAcRoom = hotel.rooms.some((r) => r.hasAc !== false);
        if (!hasAcRoom) return false;
      }

      // Attached bathroom filter
      if (requireAttachedBathroom) {
        const hasAttachedBath = hotel.rooms.some((r) => r.hasAttachedBathroom !== false);
        if (!hasAttachedBath) return false;
      }

      // Family friendly filter
      if (requireFamilyFriendly) {
        const isFamilyFriendly =
          hotel.amenities.some((a) => a.toLowerCase().includes("family")) ||
          hotel.rooms.some((r) => r.type === "FAMILY" || (r.maxGuests && r.maxGuests >= 4));
        if (!isFamilyFriendly) return false;
      }

      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case "PRICE_ASC":
          return a.startingPrice - b.startingPrice;
        case "PRICE_DESC":
          return b.startingPrice - a.startingPrice;
        case "NAME_ASC":
          return a.name.localeCompare(b.name);
        case "RECENT":
          return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
        default:
          return 0;
      }
    });
  }, [
    initialHotels,
    selectedDestination,
    searchQuery,
    priceMax,
    selectedCategory,
    selectedAmenities,
    requireAc,
    requireAttachedBathroom,
    requireFamilyFriendly,
    sortBy,
  ]);

  return (
    <div className="space-y-8">
      {/* Top Search & Destination Switch Bar */}
      <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-sandstone-200">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sandstone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by hotel name, ghat, temple or landmark..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-sandstone-300 focus:outline-none focus:ring-2 focus:ring-sacred-amber/40 focus:border-sacred-amber"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search input"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sandstone-400 hover:text-sandstone-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Destination Quick Filter Tabs */}
          <div className="flex w-full md:w-auto gap-1.5 p-1 bg-sandstone-100 rounded-xl">
            {(
              [
                { id: "ALL", label: "All Regions" },
                { id: "VARANASI", label: "Varanasi (Kashi)" },
                { id: "MIRZAPUR", label: "Mirzapur" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedDestination(tab.id)}
                className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${
                  selectedDestination === tab.id
                    ? "bg-white text-sandstone-900 shadow-sm font-semibold"
                    : "text-sandstone-600 hover:text-sandstone-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sort Selector */}
          <div className="flex w-full md:w-auto items-center justify-between md:justify-start gap-2">
            <span className="text-xs text-sandstone-500 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
            </span>
            <select
              value={sortBy}
              aria-label="Sort hotels by"
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-xs md:text-sm px-3 py-2 rounded-lg border border-sandstone-300 bg-white focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
            >
              <option value="PRICE_ASC">Price: Low to High</option>
              <option value="PRICE_DESC">Price: High to Low</option>
              <option value="NAME_ASC">Name: A to Z</option>
              <option value="RECENT">Featured First</option>
            </select>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowFiltersMobile(!showFiltersMobile)}
              className="md:hidden flex items-center gap-1 px-3 py-2 bg-sandstone-100 text-sandstone-800 text-xs rounded-lg font-medium"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters ({activeFiltersCount})
            </button>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFiltersCount > 0 && (
          <div className="mt-4 pt-4 border-t border-sandstone-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-sandstone-500">Active Filters:</span>

            {selectedDestination !== "ALL" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 text-xs rounded-full border border-amber-200">
                Destination: {selectedDestination}
                <button onClick={() => setSelectedDestination("ALL")}>
                  <X className="w-3 h-3 hover:text-amber-950" />
                </button>
              </span>
            )}

            {selectedCategory !== "ALL" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 text-xs rounded-full border border-amber-200">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory("ALL")}>
                  <X className="w-3 h-3 hover:text-amber-950" />
                </button>
              </span>
            )}

            {priceMax < 25000 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 text-xs rounded-full border border-amber-200">
                Max {formatCurrencyINR(priceMax)}
                <button onClick={() => setPriceMax(25000)}>
                  <X className="w-3 h-3 hover:text-amber-950" />
                </button>
              </span>
            )}

            {selectedAmenities.map((a) => (
              <span
                key={a}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-800 text-xs rounded-full border border-blue-200"
              >
                {a}
                <button onClick={() => toggleAmenity(a)}>
                  <X className="w-3 h-3 hover:text-blue-950" />
                </button>
              </span>
            ))}

            {requireAc && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 text-xs rounded-full border border-emerald-200">
                AC Available
                <button onClick={() => setRequireAc(false)}>
                  <X className="w-3 h-3 hover:text-emerald-950" />
                </button>
              </span>
            )}

            {requireAttachedBathroom && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 text-xs rounded-full border border-emerald-200">
                Attached Bathroom
                <button onClick={() => setRequireAttachedBathroom(false)}>
                  <X className="w-3 h-3 hover:text-emerald-950" />
                </button>
              </span>
            )}

            {requireFamilyFriendly && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 text-xs rounded-full border border-emerald-200">
                Family Friendly
                <button onClick={() => setRequireFamilyFriendly(false)}>
                  <X className="w-3 h-3 hover:text-emerald-950" />
                </button>
              </span>
            )}

            <button
              onClick={resetFilters}
              className="text-xs text-red-600 hover:text-red-700 underline font-medium ml-auto"
            >
              Clear All ({activeFiltersCount})
            </button>
          </div>
        )}
      </div>

      {/* Main Content Layout: Sidebar Filters + Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar Filter Column (Visible on Desktop or Mobile Toggle) */}
        <aside
          className={`lg:block ${
            showFiltersMobile ? "block" : "hidden"
          } space-y-6 bg-white p-6 rounded-2xl border border-sandstone-200 shadow-sm h-fit sticky top-24`}
        >
          <div className="flex items-center justify-between border-b border-sandstone-100 pb-3">
            <h3 className="font-serif font-bold text-sandstone-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-sacred-amber" /> Filter Properties
            </h3>
            {activeFiltersCount > 0 && (
              <button
                onClick={resetFilters}
                className="text-xs text-sandstone-500 hover:text-sacred-amber"
              >
                Reset
              </button>
            )}
          </div>

          {/* Price Range Slider */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-sandstone-600 mb-2">
              Max Price / Night: {formatCurrencyINR(priceMax)}
            </label>
            <input
              type="range"
              min="1500"
              max="25000"
              step="500"
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="w-full accent-sacred-amber cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-sandstone-400 mt-1">
              <span>₹1,500</span>
              <span>₹12,500</span>
              <span>₹25,000+</span>
            </div>
          </div>

          {/* Room Categories */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-sandstone-600 mb-2">
              Room Category
            </label>
            <div className="space-y-1.5">
              {[
                { id: "ALL", label: "All Room Categories" },
                { id: "BUDGET", label: "Budget Rooms" },
                { id: "STANDARD", label: "Standard Rooms" },
                { id: "DELUXE", label: "Deluxe Rooms" },
                { id: "PREMIUM", label: "Premium / River View" },
                { id: "FAMILY", label: "Family Suites" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                    selectedCategory === cat.id
                      ? "bg-amber-100 text-sacred-amber font-semibold"
                      : "text-sandstone-700 hover:bg-sandstone-50"
                  }`}
                >
                  <span>{cat.label}</span>
                  {selectedCategory === cat.id && <Check className="w-3.5 h-3.5 text-sacred-amber" />}
                </button>
              ))}
            </div>
          </div>

          {/* Room Features (AC, Attached Bath, Family) */}
          <div className="border-t border-sandstone-100 pt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-sandstone-600 mb-2">
              Room Specifics
            </label>
            <div className="space-y-2 text-xs text-sandstone-700">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireAc}
                  onChange={(e) => setRequireAc(e.target.checked)}
                  className="rounded border-sandstone-300 text-sacred-amber focus:ring-sacred-amber/40"
                />
                <span>Air Conditioning (AC)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireAttachedBathroom}
                  onChange={(e) => setRequireAttachedBathroom(e.target.checked)}
                  className="rounded border-sandstone-300 text-sacred-amber focus:ring-sacred-amber/40"
                />
                <span>Attached Western Bathroom</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requireFamilyFriendly}
                  onChange={(e) => setRequireFamilyFriendly(e.target.checked)}
                  className="rounded border-sandstone-300 text-sacred-amber focus:ring-sacred-amber/40"
                />
                <span>Family Friendly (Multi-bed)</span>
              </label>
            </div>
          </div>

          {/* Hotel Amenities */}
          <div className="border-t border-sandstone-100 pt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-sandstone-600 mb-2">
              Property Amenities
            </label>
            <div className="space-y-1.5">
              {ALL_AMENITY_OPTIONS.map((amenity) => {
                const isSelected = selectedAmenities.includes(amenity);
                return (
                  <label
                    key={amenity}
                    className="flex items-center gap-2 text-xs text-sandstone-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleAmenity(amenity)}
                      className="rounded border-sandstone-300 text-sacred-amber focus:ring-sacred-amber/40"
                    />
                    <span>{amenity}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Cards Grid */}
        <main className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-xs text-sandstone-500">
            <span>
              Showing <strong className="text-sandstone-800">{filteredHotels.length}</strong>{" "}
              {filteredHotels.length === 1 ? "property" : "properties"}
            </span>
            <span>All pricing independent & verified</span>
          </div>

          {/* Empty State */}
          {filteredHotels.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-sandstone-200 space-y-4">
              <Building2 className="w-12 h-12 text-sandstone-300 mx-auto" />
              <h3 className="text-lg font-serif font-bold text-sandstone-800">
                No hotels found matching your filters
              </h3>
              <p className="text-sm text-sandstone-500 max-w-md mx-auto">
                Try widening your price range, removing specific amenity filters, or switching destinations.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 bg-sacred-amber text-white text-xs font-semibold rounded-xl hover:bg-amber-600 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredHotels.map((hotel) => (
                <article
                  key={hotel.id}
                  className="bg-white rounded-2xl overflow-hidden border border-sandstone-200 shadow-sm hover:shadow-md transition-all flex flex-col group"
                >
                  {/* Hotel Image with Badges */}
                  <div className="relative aspect-[16/10] w-full bg-sandstone-100 overflow-hidden">
                    <Image
                      src={hotel.heroImage}
                      alt={hotel.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md text-white text-[11px] font-medium rounded-full">
                        {hotel.destination === "VARANASI" ? "Varanasi" : "Mirzapur"}
                      </span>
                      {hotel.isDemo && (
                        <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded-full uppercase flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" /> Demo
                        </span>
                      )}
                    </div>

                    {/* Review Score Badge */}
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2 py-1 rounded-lg shadow-sm flex items-center gap-1 text-xs font-bold text-sandstone-900">
                      <Star className="w-3.5 h-3.5 fill-sacred-amber text-sacred-amber" />
                      <span>{hotel.reviewScore}</span>
                      <span className="text-[10px] text-sandstone-400 font-normal">
                        ({hotel.reviewCount})
                      </span>
                    </div>

                    {/* Starting Price Overlay */}
                    <div className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-md text-white px-3 py-1.5 rounded-xl border border-white/10 text-right">
                      <div className="text-[10px] text-amber-200">From</div>
                      <div className="font-bold text-sm leading-tight text-white">
                        {formatCurrencyINR(hotel.startingPrice)}
                        <span className="text-[10px] font-normal text-white/80"> / night</span>
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      {/* Hotel Category / Landmark */}
                      <div className="flex items-center gap-1 text-xs text-sandstone-500 mb-1">
                        <MapPin className="w-3.5 h-3.5 text-sacred-amber flex-shrink-0" />
                        <span className="truncate">{hotel.landmark}</span>
                      </div>

                      <h3 className="font-serif font-bold text-sandstone-900 text-lg group-hover:text-sacred-amber transition-colors line-clamp-1">
                        {hotel.name}
                      </h3>

                      <p className="text-xs text-sandstone-600 mt-1 line-clamp-2 leading-relaxed">
                        {hotel.description}
                      </p>

                      {/* Available Room Categories Chips */}
                      <div className="mt-3 flex flex-wrap gap-1">
                        {hotel.rooms.slice(0, 3).map((room) => (
                          <span
                            key={room.id}
                            className="px-2 py-0.5 bg-sandstone-100 text-sandstone-700 text-[10px] font-medium rounded-md"
                          >
                            {room.type} (₹{room.basePrice.toLocaleString("en-IN")})
                          </span>
                        ))}
                        {hotel.rooms.length > 3 && (
                          <span className="px-1.5 py-0.5 text-sandstone-400 text-[10px]">
                            +{hotel.rooms.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Top Amenities Icons */}
                      <div className="mt-3 flex items-center gap-3 text-xs text-sandstone-500 border-t border-sandstone-100 pt-3">
                        {hotel.amenities.includes("Wi-Fi") && (
                          <span className="flex items-center gap-1 text-[11px]" title="Wi-Fi">
                            <Wifi className="w-3 h-3 text-sandstone-400" /> Wi-Fi
                          </span>
                        )}
                        {hotel.amenities.includes("AC") && (
                          <span className="flex items-center gap-1 text-[11px]" title="Air Conditioned">
                            <Wind className="w-3 h-3 text-sandstone-400" /> AC
                          </span>
                        )}
                        {hotel.amenities.includes("Parking") && (
                          <span className="flex items-center gap-1 text-[11px]" title="Car Parking">
                            <Car className="w-3 h-3 text-sandstone-400" /> Parking
                          </span>
                        )}
                        {hotel.amenities.includes("Restaurant") && (
                          <span className="flex items-center gap-1 text-[11px]" title="Vegetarian Dining">
                            <Utensils className="w-3 h-3 text-sandstone-400" /> Dining
                          </span>
                        )}
                      </div>
                    </div>

                    {/* View Details Link */}
                    <Link
                      href={`/hotels/${hotel.slug}`}
                      className="w-full py-2.5 px-4 bg-sandstone-900 hover:bg-sacred-amber text-white text-xs font-semibold rounded-xl text-center transition-colors shadow-sm"
                    >
                      View Details & Rooms
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
