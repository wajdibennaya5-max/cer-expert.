import { z } from "zod";
import { REQUEST_STATUSES, TRADE_KEYS, UPLOAD } from "./constants";

// Regex tolerante : accepte +216 55 123 456, 0612345678, 06.12.34.56.78...
const phone = z
  .string()
  .trim()
  .min(8, "Numéro trop court")
  .max(20, "Numéro trop long")
  .regex(/^[+]?[\d\s.\-()]{8,20}$/, "Numéro de téléphone invalide");

const shortText = (max = 120) => z.string().trim().min(2, "Champ trop court").max(max, `${max} caractères maximum`);
const photos = z.array(z.string().url()).max(UPLOAD.maxFiles).optional().default([]);

/** Champ piege invisible : s'il est rempli, la requete vient d'un robot. */
const honeypot = z.string().max(0, "Requête refusée").optional().default("");

export const clientFields = {
  name: shortText(80),
  phone,
  email: z.string().trim().email("Adresse e-mail invalide").optional().or(z.literal("")),
  address: shortText(160),
  city: shortText(80),
};

export const interventionSchema = z.object({
  ...clientFields,
  trade: z.enum(TRADE_KEYS as unknown as [string, ...string[]]),
  problem: shortText(60),
  answers: z.array(z.object({ label: z.string().max(160), value: z.string().max(160) })).max(10).optional().default([]),
  urgency: z.enum(["URGENT", "RAPIDE", "NORMAL", "PLANIFIE"]),
  description: z.string().trim().max(2000).optional().default(""),
  photos,
  preferredDate: z.string().max(20).optional().default(""),
  preferredSlot: z.string().max(20).optional().default(""),
  serviceId: z.string().optional(),
  website: honeypot,
});

export const quoteSchema = z.object({
  ...clientFields,
  trade: z.enum(TRADE_KEYS as unknown as [string, ...string[]]),
  serviceId: z.string().optional(),
  need: z.string().trim().min(10, "Décrivez votre besoin en quelques mots").max(2000),
  budget: z.string().max(40).optional().default(""),
  photos,
  preferredDate: z.string().max(20).optional().default(""),
  website: honeypot,
});

export const bookingSchema = z.object({
  ...clientFields,
  serviceId: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide"),
  slot: z.string().regex(/^\d{2}:\d{2}$/, "Créneau invalide"),
  description: z.string().trim().max(1000).optional().default(""),
  website: honeypot,
});

export const messageSchema = z.object({
  name: shortText(80),
  phone,
  email: z.string().trim().email("Adresse e-mail invalide").optional().or(z.literal("")),
  subject: shortText(120),
  body: z.string().trim().min(10, "Message trop court").max(2000),
  website: honeypot,
});

export const reviewSchema = z.object({
  author: shortText(60),
  city: z.string().trim().max(60).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(1000),
  serviceId: z.string().optional(),
  website: honeypot,
});

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide"),
  password: z.string().min(8, "8 caractères minimum"),
});

export const statusUpdateSchema = z.object({
  status: z.enum(REQUEST_STATUSES as unknown as [string, ...string[]]).optional(),
  internalNote: z.string().max(2000).optional(),
});

/** Les devis portent en plus le montant chiffre. */
export const quoteUpdateSchema = statusUpdateSchema.extend({
  amountCents: z.number().int().min(0).nullable().optional(),
});

export const serviceSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Lettres minuscules, chiffres et tirets uniquement").max(80),
  trade: z.enum(TRADE_KEYS as unknown as [string, ...string[]]),
  title: shortText(90),
  excerpt: shortText(180),
  description: z.string().trim().min(20).max(4000),
  problems: z.string().max(1500).default(""),
  benefits: z.string().max(1500).default(""),
  icon: z.string().max(30).default("bolt"),
  imageUrl: z.string().max(300).optional().nullable(),
  priceFrom: z.number().int().min(0).nullable().optional(),
  emergency: z.boolean().default(false),
  published: z.boolean().default(true),
  position: z.number().int().default(0),
});

export const projectSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).max(80),
  title: shortText(120),
  trade: z.enum(TRADE_KEYS as unknown as [string, ...string[]]),
  summary: shortText(200),
  description: z.string().trim().max(4000).default(""),
  city: shortText(80),
  durationDays: z.number().int().min(0).nullable().optional(),
  servicesDone: z.array(z.string().max(80)).max(12).default([]),
  coverUrl: z.string().max(300).optional().nullable(),
  beforeUrl: z.string().max(300).optional().nullable(),
  afterUrl: z.string().max(300).optional().nullable(),
  gallery: z.array(z.string().max(300)).max(12).default([]),
  published: z.boolean().default(true),
  position: z.number().int().default(0),
});

/** Transforme les erreurs zod en objet { champ: message } exploitable par les formulaires. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
