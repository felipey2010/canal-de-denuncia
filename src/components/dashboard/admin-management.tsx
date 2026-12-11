"use client";

import { ADMIN_ROLE_LABELS, ADMIN_STATUS_LABELS } from "@/constants/admin";
import { useAdminManagement } from "@/hooks/use-admin-management";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { KeyRound, Pencil, Search, UserPlus, X } from "lucide-react";
import { Pagination } from "./pagination";

function getAdminInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((value) => value[0])
    .join("");
}

export function AdminManagement({
  currentUserId,
  currentUserRole,
}: {
  currentUserId: string;
  currentUserRole: string;
}) {
  const {
    modalOpen,
    setModalOpen,
    form,
    setForm,
    admins,
    isLoading,
    isError,
    error,
    createAdmin,
    isCreating,
    resetPassword,
    isResetting,
    resetTarget,
    setResetTarget,
    editing,
    openEdit,
    closeEdit,
    editForm,
    setEditForm,
    updateAdmin,
    isUpdating,
    search,
    setSearch,
    pagination,
    setPage,
    isFetching,
  } = useAdminManagement();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#082544]">Administradores</h2>
          <p className="mt-1 text-sm text-slate-500">Gerencie os acessos autorizados e redefina credenciais.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative">
            <span className="sr-only">Buscar administrador</span>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar nome ou e-mail"
              className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm sm:w-64"
            />
          </label>
          <button
            onClick={() => setModalOpen(true)}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#123c69] px-5 text-sm font-bold text-white"
          >
            <UserPlus size={17} /> Novo administrador
          </button>
        </div>
      </div>

      {isLoading && <p className="mt-7 text-sm text-slate-500">Carregando administradores...</p>}
      {isError && <p className="mt-7 text-sm text-red-600">{error?.message}</p>}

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
            {admins.map((admin) => (
              <tr key={admin.id} className="hover:bg-slate-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-extrabold text-[#123c69]">
                      {getAdminInitials(admin.name)}
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate text-sm text-[#082544]">{admin.name}</strong>
                      <span className="block truncate text-xs text-slate-500">{admin.email}</span>
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-slate-600">{ADMIN_ROLE_LABELS[admin.role] ?? admin.role}</td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      admin.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {ADMIN_STATUS_LABELS[admin.status] ?? admin.status}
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
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(admin)}
                        title="Editar acesso"
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-white"
                      >
                        <Pencil size={14} /> Editar
                      </button>
                      <button
                        onClick={() => setResetTarget(admin)}
                        disabled={isResetting}
                        title="Redefinir senha"
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-white disabled:opacity-60"
                      >
                        <KeyRound size={15} /> Redefinir senha
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-semibold text-slate-400">Conta atual</span>
                  )}
                </td>
              </tr>
            ))}
            {admins.length === 0 && !isLoading && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                  Nenhum administrador cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pagination && <Pagination pagination={pagination} onPageChange={setPage} disabled={isFetching} />}

      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-5">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              createAdmin();
            }}
            className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#082544]">Novo administrador</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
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
                  {currentUserRole === "super_admin" && <option value="super_admin">Superadministrador</option>}
                </select>
              </label>
            </div>
            <p className="mt-5 rounded-xl bg-blue-50 p-4 text-xs leading-5 text-[#123c69]">
              Uma senha temporária será criada no servidor e enviada somente para o e-mail informado.
            </p>
            <button
              disabled={isCreating}
              className="mt-5 h-12 w-full rounded-xl bg-[#123c69] text-sm font-extrabold text-white disabled:opacity-60"
            >
              {isCreating ? "Criando..." : "Criar e enviar acesso"}
            </button>
          </form>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-5" role="dialog" aria-modal="true">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              updateAdmin();
            }}
            className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-[#082544]">Editar administrador</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {editing.name} · {editing.email}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEdit}
                className="grid size-9 place-items-center rounded-lg bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold text-[#082544]">
                Função
                <select
                  value={editForm.role}
                  onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4"
                >
                  <option value="analyst">Analista</option>
                  <option value="auditor">Auditor</option>
                  <option value="admin">Administrador</option>
                  {currentUserRole === "super_admin" && <option value="super_admin">Superadministrador</option>}
                </select>
              </label>
              <label className="text-sm font-bold text-[#082544]">
                Status
                <select
                  value={editForm.status}
                  onChange={(event) => setEditForm((current) => ({ ...current, status: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4"
                >
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                  <option value="blocked">Bloqueado</option>
                </select>
              </label>
            </div>
            <p className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
              Ao inativar ou bloquear uma conta, todas as sessões abertas desse administrador serão encerradas.
            </p>
            <button
              disabled={isUpdating}
              className="mt-5 h-12 w-full rounded-xl bg-[#123c69] text-sm font-extrabold text-white disabled:opacity-60"
            >
              {isUpdating ? "Salvando..." : "Salvar alterações"}
            </button>
          </form>
        </div>
      )}

      {resetTarget && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-5" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <h3 className="text-xl font-extrabold text-[#082544]">Redefinir senha?</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Uma nova senha temporária será criada para <strong>{resetTarget.name}</strong>. Todas as sessões atuais
              serão encerradas e a nova senha será enviada por e-mail.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                disabled={isResetting}
                className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={resetPassword}
                disabled={isResetting}
                className="h-11 rounded-xl bg-amber-600 px-5 text-sm font-extrabold text-white disabled:opacity-60"
              >
                {isResetting ? "Redefinindo..." : "Confirmar redefinição"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
