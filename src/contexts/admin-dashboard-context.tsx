"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { AdminUser, DashboardData, DashboardSection, NavItem } from "@/types/admin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, FileClock, LayoutDashboard, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { toast } from "sonner";

export type AdminDashboardContextValue = {
  user: AdminUser | null;
  setUser: (user: AdminUser | null) => void;
  refreshUser: () => Promise<AdminUser | null>;
  activeSection: DashboardSection;
  setActiveSection: (section: DashboardSection) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  canManageAdmins: boolean;
  canViewAudit: boolean;
  navItems: NavItem[];
  data: DashboardData | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetchDashboard: () => Promise<unknown>;
  logout: () => void;
  isLoggingOut: boolean;
};

const AdminDashboardContext = createContext<AdminDashboardContextValue | null>(null);

export function AdminDashboardProvider({
  children,
  initialUser = null,
}: {
  children: React.ReactNode;
  initialUser?: AdminUser | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AdminUser | null>(initialUser);
  const [prevInitialUser, setPrevInitialUser] = useState<AdminUser | null>(initialUser);
  const [activeSection, setActiveSection] = useState<DashboardSection>("Visão geral");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (
    prevInitialUser?.id !== initialUser?.id ||
    prevInitialUser?.role !== initialUser?.role ||
    prevInitialUser?.mustChangePassword !== initialUser?.mustChangePassword
  ) {
    setPrevInitialUser(initialUser);
    setUser(initialUser);
  }

  const refreshUser = useCallback(async (): Promise<AdminUser | null> => {
    try {
      const body = await apiRequest<{ data: AdminUser }>(API_ROUTES.auth.me);
      setUser(body.data);
      return body.data;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  const canManageAdmins = user?.role === "super_admin" || user?.role === "admin";
  const canViewAudit = canManageAdmins || user?.role === "auditor";

  const navItems = useMemo<NavItem[]>(
    () => [
      { id: "Visão geral", icon: LayoutDashboard },
      { id: "Denúncias", icon: ClipboardList },
      ...(canManageAdmins ? [{ id: "Administradores" as const, icon: Users }] : []),
      ...(canViewAudit ? [{ id: "Auditoria" as const, icon: FileClock }] : []),
    ],
    [canManageAdmins, canViewAudit],
  );

  const dashboard = useQuery({
    queryKey: QUERY_KEYS.dashboard,
    queryFn: () =>
      apiRequest<{ data: DashboardData }>(
        API_ROUTES.admin.dashboard,
        undefined,
        "Não foi possível carregar o painel.",
      ),
    enabled: Boolean(user && !user.mustChangePassword),
  });

  const logoutMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message: string }>(
        API_ROUTES.auth.logout,
        { method: "POST" },
        "Não foi possível encerrar a sessão.",
      ),
    onSuccess: () => {
      setUser(null);
      setActiveSection("Visão geral");
      setMenuOpen(false);
      setSearchQuery("");
      queryClient.clear();
      router.replace(ROUTES.adminLogin);
    },
    onError: (error) => toast.error(error.message),
  });

  const logout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

  const value = useMemo<AdminDashboardContextValue>(
    () => ({
      user,
      setUser,
      refreshUser,
      activeSection,
      setActiveSection,
      menuOpen,
      setMenuOpen,
      searchQuery,
      setSearchQuery,
      canManageAdmins,
      canViewAudit,
      navItems,
      data: dashboard.data?.data,
      isLoading: dashboard.isLoading,
      isError: dashboard.isError,
      error: dashboard.error,
      refetchDashboard: dashboard.refetch,
      logout,
      isLoggingOut: logoutMutation.isPending,
    }),
    [
      user,
      refreshUser,
      activeSection,
      menuOpen,
      searchQuery,
      canManageAdmins,
      canViewAudit,
      navItems,
      dashboard.data?.data,
      dashboard.isLoading,
      dashboard.isError,
      dashboard.error,
      dashboard.refetch,
      logout,
      logoutMutation.isPending,
    ],
  );

  return <AdminDashboardContext.Provider value={value}>{children}</AdminDashboardContext.Provider>;
}

export function useAdminDashboard() {
  const context = useContext(AdminDashboardContext);
  if (!context) {
    throw new Error("useAdminDashboard deve ser utilizado dentro de AdminDashboardProvider.");
  }
  return context;
}
