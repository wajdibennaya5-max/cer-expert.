"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { lookupTask, TASK_CODE_LIST } from "@/lib/constants/tasks";
import type { Id } from "@/convex/_generated/dataModel";

export interface QuantityRowData {
  _id?: Id<"quantityEntries">;
  rowNo: number;
  taskCode?: string;
  detail?: string;
  unit?: string;
  quantity?: number;
}

export default function QuantityTable({
  reportId,
  rows,
}: {
  reportId: Id<"journalReports">;
  rows: QuantityRowData[];
}) {
  const upsert = useMutation(api.journal.upsertQuantityRow);
  const remove = useMutation(api.journal.deleteQuantityRow);

  function addRow() {
    const nextNo = rows.length > 0 ? Math.max(...rows.map((r) => r.rowNo)) + 1 : 1;
    upsert({ reportId, rowNo: nextNo });
  }

  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="label-eyebrow">Quantités travaillées</p>
        <button type="button" onClick={addRow} className="btn-ghost px-3 py-1.5 text-xs">
          <Plus className="h-3.5 w-3.5" /> Ligne
        </button>
      </div>

      <div className="thin-scrollbar -mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[640px] border-separate border-spacing-y-1.5 text-sm">
          <thead>
            <tr className="text-left">
              <th className="w-10 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">No.</th>
              <th className="w-24 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Code</th>
              <th className="px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Détail</th>
              <th className="w-28 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Unité</th>
              <th className="w-24 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Quantité</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <QuantityRow key={row._id ?? row.rowNo} reportId={reportId} row={row} onUpsert={upsert} onDelete={remove} />
            ))}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <p className="py-6 text-center text-sm text-white/30">Aucune quantité saisie pour ce jour.</p>
      )}
    </div>
  );
}

function QuantityRow({
  reportId,
  row,
  onUpsert,
  onDelete,
}: {
  reportId: Id<"journalReports">;
  row: QuantityRowData;
  onUpsert: ReturnType<typeof useMutation<typeof api.journal.upsertQuantityRow>>;
  onDelete: ReturnType<typeof useMutation<typeof api.journal.deleteQuantityRow>>;
}) {
  const [detail, setDetail] = useState(row.detail ?? "");
  const [unit, setUnit] = useState(row.unit ?? "");
  const [quantity, setQuantity] = useState(row.quantity?.toString() ?? "");

  function commit(patch: Partial<{ taskCode: string | undefined; unit: string | undefined }> = {}) {
    onUpsert({
      rowId: row._id,
      reportId,
      rowNo: row.rowNo,
      taskCode: "taskCode" in patch ? patch.taskCode : row.taskCode,
      detail: detail || undefined,
      unit: "unit" in patch ? patch.unit : unit || undefined,
      quantity: quantity === "" ? undefined : Number(quantity),
    });
  }

  function handleCodeChange(code: string) {
    const def = lookupTask(code);
    if (def) setUnit(def.unit);
    commit({ taskCode: code || undefined, unit: def ? def.unit : unit || undefined });
  }

  return (
    <tr className="rounded-lg bg-white/[0.02]">
      <td className="rounded-l-lg px-2 py-2 text-white/40">{row.rowNo}.</td>
      <td className="px-2 py-2">
        <select value={row.taskCode ?? ""} onChange={(e) => handleCodeChange(e.target.value)} className="input-glass font-mono">
          <option value="">—</option>
          {TASK_CODE_LIST.map((t) => (
            <option key={t.code} value={t.code}>
              {t.code}
            </option>
          ))}
        </select>
      </td>
      <td className="px-2 py-2">
        <input value={detail} onChange={(e) => setDetail(e.target.value)} onBlur={() => commit()} className="input-glass" placeholder="Pose cuivre nu sous tranchée" />
      </td>
      <td className="px-2 py-2">
        <input value={unit} onChange={(e) => setUnit(e.target.value)} onBlur={() => commit()} className="input-glass" placeholder="ml" />
      </td>
      <td className="px-2 py-2">
        <input type="number" min="0" step="0.1" value={quantity} onChange={(e) => setQuantity(e.target.value)} onBlur={() => commit()} className="input-glass text-center" />
      </td>
      <td className="rounded-r-lg px-1 py-2 text-right">
        {row._id && (
          <button type="button" onClick={() => onDelete({ rowId: row._id! })} className="rounded-md p-1.5 text-white/20 transition-colors hover:bg-cer/10 hover:text-cer-300">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </td>
    </tr>
  );
}
