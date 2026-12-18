import { db } from "./db";
import { HOTELS_DATA } from "./data/hotel-data";
import { ALL_SERVICES } from "./data/services-data";

export async function seedHotelsAndRooms() {
  for (const h of HOTELS_DATA) {
    await db.hotel.upsert({
      where: { id: h.id },
      update: {
        name: h.name,
        slug: h.slug,
        destination: h.destination,
        address: h.address,
        landmark: h.landmark,
        tagline: h.tagline,
        description: h.description,
        starRating: h.starRating || 4,
        reviewScore: h.reviewScore || 4.8,
        reviewCount: h.reviewCount || 100,
        featuredImage: h.heroImage,
        galleryImages: h.galleryImages,
        amenities: h.amenities,
        policies: h.policies,
        checkInTime: h.checkInTime || "12:00 PM",
        checkOutTime: h.checkOutTime || "11:00 AM",
        hotelCategory: h.hotelCategory || "Heritage Hotel",
        contactPhone: h.contactPhone || "+91 8957798493",
        contactEmail: h.contactEmail || "reservations@kashivindhya.com",
        childPolicy: h.childPolicy || null,
        cancellationPolicy: h.cancellationPolicy || null,
        refundPolicy: h.refundPolicy || null,
        extraGuestPolicy: h.extraGuestPolicy || null,
        isDemo: Boolean(h.isDemo),
        isFeatured: Boolean(h.isFeatured),
        isActive: h.isActive !== false,
      },
      create: {
        id: h.id,
        name: h.name,
        slug: h.slug,
        destination: h.destination,
        address: h.address,
        landmark: h.landmark,
        tagline: h.tagline,
        description: h.description,
        starRating: h.starRating || 4,
        reviewScore: h.reviewScore || 4.8,
        reviewCount: h.reviewCount || 100,
        featuredImage: h.heroImage,
        galleryImages: h.galleryImages,
        amenities: h.amenities,
        policies: h.policies,
        checkInTime: h.checkInTime || "12:00 PM",
        checkOutTime: h.checkOutTime || "11:00 AM",
        hotelCategory: h.hotelCategory || "Heritage Hotel",
        contactPhone: h.contactPhone || "+91 8957798493",
        contactEmail: h.contactEmail || "reservations@kashivindhya.com",
        childPolicy: h.childPolicy || null,
        cancellationPolicy: h.cancellationPolicy || null,
        refundPolicy: h.refundPolicy || null,
        extraGuestPolicy: h.extraGuestPolicy || null,
        isDemo: Boolean(h.isDemo),
        isFeatured: Boolean(h.isFeatured),
        isActive: h.isActive !== false,
      },
    });

    for (const r of h.rooms) {
      await db.room.upsert({
        where: { id: r.id },
        update: {
          hotelId: h.id,
          name: r.name,
          slug: r.slug || r.id,
          type: r.type,
          basePrice: r.basePrice,
          weekendPrice: r.weekendPrice || null,
          extraAdultPrice: r.extraAdultPrice || 800,
          extraChildPrice: r.extraChildPrice || 400,
          maxAdults: r.maxAdults || 2,
          maxChildren: r.maxChildren || 1,
          maxGuests: r.maxGuests || 3,
          bedConfig: r.bedConfig || "1 King Bed",
          numBeds: r.numBeds || 1,
          hasAc: r.hasAc !== false,
          hasAttachedBathroom: r.hasAttachedBathroom !== false,
          totalInventory: r.totalInventory || 5,
          description: r.description || "",
          amenities: r.amenities || [],
          images: r.images || [],
          isAvailable: true,
          isActive: r.isActive !== false,
        },
        create: {
          id: r.id,
          hotelId: h.id,
          name: r.name,
          slug: r.slug || r.id,
          type: r.type,
          basePrice: r.basePrice,
          weekendPrice: r.weekendPrice || null,
          extraAdultPrice: r.extraAdultPrice || 800,
          extraChildPrice: r.extraChildPrice || 400,
          maxAdults: r.maxAdults || 2,
          maxChildren: r.maxChildren || 1,
          maxGuests: r.maxGuests || 3,
          bedConfig: r.bedConfig || "1 King Bed",
          numBeds: r.numBeds || 1,
          hasAc: r.hasAc !== false,
          hasAttachedBathroom: r.hasAttachedBathroom !== false,
          totalInventory: r.totalInventory || 5,
          description: r.description || "",
          amenities: r.amenities || [],
          images: r.images || [],
          isAvailable: true,
          isActive: r.isActive !== false,
        },
      });
    }
  }

  // Seed All 22 Modular Services
  for (const s of ALL_SERVICES) {
    const dest = s.destination === "BOTH" ? "VARANASI" : s.destination;
    await db.service.upsert({
      where: { slug: s.slug },
      update: {
        category: s.category,
        name: s.name,
        destination: dest,
        tagLine: s.tagline,
        description: s.description,
        price: s.price,
        pricingUnit: s.pricingUnit,
        pricingType: s.pricingType || "PER_PERSON",
        duration: s.duration,
        highlights: s.highlights,
        image: s.image,
        images: s.images || [s.image],
        inclusions: s.inclusions || [],
        exclusions: s.exclusions || [],
        instructions: s.instructions || [],
        cancellationPolicy: s.cancellationPolicy || null,
        safetyNotice: s.safetyNotice || null,
        capacityMax: s.capacityMax || null,
        capacityMin: s.capacityMin || 1,
        departurePoint: s.departurePoint || null,
        servingTime: s.servingTime || null,
        dietaryType: s.dietaryType || null,
        languages: s.languages || [],
        vehicleType: s.vehicleType || null,
        luggageCapacity: s.luggageCapacity || null,
        isEstimate: Boolean(s.isEstimate),
        verificationStatus: s.verificationStatus || "DEMO",
        providerName: s.providerName || null,
        rating: s.rating || 4.8,
        reviewCount: s.reviewCount || 20,
        isFeatured: Boolean(s.isPopular),
        isActive: s.isActive !== false,
      },
      create: {
        id: s.id,
        category: s.category,
        name: s.name,
        slug: s.slug,
        destination: dest,
        tagLine: s.tagline,
        description: s.description,
        price: s.price,
        pricingUnit: s.pricingUnit,
        pricingType: s.pricingType || "PER_PERSON",
        duration: s.duration,
        highlights: s.highlights,
        image: s.image,
        images: s.images || [s.image],
        inclusions: s.inclusions || [],
        exclusions: s.exclusions || [],
        instructions: s.instructions || [],
        cancellationPolicy: s.cancellationPolicy || null,
        safetyNotice: s.safetyNotice || null,
        capacityMax: s.capacityMax || null,
        capacityMin: s.capacityMin || 1,
        departurePoint: s.departurePoint || null,
        servingTime: s.servingTime || null,
        dietaryType: s.dietaryType || null,
        languages: s.languages || [],
        vehicleType: s.vehicleType || null,
        luggageCapacity: s.luggageCapacity || null,
        isEstimate: Boolean(s.isEstimate),
        verificationStatus: s.verificationStatus || "DEMO",
        providerName: s.providerName || null,
        rating: s.rating || 4.8,
        reviewCount: s.reviewCount || 20,
        isFeatured: Boolean(s.isPopular),
        isActive: s.isActive !== false,
      },
    });
  }

  return { seeded: true, hotelCount: HOTELS_DATA.length, serviceCount: ALL_SERVICES.length };
}

if (process.argv[1]?.includes("seed-db")) {
  seedHotelsAndRooms()
    .then((res) => {
      console.log(
        `[SeedDB] Successfully seeded ${res.hotelCount} hotels and ${res.serviceCount} services into PostgreSQL.`
      );
      process.exit(0);
    })
    .catch((err) => {
      console.error("[SeedDB] Error seeding database:", err);
      process.exit(1);
    });
}

