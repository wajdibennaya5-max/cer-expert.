"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import RequireAuth from "@/components/auth/RequireAuth";
import PointageGrid from "@/components/pointage/PointageGrid";
import { todayYearMonth } from "@/lib/utils";
import { POINTAGE_LABELS, type WorkerPost } from "@/lib/constants/workers";

const MONTH_NAMES_FR = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

function shiftMonth(yearMonth: string, delta: number): string {
  const [y, m] = yearMonth.split("-").map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function PointageContent() {
  const { user } = useAuth();
  const [yearMonth, setYearMonth] = useState(todayYearMonth());
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPost, setNewPost] = useState<WorkerPost>("Technicien");

  const workers = useQuery(api.workers.list, { activeOnly: true });
  const entries = useQuery(api.pointage.getMonth, { yearMonth });
  const addWorker = useMutation(api.workers.add);
  const setActive = useMutation(api.workers.setActive);

  const [year, month] = yearMonth.split("-").map(Number);

  async function handleAddWorker(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await addWorker({ fullName: newName.trim(), post: newPost });
    setNewName("");
    setAddOpen(false);
  }

  if (workers === undefined || entries === undefined) {
    return <div className="glass-card h-96 animate-pulse" />;
  }

  return (
    <div>
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="label-eyebrow mb-1">Présence équipe</p>
          <h1 className="font-display text-2xl font-bold text-white md:text-3xl">Pointage</h1>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] px-2 py-1.5">
          <button onClick={() => setYearMonth(shiftMonth(yearMonth, -1))} className="rounded-md p-1.5 text-white/40 hover:bg-white/10 hover:text-white">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[140px] text-center font-display text-sm font-medium text-white">
            {MONTH_NAMES_FR[month - 1]} {year}
          </span>
          <button onClick={() => setYearMonth(shiftMonth(yearMonth, 1))} className="rounded-md p-1.5 text-white/40 hover:bg-white/10 hover:text-white">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-4">
        {(Object.keys(POINTAGE_LABELS) as Array<keyof typeof POINTAGE_LABELS>).map((key) => (
          <span key={key} className="flex items-center gap-1.5 text-xs text-white/45">
            <span>{POINTAGE_LABELS[key].icon}</span> {POINTAGE_LABELS[key].label}
          </span>
        ))}
        <span className="text-xs text-white/25">· Cliquez sur une cellule pour faire défiler les états</span>
      </div>

      {user && (
        <PointageGrid
          yearMonth={yearMonth}
          workers={workers}
          entries={entries}
          userId={user._id}
          onRemoveWorker={(workerId) => setActive({ workerId, active: false })}
        />
      )}

      <div className="mt-4">
        {addOpen ? (
          <form onSubmit={handleAddWorker} className="glass-card flex flex-wrap items-center gap-2 p-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nom et prénom"
              className="input-glass max-w-xs"
              autoFocus
            />
            <select value={newPost} onChange={(e) => setNewPost(e.target.value as WorkerPost)} className="input-glass max-w-[160px]">
              <option value="Technicien">Technicien</option>
              <option value="Chef d'équipe">Chef d'équipe</option>
              <option value="Chef chantier">Chef chantier</option>
              <option value="Superviseur">Superviseur</option>
            </select>
            <button type="submit" className="btn-primary px-4 py-2 text-sm">
              Ajouter
            </button>
            <button type="button" onClick={() => setAddOpen(false)} className="btn-ghost px-4 py-2 text-sm">
              Annuler
            </button>
          </form>
        ) : (
          <button onClick={() => setAddOpen(true)} className="btn-ghost">
            <Plus className="h-4 w-4" /> Ajouter un ouvrier
          </button>
        )}
      </div>
    </div>
  );
}

export default function PointagePage() {
  return (
    <RequireAuth>
      <PointageContent />
    </RequireAuth>
  );
}
