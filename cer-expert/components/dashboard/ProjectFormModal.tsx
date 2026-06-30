"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { parseConvexError } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import type { Doc } from "@/convex/_generated/dataModel";

interface ProjectFormModalProps {
  open: boolean;
  onClose: () => void;
  project?: Doc<"projects"> | null; // si fourni -> mode édition
}

export default function ProjectFormModal({ open, onClose, project }: ProjectFormModalProps) {
  const { user } = useAuth();
  const create = useMutation(api.projects.create);
  const update = useMutation(api.projects.update);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [kwc, setKwc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCode(project?.code ?? "");
      setName(project?.name ?? "");
      setLocation(project?.location ?? "");
      setKwc(project ? String(project.kwc) : "");
      setError(null);
    }
  }, [open, project]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const kwcNum = parseFloat(kwc);
      if (project) {
        await update({ projectId: project._id, code, name, location, kwc: kwcNum });
      } else {
        await create({ code, name, location, kwc: kwcNum, createdBy: user._id });
      }
      onClose();
    } catch (err) {
      setError(parseConvexError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 px-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="glass-card w-full max-w-md p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">
                {project ? "Modifier le projet" : "Nouveau projet"}
              </h2>
              <button type="button" onClick={onClose} className="rounded-md p-1 text-white/40 hover:bg-white/10 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="label-eyebrow mb-1.5 block">Code projet</label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="SAVINORD"
                  className="input-glass font-mono"
                />
              </div>
              <div>
                <label className="label-eyebrow mb-1.5 block">Nom du projet</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Centrale PV Savinord"
                  className="input-glass"
                />
              </div>
              <div>
                <label className="label-eyebrow mb-1.5 block">Localisation</label>
                <input
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Nabeul, Tunisie"
                  className="input-glass"
                />
              </div>
              <div>
                <label className="label-eyebrow mb-1.5 block">Puissance (kWc)</label>
                <input
                  required
                  type="number"
                  step="0.1"
                  min="0"
                  value={kwc}
                  onChange={(e) => setKwc(e.target.value)}
                  placeholder="850"
                  className="input-glass"
                />
              </div>
            </div>

            {error && <p className="mt-3 text-xs text-cer-300">{error}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={onClose} className="btn-ghost">
                Annuler
              </button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : project ? "Enregistrer" : "Créer le projet"}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
