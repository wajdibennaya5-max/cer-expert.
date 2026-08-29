import "server-only";
import { prisma } from "./db";

/**
 * Retrouve la fiche client par telephone (identifiant naturel dans ce metier)
 * ou la cree. Les informations les plus recentes ecrasent les anciennes.
 */
export async function upsertClient(data: {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
}) {
  const phone = data.phone.replace(/\s/g, "");
  return prisma.client.upsert({
    where: { phone },
    create: {
      phone,
      name: data.name,
      email: data.email || null,
      address: data.address || null,
      city: data.city || null,
    },
    update: {
      name: data.name,
      ...(data.email ? { email: data.email } : {}),
      ...(data.address ? { address: data.address } : {}),
      ...(data.city ? { city: data.city } : {}),
    },
  });
}
