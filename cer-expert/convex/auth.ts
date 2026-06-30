import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 jours

function randomOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function randomToken(): string {
  // Suffisant pour un jeton de session côté Convex (pas un secret crypto fort)
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 36).toString(36)).join("");
}

/** Étape 1 de l'inscription : crée le profil utilisateur (pas encore connecté). */
export const register = mutation({
  args: {
    email: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    role: v.union(
      v.literal("Chef d'équipe"),
      v.literal("Chef chantier"),
      v.literal("Superviseur"),
    ),
  },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) {
      throw new Error("Un compte existe déjà avec cet email. Connectez-vous via OTP.");
    }
    const userId = await ctx.db.insert("users", {
      email,
      firstName: args.firstName,
      lastName: args.lastName,
      role: args.role,
      createdAt: Date.now(),
    });
    return { userId };
  },
});

/** Étape 1 de la connexion : génère un OTP et déclenche l'envoi d'email. */
export const requestOtp = mutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (!user) {
      throw new Error("Aucun compte avec cet email. Inscrivez-vous d'abord.");
    }

    const code = randomOtp();
    await ctx.db.insert("otpCodes", {
      email,
      code,
      expiresAt: Date.now() + OTP_TTL_MS,
      consumed: false,
    });

    await ctx.scheduler.runAfter(0, internal.emails.sendOtpEmail, {
      email,
      firstName: user.firstName,
      code,
    });

    return { ok: true };
  },
});

/** Étape 2 de la connexion : vérifie le code et crée une session. */
export const verifyOtp = mutation({
  args: { email: v.string(), code: v.string() },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();

    const candidates = await ctx.db
      .query("otpCodes")
      .withIndex("by_email", (q) => q.eq("email", email))
      .order("desc")
      .take(5);

    const match = candidates.find((c) => !c.consumed && c.code === args.code && c.expiresAt > Date.now());
    if (!match) {
      throw new Error("Code invalide ou expiré.");
    }

    await ctx.db.patch(match._id, { consumed: true });

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (!user) throw new Error("Utilisateur introuvable.");

    const token = randomToken();
    await ctx.db.insert("sessions", {
      userId: user._id,
      token,
      expiresAt: Date.now() + SESSION_TTL_MS,
      createdAt: Date.now(),
    });

    return { token, user };
  },
});

/** Résout la session courante à partir du token stocké côté client. */
export const currentUser = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.token) return null;
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token as string))
      .unique();
    if (!session || session.expiresAt < Date.now()) return null;
    const user = await ctx.db.get(session.userId);
    return user;
  },
});

export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();
    if (session) await ctx.db.delete(session._id);
    return { ok: true };
  },
});

/** Purge interne des OTP expirés (à brancher sur un cron si souhaité). */
export const purgeExpiredOtps = internalMutation({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("otpCodes").collect();
    const now = Date.now();
    for (const otp of all) {
      if (otp.expiresAt < now) await ctx.db.delete(otp._id);
    }
  },
});
