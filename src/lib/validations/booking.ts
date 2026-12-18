import { z } from "zod";

export function normalizePhoneNumber(raw: string): string {
  if (!raw) return "";
  let cleaned = raw.trim().replace(/[\s\-.()]/g, "");
  if (cleaned.startsWith("+91")) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith("91") && cleaned.length === 12 && /^[6-9]/.test(cleaned.slice(2))) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith("0") && cleaned.length === 11 && /^[6-9]/.test(cleaned.slice(1))) {
    cleaned = cleaned.slice(1);
  }
  return cleaned;
}

export const BookingEnquiryItemSchema = z.object({
  serviceId: z.string().min(1, "serviceId is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").default(1),
  serviceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "serviceDate must be YYYY-MM-DD").optional(),
});

export const CreateBookingEnquirySchema = z.object({
  hotelId: z.string().min(1, "Hotel selection is required"),
  roomId: z.string().min(1, "Room category is required"),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "checkInDate must be YYYY-MM-DD"),
  checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "checkOutDate must be YYYY-MM-DD"),
  adults: z.number().int().min(1, "At least 1 adult required").default(2),
  children: z.number().int().min(0).default(0),
  roomCount: z.number().int().min(1, "At least 1 room required").default(1),
  guestName: z.string().trim().min(2, "Guest full name is required"),
  guestEmail: z.string().trim().email("Valid guest email is required").toLowerCase(),
  guestPhone: z
    .string()
    .trim()
    .transform(normalizePhoneNumber)
    .refine(
      (val) => /^[6-9]\d{9}$/.test(val) || /^\+?[1-9]\d{9,14}$/.test(val),
      {
        message: "Valid mobile number required (e.g. 9876543210, 08957798493, or +91 8957798493)",
      }
    ),
  whatsappNumber: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? normalizePhoneNumber(val) : val)),
  selectedServices: z.array(BookingEnquiryItemSchema).optional().default([]),
  specialRequests: z.string().trim().max(500).optional(),
});

export type CreateBookingEnquiryInput = z.infer<typeof CreateBookingEnquirySchema>;
