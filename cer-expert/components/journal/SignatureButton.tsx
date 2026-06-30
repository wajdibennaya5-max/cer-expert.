"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { motion, AnimatePresence } from "framer-motion";
import { Fingerprint, CheckCircle2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

interface SignatureButtonProps {
  reportId: Id<"journalReports">;
  userId: Id<"users">;
  signed: boolean;
  signedAt?: number;
  signerName?: string;
}

export default function SignatureButton({ reportId, userId, signed, signedAt, signerName }: SignatureButtonProps) {
  const sign = useMutation(api.journal.sign);
  const [scanning, setScanning] = useState(false);

  async function handleSign() {
    if (signed || scanning) return;
    setScanning(true);
    // Délai simulé : laisse le temps à l'animation de "scan" de se jouer
    // avant de committer la signature côté serveur.
    await new Promise((resolve) => setTimeout(resolve, 1400));
    await sign({ reportId, userId });
    setScanning(false);
  }

  return (
    <div className="glass-card flex flex-col items-center gap-3 p-6 text-center">
      <button
        type="button"
        onClick={handleSign}
        disabled={signed || scanning}
        className="relative grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors disabled:cursor-default"
      >
        <Fingerprint
          className={
            signed
              ? "h-9 w-9 text-emerald-400"
              : scanning
                ? "h-9 w-9 text-solar-400"
                : "h-9 w-9 text-white/30"
          }
        />
        <AnimatePresence>
          {scanning && (
            <motion.div
              initial={{ y: "-100%" }}
              animate={{ y: "100%" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, repeat: 1, ease: "linear" }}
              className="absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-solar-400/50 to-transparent"
            />
          )}
        </AnimatePresence>
      </button>

      {signed ? (
        <div className="flex flex-col items-center gap-0.5">
          <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> Rapport signé
          </p>
          <p className="text-xs text-white/40">
            {signerName ?? "—"} {signedAt && `· ${new Date(signedAt).toLocaleString("fr-FR")}`}
          </p>
        </div>
      ) : (
        <div>
          <p className="text-sm font-medium text-white/70">{scanning ? "Analyse en cours…" : "Signer le rapport"}</p>
          <p className="text-xs text-white/35">Validation biométrique simulée</p>
        </div>
      )}
    </div>
  );
}
