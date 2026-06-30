"use node";

import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { Resend } from "resend";
import { render } from "@react-email/components";
import OtpEmail from "../emails/OtpEmail";
import ReportEmail from "../emails/ReportEmail";

/**
 * Toutes les fonctions ici sont des Convex Actions ("use node") car
 * l'envoi d'email passe par un appel réseau externe (Resend), ce que les
 * mutations/queries Convex (déterministes) ne permettent pas.
 *
 * Configuration requise (.env.local, voir .env.example) :
 *   RESEND_API_KEY=...
 *   REPORT_RECIPIENT_EMAILS=wajdibennaya68@gmail.com,wajdibennaya5@gmail.com
 *
 * Sans clé API valide, ces actions lèveront une erreur explicite plutôt
 * que d'échouer silencieusement — voir getResendClient().
 */

function getResendClient() {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    throw new Error(
      "RESEND_API_KEY manquante. Ajoutez-la à votre déploiement Convex " +
        "(npx convex env set RESEND_API_KEY re_xxx) pour activer l'envoi d'email.",
    );
  }
  return new Resend(key);
}

function getReportRecipients(): string[] {
  const raw = process.env.REPORT_RECIPIENT_EMAILS ?? "wajdibennaya68@gmail.com,wajdibennaya5@gmail.com";
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export const sendOtpEmail = internalAction({
  args: { email: v.string(), firstName: v.string(), code: v.string() },
  handler: async (_ctx, args) => {
    const resend = getResendClient();
    const html = await render(OtpEmail({ firstName: args.firstName, code: args.code }));

    await resend.emails.send({
      from: "CER Expert <no-reply@cer-expert.app>",
      to: args.email,
      subject: `Votre code de connexion : ${args.code}`,
      html,
    });

    return { ok: true };
  },
});

export const sendReportEmail = internalAction({
  args: {
    projectName: v.string(),
    projectCode: v.string(),
    date: v.string(),
    authorName: v.string(),
    summary: v.string(),
    // PDF en base64, généré par convex/reports.ts juste avant l'appel
    pdfBase64: v.string(),
    pdfFilename: v.string(),
  },
  handler: async (_ctx, args) => {
    const resend = getResendClient();
    const html = await render(
      ReportEmail({
        projectName: args.projectName,
        projectCode: args.projectCode,
        date: args.date,
        authorName: args.authorName,
        summary: args.summary,
      }),
    );

    await resend.emails.send({
      from: "CER Expert <rapports@cer-expert.app>",
      to: getReportRecipients(),
      subject: `Rapport journalier — ${args.projectName} — ${args.date}`,
      html,
      attachments: [
        {
          filename: args.pdfFilename,
          content: args.pdfBase64,
        },
      ],
    });

    return { ok: true, recipients: getReportRecipients() };
  },
});
