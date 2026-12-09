"use client";

import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import type { AdminUser } from "@/types/admin";
import { X } from "lucide-react";
import { useEffect } from "react";
import { AdminManagement } from "./admin-management";
import { AuditManagement } from "./audit-management";
import { ComplaintsTable } from "./complaints-table";
import { DashboardHeader } from "./dashboard-header";
import { DashboardOverview } from "./dashboard-overview";
import { DashboardSidebar } from "./dashboard-sidebar";

export function AdminDashboard({ user: propUser }: { user?: AdminUser }) {
  const {
    user: contextUser,
    setUser,
    activeSection: active,
    setActiveSection: setActive,
    menuOpen,
    setMenuOpen,
    searchQuery: query,
    setSearchQuery: setQuery,
    canManageAdmins,
    canViewAudit,
    navItems,
    data,
    isLoading,
    isError,
    error,
    logout,
  } = useAdminDashboard();

  useEffect(() => {
    if (propUser && (!contextUser || contextUser.id !== propUser.id || contextUser.role !== propUser.role)) {
      setUser(propUser);
    }
  }, [propUser, contextUser, setUser]);

  const user = propUser ?? contextUser;
  if (!user) return null;

  const isComplaintsView = active === "Visão geral" || active === "Denúncias";

  return (
    <div className="min-h-screen bg-[#f3f6fa] lg:grid lg:grid-cols-[250px_1fr]">
      <div className="hidden h-screen lg:sticky lg:top-0 lg:block">
        <DashboardSidebar
          active={active}
          items={navItems}
          pendingComplaints={data?.stats.awaitingTriage ?? 0}
          onSelect={setActive}
          onLogout={logout}
        />
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/50"
          />
          <div className="relative h-full w-70">
            <DashboardSidebar
              active={active}
              items={navItems}
              pendingComplaints={data?.stats.awaitingTriage ?? 0}
              onSelect={(id) => {
                setActive(id);
                setMenuOpen(false);
              }}
              onLogout={logout}
            />
            <button
              aria-label="Fechar menu"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-4 grid size-10 place-items-center text-white"
            >
              <X />
            </button>
          </div>
        </div>
      )}

      <main className="min-w-0">
        <DashboardHeader title={active} user={user} onOpenMenu={() => setMenuOpen(true)} />

        <div className="p-5 lg:p-8">
          {isLoading && isComplaintsView && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm">
              Carregando dados do painel...
            </div>
          )}

          {isError && isComplaintsView && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {error?.message}
            </div>
          )}

          {data && isComplaintsView && (
            <>
              {active === "Visão geral" && <DashboardOverview data={data} />}
              <ComplaintsTable
                title={active === "Visão geral" ? "Denúncias recentes" : "Denúncias"}
                complaints={data.complaints}
                query={query}
                onQueryChange={setQuery}
              />
            </>
          )}

          {active === "Administradores" && canManageAdmins && <AdminManagement currentUserId={user.id} />}
          {active === "Auditoria" && canViewAudit && <AuditManagement />}
        </div>
      </main>
    </div>
  );
}
