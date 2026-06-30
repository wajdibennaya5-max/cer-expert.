"use client";

import { useMutation } from "convex/react";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { cn, daysInMonth, weekdayLabel, isWeekendIso } from "@/lib/utils";
import { POINTAGE_LABELS, type PointageState } from "@/lib/constants/workers";
import type { Id } from "@/convex/_generated/dataModel";

interface WorkerRow {
  _id: Id<"workers">;
  fullName: string;
  post: string;
}

interface PointageEntryLite {
  workerId: Id<"workers">;
  date: string;
  state: PointageState;
}

export default function PointageGrid({
  yearMonth,
  workers,
  entries,
  userId,
  onRemoveWorker,
}: {
  yearMonth: string;
  workers: WorkerRow[];
  entries: PointageEntryLite[];
  userId: Id<"users">;
  onRemoveWorker: (workerId: Id<"workers">) => void;
}) {
  const cycleState = useMutation(api.pointage.cycleState);
  const days = daysInMonth(yearMonth);

  const lookup = new Map<string, PointageState>();
  for (const e of entries) lookup.set(`${e.workerId}_${e.date}`, e.state);

  return (
    <div className="glass-card overflow-hidden p-0">
      <div className="thin-scrollbar overflow-x-auto">
        <table className="border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 min-w-[180px] border-b border-r border-white/8 bg-ink-900 px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wide text-white/40">
                Ouvrier
              </th>
              {days.map((d) => {
                const dayNum = d.slice(-2);
                const weekend = isWeekendIso(d);
                return (
                  <th
                    key={d}
                    className={cn(
                      "min-w-[34px] border-b border-white/8 px-1 py-2 text-center text-[10px] font-medium",
                      weekend ? "bg-white/[0.025] text-white/30" : "text-white/40",
                    )}
                  >
                    <div>{weekdayLabel(d)}</div>
                    <div className="font-mono text-[11px] text-white/55">{dayNum}</div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {workers.map((w) => (
              <tr key={w._id} className="group">
                <td className="sticky left-0 z-10 border-b border-r border-white/8 bg-ink-900 px-4 py-2.5 group-hover:bg-ink-800">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-white/85">{w.fullName}</p>
                      <p className="text-[11px] text-white/35">{w.post}</p>
                    </div>
                    <button
                      onClick={() => onRemoveWorker(w._id)}
                      className="rounded-md p-1 text-white/15 opacity-0 transition-opacity hover:bg-cer/10 hover:text-cer-300 group-hover:opacity-100"
                      title="Retirer de l'équipe active"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
                {days.map((d) => {
                  const state = lookup.get(`${w._id}_${d}`);
                  const weekend = isWeekendIso(d);
                  return (
                    <td
                      key={d}
                      className={cn("border-b border-white/8 p-0.5 text-center", weekend && "bg-white/[0.015]")}
                    >
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => cycleState({ workerId: w._id, date: d, userId })}
                        className={cn(
                          "grid h-8 w-8 place-items-center rounded-md text-sm transition-colors",
                          !state && "hover:bg-white/8",
                          state === "present" && "bg-emerald-400/15",
                          state === "absent" && "bg-cer/20",
                          state === "conge" && "bg-solar-400/15",
                        )}
                        title={state ? POINTAGE_LABELS[state].label : "Cliquer pour pointer"}
                      >
                        {state ? POINTAGE_LABELS[state].icon : ""}
                      </motion.button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {workers.length === 0 && (
        <p className="px-5 py-10 text-center text-sm text-white/30">Aucun ouvrier actif. Ajoutez votre équipe ci-dessous.</p>
      )}
    </div>
  );
}
