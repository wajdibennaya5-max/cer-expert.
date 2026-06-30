"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { lookupTask, TASK_CODE_LIST } from "@/lib/constants/tasks";
import type { Id } from "@/convex/_generated/dataModel";

const AUTRE = "__autre__";

export interface TimesheetRowData {
  _id?: Id<"timesheetEntries">;
  rowNo: number;
  workerId?: Id<"workers">;
  workerNameOverride?: string;
  post?: string;
  taskCode?: string;
  taskName?: string;
  hours?: number;
}

interface WorkerOption {
  _id: Id<"workers">;
  fullName: string;
  post: string;
}

interface TimesheetTableProps {
  reportId: Id<"journalReports">;
  rows: TimesheetRowData[];
  workers: WorkerOption[];
}

export default function TimesheetTable({ reportId, rows, workers }: TimesheetTableProps) {
  const upsert = useMutation(api.journal.upsertTimesheetRow);
  const remove = useMutation(api.journal.deleteTimesheetRow);

  function addRow() {
    const nextNo = rows.length > 0 ? Math.max(...rows.map((r) => r.rowNo)) + 1 : 1;
    upsert({ reportId, rowNo: nextNo });
  }

  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="label-eyebrow">Feuille de temps</p>
        <button type="button" onClick={addRow} className="btn-ghost px-3 py-1.5 text-xs">
          <Plus className="h-3.5 w-3.5" /> Ligne
        </button>
      </div>

      <div className="thin-scrollbar -mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[720px] border-separate border-spacing-y-1.5 text-sm">
          <thead>
            <tr className="text-left">
              <th className="w-10 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">No.</th>
              <th className="px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Nom et prénom</th>
              <th className="w-32 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Poste</th>
              <th className="w-24 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Code</th>
              <th className="px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Tâche (auto)</th>
              <th className="w-20 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Temps</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <TimesheetRow
                key={row._id ?? row.rowNo}
                reportId={reportId}
                row={row}
                workers={workers}
                onUpsert={upsert}
                onDelete={remove}
              />
            ))}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <p className="py-6 text-center text-sm text-white/30">
          Aucune ligne. Cliquez sur « Ligne » pour ajouter un intervenant.
        </p>
      )}
    </div>
  );
}

function TimesheetRow({
  reportId,
  row,
  workers,
  onUpsert,
  onDelete,
}: {
  reportId: Id<"journalReports">;
  row: TimesheetRowData;
  workers: WorkerOption[];
  onUpsert: ReturnType<typeof useMutation<typeof api.journal.upsertTimesheetRow>>;
  onDelete: ReturnType<typeof useMutation<typeof api.journal.deleteTimesheetRow>>;
}) {
  // État local pour une saisie fluide ; on ne committe vers Convex que sur
  // les événements discrets (changement de select, blur des champs texte)
  // afin d'éviter un aller-retour réseau à chaque frappe.
  const [post, setPost] = useState(row.post ?? "");
  const [hours, setHours] = useState(row.hours?.toString() ?? "");
  const [overrideName, setOverrideName] = useState(row.workerNameOverride ?? "");

  const selectValue = row.workerId ?? (row.workerNameOverride !== undefined ? AUTRE : "");
  const taskDef = lookupTask(row.taskCode);

  function commit(patch: Partial<{
    workerId: Id<"workers"> | undefined;
    workerNameOverride: string | undefined;
    post: string | undefined;
    taskCode: string | undefined;
    hours: number | undefined;
  }>) {
    onUpsert({
      rowId: row._id,
      reportId,
      rowNo: row.rowNo,
      workerId: "workerId" in patch ? patch.workerId : row.workerId,
      workerNameOverride: "workerNameOverride" in patch ? patch.workerNameOverride : row.workerNameOverride,
      post: "post" in patch ? patch.post : post || undefined,
      taskCode: "taskCode" in patch ? patch.taskCode : row.taskCode,
      hours: "hours" in patch ? patch.hours : hours === "" ? undefined : Number(hours),
    });
  }

  function handleWorkerChange(value: string) {
    if (value === AUTRE) {
      commit({ workerId: undefined, workerNameOverride: overrideName || "" });
    } else if (value === "") {
      commit({ workerId: undefined, workerNameOverride: undefined });
    } else {
      const worker = workers.find((w) => w._id === value);
      const nextPost = worker?.post ?? post;
      setPost(nextPost);
      commit({ workerId: value as Id<"workers">, workerNameOverride: undefined, post: nextPost });
    }
  }

  return (
    <tr className="rounded-lg bg-white/[0.02] align-top">
      <td className="rounded-l-lg px-2 py-2 text-white/40">{row.rowNo}.</td>

      <td className="px-2 py-2">
        <select
          value={selectValue}
          onChange={(e) => handleWorkerChange(e.target.value)}
          className="input-glass"
        >
          <option value="">— Sélectionner —</option>
          {workers.map((w) => (
            <option key={w._id} value={w._id}>
              {w.fullName}
            </option>
          ))}
          <option value={AUTRE}>Autre…</option>
        </select>
        {selectValue === AUTRE && (
          <input
            value={overrideName}
            onChange={(e) => setOverrideName(e.target.value)}
            onBlur={() => commit({ workerNameOverride: overrideName, workerId: undefined })}
            placeholder="Nom de la personne"
            className="input-glass mt-1.5"
          />
        )}
      </td>

      <td className="px-2 py-2">
        <input
          value={post}
          onChange={(e) => setPost(e.target.value)}
          onBlur={() => commit({ post: post || undefined })}
          placeholder="Technicien"
          className="input-glass"
        />
      </td>

      <td className="px-2 py-2">
        <select
          value={row.taskCode ?? ""}
          onChange={(e) => commit({ taskCode: e.target.value || undefined })}
          className="input-glass font-mono"
        >
          <option value="">—</option>
          {TASK_CODE_LIST.map((t) => (
            <option key={t.code} value={t.code}>
              {t.code}
            </option>
          ))}
        </select>
      </td>

      <td className="px-2 py-2">
        <div className="rounded-lg border border-white/5 bg-white/[0.015] px-3 py-2 text-xs text-white/55">
          {taskDef ? (
            <>
              {taskDef.name}
              <span className="ml-1.5 text-white/30">· {taskDef.unit}</span>
            </>
          ) : (
            <span className="text-white/25">Sélectionnez un code</span>
          )}
        </div>
      </td>

      <td className="px-2 py-2">
        <input
          type="number"
          min="0"
          step="0.5"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          onBlur={() => commit({ hours: hours === "" ? undefined : Number(hours) })}
          placeholder="8"
          className="input-glass text-center"
        />
      </td>

      <td className="rounded-r-lg px-1 py-2 text-right">
        {row._id && (
          <button
            type="button"
            onClick={() => onDelete({ rowId: row._id! })}
            className="rounded-md p-1.5 text-white/20 transition-colors hover:bg-cer/10 hover:text-cer-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </td>
    </tr>
  );
}
