"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FileClock } from "lucide-react";

type Log = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
  ipRecorded: boolean;
  actor: { name: string } | null;
};
const labels: Record<string, string> = {
  AUTH_LOGIN_SUCCEEDED: "realizou login",
  AUTH_LOGIN_FAILED: "teve uma tentativa de login recusada",
  AUTH_LOGOUT: "encerrou a sessão",
  AUTH_PASSWORD_CHANGED: "alterou a senha",
  ADMIN_ACCOUNT_CREATED: "criou um acesso administrativo",
  ADMIN_CREDENTIALS_EMAIL_SENT: "enviou credenciais por e-mail",
  ADMIN_CREDENTIALS_EMAIL_FAILED: "teve falha ao enviar credenciais",
  ADMIN_PASSWORD_RESET: "redefiniu uma senha administrativa",
  ADMIN_PASSWORD_RESET_EMAIL_SENT: "enviou a nova senha por e-mail",
  ADMIN_PASSWORD_RESET_EMAIL_FAILED: "teve falha ao enviar a nova senha",
};

async function loadAudit() {
  const response = await fetch("/api/admin/auditoria");
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || "Não foi possível consultar a auditoria.");
  return body as { data: Log[] };
}

export function AuditManagement() {
  const query = useQuery({ queryKey: ["auditoria"], queryFn: loadAudit });
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-extrabold text-[#082544]">Registro de auditoria</h2>
      <p className="mt-1 text-sm text-slate-500">Histórico de atividades administrativas e eventos de segurança.</p>
      {query.isLoading && <p className="mt-7 text-sm text-slate-500">Carregando registros...</p>}
      {query.isError && <p className="mt-7 text-sm text-red-600">{query.error.message}</p>}
      <div className="mt-7 space-y-2">
        {query.data?.data.map((log) => (
          <div key={log.id} className="flex gap-4 rounded-xl bg-slate-50 p-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-[#123c69] ring-1 ring-slate-200">
              <FileClock size={16} />
            </span>
            <div className="flex-1 text-sm">
              <p className="text-slate-700">
                <strong>{log.actor?.name ?? "Sistema"}</strong> {labels[log.action] ?? log.action.toLowerCase()}.
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-400">
                {format(new Date(log.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                {log.ipRecorded ? " · IP registrado" : ""}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
