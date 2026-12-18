import React from "react";
import {
  Bed,
  MessageCircle,
  FileCheck2,
  CheckCircle,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      stepNumber: "01",
      icon: <Bed className="w-6 h-6 text-amber-600" />,
      title: "Select Room & Add-ons",
      description:
        "Choose your verified hotel in Varanasi or Mirzapur. Add optional boat rides, guides, or cabs with transparent independent pricing.",
      badge: "Primary Service",
    },
    {
      stepNumber: "02",
      icon: <MessageCircle className="w-6 h-6 text-emerald-600" />,
      title: "Instant WhatsApp Enquiry",
      description:
        "Click to send your structured enquiry. Every enquiry is automatically logged in our PostgreSQL database for instant inventory lock.",
      badge: "Fast & Direct",
    },
    {
      stepNumber: "03",
      icon: <FileCheck2 className="w-6 h-6 text-sky-700" />,
      title: "Admin Payment Verification",
      description:
        "Our authorized reservation team verifies room availability and sends bank/UPI details. Payment is verified manually for zero fraud.",
      badge: "Fraud-Free",
    },
    {
      stepNumber: "04",
      icon: <CheckCircle className="w-6 h-6 text-amber-700" />,
      title: "Confirmed Voucher & Tracking",
      description:
        "Only authorized admin marks booking as Confirmed. You receive an official digital voucher with a tracking code to check status anytime.",
      badge: "100% Guaranteed",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-800 text-xs font-bold border border-stone-200">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Transparent, Fast & Reliable Booking Architecture</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-stone-900 font-serif tracking-tight">
            How Booking & Verification Works
          </h2>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            We combine the convenience of WhatsApp with the security of PostgreSQL database logging and manual admin payment verification to eliminate fake reservations and double bookings.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="relative rounded-2xl bg-stone-50 border border-stone-200/80 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-white border border-stone-200 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                    {step.icon}
                  </div>
                  <span className="text-3xl font-black text-stone-300 font-serif">
                    {step.stepNumber}
                  </span>
                </div>

                <div className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100/70 text-amber-900 border border-amber-200 mb-2">
                  {step.badge}
                </div>

                <h3 className="text-lg font-bold text-stone-900 font-serif mb-2">
                  {step.title}
                </h3>

                <p className="text-xs text-stone-600 leading-relaxed">
                  {step.description}
                </p>
              </div>

              {idx < steps.length - 1 && (
                <div className="hidden lg:block absolute -right-4 top-1/2 -translate-y-1/2 z-10 text-stone-300">
                  <ArrowRight className="w-6 h-6" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Double-Booking Guarantee Box */}
        <div className="mt-12 p-6 rounded-3xl bg-gradient-to-r from-amber-900 via-amber-800 to-stone-900 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="text-lg font-bold font-serif text-amber-100">
              Zero Overlap & Double-Booking Prevention Rule
            </h4>
            <p className="text-xs text-amber-200/80 max-w-2xl leading-relaxed">
              Every confirmed room is immediately blocked in our date-wise PostgreSQL room inventory table. No two guests can ever be confirmed for the same physical room on overlapping dates.
            </p>
          </div>

          <a
            href="https://wa.me/919876543210?text=Namaste!%20I%20would%20like%20to%20verify%20dates%20and%20availability%20for%20a%20hotel%20room."
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <button
              type="button"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md flex items-center gap-2 transition-all"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Verify Dates with Admin</span>
            </button>
          </a>
        </div>
      </div>
    </section>
  );
}
