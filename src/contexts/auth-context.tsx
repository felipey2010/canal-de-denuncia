"use client";

import { API_ROUTES, ROUTES } from "@/constants/routes";
import { apiRequest, AUTH_SESSION_EXPIRED_EVENT } from "@/lib/api-client";
import type { ChangePasswordFormValues, LoginFormValues } from "@/schemas/auth";
import type { AdminUser } from "@/types/admin";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type AuthStatus = "checking" | "authenticated" | "unauthenticated";

type AuthResult = { message: string };

type AuthContextValue = {
  user: AdminUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  isLoggingOut: boolean;
  login: (credentials: LoginFormValues) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refresh: () => Promise<AdminUser | null>;
  reloadUser: () => Promise<AdminUser | null>;
  changePassword: (values: ChangePasswordFormValues) => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialUser,
  canRefresh,
}: {
  children: React.ReactNode;
  initialUser: AdminUser | null;
  canRefresh: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AdminUser | null>(initialUser);
  const [status, setStatus] = useState<AuthStatus>(
    initialUser ? "authenticated" : canRefresh ? "checking" : "unauthenticated",
  );
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const acceptUser = useCallback((nextUser: AdminUser) => {
    setUser(nextUser);
    setStatus("authenticated");
    return nextUser;
  }, []);

  const expireSession = useCallback(() => {
    setUser(null);
    setStatus("unauthenticated");
    queryClient.clear();
  }, [queryClient]);

  const refresh = useCallback(async () => {
    try {
      const response = await apiRequest<{ data: AdminUser }>(
        API_ROUTES.auth.refresh,
        { method: "POST" },
        "Não foi possível renovar a sessão.",
      );
      return acceptUser(response.data);
    } catch {
      expireSession();
      return null;
    }
  }, [acceptUser, expireSession]);

  const reloadUser = useCallback(async () => {
    try {
      const response = await apiRequest<{ data: AdminUser }>(API_ROUTES.auth.me);
      return acceptUser(response.data);
    } catch {
      expireSession();
      return null;
    }
  }, [acceptUser, expireSession]);

  const login = useCallback(
    async (credentials: LoginFormValues) => {
      setIsAuthenticating(true);
      try {
        const response = await apiRequest<{ message: string; data: AdminUser }>(
          API_ROUTES.auth.login,
          { method: "POST", body: JSON.stringify(credentials) },
          "Não foi possível entrar.",
        );
        queryClient.clear();
        acceptUser(response.data);
        return { message: response.message };
      } finally {
        setIsAuthenticating(false);
      }
    },
    [acceptUser, queryClient],
  );

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await apiRequest(API_ROUTES.auth.logout, { method: "POST" }, "Não foi possível encerrar a sessão.");
      expireSession();
    } finally {
      setIsLoggingOut(false);
    }
  }, [expireSession]);

  const changePassword = useCallback(
    async (values: ChangePasswordFormValues) => {
      setIsAuthenticating(true);
      try {
        const response = await apiRequest<{ message: string; data: AdminUser }>(
          API_ROUTES.auth.changePassword,
          {
            method: "POST",
            body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
          },
          "Não foi possível alterar a senha.",
        );
        acceptUser(response.data);
        return { message: response.message };
      } finally {
        setIsAuthenticating(false);
      }
    },
    [acceptUser],
  );

  useEffect(() => {
    if (initialUser || !canRefresh) return;
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [initialUser, canRefresh, refresh]);

  useEffect(() => {
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, expireSession);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, expireSession);
  }, [expireSession]);

  useEffect(() => {
    if (status === "checking") return;
    const isLoginPage = pathname === ROUTES.adminLogin;
    const isPasswordPage = pathname === ROUTES.adminChangePassword;
    const isAdminPage = pathname.startsWith(ROUTES.admin);

    if (status === "unauthenticated" && isAdminPage) {
      router.replace(ROUTES.adminLogin);
      return;
    }
    if (status === "authenticated" && user?.mustChangePassword && !isPasswordPage) {
      router.replace(ROUTES.adminChangePassword);
      return;
    }
    if (status === "authenticated" && !user?.mustChangePassword && (isLoginPage || isPasswordPage)) {
      router.replace(ROUTES.admin);
    }
  }, [status, user, pathname, router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated",
      isAuthenticating,
      isLoggingOut,
      login,
      logout,
      refresh,
      reloadUser,
      changePassword,
    }),
    [user, status, isAuthenticating, isLoggingOut, login, logout, refresh, reloadUser, changePassword],
  );

  const isLoginPage = pathname === ROUTES.adminLogin;
  const isPasswordPage = pathname === ROUTES.adminChangePassword;
  const isAdminPage = pathname.startsWith(ROUTES.admin);
  const isRedirecting =
    (status === "unauthenticated" && isAdminPage) ||
    (status === "authenticated" && Boolean(user?.mustChangePassword) && !isPasswordPage) ||
    (status === "authenticated" && !user?.mustChangePassword && (isLoginPage || isPasswordPage));

  if (status === "checking" && isRedirecting) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 text-sm font-semibold text-slate-500">
        Verificando sessão...
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser utilizado dentro de AuthProvider.");
  return context;
}
