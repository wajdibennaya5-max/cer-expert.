import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { TASK_CODE_LIST } from "../lib/constants/tasks";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("taskCodes").collect();
    // Fallback: si la table n'est pas encore seedée, sert directement la
    // constante pour que l'UI fonctionne dès le premier lancement.
    if (rows.length === 0) return TASK_CODE_LIST.map((t) => ({ ...t, _id: t.code }));
    return rows.sort((a, b) => {
      const na = parseInt(a.code.replace("C", ""), 10);
      const nb = parseInt(b.code.replace("C", ""), 10);
      return na - nb;
    });
  },
});

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("taskCodes").first();
    if (existing) return { skipped: true };
    for (const t of TASK_CODE_LIST) {
      await ctx.db.insert("taskCodes", { code: t.code, name: t.name, unit: t.unit });
    }
    return { inserted: TASK_CODE_LIST.length };
  },
});

export const lookupByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("taskCodes")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .unique();
    if (row) return row;
    return TASK_CODE_LIST.find((t) => t.code === args.code.toUpperCase()) ?? null;
  },
});
