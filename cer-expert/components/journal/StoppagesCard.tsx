"use client";

import { cn } from "@/lib/utils";

interface StoppagesCardProps {
  weatherStoppage: boolean;
  weatherStoppageHours?: number;
  supplyStoppage: boolean;
  supplyStoppageHours?: number;
  onChange: (patch: {
    weatherStoppage?: boolean;
    weatherStoppageHours?: number;
    supplyStoppage?: boolean;
    supplyStoppageHours?: number;
  }) => void;
}

function StoppageRow({
  label,
  active,
  hours,
  onToggle,
  onHoursChange,
}: {
  label: string;
  active: boolean;
  hours?: number;
  onToggle: (next: boolean) => void;
  onHoursChange: (hours: number | undefined) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-white/8 bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-white/70">{label}</span>
      <div className="flex items-center gap-3">
        <div className="flex overflow-hidden rounded-lg border border-white/10">
          <button
            type="button"
            onClick={() => onToggle(false)}
            className={cn(
              "px-3 py-1.5 text-xs font-medium transition-colors",
              !active ? "bg-white/10 text-white" : "text-white/35 hover:text-white/60",
            )}
          >
            Non
          </button>
          <button
            type="button"
            onClick={() => onToggle(true)}
            className={cn(
              "px-3 py-1.5 text-xs font-medium transition-colors",
              active ? "bg-cer text-white" : "text-white/35 hover:text-white/60",
            )}
          >
            Oui
          </button>
        </div>
        {active && (
          <input
            type="number"
            min="0"
            step="0.5"
            value={hours ?? ""}
            onChange={(e) => onHoursChange(e.target.value === "" ? undefined : Number(e.target.value))}
            placeholder="h"
            className="input-glass w-16 text-center"
          />
        )}
      </div>
    </div>
  );
}

export default function StoppagesCard({
  weatherStoppage,
  weatherStoppageHours,
  supplyStoppage,
  supplyStoppageHours,
  onChange,
}: StoppagesCardProps) {
  return (
    <div className="glass-card p-5">
      <p className="label-eyebrow mb-4">Arrêts de travail</p>
      <div className="flex flex-col gap-3">
        <StoppageRow
          label="En raison des conditions météorologiques"
          active={weatherStoppage}
          hours={weatherStoppageHours}
          onToggle={(next) => onChange({ weatherStoppage: next })}
          onHoursChange={(h) => onChange({ weatherStoppageHours: h })}
        />
        <StoppageRow
          label="En raison d'un manque de fournitures"
          active={supplyStoppage}
          hours={supplyStoppageHours}
          onToggle={(next) => onChange({ supplyStoppage: next })}
          onHoursChange={(h) => onChange({ supplyStoppageHours: h })}
        />
      </div>
    </div>
  );
}
