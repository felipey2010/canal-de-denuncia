"use client";

import { COMPLAINT_PRIORITY_LABELS, COMPLAINT_STATUS_COLORS, COMPLAINT_STATUS_LABELS } from "@/constants/complaints";
import { ROUTES } from "@/constants/routes";
import type { DashboardComplaint } from "@/types/admin";
import type { PaginationMeta } from "@/types/pagination";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { Pagination } from "./pagination";

type ComplaintsTableProps = {
  title: string;
  complaints: DashboardComplaint[];
  query: string;
  onQueryChange: (value: string) => void;
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  isFetching?: boolean;
  filterLocally?: boolean;
};

function StatusBadge({ value }: { value: string }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold ${COMPLAINT_STATUS_COLORS[value]}`}
    >
      {COMPLAINT_STATUS_LABELS[value] ?? value}
    </span>
  );
}

export function ComplaintsTable({
  title,
  complaints,
  query,
  onQueryChange,
  pagination,
  onPageChange,
  isFetching = false,
  filterLocally = true,
}: ComplaintsTableProps) {
  const filteredComplaints = filterLocally
    ? complaints.filter((item) =>
        `${item.protocol} ${item.category} ${COMPLAINT_STATUS_LABELS[item.status] ?? item.status}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
    : complaints;

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-extrabold text-[#082544]">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">Dados registrados no canal de integridade</p>
        </div>
        <label className="relative">
          <span className="sr-only">Buscar denúncia</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Buscar protocolo, categoria ou status"
            className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs sm:w-72"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-190 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-extrabold tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4">Protocolo</th>
              <th className="px-5 py-4">Categoria</th>
              <th className="px-5 py-4">Registro</th>
              <th className="px-5 py-4">Prioridade</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredComplaints.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-5 py-4 font-mono text-xs font-extrabold text-[#123c69]">
                  <Link href={ROUTES.adminComplaintDetail(item.id)} className="hover:underline">
                    {item.protocol}
                  </Link>
                </td>
                <td className="px-5 py-4 font-semibold text-slate-700">{item.category}</td>
                <td className="px-5 py-4 text-xs text-slate-500">
                  {format(new Date(item.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`text-xs font-extrabold ${
                      item.priority === "critical" || item.priority === "high"
                        ? "text-rose-600"
                        : item.priority === "medium"
                          ? "text-amber-600"
                          : "text-slate-500"
                    }`}
                  >
                    {COMPLAINT_PRIORITY_LABELS[item.priority] ?? item.priority}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <StatusBadge value={item.status} />
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href={ROUTES.adminComplaintDetail(item.id)}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-white"
                  >
                    Abrir <ArrowUpRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
            {filteredComplaints.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                  Nenhuma denúncia encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pagination && onPageChange && (
        <Pagination pagination={pagination} onPageChange={onPageChange} disabled={isFetching} />
      )}
    </section>
  );
}
