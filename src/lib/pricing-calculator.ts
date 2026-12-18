import type { PriceBreakdown, PriceCalculationParams, HotelData, RoomOption } from "./types";
import { getAdminWhatsAppNumber } from "./whatsapp";

/**
 * Official Indian Hotel Accommodation GST Structure
 * Governed by CBIC Notification No. 11/2017-Central Tax (Rate)
 * as amended by Notification No. 15/2025-Central Tax (Rate) (effective September 22, 2025):
 * 1. Room tariff up to ₹1,000 / unit / day: Nil (0% Exempt)
 * 2. Room tariff > ₹1,000 and <= ₹7,500 / unit / day: 5% (without ITC)
 * 3. Room tariff > ₹7,500 / unit / day: 18% (with full ITC)
 */
export const GST_EXEMPT_THRESHOLD = 1000;
export const GST_LUXURY_THRESHOLD = 7500;
export const GST_RATE_EXEMPT = 0.0; // 0% (Notification 15/2025)
export const GST_RATE_STANDARD = 0.05; // 5% (Notification 15/2025, amended from previous 12%)
export const GST_RATE_LUXURY = 0.18; // 18%
export const DEFAULT_EXTRA_ADULT_PRICE = 800;
export const DEFAULT_EXTRA_CHILD_PRICE = 400;
export const BUSINESS_WHATSAPP_NUMBER = getAdminWhatsAppNumber();

/**
 * Returns legally compliant GST rate per Indian CBIC Notification 15/2025
 */
export function getApplicableGSTRate(dailyRoomTariff: number): number {
  if (dailyRoomTariff <= GST_EXEMPT_THRESHOLD) {
    return GST_RATE_EXEMPT;
  }
  if (dailyRoomTariff <= GST_LUXURY_THRESHOLD) {
    return GST_RATE_STANDARD;
  }
  return GST_RATE_LUXURY;
}

/**
 * Calculates number of nights between check-in and check-out (YYYY-MM-DD strings).
 * If invalid or checkout <= checkin, returns 0.
 */
export function calculateNights(checkInStr: string, checkOutStr: string): number {
  if (!checkInStr || !checkOutStr) return 0;

  const checkIn = new Date(checkInStr + "T00:00:00Z");
  const checkOut = new Date(checkOutStr + "T00:00:00Z");

  if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) return 0;

  const diffTime = checkOut.getTime() - checkIn.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  return diffDays > 0 ? diffDays : 0;
}

/**
 * Validates check-in date against today (ignoring hours/minutes).
 * Past dates are rejected.
 * Deterministic during static SSR prerender to prevent Next.js 16 build warnings.
 */
export function isDateInPast(dateStr: string, referenceDate?: Date): boolean {
  if (!dateStr) return true;
  const target = new Date(dateStr + "T00:00:00Z");
  if (isNaN(target.getTime())) return true;

  const now = referenceDate ?? (typeof window !== "undefined" ? new Date() : new Date("2026-11-01T00:00:00Z"));
  const todayUtc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));

  return target.getTime() < todayUtc.getTime();
}

/**
 * Pure calculation function for room reservation pricing breakdown.
 */
export function calculatePriceBreakdown(params: PriceCalculationParams): PriceBreakdown {
  const {
    basePrice,
    extraAdultPrice = DEFAULT_EXTRA_ADULT_PRICE,
    extraChildPrice = DEFAULT_EXTRA_CHILD_PRICE,
    maxAdults = 2,
    maxChildren = 1,
    maxGuests = 3,
    roomCount = 1,
    checkInDate,
    checkOutDate,
    adults = 1,
    children = 0,
  } = params;

  const safeRoomCount = Math.max(1, roomCount);

  // Validation checks
  if (isDateInPast(checkInDate)) {
    return createInvalidBreakdown(
      "Check-in date cannot be in the past. Please select today or a future date.",
      basePrice,
      safeRoomCount
    );
  }

  const nights = calculateNights(checkInDate, checkOutDate);
  if (nights <= 0) {
    return createInvalidBreakdown(
      "Check-out date must be at least one day after check-in date.",
      basePrice,
      safeRoomCount
    );
  }

  if (adults < 1) {
    return createInvalidBreakdown(
      "At least 1 adult guest is required for room reservation.",
      basePrice,
      safeRoomCount,
      nights
    );
  }

  const maxTotalAllowedGuests = maxGuests * safeRoomCount;
  if (adults + children > maxTotalAllowedGuests) {
    return createInvalidBreakdown(
      `Selected ${safeRoomCount} room(s) accommodate a maximum of ${maxTotalAllowedGuests} guests (currently ${adults + children}), which exceeds maximum capacity. Please select more rooms or a larger room category.`,
      basePrice,
      safeRoomCount,
      nights
    );
  }

  const maxAllowedAdults = Math.max(maxAdults, maxGuests) * safeRoomCount;
  if (adults > maxAllowedAdults) {
    return createInvalidBreakdown(
      `Selected ${safeRoomCount} room(s) accommodate a maximum of ${maxAllowedAdults} adults.`,
      basePrice,
      safeRoomCount,
      nights
    );
  }

  // Cost calculation
  const roomSubtotal = basePrice * safeRoomCount * nights;

  // Base included capacity
  const baseIncludedAdults = Math.min(2, maxAdults) * safeRoomCount;
  const extraAdultsCount = Math.max(0, adults - baseIncludedAdults);
  const extraAdultsTotal = extraAdultsCount * extraAdultPrice * nights;

  const baseIncludedChildren = Math.min(1, maxChildren) * safeRoomCount;
  const extraChildrenCount = Math.max(0, children - baseIncludedChildren);
  const extraChildrenTotal = extraChildrenCount * extraChildPrice * nights;

  const subtotalBeforeTax = roomSubtotal + extraAdultsTotal + extraChildrenTotal;

  // Official CBIC Notification No. 15/2025 GST Rate:
  // <= 1,000 -> 0%, 1,001 - 7,500 -> 5%, > 7,500 -> 18%
  const gstRate = getApplicableGSTRate(basePrice);
  const gstAmount = Math.round(subtotalBeforeTax * gstRate);
  const grandTotal = subtotalBeforeTax + gstAmount;

  return {
    nights,
    roomCount: safeRoomCount,
    basePricePerNight: basePrice,
    roomSubtotal,
    baseIncludedAdults,
    extraAdultsCount,
    extraAdultPricePerNight: extraAdultPrice,
    extraAdultsTotal,
    extraChildrenCount,
    extraChildPricePerNight: extraChildPrice,
    extraChildrenTotal,
    subtotalBeforeTax,
    gstRate,
    gstAmount,
    grandTotal,
    isValid: true,
  };
}

function createInvalidBreakdown(
  errorMsg: string,
  basePrice: number,
  roomCount: number,
  nights: number = 0
): PriceBreakdown {
  return {
    nights,
    roomCount,
    basePricePerNight: basePrice,
    roomSubtotal: 0,
    baseIncludedAdults: 2 * roomCount,
    extraAdultsCount: 0,
    extraAdultPricePerNight: 0,
    extraAdultsTotal: 0,
    extraChildrenCount: 0,
    extraChildPricePerNight: 0,
    extraChildrenTotal: 0,
    subtotalBeforeTax: 0,
    gstRate: getApplicableGSTRate(basePrice),
    gstAmount: 0,
    grandTotal: 0,
    isValid: false,
    validationError: errorMsg,
  };
}

/**
 * Builds structured, pre-filled WhatsApp click-to-chat inquiry link
 * Dedicated business phone: +91 8957798493
 */
export function buildHotelWhatsAppUrl(params: {
  hotel: HotelData;
  room: RoomOption;
  breakdown: PriceBreakdown;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  roomCount: number;
  guestName?: string;
  specialRequests?: string;
  holdToken?: string;
}): string {
  const {
    hotel,
    room,
    breakdown,
    checkInDate,
    checkOutDate,
    adults,
    children,
    roomCount,
    guestName,
    specialRequests,
    holdToken,
  } = params;

  const lines = [
    `🙏 *NAMASTE KASHIVINDHYA* — Hotel Booking Enquiry`,
    ``,
    `🏨 *Property:* ${hotel.name}`,
    `📍 *Destination:* ${hotel.destination === "VARANASI" ? "Varanasi (Kashi)" : "Mirzapur"}`,
    `🛏️ *Room Category:* ${room.name} (${room.type})`,
    ``,
    `📅 *Check-In:* ${checkInDate}`,
    `📅 *Check-Out:* ${checkOutDate}`,
    `🌙 *Duration:* ${breakdown.nights} Night(s)`,
    `🚪 *Rooms:* ${roomCount}`,
    `👥 *Guests:* ${adults} Adult(s)${children > 0 ? `, ${children} Child(ren)` : ""}`,
    ...(holdToken ? [`🔐 *Hold Token:* ${holdToken} (Active 15-min inventory hold)`] : []),
    ``,
    `💰 *ESTIMATED PRICE BREAKDOWN:*`,
    `• Room Base (${roomCount} room × ${breakdown.nights} night): ₹${breakdown.roomSubtotal.toLocaleString("en-IN")}`,
    ...(breakdown.extraAdultsTotal > 0
      ? [`• Extra Adult(s) (${breakdown.extraAdultsCount} × ₹${breakdown.extraAdultPricePerNight}/night): ₹${breakdown.extraAdultsTotal.toLocaleString("en-IN")}`]
      : []),
    ...(breakdown.extraChildrenTotal > 0
      ? [`• Extra Child(ren) (${breakdown.extraChildrenCount} × ₹${breakdown.extraChildPricePerNight}/night): ₹${breakdown.extraChildrenTotal.toLocaleString("en-IN")}`]
      : []),
    `• Subtotal: ₹${breakdown.subtotalBeforeTax.toLocaleString("en-IN")}`,
    `• Applicable GST (${Math.round(breakdown.gstRate * 100)}%): ₹${breakdown.gstAmount.toLocaleString("en-IN")}`,
    `⭐ *Estimated Total:* ₹${breakdown.grandTotal.toLocaleString("en-IN")}`,
    ``,
    ...(guestName ? [`👤 *Guest Name:* ${guestName}`] : []),
    ...(specialRequests ? [`📝 *Special Requests:* ${specialRequests}`] : []),
    ``,
    `Please check date availability and confirm booking reservation. Thank you!`,
  ];

  const messageText = lines.join("\n");
  const encodedText = encodeURIComponent(messageText);

  return `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${encodedText}`;
}
