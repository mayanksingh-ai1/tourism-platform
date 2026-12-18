import React from "react";
import { MessageCircle, Phone, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "../ui/button";

export function CTABanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-amber-950 via-stone-900 to-amber-900 text-white py-16 sm:py-20">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-orange-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Personalized Pilgrim & Traveler Assistance</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-serif tracking-tight text-white leading-tight">
          Ready for Your Sacred Pilgrimage or Waterfall Getaway?
        </h2>

        <p className="text-sm sm:text-base text-stone-300 max-w-2xl mx-auto leading-relaxed">
          Book your room directly at local rates. Add sunrise boat rides, certified Sanskrit guides, and waterfall cabs—<strong>all with independent pricing and zero forced packages</strong>.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <a
            href="https://wa.me/919876543210?text=Namaste!%20I%20would%20like%20to%20plan%20my%20trip%20to%20Varanasi%20and%20Mirzapur."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto"
          >
            <Button
              variant="whatsapp"
              size="lg"
              className="w-full sm:w-auto gap-2.5 font-bold shadow-xl hover:shadow-2xl h-14 px-8 text-base"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>Connect on WhatsApp Now</span>
            </Button>
          </a>

          <a href="tel:+919876543210" className="w-full sm:w-auto">
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto gap-2.5 font-bold bg-white/10 hover:bg-white/20 text-white border-white/20 h-14 px-8 text-base"
            >
              <Phone className="w-5 h-5 text-amber-400" />
              <span>Call Helpline: +91 98765 43210</span>
            </Button>
          </a>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-amber-200/80">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            100% Direct Local Tariffs
          </span>
          <span>•</span>
          <span>Manual Payment Verification</span>
          <span>•</span>
          <span>Double-Booking Protection</span>
        </div>
      </div>
    </section>
  );
}
