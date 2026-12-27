import "server-only";
import { headers } from "next/headers";

/**
 * Absolute origin used inside QR codes. Prefer APP_URL when deployed behind a
 * proxy; otherwise derive it from the incoming request.
 */
export async function getAppBaseUrl(): Promise<string> {
  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (!host) return "http://localhost:3000";

  const proto =
    headerList.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
