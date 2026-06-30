"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";

/**
 * Module "Remarques & IA" : l'utilisateur tape une note brute
 * (ex. "Pluie 14h, livraison incomplète") et cette action la transforme
 * en paragraphe professionnel pour le rapport PDF.
 *
 * Utilise l'API Anthropic directement (Convex Action = environnement
 * Node, donc fetch() standard). Nécessite ANTHROPIC_API_KEY :
 *   npx convex env set ANTHROPIC_API_KEY sk-ant-xxx
 *
 * Si la clé est absente, on renvoie la note brute telle quelle plutôt
 * que de bloquer l'utilisateur — la génération IA est un confort, pas un
 * prérequis pour valider et envoyer le rapport.
 */
export const expandRemarks = action({
  args: {
    rawNote: v.string(),
    projectName: v.string(),
    date: v.string(),
  },
  handler: async (_ctx, args) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return { paragraph: args.rawNote, aiUsed: false };
    }

    const prompt =
      `Tu rédiges la section "Remarques" d'un rapport journalier de chantier ` +
      `photovoltaïque pour le projet "${args.projectName}" (date : ${args.date}). ` +
      `Transforme la note brute suivante en un paragraphe professionnel, factuel, ` +
      `en français, de 2 à 4 phrases, sans inventer de faits qui ne sont pas dans la note. ` +
      `Note brute : "${args.rawNote}"`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 300,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      // En cas d'erreur API, on dégrade gracieusement vers la note brute.
      return { paragraph: args.rawNote, aiUsed: false };
    }

    const data = await response.json();
    const text = (data.content ?? [])
      .map((block: { type: string; text?: string }) => (block.type === "text" ? block.text : ""))
      .filter(Boolean)
      .join("\n")
      .trim();

    return { paragraph: text || args.rawNote, aiUsed: Boolean(text) };
  },
});
