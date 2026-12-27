import "server-only";
import QRCode from "qrcode";

/** QR payload is the private guest URL, never names or phone numbers (PRD §9). */
export async function createQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 440,
    color: { dark: "#46232a", light: "#fffaf8" },
  });
}
