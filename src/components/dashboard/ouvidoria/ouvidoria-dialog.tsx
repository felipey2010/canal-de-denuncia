"use client";

import { OUVIDORIA_STATUS_LABELS, OUVIDORIA_STATUS_OPTIONS, OUVIDORIA_TYPE_LABELS } from "@/constants/ouvidoria";
import type {
  OuvidoriaAssignableAdmin,
  OuvidoriaDraft,
  OuvidoriaManifestation,
  UpdateOuvidoriaPayload,
} from "@/types/ouvidoria";
import { Dialog } from "@base-ui/react/dialog";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { MessageSquareText, UserRound, X } from "lucide-react";
import { useState } from "react";

type OuvidoriaDialogProps = {
  manifestation: OuvidoriaManifestation;
  assignableAdmins: OuvidoriaAssignableAdmin[];
  canUpdate: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSave: (payload: UpdateOuvidoriaPayload) => Promise<unknown>;
};

function createDraft(item: OuvidoriaManifestation): OuvidoriaDraft {
  return {
    status: item.status,
    assignedAdminId: item.assignedAdminId ?? "",
    response: item.response ?? "",
    internalNotes: item.internalNotes ?? "",
  };
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <dt className="text-xs font-bold text-slate-400">{label}</dt>
      <dd className="mt-1 wrap-break-word text-sm font-semibold text-slate-700">{children}</dd>
    </div>
  );
}

export function OuvidoriaDialog({
  manifestation,
  assignableAdmins,
  canUpdate,
  isSaving,
  onClose,
  onSave,
}: OuvidoriaDialogProps) {
  const [draft, setDraft] = useState(() => createDraft(manifestation));
  const canEdit = canUpdate && manifestation.status !== "answered";

  async function handleSave() {
    try {
      await onSave({
        id: manifestation.id,
        status: draft.status,
        assignedAdminId: draft.assignedAdminId || null,
        response: draft.response,
        internalNotes: draft.internalNotes,
      });
      onClose();
    } catch {
      // A mutação exibe a mensagem de erro e o dialog permanece aberto.
    }
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-slate-950/55 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-50 grid min-h-dvh place-items-center overflow-hidden p-4 sm:p-6">
          <Dialog.Popup className="relative my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl outline-none transition-[scale,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:px-7">
              <div>
                <p className="font-mono text-xs font-bold text-[#123c69]">{manifestation.protocol}</p>
                <Dialog.Title className="mt-1 text-xl font-extrabold text-[#082544]">
                  {manifestation.subject}
                </Dialog.Title>
                <Dialog.Description className="sr-only">
                  Detalhes e atendimento da manifestação da Ouvidoria.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Fechar detalhes"
                disabled={isSaving}
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-60"
              >
                <X size={18} />
              </Dialog.Close>
            </header>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5 sm:px-7">
              <dl className="grid gap-3 sm:grid-cols-2">
                <Detail label="TIPO">{OUVIDORIA_TYPE_LABELS[manifestation.type] ?? manifestation.type}</Detail>
                <Detail label="STATUS">{OUVIDORIA_STATUS_LABELS[manifestation.status] ?? manifestation.status}</Detail>
                <Detail label="NOME">{manifestation.name ?? "Anônimo"}</Detail>
                <Detail label="CONTATO">{manifestation.email ?? manifestation.phone ?? "Não informado"}</Detail>
              </dl>

              <section className="rounded-xl border border-slate-200 p-5">
                <h3 className="text-xs font-bold text-slate-400">DESCRIÇÃO</h3>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{manifestation.message}</p>
              </section>

              <section className="rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-2">
                  <UserRound size={17} className="text-[#123c69]" />
                  <h3 className="text-sm font-extrabold text-[#082544]">Atendimento</h3>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-bold text-slate-600">
                    Responsável
                    <select
                      value={draft.assignedAdminId}
                      onChange={(event) => setDraft((current) => ({ ...current, assignedAdminId: event.target.value }))}
                      disabled={!canEdit}
                      className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm disabled:bg-slate-100"
                    >
                      <option value="">Não atribuído</option>
                      {assignableAdmins.map((admin) => (
                        <option key={admin.id} value={admin.id}>
                          {admin.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm font-bold text-slate-600">
                    Status
                    <select
                      value={draft.status}
                      onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
                      disabled={!canEdit}
                      className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm disabled:bg-slate-100"
                    >
                      {OUVIDORIA_STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="mt-4 block text-sm font-bold text-slate-600">
                  Observações internas
                  <textarea
                    value={draft.internalNotes}
                    onChange={(event) => setDraft((current) => ({ ...current, internalNotes: event.target.value }))}
                    disabled={!canEdit}
                    rows={3}
                    maxLength={5000}
                    placeholder="Informações visíveis somente aos administradores"
                    className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm disabled:bg-slate-100"
                  />
                </label>
              </section>

              <section className="rounded-xl border border-blue-100 bg-blue-50/50 p-5">
                <div className="flex items-center gap-2">
                  <MessageSquareText size={17} className="text-[#123c69]" />
                  <h3 className="text-sm font-extrabold text-[#082544]">Resposta ao manifestante</h3>
                </div>
                <textarea
                  value={draft.response}
                  onChange={(event) => setDraft((current) => ({ ...current, response: event.target.value }))}
                  disabled={!canEdit}
                  rows={5}
                  maxLength={5000}
                  placeholder={
                    manifestation.email
                      ? "A resposta será armazenada e enviada ao e-mail informado"
                      : "A manifestação não possui e-mail; a resposta será apenas registrada"
                  }
                  className="mt-4 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm disabled:bg-slate-100"
                />
                {manifestation.respondedAt && (
                  <p className="mt-2 text-xs text-slate-500">
                    Respondida em{" "}
                    {format(new Date(manifestation.respondedAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                  </p>
                )}
              </section>
            </div>

            <footer className="flex shrink-0 justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4 sm:px-7">
              <Dialog.Close
                disabled={isSaving}
                className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
              >
                Fechar
              </Dialog.Close>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={isSaving}
                  className="h-11 rounded-xl bg-[#123c69] px-5 text-sm font-extrabold text-white hover:bg-[#082544] disabled:opacity-60"
                >
                  {isSaving ? "Salvando..." : "Salvar atendimento"}
                </button>
              )}
            </footer>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
