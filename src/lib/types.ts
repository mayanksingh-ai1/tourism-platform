// Shared Types for Varanasi & Mirzapur Tourism Platform

export type DestinationType = "VARANASI" | "MIRZAPUR";

export type RoomCategory =
  | "BUDGET"
  | "STANDARD"
  | "DELUXE"
  | "PREMIUM"
  | "FAMILY"
  | "HERITAGE_HAVELI"
  | "RIVER_VIEW_SUITE"
  | "LUXURY_PALACE";

export type ServiceTypeCategory =
  | "BOAT_RIDE"
  | "TOUR_GUIDE"
  | "TRANSPORTATION"
  | "FOOD"
  | "SIGHTSEEING";

export type BookingStatusType =
  | "ENQUIRY_RECEIVED"
  | "PAYMENT_PENDING"
  | "PAYMENT_VERIFIED"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED";

export type PaymentStatusType =
  | "NOT_RECEIVED"
  | "PAYMENT_REPORTED"
  | "PAYMENT_VERIFIED"
  | "PAYMENT_REJECTED"
  | "REFUND_PENDING"
  | "REFUNDED"
  | "UNPAID"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "FAILED";

export type AttractionCategory =
  | "RELIGIOUS"
  | "HISTORICAL"
  | "NATURE"
  | "GHATS"
  | "ADVENTURE"
  | "CULTURAL";

export interface DestinationInfo {
  id: DestinationType;
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  detailedOverview: string;
  heroImage: string;
  secondaryImage: string;
  highlights: string[];
  bestTimeToVisit: string;
  nearestHub: string;
  keyAttractionsCount: number;
  officialTourismPortal?: string;
  lastVerifiedDate?: string;
}

export interface TouristAttraction {
  id: string;
  slug: string;
  name: string;
  destination: DestinationType;
  category: AttractionCategory;
  location: string;
  shortDescription: string;
  detailedDescription: string;
  historicalSignificance: string;
  howToReach: string;
  visitingHours: string;
  entryFee: string;
  recommendedDuration: string;
  bestTimeToVisit: string;
  seasonalInfo: string;
  photographyRestrictions: string;
  nearbyAttractions: string[];
  googleMapsUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  popularityScore: number; // 1-100 scale
  image: string;
  gallery?: string[];
  tags: string[];
  sourceUrl: string;
  lastVerified: string;
}

export interface ItineraryStop {
  timeSlot: string; // e.g. "05:30 AM - 07:30 AM"
  attractionId: string;
  attractionName: string;
  activity: string;
  notes?: string;
  estimatedDuration: string;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  theme: string;
  stops: ItineraryStop[];
}

export interface SuggestedItinerary {
  id: string;
  slug: string;
  destination: DestinationType | "BOTH";
  durationDays: number;
  title: string;
  tagline: string;
  overview: string;
  estimatedBudget: string;
  bestFor: string;
  days: ItineraryDay[];
  travelTips: string[];
}

export interface SeasonalGuideItem {
  seasonName: string;
  months: string;
  climateOverview: string;
  templePilgrimageRating: "PEAK" | "GOOD" | "MODERATE";
  waterfallCondition: "FULL_GLORY" | "SCENIC_CALM" | "LOW_FLOW";
  recommendedExperiences: string[];
  safetyAdvisory?: string;
}

export interface RoomOption {
  id: string;
  name: string;
  slug?: string;
  type: RoomCategory;
  basePrice: number; // in INR
  weekendPrice?: number;
  extraAdultPrice?: number;
  extraChildPrice?: number;
  maxAdults: number;
  maxChildren: number;
  maxGuests?: number;
  bedType?: string;
  bedConfig?: string;
  numBeds?: number;
  hasAc?: boolean;
  hasAttachedBathroom?: boolean;
  sizeSqFt?: number;
  view?: string;
  amenities: string[];
  images: string[];
  totalInventory?: number;
  availableCount: number;
  description: string;
  isActive?: boolean;
}

export interface HotelData {
  id: string;
  name: string;
  slug: string;
  destination: DestinationType;
  hotelCategory?: string;
  tagline: string;
  address: string;
  landmark: string;
  contactPhone?: string;
  contactEmail?: string;
  startingPrice: number;
  starRating: number;
  reviewScore: number;
  reviewCount: number;
  heroImage: string;
  galleryImages: string[];
  amenities: string[];
  badges: string[];
  policies: string[];
  checkInTime?: string;
  checkOutTime?: string;
  childPolicy?: string;
  cancellationPolicy?: string;
  refundPolicy?: string;
  extraGuestPolicy?: string;
  description: string;
  isDemo?: boolean;
  verificationStatus?: "VERIFIED" | "DEMO" | "UNVERIFIED";
  isFeatured?: boolean;
  isActive?: boolean;
  rooms: RoomOption[];
}

export interface PriceCalculationParams {
  basePrice: number;
  extraAdultPrice?: number;
  extraChildPrice?: number;
  maxAdults?: number;
  maxChildren?: number;
  maxGuests?: number;
  roomCount: number;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  adults: number;
  children: number;
}

export interface PriceBreakdown {
  nights: number;
  roomCount: number;
  basePricePerNight: number;
  roomSubtotal: number;
  baseIncludedAdults: number;
  extraAdultsCount: number;
  extraAdultPricePerNight: number;
  extraAdultsTotal: number;
  extraChildrenCount: number;
  extraChildPricePerNight: number;
  extraChildrenTotal: number;
  subtotalBeforeTax: number;
  gstRate: number; // 0.12 or 0.18
  gstAmount: number;
  grandTotal: number;
  isValid: boolean;
  validationError?: string;
}

export type ServicePricingModelType =
  | "PER_PERSON"
  | "PER_VEHICLE"
  | "PER_HOUR"
  | "PER_SESSION"
  | "FIXED";

export interface ModularService {
  id: string;
  category: ServiceTypeCategory;
  name: string;
  slug: string;
  destination: DestinationType | "BOTH";
  tagline: string;
  price: number; // Standalone rate in INR (0 if contact for pricing)
  pricingUnit: string; // e.g. "per person", "per boat (up to 4)", "per car (up to 4)"
  pricingType?: ServicePricingModelType;
  duration: string;
  highlights: string[];
  description: string;
  image: string;
  images?: string[];
  inclusions?: string[];
  exclusions?: string[];
  instructions?: string[];
  cancellationPolicy?: string;
  safetyNotice?: string;
  capacityMax?: number;
  capacityMin?: number;
  departurePoint?: string;
  servingTime?: string;
  dietaryType?: string;
  languages?: string[];
  vehicleType?: string;
  luggageCapacity?: string;
  isEstimate?: boolean;
  verificationStatus?: "VERIFIED" | "DEMO" | "UNVERIFIED";
  providerName?: string;
  rating?: number;
  reviewCount?: number;
  isPopular?: boolean;
  isActive?: boolean;
}

export interface BookingEnquiryPayload {
  destination: DestinationType;
  hotelId: string;
  hotelName: string;
  roomId: string;
  roomName: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  adults: number;
  children: number;
  roomCount: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  whatsappNumber: string;
  specialRequests?: string;
  selectedServices: {
    serviceId: string;
    serviceName: string;
    unitPrice: number;
    quantity: number;
  }[];
  calculatedRoomTotal: number;
  calculatedServicesTotal: number;
  calculatedGrandTotal: number;
}

// ==========================================
// PHASE 4: ROOM INVENTORY & AVAILABILITY TYPES
// ==========================================

export type HoldStatusType = "ACTIVE" | "EXPIRED" | "CONSUMED" | "RELEASED";

export interface RoomInventoryRecord {
  id: string;
  roomId: string;
  date: string; // ISO date string YYYY-MM-DD
  totalInventory: number;
  bookedCount: number;
  heldCount: number;
  availableCount: number;
}

export interface InventoryHoldRecord {
  id: string;
  holdToken: string;
  hotelId: string;
  roomId: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  roomCount: number;
  guestName?: string | null;
  guestPhone?: string | null;
  status: HoldStatusType;
  expiresAt: string; // ISO timestamp
  createdAt: string;
  updatedAt: string;
}

export interface DateInventorySummary {
  date: string; // YYYY-MM-DD
  totalInventory: number;
  bookedCount: number;
  heldCount: number;
  availableCount: number;
  isSoldOut: boolean;
}

export interface AvailabilityCheckParams {
  destination?: DestinationType;
  hotelId: string;
  roomId?: string;
  checkInDate: string;
  checkOutDate: string;
  roomCount: number;
  adults?: number;
  children?: number;
}

export interface AvailabilityResult {
  hotelId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  requestedRooms: number;
  isAvailable: boolean;
  status: "AVAILABLE" | "INSUFFICIENT" | "SOLD_OUT";
  minAvailableAcrossNights: number;
  nightlyBreakdown: DateInventorySummary[];
  message: string;
}

export interface HoldCreationRequest {
  hotelId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  roomCount: number;
  guestName?: string;
  guestPhone?: string;
}

export interface HoldResponse {
  success: boolean;
  holdToken?: string;
  expiresAt?: string;
  expiresInSeconds?: number;
  roomId?: string;
  hotelId?: string;
  roomCount?: number;
  checkInDate?: string;
  checkOutDate?: string;
  error?: string;
}
