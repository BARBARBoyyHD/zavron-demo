import { z } from "zod";
import { normalizePhone } from "./phone";

export const loginSchema = z.object({
  staffId: z
    .string()
    .trim()
    .min(2, "ID petugas minimal 2 karakter.")
    .max(40, "ID petugas maksimal 40 karakter.")
    .regex(/^[A-Za-z0-9 ._-]+$/, "ID petugas hanya boleh huruf, angka, spasi, titik, garis."),
  pin: z.string().min(4).max(32),
});

export const validateSchema = z.object({
  code: z.string().trim().min(1).max(2048),
});

export const checkInSchema = z.object({
  token: z.string().trim().min(1).max(2048),
  peopleCount: z.number().int().min(1).max(50),
  note: z.string().trim().max(200).optional(),
  reason: z.string().trim().max(200).optional(),
  overridePin: z.string().max(32).optional(),
});

export const searchSchema = z.object({
  query: z.string().trim().min(2).max(80),
});

export const createGuestSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Nama rombongan minimal 2 karakter.")
    .max(120, "Nama rombongan maksimal 120 karakter."),
  familyName: z
    .string()
    .trim()
    .min(2, "Nama keluarga minimal 2 karakter.")
    .max(120, "Nama keluarga maksimal 120 karakter."),
  phone: z
    .string()
    .trim()
    .max(24, "No HP maksimal 24 karakter.")
    .optional()
    .nullable()
    .transform((value, ctx) => {
      if (!value) return null;
      const normalized = normalizePhone(value);
      if (!normalized) {
        ctx.addIssue({
          code: "custom",
          message: "No HP harus 8–15 digit angka (contoh 0812-3456-7890 atau +62 812-3456-7890).",
        });
        return z.NEVER;
      }
      return normalized;
    }),
  capacity: z
    .number()
    .int("Kapasitas harus angka bulat.")
    .min(1, "Kapasitas minimal 1 orang.")
    .max(50, "Kapasitas maksimal 50 orang."),
  status: z.enum(["active", "inactive"]).default("active"),
});
