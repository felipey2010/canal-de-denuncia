"use client";

import { roleLabels } from "@/lib/admin-constants";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { KeyRound, UserPlus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type Admin = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};
const statusLabels: Record<string, string> = {
  invited: "Convidado",
  active: "Ativo",
  inactive: "Inativo",
  blocked: "Bloqueado",
};

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || "Não foi possível concluir a operação.");
  return body;
}

export function AdminManagement({ currentUserId }: { currentUserId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "analyst" });
  const queryClient = useQueryClient();
  const admins = useQuery({
    queryKey: ["administradores"],
    queryFn: () => request<{ data: Admin[] }>("/api/admin/administradores"),
  });
  const create = useMutation({
    mutationFn: () =>
      request<{ message: string }>("/api/admin/administradores", { method: "POST", body: JSON.stringify(form) }),
    onSuccess: (result) => {
      toast.success(result.message);
      setOpen(false);
      setForm({ name: "", email: "", role: "analyst" });
      queryClient.invalidateQueries({ queryKey: ["administradores"] });
    },
    onError: (error) => {
      if (error.message === "Autenticação necessária." || error.message.includes("Sessão"))
        router.replace("/admin/login");
      else if (error.message.includes("troca de senha")) router.replace("/admin/alterar-senha");
      else toast.error(error.message);
    },
  });
  const reset = useMutation({
    mutationFn: (id: string) =>
      request<{ message: string }>(`/api/admin/administradores/${id}/redefinir-senha`, { method: "POST" }),
    onSuccess: (result) => toast.success(result.message),
    onError: (error) => toast.error(error.message),
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#082544]">Administradores</h2>
          <p className="mt-1 text-sm text-slate-500">Gerencie os acessos autorizados e redefina credenciais.</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#123c69] px-5 text-sm font-bold text-white"
        >
          <UserPlus size={17} /> Novo administrador
        </button>
      </div>
      {admins.isLoading && <p className="mt-7 text-sm text-slate-500">Carregando administradores...</p>}
      {admins.isError && <p className="mt-7 text-sm text-red-600">{admins.error.message}</p>}
      <div className="mt-7 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-230 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-extrabold tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4">Administrador</th>
              <th className="px-5 py-4">Função</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Último acesso</th>
              <th className="px-5 py-4">Criado em</th>
              <th className="px-5 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {admins.data?.data.map((admin) => (
              <tr key={admin.id} className="hover:bg-slate-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-extrabold text-[#123c69]">
                      {admin.name
                        .split(" ")
                        .slice(0, 2)
                        .map((value) => value[0])
                        .join("")}
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate text-sm text-[#082544]">{admin.name}</strong>
                      <span className="block truncate text-xs text-slate-500">{admin.email}</span>
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-slate-600">{roleLabels[admin.role] ?? admin.role}</td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${admin.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
                  >
                    {statusLabels[admin.status] ?? admin.status}
                  </span>
                  {admin.mustChangePassword && (
                    <span className="mt-2 block text-xs font-bold text-amber-700">Troca de senha pendente</span>
                  )}
                </td>
                <td className="px-5 py-4 text-xs text-slate-500">
                  {admin.lastLoginAt
                    ? format(new Date(admin.lastLoginAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
                    : "Nunca acessou"}
                </td>
                <td className="px-5 py-4 text-xs text-slate-500">
                  {format(new Date(admin.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                </td>
                <td className="px-5 py-4 text-right">
                  {admin.id !== currentUserId ? (
                    <button
                      onClick={() => reset.mutate(admin.id)}
                      disabled={reset.isPending}
                      title="Redefinir senha"
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-white disabled:opacity-60"
                    >
                      <KeyRound size={15} /> Redefinir senha
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-slate-400">Conta atual</span>
                  )}
                </td>
              </tr>
            ))}
            {admins.data?.data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                  Nenhum administrador cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-5">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              create.mutate();
            }}
            className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#082544]">Novo administrador</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-9 place-items-center rounded-lg bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-6 space-y-4">
              <label className="block text-sm font-bold text-[#082544]">
                Nome
                <input
                  required
                  minLength={3}
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4"
                />
              </label>
              <label className="block text-sm font-bold text-[#082544]">
                E-mail
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4"
                />
              </label>
              <label className="block text-sm font-bold text-[#082544]">
                Função
                <select
                  value={form.role}
                  onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4"
                >
                  <option value="analyst">Analista</option>
                  <option value="auditor">Auditor</option>
                  <option value="admin">Administrador</option>
                  <option value="super_admin">Superadministrador</option>
                </select>
              </label>
            </div>
            <p className="mt-5 rounded-xl bg-blue-50 p-4 text-xs leading-5 text-[#123c69]">
              Uma senha temporária será criada no servidor e enviada somente para o e-mail informado.
            </p>
            <button
              disabled={create.isPending}
              className="mt-5 h-12 w-full rounded-xl bg-[#123c69] text-sm font-extrabold text-white disabled:opacity-60"
            >
              {create.isPending ? "Criando..." : "Criar e enviar acesso"}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
