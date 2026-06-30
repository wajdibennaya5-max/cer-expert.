"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useMutation } from "convex/react";
import { LayoutDashboard, CalendarCheck2, LogOut, Sun } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Projets", icon: LayoutDashboard },
  { href: "/pointage", label: "Pointage", icon: CalendarCheck2 },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, token, setToken } = useAuth();
  const logout = useMutation(api.auth.logout);

  async function handleLogout() {
    if (token) {
      try {
        await logout({ token });
      } catch {
        // La session était peut-être déjà expirée côté serveur — on
        // efface quand même le token local pour déconnecter l'utilisateur.
      }
    }
    setToken(null);
  }

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-[76px] flex-col items-center justify-between border-r border-white/5 bg-ink-950/60 py-6 backdrop-blur-glass md:w-[220px] md:items-stretch md:px-4">
        <div>
          <div className="mb-10 flex items-center gap-2 px-1 md:px-2">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-cer to-cer-700 shadow-glow-cer">
              <Sun className="h-5 w-5 text-solar-100" strokeWidth={2.2} />
            </div>
            <div className="hidden md:block">
              <p className="font-display text-sm font-bold leading-none text-white">CER EXPERT</p>
              <p className="text-[11px] text-white/40">Chantier PV</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active ? "bg-cer/15 text-white" : "text-white/55 hover:bg-white/5 hover:text-white",
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 -z-10 rounded-lg border border-cer/40"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="hidden md:block">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3 px-1 md:px-2">
          {user && (
            <div className="hidden md:block">
              <p className="truncate text-xs font-medium text-white/80">
                {user.firstName} {user.lastName}
              </p>
              <p className="truncate text-[11px] text-white/35">{user.role}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/50 transition-colors hover:bg-white/5 hover:text-white"
            title="Se déconnecter"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span className="hidden md:block">Déconnexion</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl px-5 py-8 md:px-8">{children}</div>
      </main>
    </div>
  );
}
