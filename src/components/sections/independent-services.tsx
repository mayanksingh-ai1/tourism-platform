"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sailboat,
  UserCheck,
  Car,
  UtensilsCrossed,
  Sparkles,
  ShieldCheck,
  MessageCircle,
  Plus,
  Check,
  ArrowRight,
} from "lucide-react";
import { STANDALONE_SERVICES } from "@/lib/data/mock-data";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { formatINR } from "@/lib/utils";

export function IndependentServices() {
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "BOAT_RIDE":
        return <Sailboat className="w-5 h-5 text-sky-700" />;
      case "TOUR_GUIDE":
        return <UserCheck className="w-5 h-5 text-amber-700" />;
      case "TRANSPORTATION":
        return <Car className="w-5 h-5 text-emerald-700" />;
      case "FOOD":
        return <UtensilsCrossed className="w-5 h-5 text-orange-700" />;
      default:
        return <Sparkles className="w-5 h-5 text-purple-700" />;
    }
  };

  const selectedServices = STANDALONE_SERVICES.filter((s) =>
    selectedServiceIds.includes(s.id)
  );
  const totalCost = selectedServices.reduce((acc, curr) => acc + curr.price, 0);

  const handleEnquireCustomServices = () => {
    if (selectedServices.length === 0) return;

    let message = `*NAMASTE! OPTIONAL SERVICES ENQUIRY*\n`;
    message += `━━━━━━━━━━━━━━━━━━━━━\n`;
    message += `I would like to book the following independent services:\n\n`;

    selectedServices.forEach((s, idx) => {
      message += `${idx + 1}. *${s.name}* (${s.pricingUnit}) - ${formatINR(s.price)}\n`;
    });

    message += `━━━━━━━━━━━━━━━━━━━━━\n`;
    message += `💰 *Services Total:* ${formatINR(totalCost)}\n`;
    message += `━━━━━━━━━━━━━━━━━━━━━\n`;
    message += `_Please share available time slots and payment verification procedure._`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/919876543210?text=${encoded}`, "_blank");
  };

  return (
    <section id="services" className="py-20 bg-stone-100/60 border-y border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Core Philosophy: 100% Modular — Zero Forced Packages</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-stone-900 font-serif tracking-tight">
            Independent Modular Services
          </h2>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Room booking is our primary service. Food, transportation, boat rides, tour guides and sightseeing are completely optional. <strong>Every service has independent transparent pricing.</strong>
          </p>
        </div>

        {/* Services Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STANDALONE_SERVICES.map((service) => {
            const isSelected = selectedServiceIds.includes(service.id);

            return (
              <div
                key={service.id}
                className={`rounded-2xl border transition-all duration-300 bg-white overflow-hidden shadow-xs flex flex-col justify-between ${
                  isSelected
                    ? "border-emerald-600 ring-2 ring-emerald-500/30 shadow-md"
                    : "border-stone-200 hover:border-amber-400 hover:shadow-md"
                }`}
              >
                {/* Service Card Header & Image */}
                <div>
                  <div className="relative h-44 overflow-hidden bg-stone-100">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <Badge variant="default" className="text-[10px] font-bold">
                        {service.category.replace("_", " ")}
                      </Badge>
                      {service.isPopular && (
                        <Badge variant="heritage" className="text-[10px]">
                          Popular Choice
                        </Badge>
                      )}
                    </div>

                    <div className="absolute bottom-3 right-3 bg-stone-900/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg backdrop-blur-xs">
                      {service.duration}
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-stone-100">
                        {getCategoryIcon(service.category)}
                      </div>
                      <span className="text-xs font-semibold text-stone-500">
                        {service.destination === "BOTH"
                          ? "Varanasi & Mirzapur"
                          : service.destination === "VARANASI"
                          ? "Varanasi (Kashi)"
                          : "Mirzapur District"}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-stone-900 font-serif leading-snug">
                      {service.name}
                    </h3>

                    <p className="text-xs text-stone-600 leading-relaxed">
                      {service.tagline}
                    </p>

                    {/* Highlights List */}
                    <div className="space-y-1 pt-2">
                      {service.highlights.slice(0, 3).map((hl, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-1.5 text-[11px] text-stone-600"
                        >
                          <span className="text-emerald-600 font-bold">✓</span>
                          <span className="line-clamp-1">{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pricing & Add/Remove Action */}
                <div className="p-5 pt-0">
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-lg font-black text-amber-900 font-serif">
                        {formatINR(service.price)}
                      </div>
                      <div className="text-[10px] text-stone-500 leading-tight">
                        {service.pricingUnit}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleService(service.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-stone-100 text-stone-700 hover:bg-amber-100 hover:text-amber-900"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Select Add-on</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Services Sticky / Action Bar */}
        {selectedServices.length > 0 && (
          <div className="mt-10 p-5 rounded-2xl bg-white border border-emerald-500/40 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-3">
            <div>
              <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                {selectedServices.length} Modular Add-on{selectedServices.length > 1 ? "s" : ""} Selected
              </div>
              <div className="text-xl sm:text-2xl font-black text-stone-900 font-serif mt-0.5">
                Total: {formatINR(totalCost)}
              </div>
            </div>

            <Button
              type="button"
              onClick={handleEnquireCustomServices}
              variant="whatsapp"
              size="lg"
              className="w-full sm:w-auto gap-2 font-bold shadow-md"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>Enquire Selected Add-ons via WhatsApp</span>
            </Button>
          </div>
        )}

        {/* View All Dedicated Services Page CTA */}
        <div className="mt-12 text-center">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all hover:scale-102"
          >
            <span>Explore All 22 Modular Services & Custom Tariffs</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </Link>
        </div>
      </div>
    </section>
  );
}
