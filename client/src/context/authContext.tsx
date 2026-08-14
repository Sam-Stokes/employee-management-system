import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AuthResponse, AuthUser } from "../types/authTypes";
import { authService } from "../services/authService";

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const authContext = createContext<AuthState | undefined>(undefined);

const tokenStorageKey = "ems_token";
const userStorageKey = "ems_user";
const tokenRefreshedEventName = "ems_token_refreshed";

const readStored = () => {
  const token = localStorage.getItem(tokenStorageKey);
  const userRaw = localStorage.getItem(userStorageKey);
  const user = userRaw ? (JSON.parse(userRaw) as AuthUser) : null;
  return { token, user };
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const stored = readStored();

  const [token, setToken] = useState<string | null>(stored.token);
  const [user, setUser] = useState<AuthUser | null>(stored.user);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const nextToken = localStorage.getItem(tokenStorageKey);
      setToken(nextToken);
    };

    window.addEventListener(tokenRefreshedEventName, sync);
    window.addEventListener("storage", (ev: StorageEvent) => {
      if (ev.key === tokenStorageKey) sync();
    });

    return () => {
      window.removeEventListener(tokenRefreshedEventName, sync);
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const res: AuthResponse = await authService.login(email, password);
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem(tokenStorageKey, res.token);
      localStorage.setItem(userStorageKey, JSON.stringify(res.user));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      setToken(null);
      setUser(null);
      localStorage.removeItem(tokenStorageKey);
      localStorage.removeItem(userStorageKey);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    void authService.logout().catch(() => {});
    setToken(null);
    setUser(null);
    localStorage.removeItem(tokenStorageKey);
    localStorage.removeItem(userStorageKey);
  };

  const value = useMemo(
    () => ({ token, user, isLoading, error, login, logout }),
    [token, user, isLoading, error],
  );

  return <authContext.Provider value={value}>{children}</authContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(authContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
