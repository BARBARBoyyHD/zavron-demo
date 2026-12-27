import { z } from "zod";
import { todayISO } from "./format";

const trimmed = (min: number, max: number, label = "This field") =>
  z
    .string()
    .trim()
    .min(min, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

export const phoneSchema = z
  .string()
  .trim()
  .min(1, "WhatsApp number is required")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 9 && digits.length <= 15;
  }, "Enter a valid phone number, e.g. 0812 3456 7890");

export const loginSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const bookingFormSchema = z.object({
  destinationId: z.string().min(1, "Choose a destination"),
  packageId: z.string().nullable(),
  travelDate: z
    .string()
    .min(1, "Choose a travel date")
    .refine((value) => value >= todayISO(), "Travel date cannot be in the past"),
  travelerCount: z
    .number({ error: "Enter the number of travelers" })
    .int("Travelers must be a whole number")
    .min(1, "At least 1 traveler"),
  fullName: trimmed(2, 100, "Full name"),
  email: z.email("Enter a valid email address").trim(),
  phone: phoneSchema,
  notes: z.string().trim().max(500, "Notes must be at most 500 characters").optional().default(""),
});
export type BookingFormInput = z.output<typeof bookingFormSchema>;
export type BookingFormValues = z.input<typeof bookingFormSchema>;

export const contactSchema = z.object({
  name: trimmed(2, 100, "Name"),
  email: z.email("Enter a valid email address").trim(),
  subject: trimmed(3, 120, "Subject"),
  message: trimmed(10, 2000, "Message"),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const paymentSchema = z.object({
  amount: z
    .number({ error: "Enter an amount" })
    .int("Use whole rupiah")
    .positive("Amount must be greater than 0"),
  paymentDate: z
    .string()
    .min(1, "Choose a payment date")
    .refine((value) => value <= todayISO(), "Payment date cannot be in the future"),
  method: z.enum(["BANK_TRANSFER", "CASH", "OTHER"]),
  externalReference: z.string().trim().max(80).optional().default(""),
  notes: z.string().trim().max(300).optional().default(""),
});
export type PaymentInput = z.output<typeof paymentSchema>;
export type PaymentInputValues = z.input<typeof paymentSchema>;

export const customerSchema = z.object({
  fullName: trimmed(2, 100, "Full name"),
  email: z.email("Enter a valid email address").trim(),
  phone: phoneSchema,
});
export type CustomerInput = z.infer<typeof customerSchema>;

const publishStatus = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

export const destinationSchema = z.object({
  name: trimmed(2, 80, "Name"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  region: trimmed(2, 80, "Region"),
  shortDescription: trimmed(10, 180, "Short description"),
  description: trimmed(20, 5000, "Description"),
  coverUrl: z.string().trim().min(1, "Cover image is required"),
  galleryUrls: z.array(z.string().trim().min(1)).default([]),
  highlights: z.array(z.string().trim().min(1)).default([]),
  placesToVisit: z
    .array(z.object({ name: trimmed(1, 80, "Place name"), description: z.string().trim().max(400) }))
    .default([]),
  isFeatured: z.boolean().default(false),
  status: publishStatus,
  seoTitle: z.string().trim().max(70).default(""),
  seoDescription: z.string().trim().max(160).default(""),
});
export type DestinationInput = z.infer<typeof destinationSchema>;

export const itineraryDaySchema = z.object({
  id: z.string(),
  dayNumber: z.number().int().min(1),
  title: trimmed(2, 100, "Day title"),
  description: z.string().trim().max(1000).default(""),
});

export const packageSchema = z
  .object({
    destinationId: z.string().min(1, "Choose a destination"),
    name: trimmed(2, 100, "Package name"),
    slug: z
      .string()
      .trim()
      .min(1, "Slug is required")
      .max(90)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
    shortDescription: trimmed(10, 180, "Short description"),
    description: trimmed(20, 5000, "Description"),
    coverUrl: z.string().trim().min(1, "Cover image is required"),
    galleryUrls: z.array(z.string().trim().min(1)).default([]),
    durationDays: z.number({ error: "Enter duration" }).int().min(1, "At least 1 day").max(60),
    durationNights: z.number({ error: "Enter duration" }).int().min(0, "Cannot be negative").max(59),
    pricePerPerson: z
      .number({ error: "Enter a price, or leave empty for 'Contact for pricing'" })
      .int("Use whole rupiah")
      .min(0, "Price cannot be negative")
      .nullable(),
    minTravelers: z.number().int().min(1, "At least 1 traveler").max(100),
    maxTravelers: z.number().int().min(1, "At least 1 traveler").max(200),
    includedServices: z.array(z.string().trim().min(1)).default([]),
    excludedServices: z.array(z.string().trim().min(1)).default([]),
    importantInformation: z.string().trim().max(2000).default(""),
    itinerary: z.array(itineraryDaySchema).default([]),
    isFeatured: z.boolean().default(false),
    status: publishStatus,
    seoTitle: z.string().trim().max(70).default(""),
    seoDescription: z.string().trim().max(160).default(""),
  })
  .refine((value) => value.maxTravelers >= value.minTravelers, {
    message: "Maximum travelers must be at least the minimum",
    path: ["maxTravelers"],
  });
export type PackageInput = z.infer<typeof packageSchema>;

export const contentPageSchema = z.object({
  title: trimmed(2, 120, "Title"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  content: trimmed(20, 20000, "Content"),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  seoTitle: z.string().trim().max(70).default(""),
  seoDescription: z.string().trim().max(160).default(""),
});
export type ContentPageInput = z.infer<typeof contentPageSchema>;

export const homepageSchema = z.object({
  hero: z.object({
    headline: trimmed(6, 120, "Headline"),
    supportingText: trimmed(10, 300, "Supporting text"),
    backgroundImageUrl: z.string().trim().min(1, "Background image is required"),
    ctaLabel: trimmed(2, 40, "Button label"),
    ctaHref: trimmed(1, 200, "Button link"),
  }),
  about: z.object({
    heading: trimmed(2, 120, "Heading"),
    description: trimmed(20, 1200, "Description"),
    imageUrl: z.string().trim().min(1, "Image is required"),
    ctaLabel: trimmed(2, 40, "Button label"),
    ctaHref: trimmed(1, 200, "Button link"),
  }),
  featuredDestinationIds: z.array(z.string()).default([]),
  featuredPackageIds: z.array(z.string()).default([]),
  footer: z.object({
    email: z.email("Enter a valid email").trim(),
    whatsapp: phoneSchema,
    address: trimmed(4, 200, "Address"),
    socialLinks: z.array(z.object({ label: trimmed(1, 30, "Label"), url: z.url("Enter a valid URL") })).default([]),
  }),
});
export type HomepageInput = z.infer<typeof homepageSchema>;

export const settingsSchema = z.object({
  brandName: trimmed(2, 60, "Brand name"),
  tagline: trimmed(2, 120, "Tagline"),
  timeZone: trimmed(2, 60, "Time zone"),
  contactEmail: z.email("Enter a valid email").trim(),
  whatsapp: phoneSchema,
  address: trimmed(4, 200, "Address"),
  socialLinks: z.array(z.object({ label: trimmed(1, 30, "Label"), url: z.url("Enter a valid URL") })).default([]),
  bookingNotificationEmail: z.email("Enter a valid email").trim(),
  minAdvanceBookingDays: z.number().int().min(0).max(365),
  bookingInstructions: z.string().trim().max(2000).default(""),
  bookingRequestsEnabled: z.boolean(),
  seoTitle: trimmed(2, 70, "Default title"),
  seoDescription: trimmed(10, 160, "Default description"),
  emailNotificationsEnabled: z.boolean(),
  staffNotificationRecipient: z.email("Enter a valid email").trim(),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

export const userSchema = z.object({
  name: trimmed(2, 80, "Name"),
  email: z.email("Enter a valid email").trim(),
  role: z.enum(["ADMIN", "BOOKING_STAFF", "CONTENT_EDITOR"]),
  isActive: z.boolean(),
  password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal("")),
});
export type UserInput = z.output<typeof userSchema>;
export type UserInputValues = z.input<typeof userSchema>;

export type DestinationInputValues = z.input<typeof destinationSchema>;
export type PackageInputValues = z.input<typeof packageSchema>;
export type ContentPageInputValues = z.input<typeof contentPageSchema>;
export type HomepageInputValues = z.input<typeof homepageSchema>;
export type SettingsInputValues = z.input<typeof settingsSchema>;
export type CustomerInputValues = z.input<typeof customerSchema>;

/** Flattens Zod issues into the first message per top-level field, for inline form display. */
export function validationErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
