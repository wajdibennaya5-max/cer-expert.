"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { renderToBuffer } from "@react-pdf/renderer";
import ReportDocument from "../lib/pdf/ReportDocument";

/**
 * Action principale du bouton "Valider et envoyer par mail" du Journal.
 *
 * 1. Recharge le rapport complet (en-tête + 4 sous-tableaux) depuis Convex
 * 2. Génère le PDF stylé (couleurs CER) via @react-pdf/renderer
 * 3. Envoie l'email (PDF en pièce jointe) via convex/emails.ts (Resend)
 * 4. Marque le rapport comme "valide_envoye"
 *
 * Découpé en Action (et non Mutation) car le rendu PDF + l'appel Resend
 * sont tous deux non-déterministes / nécessitent l'environnement Node.
 */
export const validateAndSend = action({
  args: { reportId: v.id("journalReports") },
  handler: async (ctx, args) => {
    const full = await ctx.runQuery(internal.journal.getFullInternal, { reportId: args.reportId });
    if (!full) throw new Error("Rapport introuvable.");

    const { report, timesheet, supply, quantities, visits } = full;
    const project = await ctx.runQuery(internal.projects.getInternal, { projectId: report.projectId });
    if (!project) throw new Error("Projet introuvable.");
    const author = await ctx.runQuery(internal.users.getInternal, { userId: report.createdBy });

    const timesheetForPdf = await Promise.all(
      timesheet.map(async (row) => {
        let name = row.workerNameOverride ?? "Autre";
        if (row.workerId) {
          const worker = await ctx.runQuery(internal.workers.getInternal, { workerId: row.workerId });
          if (worker) name = worker.fullName;
        }
        return {
          rowNo: row.rowNo,
          name,
          post: row.post,
          taskName: row.taskName,
          taskCode: row.taskCode,
          hours: row.hours,
        };
      }),
    );

    const pdfBuffer = await renderToBuffer(
      ReportDocument({
        data: {
          projectName: project.name,
          projectCode: project.code,
          date: report.date,
          weather: report.weather,
          temperatureMinC: report.temperatureMinC,
          temperatureMaxC: report.temperatureMaxC,
          terrainState: report.terrainState,
          weatherStoppage: report.weatherStoppage,
          weatherStoppageHours: report.weatherStoppageHours,
          supplyStoppage: report.supplyStoppage,
          supplyStoppageHours: report.supplyStoppageHours,
          timesheet: timesheetForPdf,
          supply,
          quantities,
          visits,
          hseNotes: report.hseNotes,
          remarks: report.remarksAi ?? report.remarksRaw,
          authorName: author ? `${author.firstName} ${author.lastName}` : "—",
        },
      }),
    );

    const pdfBase64 = Buffer.from(pdfBuffer).toString("base64");
    const filename = `Rapport_${project.code}_${report.date}.pdf`;

    const summary =
      report.remarksAi ??
      report.remarksRaw ??
      `${timesheetForPdf.length} intervenant(s) — ${timesheetForPdf.reduce((s, r) => s + (r.hours ?? 0), 0)}h cumulées.`;

    await ctx.runAction(internal.emails.sendReportEmail, {
      projectName: project.name,
      projectCode: project.code,
      date: report.date,
      authorName: author ? `${author.firstName} ${author.lastName}` : "—",
      summary,
      pdfBase64,
      pdfFilename: filename,
    });

    await ctx.runMutation(internal.journal.markSentInternal, { reportId: args.reportId });

    return { ok: true, filename };
  },
});
