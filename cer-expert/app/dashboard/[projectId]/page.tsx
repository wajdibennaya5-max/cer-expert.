"use client";

import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, MapPin, Zap, NotebookPen, ChevronRight } from "lucide-react";
import { api } from "@/convex/_generated/api";
import RequireAuth from "@/components/auth/RequireAuth";
import ProjectAnalytics from "@/components/dashboard/ProjectAnalytics";
import { todayIso, cn } from "@/lib/utils";
import type { Doc, Id } from "@/convex/_generated/dataModel";

const STATUS_OPTIONS: { value: Doc<"projects">["status"]; label: string }[] = [
  { value: "actif", label: "Actif" },
  { value: "en_pause", label: "En pause" },
  { value: "termine", label: "Terminé" },
];

function ProjectDetailContent() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const projectId = params.projectId as Id<"projects">;

  const project = useQuery(api.projects.get, { projectId });
  const analytics = useQuery(api.projects.analytics, { projectId });
  const reports = useQuery(api.journal.listForProject, { projectId });
  const updateProject = useMutation(api.projects.update);

  if (project === undefined || analytics === undefined || reports === undefined) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-white/5" />
        <div className="glass-card h-32 animate-pulse" />
      </div>
    );
  }

  if (project === null) {
    return <p className="text-white/50">Projet introuvable.</p>;
  }

  const validatedCount = reports.filter((r) => r.status === "valide_envoye").length;
  const sortedReports = [...reports].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <button
        onClick={() => router.push("/dashboard")}
        className="mb-5 flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Tous les projets
      </button>

      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="font-mono text-xs tracking-wide text-white/35">{project.code}</p>
          <h1 className="mt-0.5 font-display text-2xl font-bold text-white md:text-3xl">{project.name}</h1>
          <div className="mt-2 flex items-center gap-4 text-sm text-white/45">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> {project.location}
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-solar-400" /> {project.kwc} kWc
            </span>
          </div>
          <div className="mt-3 flex overflow-hidden rounded-lg border border-white/10 w-fit">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => updateProject({ projectId, status: opt.value })}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium transition-colors",
                  project.status === opt.value
                    ? "bg-cer text-white"
                    : "bg-white/[0.02] text-white/40 hover:text-white/70",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => router.push(`/journal/${projectId}?date=${todayIso()}`)}
          className="btn-primary sweep-edge rounded-xl"
        >
          <NotebookPen className="h-4 w-4" /> Rapport du jour
        </button>
      </div>

      <ProjectAnalytics analytics={analytics} validatedCount={validatedCount} />

      <div className="mt-8">
        <p className="label-eyebrow mb-3">Historique des rapports</p>
        {sortedReports.length === 0 ? (
          <div className="glass-card px-5 py-8 text-center text-sm text-white/40">
            Aucun rapport journalier pour ce projet pour le moment.
          </div>
        ) : (
          <div className="glass-card divide-y divide-white/5 overflow-hidden">
            {sortedReports.map((report) => (
              <button
                key={report._id}
                onClick={() => router.push(`/journal/${projectId}?date=${report.date}`)}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      report.status === "valide_envoye" ? "bg-emerald-400" : "bg-solar-400",
                    )}
                  />
                  <span className="font-mono text-sm text-white/80">{report.date}</span>
                  <span className="text-xs text-white/35">
                    {report.status === "valide_envoye" ? "Envoyé" : "Brouillon"}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-white/25" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectDetailPage() {
  return (
    <RequireAuth>
      <ProjectDetailContent />
    </RequireAuth>
  );
}
