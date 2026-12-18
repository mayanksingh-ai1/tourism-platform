import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  HOTELS_DATA,
  getHotelBySlug,
  getNearbyAttractionsForHotel,
} from "@/lib/data/hotel-data";
import { HotelImageGallery } from "@/components/hotel/HotelImageGallery";
import { HotelPricingCalculator } from "@/components/hotel/HotelPricingCalculator";
import { formatCurrencyINR } from "@/lib/utils";
import {
  MapPin,
  Star,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Wind,
  Phone,
  Mail,
  ArrowRight,
  Bed,
  Users,
} from "lucide-react";

interface HotelDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return HOTELS_DATA.map((h) => ({
    slug: h.slug,
  }));
}

export async function generateMetadata({
  params,
}: HotelDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const hotel = getHotelBySlug(slug);

  if (!hotel) {
    return {
      title: "Hotel Not Found | KashiVindhya",
    };
  }

  return {
    title: `${hotel.name} | ${hotel.destination === "VARANASI" ? "Varanasi (Kashi)" : "Mirzapur"} Accommodations`,
    description: `${hotel.tagline}. Located at ${hotel.landmark}. Verified amenities, transparent room rates starting from ₹${hotel.startingPrice}/night, and zero mandatory packages.`,
    keywords: [
      hotel.name,
      hotel.destination,
      hotel.hotelCategory || "Heritage Hotel",
      "Kashi hotel booking",
      "Vindhyachal rooms",
    ],
    openGraph: {
      title: `${hotel.name} - KashiVindhya`,
      description: hotel.tagline,
      images: [{ url: hotel.heroImage, width: 1200, height: 630 }],
    },
  };
}

export default async function HotelDetailPage({ params }: HotelDetailPageProps) {
  const { slug } = await params;
  const hotel = getHotelBySlug(slug);

  if (!hotel) {
    notFound();
  }

  const nearbyAttractions = getNearbyAttractionsForHotel(hotel, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: hotel.name,
    description: hotel.description,
    image: hotel.heroImage,
    telephone: hotel.contactPhone || "+91 8957798493",
    email: hotel.contactEmail || "reservations@kashivindhya.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: hotel.address,
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: hotel.coordinates.lat,
      longitude: hotel.coordinates.lng,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: hotel.reviewScore,
      reviewCount: hotel.reviewCount,
    },
    priceRange: `₹${hotel.startingPrice} - ₹${Math.max(...hotel.rooms.map((r) => r.basePrice))}`,
    amenityFeature: hotel.amenities.map((amenity) => ({
      "@type": "LocationFeatureSpecification",
      name: amenity,
      value: true,
    })),
  };

  return (
    <div className="min-h-screen bg-sandstone-50 py-8">
      {/* Schema.org Structured Data */}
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
          <Link href="/hotels" className="hover:text-sacred-amber">
            Hotels
          </Link>
          <span>/</span>
          <span className="text-sandstone-900 font-medium truncate max-w-xs">{hotel.name}</span>
        </nav>

        {/* Demo Property Disclaimer Banner if applicable */}
        {hotel.isDemo && (
          <div className="bg-amber-50 border-l-4 border-sacred-amber p-4 rounded-xl flex items-start gap-3 text-sandstone-800 text-xs shadow-sm">
            <AlertTriangle className="w-5 h-5 text-sacred-amber flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sandstone-900">Demonstration Property Notice</p>
              <p className="text-sandstone-600 mt-0.5">
                This accommodation record is maintained for architectural testing and demonstration
                purposes. In compliance with KashiVindhya verification rules, live commercial
                bookings are only confirmed for officially accredited partners.
              </p>
            </div>
          </div>
        )}

        {/* Hotel Header Title & Key Badges */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 bg-sandstone-900 text-white rounded-full font-semibold">
              {hotel.destination === "VARANASI" ? "Varanasi (Kashi)" : "Mirzapur"}
            </span>
            <span className="px-3 py-1 bg-amber-100 text-amber-900 rounded-full font-medium">
              {hotel.hotelCategory}
            </span>
            {hotel.badges.map((badge, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 bg-sandstone-100 text-sandstone-700 rounded-full font-medium"
              >
                {badge}
              </span>
            ))}
          </div>

          <h1 className="text-2xl md:text-4xl font-serif font-bold text-sandstone-900">
            {hotel.name}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-sandstone-600">
            <div className="flex items-center gap-1 font-semibold text-sandstone-900">
              <Star className="w-4 h-4 fill-sacred-amber text-sacred-amber" />
              <span>{hotel.reviewScore}</span>
              <span className="font-normal text-sandstone-500">
                ({hotel.reviewCount} verified guest reviews)
              </span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-sacred-amber" />
              <span>{hotel.landmark}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4 text-sandstone-400" />
              <span>Check-in: {hotel.checkInTime} | Check-out: {hotel.checkOutTime}</span>
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        <HotelImageGallery
          images={[hotel.heroImage, ...(hotel.galleryImages || [])]}
          hotelName={hotel.name}
        />

        {/* Main Grid: Left Details & Right Reservation Calculator */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Details, Amenities, Rooms, Policies & Nearby */}
          <div className="lg:col-span-2 space-y-10">
            {/* Overview Section */}
            <section className="bg-white p-6 md:p-8 rounded-2xl border border-sandstone-200 shadow-sm space-y-4">
              <h2 className="text-xl font-serif font-bold text-sandstone-900">About this Property</h2>
              <p className="text-sm md:text-base text-sandstone-700 leading-relaxed">
                {hotel.description}
              </p>

              {/* Verified Address & Contact */}
              <div className="bg-sandstone-50 p-4 rounded-xl border border-sandstone-200 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-sacred-amber flex-shrink-0 mt-0.5" />
                  <span className="text-sandstone-800 font-medium">{hotel.address}</span>
                </div>
                <div className="flex flex-wrap gap-4 pt-1 text-sandstone-600">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-whatsapp-green" />
                    Enquiries: {hotel.contactPhone || "+91 8957798493"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-sacred-amber" />
                    {hotel.contactEmail || "reservations@kashivindhya.com"}
                  </span>
                </div>
              </div>
            </section>

            {/* Verified Amenities */}
            <section className="bg-white p-6 md:p-8 rounded-2xl border border-sandstone-200 shadow-sm space-y-4">
              <h2 className="text-xl font-serif font-bold text-sandstone-900">Property Amenities</h2>
              <p className="text-xs text-sandstone-500">
                Only amenities officially supported by this property are displayed.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                {hotel.amenities.map((amenity, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-sandstone-50 border border-sandstone-200 text-xs font-medium text-sandstone-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-whatsapp-green flex-shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Available Room Categories */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-serif font-bold text-sandstone-900">
                    Available Room Categories
                  </h2>
                  <p className="text-xs text-sandstone-500">
                    Independent room rates with strict double-booking protection.
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-amber-100 text-sacred-amber rounded-full">
                  {hotel.rooms.length} Categories
                </span>
              </div>

              <div className="space-y-4">
                {hotel.rooms.map((room) => (
                  <div
                    key={room.id}
                    className="bg-white rounded-2xl border border-sandstone-200 overflow-hidden shadow-sm hover:border-sacred-amber/50 transition-all grid grid-cols-1 md:grid-cols-3"
                  >
                    {/* Room Photo */}
                    <div className="relative aspect-[16/10] md:aspect-auto w-full bg-sandstone-100">
                      <Image
                        src={
                          room.images && room.images.length > 0
                            ? room.images[0]
                            : hotel.heroImage
                        }
                        alt={room.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 300px"
                        className="object-cover"
                      />
                      <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                        {room.type}
                      </div>
                    </div>

                    {/* Room Details */}
                    <div className="p-5 md:col-span-2 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-baseline justify-between">
                          <h3 className="font-serif font-bold text-sandstone-900 text-base">
                            {room.name}
                          </h3>
                          <div className="text-right">
                            <span className="font-bold text-lg text-sacred-amber">
                              {formatCurrencyINR(room.basePrice)}
                            </span>
                            <span className="text-xs text-sandstone-500 font-normal"> / night</span>
                          </div>
                        </div>

                        <p className="text-xs text-sandstone-600 mt-1">{room.description}</p>

                        {/* Room Specifications Chips */}
                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-sandstone-700">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-sandstone-100 rounded-md">
                            <Users className="w-3 h-3 text-sandstone-500" /> Max {room.maxGuests || 3} Guests
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-sandstone-100 rounded-md">
                            <Bed className="w-3 h-3 text-sandstone-500" /> {room.bedConfig || "1 King Bed"}
                          </span>
                          {room.hasAc !== false && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-800 rounded-md">
                              <Wind className="w-3 h-3 text-blue-600" /> AC Included
                            </span>
                          )}
                          {room.hasAttachedBathroom !== false && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-md">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Attached Bathroom
                            </span>
                          )}
                        </div>

                        {/* Room Amenities */}
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {room.amenities.map((am, i) => (
                            <span
                              key={i}
                              className="text-[11px] text-sandstone-500 bg-sandstone-50 px-2 py-0.5 rounded border border-sandstone-200"
                            >
                              • {am}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Extra guest info */}
                      <div className="flex items-center justify-between text-xs text-sandstone-500 border-t border-sandstone-100 pt-3">
                        <span>
                          Extra Adult: {formatCurrencyINR(room.extraAdultPrice || 800)} | Extra Child:{" "}
                          {formatCurrencyINR(room.extraChildPrice || 400)}
                        </span>
                        <span className="text-whatsapp-green font-medium">Inventory Active</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Property Policies Accordion / Cards */}
            <section className="bg-white p-6 md:p-8 rounded-2xl border border-sandstone-200 shadow-sm space-y-4">
              <h2 className="text-xl font-serif font-bold text-sandstone-900">
                Property & Stay Policies
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 bg-sandstone-50 rounded-xl border border-sandstone-200 space-y-1">
                  <span className="font-semibold text-sandstone-900 block">
                    Check-in & Check-out
                  </span>
                  <p className="text-sandstone-600">
                    Check-in: {hotel.checkInTime} | Check-out: {hotel.checkOutTime}. Early check-in
                    or late check-out is subject to prior request and room availability.
                  </p>
                </div>

                <div className="p-3.5 bg-sandstone-50 rounded-xl border border-sandstone-200 space-y-1">
                  <span className="font-semibold text-sandstone-900 block">Child Policy</span>
                  <p className="text-sandstone-600">{hotel.childPolicy}</p>
                </div>

                <div className="p-3.5 bg-sandstone-50 rounded-xl border border-sandstone-200 space-y-1">
                  <span className="font-semibold text-sandstone-900 block">Cancellation Policy</span>
                  <p className="text-sandstone-600">{hotel.cancellationPolicy}</p>
                </div>

                <div className="p-3.5 bg-sandstone-50 rounded-xl border border-sandstone-200 space-y-1">
                  <span className="font-semibold text-sandstone-900 block">Refund Policy</span>
                  <p className="text-sandstone-600">{hotel.refundPolicy}</p>
                </div>

                <div className="p-3.5 bg-sandstone-50 rounded-xl border border-sandstone-200 space-y-1 md:col-span-2">
                  <span className="font-semibold text-sandstone-900 block">Extra Guest Policy</span>
                  <p className="text-sandstone-600">{hotel.extraGuestPolicy}</p>
                </div>
              </div>
            </section>

            {/* Nearby Verified Attractions (Reused from Phase 2) */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-serif font-bold text-sandstone-900">
                    Nearby Verified Attractions
                  </h2>
                  <p className="text-xs text-sandstone-500">
                    Calculated road distances from this property using Phase 2 destination data.
                  </p>
                </div>
                <Link
                  href={hotel.destination === "VARANASI" ? "/destinations/varanasi" : "/destinations/mirzapur"}
                  className="text-xs text-sacred-amber font-semibold hover:underline flex items-center gap-1"
                >
                  Explore All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {nearbyAttractions.map(({ attraction, distanceKm }) => (
                  <Link
                    key={attraction.id}
                    href={`/destinations/${attraction.destination.toLowerCase()}/${attraction.slug}`}
                    className="bg-white rounded-xl border border-sandstone-200 overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full bg-sandstone-100">
                        <Image
                          src={attraction.image}
                          alt={attraction.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 250px"
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute bottom-2 left-2 px-2.5 py-0.5 bg-black/80 backdrop-blur-md text-white text-[10px] font-medium rounded-full">
                          ~{distanceKm} km (Est. Road Distance)
                        </div>
                      </div>
                      <div className="p-3">
                        <span className="text-[10px] uppercase font-semibold text-sacred-amber">
                          {attraction.category}
                        </span>
                        <h4 className="font-serif font-bold text-sm text-sandstone-900 line-clamp-1 group-hover:text-sacred-amber transition-colors">
                          {attraction.name}
                        </h4>
                        <p className="text-xs text-sandstone-500 mt-1 line-clamp-2">
                          {attraction.shortDescription}
                        </p>
                      </div>
                    </div>
                    <div className="p-3 pt-0 text-[11px] font-semibold text-sacred-amber flex items-center gap-1">
                      View Attraction Details <ArrowRight className="w-3 h-3" />
                    </div>
                  </Link>
                ))}
              </div>

              <p className="text-[11px] text-sandstone-400 italic">
                *Note: Travel distances are calculated road estimates using standard routing tortuosity (1.32x straight-line); actual travel times and paths may vary depending on pedestrian ghat alleys and vehicular zones.
              </p>
            </section>
          </div>

          {/* Right Column: Live Pricing Calculator & WhatsApp Enquiry Widget */}
          <div className="lg:col-span-1">
            <HotelPricingCalculator hotel={hotel} />
          </div>
        </div>
      </div>
    </div>
  );
}
