"use client";

import { ComplaintsTable } from "@/components/dashboard/complaints-table";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";

export default function AdminComplaintsPage() {
  const { data, isLoading, isError, error, searchQuery, setSearchQuery } = useAdminDashboard();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm">
        Carregando denúncias...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error?.message}</div>
    );
  }

  if (!data) return null;

  return (
    <ComplaintsTable
      title="Denúncias"
      complaints={data.complaints}
      query={searchQuery}
      onQueryChange={setSearchQuery}
    />
  );
}
