"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { api } from "@/convex/_generated/api";
import { parseConvexError, cn } from "@/lib/utils";
import { APP_ROLES, type AppRole } from "@/lib/constants/workers";
import AuthShell from "@/components/auth/AuthShell";

export default function RegisterPage() {
  const router = useRouter();
  const register = useMutation(api.auth.register);

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState<AppRole>("Chef d'équipe");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ email, firstName, lastName, role });
      router.replace(`/login?email=${encodeURIComponent(email)}&registered=1`);
    } catch (err) {
      setError(parseConvexError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Nouveau compte"
      title="Rejoindre CER Expert"
      subtitle="Quelques informations pour démarrer."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-eyebrow mb-1.5 block">Prénom</label>
            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Wajdi"
              className="input-glass"
            />
          </div>
          <div>
            <label className="label-eyebrow mb-1.5 block">Nom</label>
            <input
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Bennaya"
              className="input-glass"
            />
          </div>
        </div>

        <div>
          <label className="label-eyebrow mb-1.5 block">Adresse email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.com"
            className="input-glass"
          />
        </div>

        <div>
          <label className="label-eyebrow mb-1.5 block">Rôle</label>
          <div className="grid grid-cols-1 gap-2">
            {APP_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors",
                  role === r
                    ? "border-cer-400/60 bg-cer/15 text-white"
                    : "border-white/10 bg-white/[0.02] text-white/55 hover:border-white/20 hover:text-white/80",
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-xs text-cer-300">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary mt-1 w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Créer mon compte <ArrowRight className="h-4 w-4" /></>}
        </button>

        <p className="mt-1 text-center text-sm text-white/40">
          Déjà inscrit ?{" "}
          <Link href="/login" className="font-medium text-solar-400 hover:text-solar-300">
            Se connecter
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
