"use client";

import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import { ComplaintsTable } from "./complaints-table";
import { DashboardOverview } from "./dashboard-overview";
import { DashboardOuvidoriaOverview } from "./dashboard-ouvidoria-overview";

export function AdminDashboard() {
  const { searchQuery, setSearchQuery, data, isLoading, isError, error } = useAdminDashboard();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm">
        Carregando dados do painel...
      </div>
    );
  }

  if (isError) {
    return <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error?.message}</div>;
  }

  if (!data) return null;

  return (
    <>
      <DashboardOverview data={data} />
      <ComplaintsTable
        title="Denúncias recentes"
        complaints={data.complaints}
        query={searchQuery}
        onQueryChange={setSearchQuery}
      />
      <DashboardOuvidoriaOverview data={data.ouvidoria} />
    </>
  );
}
