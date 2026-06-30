import { v } from "convex/values";
import { mutation, query, internalQuery, internalMutation } from "./_generated/server";
import { lookupTask } from "../lib/constants/tasks";

/** Récupère le rapport du jour pour un projet, ou le crée vide. */
export const getOrCreateForDate = mutation({
  args: { projectId: v.id("projects"), date: v.string(), userId: v.id("users") },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("journalReports")
      .withIndex("by_project_and_date", (q) => q.eq("projectId", args.projectId).eq("date", args.date))
      .unique();
    if (existing) return existing._id;

    const now = Date.now();
    return await ctx.db.insert("journalReports", {
      projectId: args.projectId,
      date: args.date,
      weather: { ensoleille: false, nuageux: false, pluvieux: false, venteux: false },
      weatherStoppage: false,
      supplyStoppage: false,
      status: "brouillon",
      createdBy: args.userId,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/** Charge un rapport complet (en-tête + 4 sous-tableaux) pour l'écran Journal. */
export const getFull = query({
  args: { reportId: v.id("journalReports") },
  handler: async (ctx, args) => {
    const report = await ctx.db.get(args.reportId);
    if (!report) return null;

    const [timesheet, supply, quantities, visits] = await Promise.all([
      ctx.db.query("timesheetEntries").withIndex("by_report", (q) => q.eq("reportId", args.reportId)).collect(),
      ctx.db.query("supplyEntries").withIndex("by_report", (q) => q.eq("reportId", args.reportId)).collect(),
      ctx.db.query("quantityEntries").withIndex("by_report", (q) => q.eq("reportId", args.reportId)).collect(),
      ctx.db.query("visits").withIndex("by_report", (q) => q.eq("reportId", args.reportId)).collect(),
    ]);

    return {
      report,
      timesheet: timesheet.sort((a, b) => a.rowNo - b.rowNo),
      supply: supply.sort((a, b) => a.rowNo - b.rowNo),
      quantities: quantities.sort((a, b) => a.rowNo - b.rowNo),
      visits,
    };
  },
});

export const updateHeader = mutation({
  args: {
    reportId: v.id("journalReports"),
    weather: v.optional(
      v.object({
        ensoleille: v.boolean(),
        nuageux: v.boolean(),
        pluvieux: v.boolean(),
        venteux: v.boolean(),
      }),
    ),
    temperatureMinC: v.optional(v.number()),
    temperatureMaxC: v.optional(v.number()),
    terrainState: v.optional(v.string()),
    weatherStoppage: v.optional(v.boolean()),
    weatherStoppageHours: v.optional(v.number()),
    supplyStoppage: v.optional(v.boolean()),
    supplyStoppageHours: v.optional(v.number()),
    hseNotes: v.optional(v.string()),
    remarksRaw: v.optional(v.string()),
    remarksAi: v.optional(v.string()),
    photosUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { reportId, ...patch } = args;
    const clean = Object.fromEntries(Object.entries(patch).filter(([, val]) => val !== undefined));
    await ctx.db.patch(reportId, { ...clean, updatedAt: Date.now() });
  },
});

/** Upsert d'une ligne de feuille de temps — applique le VLOOKUP code -> tâche. */
export const upsertTimesheetRow = mutation({
  args: {
    rowId: v.optional(v.id("timesheetEntries")),
    reportId: v.id("journalReports"),
    rowNo: v.number(),
    workerId: v.optional(v.id("workers")),
    workerNameOverride: v.optional(v.string()),
    post: v.optional(v.string()),
    taskCode: v.optional(v.string()),
    hours: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const taskDef = lookupTask(args.taskCode);
    const fields = {
      reportId: args.reportId,
      rowNo: args.rowNo,
      workerId: args.workerId,
      workerNameOverride: args.workerNameOverride,
      post: args.post,
      taskCode: args.taskCode,
      taskName: taskDef?.name,
      hours: args.hours,
    };
    if (args.rowId) {
      await ctx.db.patch(args.rowId, fields);
      return args.rowId;
    }
    return await ctx.db.insert("timesheetEntries", fields);
  },
});

export const deleteTimesheetRow = mutation({
  args: { rowId: v.id("timesheetEntries") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.rowId);
  },
});

export const upsertSupplyRow = mutation({
  args: {
    rowId: v.optional(v.id("supplyEntries")),
    reportId: v.id("journalReports"),
    rowNo: v.number(),
    equipmentType: v.optional(v.string()),
    rentalHours: v.optional(v.number()),
    deliveryNoteNumber: v.optional(v.string()),
    arrivalTime: v.optional(v.string()),
    unloadingEndTime: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { rowId, ...fields } = args;
    if (rowId) {
      await ctx.db.patch(rowId, fields);
      return rowId;
    }
    return await ctx.db.insert("supplyEntries", fields);
  },
});

export const deleteSupplyRow = mutation({
  args: { rowId: v.id("supplyEntries") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.rowId);
  },
});

export const upsertQuantityRow = mutation({
  args: {
    rowId: v.optional(v.id("quantityEntries")),
    reportId: v.id("journalReports"),
    rowNo: v.number(),
    taskCode: v.optional(v.string()),
    detail: v.optional(v.string()),
    unit: v.optional(v.string()),
    quantity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const taskDef = lookupTask(args.taskCode);
    const { rowId, ...fields } = args;
    const enriched = { ...fields, unit: args.unit ?? taskDef?.unit };
    if (rowId) {
      await ctx.db.patch(rowId, enriched);
      return rowId;
    }
    return await ctx.db.insert("quantityEntries", enriched);
  },
});

export const deleteQuantityRow = mutation({
  args: { rowId: v.id("quantityEntries") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.rowId);
  },
});

export const addVisit = mutation({
  args: {
    reportId: v.id("journalReports"),
    visitorName: v.string(),
    organization: v.optional(v.string()),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("visits", args);
  },
});

export const deleteVisit = mutation({
  args: { visitId: v.id("visits") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.visitId);
  },
});

/** Simule la signature biométrique : enregistre l'auteur + l'horodatage. */
export const sign = mutation({
  args: { reportId: v.id("journalReports"), userId: v.id("users") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.reportId, { signedBy: args.userId, signedAt: Date.now() });
  },
});

export const listForProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("journalReports")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

// ---------------------------------------------------------------------
// Variantes internes (utilisées par convex/reports.ts, une Action qui ne
// peut pas accéder à ctx.db directement et doit passer par runQuery /
// runMutation sur des fonctions internes).
// ---------------------------------------------------------------------

export const getFullInternal = internalQuery({
  args: { reportId: v.id("journalReports") },
  handler: async (ctx, args) => {
    const report = await ctx.db.get(args.reportId);
    if (!report) return null;
    const [timesheet, supply, quantities, visits] = await Promise.all([
      ctx.db.query("timesheetEntries").withIndex("by_report", (q) => q.eq("reportId", args.reportId)).collect(),
      ctx.db.query("supplyEntries").withIndex("by_report", (q) => q.eq("reportId", args.reportId)).collect(),
      ctx.db.query("quantityEntries").withIndex("by_report", (q) => q.eq("reportId", args.reportId)).collect(),
      ctx.db.query("visits").withIndex("by_report", (q) => q.eq("reportId", args.reportId)).collect(),
    ]);
    return {
      report,
      timesheet: timesheet.sort((a, b) => a.rowNo - b.rowNo),
      supply: supply.sort((a, b) => a.rowNo - b.rowNo),
      quantities: quantities.sort((a, b) => a.rowNo - b.rowNo),
      visits,
    };
  },
});

export const markSentInternal = internalMutation({
  args: { reportId: v.id("journalReports") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.reportId, { status: "valide_envoye", sentAt: Date.now() });
  },
});
