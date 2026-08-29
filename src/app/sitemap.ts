import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const fixes = ["", "/services", "/diagnostic", "/devis", "/rendez-vous", "/realisations", "/contact"].map((chemin) => ({
    url: `${base}${chemin}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: chemin === "" ? 1 : 0.8,
  }));

  const services = await prisma.service.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }).catch(() => []);

  return [
    ...fixes,
    ...services.map((s) => ({
      url: `${base}/services/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
