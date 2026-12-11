"use client";

import { OUVIDORIA_STATUS_LABELS } from "@/constants/ouvidoria";
import { ROUTES } from "@/constants/routes";
import type { DashboardOuvidoriaData } from "@/types/admin";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowUpRight, CircleCheckBig, Clock3, MessageSquareText, ScanSearch } from "lucide-react";
import Link from "next/link";

const TYPE_BAR_COLORS = ["bg-blue-600", "bg-violet-500", "bg-emerald-600", "bg-amber-500"];

const STATUS_COLORS: Record<string, string> = {
  received: "bg-blue-50 text-blue-700",
  in_analysis: "bg-amber-50 text-amber-700",
  answered: "bg-emerald-50 text-emerald-700",
  archived: "bg-slate-100 text-slate-600",
};

export function DashboardOuvidoriaOverview({ data }: { data: DashboardOuvidoriaData }) {
  const statCards = [
    {
      icon: MessageSquareText,
      label: "Total de manifestações",
      value: data.stats.total,
      note: `+${data.stats.thisMonth} neste mês`,
      color: "bg-blue-50 text-blue-700",
    },
    {
      icon: Clock3,
      label: "Aguardando atendimento",
      value: data.stats.received,
      note: "Manifestações recebidas",
      color: "bg-rose-50 text-rose-700",
    },
    {
      icon: ScanSearch,
      label: "Em análise",
      value: data.stats.inAnalysis,
      note: "Em tratamento pela equipe",
      color: "bg-amber-50 text-amber-700",
    },
    {
      icon: CircleCheckBig,
      label: "Respondidas",
      value: data.stats.answered,
      note: `${data.stats.responsePercentage}% do total`,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <section className="mt-8" aria-labelledby="ouvidoria-dashboard-title">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 id="ouvidoria-dashboard-title" className="text-xl font-extrabold text-[#082544]">
            Ouvidoria
          </h2>
          <p className="mt-1 text-sm text-slate-500">Visão geral das manifestações recebidas pela empresa.</p>
        </div>
        <Link
          href={ROUTES.adminOuvidoria}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-[#123c69] shadow-sm hover:bg-slate-50 sm:self-auto"
        >
          Gerenciar Ouvidoria <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ icon: Icon, label, value, note, color }) => (
          <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className={`grid size-10 place-items-center rounded-xl ${color}`}>
              <Icon size={19} />
            </span>
            <p className="mt-5 text-xs font-bold text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#082544]">{value}</p>
            <p className="mt-2 text-xs font-semibold text-slate-400">{note}</p>
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[.65fr_1.35fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-extrabold text-[#082544]">Por tipo</h3>
          <p className="mt-1 text-xs text-slate-500">Distribuição das manifestações</p>
          <div className="mt-7 space-y-5">
            {data.types.map((item, index) => (
              <div key={item.type}>
                <div className="flex justify-between gap-3 text-xs font-bold text-slate-600">
                  <span className="truncate">{item.label}</span>
                  <span>{item.percentage}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${TYPE_BAR_COLORS[index % TYPE_BAR_COLORS.length]}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
            {data.types.length === 0 && <p className="text-sm text-slate-500">Nenhuma manifestação registrada.</p>}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h3 className="font-extrabold text-[#082544]">Manifestações recentes</h3>
            <p className="mt-1 text-xs text-slate-500">Últimos registros enviados à Ouvidoria</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-extrabold tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Protocolo</th>
                  <th className="px-5 py-4">Tipo e assunto</th>
                  <th className="px-5 py-4">Registro</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.manifestations.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-mono text-xs font-extrabold text-[#123c69]">
                      <Link href={ROUTES.adminOuvidoria} className="hover:underline">
                        {item.protocol}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-700">{item.typeLabel}</p>
                      <p className="mt-1 max-w-64 truncate text-xs text-slate-500">{item.subject}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                      {format(new Date(item.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_COLORS[item.status] ?? "bg-slate-100 text-slate-600"}`}
                      >
                        {OUVIDORIA_STATUS_LABELS[item.status] ?? item.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {data.manifestations.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-slate-500">
                      Nenhuma manifestação registrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
