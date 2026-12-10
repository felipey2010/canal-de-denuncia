"use client";

import { OUVIDORIA_STATUS_OPTIONS, OUVIDORIA_TYPE_LABELS } from "@/constants/ouvidoria";
import { Search } from "lucide-react";

type OuvidoriaFiltersProps = {
  search: string;
  status: string;
  type: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onTypeChange: (value: string) => void;
};

export function OuvidoriaFilters({
  search,
  status,
  type,
  onSearchChange,
  onStatusChange,
  onTypeChange,
}: OuvidoriaFiltersProps) {
  return (
    <div className="grid min-w-0 gap-2 md:grid-cols-3">
      <label className="relative min-w-0">
        <span className="sr-only">Buscar manifestação</span>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar protocolo ou assunto"
          className="h-10 w-full min-w-0 rounded-lg border border-slate-200 pl-9 pr-3 text-sm"
        />
      </label>
      <label className="min-w-0">
        <span className="sr-only">Filtrar por tipo</span>
        <select
          value={type}
          onChange={(event) => onTypeChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold"
        >
          <option value="all">Todos os tipos</option>
          {Object.entries(OUVIDORIA_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="min-w-0">
        <span className="sr-only">Filtrar por status</span>
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold"
        >
          <option value="all">Todos os status</option>
          {OUVIDORIA_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
