import "server-only";
import { cache } from "react";
import { prisma } from "./db";
import { defaultSettings, type SiteSettings } from "@/config/site";

/**
 * Les reglages sont stockes cle par cle dans la table Setting.
 * Toute cle absente retombe sur la valeur de src/config/site.ts.
 * `cache` evite de relire la base plusieurs fois dans un meme rendu de page.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await prisma.setting.findMany();
    const stored: Record<string, unknown> = {};
    for (const row of rows) {
      try {
        stored[row.key] = JSON.parse(row.value);
      } catch {
        stored[row.key] = row.value;
      }
    }
    return { ...defaultSettings, ...(stored as Partial<SiteSettings>) };
  } catch (error) {
    // Base indisponible (premier lancement avant `npm run setup`) : le site
    // reste affichable avec les valeurs de demonstration.
    console.error("[settings] lecture impossible, valeurs par défaut utilisées", error);
    return defaultSettings;
  }
});

export async function saveSettings(patch: Partial<SiteSettings>) {
  const entries = Object.entries(patch);
  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: { key, value: JSON.stringify(value) },
        update: { value: JSON.stringify(value) },
      }),
    ),
  );
}
