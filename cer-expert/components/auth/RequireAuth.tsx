"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { Loader2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import AppShell from "@/components/ui/AppShell";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const seedWorkers = useMutation(api.workers.seed);
  const seedTasks = useMutation(api.tasks.seed);
  const seeded = useRef(false);

  useEffect(() => {
    if (user === null) router.replace("/login");
  }, [user, router]);

  useEffect(() => {
    // Seed idempotent : initialise l'équipe (Pointage_CER_2025-2026.xlsx)
    // et le référentiel C1-C46 (Codes de taches) au premier chargement
    // authentifié. Sans effet si les tables sont déjà peuplées.
    if (user && !seeded.current) {
      seeded.current = true;
      seedWorkers({}).catch(() => {});
      seedTasks({}).catch(() => {});
    }
  }, [user, seedWorkers, seedTasks]);

  if (user === undefined || user === null) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-5 w-5 animate-spin text-white/40" />
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
