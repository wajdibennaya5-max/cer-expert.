import { requireAdmin } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/settings";
import { handle, ok } from "@/lib/api";
import { z } from "zod";

/** Seules ces cles sont acceptees : rien d'autre ne peut etre injecte en base. */
const settingsSchema = z.object({
  businessName: z.string().min(2).max(80).optional(),
  tagline: z.string().max(200).optional(),
  legalName: z.string().max(120).optional(),
  phone: z.string().max(30).optional(),
  whatsapp: z.string().max(30).optional(),
  email: z.string().email().optional(),
  addressLine: z.string().max(200).optional(),
  zones: z.array(z.string().max(60)).max(30).optional(),
  hours: z.string().max(120).optional(),
  emergencyAvailable: z.boolean().optional(),
  emergencyNote: z.string().max(200).optional(),
  currency: z.string().length(3).optional(),
  showPrices: z.boolean().optional(),
  stats: z.array(z.object({ value: z.string().max(12), label: z.string().max(40) })).max(6).optional(),
  socials: z.object({ facebook: z.string().max(200), instagram: z.string().max(200), linkedin: z.string().max(200) }).optional(),
  mapEmbedUrl: z.string().max(500).optional(),
  seoTitle: z.string().max(120).optional(),
  seoDescription: z.string().max(300).optional(),
  workingDays: z.array(z.number().int().min(0).max(6)).max(7).optional(),
  slots: z.array(z.string().regex(/^\d{2}:\d{2}$/)).max(12).optional(),
  bookingLeadHours: z.number().int().min(0).max(168).optional(),
  bookingHorizonDays: z.number().int().min(1).max(120).optional(),
});

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    return ok(await getSettings());
  });
}

export async function PUT(request: Request) {
  return handle(async () => {
    await requireAdmin();
    const patch = settingsSchema.parse(await request.json());
    await saveSettings(patch);
    return ok(await getSettings());
  });
}
