"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sun, Cloud, CloudRain, Wind, LocateFixed, Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBrowserLocation, fetchGpsWeather } from "@/lib/openMeteo";

export interface WeatherState {
  ensoleille: boolean;
  nuageux: boolean;
  pluvieux: boolean;
  venteux: boolean;
}

interface WeatherCardProps {
  weather: WeatherState;
  temperatureMinC?: number;
  temperatureMaxC?: number;
  terrainState?: string;
  onChange: (patch: {
    weather?: WeatherState;
    temperatureMinC?: number;
    temperatureMaxC?: number;
    terrainState?: string;
  }) => void;
}

const CONDITIONS: { key: keyof WeatherState; label: string; icon: typeof Sun }[] = [
  { key: "ensoleille", label: "Ensoleillé", icon: Sun },
  { key: "nuageux", label: "Nuageux", icon: Cloud },
  { key: "pluvieux", label: "Pluvieux", icon: CloudRain },
  { key: "venteux", label: "Venteux", icon: Wind },
];

export default function WeatherCard({
  weather,
  temperatureMinC,
  temperatureMaxC,
  terrainState,
  onChange,
}: WeatherCardProps) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsSuccess, setGpsSuccess] = useState(false);

  async function handleGpsWeather() {
    setGpsLoading(true);
    setGpsError(null);
    setGpsSuccess(false);
    try {
      const position = await getBrowserLocation();
      const result = await fetchGpsWeather(position.coords.latitude, position.coords.longitude);
      onChange({
        weather: {
          ensoleille: result.ensoleille,
          nuageux: result.nuageux,
          pluvieux: result.pluvieux,
          venteux: result.venteux,
        },
        temperatureMaxC: Math.round(result.temperatureC),
      });
      setGpsSuccess(true);
      setTimeout(() => setGpsSuccess(false), 2500);
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : "Échec de la géolocalisation météo.");
    } finally {
      setGpsLoading(false);
    }
  }

  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="label-eyebrow">Météo</p>
        <button
          type="button"
          onClick={handleGpsWeather}
          disabled={gpsLoading}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/70 transition-colors hover:border-solar-400/50 hover:text-white"
        >
          {gpsLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : gpsSuccess ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <LocateFixed className="h-3.5 w-3.5 text-solar-400" />
          )}
          Météo GPS
        </button>
      </div>

      {gpsError && <p className="mb-3 text-xs text-cer-300">{gpsError}</p>}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CONDITIONS.map(({ key, label, icon: Icon }) => {
          const active = weather[key];
          return (
            <motion.button
              key={key}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onChange({ weather: { ...weather, [key]: !active } })}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 transition-colors",
                active
                  ? "border-solar-400/50 bg-solar-400/10 text-solar-200"
                  : "border-white/8 bg-white/[0.02] text-white/40 hover:border-white/15 hover:text-white/60",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-medium">{label}</span>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div>
          <label className="label-eyebrow mb-1.5 block">Min (°C)</label>
          <input
            type="number"
            value={temperatureMinC ?? ""}
            onChange={(e) => onChange({ temperatureMinC: e.target.value === "" ? undefined : Number(e.target.value) })}
            className="input-glass"
            placeholder="5"
          />
        </div>
        <div>
          <label className="label-eyebrow mb-1.5 block">Max (°C)</label>
          <input
            type="number"
            value={temperatureMaxC ?? ""}
            onChange={(e) => onChange({ temperatureMaxC: e.target.value === "" ? undefined : Number(e.target.value) })}
            className="input-glass"
            placeholder="12"
          />
        </div>
        <div>
          <label className="label-eyebrow mb-1.5 block">État du terrain</label>
          <input
            value={terrainState ?? ""}
            onChange={(e) => onChange({ terrainState: e.target.value })}
            className="input-glass"
            placeholder="Praticable"
          />
        </div>
      </div>
    </div>
  );
}
