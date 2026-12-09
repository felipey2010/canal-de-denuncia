"use client";

import type { DashboardData } from "@/types/admin";
import { Activity, CircleAlert, ClipboardList, ShieldCheck } from "lucide-react";

const CATEGORY_BAR_COLORS = ["bg-blue-600", "bg-emerald-600", "bg-amber-500", "bg-violet-500", "bg-slate-500"];

export function DashboardOverview({ data }: { data: DashboardData }) {
  const maxMonthCount = Math.max(1, ...(data.monthlyVolume.map((month) => month.count) ?? [1]));

  const statCards = [
    {
      icon: ClipboardList,
      label: "Total de denúncias",
      value: data.stats.total,
      note: `+${data.stats.thisMonth} neste mês`,
      color: "bg-blue-50 text-blue-700",
    },
    {
      icon: CircleAlert,
      label: "Aguardando triagem",
      value: data.stats.awaitingTriage,
      note: `${data.stats.highPriority} de alta prioridade`,
      color: "bg-rose-50 text-rose-700",
    },
    {
      icon: Activity,
      label: "Em andamento",
      value: data.stats.investigating,
      note: `${data.stats.investigationPercentage}% do total`,
      color: "bg-amber-50 text-amber-700",
    },
    {
      icon: ShieldCheck,
      label: "Concluídas",
      value: data.stats.concluded,
      note: `${data.stats.resolutionPercentage}% encerradas`,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <>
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

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-extrabold text-[#082544]">Volume de denúncias</h2>
          <p className="mt-1 text-xs text-slate-500">Últimos 6 meses</p>
          <div className="mt-7 flex h-52 items-end gap-3 border-b border-l border-slate-200 pl-4">
            {data.monthlyVolume.map((month) => (
              <div key={month.key} className="flex h-full flex-1 items-end" title={`${month.count} denúncias`}>
                <span
                  className="w-full min-w-5 rounded-t-lg bg-[#123c69] transition-[height]"
                  style={{
                    height: `${Math.max(month.count === 0 ? 2 : 12, (month.count / maxMonthCount) * 100)}%`,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-6 pl-4 text-center text-[10px] font-bold text-slate-400">
            {data.monthlyVolume.map((month) => (
              <span key={month.key}>{month.label}</span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-extrabold text-[#082544]">Por categoria</h2>
          <p className="mt-1 text-xs text-slate-500">Distribuição dos relatos</p>
          <div className="mt-7 space-y-5">
            {data.categories.slice(0, 5).map((category, index) => (
              <div key={category.category}>
                <div className="flex justify-between gap-3 text-xs font-bold text-slate-600">
                  <span className="truncate">{category.label}</span>
                  <span>{category.percentage}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${CATEGORY_BAR_COLORS[index]}`}
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            ))}
            {data.categories.length === 0 && (
              <p className="text-sm text-slate-500">Nenhuma denúncia registrada.</p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
