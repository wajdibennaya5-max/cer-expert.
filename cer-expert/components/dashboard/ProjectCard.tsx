"use client";

import { motion } from "framer-motion";
import { MapPin, Zap, MoreVertical, Trash2, Pencil } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Doc } from "@/convex/_generated/dataModel";

const STATUS_STYLE: Record<Doc<"projects">["status"], { label: string; dot: string; text: string }> = {
  actif: { label: "Actif", dot: "bg-emerald-400", text: "text-emerald-300" },
  en_pause: { label: "En pause", dot: "bg-solar-400", text: "text-solar-300" },
  termine: { label: "Terminé", dot: "bg-white/40", text: "text-white/50" },
};

export default function ProjectCard({
  project,
  onOpen,
  onEdit,
  onDelete,
}: {
  project: Doc<"projects">;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const status = STATUS_STYLE[project.status];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="glass-card glass-card-hover group relative cursor-pointer p-5"
      onClick={onOpen}
    >
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-1.5">
          <span className={cn("h-1.5 w-1.5 rounded-full", status.dot)} />
          <span className={cn("text-[11px] font-medium uppercase tracking-wide", status.text)}>
            {status.label}
          </span>
        </div>

        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-md p-1 text-white/30 opacity-0 transition-opacity hover:bg-white/10 hover:text-white group-hover:opacity-100"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-7 z-20 w-36 overflow-hidden rounded-lg border border-white/10 bg-ink-900 shadow-glass">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onEdit();
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-white/70 hover:bg-white/5 hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" /> Modifier
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onDelete();
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-cer-300 hover:bg-cer/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Supprimer
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="font-mono text-[11px] tracking-wide text-white/35">{project.code}</p>
      <h3 className="mt-0.5 font-display text-lg font-semibold leading-tight text-white">
        {project.name}
      </h3>

      <div className="mt-4 flex items-center gap-4 text-xs text-white/45">
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" /> {project.location}
        </span>
        <span className="flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5 text-solar-400" /> {project.kwc} kWc
        </span>
      </div>
    </motion.div>
  );
}
