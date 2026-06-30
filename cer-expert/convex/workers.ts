import { v } from "convex/values";
import { mutation, query, internalQuery } from "./_generated/server";
import { WORKERS } from "../lib/constants/workers";

export const list = query({
  args: { activeOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const all = await ctx.db.query("workers").collect();
    if (args.activeOnly) return all.filter((w) => w.active);
    return all;
  },
});

export const add = mutation({
  args: {
    fullName: v.string(),
    post: v.union(
      v.literal("Chef d'équipe"),
      v.literal("Chef chantier"),
      v.literal("Superviseur"),
      v.literal("Technicien"),
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("workers", { fullName: args.fullName, post: args.post, active: true });
  },
});

export const setActive = mutation({
  args: { workerId: v.id("workers"), active: v.boolean() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.workerId, { active: args.active });
  },
});

/**
 * Seed idempotent : insère l'équipe permanente extraite de
 * Pointage_CER_2025-2026.xlsx si la table `workers` est vide. À appeler
 * une fois depuis le dashboard Convex ou un script d'init
 * (npx convex run workers:seed).
 */
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("workers").first();
    if (existing) return { skipped: true };

    for (const w of WORKERS) {
      await ctx.db.insert("workers", { fullName: w.fullName, post: w.post, active: true });
    }
    return { inserted: WORKERS.length };
  },
});

export const getInternal = internalQuery({
  args: { workerId: v.id("workers") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.workerId);
  },
});
