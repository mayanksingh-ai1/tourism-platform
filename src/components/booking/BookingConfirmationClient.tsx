"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatCurrencyINR } from "@/lib/utils";
import { generateCustomerConciergeWhatsAppUrl } from "@/lib/whatsapp";
import {
  CheckCircle2,
  Bed,
  Clock,
  MessageCircle,
  Building2,
  ArrowRight,
  Phone,
  Info,
} from "lucide-react";

export function BookingConfirmationClient() {
  const searchParams = useSearchParams();

  const code = searchParams.get("code") || "KV-2026-PENDING";
  const hotelName = searchParams.get("hotel") || "Heritage Haveli Stay";
  const roomName = searchParams.get("room") || "Deluxe Room";
  const checkIn = searchParams.get("checkIn") || "Tomorrow";
  const checkOut = searchParams.get("checkOut") || "Day after tomorrow";
  const nights = searchParams.get("nights") || "1";
  const total = searchParams.get("total") ? Number(searchParams.get("total")) : 0;
  const guestName = searchParams.get("name") || "Guest";
  const rawWhatsapp = searchParams.get("whatsappUrl");

  const defaultWhatsapp = generateCustomerConciergeWhatsAppUrl(code, guestName, hotelName);

  const whatsappUrl = rawWhatsapp ? decodeURIComponent(rawWhatsapp) : defaultWhatsapp;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Success Badge & Header */}
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto text-emerald-600 shadow-sm">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Enquiry Received & Saved in Database
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-stone-900 tracking-tight pt-2">
            Namaste, {guestName}!
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
            Your room enquiry has been securely logged in our system. Room inventory is temporarily held
            while our concierge desk verifies the dates.
          </p>
        </div>
      </div>

      {/* Booking Voucher Summary Card */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
        {/* Top Reference Strip */}
        <div className="bg-stone-900 text-white p-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
              Booking Reference
            </span>
            <div className="text-xl sm:text-2xl font-black font-mono tracking-tight">{code}</div>
          </div>

          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-stone-950">
              <Clock className="w-3.5 h-3.5" />
              STATUS: PENDING
            </span>
          </div>
        </div>

        {/* Voucher Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-3 pb-6 border-b border-stone-100">
            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif font-black text-lg text-stone-900">{hotelName}</h2>
                <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
                  <Bed className="w-3.5 h-3.5 text-stone-400" />
                  <span>{roomName}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
              <div className="bg-stone-50 p-3 rounded-xl space-y-0.5">
                <span className="text-[10px] text-stone-400 font-bold uppercase">Check-In</span>
                <p className="font-bold text-stone-900">{checkIn}</p>
              </div>
              <div className="bg-stone-50 p-3 rounded-xl space-y-0.5">
                <span className="text-[10px] text-stone-400 font-bold uppercase">Check-Out</span>
                <p className="font-bold text-stone-900">{checkOut}</p>
              </div>
            </div>
          </div>

          {/* Pricing Total */}
          <div className="flex items-baseline justify-between text-xs pb-6 border-b border-stone-100">
            <div>
              <span className="text-[10px] text-stone-400 font-bold uppercase">Stay Duration</span>
              <p className="font-bold text-stone-800">{nights} Night(s)</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-stone-400 font-bold uppercase">Estimated Amount</span>
              <p className="text-2xl font-black text-stone-900 font-mono">
                {formatCurrencyINR(total)}
              </p>
            </div>
          </div>

          {/* Important Clarity Note */}
          <div className="bg-amber-50/80 rounded-2xl p-4 border border-amber-200 text-xs text-amber-900 space-y-2">
            <div className="font-bold flex items-center gap-1.5 text-amber-950">
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
              <span>What happens next?</span>
            </div>
            <p className="leading-relaxed">
              1. Our local desk will verify room availability and final rates.
              <br />
              2. You will receive an official payment link / UPI instructions via WhatsApp.
              <br />
              3. Once payment proof is verified by admin, your official voucher will be released as <strong>CONFIRMED</strong>.
            </p>
          </div>

          {/* Primary Action Buttons */}
          <div className="space-y-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-101"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>Connect on WhatsApp to Confirm Reservation</span>
            </a>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/account"
                className="w-full py-3 px-4 rounded-xl border border-stone-200 hover:border-amber-600 text-stone-800 hover:text-amber-800 font-bold text-xs transition-colors text-center flex items-center justify-center gap-1.5"
              >
                <span>Go to My Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <a
                href="tel:+918957798493"
                className="w-full py-3 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-colors text-center flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-stone-600" />
                <span>Call Helpdesk</span>
              </a>
            </div>
          </div>

          <div className="pt-2 text-center">
            <p className="text-[11px] text-stone-400">
              Your enquiry remains saved and accessible in your account even if you don&apos;t open WhatsApp right now.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
