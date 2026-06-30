"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import RequireAuth from "@/components/auth/RequireAuth";
import WeatherCard from "@/components/journal/WeatherCard";
import StoppagesCard from "@/components/journal/StoppagesCard";
import TimesheetTable from "@/components/journal/TimesheetTable";
import SupplyTable from "@/components/journal/SupplyTable";
import QuantityTable from "@/components/journal/QuantityTable";
import VisitsCard from "@/components/journal/VisitsCard";
import RemarksCard from "@/components/journal/RemarksCard";
import SignatureButton from "@/components/journal/SignatureButton";
import ValidateSendButton from "@/components/journal/ValidateSendButton";
import { todayIso } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";

function JournalContent() {
  const params = useParams<{ projectId: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const projectId = params.projectId as Id<"projects">;
  const date = search.get("date") ?? todayIso();

  const project = useQuery(api.projects.get, { projectId });
  const getOrCreate = useMutation(api.journal.getOrCreateForDate);
  const [reportId, setReportId] = useState<Id<"journalReports"> | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setReportId(null);
    getOrCreate({ projectId, date, userId: user._id }).then((id) => {
      if (!cancelled) setReportId(id);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, date, user?._id]);

  const full = useQuery(api.journal.getFull, reportId ? { reportId } : "skip");
  const workers = useQuery(api.workers.list, { activeOnly: true });
  const updateHeader = useMutation(api.journal.updateHeader);

  const signer = useQuery(
    api.users.get,
    full?.report.signedBy ? { userId: full.report.signedBy } : "skip",
  );

  function handleDateChange(nextDate: string) {
    router.push(`/journal/${projectId}?date=${nextDate}`);
  }

  if (project === undefined || full === undefined || workers === undefined) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-white/5" />
        <div className="glass-card h-40 animate-pulse" />
        <div className="glass-card h-64 animate-pulse" />
      </div>
    );
  }

  if (project === null || full === null) {
    return <p className="text-white/50">Rapport introuvable.</p>;
  }

  const { report, timesheet, supply, quantities, visits } = full;
  const isSent = report.status === "valide_envoye";

  return (
    <div className="pb-16">
      <button
        onClick={() => router.push(`/dashboard/${projectId}`)}
        className="mb-5 flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {project.name}
      </button>

      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="label-eyebrow mb-1">Journal de chantier</p>
          <h1 className="font-display text-2xl font-bold text-white md:text-3xl">
            {project.code} <span className="text-white/30">·</span> {project.name}
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <CalendarDays className="h-4 w-4 text-white/40" />
          <input
            type="date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            className="bg-transparent font-mono text-sm text-white outline-none [color-scheme:dark]"
          />
        </div>
      </div>

      {isSent && (
        <div className="mb-6 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] px-4 py-2.5 text-sm text-emerald-300">
          Ce rapport a déjà été validé et envoyé par email.
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <WeatherCard
            weather={report.weather}
            temperatureMinC={report.temperatureMinC}
            temperatureMaxC={report.temperatureMaxC}
            terrainState={report.terrainState}
            onChange={(patch) => updateHeader({ reportId: report._id, ...patch })}
          />

          <StoppagesCard
            weatherStoppage={report.weatherStoppage}
            weatherStoppageHours={report.weatherStoppageHours}
            supplyStoppage={report.supplyStoppage}
            supplyStoppageHours={report.supplyStoppageHours}
            onChange={(patch) => updateHeader({ reportId: report._id, ...patch })}
          />

          <TimesheetTable reportId={report._id} rows={timesheet} workers={workers} />
          <SupplyTable reportId={report._id} rows={supply} />
          <QuantityTable reportId={report._id} rows={quantities} />
          <VisitsCard reportId={report._id} visits={visits} />

          <RemarksCard
            hseNotes={report.hseNotes}
            photosUrl={report.photosUrl}
            remarksRaw={report.remarksRaw}
            remarksAi={report.remarksAi}
            projectName={project.name}
            date={report.date}
            onChange={(patch) => updateHeader({ reportId: report._id, ...patch })}
          />
        </div>

        <div className="flex flex-col gap-5">
          {user && (
            <SignatureButton
              reportId={report._id}
              userId={user._id}
              signed={Boolean(report.signedBy)}
              signedAt={report.signedAt}
              signerName={signer ? `${signer.firstName} ${signer.lastName}` : undefined}
            />
          )}
          <ValidateSendButton reportId={report._id} alreadySent={isSent} />
        </div>
      </div>
    </div>
  );
}

function JournalPage() {
  return (
    <RequireAuth>
      <JournalContent />
    </RequireAuth>
  );
}

export default function JournalPageWrapper() {
  return (
    <Suspense fallback={null}>
      <JournalPage />
    </Suspense>
  );
}
