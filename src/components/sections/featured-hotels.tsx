"use client";

import React, { useState } from "react";
import {
  MapPin,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { HOTELS } from "@/lib/data/mock-data";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { RatingStars } from "../ui/rating-stars";
import { PriceTag } from "../ui/price-tag";
import { formatINR, buildWhatsAppEnquiryUrl } from "@/lib/utils";
import type { DestinationType, HotelData, RoomOption } from "@/lib/types";

export function FeaturedHotels() {
  const [filter, setFilter] = useState<"ALL" | DestinationType>("ALL");

  const filteredHotels =
    filter === "ALL" ? HOTELS : HOTELS.filter((h) => h.destination === filter);

  const handleBookRoomWhatsApp = (hotel: HotelData, room: RoomOption) => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 2);

    const checkIn = today.toISOString().split("T")[0];
    const checkOut = tomorrow.toISOString().split("T")[0];

    const payload = {
      destination: hotel.destination,
      hotelId: hotel.id,
      hotelName: hotel.name,
      roomId: room.id,
      roomName: room.name,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      adults: 2,
      children: 0,
      roomCount: 1,
      guestName: "Guest",
      guestEmail: "guest@example.com",
      guestPhone: "+91 98765 00000",
      whatsappNumber: "+91 98765 00000",
      specialRequests: `Interested in ${room.name} (${room.bedType}, ${room.view})`,
      selectedServices: [],
      calculatedRoomTotal: room.basePrice * 2,
      calculatedServicesTotal: 0,
      calculatedGrandTotal: room.basePrice * 2,
    };

    const url = buildWhatsAppEnquiryUrl(payload);
    window.open(url, "_blank");
  };

  return (
    <section id="hotels" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>Verified Properties & Direct Local Tariffs</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-stone-900 font-serif tracking-tight">
              Handpicked Hotels & Heritage Havelis
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Every room has independent pricing with guaranteed double-booking prevention. Transparent rates directly coordinated with property owners.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 p-1 bg-stone-100 rounded-xl border border-stone-200 shrink-0">
            <button
              onClick={() => setFilter("ALL")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filter === "ALL"
                  ? "bg-amber-700 text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              All Stays ({HOTELS.length})
            </button>
            <button
              onClick={() => setFilter("VARANASI")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filter === "VARANASI"
                  ? "bg-amber-700 text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Varanasi Ghats
            </button>
            <button
              onClick={() => setFilter("MIRZAPUR")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filter === "MIRZAPUR"
                  ? "bg-sky-800 text-white shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Mirzapur Retreats
            </button>
          </div>
        </div>

        {/* Hotels Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredHotels.map((hotel) => (
            <div
              key={hotel.id}
              className="rounded-3xl border border-stone-200/90 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              {/* Hotel Media Banner */}
              <div className="relative h-64 sm:h-72 overflow-hidden bg-stone-100">
                <img
                  src={hotel.heroImage}
                  alt={hotel.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <Badge
                    variant={
                      hotel.destination === "VARANASI" ? "heritage" : "secondary"
                    }
                    className="font-bold tracking-wide"
                  >
                    {hotel.destination === "VARANASI" ? "Varanasi (Kashi)" : "Mirzapur"}
                  </Badge>
                  {hotel.badges.map((b, i) => (
                    <Badge
                      key={i}
                      variant="default"
                      className="bg-white/90 text-stone-900 font-medium backdrop-blur-xs"
                    >
                      {b}
                    </Badge>
                  ))}
                </div>

                <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-stone-200/80">
                  <span className="text-[10px] font-bold text-stone-500 block uppercase">
                    Starts From
                  </span>
                  <PriceTag amount={hotel.startingPrice} size="sm" />
                </div>
              </div>

              {/* Hotel Info Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <RatingStars
                      score={hotel.reviewScore}
                      reviewCount={hotel.reviewCount}
                    />
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Verified Heritage
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-stone-900 font-serif leading-tight">
                      {hotel.name}
                    </h3>
                    <p className="text-xs text-amber-900 font-medium mt-1">
                      {hotel.tagline}
                    </p>
                    <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{hotel.landmark}</span>
                    </p>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                    {hotel.description}
                  </p>

                  {/* Amenities Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {hotel.amenities.slice(0, 4).map((amenity, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-medium text-stone-700 bg-stone-100 px-2 py-0.5 rounded-md"
                      >
                        ✓ {amenity}
                      </span>
                    ))}
                    {hotel.amenities.length > 4 && (
                      <span className="text-[11px] text-stone-400 py-0.5">
                        +{hotel.amenities.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Room Categories Accordion / Selector */}
                <div className="pt-4 border-t border-stone-100 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-700 uppercase tracking-wider">
                    <span>Available Room Categories:</span>
                    <span className="text-[11px] text-stone-400 font-normal">
                      Date inventory protected
                    </span>
                  </div>

                  <div className="space-y-2">
                    {hotel.rooms.map((room) => (
                      <div
                        key={room.id}
                        className="p-3 rounded-xl border border-stone-200/90 bg-stone-50/70 hover:bg-amber-50/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-stone-900 text-xs sm:text-sm">
                            {room.name}
                          </div>
                          <div className="text-[11px] text-stone-500 flex items-center gap-2">
                            <span>{room.bedType}</span>
                            <span>•</span>
                            <span className="text-amber-800 font-medium">
                              {room.view}
                            </span>
                            <span>•</span>
                            <span>{room.sizeSqFt} sq ft</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <div className="text-right">
                            <span className="text-sm font-extrabold text-amber-900">
                              {formatINR(room.basePrice)}
                            </span>
                            <span className="text-[10px] text-stone-400 block">
                              /night + taxes
                            </span>
                          </div>

                          <Button
                            type="button"
                            onClick={() => handleBookRoomWhatsApp(hotel, room)}
                            variant="whatsapp"
                            size="sm"
                            className="text-xs font-semibold gap-1.5 h-8 shadow-xs"
                          >
                            <MessageCircle className="w-3.5 h-3.5 fill-white" />
                            <span>Enquire</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
