"use client";

import { useSyncExternalStore } from "react";
import { store, type Actor } from "./store";
import type { Role } from "./types";

export interface Session {
  userId: string;
  name: string;
  email: string;
  role: Role;
  loggedInAt: string;
}

const SESSION_KEY = "lantara-travel:demo:session";

export type AdminArea =
  | "dashboard"
  | "bookings"
  | "customers"
  | "destinations"
  | "packages"
  | "content"
  | "media"
  | "users"
  | "settings"
  | "audit";

/** Role → admin areas allowed (spec.md §6, §8–§11). */
export const ROLE_ACCESS: Record<Role, AdminArea[]> = {
  ADMIN: [
    "dashboard",
    "bookings",
    "customers",
    "destinations",
    "packages",
    "content",
    "media",
    "users",
    "settings",
    "audit",
  ],
  BOOKING_STAFF: ["dashboard", "bookings", "customers"],
  CONTENT_EDITOR: ["dashboard", "destinations", "packages", "content", "media"],
};

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrator",
  BOOKING_STAFF: "Booking Staff",
  CONTENT_EDITOR: "Content Editor",
};

export function canAccess(role: Role, area: AdminArea): boolean {
  return ROLE_ACCESS[role].includes(area);
}

let clientSnapshot: Session | null | undefined;
const listeners = new Set<() => void>();
let bound = false;

function readSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (!parsed.userId || !parsed.role || !parsed.email) return null;
    return parsed as Session;
  } catch {
    return null;
  }
}

function writeSession(session: Session | null): void {
  if (typeof window === "undefined") return;
  if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(SESSION_KEY);
}

function getSnapshot(): Session | null {
  if (typeof window === "undefined") return null;
  if (!bound) {
    bound = true;
    window.addEventListener("storage", (event) => {
      if (event.key !== SESSION_KEY) return;
      clientSnapshot = readSession();
      for (const listener of listeners) listener();
    });
  }
  if (clientSnapshot === undefined) clientSnapshot = readSession();
  return clientSnapshot;
}

function getServerSnapshot(): Session | null | undefined {
  // `undefined` means "not read yet" during SSR/hydration, so the admin guard
  // does not redirect before the browser session is actually known.
  return undefined;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(): void {
  for (const listener of listeners) listener();
}

/**
 * `undefined` until the browser session has been read (SSR + hydration),
 * then `Session | null`.
 */
export function useSession(): Session | null | undefined {
  return useSyncExternalStore<Session | null | undefined>(subscribe, getSnapshot, getServerSnapshot);
}

export function login(email: string, password: string): { ok: true; session: Session } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  const user = store.findUserForLogin(normalized, password);
  if (!user) return { ok: false, error: "Invalid email or password." };
  if (!user.isActive) return { ok: false, error: "Invalid email or password." };
  const session: Session = {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    loggedInAt: new Date().toISOString(),
  };
  clientSnapshot = session;
  writeSession(session);
  notify();
  store.recordLogin({ userId: user.id, name: user.name });
  return { ok: true, session };
}

export function logout(actor?: Actor): void {
  const current = clientSnapshot ?? readSession();
  const resolved: Actor =
    actor ?? { userId: current?.userId ?? null, name: current?.name ?? "Unknown" };
  clientSnapshot = null;
  writeSession(null);
  notify();
  store.recordLogout(resolved);
}

export function actorFrom(session: Session | null | undefined): Actor {
  if (!session) return { userId: null, name: "Guest" };
  return { userId: session.userId, name: session.name };
}
