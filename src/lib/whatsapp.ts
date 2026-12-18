/**
 * Centralized WhatsApp Configuration & URL Generation Service
 * Dedicated Admin Concierge: +91 8957798493
 * Environment variable: ADMIN_WHATSAPP_NUMBER=918957798493
 */

export const DEFAULT_ADMIN_WHATSAPP_NUMBER = "918957798493";

export function getAdminWhatsAppNumber(): string {
  const envNum = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP_NUMBER || process.env.ADMIN_WHATSAPP_NUMBER;
  if (!envNum) return DEFAULT_ADMIN_WHATSAPP_NUMBER;
  const clean = envNum.replace(/[^0-9]/g, "");
  return clean.length >= 10 ? clean : DEFAULT_ADMIN_WHATSAPP_NUMBER;
}

export function getFormattedAdminWhatsAppNumber(): string {
  const num = getAdminWhatsAppNumber();
  if (num.startsWith("91") && num.length === 12) {
    return `+91 ${num.slice(2, 7)} ${num.slice(7)}`;
  }
  return `+${num}`;
}

export interface BookingWhatsAppDetails {
  bookingCode: string;
  guestName: string;
  guestPhone: string;
  destination: string;
  hotelName: string;
  roomName: string;
  checkInDate: string | Date;
  checkOutDate: string | Date;
  adults?: number;
  children?: number;
  totalGuests?: number;
  additionalServices?: string[] | string;
  estimatedAmount: number;
  status?: string;
}

export function formatAdminBookingNotificationMessage(details: BookingWhatsAppDetails): string {
  const sDate = typeof details.checkInDate === "string" 
    ? details.checkInDate 
    : details.checkInDate.toISOString().split("T")[0];
  const eDate = typeof details.checkOutDate === "string" 
    ? details.checkOutDate 
    : details.checkOutDate.toISOString().split("T")[0];

  const guestsCount = details.totalGuests ?? ((details.adults || 1) + (details.children || 0));
  
  let servicesStr = "None";
  if (Array.isArray(details.additionalServices) && details.additionalServices.length > 0) {
    servicesStr = details.additionalServices.join(", ");
  } else if (typeof details.additionalServices === "string" && details.additionalServices.trim()) {
    servicesStr = details.additionalServices;
  }

  const lines = [
    "Hello KashiVindhya Admin,",
    "",
    "A new booking enquiry has been received.",
    "",
    `Booking Reference: ${details.bookingCode}`,
    `Customer Name: ${details.guestName}`,
    `Customer Phone: ${details.guestPhone}`,
    `Destination: ${details.destination}`,
    `Hotel: ${details.hotelName}`,
    `Room Category: ${details.roomName}`,
    `Check-in: ${sDate}`,
    `Check-out: ${eDate}`,
    `Guests: ${guestsCount}`,
    `Additional Services: ${servicesStr}`,
    `Estimated Amount: ₹${details.estimatedAmount.toLocaleString("en-IN")}`,
    `Booking Status: ${details.status || "ENQUIRY_RECEIVED"}`,
    "",
    "Please contact the customer.",
  ];

  return lines.join("\n");
}

export function generateAdminBookingWhatsAppUrl(details: BookingWhatsAppDetails): string {
  const adminNumber = getAdminWhatsAppNumber();
  const text = formatAdminBookingNotificationMessage(details);
  return `https://wa.me/${adminNumber}?text=${encodeURIComponent(text)}`;
}

export function generateCustomerConciergeWhatsAppUrl(
  bookingCode: string,
  guestName: string,
  hotelName?: string
): string {
  const adminNumber = getAdminWhatsAppNumber();
  const msg = [
    `Namaste KashiVindhya Concierge!`,
    `My Name: ${guestName}`,
    `Booking Reference: ${bookingCode}`,
    hotelName ? `Hotel: ${hotelName}` : null,
    `I have submitted a booking enquiry and would like assistance regarding my stay and payment verification.`,
  ].filter(Boolean).join("\n");

  return `https://wa.me/${adminNumber}?text=${encodeURIComponent(msg)}`;
}

export function generateDirectCustomerWhatsAppUrl(
  customerPhone: string,
  message: string
): string {
  const cleanPhone = customerPhone.replace(/[^0-9]/g, "");
  const target = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}
