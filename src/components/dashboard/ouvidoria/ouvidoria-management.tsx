"use client";

import { useAuth } from "@/contexts/auth-context";
import { useOuvidoriaManagement } from "@/hooks/use-ouvidoria-management";
import type { OuvidoriaManifestation } from "@/types/ouvidoria";
import { useDeferredValue, useState } from "react";
import { Pagination } from "../pagination";
import { OuvidoriaDialog } from "./ouvidoria-dialog";
import { OuvidoriaFilters } from "./ouvidoria-filters";
import { OuvidoriaSummary } from "./ouvidoria-summary";
import { OuvidoriaTable } from "./ouvidoria-table";

export function OuvidoriaManagement() {
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search.trim().toLocaleLowerCase("pt-BR"));
  const {
    manifestations,
    assignableAdmins,
    pagination,
    totals,
    isLoading,
    isError,
    error,
    isUpdating,
    isFetching,
    updateManifestation,
  } = useOuvidoriaManagement({
    page,
    search: deferredSearch,
    status: statusFilter,
    type: typeFilter,
  });
  const canUpdate = user?.role !== "auditor";

  const selected = selectedId ? (manifestations.find((item) => item.id === selectedId) ?? null) : null;

  function openManifestation(item: OuvidoriaManifestation) {
    setSelectedId(item.id);
  }

  return (
    <div className="space-y-5">
      <OuvidoriaSummary totals={totals ?? { total: 0, received: 0, inAnalysis: 0, answered: 0 }} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="grid gap-4 p-6 xl:grid-cols-[minmax(18rem,1fr)_minmax(0,2fr)] xl:items-center">
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-[#082544]">Manifestações da Ouvidoria</h1>
            <p className="mt-1 text-sm text-slate-500">
              Consulte e acompanhe elogios, reclamações, sugestões e solicitações.
            </p>
          </div>
          <OuvidoriaFilters
            search={search}
            status={statusFilter}
            type={typeFilter}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            onStatusChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
            onTypeChange={(value) => {
              setTypeFilter(value);
              setPage(1);
            }}
          />
        </header>

        {isLoading && (
          <p className="border-t border-slate-200 p-6 text-sm text-slate-500">Carregando manifestações...</p>
        )}
        {isError && (
          <p className="border-t border-slate-200 p-6 text-sm text-red-600">
            {error?.message ?? "Não foi possível carregar as manifestações."}
          </p>
        )}
        {!isLoading && !isError && (
          <OuvidoriaTable
            manifestations={manifestations}
            canUpdate={canUpdate}
            isUpdating={isUpdating}
            onOpen={openManifestation}
            onStatusChange={(id, status) => {
              void updateManifestation({ id, status }).catch(() => undefined);
            }}
          />
        )}
        {pagination && <Pagination pagination={pagination} onPageChange={setPage} disabled={isFetching} />}
      </section>

      {selected && (
        <OuvidoriaDialog
          key={selected.id}
          manifestation={selected}
          assignableAdmins={assignableAdmins}
          canUpdate={canUpdate}
          isSaving={isUpdating}
          onClose={() => setSelectedId(null)}
          onSave={updateManifestation}
        />
      )}
    </div>
  );
}
