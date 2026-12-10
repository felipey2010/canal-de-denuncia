"use client";

import { OUVIDORIA_STATUS_LABELS, OUVIDORIA_STATUS_OPTIONS, OUVIDORIA_TYPE_LABELS } from "@/constants/ouvidoria";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import { useOuvidoriaManagement } from "@/hooks/use-ouvidoria-management";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Eye, MessageSquareText, Search, UserRound, X } from "lucide-react";

export default function AdminOuvidoriaPage() {
  const { user } = useAdminDashboard();
  const {
    manifestations,
    isLoading,
    isError,
    error,
    selected,
    openSelected,
    closeSelected,
    search,
    setSearch,
    updateStatus,
    isUpdating,
    assignableAdmins,
    draft,
    setDraft,
    saveSelected,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    totals,
  } = useOuvidoriaManagement();
  const canUpdate = user?.role !== "auditor";

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total", totals.total],
          ["Recebidas", totals.received],
          ["Em análise", totals.inAnalysis],
          ["Respondidas", totals.answered],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p>
            <p className="mt-2 text-2xl font-black text-[#082544]">{value}</p>
          </div>
        ))}
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-extrabold text-[#082544]">Manifestações da Ouvidoria</h1>
            <p className="mt-1 text-sm text-slate-500">
              Consulte e acompanhe elogios, reclamações, sugestões e solicitações.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="relative sm:col-span-3 xl:col-span-1">
              <span className="sr-only">Buscar manifestação</span>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar protocolo ou assunto"
                className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs sm:w-72"
              />
            </label>
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-xs font-bold"
            >
              <option value="all">Todos os tipos</option>
              {Object.entries(OUVIDORIA_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-xs font-bold"
            >
              <option value="all">Todos os status</option>
              {OUVIDORIA_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading && (
          <p className="border-t border-slate-200 p-6 text-sm text-slate-500">Carregando manifestações...</p>
        )}
        {isError && <p className="border-t border-slate-200 p-6 text-sm text-red-600">{error?.message}</p>}

        {!isLoading && !isError && (
          <div className="overflow-x-auto border-t border-slate-200">
            <table className="w-full min-w-230 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-extrabold tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Protocolo</th>
                  <th className="px-5 py-4">Tipo</th>
                  <th className="px-5 py-4">Assunto</th>
                  <th className="px-5 py-4">Manifestante</th>
                  <th className="px-5 py-4">Registro</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {manifestations.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-mono text-xs font-extrabold text-[#123c69]">{item.protocol}</td>
                    <td className="px-5 py-4 text-slate-600">{OUVIDORIA_TYPE_LABELS[item.type] ?? item.type}</td>
                    <td className="max-w-64 truncate px-5 py-4 font-semibold text-slate-700">{item.subject}</td>
                    <td className="px-5 py-4 text-slate-600">{item.isAnonymous ? "Anônimo" : item.name}</td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {format(new Date(item.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </td>
                    <td className="px-5 py-4">
                      {canUpdate ? (
                        <select
                          value={item.status}
                          disabled={isUpdating}
                          onChange={(event) => updateStatus(item.id, event.target.value)}
                          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700"
                        >
                          {OUVIDORIA_STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                          {OUVIDORIA_STATUS_LABELS[item.status] ?? item.status}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => openSelected(item)}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-white"
                      >
                        <Eye size={15} /> Ver
                      </button>
                    </td>
                  </tr>
                ))}
                {manifestations.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                      Nenhuma manifestação encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {selected && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-5"
            role="dialog"
            aria-modal="true"
          >
            <button aria-label="Fechar detalhes" className="absolute inset-0" onClick={closeSelected} />
            <article className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold text-[#123c69]">{selected.protocol}</p>
                  <h2 className="mt-1 text-xl font-extrabold text-[#082544]">{selected.subject}</h2>
                </div>
                <button
                  aria-label="Fechar detalhes"
                  onClick={closeSelected}
                  className="grid size-9 place-items-center rounded-lg bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>
              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-bold text-slate-400">TIPO</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-700">{OUVIDORIA_TYPE_LABELS[selected.type]}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-bold text-slate-400">STATUS</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-700">
                    {OUVIDORIA_STATUS_LABELS[selected.status]}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-bold text-slate-400">NOME</dt>
                  <dd className="mt-1 text-sm font-semibold text-slate-700">{selected.name ?? "Anônimo"}</dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-bold text-slate-400">CONTATO</dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-slate-700">
                    {selected.email ?? selected.phone ?? "Não informado"}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 rounded-xl border border-slate-200 p-5">
                <h3 className="text-xs font-bold text-slate-400">DESCRIÇÃO</h3>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{selected.message}</p>
              </div>
              <div className="mt-4 rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2">
                  <UserRound size={17} className="text-[#123c69]" />
                  <h3 className="text-sm font-extrabold text-[#082544]">Atendimento</h3>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-bold text-slate-600">
                    Responsável
                    <select
                      value={draft.assignedAdminId}
                      onChange={(event) => setDraft((current) => ({ ...current, assignedAdminId: event.target.value }))}
                      disabled={!canUpdate}
                      className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm disabled:bg-slate-100"
                    >
                      <option value="">Não atribuído</option>
                      {assignableAdmins.map((admin) => (
                        <option key={admin.id} value={admin.id}>
                          {admin.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-slate-600">
                    Status
                    <select
                      value={draft.status}
                      onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
                      disabled={!canUpdate}
                      className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm disabled:bg-slate-100"
                    >
                      {OUVIDORIA_STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="mt-4 block text-xs font-bold text-slate-600">
                  Observações internas
                  <textarea
                    value={draft.internalNotes}
                    onChange={(event) => setDraft((current) => ({ ...current, internalNotes: event.target.value }))}
                    disabled={!canUpdate}
                    rows={3}
                    maxLength={5000}
                    placeholder="Informações visíveis somente aos administradores"
                    className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm disabled:bg-slate-100"
                  />
                </label>
              </div>
              <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-5">
                <div className="flex items-center gap-2">
                  <MessageSquareText size={17} className="text-[#123c69]" />
                  <h3 className="text-sm font-extrabold text-[#082544]">Resposta ao manifestante</h3>
                </div>
                <textarea
                  value={draft.response}
                  onChange={(event) => setDraft((current) => ({ ...current, response: event.target.value }))}
                  disabled={!canUpdate}
                  rows={5}
                  maxLength={5000}
                  placeholder={
                    selected.email
                      ? "A resposta será armazenada e enviada ao e-mail informado"
                      : "A manifestação não possui e-mail; a resposta será apenas registrada"
                  }
                  className="mt-4 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm disabled:bg-slate-100"
                />
                {selected.respondedAt && (
                  <p className="mt-2 text-xs text-slate-500">
                    Respondida em {format(new Date(selected.respondedAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </p>
                )}
              </div>
              {canUpdate && (
                <button
                  type="button"
                  onClick={saveSelected}
                  disabled={isUpdating}
                  className="mt-5 h-12 w-full rounded-xl bg-[#123c69] text-sm font-extrabold text-white disabled:opacity-60"
                >
                  {isUpdating ? "Salvando..." : "Salvar atendimento"}
                </button>
              )}
            </article>
          </div>
        )}
      </section>
    </div>
  );
}
