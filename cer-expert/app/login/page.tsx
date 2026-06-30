"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/useAuth";
import { parseConvexError } from "@/lib/utils";
import AuthShell from "@/components/auth/AuthShell";
import OtpInput from "@/components/auth/OtpInput";
import Link from "next/link";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setToken } = useAuth();

  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const requestOtp = useMutation(api.auth.requestOtp);
  const verifyOtp = useMutation(api.auth.verifyOtp);

  useEffect(() => {
    const prefill = params.get("email");
    if (prefill) setEmail(prefill);
    if (params.get("registered") === "1") {
      setNotice("Compte créé. Recevez votre code pour vous connecter.");
    }
  }, [params]);

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await requestOtp({ email });
      setStep("otp");
    } catch (err) {
      setError(parseConvexError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await verifyOtp({ email, code });
      setToken(result.token);
      router.replace("/dashboard");
    } catch (err) {
      setError(parseConvexError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Connexion sécurisée"
      title={step === "email" ? "Bon retour" : "Vérification"}
      subtitle={
        step === "email"
          ? "Connectez-vous avec un code à usage unique."
          : `Code envoyé à ${email}`
      }
    >
      {notice && step === "email" && (
        <div className="mb-4 rounded-lg border border-solar-500/30 bg-solar-500/10 px-3 py-2 text-xs text-solar-200">
          {notice}
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === "email" ? (
          <motion.form
            key="email-step"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleRequestOtp}
            className="flex flex-col gap-4"
          >
            <div>
              <label className="label-eyebrow mb-1.5 block">Adresse email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                  className="input-glass pl-9"
                />
              </div>
            </div>

            {error && <p className="text-xs text-cer-300">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary mt-1 w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Recevoir le code <ArrowRight className="h-4 w-4" /></>}
            </button>

            <p className="mt-2 text-center text-sm text-white/40">
              Pas encore de compte ?{" "}
              <Link href="/register" className="font-medium text-solar-400 hover:text-solar-300">
                S'inscrire
              </Link>
            </p>
          </motion.form>
        ) : (
          <motion.form
            key="otp-step"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleVerifyOtp}
            className="flex flex-col gap-5"
          >
            <OtpInput value={code} onChange={setCode} />

            {error && <p className="text-center text-xs text-cer-300">{error}</p>}

            <button type="submit" disabled={loading || code.length < 6} className="btn-primary w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Se connecter"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setError(null);
              }}
              className="flex items-center justify-center gap-1.5 text-sm text-white/40 hover:text-white/70"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Changer d'email
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthShell>
  );
}
