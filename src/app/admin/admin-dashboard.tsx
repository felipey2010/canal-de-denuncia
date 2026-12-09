"use client";

import { roleLabels } from "@/lib/admin-constants";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Activity,
  CircleAlert,
  ClipboardList,
  FileClock,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AdminManagement } from "./admin-management";
import { AuditManagement } from "./audit-management";

type DashboardData = {
  stats: {
    total: number;
    awaitingTriage: number;
    investigating: number;
    concluded: number;
    thisMonth: number;
    highPriority: number;
    investigationPercentage: number;
    resolutionPercentage: number;
  };
  monthlyVolume: Array<{ key: string; label: string; count: number }>;
  categories: Array<{ category: string; label: string; count: number; percentage: number }>;
  complaints: Array<{
    id: string;
    protocol: string;
    category: string;
    createdAt: string;
    priority: string;
    status: string;
  }>;
};

const statusLabels: Record<string, string> = {
  received: "Recebida",
  triage: "Em triagem",
  in_analysis: "Em análise",
  waiting_info: "Aguardando informações",
  investigating: "Em investigação",
  concluded: "Concluída",
  archived: "Arquivada",
};

const statusColors: Record<string, string> = {
  received: "bg-blue-100 text-blue-800",
  triage: "bg-cyan-100 text-cyan-800",
  in_analysis: "bg-amber-100 text-amber-800",
  waiting_info: "bg-violet-100 text-violet-800",
  investigating: "bg-orange-100 text-orange-800",
  concluded: "bg-emerald-100 text-emerald-800",
  archived: "bg-slate-100 text-slate-700",
};

const priorityLabels: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  critical: "Crítica",
};

async function loadDashboard() {
  const response = await fetch("/api/admin/dashboard");
  const body = (await response.json()) as { message?: string; data: DashboardData };
  if (!response.ok) throw new Error(body.message || "Não foi possível carregar o painel.");
  return body;
}

function Status({ value }: { value: string }) {
  return (
    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold ${statusColors[value]}`}>
      {statusLabels[value] ?? value}
    </span>
  );
}

type NavItem = { id: string; icon: typeof LayoutDashboard };

function Sidebar({
  active,
  items,
  pendingComplaints,
  onSelect,
  onLogout,
}: {
  active: string;
  items: NavItem[];
  pendingComplaints: number;
  onSelect: (id: string) => void;
  onLogout: () => void;
}) {
  return (
    <aside className="flex h-full flex-col bg-[#071e36] text-slate-300">
      <Link href="/" className="flex h-19 items-center gap-3 border-b border-white/10 px-6">
        <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-white">
          <ShieldCheck size={21} />
        </span>
        <span>
          <strong className="block text-sm text-white">VOZ SEGURA</strong>
          <small className="text-[10px] font-bold tracking-[.15em] text-slate-500">ADMIN</small>
        </span>
      </Link>
      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-[10px] font-extrabold tracking-[.16em] text-slate-500">GESTÃO</p>
        {items.map(({ id, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${active === id ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white"}`}
          >
            <Icon size={18} />
            {id}
            {id === "Denúncias" && pendingComplaints > 0 && (
              <span className="ml-auto rounded-full bg-blue-500 px-2 py-0.5 text-[10px] text-white">
                {pendingComplaints}
              </span>
            )}
          </button>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <button
          onClick={onLogout}
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold hover:bg-white/5"
        >
          <LogOut size={18} /> Sair
        </button>
      </div>
    </aside>
  );
}

export function AdminDashboard({ user }: { user: { id: string; name: string; email: string; role: string } }) {
  const router = useRouter();
  const [active, setActive] = useState("Visão geral");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dashboard = useQuery({ queryKey: ["dashboard-administrativo"], queryFn: loadDashboard });
  const data = dashboard.data?.data;

  const canManageAdmins = user.role === "super_admin" || user.role === "admin";
  const canViewAudit = canManageAdmins || user.role === "auditor";
  const navItems: NavItem[] = [
    { id: "Visão geral", icon: LayoutDashboard },
    { id: "Denúncias", icon: ClipboardList },
    ...(canManageAdmins ? [{ id: "Administradores", icon: Users }] : []),
    ...(canViewAudit ? [{ id: "Auditoria", icon: FileClock }] : []),
  ];

  const filteredComplaints = (data?.complaints ?? []).filter((item) =>
    `${item.protocol} ${item.category} ${statusLabels[item.status] ?? item.status}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const maxMonthCount = Math.max(1, ...(data?.monthlyVolume.map((month) => month.count) ?? [1]));

  const logout = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Não foi possível encerrar a sessão.");
    },
    onSuccess: () => router.replace("/admin/login"),
    onError: (error) => toast.error(error.message),
  });

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f3f6fa] lg:grid lg:grid-cols-[250px_1fr]">
      <div className="hidden h-screen lg:sticky lg:top-0 lg:block">
        <Sidebar
          active={active}
          items={navItems}
          pendingComplaints={data?.stats.awaitingTriage ?? 0}
          onSelect={setActive}
          onLogout={() => logout.mutate()}
        />
      </div>
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/50"
          />
          <div className="relative h-full w-70">
            <Sidebar
              active={active}
              items={navItems}
              pendingComplaints={data?.stats.awaitingTriage ?? 0}
              onSelect={(id) => {
                setActive(id);
                setMenuOpen(false);
              }}
              onLogout={() => logout.mutate()}
            />
            <button
              aria-label="Fechar menu"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-4 grid size-10 place-items-center text-white"
            >
              <X />
            </button>
          </div>
        </div>
      )}

      <main className="min-w-0">
        <header className="flex h-19 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              aria-label="Abrir menu"
              onClick={() => setMenuOpen(true)}
              className="grid size-10 place-items-center rounded-lg border border-slate-200 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="font-extrabold text-[#082544]">{active}</h1>
              <p className="hidden text-xs text-slate-500 sm:block">Acompanhe e gerencie o canal de integridade</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-1.5 pr-3 text-left">
            <span className="grid size-8 place-items-center rounded-lg bg-[#123c69] text-xs font-extrabold text-white">
              {initials}
            </span>
            <span className="hidden sm:block">
              <strong className="block text-xs text-[#082544]">{user.name}</strong>
              <small className="text-[10px] text-slate-500">{roleLabels[user.role] ?? user.role}</small>
            </span>
          </div>
        </header>

        <div className="p-5 lg:p-8">
          {dashboard.isLoading && (active === "Visão geral" || active === "Denúncias") && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm">
              Carregando dados do painel...
            </div>
          )}
          {dashboard.isError && (active === "Visão geral" || active === "Denúncias") && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {dashboard.error.message}
            </div>
          )}

          {data && (active === "Visão geral" || active === "Denúncias") && (
            <>
              {active === "Visão geral" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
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
                    ].map(({ icon: Icon, label, value, note, color }) => (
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
                          <div
                            key={month.key}
                            className="flex h-full flex-1 items-end"
                            title={`${month.count} denúncias`}
                          >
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
                                className={`h-full rounded-full ${["bg-blue-600", "bg-emerald-600", "bg-amber-500", "bg-violet-500", "bg-slate-500"][index]}`}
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
              )}

              <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-extrabold text-[#082544]">
                      {active === "Visão geral" ? "Denúncias recentes" : "Denúncias"}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">Dados registrados no canal de integridade</p>
                  </div>
                  <label className="relative">
                    <span className="sr-only">Buscar denúncia</span>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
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
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredComplaints.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-mono text-xs font-extrabold text-[#123c69]">{item.protocol}</td>
                          <td className="px-5 py-4 font-semibold text-slate-700">{item.category}</td>
                          <td className="px-5 py-4 text-xs text-slate-500">
                            {format(new Date(item.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`text-xs font-extrabold ${item.priority === "critical" || item.priority === "high" ? "text-rose-600" : item.priority === "medium" ? "text-amber-600" : "text-slate-500"}`}
                            >
                              {priorityLabels[item.priority] ?? item.priority}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <Status value={item.status} />
                          </td>
                        </tr>
                      ))}
                      {filteredComplaints.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                            Nenhuma denúncia encontrada.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {active === "Administradores" && canManageAdmins && <AdminManagement currentUserId={user.id} />}
          {active === "Auditoria" && canViewAudit && <AuditManagement />}
        </div>
      </main>
    </div>
  );
}
