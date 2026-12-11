"use client";

import { AUDIT_ACTION_LABELS, AUDIT_ENTITY_LABELS } from "@/constants/admin";
import { useAuditLogs } from "@/hooks/use-audit-logs";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Eye, FileClock, X } from "lucide-react";
import { Pagination } from "./pagination";

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-1 wrap-break-word text-sm font-semibold text-slate-700">{children}</dd>
    </div>
  );
}

export function AuditManagement() {
  const { logs, pagination, setPage, isLoading, isError, isFetching, error, selectedLog, setSelectedLog } =
    useAuditLogs();

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="p-6">
        <h2 className="text-xl font-extrabold text-[#082544]">Registro de auditoria</h2>
        <p className="mt-1 text-sm text-slate-500">Histórico de atividades administrativas e eventos de segurança.</p>
      </div>

      {isLoading && <p className="border-t border-slate-200 p-6 text-sm text-slate-500">Carregando registros...</p>}
      {isError && <p className="border-t border-slate-200 p-6 text-sm text-red-600">{error?.message}</p>}

      {logs && (
        <div className="overflow-x-auto border-t border-slate-200">
          <table className="w-full min-w-210 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-extrabold tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Data</th>
                <th className="px-5 py-4">Hora</th>
                <th className="px-5 py-4">Responsável</th>
                <th className="px-5 py-4">Ação</th>
                <th className="px-5 py-4">Registro relacionado</th>
                <th className="px-5 py-4 text-right">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-semibold text-slate-700">
                    {format(new Date(log.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-500">
                    {format(new Date(log.createdAt), "HH:mm:ss", { locale: ptBR })}
                  </td>
                  <td className="px-5 py-4">
                    <strong className="block text-sm text-[#082544]">{log.actor?.name ?? "Sistema"}</strong>
                    {log.actor?.email && <span className="text-xs text-slate-500">{log.actor.email}</span>}
                  </td>
                  <td className="px-5 py-4 text-slate-700">{AUDIT_ACTION_LABELS[log.action] ?? log.action}</td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {AUDIT_ENTITY_LABELS[log.entityType] ?? log.entityType}
                    {log.entityId && <span className="mt-1 block max-w-48 truncate font-mono">{log.entityId}</span>}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setSelectedLog(log)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-white"
                    >
                      <Eye size={15} /> Ver detalhes
                    </button>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    Nenhum evento de auditoria registrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {pagination && <Pagination pagination={pagination} onPageChange={setPage} disabled={isFetching} />}

      {selectedLog && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-5" role="dialog" aria-modal="true">
          <button aria-label="Fechar detalhes" className="absolute inset-0" onClick={() => setSelectedLog(null)} />
          <article className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-[#123c69]">
                  <FileClock size={20} />
                </span>
                <div>
                  <h3 className="text-xl font-extrabold text-[#082544]">Detalhes do evento</h3>
                  <p className="mt-1 text-xs text-slate-500">Registro de auditoria #{selectedLog.id}</p>
                </div>
              </div>
              <button
                aria-label="Fechar detalhes"
                onClick={() => setSelectedLog(null)}
                className="grid size-9 place-items-center rounded-lg bg-slate-100 text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <Detail label="Data e hora">
                {format(new Date(selectedLog.createdAt), "dd/MM/yyyy 'às' HH:mm:ss", { locale: ptBR })}
              </Detail>
              <Detail label="Responsável">{selectedLog.actor?.name ?? "Sistema"}</Detail>
              <Detail label="Ação">{AUDIT_ACTION_LABELS[selectedLog.action] ?? selectedLog.action}</Detail>
              <Detail label="Código da ação">{selectedLog.action}</Detail>
              <Detail label="Tipo de registro">
                {AUDIT_ENTITY_LABELS[selectedLog.entityType] ?? selectedLog.entityType}
              </Detail>
              <Detail label="Identificador">{selectedLog.entityId ?? "Não informado"}</Detail>
              <Detail label="Endereço IP">
                {selectedLog.ipRecorded ? "Registrado com segurança" : "Não registrado"}
              </Detail>
              <Detail label="Administrador">{selectedLog.actor?.email ?? "Evento do sistema"}</Detail>
            </dl>

            <div className="mt-3 rounded-xl bg-slate-50 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Navegador / dispositivo</h4>
              <p className="mt-2 wrap-break-word text-xs leading-5 text-slate-600">
                {selectedLog.userAgent ?? "Não informado"}
              </p>
            </div>

            <div className="mt-3 rounded-xl bg-slate-950 p-4 text-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Metadados</h4>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap wrap-break-word text-xs leading-5">
                {selectedLog.metadata ? JSON.stringify(selectedLog.metadata, null, 2) : "Nenhum metadado adicional."}
              </pre>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
