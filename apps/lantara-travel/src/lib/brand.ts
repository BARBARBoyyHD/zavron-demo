/**
 * Single place for brand strings. If the product name changes, change it here
 * (and in `seedBrand` below) — never scatter it across JSX.
 *
 * The UI references use "Jelajah Indonesia"; spec.md uses "Nusantara Trails".
 */
export const brand = {
  name: "Jelajah Indonesia",
  tagline: "Explore Indonesia, Beyond the Ordinary.",
  description:
    "Curated Indonesian travel experiences across Bali, Raja Ampat, Nusa Tenggara Timur, Bandung, and Jakarta.",
  email: "hello@jelajahindonesia.id",
  phone: "+62 21 5082 4190",
  whatsapp: "+62 812 1000 2400",
  address: "Jl. Jenderal Sudirman No. 52, Jakarta, Indonesia",
  timeZone: "Asia/Jakarta",
  currency: "IDR",
} as const;

export const brandInitials = "J";
