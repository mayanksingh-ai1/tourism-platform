import type { Metadata } from "next";
import Link from "next/link";
import { HOTELS_DATA } from "@/lib/data/hotel-data";
import { HotelListingClient } from "@/components/hotel/HotelListingClient";
import { Building2, ShieldCheck, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Hotels & Stays in Varanasi & Mirzapur | Verified Heritage Haveli & Pilgrim Inns",
  description:
    "Explore handpicked, verified accommodations in Varanasi (Kashi) and Mirzapur. Heritage havelis, ghat-facing palace suites, eco-resorts, and pilgrim guest houses with independent room pricing and double-booking prevention.",
  keywords: [
    "Varanasi hotels",
    "Kashi ghat hotels",
    "Mirzapur hotels",
    "Vindhyachal pilgrim stay",
    "Chunar fort resort",
    "Ganga view rooms",
    "Kashi Vishwanath hotel booking",
  ],
};

export default function HotelsListingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Hotels in Varanasi and Mirzapur",
    description: "Verified luxury heritage palaces, boutique havelis, eco-resorts and pilgrim inns.",
    numberOfItems: HOTELS_DATA.length,
    itemListElement: HOTELS_DATA.map((h, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "LodgingBusiness",
        name: h.name,
        description: h.description,
        address: {
          "@type": "PostalAddress",
          streetAddress: h.address,
          addressRegion: "Uttar Pradesh",
          addressCountry: "IN",
        },
        priceRange: `₹${h.startingPrice} - ₹${Math.max(...h.rooms.map((r) => r.basePrice))}`,
        url: `https://kashivindhya.com/hotels/${h.slug}`,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-sandstone-50 py-10">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container-custom space-y-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="text-xs text-sandstone-500 flex items-center gap-2">
          <Link href="/" className="hover:text-sacred-amber">
            Home
          </Link>
          <span>/</span>
          <span className="text-sandstone-900 font-medium">Hotels & Accommodations</span>
        </nav>

        {/* Hero Header */}
        <div className="bg-gradient-to-r from-sandstone-900 via-stone-900 to-amber-950 text-white rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sacred-amber/20 text-amber-300 text-xs font-semibold border border-amber-400/30">
              <Building2 className="w-3.5 h-3.5" /> Handpicked & Verified Heritage Stays
            </div>

            <h1 className="text-3xl md:text-5xl font-serif font-bold text-white tracking-tight">
              Accommodations in Varanasi & Mirzapur
            </h1>

            <p className="text-sandstone-300 text-sm md:text-base leading-relaxed">
              From 200-year-old Maratha palaces on Darbhanga Ghat to serene Chunar sandstone retreats
              and Maa Vindhyavasini pilgrim guest houses. Every room has independent transparent pricing
              with zero mandatory packages and double-booking prevention.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs text-amber-200">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-whatsapp-green" />
                <span>Zero Forced Packages</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-whatsapp-green" />
                <span>Instant WhatsApp Enquiry (+91 8957798493)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-sacred-amber" />
                <span>Verified Location Landmarks</span>
              </div>
            </div>
          </div>

          {/* Decorative Background Elements */}
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-12 translate-y-12">
            <Building2 className="w-96 h-96 text-white" />
          </div>
        </div>

        {/* Interactive Listing Client */}
        <HotelListingClient initialHotels={HOTELS_DATA} />
      </div>
    </div>
  );
}
