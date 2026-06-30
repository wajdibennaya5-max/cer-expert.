"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const STORAGE_KEY = "cer-expert:session-token";

interface CurrentUser {
  _id: Id<"users">;
  email: string;
  firstName: string;
  lastName: string;
  role: "Chef d'équipe" | "Chef chantier" | "Superviseur";
}

interface AuthContextValue {
  token: string | null;
  user: CurrentUser | null | undefined; // undefined = chargement
  setToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTokenState(window.localStorage.getItem(STORAGE_KEY));
    setHydrated(true);
  }, []);

  const user = useQuery(api.auth.currentUser, hydrated ? { token: token ?? undefined } : "skip");

  function setToken(next: string | null) {
    if (next) window.localStorage.setItem(STORAGE_KEY, next);
    else window.localStorage.removeItem(STORAGE_KEY);
    setTokenState(next);
  }

  return (
    <AuthContext.Provider value={{ token, user: hydrated ? user : undefined, setToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé à l'intérieur de <AuthProvider>.");
  return ctx;
}
