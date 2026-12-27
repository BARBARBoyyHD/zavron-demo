/**
 * Domain types mirroring spec.md §12. Persisted in localStorage by `store.ts`.
 */

export type Role = "ADMIN" | "BOOKING_STAFF" | "CONTENT_EDITOR";
export type PublishStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type PageStatus = "DRAFT" | "PUBLISHED";
export type BookingStatus =
  | "PENDING"
  | "CONTACTED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";
export type PaymentStatus = "UNPAID" | "PARTIALLY_PAID" | "PAID" | "REFUNDED";
export type PaymentMethod = "BANK_TRANSFER" | "CASH" | "OTHER";
export type InquiryStatus = "NEW" | "READ" | "RESOLVED";

export interface User {
  id: string;
  name: string;
  email: string;
  /** Demo-only credential. Never a real password; clearly labelled in the login screen. */
  password: string;
  role: Role;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Media {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  altText: string;
  uploadedByUserId: string | null;
  createdAt: string;
}

export interface PlaceToVisit {
  name: string;
  description: string;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  region: string;
  shortDescription: string;
  description: string;
  coverUrl: string;
  galleryUrls: string[];
  highlights: string[];
  placesToVisit: PlaceToVisit[];
  isFeatured: boolean;
  status: PublishStatus;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  title: string;
  description: string;
}

export interface TravelPackage {
  id: string;
  destinationId: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  coverUrl: string;
  galleryUrls: string[];
  durationDays: number;
  durationNights: number;
  /** Integer rupiah. `null` means "Contact for pricing". */
  pricePerPerson: number | null;
  currency: "IDR";
  minTravelers: number;
  maxTravelers: number;
  includedServices: string[];
  excludedServices: string[];
  importantInformation: string;
  itinerary: ItineraryDay[];
  isFeatured: boolean;
  status: PublishStatus;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  reference: string;
  customerId: string;
  destinationId: string;
  packageId: string | null;
  /** Snapshots so later CMS edits never alter historical bookings. */
  destinationNameSnapshot: string;
  packageNameSnapshot: string | null;
  travelDate: string;
  travelerCount: number;
  pricePerPersonSnapshot: number | null;
  currency: "IDR";
  estimatedTotal: number | null;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  customerNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingStatusHistory {
  id: string;
  bookingId: string;
  previousStatus: BookingStatus | null;
  newStatus: BookingStatus;
  changedByUserId: string | null;
  createdAt: string;
}

export interface BookingNote {
  id: string;
  bookingId: string;
  authorUserId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: "IDR";
  method: PaymentMethod;
  externalReference: string;
  paymentDate: string;
  status: "VALID" | "REFUNDED";
  recordedByUserId: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: PageStatus;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface HomepageContent {
  hero: {
    headline: string;
    supportingText: string;
    backgroundImageUrl: string;
    ctaLabel: string;
    ctaHref: string;
  };
  about: {
    heading: string;
    description: string;
    imageUrl: string;
    ctaLabel: string;
    ctaHref: string;
  };
  featuredDestinationIds: string[];
  featuredPackageIds: string[];
  footer: {
    email: string;
    whatsapp: string;
    address: string;
    socialLinks: SocialLink[];
  };
  updatedAt: string;
  publishedAt: string | null;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  timeZone: string;
  contactEmail: string;
  whatsapp: string;
  address: string;
  socialLinks: SocialLink[];
  bookingNotificationEmail: string;
  minAdvanceBookingDays: number;
  bookingInstructions: string;
  bookingRequestsEnabled: boolean;
  seoTitle: string;
  seoDescription: string;
  emailNotificationsEnabled: boolean;
  staffNotificationRecipient: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorUserId: string | null;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, string | number | boolean | null>;
  createdAt: string;
}

export interface DemoData {
  version: number;
  destinations: Destination[];
  packages: TravelPackage[];
  customers: Customer[];
  bookings: Booking[];
  statusHistory: BookingStatusHistory[];
  bookingNotes: BookingNote[];
  payments: Payment[];
  media: Media[];
  contentPages: ContentPage[];
  homepage: {
    draft: HomepageContent;
    published: HomepageContent;
  };
  settings: SiteSettings;
  inquiries: ContactInquiry[];
  users: User[];
  auditLogs: AuditLog[];
}

export interface BookingInput {
  destinationId: string;
  packageId: string | null;
  travelDate: string;
  travelerCount: number;
  fullName: string;
  email: string;
  phone: string;
  notes: string;
}
