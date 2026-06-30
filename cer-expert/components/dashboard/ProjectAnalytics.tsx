"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { TrendingUp, FileCheck2, Clock } from "lucide-react";

interface AnalyticsData {
  reportCount: number;
  totalHours: number;
  productivityRate: number;
  hoursByDate: { date: string; hours: number }[];
}

/**
 * "Barre de progression" = part des rapports journaliers validés et
 * envoyés (status "valide_envoye") par rapport au total de rapports
 * créés pour ce projet — la mesure d'avancement la plus fiable
 * disponible dans le schéma (le fichier Excel source ne fournit pas de
 * quantité-cible par projet pour calculer un % physique d'avancement).
 */
export default function ProjectAnalytics({
  analytics,
  validatedCount,
}: {
  analytics: AnalyticsData;
  validatedCount: number;
}) {
  const progressPct = analytics.reportCount > 0 ? Math.round((validatedCount / analytics.reportCount) * 100) : 0;
  const productivityPct = Math.round(analytics.productivityRate * 100);

  const chartData = analytics.hoursByDate.map((d) => ({
    date: d.date.slice(5), // MM-DD
    heures: d.hours,
  }));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="glass-card p-5 lg:col-span-1">
        <div className="mb-3 flex items-center gap-2 text-white/50">
          <FileCheck2 className="h-4 w-4" />
          <span className="label-eyebrow">Rapports validés</span>
        </div>
        <p className="font-display text-3xl font-bold text-white">{progressPct}%</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cer to-solar-400 transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-white/40">
          {validatedCount} / {analytics.reportCount} rapport(s) envoyés
        </p>
      </div>

      <div className="glass-card p-5 lg:col-span-1">
        <div className="mb-3 flex items-center gap-2 text-white/50">
          <TrendingUp className="h-4 w-4" />
          <span className="label-eyebrow">Taux de productivité</span>
        </div>
        <p className="font-display text-3xl font-bold text-white">{productivityPct}%</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-solar-400 transition-all duration-700"
            style={{ width: `${productivityPct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-white/40">Heures sur tâche codée / heures totales saisies</p>
      </div>

      <div className="glass-card p-5 lg:col-span-1">
        <div className="mb-3 flex items-center gap-2 text-white/50">
          <Clock className="h-4 w-4" />
          <span className="label-eyebrow">Heures cumulées</span>
        </div>
        <p className="font-display text-3xl font-bold text-white">{analytics.totalHours}h</p>
        <p className="mt-2 text-xs text-white/40">Sur {analytics.reportCount} jour(s) de chantier rapportés</p>
      </div>

      <div className="glass-card p-5 lg:col-span-3">
        <p className="label-eyebrow mb-4">Heures travaillées par jour</p>
        {chartData.length === 0 ? (
          <p className="py-10 text-center text-sm text-white/30">Aucune donnée pour le moment.</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip
                contentStyle={{
                  background: "#15151f",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: "rgba(255,255,255,0.6)" }}
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
              />
              <Bar dataKey="heures" fill="#b31b1b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
