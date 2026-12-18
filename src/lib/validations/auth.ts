import { z } from "zod";
import { normalizePhoneNumber } from "./booking";

export const RegisterInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name must not exceed 80 characters"),
    email: z
      .string()
      .trim()
      .email("Please provide a valid email address")
      .toLowerCase(),
    phone: z
      .string()
      .trim()
      .transform(normalizePhoneNumber)
      .refine(
        (val) => /^[6-9]\d{9}$/.test(val) || /^\+?[1-9]\d{9,14}$/.test(val),
        {
          message: "Please enter a valid mobile number (e.g. 9876543210, 08957798493, or +91 8957798493)",
        }
      ),
    whatsappNumber: z
      .string()
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? normalizePhoneNumber(val) : val)),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(72, "Password must not exceed 72 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof RegisterInputSchema>;

export const LoginInputSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof LoginInputSchema>;

export const ProfileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must not exceed 80 characters")
    .optional(),
  phone: z
    .string()
    .trim()
    .transform(normalizePhoneNumber)
    .refine(
      (val) => /^[6-9]\d{9}$/.test(val) || /^\+?[1-9]\d{9,14}$/.test(val),
      {
        message: "Please enter a valid mobile number (e.g. 9876543210, 08957798493, or +91 8957798493)",
      }
    )
    .optional(),
  whatsappNumber: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? normalizePhoneNumber(val) : val)),
});

export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;
