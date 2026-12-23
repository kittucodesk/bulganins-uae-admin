import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { apiRequest, clearTokens, getToken, setTokens } from "../lib/api";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  avatar?: string | null;
  roleId?: number;
  roleSlug: string;
  roleName: string;
  permissions: string[];
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (key: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest<AuthUser>("/api/auth/me");
      setUser(res.data);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMe();
  }, [loadMe]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<any>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setTokens(res.data.accessToken, res.data.refreshToken);
    const u = res.data.user;
    setUser({
      id: u.id,
      name: u.name,
      email: u.email,
      avatar: u.avatar,
      roleId: u.role?.id,
      roleSlug: u.role?.slug ?? "",
      roleName: u.role?.name ?? "",
      permissions: u.permissions ?? [],
    });
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem("bulganins_admin_refresh_token");
      await apiRequest("/api/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Ignore logout network failure
    } finally {
      clearTokens();
      setUser(null);
    }
  };

  const hasPermission = (key: string) => {
    if (!user) return false;
    if (user.roleSlug === "super-admin" || user.permissions.includes("*")) return true;
    return user.permissions.includes(key);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
