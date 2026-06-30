import { v } from "convex/values";
import { mutation, query, internalQuery } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("projects").order("desc").collect();
  },
});

export const get = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.projectId);
  },
});

export const create = mutation({
  args: {
    code: v.string(),
    name: v.string(),
    location: v.string(),
    kwc: v.number(),
    createdBy: v.id("users"),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("projects", {
      code: args.code,
      name: args.name,
      location: args.location,
      kwc: args.kwc,
      status: "actif",
      createdBy: args.createdBy,
      createdAt: Date.now(),
    });
    return id;
  },
});

export const update = mutation({
  args: {
    projectId: v.id("projects"),
    code: v.optional(v.string()),
    name: v.optional(v.string()),
    location: v.optional(v.string()),
    kwc: v.optional(v.number()),
    status: v.optional(
      v.union(v.literal("actif"), v.literal("en_pause"), v.literal("termine")),
    ),
  },
  handler: async (ctx, args) => {
    const { projectId, ...patch } = args;
    const clean = Object.fromEntries(Object.entries(patch).filter(([, val]) => val !== undefined));
    await ctx.db.patch(projectId, clean);
  },
});

export const remove = mutation({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    // Supprime aussi les rapports journaliers rattachés pour éviter les
    // documents orphelins (et leurs sous-tables).
    const reports = await ctx.db
      .query("journalReports")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    for (const report of reports) {
      const [timesheet, supply, quantities, visits] = await Promise.all([
        ctx.db.query("timesheetEntries").withIndex("by_report", (q) => q.eq("reportId", report._id)).collect(),
        ctx.db.query("supplyEntries").withIndex("by_report", (q) => q.eq("reportId", report._id)).collect(),
        ctx.db.query("quantityEntries").withIndex("by_report", (q) => q.eq("reportId", report._id)).collect(),
        ctx.db.query("visits").withIndex("by_report", (q) => q.eq("reportId", report._id)).collect(),
      ]);
      for (const row of [...timesheet, ...supply, ...quantities, ...visits]) {
        await ctx.db.delete(row._id);
      }
      await ctx.db.delete(report._id);
    }

    await ctx.db.delete(args.projectId);
  },
});

/**
 * Analytique simple pour la vue détaillée d'un projet :
 * - nombre de jours rapportés
 * - total d'heures saisies dans les feuilles de temps
 * - taux de productivité approximatif = heures "utiles" / heures totales
 *   (utile = lignes avec un code tâche valide, hors lignes vides)
 */
export const analytics = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const reports = await ctx.db
      .query("journalReports")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    let totalHours = 0;
    let productiveHours = 0;
    const hoursByDate: { date: string; hours: number }[] = [];

    for (const report of reports) {
      const rows = await ctx.db
        .query("timesheetEntries")
        .withIndex("by_report", (q) => q.eq("reportId", report._id))
        .collect();

      let dayHours = 0;
      for (const row of rows) {
        const h = row.hours ?? 0;
        totalHours += h;
        dayHours += h;
        if (row.taskCode) productiveHours += h;
      }
      hoursByDate.push({ date: report.date, hours: dayHours });
    }

    hoursByDate.sort((a, b) => a.date.localeCompare(b.date));

    return {
      reportCount: reports.length,
      totalHours,
      productivityRate: totalHours > 0 ? productiveHours / totalHours : 0,
      hoursByDate,
    };
  },
});

export const getInternal = internalQuery({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.projectId);
  },
});
