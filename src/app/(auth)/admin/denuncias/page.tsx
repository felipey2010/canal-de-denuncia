"use client";

import { ComplaintsTable } from "@/components/dashboard/complaints-table";
import { useComplaintsManagement } from "@/hooks/use-complaints-management";

export default function AdminComplaintsPage() {
  const { data, isLoading, isError, error, isFetching, search, setSearch, setPage } = useComplaintsManagement();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-xs">
        Carregando denúncias...
      </div>
    );
  }

  if (isError) {
    return <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error?.message}</div>;
  }

  if (!data) return null;

  return (
    <ComplaintsTable
      title="Denúncias"
      complaints={data.data}
      query={search}
      onQueryChange={setSearch}
      pagination={data.pagination}
      onPageChange={setPage}
      isFetching={isFetching}
      filterLocally={false}
    />
  );
}
