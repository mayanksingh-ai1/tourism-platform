import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { BookingEnquiryPayload } from "./types";
import { getAdminWhatsAppNumber } from "./whatsapp";

/**
 * Combines tailwind and conditional classes cleanly
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a number to Indian Rupee (INR) currency representation
 * e.g. 4500 -> "₹4,500"
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const formatCurrencyINR = formatINR;

/**
 * Calculates number of nights between two date strings (YYYY-MM-DD)
 */
export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 1;
}

/**
 * Formats a date into a clean Indian human-readable date format
 * e.g. "15 Nov 2026"
 */
export function formatHumanDate(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Builds the official WhatsApp Click-to-Chat URL with structured booking enquiry
 */
export function buildWhatsAppEnquiryUrl(
  enquiry: BookingEnquiryPayload,
  supportNumber = getAdminWhatsAppNumber()
): string {
  const nights = calculateNights(enquiry.checkInDate, enquiry.checkOutDate);

  let message = `*NAMASTE! NEW BOOKING ENQUIRY*\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `📍 *Destination:* ${enquiry.destination === "VARANASI" ? "Varanasi (Kashi)" : "Mirzapur & Vindhyachal"}\n`;
  message += `🏨 *Hotel:* ${enquiry.hotelName}\n`;
  message += `🛏️ *Room Category:* ${enquiry.roomName}\n`;
  message += `📅 *Check-In:* ${formatHumanDate(enquiry.checkInDate)}\n`;
  message += `📅 *Check-Out:* ${formatHumanDate(enquiry.checkOutDate)} (${nights} Night${nights > 1 ? "s" : ""})\n`;
  message += `👥 *Guests:* ${enquiry.adults} Adults, ${enquiry.children} Children (${enquiry.roomCount} Room${enquiry.roomCount > 1 ? "s" : ""})\n`;
  message += `💰 *Est. Room Total:* ${formatINR(enquiry.calculatedRoomTotal)}\n`;

  if (enquiry.selectedServices && enquiry.selectedServices.length > 0) {
    message += `━━━━━━━━━━━━━━━━━━━━━\n`;
    message += `✨ *OPTIONAL ADD-ON SERVICES:*\n`;
    enquiry.selectedServices.forEach((svc, index) => {
      message += `  ${index + 1}. ${svc.serviceName} (Qty: ${svc.quantity}) - ${formatINR(svc.unitPrice * svc.quantity)}\n`;
    });
    message += `💰 *Services Total:* ${formatINR(enquiry.calculatedServicesTotal)}\n`;
  }

  message += `━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `💳 *ESTIMATED GRAND TOTAL:* ${formatINR(enquiry.calculatedGrandTotal)}\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `👤 *Guest Name:* ${enquiry.guestName}\n`;
  message += `📞 *Guest Phone:* ${enquiry.guestPhone}\n`;
  message += `📱 *WhatsApp:* ${enquiry.whatsappNumber}\n`;

  if (enquiry.specialRequests?.trim()) {
    message += `📝 *Note:* ${enquiry.specialRequests.trim()}\n`;
  }

  message += `\n_Please confirm room availability, payment QR/bank details, and booking voucher._`;

  const encoded = encodeURIComponent(message);
  return `https://wa.me/${supportNumber}?text=${encoded}`;
}

/**
 * Builds a direct general WhatsApp support/enquiry link
 */
export function buildGeneralWhatsAppUrl(
  topic = "General Inquiry",
  supportNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210"
): string {
  const text = `Namaste! I would like to inquire about Varanasi and Mirzapur tourism packages, stays, and boat rides (${topic}). Could you please assist me?`;
  return `https://wa.me/${supportNumber}?text=${encodeURIComponent(text)}`;
}
