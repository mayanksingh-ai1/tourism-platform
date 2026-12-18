import { z } from "zod";

export const CreateHotelSchema = z.object({
  name: z.string().min(3, "Hotel name must be at least 3 characters"),
  destination: z.enum(["VARANASI", "MIRZAPUR"]),
  hotelCategory: z.string().default("Heritage Hotel"),
  tagline: z.string().min(5, "Tagline must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  address: z.string().min(5, "Valid address is required"),
  landmark: z.string().min(3, "Landmark is required"),
  contactPhone: z.string().regex(/^[0-9+ -]{10,15}$/, "Valid contact phone is required").default("+91 8957798493"),
  contactEmail: z.string().email("Valid contact email is required").default("reservations@kashivindhya.com"),
  starRating: z.number().int().min(1).max(5).default(4),
  featuredImage: z.string().url("Featured image must be a valid URL"),
  galleryImages: z.array(z.string().url()).default([]),
  amenities: z.array(z.string()).default([]),
  policies: z.array(z.string()).default([]),
  checkInTime: z.string().default("12:00 PM"),
  checkOutTime: z.string().default("11:00 AM"),
  isDemo: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const UpdateHotelSchema = CreateHotelSchema.partial();

export const CreateRoomSchema = z.object({
  hotelId: z.string().min(1, "Hotel ID is required"),
  name: z.string().min(3, "Room name must be at least 3 characters"),
  type: z.enum([
    "BUDGET",
    "STANDARD",
    "DELUXE",
    "PREMIUM",
    "FAMILY",
    "HERITAGE_HAVELI",
    "RIVER_VIEW_SUITE",
    "LUXURY_PALACE",
  ]).default("DELUXE"),
  basePrice: z.number().positive("Base price must be positive"),
  weekendPrice: z.number().positive().nullable().optional(),
  extraAdultPrice: z.number().nonnegative().default(800),
  extraChildPrice: z.number().nonnegative().default(400),
  maxAdults: z.number().int().min(1, "Minimum 1 adult").default(2),
  maxChildren: z.number().int().min(0).default(1),
  maxGuests: z.number().int().min(1, "Minimum 1 guest").default(3),
  bedConfig: z.string().default("1 King Bed"),
  numBeds: z.number().int().min(1).default(1),
  hasAc: z.boolean().default(true),
  hasAttachedBathroom: z.boolean().default(true),
  totalInventory: z.number().int().min(1, "Total inventory must be at least 1").default(5),
  description: z.string().min(10, "Room description must be at least 10 characters"),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string().url()).default([]),
  isActive: z.boolean().default(true),
});

export const UpdateRoomSchema = CreateRoomSchema.partial();

export const InventoryAdjustSchema = z.object({
  roomId: z.string().min(1, "Room ID is required"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  newTotalInventory: z.number().int().min(1, "Total inventory must be at least 1"),
  reason: z.string().min(3, "Adjustment reason is mandatory for audit trail"),
});

export const UpdateBookingAdminSchema = z.object({
  adminNote: z.string().optional(),
  status: z.enum([
    "ENQUIRY_RECEIVED",
    "PAYMENT_PENDING",
    "PAYMENT_VERIFIED",
    "CONFIRMED",
    "CANCELLED",
    "REJECTED",
  ]).optional(),
  rejectionReason: z.string().optional(),
});

export const VerifyPaymentSchema = z.object({
  bookingId: z.string().optional(),
  paymentId: z.string().optional(),
  transactionRef: z.string().optional(),
  internalNotes: z.string().optional(),
});

export const RejectPaymentSchema = z.object({
  bookingId: z.string().optional(),
  paymentId: z.string().optional(),
  rejectionReason: z.string().min(3, "Mandatory rejection reason required"),
});

export const RefundPaymentSchema = z.object({
  bookingId: z.string().optional(),
  paymentId: z.string().optional(),
  refundAmount: z.number().positive("Refund amount must be positive"),
  refundReason: z.string().min(3, "Mandatory refund reason required"),
  status: z.enum(["REFUND_PENDING", "REFUNDED"]).default("REFUNDED"),
});

export const CreateServiceSchema = z.object({
  category: z.enum(["BOAT_RIDE", "TOUR_GUIDE", "TRANSPORTATION", "FOOD", "SIGHTSEEING"]),
  name: z.string().min(3, "Service name must be at least 3 characters"),
  destination: z.enum(["VARANASI", "MIRZAPUR"]),
  tagLine: z.string().min(5, "Tagline must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  price: z.number().positive("Price must be a positive number"),
  pricingUnit: z.string().min(2, "Pricing unit is required (e.g. 'per person')"),
  pricingType: z.enum(["PER_PERSON", "PER_VEHICLE", "PER_HOUR", "PER_SESSION", "FIXED"]).default("PER_PERSON"),
  duration: z.string().min(2, "Duration is required"),
  highlights: z.array(z.string()).default([]),
  image: z.string().url("Hero image must be a valid URL"),
  images: z.array(z.string().url()).default([]),
  inclusions: z.array(z.string()).default([]),
  exclusions: z.array(z.string()).default([]),
  instructions: z.array(z.string()).default([]),
  safetyNotice: z.string().nullable().optional(),
  cancellationPolicy: z.string().nullable().optional(),
  capacityMin: z.number().int().min(1).default(1),
  capacityMax: z.number().int().min(1).nullable().optional(),
  departurePoint: z.string().nullable().optional(),
  servingTime: z.string().nullable().optional(),
  dietaryType: z.string().nullable().optional(),
  languages: z.array(z.string()).default([]),
  vehicleType: z.string().nullable().optional(),
  luggageCapacity: z.string().nullable().optional(),
  isEstimate: z.boolean().default(false),
  verificationStatus: z.enum(["VERIFIED", "DEMO", "UNVERIFIED"]).default("DEMO"),
  providerName: z.string().nullable().optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const UpdateServiceSchema = CreateServiceSchema.partial();
