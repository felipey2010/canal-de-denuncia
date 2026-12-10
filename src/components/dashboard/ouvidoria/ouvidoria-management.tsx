"use client";

import { useAuth } from "@/contexts/auth-context";
import { useOuvidoriaManagement } from "@/hooks/use-ouvidoria-management";
import type { OuvidoriaManifestation } from "@/types/ouvidoria";
import { useDeferredValue, useMemo, useState } from "react";
import { OuvidoriaDialog } from "./ouvidoria-dialog";
import { OuvidoriaFilters } from "./ouvidoria-filters";
import { OuvidoriaSummary } from "./ouvidoria-summary";
import { OuvidoriaTable } from "./ouvidoria-table";

export function OuvidoriaManagement() {
  const { user } = useAuth();
  const { manifestations, assignableAdmins, isLoading, isError, error, isUpdating, updateManifestation } =
    useOuvidoriaManagement();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const deferredSearch = useDeferredValue(search.trim().toLocaleLowerCase("pt-BR"));
  const canUpdate = user?.role !== "auditor";

  const totals = useMemo(
    () => ({
      total: manifestations.length,
      received: manifestations.filter((item) => item.status === "received").length,
      inAnalysis: manifestations.filter((item) => item.status === "in_analysis").length,
      answered: manifestations.filter((item) => item.status === "answered").length,
    }),
    [manifestations],
  );

  const filteredManifestations = useMemo(
    () =>
      manifestations.filter((item) => {
        const searchable = `${item.protocol} ${item.subject} ${item.name ?? ""}`.toLocaleLowerCase("pt-BR");
        return (
          searchable.includes(deferredSearch) &&
          (statusFilter === "all" || item.status === statusFilter) &&
          (typeFilter === "all" || item.type === typeFilter)
        );
      }),
    [manifestations, deferredSearch, statusFilter, typeFilter],
  );

  const selected = selectedId ? (manifestations.find((item) => item.id === selectedId) ?? null) : null;

  function openManifestation(item: OuvidoriaManifestation) {
    setSelectedId(item.id);
  }

  return (
    <div className="space-y-5">
      <OuvidoriaSummary totals={totals} />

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
            onSearchChange={setSearch}
            onStatusChange={setStatusFilter}
            onTypeChange={setTypeFilter}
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
            manifestations={filteredManifestations}
            canUpdate={canUpdate}
            isUpdating={isUpdating}
            onOpen={openManifestation}
            onStatusChange={(id, status) => {
              void updateManifestation({ id, status }).catch(() => undefined);
            }}
          />
        )}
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
