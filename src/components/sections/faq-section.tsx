"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import { FAQS } from "@/lib/data/mock-data";
import { Button } from "../ui/button";

export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faqs" className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-800 text-xs font-bold border border-stone-200">
            <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>Got Questions? We Have Transparent Answers</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-stone-900 font-serif tracking-tight">
            Frequently Asked Questions
          </h2>

          <p className="text-stone-600 text-sm leading-relaxed max-w-xl mx-auto">
            Everything you need to know about our room booking model, optional services, WhatsApp enquiries, and payment verification.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;

            return (
              <div
                key={faq.id}
                className="rounded-2xl border border-stone-200 bg-stone-50/50 overflow-hidden transition-all duration-200"
              >
                <button
                  type="button"
                  onClick={() => toggle(faq.id)}
                  className="w-full p-5 text-left font-bold text-stone-900 text-sm sm:text-base flex items-center justify-between gap-4 hover:bg-amber-50/50 transition-colors"
                >
                  <span className="font-serif">{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-stone-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-amber-700" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-stone-200/60 bg-white animate-in fade-in duration-200">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Still Have Questions Box */}
        <div className="mt-12 text-center p-6 rounded-2xl bg-stone-100 border border-stone-200">
          <h4 className="font-bold text-stone-900 text-sm">
            Still have questions about your Varanasi or Mirzapur itinerary?
          </h4>
          <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
            Our local ground team is available on WhatsApp 24/7 to help you plan custom itineraries, darshan timings, or group stays.
          </p>
          <div className="mt-4 flex justify-center">
            <a
              href="https://wa.me/919876543210?text=Namaste!%20I%20have%20a%20few%20questions%20regarding%20Varanasi%20and%20Mirzapur%20travel."
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="whatsapp" size="sm" className="gap-2 font-bold shadow-xs">
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Ask on WhatsApp</span>
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
