"use client";

import React, { useState } from "react";
import { MessageCircle, X, Sparkles } from "lucide-react";

interface WhatsAppFloatingButtonProps {
  phoneNumber?: string;
  defaultMessage?: string;
}

export function WhatsAppFloatingButton({
  phoneNumber = "919876543210",
  defaultMessage = "Namaste! I would like to inquire about hotel stays and sightseeing in Varanasi and Mirzapur.",
}: WhatsAppFloatingButtonProps) {
  const [showTooltip, setShowTooltip] = useState(true);

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    defaultMessage
  )}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 group">
      {/* Floating Prompt Bubble */}
      {showTooltip && (
        <div className="relative max-w-xs bg-white text-stone-900 px-4 py-2.5 rounded-2xl shadow-xl border border-emerald-500/30 text-xs transition-all duration-300 animate-in fade-in slide-in-from-bottom-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip(false);
            }}
            className="absolute -top-1.5 -left-1.5 bg-stone-100 hover:bg-stone-200 text-stone-500 rounded-full p-0.5 border border-stone-200"
            aria-label="Close tooltip"
          >
            <X className="w-3 h-3" />
          </button>
          <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Kashi & Vindhya Concierge</span>
          </div>
          <p className="text-stone-600 mt-1 leading-relaxed">
            Planning your trip? Chat with our local expert for direct hotel rates & boat rides!
          </p>
        </div>
      )}

      {/* Main WhatsApp Floating Pill Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white px-4 py-3.5 rounded-full shadow-2xl hover:shadow-emerald-900/30 hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-white/20"
        aria-label="Direct WhatsApp Enquiry"
      >
        <div className="relative">
          <MessageCircle className="w-6 h-6 fill-white" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full border-2 border-white animate-pulse" />
        </div>
        <span className="font-bold text-sm tracking-wide hidden sm:inline">
          Book on WhatsApp
        </span>
      </a>
    </div>
  );
}
