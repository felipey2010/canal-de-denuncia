"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { useAuth } from "@/contexts/auth-context";
import { apiRequest } from "@/lib/api-client";
import type { DashboardData, DashboardSection, NavItem } from "@/types/admin";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, FileClock, LayoutDashboard, MessageSquareText, Users } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useContext, useMemo, useState } from "react";

export type AdminDashboardContextValue = {
  activeSection: DashboardSection;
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
};

function getSectionFromPathname(pathname: string): DashboardSection {
  if (pathname.startsWith(ROUTES.adminComplaints)) return "Denúncias";
  if (pathname.startsWith(ROUTES.adminOuvidoria)) return "Ouvidoria";
  if (pathname.startsWith(ROUTES.adminUsers)) return "Administradores";
  if (pathname.startsWith(ROUTES.adminAudit)) return "Auditoria";
  return "Visão geral";
}

const AdminDashboardContext = createContext<AdminDashboardContextValue | null>(null);

export function AdminDashboardProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const activeSection = getSectionFromPathname(pathname);
  const canManageAdmins = user?.role === "super_admin" || user?.role === "admin";
  const canViewAudit = canManageAdmins || user?.role === "auditor";

  const navItems = useMemo<NavItem[]>(
    () => [
      { id: "Visão geral", href: ROUTES.admin, icon: LayoutDashboard },
      { id: "Denúncias", href: ROUTES.adminComplaints, icon: ClipboardList },
      { id: "Ouvidoria", href: ROUTES.adminOuvidoria, icon: MessageSquareText },
      ...(canManageAdmins ? [{ id: "Administradores" as const, href: ROUTES.adminUsers, icon: Users }] : []),
      ...(canViewAudit ? [{ id: "Auditoria" as const, href: ROUTES.adminAudit, icon: FileClock }] : []),
    ],
    [canManageAdmins, canViewAudit],
  );

  const dashboard = useQuery({
    queryKey: QUERY_KEYS.dashboard,
    queryFn: () =>
      apiRequest<{ data: DashboardData }>(API_ROUTES.admin.dashboard, undefined, "Não foi possível carregar o painel."),
    enabled: Boolean(isAuthenticated && user && !user.mustChangePassword),
  });

  const value = useMemo<AdminDashboardContextValue>(
    () => ({
      activeSection,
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
    }),
    [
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
