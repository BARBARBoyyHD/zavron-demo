import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export type D1Meta = {
  changes?: number;
  last_row_id?: number;
  duration?: number;
};

export type D1Result<T = unknown> = {
  results?: T[];
  success: boolean;
  meta: D1Meta;
};

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
  exec(query: string): Promise<unknown>;
}

export type CloudflareBindings = {
  DB?: D1Database;
  PANITIA_PIN?: string;
  KOORDINATOR_PIN?: string;
  PANITIA_SESSION_SECRET?: string;
  APP_URL?: string;
};

/** Wrangler bindings/secrets (wrangler.jsonc + .dev.vars / dashboard) for the current request. */
export async function getBindings(): Promise<CloudflareBindings> {
  const { env } = await getCloudflareContext({ async: true });
  return env as unknown as CloudflareBindings;
}

/**
 * Reads a config value from the Cloudflare binding first (Workers deploy / wrangler dev)
 * and falls back to process.env (plain `next dev` with .env.local).
 */
export async function readEnv(
  name: "PANITIA_PIN" | "KOORDINATOR_PIN" | "PANITIA_SESSION_SECRET" | "APP_URL",
): Promise<string | undefined> {
  const bindings = await getBindings();
  const bound = bindings[name];
  if (typeof bound === "string" && bound.trim()) return bound.trim();
  const fallback = process.env[name]?.trim();
  return fallback || undefined;
}
