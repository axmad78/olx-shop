// ---------------------------------------------------------------------------
// AUTH CONTEXT
// ---------------------------------------------------------------------------
// Small auth layer built on top of api.ts (login/register/getCurrentUser).
// Stores the session token + user in localStorage so a refresh keeps the
// user logged in. Works standalone with mock data (see api.ts) and will
// automatically switch to the real backend once VITE_API_URL is set.
// ---------------------------------------------------------------------------

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import * as api from "./api";
import type { User } from "./types";

const TOKEN_KEY = "olx_token";
const USER_KEY = "olx_user";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  initializing: boolean;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [initializing, setInitializing] = useState(true);

  // On mount, if we already have a token, refresh the user from the API
  // (falls back to whatever is cached in localStorage on failure).
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setInitializing(false);
      return;
    }
    api
      .getCurrentUser()
      .then((u) => {
        setUser(u);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
      })
      .catch(() => {
        // keep whatever was cached; only fully log out if nothing at all
      })
      .finally(() => setInitializing(false));
  }, []);

  function persistSession(token: string, u: User) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  }

  async function login(email: string, password: string) {
    try {
      const res = await api.login(email, password);
      persistSession(res.token, res.user);
      return { ok: true as const };
    } catch (err: any) {
      return { ok: false as const, error: err?.message || "Kirishda xatolik yuz berdi" };
    }
  }

  async function register(name: string, email: string, password: string) {
    try {
      const res = await api.register(name, email, password);
      persistSession(res.token, res.user);
      return { ok: true as const };
    } catch (err: any) {
      return { ok: false as const, error: err?.message || "Ro'yxatdan o'tishda xatolik yuz berdi" };
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, initializing, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
