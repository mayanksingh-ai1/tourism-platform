"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ModularService } from "@/lib/types";
import { formatCurrencyINR } from "@/lib/utils";
import {
  ShieldCheck,
  AlertTriangle,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Phone,
  Calendar,
  Sparkles,
  Info,
  MapPin,
  UtensilsCrossed,
  Car,
  UserCheck,
  Sailboat,
  Camera,
  ArrowRight,
  ChevronRight,
  Share2,
} from "lucide-react";

interface ServiceDetailClientProps {
  service: ModularService;
  relatedServices: ModularService[];
}

export function ServiceDetailClient({ service, relatedServices }: ServiceDetailClientProps) {
  const minQty = service.capacityMin || 1;
  const maxQty = service.capacityMax || 20;

  const [quantity, setQuantity] = useState<number>(minQty);
  const [preferredDate, setPreferredDate] = useState<string>("2026-11-15");
  const [minDate] = useState<string>("2026-11-01");
  const [specialNote, setSpecialNote] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState(false);

  const subtotal = service.price * quantity;

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  // Format WhatsApp Click-to-Chat enquiry
  const generateWhatsAppMessage = () => {
    let msg = `*NAMASTE! SERVICE ENQUIRY (KashiVindhya)*\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `📌 *Service:* ${service.name}\n`;
    msg += `🏷️ *Category:* ${service.category.replace("_", " ")}\n`;
    msg += `📍 *Destination:* ${service.destination === "BOTH" ? "Varanasi & Mirzapur" : service.destination}\n`;
    msg += `📅 *Preferred Date:* ${preferredDate || "Flexible"}\n`;
    msg += `👥 *Quantity / Guests:* ${quantity} (${service.pricingUnit})\n`;
    msg += `💰 *Estimated Total:* ₹${subtotal.toLocaleString("en-IN")}\n`;
    if (service.departurePoint) {
      msg += `📍 *Departure / Boarding:* ${service.departurePoint}\n`;
    }
    if (service.servingTime) {
      msg += `🕒 *Serving Window:* ${service.servingTime}\n`;
    }
    if (specialNote.trim()) {
      msg += `📝 *Customer Note:* ${specialNote.trim()}\n`;
    }
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `✅ *Zero Compulsory Packages:* Standalone enquiry without mandatory hotel tie-in.\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `_Please confirm timing availability and provide booking confirmation._`;

    return encodeURIComponent(msg);
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "FOOD":
        return { label: "Food & Dining", icon: UtensilsCrossed, color: "bg-orange-100 text-orange-800 border-orange-200" };
      case "TRANSPORTATION":
        return { label: "Cab / Transfer", icon: Car, color: "bg-emerald-100 text-emerald-800 border-emerald-200" };
      case "TOUR_GUIDE":
        return { label: "Tour Guide", icon: UserCheck, color: "bg-amber-100 text-amber-800 border-amber-200" };
      case "BOAT_RIDE":
        return { label: "Boat Ride / Cruise", icon: Sailboat, color: "bg-sky-100 text-sky-800 border-sky-200" };
      default:
        return { label: "Sightseeing Tour", icon: Camera, color: "bg-purple-100 text-purple-800 border-purple-200" };
    }
  };

  const categoryBadge = getCategoryBadge(service.category);
  const CategoryIcon = categoryBadge.icon;

  return (
    <div className="space-y-10">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="text-xs text-stone-500 flex items-center gap-2">
        <Link href="/" className="hover:text-amber-700 transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3 h-3 text-stone-400" />
        <Link href="/services" className="hover:text-amber-700 transition-colors">
          Services
        </Link>
        <ChevronRight className="w-3 h-3 text-stone-400" />
        <span className="text-stone-900 font-semibold truncate max-w-xs">{service.name}</span>
      </nav>

      {/* Header & Title Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${categoryBadge.color}`}
            >
              <CategoryIcon className="w-3.5 h-3.5" />
              {categoryBadge.label}
            </span>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200">
              <MapPin className="w-3.5 h-3.5 text-stone-500" />
              {service.destination === "BOTH"
                ? "Varanasi & Mirzapur"
                : service.destination === "VARANASI"
                ? "Varanasi (Kashi)"
                : "Mirzapur"}
            </span>

            {service.verificationStatus === "VERIFIED" ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5" />
                VERIFIED LOCAL PARTNER
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-stone-950 shadow-xs">
                <AlertTriangle className="w-3.5 h-3.5" />
                DEMO / PILOT SERVICE
              </span>
            )}
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-white border border-stone-200 px-3 py-1.5 rounded-xl transition-colors shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedLink ? "Link Copied!" : "Share Service"}</span>
          </button>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black text-stone-900 tracking-tight leading-snug">
          {service.name}
        </h1>

        <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-4xl">
          {service.tagline}
        </p>

        {service.providerName && (
          <div className="text-xs text-stone-500 flex items-center gap-2">
            <span>Operated by:</span>
            <span className="font-semibold text-stone-800">{service.providerName}</span>
            {service.rating && (
              <span className="flex items-center gap-1 text-amber-600 font-bold ml-2">
                ★ {service.rating.toFixed(1)}{" "}
                <span className="text-stone-400 font-normal">
                  ({service.reviewCount || 10} reviews)
                </span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Hero Media Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 rounded-3xl overflow-hidden shadow-lg border border-stone-200 bg-stone-100">
        <div className="lg:col-span-2 relative aspect-16/10 lg:aspect-auto min-h-[300px] lg:min-h-[440px]">
          <Image
            src={service.image}
            alt={service.name}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 66vw"
          />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 p-4 lg:p-0">
          {(service.images && service.images.length > 1
            ? service.images.slice(1, 3)
            : [service.image, service.image]
          ).map((img, idx) => (
            <div key={idx} className="relative aspect-16/10 min-h-[160px] rounded-2xl overflow-hidden">
              <Image
                src={img}
                alt={`${service.name} preview ${idx + 2}`}
                fill
                className="object-cover hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 1024px) 50vw, 33vw"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Main Content & Sticky Booking Card Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Left Column: Full Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Key Attributes Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {service.duration && (
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                  Duration
                </span>
                <div className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{service.duration}</span>
                </div>
              </div>
            )}

            {service.capacityMax && (
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                  Max Capacity
                </span>
                <div className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{service.capacityMax} Guests</span>
                </div>
              </div>
            )}

            {service.vehicleType && (
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                  Vehicle Type
                </span>
                <div className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="truncate">{service.vehicleType}</span>
                </div>
              </div>
            )}

            {service.dietaryType && (
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                  Dietary Category
                </span>
                <div className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <UtensilsCrossed className="w-4 h-4 text-orange-600 shrink-0" />
                  <span className="truncate">{service.dietaryType}</span>
                </div>
              </div>
            )}

            {service.departurePoint && (
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1 col-span-2">
                <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                  Boarding / Departure
                </span>
                <div className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{service.departurePoint}</span>
                </div>
              </div>
            )}
          </div>

          {/* Detailed Overview */}
          <section className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-serif font-black text-stone-900">About this Service</h2>
            <div className="text-sm text-stone-600 leading-relaxed space-y-3">
              <p>{service.description}</p>
            </div>

            {/* Highlights */}
            {service.highlights && service.highlights.length > 0 && (
              <div className="pt-4 border-t border-stone-100 space-y-3">
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  Key Highlights
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {service.highlights.map((hl, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-stone-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Inclusions and Exclusions */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Inclusions */}
            <div className="bg-white border border-emerald-100 rounded-3xl p-6 space-y-4 shadow-xs">
              <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                What&apos;s Included
              </h3>
              <ul className="space-y-2 text-xs text-stone-700">
                {service.inclusions && service.inclusions.length > 0 ? (
                  service.inclusions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-stone-400">All standard service inclusions apply.</li>
                )}
              </ul>
            </div>

            {/* Exclusions */}
            <div className="bg-white border border-rose-100 rounded-3xl p-6 space-y-4 shadow-xs">
              <h3 className="text-sm font-bold text-rose-950 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-600" />
                What&apos;s Excluded
              </h3>
              <ul className="space-y-2 text-xs text-stone-700">
                {service.exclusions && service.exclusions.length > 0 ? (
                  service.exclusions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-stone-400">Personal tips, extra stopovers, and personal expenses.</li>
                )}
              </ul>
            </div>
          </section>

          {/* Important Instructions & Guidelines */}
          {service.instructions && service.instructions.length > 0 && (
            <section className="bg-stone-50 border border-stone-200 rounded-3xl p-6 space-y-3">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-600" />
                Important Instructions & Guidelines
              </h3>
              <ul className="space-y-2 text-xs text-stone-700">
                {service.instructions.map((inst, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-amber-700 font-bold shrink-0">{idx + 1}.</span>
                    <span>{inst}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Safety Notice & Monsoon Advisories */}
          {service.safetyNotice && (
            <div className="bg-amber-50/80 border border-amber-200 rounded-3xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-amber-950 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Safety & Regulatory Notice
              </div>
              <p className="text-xs text-amber-900 leading-relaxed">{service.safetyNotice}</p>
            </div>
          )}

          {/* Cancellation Policy */}
          <div className="bg-white border border-stone-200 rounded-3xl p-6 space-y-2">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
              Cancellation & Rescheduling Policy
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {service.cancellationPolicy ||
                "Free cancellation or date rescheduling up to 24 hours before the scheduled service time. For boat rides and river tours, in case of high river current or official district administration restrictions, 100% full refund or complimentary rescheduling is guaranteed."}
            </p>
          </div>
        </div>

        {/* Right Column: Sticky Booking & Enquiry Card */}
        <div className="lg:sticky lg:top-24 space-y-6">
          <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xl space-y-6">
            {/* Tariff Header */}
            <div className="border-b border-stone-100 pb-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                Independent Tariff
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-stone-900 font-mono">
                  {formatCurrencyINR(service.price)}
                </span>
                <span className="text-xs text-stone-500 font-medium">/ {service.pricingUnit}</span>
              </div>
              <p className="text-[11px] text-stone-500">
                {service.isEstimate
                  ? "Estimated fare for standard itinerary route • Final bill verified before payment"
                  : "Fixed tariff • Direct price with zero agency markups"}
              </p>
            </div>

            {/* Quantity / Guest Selector */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-800">
                  <span>Quantity / {service.pricingType === "PER_VEHICLE" ? "Vehicles" : "Persons"}</span>
                  <span className="text-stone-400 font-normal">
                    (Min {minQty} • Max {maxQty})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.max(minQty, prev - 1))}
                    disabled={quantity <= minQty}
                    className="w-10 h-10 rounded-xl border border-stone-200 flex items-center justify-center font-bold text-stone-800 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-black text-stone-900 font-mono text-base">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => Math.min(maxQty, prev + 1))}
                    disabled={quantity >= maxQty}
                    className="w-10 h-10 rounded-xl border border-stone-200 flex items-center justify-center font-bold text-stone-800 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Service Date Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-stone-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-stone-500" />
                  <span>Preferred Service Date</span>
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  min={minDate || undefined}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:outline-hidden focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600"
                />
              </div>

              {/* Optional Note */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-stone-800">
                  Custom Request / Flight / Train No. (Optional)
                </label>
                <textarea
                  rows={2}
                  value={specialNote}
                  onChange={(e) => setSpecialNote(e.target.value)}
                  placeholder="e.g. Flight 6E-204 arriving at 11:30 AM, or requested ghat meeting point..."
                  className="w-full p-2.5 border border-stone-200 rounded-xl text-xs text-stone-800 placeholder:text-stone-400 focus:outline-hidden focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600"
                />
              </div>
            </div>

            {/* Real-time Subtotal */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-100 space-y-2">
              <div className="flex items-center justify-between text-xs text-stone-600">
                <span>
                  {quantity} × {formatCurrencyINR(service.price)}
                </span>
                <span>{formatCurrencyINR(subtotal)}</span>
              </div>
              <div className="border-t border-stone-200 pt-2 flex items-baseline justify-between">
                <span className="font-bold text-xs text-stone-900">Total Calculation</span>
                <span className="text-xl font-black text-stone-900 font-mono">
                  {formatCurrencyINR(subtotal)}
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2.5">
              <a
                href={`https://wa.me/918957798493?text=${generateWhatsAppMessage()}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-101"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Enquire & Book via WhatsApp</span>
              </a>

              <a
                href="tel:+918957798493"
                className="w-full py-3 px-4 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-2xl font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-stone-600" />
                <span>Call Chauffeur / Local Helpdesk</span>
              </a>
            </div>

            {/* Zero Compulsory Packages Trust Seal */}
            <div className="pt-2 border-t border-stone-100 flex items-start gap-2.5 text-[11px] text-stone-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Zero Mandatory Packages:</strong> You have complete freedom to book this service
                alone, without booking a hotel or any other service.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Services in the Same Destination */}
      {relatedServices.length > 0 && (
        <section className="pt-10 border-t border-stone-200 space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                Explore More
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-black text-stone-900">
                Complementary Services
              </h2>
            </div>
            <Link
              href="/services"
              className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
            >
              <span>View All Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedServices.slice(0, 3).map((rel) => (
              <Link
                key={rel.id}
                href={`/services/${rel.slug}`}
                className="bg-white border border-stone-200 hover:border-amber-600/40 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div className="relative aspect-16/10 w-full overflow-hidden bg-stone-100">
                  <Image
                    src={rel.image}
                    alt={rel.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-md text-[10px] font-bold text-white">
                    {rel.category.replace("_", " ")}
                  </div>
                </div>

                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-stone-900 text-sm group-hover:text-amber-700 transition-colors line-clamp-1">
                      {rel.name}
                    </h3>
                    <p className="text-xs text-stone-500 line-clamp-2 mt-1">{rel.tagline}</p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-baseline justify-between">
                    <span className="text-sm font-black text-stone-900 font-mono">
                      {formatCurrencyINR(rel.price)}
                    </span>
                    <span className="text-[10px] text-stone-500 font-medium">
                      / {rel.pricingUnit}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
