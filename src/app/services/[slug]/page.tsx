import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_SERVICES, getServiceBySlug } from "@/lib/data/services-data";
import { ServiceDetailClient } from "@/components/services/ServiceDetailClient";

interface ServiceDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return ALL_SERVICES.map((s) => ({
    slug: s.slug,
  }));
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    return {
      title: "Service Not Found | KashiVindhya",
    };
  }

  const destLabel =
    service.destination === "BOTH"
      ? "Varanasi & Mirzapur"
      : service.destination === "VARANASI"
      ? "Varanasi (Kashi)"
      : "Mirzapur";

  return {
    title: `${service.name} | ${destLabel} Tourism Services`,
    description: `${service.tagline}. Direct tariff of ₹${service.price.toLocaleString("en-IN")} / ${service.pricingUnit}. Zero mandatory packages. Standalone booking available via WhatsApp.`,
    keywords: [
      service.name,
      service.category,
      service.destination,
      "Varanasi optional services",
      "Mirzapur tour service",
      "Kashi tourist services",
      "unbundled travel Varanasi",
    ],
    openGraph: {
      title: `${service.name} | KashiVindhya`,
      description: service.tagline,
      images: [service.image],
    },
  };
}

export default async function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  // Find complementary related services
  const relatedServices = ALL_SERVICES.filter(
    (s) =>
      s.id !== service.id &&
      (s.destination === service.destination || s.destination === "BOTH" || service.destination === "BOTH")
  ).slice(0, 3);

  // Schema.org Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    image: service.image,
    provider: {
      "@type": "LocalBusiness",
      name: service.providerName || "KashiVindhya Tourism Platform",
    },
    offers: {
      "@type": "Offer",
      price: service.price,
      priceCurrency: "INR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: service.price,
        priceCurrency: "INR",
        unitText: service.pricingUnit,
      },
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: service.destination === "BOTH" ? "Varanasi and Mirzapur" : service.destination,
    },
  };

  return (
    <div className="min-h-screen bg-stone-50 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ServiceDetailClient service={service} relatedServices={relatedServices} />
      </div>
    </div>
  );
}
