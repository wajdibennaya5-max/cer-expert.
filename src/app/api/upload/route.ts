import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { handle, ok, fail } from "@/lib/api";
import { limit, clientIp } from "@/lib/rate-limit";
import { UPLOAD } from "@/lib/constants";

export const runtime = "nodejs";

/** Signatures binaires : le type declare par le navigateur n'est pas une preuve. */
const SIGNATURES: { ext: string; mime: string; test: (b: Buffer) => boolean }[] = [
  { ext: "jpg", mime: "image/jpeg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "png", mime: "image/png", test: (b) => b[0] === 0x89 && b.subarray(1, 4).toString() === "PNG" },
  { ext: "webp", mime: "image/webp", test: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
  { ext: "avif", mime: "image/avif", test: (b) => b.subarray(4, 8).toString() === "ftyp" && b.subarray(8, 12).toString().includes("avif") },
];

export async function POST(request: Request) {
  return handle(async () => {
    const quota = limit(`upload:${clientIp(request)}`, 20, 10 * 60_000);
    if (!quota.ok) {
      return NextResponse.json({ ok: false, message: "Trop d'envois. Patientez quelques minutes." }, { status: 429 });
    }

    const formulaire = await request.formData();
    const fichier = formulaire.get("file");
    if (!(fichier instanceof File)) return fail("Aucun fichier reçu.", 400);
    if (fichier.size > UPLOAD.maxBytes) return fail("Fichier trop lourd (5 Mo maximum).", 413);

    const octets = Buffer.from(await fichier.arrayBuffer());
    const signature = SIGNATURES.find((s) => s.test(octets));
    if (!signature) return fail("Format non accepté. Envoyez une image JPG, PNG, WebP ou AVIF.", 415);

    // Nom genere : le nom d'origine n'est jamais reutilise (traversee de chemin,
    // double extension, caracteres speciaux).
    const nom = `${randomUUID()}.${signature.ext}`;
    const dossier = path.join(process.cwd(), "public", "uploads");
    await mkdir(dossier, { recursive: true });
    await writeFile(path.join(dossier, nom), octets);

    return ok({ url: `/uploads/${nom}`, mime: signature.mime }, 201);
  });
}
