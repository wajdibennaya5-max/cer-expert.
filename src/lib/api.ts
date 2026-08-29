import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { UnauthorizedError } from "./auth";
import { fieldErrors } from "./validation";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400, errors?: Record<string, string>) {
  return NextResponse.json({ ok: false, message, errors }, { status });
}

/**
 * Enveloppe commune aux routes API : journalise l'erreur reelle cote serveur
 * et ne renvoie au navigateur qu'un message neutre.
 */
export async function handle(fn: () => Promise<NextResponse>) {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ZodError) {
      return fail("Certains champs sont incomplets.", 422, fieldErrors(error));
    }
    if (error instanceof UnauthorizedError) {
      return fail("Connexion requise.", 401);
    }
    console.error("[api]", error);
    return fail("Une erreur est survenue. Réessayez dans un instant.", 500);
  }
}
