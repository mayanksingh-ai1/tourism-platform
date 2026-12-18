import type { Metadata } from "next";
import Link from "next/link";
import { ALL_SERVICES } from "@/lib/data/services-data";
import { ServicesListingClient } from "@/components/services/ServicesListingClient";
import { Sparkles, ShieldCheck, CheckCircle2, ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Modular Tourism Services | Varanasi & Mirzapur | Food, Cabs, Guides, Boats & Sightseeing",
  description:
    "Explore independent, modular services for Varanasi and Mirzapur. Book pure sattvic food, strict Jain meals, airport/station taxi transfers, temple scholar guides, Ganga sunrise boat rides, and heritage sightseeing tours. Zero compulsory packages.",
  keywords: [
    "Varanasi tour services",
    "Mirzapur taxi cab",
    "Kashi Vishwanath tour guide",
    "Ganga aarti bajra boat booking",
    "Sattvic food Varanasi",
    "Jain meal delivery Varanasi",
    "Varanasi airport pickup",
    "Chunar fort tour guide",
    "Vindhyachal private cab",
  ],
};

export default function ServicesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Independent Tourism & Travel Services in Varanasi & Mirzapur",
    description:
      "Fully modular, unbundled travel services including dining, local transit, certified historians, river cruises, and sightseeing tours with direct transparent pricing.",
    numberOfItems: ALL_SERVICES.length,
    itemListElement: ALL_SERVICES.map((s, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Service",
        name: s.name,
        description: s.description,
        provider: {
          "@type": "Organization",
          name: s.providerName || "KashiVindhya Tourism Platform",
        },
        offers: {
          "@type": "Offer",
          price: s.price,
          priceCurrency: "INR",
          description: s.pricingUnit,
        },
        url: `https://kashivindhya.com/services/${s.slug}`,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-stone-50 py-10">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="text-xs text-stone-500 flex items-center gap-2">
          <Link href="/" className="hover:text-amber-700 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-stone-400" />
          <span className="text-stone-900 font-semibold">Modular Services</span>
        </nav>

        {/* Hero Header */}
        <div className="bg-gradient-to-br from-stone-900 via-stone-850 to-stone-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl border border-stone-800">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-orange-600/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              100% Unbundled Services • Zero Compulsory Packages
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-serif tracking-tight leading-tight">
              Explore Independent Services for Varanasi & Mirzapur
            </h1>

            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
              Room booking is our primary service. Optional meals, airport transfers, certified temple guides,
              sunrise wooden boats, and scenic sightseeing tours can be booked individually or in any combination.
              Every service has its own independent, transparent tariff.
            </p>

            {/* Value Guarantees Strip */}
            <div className="pt-4 flex flex-wrap gap-4 text-xs text-stone-300">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Independent transparent pricing
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Verified local guides & boatmen
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                Direct WhatsApp enquiry & tracking
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Listing and Filter Component */}
        <ServicesListingClient initialServices={ALL_SERVICES} />
      </div>
    </div>
  );
}
