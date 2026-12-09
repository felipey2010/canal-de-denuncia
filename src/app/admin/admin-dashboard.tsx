"use client";

import { useMutation } from "@tanstack/react-query";
import {
  Activity,
  Bell,
  ChevronDown,
  CircleAlert,
  ClipboardList,
  FileClock,
  Filter,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Search,
  Settings,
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

const nav = [
  { id: "Visão geral", icon: LayoutDashboard },
  { id: "Denúncias", icon: ClipboardList },
  { id: "Administradores", icon: Users },
  { id: "Auditoria", icon: FileClock },
];
const reports = [
  { protocol: "VS-2026-004831", category: "Assédio moral", date: "08 dez, 09:42", status: "Nova", priority: "Alta" },
  {
    protocol: "VS-2026-004830",
    category: "Conflito de interesses",
    date: "07 dez, 16:18",
    status: "Em análise",
    priority: "Média",
  },
  {
    protocol: "VS-2026-004829",
    category: "Fraude ou corrupção",
    date: "07 dez, 11:05",
    status: "Em análise",
    priority: "Alta",
  },
  {
    protocol: "VS-2026-004828",
    category: "Violação de política",
    date: "06 dez, 14:32",
    status: "Aguardando",
    priority: "Baixa",
  },
  {
    protocol: "VS-2026-004827",
    category: "Discriminação",
    date: "05 dez, 10:51",
    status: "Concluída",
    priority: "Média",
  },
];

function Status({ value }: { value: string }) {
  const colors: Record<string, string> = {
    Nova: "bg-blue-100 text-blue-800",
    "Em análise": "bg-amber-100 text-amber-800",
    Aguardando: "bg-violet-100 text-violet-800",
    Concluída: "bg-emerald-100 text-emerald-800",
  };
  return <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${colors[value]}`}>{value}</span>;
}

function Sidebar({
  active,
  onSelect,
  onLogout,
}: {
  active: string;
  onSelect: (id: string) => void;
  onLogout: () => void;
}) {
  return (
    <aside className="flex h-full flex-col bg-[#071e36] text-slate-300">
      <Link href="/" className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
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
        {nav.map(({ id, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${active === id ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white"}`}
          >
            <Icon size={18} />
            {id}
            {id === "Denúncias" && (
              <span className="ml-auto rounded-full bg-blue-500 px-2 py-0.5 text-[10px] text-white">12</span>
            )}
          </button>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold hover:bg-white/5">
          <Settings size={18} /> Configurações
        </button>
        <button
          onClick={onLogout}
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
  const filtered = reports.filter((item) =>
    `${item.protocol} ${item.category}`.toLowerCase().includes(query.toLowerCase()),
  );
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
        <Sidebar active={active} onSelect={setActive} onLogout={() => logout.mutate()} />
      </div>
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/50"
          />
          <div className="relative h-full w-[280px]">
            <Sidebar
              active={active}
              onSelect={(id) => {
                setActive(id);
                setMenuOpen(false);
              }}
              onLogout={() => logout.mutate()}
            />
            <button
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
          <div className="flex items-center gap-3">
            <button className="relative grid size-10 place-items-center rounded-full bg-slate-100 text-slate-600">
              <Bell size={18} />
              <span className="absolute right-1 top-1 size-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>
            <button className="flex items-center gap-3 rounded-xl border border-slate-200 p-1.5 pr-3 text-left">
              <span className="grid size-8 place-items-center rounded-lg bg-[#123c69] text-xs font-extrabold text-white">
                {initials}
              </span>
              <span className="hidden sm:block">
                <strong className="block text-xs text-[#082544]">{user.name}</strong>
                <small className="text-[10px] text-slate-500">{user.role}</small>
              </span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>
          </div>
        </header>

        <div className="p-5 lg:p-8">
          {(active === "Visão geral" || active === "Denúncias") && (
            <>
              {active === "Visão geral" && (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      icon: ClipboardList,
                      label: "Total de denúncias",
                      value: "248",
                      note: "+12 este mês",
                      color: "bg-blue-50 text-blue-700",
                    },
                    {
                      icon: CircleAlert,
                      label: "Aguardando triagem",
                      value: "12",
                      note: "3 alta prioridade",
                      color: "bg-rose-50 text-rose-700",
                    },
                    {
                      icon: Activity,
                      label: "Em investigação",
                      value: "37",
                      note: "15% do total",
                      color: "bg-amber-50 text-amber-700",
                    },
                    {
                      icon: ShieldCheck,
                      label: "Concluídas",
                      value: "199",
                      note: "80% resolvidas",
                      color: "bg-emerald-50 text-emerald-700",
                    },
                  ].map(({ icon: Icon, label, value, note, color }) => (
                    <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex items-start justify-between">
                        <span className={`grid size-10 place-items-center rounded-xl ${color}`}>
                          <Icon size={19} />
                        </span>
                        <MoreHorizontal className="text-slate-300" size={18} />
                      </div>
                      <p className="mt-5 text-xs font-bold text-slate-500">{label}</p>
                      <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#082544]">{value}</p>
                      <p className="mt-2 text-xs font-semibold text-slate-400">{note}</p>
                    </article>
                  ))}
                </div>
              )}

              {active === "Visão geral" && (
                <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
                  <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-extrabold text-[#082544]">Volume de denúncias</h2>
                        <p className="mt-1 text-xs text-slate-500">Últimos 6 meses</p>
                      </div>
                      <select className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">
                        <option>Mensal</option>
                      </select>
                    </div>
                    <div className="mt-7 flex h-52 items-end gap-3 border-b border-l border-slate-200 pl-4">
                      <span className="h-[35%] flex-1 rounded-t-lg bg-blue-200" />
                      <span className="h-[48%] flex-1 rounded-t-lg bg-blue-300" />
                      <span className="h-[43%] flex-1 rounded-t-lg bg-blue-300" />
                      <span className="h-[68%] flex-1 rounded-t-lg bg-blue-400" />
                      <span className="h-[58%] flex-1 rounded-t-lg bg-blue-400" />
                      <span className="h-[86%] flex-1 rounded-t-lg bg-[#123c69]" />
                    </div>
                    <div className="mt-3 grid grid-cols-6 pl-4 text-center text-[10px] font-bold text-slate-400">
                      <span>JUL</span>
                      <span>AGO</span>
                      <span>SET</span>
                      <span>OUT</span>
                      <span>NOV</span>
                      <span>DEZ</span>
                    </div>
                  </section>
                  <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="font-extrabold text-[#082544]">Por categoria</h2>
                    <p className="mt-1 text-xs text-slate-500">Distribuição dos relatos</p>
                    <div className="mt-7 space-y-5">
                      {[
                        ["Assédio moral", "31%", "bg-blue-600"],
                        ["Fraude/corrupção", "24%", "bg-emerald-600"],
                        ["Discriminação", "18%", "bg-amber-500"],
                        ["Outros", "27%", "bg-slate-400"],
                      ].map(([label, value, color]) => (
                        <div key={label}>
                          <div className="flex justify-between text-xs font-bold text-slate-600">
                            <span>{label}</span>
                            <span>{value}</span>
                          </div>
                          <div className="mt-2 h-2 rounded-full bg-slate-100">
                            <div className={`h-full rounded-full ${color}`} style={{ width: value }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-extrabold text-[#082544]">Denúncias recentes</h2>
                    <p className="mt-1 text-xs text-slate-500">Casos registrados mais recentemente</p>
                  </div>
                  <div className="flex gap-2">
                    <label className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Buscar protocolo"
                        className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs sm:w-52"
                      />
                    </label>
                    <button className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-500">
                      <Filter size={16} />
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-190 text-left text-sm">
                    <thead className="bg-slate-50 text-[10px] font-extrabold tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4">PROTOCOLO</th>
                        <th className="px-5 py-4">CATEGORIA</th>
                        <th className="px-5 py-4">REGISTRO</th>
                        <th className="px-5 py-4">PRIORIDADE</th>
                        <th className="px-5 py-4">STATUS</th>
                        <th className="px-5 py-4" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filtered.map((item) => (
                        <tr key={item.protocol} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-mono text-xs font-extrabold text-[#123c69]">{item.protocol}</td>
                          <td className="px-5 py-4 font-semibold text-slate-700">{item.category}</td>
                          <td className="px-5 py-4 text-xs text-slate-500">{item.date}</td>
                          <td className="px-5 py-4">
                            <span
                              className={`text-xs font-extrabold ${item.priority === "Alta" ? "text-rose-600" : item.priority === "Média" ? "text-amber-600" : "text-slate-500"}`}
                            >
                              {item.priority}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <Status value={item.status} />
                          </td>
                          <td className="px-5 py-4">
                            <button aria-label="Abrir opções" className="text-slate-400">
                              <MoreHorizontal size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {active === "Administradores" && <AdminManagement currentUserId={user.id} />}

          {active === "Auditoria" && <AuditManagement />}
        </div>
      </main>
    </div>
  );
}
