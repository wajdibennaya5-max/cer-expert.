"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export interface SupplyRowData {
  _id?: Id<"supplyEntries">;
  rowNo: number;
  equipmentType?: string;
  rentalHours?: number;
  deliveryNoteNumber?: string;
  arrivalTime?: string;
  unloadingEndTime?: string;
}

export default function SupplyTable({
  reportId,
  rows,
}: {
  reportId: Id<"journalReports">;
  rows: SupplyRowData[];
}) {
  const upsert = useMutation(api.journal.upsertSupplyRow);
  const remove = useMutation(api.journal.deleteSupplyRow);

  function addRow() {
    const nextNo = rows.length > 0 ? Math.max(...rows.map((r) => r.rowNo)) + 1 : 1;
    upsert({ reportId, rowNo: nextNo });
  }

  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="label-eyebrow">Approvisionnement (matériel / engins / livraison)</p>
        <button type="button" onClick={addRow} className="btn-ghost px-3 py-1.5 text-xs">
          <Plus className="h-3.5 w-3.5" /> Ligne
        </button>
      </div>

      <div className="thin-scrollbar -mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[680px] border-separate border-spacing-y-1.5 text-sm">
          <thead>
            <tr className="text-left">
              <th className="w-10 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">No.</th>
              <th className="px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Type d'engin</th>
              <th className="w-24 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">H. location</th>
              <th className="w-32 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">N° bon livraison</th>
              <th className="w-24 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Arrivée</th>
              <th className="w-28 px-2 text-[11px] font-medium uppercase tracking-wide text-white/35">Fin déchargement</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <SupplyRow key={row._id ?? row.rowNo} reportId={reportId} row={row} onUpsert={upsert} onDelete={remove} />
            ))}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <p className="py-6 text-center text-sm text-white/30">Aucune livraison enregistrée pour ce jour.</p>
      )}
    </div>
  );
}

function SupplyRow({
  reportId,
  row,
  onUpsert,
  onDelete,
}: {
  reportId: Id<"journalReports">;
  row: SupplyRowData;
  onUpsert: ReturnType<typeof useMutation<typeof api.journal.upsertSupplyRow>>;
  onDelete: ReturnType<typeof useMutation<typeof api.journal.deleteSupplyRow>>;
}) {
  const [equipmentType, setEquipmentType] = useState(row.equipmentType ?? "");
  const [rentalHours, setRentalHours] = useState(row.rentalHours?.toString() ?? "");
  const [deliveryNote, setDeliveryNote] = useState(row.deliveryNoteNumber ?? "");
  const [arrival, setArrival] = useState(row.arrivalTime ?? "");
  const [unloadingEnd, setUnloadingEnd] = useState(row.unloadingEndTime ?? "");

  function commit() {
    onUpsert({
      rowId: row._id,
      reportId,
      rowNo: row.rowNo,
      equipmentType: equipmentType || undefined,
      rentalHours: rentalHours === "" ? undefined : Number(rentalHours),
      deliveryNoteNumber: deliveryNote || undefined,
      arrivalTime: arrival || undefined,
      unloadingEndTime: unloadingEnd || undefined,
    });
  }

  return (
    <tr className="rounded-lg bg-white/[0.02]">
      <td className="rounded-l-lg px-2 py-2 text-white/40">{row.rowNo}.</td>
      <td className="px-2 py-2">
        <input value={equipmentType} onChange={(e) => setEquipmentType(e.target.value)} onBlur={commit} className="input-glass" placeholder="Grue mobile" />
      </td>
      <td className="px-2 py-2">
        <input type="number" min="0" step="0.5" value={rentalHours} onChange={(e) => setRentalHours(e.target.value)} onBlur={commit} className="input-glass text-center" />
      </td>
      <td className="px-2 py-2">
        <input value={deliveryNote} onChange={(e) => setDeliveryNote(e.target.value)} onBlur={commit} className="input-glass font-mono" />
      </td>
      <td className="px-2 py-2">
        <input type="time" value={arrival} onChange={(e) => setArrival(e.target.value)} onBlur={commit} className="input-glass" />
      </td>
      <td className="px-2 py-2">
        <input type="time" value={unloadingEnd} onChange={(e) => setUnloadingEnd(e.target.value)} onBlur={commit} className="input-glass" />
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
