import React from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFloatingButton } from "@/components/layout/whatsapp-floating-button";
import { HeroSection } from "@/components/sections/hero-section";
import { DestinationHighlights } from "@/components/sections/destination-highlights";
import { FeaturedHotels } from "@/components/sections/featured-hotels";
import { IndependentServices } from "@/components/sections/independent-services";
import { HowItWorks } from "@/components/sections/how-it-works";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { FAQSection } from "@/components/sections/faq-section";
import { CTABanner } from "@/components/sections/cta-banner";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-stone-900 selection:bg-amber-200 selection:text-amber-900">
      {/* Top Header & Navbar */}
      <Navbar />

      {/* Main Page Flow */}
      <main className="flex-1">
        {/* Hero Section with Live Enquiry & Add-on Calculator */}
        <HeroSection />

        {/* Destination Showcase: Varanasi (Kashi) & Mirzapur */}
        <DestinationHighlights />

        {/* Handpicked Hotels with Room Inventory & Direct Pricing */}
        <FeaturedHotels />

        {/* Modular Optional Services: Boat Rides, Guides, Cabs, Thali */}
        <IndependentServices />

        {/* 4-Step Booking & Payment Verification Workflow */}
        <HowItWorks />

        {/* Authentic Devotee & Traveler Reviews */}
        <TestimonialsSection />

        {/* Comprehensive Tourism & Booking FAQs */}
        <FAQSection />

        {/* Conversion CTA Banner */}
        <CTABanner />
      </main>

      {/* Official Footers */}
      <Footer />

      {/* Persistent WhatsApp Fast-Track Concierge Button */}
      <WhatsAppFloatingButton />
    </div>
  );
}
