"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, FileClock, LayoutDashboard, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { toast } from "sonner";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  mustChangePassword?: boolean;
};

export type DashboardData = {
  stats: {
    total: number;
    awaitingTriage: number;
    investigating: number;
    concluded: number;
    thisMonth: number;
    highPriority: number;
    investigationPercentage: number;
    resolutionPercentage: number;
  };
  monthlyVolume: Array<{ key: string; label: string; count: number }>;
  categories: Array<{ category: string; label: string; count: number; percentage: number }>;
  complaints: Array<{
    id: string;
    protocol: string;
    category: string;
    createdAt: string;
    priority: string;
    status: string;
  }>;
};

export type DashboardSection = "Visão geral" | "Denúncias" | "Administradores" | "Auditoria";

export type NavItem = {
  id: DashboardSection;
  icon: typeof LayoutDashboard;
};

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

async function loadDashboard() {
  const response = await fetch("/api/admin/dashboard");
  const body = (await response.json()) as { message?: string; data: DashboardData };
  if (!response.ok) throw new Error(body.message || "Não foi possível carregar o painel.");
  return body;
}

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
      const response = await fetch("/api/auth/me");
      if (!response.ok) {
        setUser(null);
        return null;
      }
      const body = (await response.json()) as { data: AdminUser };
      setUser(body.data);
      return body.data;
    } catch {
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
    queryKey: ["dashboard-administrativo"],
    queryFn: loadDashboard,
    enabled: Boolean(user && !user.mustChangePassword),
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Não foi possível encerrar a sessão.");
    },
    onSuccess: () => {
      setUser(null);
      setActiveSection("Visão geral");
      setMenuOpen(false);
      setSearchQuery("");
      queryClient.clear();
      router.replace("/admin/login");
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
