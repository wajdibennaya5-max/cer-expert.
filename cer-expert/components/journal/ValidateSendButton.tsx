"use client";

import { useState } from "react";
import { useAction } from "convex/react";
import { motion } from "framer-motion";
import { Send, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export default function ValidateSendButton({
  reportId,
  alreadySent,
}: {
  reportId: Id<"journalReports">;
  alreadySent: boolean;
}) {
  const validateAndSend = useAction(api.reports.validateAndSend);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(alreadySent ? "sent" : "idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleClick() {
    if (status === "sending") return;
    setStatus("sending");
    setErrorMsg(null);
    try {
      await validateAndSend({ reportId });
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Échec de l'envoi.");
    }
  }

  return (
    <div className="glass-card sweep-edge flex flex-col items-center gap-3 p-6 text-center">
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={handleClick}
        disabled={status === "sending" || status === "sent"}
        className="btn-primary w-full"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Génération du PDF & envoi…
          </>
        ) : status === "sent" ? (
          <>
            <CheckCircle2 className="h-4 w-4" /> Rapport envoyé
          </>
        ) : (
          <>
            <Send className="h-4 w-4" /> Valider et envoyer par mail
          </>
        )}
      </motion.button>

      {status === "sent" && (
        <p className="text-xs text-white/40">PDF généré et envoyé à l'équipe par email.</p>
      )}
      {status === "error" && (
        <p className="flex items-center gap-1.5 text-xs text-cer-300">
          <AlertTriangle className="h-3.5 w-3.5" /> {errorMsg}
        </p>
      )}
    </div>
  );
}
