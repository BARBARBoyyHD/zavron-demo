"use client";

import { useSyncExternalStore } from "react";
import {
  calculateEstimatedTotal,
  canTransition,
  derivePaymentStatus,
  generateBookingReference,
} from "./booking";
import { normalizeEmail, normalizePhone, slugify } from "./format";
import { createSeedData, STORE_VERSION } from "./seed";
import type {
  AuditLog,
  Booking,
  BookingInput,
  BookingStatus,
  ContentPage,
  DemoData,
  Destination,
  Media,
  SiteSettings,
  TravelPackage,
  User,
} from "./types";
import type {
  ContactInput,
  CustomerInput,
  DestinationInput,
  HomepageInput,
  PackageInput,
  PaymentInput,
  SettingsInput,
  UserInput,
} from "./validation";

const STORAGE_KEY = `lantara-travel:demo:v${STORE_VERSION}`;

export interface Actor {
  userId: string | null;
  name: string;
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

const newId = (prefix: string): string => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

// ---------------------------------------------------------------------------
// Store internals
// ---------------------------------------------------------------------------

let serverSnapshot: DemoData | null = null;
let clientSnapshot: DemoData | null = null;
const listeners = new Set<() => void>();
let storageBound = false;

function seed(): DemoData {
  return createSeedData();
}

function getServerSnapshot(): DemoData {
  serverSnapshot ??= seed();
  return serverSnapshot;
}

function isDemoData(value: unknown): value is DemoData {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<DemoData>;
  return (
    data.version === STORE_VERSION &&
    Array.isArray(data.destinations) &&
    Array.isArray(data.packages) &&
    Array.isArray(data.bookings) &&
    Array.isArray(data.users)
  );
}

function readStorage(): DemoData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isDemoData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStorage(data: DemoData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Quota exceeded or storage disabled — keep the in-memory state usable.
  }
}

function notify(): void {
  for (const listener of listeners) listener();
}

function bindStorage(): void {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    clientSnapshot = readStorage() ?? seed();
    notify();
  });
}

/** Current data (client cache, seeded on first access). Safe to call in event handlers. */
export function getData(): DemoData {
  if (typeof window === "undefined") return getServerSnapshot();
  bindStorage();
  if (!clientSnapshot) {
    const stored = readStorage();
    clientSnapshot = stored ?? seed();
    if (!stored) writeStorage(clientSnapshot);
  }
  return clientSnapshot;
}

function mutate<T>(fn: (draft: DemoData) => T): T {
  const draft = structuredClone(getData());
  const result = fn(draft);
  clientSnapshot = draft;
  writeStorage(draft);
  notify();
  return result;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Reactive access to the whole demo store. Server + first hydration render use the seed. */
export function useDemoData(): DemoData {
  return useSyncExternalStore(subscribe, getData, getServerSnapshot);
}

function audit(
  draft: DemoData,
  actor: Actor,
  action: string,
  entityType: string,
  entityId: string,
  metadata: AuditLog["metadata"] = {},
): void {
  draft.auditLogs.unshift({
    id: newId("audit"),
    actorUserId: actor.userId,
    actorName: actor.name,
    action,
    entityType,
    entityId,
    metadata,
    createdAt: new Date().toISOString(),
  });
}

const slugTaken = (items: Array<{ id: string; slug: string }>, slug: string, id?: string) =>
  items.some((item) => item.slug === slug && item.id !== id);

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export const store = {
  /** Demo-only credential check. Never used in production. */
  findUserForLogin(email: string, password: string): User | null {
    const user = getData().users.find((u) => u.email === email);
    if (!user || user.password !== password) return null;
    return user;
  },

  recordLogin(actor: Actor): void {
    mutate((draft) => {
      const user = draft.users.find((u) => u.id === actor.userId);
      if (user) {
        user.lastLoginAt = new Date().toISOString();
      }
      audit(draft, actor, "auth.login", "user", actor.userId ?? "unknown", {});
    });
  },

  recordLogout(actor: Actor): void {
    mutate((draft) => {
      audit(draft, actor, "auth.logout", "user", actor.userId ?? "unknown", {});
    });
  },

  resetDemo(actor: Actor): void {
    const fresh = seed();
    fresh.auditLogs.unshift({
      id: newId("audit"),
      actorUserId: actor.userId,
      actorName: actor.name,
      action: "demo.reset",
      entityType: "demo",
      entityId: "store",
      metadata: {},
      createdAt: new Date().toISOString(),
    });
    clientSnapshot = fresh;
    writeStorage(fresh);
    notify();
  },

  createBooking(input: BookingInput): ActionResult<Booking> {
    return mutate((draft) => {
      const destination = draft.destinations.find((d) => d.id === input.destinationId);
      if (!destination || destination.status !== "PUBLISHED") {
        return { ok: false, error: "That destination is not available for booking." };
      }
      const pkg = input.packageId
        ? (draft.packages.find((p) => p.id === input.packageId) ?? null)
        : null;
      if (input.packageId && (!pkg || pkg.status !== "PUBLISHED")) {
        return { ok: false, error: "That package is not available for booking." };
      }
      if (pkg && pkg.destinationId !== destination.id) {
        return { ok: false, error: "The selected package does not belong to that destination." };
      }
      if (pkg && (input.travelerCount < pkg.minTravelers || input.travelerCount > pkg.maxTravelers)) {
        return {
          ok: false,
          error: `This package accepts ${pkg.minTravelers}–${pkg.maxTravelers} travelers.`,
        };
      }

      const email = normalizeEmail(input.email);
      const phone = normalizePhone(input.phone);
      let customer = draft.customers.find((c) => c.email === email);
      const timestamp = new Date().toISOString();
      if (!customer) {
        customer = {
          id: newId("cust"),
          fullName: input.fullName.trim(),
          email,
          phone,
          createdAt: timestamp,
          updatedAt: timestamp,
        };
        draft.customers.push(customer);
      }

      const booking: Booking = {
        id: newId("bkg"),
        reference: generateBookingReference(draft.bookings.map((b) => b.reference)),
        customerId: customer.id,
        destinationId: destination.id,
        packageId: pkg?.id ?? null,
        destinationNameSnapshot: destination.name,
        packageNameSnapshot: pkg?.name ?? null,
        travelDate: input.travelDate,
        travelerCount: input.travelerCount,
        pricePerPersonSnapshot: pkg?.pricePerPerson ?? null,
        currency: "IDR",
        estimatedTotal: calculateEstimatedTotal(pkg, input.travelerCount),
        bookingStatus: "PENDING",
        paymentStatus: "UNPAID",
        customerNotes: input.notes.trim(),
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      draft.bookings.unshift(booking);
      draft.statusHistory.push({
        id: newId("hist"),
        bookingId: booking.id,
        previousStatus: null,
        newStatus: "PENDING",
        changedByUserId: null,
        createdAt: timestamp,
      });
      audit(draft, { userId: null, name: customer.fullName }, "booking.created", "booking", booking.id, {
        reference: booking.reference,
      });
      return { ok: true, data: booking };
    });
  },

  updateBookingStatus(bookingId: string, newStatus: BookingStatus, actor: Actor): ActionResult {
    return mutate((draft) => {
      const booking = draft.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, error: "Booking not found." };
      if (booking.bookingStatus === newStatus) return { ok: false, error: "Status is unchanged." };
      if (!canTransition(booking.bookingStatus, newStatus)) {
        return { ok: false, error: `Cannot move a ${booking.bookingStatus} booking to ${newStatus}.` };
      }
      const previous = booking.bookingStatus;
      booking.bookingStatus = newStatus;
      booking.updatedAt = new Date().toISOString();
      draft.statusHistory.push({
        id: newId("hist"),
        bookingId,
        previousStatus: previous,
        newStatus,
        changedByUserId: actor.userId,
        createdAt: booking.updatedAt,
      });
      audit(draft, actor, "booking.status_changed", "booking", bookingId, {
        reference: booking.reference,
        from: previous,
        to: newStatus,
      });
      return { ok: true };
    });
  },

  addBookingNote(bookingId: string, content: string, actor: Actor): ActionResult {
    const trimmed = content.trim();
    if (!trimmed) return { ok: false, error: "Note cannot be empty." };
    return mutate((draft) => {
      if (!draft.bookings.some((b) => b.id === bookingId)) {
        return { ok: false, error: "Booking not found." };
      }
      const timestamp = new Date().toISOString();
      draft.bookingNotes.unshift({
        id: newId("note"),
        bookingId,
        authorUserId: actor.userId ?? "unknown",
        content: trimmed,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      return { ok: true };
    });
  },

  recordPayment(bookingId: string, input: PaymentInput, actor: Actor): ActionResult {
    return mutate((draft) => {
      const booking = draft.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, error: "Booking not found." };
      if (input.amount <= 0) return { ok: false, error: "Amount must be greater than 0." };
      const timestamp = new Date().toISOString();
      draft.payments.unshift({
        id: newId("pay"),
        bookingId,
        amount: Math.round(input.amount),
        currency: "IDR",
        method: input.method,
        externalReference: input.externalReference?.trim() ?? "",
        paymentDate: input.paymentDate,
        status: "VALID",
        recordedByUserId: actor.userId ?? "unknown",
        notes: input.notes?.trim() ?? "",
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      booking.paymentStatus = derivePaymentStatus(booking, draft.payments);
      booking.updatedAt = timestamp;
      audit(draft, actor, "payment.recorded", "booking", bookingId, {
        reference: booking.reference,
        amount: Math.round(input.amount),
        method: input.method,
      });
      return { ok: true };
    });
  },

  refundPayment(paymentId: string, actor: Actor): ActionResult {
    if (actor.userId !== "usr-admin" && !actor.userId) {
      return { ok: false, error: "Only an administrator can record refunds." };
    }
    return mutate((draft) => {
      const payment = draft.payments.find((p) => p.id === paymentId);
      if (!payment) return { ok: false, error: "Payment not found." };
      if (payment.status === "REFUNDED") return { ok: false, error: "Already refunded." };
      payment.status = "REFUNDED";
      payment.updatedAt = new Date().toISOString();
      const booking = draft.bookings.find((b) => b.id === payment.bookingId);
      if (booking) {
        booking.paymentStatus = derivePaymentStatus(booking, draft.payments);
        booking.updatedAt = payment.updatedAt;
      }
      audit(draft, actor, "payment.refunded", "booking", payment.bookingId, {
        amount: payment.amount,
      });
      return { ok: true };
    });
  },

  updateCustomer(customerId: string, input: CustomerInput, actor: Actor): ActionResult {
    return mutate((draft) => {
      const customer = draft.customers.find((c) => c.id === customerId);
      if (!customer) return { ok: false, error: "Customer not found." };
      const email = normalizeEmail(input.email);
      if (draft.customers.some((c) => c.id !== customerId && c.email === email)) {
        return { ok: false, error: "Another customer already uses that email." };
      }
      customer.fullName = input.fullName.trim();
      customer.email = email;
      customer.phone = normalizePhone(input.phone);
      customer.updatedAt = new Date().toISOString();
      audit(draft, actor, "customer.updated", "customer", customerId, {});
      return { ok: true };
    });
  },

  saveDestination(input: DestinationInput, id: string | null, actor: Actor): ActionResult<Destination> {
    return mutate((draft) => {
      if (slugTaken(draft.destinations, input.slug, id ?? undefined)) {
        return { ok: false, error: "That slug is already used by another destination." };
      }
      const timestamp = new Date().toISOString();
      const payload = {
        ...input,
        slug: slugify(input.slug) || input.slug,
        seoTitle: input.seoTitle || input.name,
        seoDescription: input.seoDescription || input.shortDescription,
        updatedAt: timestamp,
      };
      if (id) {
        const existing = draft.destinations.find((d) => d.id === id);
        if (!existing) return { ok: false, error: "Destination not found." };
        Object.assign(existing, payload);
        audit(draft, actor, "destination.updated", "destination", id, { name: existing.name });
        return { ok: true, data: existing };
      }
      const created: Destination = {
        id: newId("dest"),
        ...payload,
        createdAt: timestamp,
      };
      draft.destinations.push(created);
      audit(draft, actor, "destination.created", "destination", created.id, { name: created.name });
      return { ok: true, data: created };
    });
  },

  archiveDestination(id: string, actor: Actor): ActionResult {
    return mutate((draft) => {
      const destination = draft.destinations.find((d) => d.id === id);
      if (!destination) return { ok: false, error: "Destination not found." };
      destination.status = "ARCHIVED";
      destination.updatedAt = new Date().toISOString();
      audit(draft, actor, "destination.archived", "destination", id, { name: destination.name });
      return { ok: true };
    });
  },

  deleteDestination(id: string, actor: Actor): ActionResult {
    return mutate((draft) => {
      if (draft.bookings.some((b) => b.destinationId === id)) {
        return {
          ok: false,
          error: "This destination has bookings. Archive it instead so history stays intact.",
        };
      }
      if (draft.packages.some((p) => p.destinationId === id)) {
        return { ok: false, error: "Remove or move its packages before deleting." };
      }
      const destination = draft.destinations.find((d) => d.id === id);
      if (!destination) return { ok: false, error: "Destination not found." };
      draft.destinations = draft.destinations.filter((d) => d.id !== id);
      audit(draft, actor, "destination.deleted", "destination", id, { name: destination.name });
      return { ok: true };
    });
  },

  savePackage(input: PackageInput, id: string | null, actor: Actor): ActionResult<TravelPackage> {
    return mutate((draft) => {
      if (slugTaken(draft.packages, input.slug, id ?? undefined)) {
        return { ok: false, error: "That slug is already used by another package." };
      }
      if (!draft.destinations.some((d) => d.id === input.destinationId)) {
        return { ok: false, error: "Choose a valid destination." };
      }
      const timestamp = new Date().toISOString();
      const itinerary = [...input.itinerary]
        .sort((a, b) => a.dayNumber - b.dayNumber)
        .map((day, index) => ({ ...day, dayNumber: index + 1 }));
      const payload = {
        ...input,
        currency: "IDR" as const,
        slug: slugify(input.slug) || input.slug,
        itinerary,
        seoTitle: input.seoTitle || input.name,
        seoDescription: input.seoDescription || input.shortDescription,
        updatedAt: timestamp,
      };
      if (id) {
        const existing = draft.packages.find((p) => p.id === id);
        if (!existing) return { ok: false, error: "Package not found." };
        Object.assign(existing, payload);
        audit(draft, actor, "package.updated", "package", id, { name: existing.name });
        return { ok: true, data: existing };
      }
      const created: TravelPackage = { id: newId("pkg"), ...payload, createdAt: timestamp };
      draft.packages.push(created);
      audit(draft, actor, "package.created", "package", created.id, { name: created.name });
      return { ok: true, data: created };
    });
  },

  archivePackage(id: string, actor: Actor): ActionResult {
    return mutate((draft) => {
      const pkg = draft.packages.find((p) => p.id === id);
      if (!pkg) return { ok: false, error: "Package not found." };
      pkg.status = "ARCHIVED";
      pkg.updatedAt = new Date().toISOString();
      audit(draft, actor, "package.archived", "package", id, { name: pkg.name });
      return { ok: true };
    });
  },

  deletePackage(id: string, actor: Actor): ActionResult {
    return mutate((draft) => {
      if (draft.bookings.some((b) => b.packageId === id)) {
        return { ok: false, error: "This package has bookings. Archive it instead." };
      }
      const pkg = draft.packages.find((p) => p.id === id);
      if (!pkg) return { ok: false, error: "Package not found." };
      draft.packages = draft.packages.filter((p) => p.id !== id);
      audit(draft, actor, "package.deleted", "package", id, { name: pkg.name });
      return { ok: true };
    });
  },

  saveHomepageDraft(input: HomepageInput, actor: Actor): ActionResult {
    return mutate((draft) => {
      draft.homepage.draft = {
        ...input,
        updatedAt: new Date().toISOString(),
        publishedAt: draft.homepage.published.publishedAt,
      };
      audit(draft, actor, "homepage.draft_saved", "homepage", "homepage", {});
      return { ok: true };
    });
  },

  publishHomepage(actor: Actor): ActionResult {
    return mutate((draft) => {
      const timestamp = new Date().toISOString();
      draft.homepage.published = {
        ...structuredClone(draft.homepage.draft),
        publishedAt: timestamp,
        updatedAt: timestamp,
      };
      audit(draft, actor, "homepage.published", "homepage", "homepage", {});
      return { ok: true };
    });
  },

  discardHomepageDraft(actor: Actor): ActionResult {
    return mutate((draft) => {
      draft.homepage.draft = structuredClone(draft.homepage.published);
      audit(draft, actor, "homepage.draft_discarded", "homepage", "homepage", {});
      return { ok: true };
    });
  },

  saveContentPage(
    input: Omit<ContentPage, "id" | "createdAt" | "updatedAt" | "publishedAt">,
    id: string | null,
    actor: Actor,
  ): ActionResult<ContentPage> {
    return mutate((draft) => {
      if (slugTaken(draft.contentPages, input.slug, id ?? undefined)) {
        return { ok: false, error: "That slug is already used by another page." };
      }
      const timestamp = new Date().toISOString();
      if (id) {
        const page = draft.contentPages.find((p) => p.id === id);
        if (!page) return { ok: false, error: "Page not found." };
        const wasPublished = page.status === "PUBLISHED";
        Object.assign(page, input, {
          updatedAt: timestamp,
          publishedAt: input.status === "PUBLISHED" ? (wasPublished ? page.publishedAt : timestamp) : page.publishedAt,
        });
        audit(draft, actor, input.status === "PUBLISHED" ? "page.published" : "page.updated", "page", id, {
          slug: page.slug,
        });
        return { ok: true, data: page };
      }
      const created: ContentPage = {
        id: newId("page"),
        ...input,
        createdAt: timestamp,
        updatedAt: timestamp,
        publishedAt: input.status === "PUBLISHED" ? timestamp : null,
      };
      draft.contentPages.push(created);
      audit(draft, actor, "page.created", "page", created.id, { slug: created.slug });
      return { ok: true, data: created };
    });
  },

  deleteContentPage(id: string, actor: Actor): ActionResult {
    return mutate((draft) => {
      const page = draft.contentPages.find((p) => p.id === id);
      if (!page) return { ok: false, error: "Page not found." };
      if (page.slug === "about") return { ok: false, error: "The About page is required by the site." };
      draft.contentPages = draft.contentPages.filter((p) => p.id !== id);
      audit(draft, actor, "page.deleted", "page", id, { slug: page.slug });
      return { ok: true };
    });
  },

  addMedia(
    input: { url: string; altText: string; fileName: string; mimeType: string; size: number },
    actor: Actor,
  ): ActionResult<Media> {
    return mutate((draft) => {
      const media: Media = {
        id: newId("media"),
        url: input.url,
        fileName: input.fileName,
        mimeType: input.mimeType,
        size: input.size,
        altText: input.altText.trim(),
        uploadedByUserId: actor.userId,
        createdAt: new Date().toISOString(),
      };
      draft.media.unshift(media);
      audit(draft, actor, "media.added", "media", media.id, { fileName: media.fileName });
      return { ok: true, data: media };
    });
  },

  updateMediaAlt(id: string, altText: string, actor: Actor): ActionResult {
    return mutate((draft) => {
      const media = draft.media.find((m) => m.id === id);
      if (!media) return { ok: false, error: "Media not found." };
      media.altText = altText.trim();
      audit(draft, actor, "media.alt_updated", "media", id, {});
      return { ok: true };
    });
  },

  deleteMedia(id: string, actor: Actor): ActionResult {
    return mutate((draft) => {
      const media = draft.media.find((m) => m.id === id);
      if (!media) return { ok: false, error: "Media not found." };
      const referenced =
        draft.destinations.some((d) => d.coverUrl === media.url || d.galleryUrls.includes(media.url)) ||
        draft.packages.some((p) => p.coverUrl === media.url || p.galleryUrls.includes(media.url)) ||
        draft.homepage.published.hero.backgroundImageUrl === media.url ||
        draft.homepage.published.about.imageUrl === media.url;
      if (referenced) {
        return { ok: false, error: "This image is used by published content. Remove those references first." };
      }
      draft.media = draft.media.filter((m) => m.id !== id);
      audit(draft, actor, "media.deleted", "media", id, { fileName: media.fileName });
      return { ok: true };
    });
  },

  saveUser(input: UserInput, id: string | null, actor: Actor): ActionResult<User> {
    return mutate((draft) => {
      const email = normalizeEmail(input.email);
      if (draft.users.some((u) => u.id !== id && u.email === email)) {
        return { ok: false, error: "That email is already registered." };
      }
      const timestamp = new Date().toISOString();
      if (id) {
        const user = draft.users.find((u) => u.id === id);
        if (!user) return { ok: false, error: "User not found." };
        const activeAdmins = draft.users.filter((u) => u.role === "ADMIN" && u.isActive);
        const isLastAdmin = user.role === "ADMIN" && user.isActive && activeAdmins.length === 1;
        if (isLastAdmin && (input.role !== "ADMIN" || !input.isActive)) {
          return { ok: false, error: "You cannot demote or deactivate the last active administrator." };
        }
        user.name = input.name.trim();
        user.email = email;
        user.role = input.role;
        user.isActive = input.isActive;
        if (input.password) user.password = input.password;
        user.updatedAt = timestamp;
        audit(draft, actor, "user.updated", "user", id, { role: input.role, isActive: input.isActive });
        return { ok: true, data: user };
      }
      if (!input.password) return { ok: false, error: "Set an initial password for the new account." };
      const created: User = {
        id: newId("usr"),
        name: input.name.trim(),
        email,
        password: input.password,
        role: input.role,
        isActive: input.isActive,
        lastLoginAt: null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      draft.users.push(created);
      audit(draft, actor, "user.created", "user", created.id, { role: created.role });
      return { ok: true, data: created };
    });
  },

  toggleUserActive(id: string, actor: Actor): ActionResult {
    return mutate((draft) => {
      const user = draft.users.find((u) => u.id === id);
      if (!user) return { ok: false, error: "User not found." };
      const activeAdmins = draft.users.filter((u) => u.role === "ADMIN" && u.isActive);
      if (user.isActive && user.role === "ADMIN" && activeAdmins.length === 1) {
        return { ok: false, error: "You cannot deactivate the last active administrator." };
      }
      user.isActive = !user.isActive;
      user.updatedAt = new Date().toISOString();
      audit(draft, actor, "user.deactivated", "user", id, { active: user.isActive });
      return { ok: true };
    });
  },

  saveSettings(input: SettingsInput, actor: Actor): ActionResult {
    return mutate((draft) => {
      const next: SiteSettings = { ...input };
      draft.settings = next;
      audit(draft, actor, "settings.updated", "settings", "site", { changed: "site settings" });
      return { ok: true };
    });
  },

  createInquiry(input: ContactInput): ActionResult {
    return mutate((draft) => {
      const timestamp = new Date().toISOString();
      draft.inquiries.unshift({
        id: newId("inq"),
        name: input.name.trim(),
        email: normalizeEmail(input.email),
        subject: input.subject.trim(),
        message: input.message.trim(),
        status: "NEW",
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      return { ok: true };
    });
  },

  setInquiryStatus(id: string, status: "NEW" | "READ" | "RESOLVED", actor: Actor): ActionResult {
    return mutate((draft) => {
      const inquiry = draft.inquiries.find((i) => i.id === id);
      if (!inquiry) return { ok: false, error: "Inquiry not found." };
      inquiry.status = status;
      inquiry.updatedAt = new Date().toISOString();
      audit(draft, actor, "inquiry.status_changed", "inquiry", id, { status });
      return { ok: true };
    });
  },
};

export type { ContentPage };
