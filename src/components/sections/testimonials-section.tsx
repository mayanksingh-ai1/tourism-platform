import React from "react";
import { Quote, ShieldCheck } from "lucide-react";
import { TESTIMONIALS } from "@/lib/data/mock-data";
import { RatingStars } from "../ui/rating-stars";
import { Badge } from "../ui/badge";

export function TestimonialsSection() {
  return (
    <section className="py-20 bg-stone-50 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Real Pilgrim & Traveler Feedback</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-stone-900 font-serif tracking-tight">
            Trusted by Travelers Worldwide
          </h2>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Read authentic reviews from devotees and travelers who booked stays and tours in Varanasi and Mirzapur through our platform.
          </p>
        </div>

        {/* Reviews Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-7 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <RatingStars score={t.rating} showText={false} />
                  <span className="text-[11px] font-semibold text-stone-400">
                    {t.date}
                  </span>
                </div>

                <div className="relative">
                  <Quote className="w-8 h-8 text-amber-200 absolute -top-3 -left-2 -z-0 opacity-60" />
                  <p className="relative z-10 text-xs sm:text-sm text-stone-700 leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-stone-900 text-sm font-serif">
                    {t.author}
                  </div>
                  <Badge variant="emerald" className="text-[10px] py-0 px-2">
                    Verified Stay
                  </Badge>
                </div>
                <div className="text-xs text-stone-500">{t.location}</div>
                <div className="text-[11px] text-amber-800 font-medium">
                  {t.stayedAt}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
