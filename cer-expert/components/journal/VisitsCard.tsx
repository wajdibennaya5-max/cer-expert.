"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { Plus, Trash2, Users } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export interface VisitData {
  _id: Id<"visits">;
  visitorName: string;
  organization?: string;
  reason?: string;
}

export default function VisitsCard({ reportId, visits }: { reportId: Id<"journalReports">; visits: VisitData[] }) {
  const addVisit = useMutation(api.journal.addVisit);
  const deleteVisit = useMutation(api.journal.deleteVisit);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [reason, setReason] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await addVisit({ reportId, visitorName: name.trim(), organization: organization || undefined, reason: reason || undefined });
    setName("");
    setOrganization("");
    setReason("");
    setOpen(false);
  }

  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="label-eyebrow">Visites</p>
        <button type="button" onClick={() => setOpen((v) => !v)} className="btn-ghost px-3 py-1.5 text-xs">
          <Plus className="h-3.5 w-3.5" /> Visiteur
        </button>
      </div>

      {open && (
        <form onSubmit={handleAdd} className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-white/8 bg-white/[0.02] p-3 sm:grid-cols-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom et prénom" className="input-glass" required />
          <input value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Organisation" className="input-glass" />
          <div className="flex gap-2">
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motif" className="input-glass" />
            <button type="submit" className="btn-primary px-3">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {visits.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Users className="h-5 w-5 text-white/15" />
          <p className="text-sm text-white/30">Aucune visite enregistrée pour ce jour.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {visits.map((v) => (
            <div key={v._id} className="flex items-center justify-between rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5">
              <div>
                <p className="text-sm font-medium text-white/85">{v.visitorName}</p>
                <p className="text-xs text-white/40">
                  {v.organization ?? "—"} {v.reason && `· ${v.reason}`}
                </p>
              </div>
              <button onClick={() => deleteVisit({ visitId: v._id })} className="rounded-md p-1.5 text-white/20 hover:bg-cer/10 hover:text-cer-300">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
