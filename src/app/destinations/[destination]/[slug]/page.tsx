import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Clock,
  Ticket,
  Calendar,
  Camera,
  Navigation,
  ExternalLink,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Compass,
  MessageCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFloatingButton } from "@/components/layout/whatsapp-floating-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ALL_ATTRACTIONS, DESTINATIONS_META } from "@/lib/data/destination-data";

interface PlaceDetailPageProps {
  params: Promise<{
    destination: string;
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return ALL_ATTRACTIONS.map((attraction) => ({
    destination: attraction.destination.toLowerCase(),
    slug: attraction.slug,
  }));
}

export async function generateMetadata({
  params,
}: PlaceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const attraction = ALL_ATTRACTIONS.find((a) => a.slug === slug);

  if (!attraction) {
    return { title: "Attraction Not Found | KashiVindhya" };
  }

  return {
    title: `${attraction.name} | Timings, History & Travel Guide`,
    description: `${attraction.shortDescription} Location: ${attraction.location}. Visiting hours: ${attraction.visitingHours}. Verified entry fee: ${attraction.entryFee}.`,
    openGraph: {
      title: `${attraction.name} - Travel & Darshan Guide`,
      description: attraction.shortDescription,
      images: [{ url: attraction.image, width: 1200, height: 630, alt: attraction.name }],
    },
  };
}

export default async function PlaceDetailPage({ params }: PlaceDetailPageProps) {
  const { destination: destParam, slug } = await params;
  const attraction = ALL_ATTRACTIONS.find((a) => a.slug === slug);

  if (!attraction) {
    notFound();
  }

  const destinationMeta =
    attraction.destination === "VARANASI"
      ? DESTINATIONS_META.VARANASI
      : DESTINATIONS_META.MIRZAPUR;

  const nearbyPlaces = ALL_ATTRACTIONS.filter(
    (a) =>
      a.destination === attraction.destination &&
      a.id !== attraction.id &&
      attraction.nearbyAttractions.some((na) =>
        a.name.toLowerCase().includes(na.toLowerCase()) || na.toLowerCase().includes(a.name.toLowerCase())
      )
  ).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: attraction.name,
    description: attraction.detailedDescription,
    image: attraction.image,
    touristType: [attraction.category],
    geo: {
      "@type": "GeoCoordinates",
      latitude: attraction.coordinates.lat,
      longitude: attraction.coordinates.lng,
    },
    url: attraction.googleMapsUrl,
  };

  const whatsappInquiryUrl = `https://wa.me/919876543210?text=${encodeURIComponent(
    `Namaste! I am interested in visiting ${attraction.name} in ${destinationMeta.name}. Could you advise on guide, boat, or cab transport?`
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-stone-900 selection:bg-amber-200 selection:text-amber-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Breadcrumb Strip */}
        <div className="bg-stone-100 border-b border-stone-200 py-3 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-stone-500">
            <Link href="/" className="hover:text-stone-900 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/destinations/${destParam}`}
              className="hover:text-stone-900 transition-colors capitalize"
            >
              {destinationMeta.name}
            </Link>
            <span>/</span>
            <span className="font-semibold text-stone-900 truncate">
              {attraction.name}
            </span>
          </div>
        </div>

        {/* Hero Banner for Place */}
        <div className="relative h-80 sm:h-96 lg:h-[450px] bg-stone-950 overflow-hidden">
          <img
            src={attraction.image}
            alt={attraction.name}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />

          <div className="absolute bottom-6 sm:bottom-10 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="heritage" className="text-xs font-bold">
                {attraction.category}
              </Badge>
              <Badge variant="default" className="bg-white/20 text-white text-xs">
                Popularity: {attraction.popularityScore}/100
              </Badge>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black font-serif tracking-tight leading-tight">
              {attraction.name}
            </h1>

            <p className="text-xs sm:text-sm text-amber-200 flex items-center gap-1.5 pt-1">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{attraction.location}</span>
            </p>
          </div>
        </div>

        {/* Content Layout */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Left 2 Cols: Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Back to Destination Link */}
              <Link
                href={`/destinations/${destParam}`}
                className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 hover:text-amber-950 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Explore all places in {destinationMeta.name}</span>
              </Link>

              {/* Quick Specs Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-stone-400 uppercase text-[10px] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-600" />
                    Visiting Hours
                  </span>
                  <p className="font-semibold text-stone-900">{attraction.visitingHours}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="font-bold text-stone-400 uppercase text-[10px] flex items-center gap-1">
                    <Ticket className="w-3 h-3 text-amber-600" />
                    Verified Entry Fee
                  </span>
                  <p className="font-semibold text-emerald-800">{attraction.entryFee}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="font-bold text-stone-400 uppercase text-[10px] flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-amber-600" />
                    Recommended Time
                  </span>
                  <p className="font-semibold text-stone-900">{attraction.recommendedDuration}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="font-bold text-stone-400 uppercase text-[10px] flex items-center gap-1">
                    <Compass className="w-3 h-3 text-amber-600" />
                    Best Timing
                  </span>
                  <p className="font-semibold text-stone-900">{attraction.bestTimeToVisit.split(";")[0]}</p>
                </div>
              </div>

              {/* Detailed Description */}
              <div className="space-y-3">
                <h2 className="text-xl font-bold font-serif text-stone-900">
                  Detailed Overview
                </h2>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {attraction.detailedDescription}
                </p>
              </div>

              {/* Historical & Religious Significance */}
              <div className="p-6 rounded-3xl bg-amber-50/80 border border-amber-200 space-y-3">
                <h3 className="text-sm font-bold text-amber-950 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-700" />
                  Historical & Religious Significance
                </h3>
                <p className="text-sm text-amber-900 leading-relaxed">
                  {attraction.historicalSignificance}
                </p>
              </div>

              {/* How to Reach & Photography */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <Navigation className="w-4 h-4 text-sky-700" />
                    How to Reach
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {attraction.howToReach}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                  <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <Camera className="w-4 h-4 text-amber-700" />
                    Photography Rules
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {attraction.photographyRestrictions}
                  </p>
                </div>
              </div>

              {/* Seasonal Information */}
              <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
                <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                  Seasonal Notes & Festivities
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {attraction.seasonalInfo}
                </p>
              </div>

              {/* Verified Source Citation */}
              <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Verified from official archives (Audited: {attraction.lastVerified})</span>
                </div>
                <a
                  href={attraction.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-amber-800 hover:text-amber-950 inline-flex items-center gap-1 underline-offset-2 hover:underline"
                >
                  <span>Official Tourism Portal Source</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right Col: Navigation & Planning Sidebar */}
            <div className="space-y-6">
              {/* Google Maps Directions Card */}
              <div className="p-6 rounded-3xl bg-stone-50 border border-stone-200 space-y-4">
                <h4 className="text-base font-bold font-serif text-stone-900">
                  Directions & Navigation
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Get exact GPS navigation from your live location directly to {attraction.name}.
                </p>

                <a
                  href={attraction.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button variant="default" className="w-full gap-2 font-bold text-xs h-11">
                    <Navigation className="w-4 h-4" />
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5 text-amber-200" />
                  </Button>
                </a>
              </div>

              {/* WhatsApp Assistance Card */}
              <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 space-y-4">
                <h4 className="text-base font-bold font-serif text-emerald-950">
                  Plan a Guided Excursion
                </h4>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Need a private AC cab, licensed Sanskrit scholar guide, or boat ride to {attraction.name}? Enquire with our local concierge.
                </p>

                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button variant="whatsapp" className="w-full gap-2 font-bold text-xs h-11 shadow-sm">
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>Inquire on WhatsApp</span>
                  </Button>
                </a>
              </div>

              {/* Nearby Attractions */}
              {nearbyPlaces.length > 0 && (
                <div className="p-6 rounded-3xl bg-white border border-stone-200 space-y-4">
                  <h4 className="text-sm font-bold font-serif text-stone-900 uppercase tracking-wider">
                    Nearby Places in {destinationMeta.name}
                  </h4>
                  <div className="space-y-3">
                    {nearbyPlaces.map((np) => (
                      <Link
                        key={np.id}
                        href={`/destinations/${destParam}/${np.slug}`}
                        className="flex items-center gap-3 p-2.5 rounded-2xl bg-stone-50 hover:bg-amber-50/60 border border-stone-200/80 transition-all group"
                      >
                        <img
                          src={np.image}
                          alt={np.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h5 className="font-bold text-stone-900 text-xs font-serif truncate group-hover:text-amber-800 transition-colors">
                            {np.name}
                          </h5>
                          <span className="text-[10px] text-stone-500 block truncate">
                            {np.category} • {np.recommendedDuration}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppFloatingButton />
    </div>
  );
}
