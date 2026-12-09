"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Eye, FileClock, X } from "lucide-react";
import { useState } from "react";

type Log = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: unknown;
  createdAt: string;
  ipRecorded: boolean;
  userAgent: string | null;
  actor: { name: string; email: string; role: string } | null;
};

const labels: Record<string, string> = {
  AUTH_LOGIN_SUCCEEDED: "Login realizado",
  AUTH_LOGIN_FAILED: "Tentativa de login recusada",
  AUTH_LOGOUT: "Sessão encerrada",
  AUTH_PASSWORD_CHANGED: "Senha alterada",
  ADMIN_ACCOUNT_CREATED: "Acesso administrativo criado",
  ADMIN_CREDENTIALS_EMAIL_SENT: "Credenciais enviadas por e-mail",
  ADMIN_CREDENTIALS_EMAIL_FAILED: "Falha ao enviar credenciais",
  ADMIN_PASSWORD_RESET: "Senha administrativa redefinida",
  ADMIN_PASSWORD_RESET_EMAIL_SENT: "Nova senha enviada por e-mail",
  ADMIN_PASSWORD_RESET_EMAIL_FAILED: "Falha ao enviar a nova senha",
};

const entityLabels: Record<string, string> = {
  admin_user: "Administrador",
  admin_session: "Sessão administrativa",
  complaint: "Denúncia",
};

async function loadAudit() {
  const response = await fetch("/api/admin/auditoria");
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || "Não foi possível consultar a auditoria.");
  return body as { data: Log[] };
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-1 wrap-break-word text-sm font-semibold text-slate-700">{children}</dd>
    </div>
  );
}

export function AuditManagement() {
  const query = useQuery({ queryKey: ["auditoria"], queryFn: loadAudit });
  const [selected, setSelected] = useState<Log | null>(null);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="p-6">
        <h2 className="text-xl font-extrabold text-[#082544]">Registro de auditoria</h2>
        <p className="mt-1 text-sm text-slate-500">Histórico de atividades administrativas e eventos de segurança.</p>
      </div>
      {query.isLoading && (
        <p className="border-t border-slate-200 p-6 text-sm text-slate-500">Carregando registros...</p>
      )}
      {query.isError && <p className="border-t border-slate-200 p-6 text-sm text-red-600">{query.error.message}</p>}
      {query.data && (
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
              {query.data.data.map((log) => (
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
                  <td className="px-5 py-4 text-slate-700">{labels[log.action] ?? log.action}</td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {entityLabels[log.entityType] ?? log.entityType}
                    {log.entityId && <span className="mt-1 block max-w-48 truncate font-mono">{log.entityId}</span>}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setSelected(log)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-white"
                    >
                      <Eye size={15} /> Ver detalhes
                    </button>
                  </td>
                </tr>
              ))}
              {query.data.data.length === 0 && (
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

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-5" role="dialog" aria-modal="true">
          <button aria-label="Fechar detalhes" className="absolute inset-0" onClick={() => setSelected(null)} />
          <article className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-[#123c69]">
                  <FileClock size={20} />
                </span>
                <div>
                  <h3 className="text-xl font-extrabold text-[#082544]">Detalhes do evento</h3>
                  <p className="mt-1 text-xs text-slate-500">Registro de auditoria #{selected.id}</p>
                </div>
              </div>
              <button
                aria-label="Fechar detalhes"
                onClick={() => setSelected(null)}
                className="grid size-9 place-items-center rounded-lg bg-slate-100 text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <Detail label="Data e hora">
                {format(new Date(selected.createdAt), "dd/MM/yyyy 'às' HH:mm:ss", { locale: ptBR })}
              </Detail>
              <Detail label="Responsável">{selected.actor?.name ?? "Sistema"}</Detail>
              <Detail label="Ação">{labels[selected.action] ?? selected.action}</Detail>
              <Detail label="Código da ação">{selected.action}</Detail>
              <Detail label="Tipo de registro">{entityLabels[selected.entityType] ?? selected.entityType}</Detail>
              <Detail label="Identificador">{selected.entityId ?? "Não informado"}</Detail>
              <Detail label="Endereço IP">{selected.ipRecorded ? "Registrado com segurança" : "Não registrado"}</Detail>
              <Detail label="Administrador">{selected.actor?.email ?? "Evento do sistema"}</Detail>
            </dl>

            <div className="mt-3 rounded-xl bg-slate-50 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Navegador / dispositivo</h4>
              <p className="mt-2 wrap-break-word text-xs leading-5 text-slate-600">
                {selected.userAgent ?? "Não informado"}
              </p>
            </div>

            <div className="mt-3 rounded-xl bg-slate-950 p-4 text-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400">Metadados</h4>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap wrap-break-word text-xs leading-5">
                {selected.metadata ? JSON.stringify(selected.metadata, null, 2) : "Nenhum metadado adicional."}
              </pre>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
