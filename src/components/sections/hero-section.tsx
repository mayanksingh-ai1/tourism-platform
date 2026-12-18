"use client";

import React, { useState } from "react";
import {
  Calendar,
  Users,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { Button } from "../ui/button";
import { formatINR, buildWhatsAppEnquiryUrl } from "@/lib/utils";
import type { DestinationType } from "@/lib/types";

export function HeroSection() {
  const [destination, setDestination] = useState<DestinationType>("VARANASI");
  const [checkInDate, setCheckInDate] = useState("2026-11-05");
  const [checkOutDate, setCheckOutDate] = useState("2026-11-08");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomCount, setRoomCount] = useState(1);

  // Modular add-ons toggle in search widget
  const [addBoatRide, setAddBoatRide] = useState(true);
  const [addGuide, setAddGuide] = useState(false);
  const [addCab, setAddCab] = useState(false);

  // Estimated base room price calculation
  const estBasePrice = destination === "VARANASI" ? 4500 : 3800;
  const nights = Math.max(
    1,
    Math.ceil(
      (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const roomTotal = estBasePrice * nights * roomCount;
  const boatCost = addBoatRide ? 650 * adults : 0;
  const guideCost = addGuide ? 1500 : 0;
  const cabCost = addCab ? 3800 : 0;
  const servicesTotal = boatCost + guideCost + cabCost;
  const grandTotal = roomTotal + servicesTotal;

  const handleQuickWhatsAppEnquiry = () => {
    const selectedServices = [];
    if (addBoatRide) {
      selectedServices.push({
        serviceId: "svc-dawn-boat-ride",
        serviceName: "Dawn Ganga Sunrise Rowing Boat",
        unitPrice: 650,
        quantity: adults,
      });
    }
    if (addGuide) {
      selectedServices.push({
        serviceId: "svc-guide",
        serviceName: "Certified Heritage Scholar Guide",
        unitPrice: 1500,
        quantity: 1,
      });
    }
    if (addCab) {
      selectedServices.push({
        serviceId: "svc-cab",
        serviceName: "Varanasi-Mirzapur AC Private Cab",
        unitPrice: 3800,
        quantity: 1,
      });
    }

    const payload = {
      destination,
      hotelId: destination === "VARANASI" ? "varanasi-top-stay" : "mirzapur-top-stay",
      hotelName:
        destination === "VARANASI"
          ? "Ganga Kashi Heritage Haveli (or equivalent)"
          : "Chunar Sandstone Fort Resort (or equivalent)",
      roomId: "deluxe-heritage",
      roomName: "Deluxe Heritage Room",
      checkInDate,
      checkOutDate,
      adults,
      children,
      roomCount,
      guestName: "Pilgrim / Traveler",
      guestEmail: "guest@example.com",
      guestPhone: "+91 98765 00000",
      whatsappNumber: "+91 98765 00000",
      specialRequests: "Quick enquiry from homepage hero search widget",
      selectedServices,
      calculatedRoomTotal: roomTotal,
      calculatedServicesTotal: servicesTotal,
      calculatedGrandTotal: grandTotal,
    };

    const url = buildWhatsAppEnquiryUrl(payload);
    window.open(url, "_blank");
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-amber-50/60 via-stone-50 to-white pt-8 pb-16 lg:pt-14 lg:pb-24">
      {/* Background Decorative Temple Mandalas & Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[650px] pointer-events-none opacity-40">
        <div className="absolute -top-32 left-1/4 w-96 h-96 bg-amber-300/30 rounded-full blur-3xl" />
        <div className="absolute top-20 right-1/4 w-[420px] h-[420px] bg-orange-200/40 rounded-full blur-3xl" />
        <div className="absolute top-48 left-10 w-72 h-72 bg-sky-200/30 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Badge & Hero Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-300/60 text-amber-900 text-xs sm:text-sm font-semibold shadow-2xs">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Varanasi Ghats & Mirzapur Waterfalls Tourism</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-stone-900 tracking-tight font-serif leading-[1.15]">
            Eternal Ghats of <span className="text-amber-700">Kashi</span>,
            Mystic Waterfalls of <span className="text-sky-800">Mirzapur</span>
          </h1>

          <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl mx-auto">
            Book verified riverside havelis, luxury forts, and pilgrim stays. Add sunrise boat rides, certified Sanskrit guides, and waterfall cabs—<strong>each with independent pricing and zero forced bundles</strong>.
          </p>
        </div>

        {/* High-Converting Multi-Tab Search & Live Estimator Widget */}
        <div className="mt-10 max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border border-stone-200/90 p-5 sm:p-8 relative backdrop-blur-sm">
          {/* Destination Tab Pill Selector */}
          <div className="flex items-center justify-center p-1 bg-stone-100 rounded-2xl max-w-md mx-auto mb-6">
            <button
              type="button"
              onClick={() => setDestination("VARANASI")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                destination === "VARANASI"
                  ? "bg-amber-700 text-white shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Varanasi (Kashi Ghats)</span>
            </button>
            <button
              type="button"
              onClick={() => setDestination("MIRZAPUR")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                destination === "MIRZAPUR"
                  ? "bg-sky-800 text-white shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Mirzapur & Waterfalls</span>
            </button>
          </div>

          {/* Primary Form Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Destination Description */}
            <div className="space-y-1.5 p-3 rounded-xl bg-stone-50 border border-stone-200/60">
              <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-600" />
                Destination Hub
              </label>
              <div className="font-bold text-stone-900 text-sm">
                {destination === "VARANASI"
                  ? "Varanasi Riverfront & Vishwanath"
                  : "Mirzapur, Chunar & Vindhyachal"}
              </div>
              <p className="text-[11px] text-stone-500 truncate">
                {destination === "VARANASI"
                  ? "84 Ghats, Corridor, Aarti"
                  : "Shaktipeeth, Forts, Falls"}
              </p>
            </div>

            {/* Check-In Date */}
            <div className="space-y-1.5 p-3 rounded-xl bg-stone-50 border border-stone-200/60">
              <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                Check-In Date
              </label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full bg-transparent font-semibold text-stone-900 text-sm focus:outline-none cursor-pointer"
              />
              <p className="text-[11px] text-stone-500">From 12:00 PM</p>
            </div>

            {/* Check-Out Date */}
            <div className="space-y-1.5 p-3 rounded-xl bg-stone-50 border border-stone-200/60">
              <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                Check-Out Date
              </label>
              <input
                type="date"
                value={checkOutDate}
                min={checkInDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="w-full bg-transparent font-semibold text-stone-900 text-sm focus:outline-none cursor-pointer"
              />
              <p className="text-[11px] text-stone-500">{nights} Night(s) Stay</p>
            </div>

            {/* Guests & Room Counter */}
            <div className="space-y-1.5 p-3 rounded-xl bg-stone-50 border border-stone-200/60">
              <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-600" />
                Guests & Rooms
              </label>
              <div className="flex items-center justify-between text-sm font-semibold text-stone-900">
                <div className="flex items-center gap-2">
                  <select
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="bg-transparent font-bold text-stone-900 text-xs border border-stone-300 rounded px-1.5 py-1"
                  >
                    {[1, 2, 3, 4, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} Adult{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                  <select
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="bg-transparent font-bold text-stone-900 text-xs border border-stone-300 rounded px-1.5 py-1"
                  >
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} Child{n !== 1 ? "ren" : ""}
                      </option>
                    ))}
                  </select>
                  <select
                    value={roomCount}
                    onChange={(e) => setRoomCount(Number(e.target.value))}
                    className="bg-transparent font-bold text-stone-900 text-xs border border-stone-300 rounded px-1.5 py-1"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} Room{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-stone-500">Max occupancy checked</p>
            </div>
          </div>

          {/* Modular Independent Optional Add-Ons Selector */}
          <div className="mt-5 pt-5 border-t border-stone-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Optional Services (Independent Pricing — Add Only What You Need)
              </span>
              <span className="text-[11px] text-amber-800 font-semibold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                No compulsory packages
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Add-on 1: Boat Ride */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-amber-50/40 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={addBoatRide}
                  onChange={(e) => setAddBoatRide(e.target.checked)}
                  className="mt-1 w-4 h-4 text-amber-600 rounded border-stone-300 focus:ring-amber-500"
                />
                <div className="text-xs">
                  <div className="font-semibold text-stone-900">
                    Ganga Boat Ride
                  </div>
                  <div className="text-stone-500 text-[11px]">
                    {formatINR(650)}/person
                  </div>
                </div>
              </label>

              {/* Add-on 2: Heritage Guide */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-amber-50/40 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={addGuide}
                  onChange={(e) => setAddGuide(e.target.checked)}
                  className="mt-1 w-4 h-4 text-amber-600 rounded border-stone-300 focus:ring-amber-500"
                />
                <div className="text-xs">
                  <div className="font-semibold text-stone-900">
                    Certified Heritage Scholar
                  </div>
                  <div className="text-stone-500 text-[11px]">
                    {formatINR(1500)} (Half Day)
                  </div>
                </div>
              </label>

              {/* Add-on 3: Private AC Cab */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-amber-50/40 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={addCab}
                  onChange={(e) => setAddCab(e.target.checked)}
                  className="mt-1 w-4 h-4 text-amber-600 rounded border-stone-300 focus:ring-amber-500"
                />
                <div className="text-xs">
                  <div className="font-semibold text-stone-900">
                    Mirzapur Falls AC Cab
                  </div>
                  <div className="text-stone-500 text-[11px]">
                    {formatINR(3800)} (Full Day Private)
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Transparent Cost Summary & WhatsApp Action */}
          <div className="mt-6 pt-5 border-t border-stone-200 flex flex-col md:flex-row items-center justify-between gap-4 bg-gradient-to-r from-amber-50/80 to-stone-50 p-4 rounded-2xl border border-amber-200/60">
            <div>
              <div className="text-xs text-stone-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Transparent Estimate: {nights} Night(s) Stay ({formatINR(roomTotal)})
                {servicesTotal > 0 && ` + Add-ons (${formatINR(servicesTotal)})`}
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl sm:text-3xl font-black text-amber-900 font-serif">
                  {formatINR(grandTotal)}
                </span>
                <span className="text-xs text-stone-500 font-medium">
                  (Official Direct Tariff)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <Button
                type="button"
                onClick={handleQuickWhatsAppEnquiry}
                variant="whatsapp"
                size="lg"
                className="w-full md:w-auto gap-2.5 font-bold shadow-md hover:shadow-lg"
              >
                <MessageCircle className="w-5 h-5 fill-white" />
                <span>Enquire via WhatsApp</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Value Trust Bullets */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-stone-600 font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            No Compulsory Packages
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            100% WhatsApp Enquiry Saved in DB
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            Manual Payment Verification
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            Double-Booking Prevention
          </span>
        </div>
      </div>
    </div>
  );
}
