"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { generateDefaultProgress, allSessions, getStats } from "./curriculum";

// ── Types ───────────────────────────────────────────────────────────────────

export type SessionProgress = { completed: boolean; level: number };
export type ProgressMap = Record<string, SessionProgress>;
export type ReviewChecks = Record<string, boolean>;

export type User = {
  /** Stable unique id (lowercase username). Used as the auth login id. */
  id: string;
  /** Original username entered at signup (preserves casing for display fallback). */
  username: string;
  /** Display name shown in UI. Defaults to username; user-editable via rename. */
  name: string;
  /** Hashed password. We don't store plaintext. */
  passwordHash: string;
  /** Avatar color (hex). */
  color: string;
  progress: ProgressMap;
  reviewChecks: ReviewChecks;
  createdAt: number;
};

export type UsersMap = Record<string, User>;

type AuthError = string | null;

type StoreState = {
  users: UsersMap;
  /** Logged-in user id, or null if logged out. */
  currentUserId: string | null;
  /** Last auth error message (for login/signup forms to display). */
  authError: AuthError;

  // ── Auth actions ──
  signup: (username: string, password: string, color?: string) => boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  clearAuthError: () => void;

  // ── Profile actions ──
  rename: (newName: string) => boolean;
  changePassword: (oldPassword: string, newPassword: string) => boolean;
  changeColor: (color: string) => void;

  // ── Progress actions (operate on the current user) ──
  toggleComplete: (sessionId: string) => void;
  setLevel: (sessionId: string, level: number) => void;
  setReviewCheck: (key: string, val: boolean) => void;
};

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Tiny non-cryptographic hash. This is a client-side demo app — real auth
 * would happen server-side with bcrypt/argon2. We just want to avoid storing
 * the literal password in localStorage. DO NOT use this for anything real.
 */
const hashPassword = (password: string): string => {
  let h1 = 0xdeadbeef ^ password.length;
  let h2 = 0x41c6ce57 ^ password.length;
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
};

const normalizeId = (username: string) => username.trim().toLowerCase();

export const PALETTE = [
  "#185FA5", "#0F6E56", "#534AB7", "#BA7517",
  "#C0392B", "#7A2D8E", "#1F8A70", "#D4476A",
];

// Pick the next unused palette color for a new signup.
const pickNextColor = (users: UsersMap): string => {
  const used = new Set(Object.values(users).map(u => u.color));
  const free = PALETTE.find(c => !used.has(c));
  return free || PALETTE[Object.keys(users).length % PALETTE.length];
};

// ── Store ───────────────────────────────────────────────────────────────────

export const useMasteryStore = create<StoreState>()(
  persist(
    (set, get) => ({
      users: {},
      currentUserId: null,
      authError: null,

      // ── Signup ──
      signup: (username, password, colorOverride) => {
        const trimmed = username.trim();
        if (trimmed.length < 3) {
          set({ authError: "Username must be at least 3 characters." });
          return false;
        }
        if (password.length < 4) {
          set({ authError: "Password must be at least 4 characters." });
          return false;
        }
        const id = normalizeId(trimmed);
        const state = get();
        if (state.users[id]) {
          set({ authError: `Username "${trimmed}" is already taken.` });
          return false;
        }
        const color = colorOverride || pickNextColor(state.users);
        const newUser: User = {
          id,
          username: trimmed,
          name: trimmed,
          passwordHash: hashPassword(password),
          color,
          progress: generateDefaultProgress(),
          reviewChecks: {},
          createdAt: Date.now(),
        };
        set({
          users: { ...state.users, [id]: newUser },
          currentUserId: id,
          authError: null,
        });
        return true;
      },

      // ── Login ──
      login: (username, password) => {
        const id = normalizeId(username);
        const state = get();
        const user = state.users[id];
        if (!user) {
          set({ authError: `No account found for "${username}".` });
          return false;
        }
        if (user.passwordHash !== hashPassword(password)) {
          set({ authError: "Incorrect password." });
          return false;
        }
        set({ currentUserId: id, authError: null });
        return true;
      },

      logout: () => set({ currentUserId: null, authError: null }),
      clearAuthError: () => set({ authError: null }),

      // ── Profile ──
      rename: (newName) => {
        const trimmed = newName.trim();
        if (trimmed.length < 1) {
          set({ authError: "Display name cannot be empty." });
          return false;
        }
        const state = get();
        if (!state.currentUserId) return false;
        const u = state.users[state.currentUserId];
        set({
          users: {
            ...state.users,
            [u.id]: { ...u, name: trimmed },
          },
          authError: null,
        });
        return true;
      },

      changePassword: (oldPassword, newPassword) => {
        if (newPassword.length < 4) {
          set({ authError: "New password must be at least 4 characters." });
          return false;
        }
        const state = get();
        if (!state.currentUserId) return false;
        const u = state.users[state.currentUserId];
        if (u.passwordHash !== hashPassword(oldPassword)) {
          set({ authError: "Current password is incorrect." });
          return false;
        }
        set({
          users: {
            ...state.users,
            [u.id]: { ...u, passwordHash: hashPassword(newPassword) },
          },
          authError: null,
        });
        return true;
      },

      changeColor: (color) => {
        const state = get();
        if (!state.currentUserId) return;
        const u = state.users[state.currentUserId];
        set({
          users: {
            ...state.users,
            [u.id]: { ...u, color },
          },
        });
      },

      // ── Progress ──
      toggleComplete: (sessionId) => {
        const state = get();
        if (!state.currentUserId) return;
        const u = state.users[state.currentUserId];
        const cur = u.progress[sessionId] || { completed: false, level: 0 };
        set({
          users: {
            ...state.users,
            [u.id]: {
              ...u,
              progress: {
                ...u.progress,
                [sessionId]: { ...cur, completed: !cur.completed },
              },
            },
          },
        });
      },

      setLevel: (sessionId, level) => {
        const state = get();
        if (!state.currentUserId) return;
        const u = state.users[state.currentUserId];
        const cur = u.progress[sessionId] || { completed: false, level: 0 };
        // Clicking the current level decreases by 1 (same UX as original).
        const nextLevel = cur.level === level ? level - 1 : level;
        set({
          users: {
            ...state.users,
            [u.id]: {
              ...u,
              progress: {
                ...u.progress,
                [sessionId]: { ...cur, level: Math.max(0, nextLevel) },
              },
            },
          },
        });
      },

      setReviewCheck: (key, val) => {
        const state = get();
        if (!state.currentUserId) return;
        const u = state.users[state.currentUserId];
        set({
          users: {
            ...state.users,
            [u.id]: {
              ...u,
              reviewChecks: { ...u.reviewChecks, [key]: val },
            },
          },
        });
      },
    }),
    {
      name: "pyMastery_v5_auth",
      // Only persist data, not transient authError
      partialize: (s) => ({
        users: s.users,
        currentUserId: s.currentUserId,
      }),
    }
  )
);

// ── Selectors / derived helpers ─────────────────────────────────────────────

export const selectCurrentUser = (s: StoreState): User | null =>
  s.currentUserId ? s.users[s.currentUserId] ?? null : null;

/**
 * Returns the top 2 users by mastery pct for the Battle tab.
 * If only one user exists, opponent will be null.
 */
export const selectTop2ForBattle = (s: StoreState): { user: User; stats: ReturnType<typeof getStats> }[] => {
  return Object.values(s.users)
    .map(u => ({ user: u, stats: getStats(u.progress) }))
    .sort((a, b) => b.stats.pct - a.stats.pct || b.stats.earnedLevels - a.stats.earnedLevels)
    .slice(0, 2);
};

export { allSessions };
