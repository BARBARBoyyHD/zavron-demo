import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { getDb } from "./db";

export const SESSION_COOKIE = "panitia_session";

const SESSION_TTL_SECONDS = 8 * 60 * 60;
const MAX_LOGIN_FAILURES = 5;
const LOGIN_WINDOW_MS = 5 * 60 * 1000;

export type PanitiaSession = {
  staffId: string;
  exp: number;
};

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not configured. Copy .env.example to .env.local and fill it in.`);
  }
  return value;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Constant-time comparison via fixed-length digests (hides value and length). */
function constantTimeEqual(a: string, b: string): boolean {
  return timingSafeEqual(digest(a), digest(b));
}

export function verifyPin(kind: "panitia" | "koordinator", pin: string): boolean {
  const expected = requireEnv(kind === "panitia" ? "PANITIA_PIN" : "KOORDINATOR_PIN");
  return constantTimeEqual(pin, expected);
}

function sign(body: string): string {
  return createHmac("sha256", requireEnv("PANITIA_SESSION_SECRET")).update(body).digest("base64url");
}

export function createSessionToken(staffId: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload: PanitiaSession = { staffId, exp };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const token = `${body}.${sign(body)}`;

  // Server-side session registry so logout can actually revoke the token.
  const db = getDb();
  db.prepare("DELETE FROM panitia_sessions WHERE expires_at <= ?").run(Math.floor(Date.now() / 1000));
  db.prepare(
    "INSERT INTO panitia_sessions (token_hash, staff_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
  ).run(createHash("sha256").update(token).digest("hex"), staffId, exp, new Date().toISOString());
  return token;
}

export function verifySessionToken(token: string | undefined): PanitiaSession | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  if (!constantTimeEqual(signature, sign(body))) return null;

  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<PanitiaSession>;
    if (typeof parsed.staffId !== "string" || typeof parsed.exp !== "number") return null;
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null;

    const tokenHash = createHash("sha256").update(token).digest("hex");
    const stored = getDb()
      .prepare("SELECT staff_id, expires_at FROM panitia_sessions WHERE token_hash = ?")
      .get(tokenHash) as { staff_id: string; expires_at: number } | undefined;
    if (!stored || stored.expires_at <= Math.floor(Date.now() / 1000)) return null;

    return { staffId: stored.staff_id, exp: stored.expires_at };
  } catch {
    return null;
  }
}

export function revokeSessionToken(token: string | undefined): void {
  if (!token) return;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  getDb().prepare("DELETE FROM panitia_sessions WHERE token_hash = ?").run(tokenHash);
}

export function readSession(request: NextRequest): PanitiaSession | null {
  return verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

type LoginAttempt = { failures: number; resetAt: number };

const globalForRateLimit = globalThis as unknown as { __loginAttempts?: Map<string, LoginAttempt> };

function attempts(): Map<string, LoginAttempt> {
  if (!globalForRateLimit.__loginAttempts) {
    globalForRateLimit.__loginAttempts = new Map();
  }
  return globalForRateLimit.__loginAttempts;
}

export function loginRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = attempts().get(key);
  if (!entry || entry.resetAt <= now) return { allowed: true, retryAfterSeconds: 0 };
  if (entry.failures >= MAX_LOGIN_FAILURES) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const entry = attempts().get(key);
  if (!entry || entry.resetAt <= now) {
    attempts().set(key, { failures: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.failures += 1;
  }
}

export function clearLoginFailures(key: string): void {
  attempts().delete(key);
}
