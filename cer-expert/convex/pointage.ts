import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/** Toutes les entrées de pointage pour un mois donné (ex. "2026-06"), tous ouvriers. */
export const getMonth = query({
  args: { yearMonth: v.string() }, // "YYYY-MM"
  handler: async (ctx, args) => {
    const rows = await ctx.db.query("pointageEntries").collect();
    return rows.filter((r) => r.date.startsWith(args.yearMonth));
  },
});

/**
 * Cycle l'état d'une cellule : vide -> present -> absent -> conge -> present...
 * (le cycle "vide" n'est qu'implicite côté UI : la 1ère insertion crée
 * directement "present", conformément à la spec "1er clic = Présent").
 */
export const cycleState = mutation({
  args: { workerId: v.id("workers"), date: v.string(), userId: v.id("users") },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("pointageEntries")
      .withIndex("by_worker_and_date", (q) => q.eq("workerId", args.workerId).eq("date", args.date))
      .unique();

    if (!existing) {
      return await ctx.db.insert("pointageEntries", {
        workerId: args.workerId,
        date: args.date,
        state: "present",
        updatedBy: args.userId,
        updatedAt: Date.now(),
      });
    }

    const next = existing.state === "present" ? "absent" : existing.state === "absent" ? "conge" : "present";

    // Un 4e clic réinitialise la cellule (équivalent "vide") pour permettre
    // de corriger une saisie sans repasser par les 3 états.
    if (existing.state === "conge") {
      await ctx.db.delete(existing._id);
      return null;
    }

    await ctx.db.patch(existing._id, { state: next, updatedBy: args.userId, updatedAt: Date.now() });
    return existing._id;
  },
});

export const setAffectation = mutation({
  args: { workerId: v.id("workers"), date: v.string(), affectation: v.string(), userId: v.id("users") },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("pointageEntries")
      .withIndex("by_worker_and_date", (q) => q.eq("workerId", args.workerId).eq("date", args.date))
      .unique();
    if (!existing) {
      return await ctx.db.insert("pointageEntries", {
        workerId: args.workerId,
        date: args.date,
        state: "present",
        affectation: args.affectation,
        updatedBy: args.userId,
        updatedAt: Date.now(),
      });
    }
    await ctx.db.patch(existing._id, { affectation: args.affectation, updatedBy: args.userId, updatedAt: Date.now() });
  },
});
