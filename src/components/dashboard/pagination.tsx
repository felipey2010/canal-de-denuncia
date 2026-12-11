"use client";

import type { PaginationMeta } from "@/types/pagination";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

export function Pagination({ pagination, onPageChange, disabled = false }: PaginationProps) {
  if (pagination.totalItems === 0) return null;
  const firstItem = (pagination.page - 1) * pagination.pageSize + 1;
  const lastItem = Math.min(pagination.page * pagination.pageSize, pagination.totalItems);

  return (
    <nav
      aria-label="Paginação"
      className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-slate-500">
        Exibindo{" "}
        <strong className="text-slate-700">
          {firstItem}–{lastItem}
        </strong>{" "}
        de <strong className="text-slate-700">{pagination.totalItems}</strong>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(pagination.page - 1)}
          disabled={disabled || pagination.page <= 1}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 font-bold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} /> Anterior
        </button>
        <span className="min-w-24 text-center text-slate-500">
          Página {pagination.page} de {pagination.totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={disabled || pagination.page >= pagination.totalPages}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 font-bold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Próxima <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
