"use client";

import {
  COMPLAINT_PRIORITY_LABELS,
  COMPLAINT_PRIORITY_OPTIONS,
  COMPLAINT_STATUS_COLORS,
  COMPLAINT_STATUS_LABELS,
  COMPLAINT_STATUS_OPTIONS,
} from "@/constants/complaints";
import { ROUTES } from "@/constants/routes";
import { useComplaintDetail } from "@/hooks/use-complaint-detail";
import { AttachmentPreviewDialog } from "./attachment-preview-dialog";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Download,
  FileText,
  Eye,
  History,
  LockKeyhole,
  MapPin,
  MessageSquareText,
  Paperclip,
  Save,
  Send,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

function formatDate(value: string | null, withTime = true) {
  if (!value) return "Não informado";
  return format(new Date(value), withTime ? "dd/MM/yyyy 'às' HH:mm" : "dd/MM/yyyy", { locale: ptBR });
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-slate-700">{value || "Não informado"}</dd>
    </div>
  );
}

export function ComplaintDetailView({ id }: { id: string }) {
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const {
    complaint,
    isLoading,
    isError,
    error,
    canManage,
    status,
    setStatus,
    priority,
    setPriority,
    assignedAdminId,
    setAssignedAdminId,
    note,
    setNote,
    visibleToReporter,
    setVisibleToReporter,
    save,
    isSaving,
    message,
    setMessage,
    messageVisibleToReporter,
    setMessageVisibleToReporter,
    addMessage,
    isAddingMessage,
    closeReason,
    setCloseReason,
    closeComplaint,
    isClosing,
    downloadAttachment,
    downloadingAttachmentId,
    previewAttachment,
    previewingAttachmentId,
    attachmentPreview,
    closeAttachmentPreview,
  } = useComplaintDetail(id);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
        Carregando denúncia...
      </div>
    );
  }
  if (isError || !complaint) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error?.message ?? "Denúncia não encontrada."}
      </div>
    );
  }

  const isClosed = Boolean(complaint.closedAt);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href={ROUTES.adminComplaints}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-[#123c69]"
          >
            <ArrowLeft size={16} /> Voltar para denúncias
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-black text-[#082544]">{complaint.protocol}</h1>
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${COMPLAINT_STATUS_COLORS[complaint.status]}`}
            >
              {COMPLAINT_STATUS_LABELS[complaint.status]}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              Prioridade {COMPLAINT_PRIORITY_LABELS[complaint.priority]?.toLowerCase()}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Registrada em {formatDate(complaint.createdAt)} · atualizada em {formatDate(complaint.updatedAt)}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-xs font-bold text-[#123c69]">
          <ShieldCheck size={16} /> {complaint.isAnonymous ? "Relato anônimo" : "Contato informado"}
        </span>
      </div>

      {isClosed && (
        <section className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
          <LockKeyhole className="mt-0.5 shrink-0" size={20} />
          <div>
            <h2 className="font-extrabold">Denúncia encerrada definitivamente</h2>
            <p className="mt-1 text-sm leading-6">
              Encerrada em {formatDate(complaint.closedAt)}. O conteúdo permanece disponível somente para consulta e
              auditoria; novas alterações e mensagens estão bloqueadas.
            </p>
          </div>
        </section>
      )}

      {canManage && !isClosed && (
        <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-[#123c69]">
              <Save size={18} />
            </span>
            <div>
              <h2 className="font-extrabold text-[#082544]">Gerenciar denúncia</h2>
              <p className="text-xs text-slate-500">Atualizações ficam registradas no histórico e na auditoria.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <label className="text-sm font-bold text-[#082544]">
              Status
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {COMPLAINT_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-bold text-[#082544]">
              Prioridade
              <select
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {COMPLAINT_PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-bold text-[#082544]">
              Responsável
              <select
                value={assignedAdminId}
                onChange={(event) => setAssignedAdminId(event.target.value)}
                className="mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">Não atribuído</option>
                {complaint.assignableAdmins.map((admin) => (
                  <option key={admin.id} value={admin.id}>
                    {admin.name} · {admin.email}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-4 block text-sm font-bold text-[#082544]">
            Observação da atualização <span className="font-normal text-slate-400">(opcional)</span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Registre o motivo ou contexto da alteração"
              className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm leading-6"
            />
          </label>
          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <label className="flex items-center gap-3 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={visibleToReporter}
                onChange={(event) => setVisibleToReporter(event.target.checked)}
                className="size-4 accent-[#123c69]"
              />
              Exibir esta atualização no acompanhamento público
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setCloseDialogOpen(true)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-200 px-5 text-sm font-extrabold text-red-700 hover:bg-red-50"
              >
                <LockKeyhole size={17} /> Encerrar denúncia
              </button>
              <button
                onClick={save}
                disabled={isSaving || !status || !priority}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#123c69] px-5 text-sm font-extrabold text-white disabled:opacity-60"
              >
                <Save size={17} /> {isSaving ? "Salvando..." : "Salvar alterações"}
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <FileText className="text-[#123c69]" size={20} />
              <h2 className="font-extrabold text-[#082544]">Detalhes do relato</h2>
            </div>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <Detail label="Categoria" value={complaint.categoryLabel} />
              <Detail label="Relação com a empresa" value={complaint.relationshipLabel} />
              <Detail label="Data da ocorrência" value={formatDate(complaint.occurrenceDate, false)} />
              <Detail label="Local" value={complaint.location} />
              <Detail label="Pessoas envolvidas" value={complaint.involvedPeople} />
              <Detail label="Contato" value={complaint.contact} />
            </dl>
            <div className="mt-4 rounded-xl border border-slate-200 p-5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">Descrição</h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{complaint.description}</p>
            </div>
            <div className="mt-4 rounded-xl border border-slate-200 p-5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">Testemunhas</h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {complaint.witnesses || "Não informado"}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <History className="text-[#123c69]" size={20} />
              <h2 className="font-extrabold text-[#082544]">Histórico</h2>
            </div>
            <div className="mt-6 space-y-0">
              {complaint.history.map((item, index) => (
                <div key={item.id} className="relative flex gap-4 pb-7 last:pb-0">
                  {index < complaint.history.length - 1 && (
                    <span className="absolute left-4.75 top-10 h-[calc(100%-2rem)] w-px bg-slate-200" />
                  )}
                  <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-blue-50 text-[#123c69]">
                    <Clock3 size={17} />
                  </span>
                  <div className="min-w-0 pt-1">
                    <p className="text-sm font-extrabold text-[#082544]">
                      {COMPLAINT_STATUS_LABELS[item.newStatus] ?? item.newStatus}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {item.note || "Status atualizado sem observação adicional."}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {formatDate(item.createdAt)} · {item.changedBy?.name ?? "Sistema"} ·{" "}
                      {item.visibleToReporter ? "visível ao denunciante" : "registro interno"}
                    </p>
                  </div>
                </div>
              ))}
              {complaint.history.length === 0 && (
                <p className="text-sm text-slate-500">Nenhuma atualização registrada.</p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-3">
              <MessageSquareText className="text-[#123c69]" size={20} />
              <h2 className="font-extrabold text-[#082544]">Mensagens e anotações</h2>
            </div>
            {canManage && !isClosed && (
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={4}
                  maxLength={4000}
                  placeholder="Digite uma mensagem ou anotação interna"
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm leading-6"
                />
                <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={messageVisibleToReporter}
                      onChange={(event) => setMessageVisibleToReporter(event.target.checked)}
                      className="size-4 accent-[#123c69]"
                    />{" "}
                    Visível ao denunciante
                  </label>
                  <button
                    onClick={addMessage}
                    disabled={isAddingMessage || message.trim().length < 2}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#123c69] px-4 text-xs font-extrabold text-white disabled:opacity-60"
                  >
                    <Send size={15} /> {isAddingMessage ? "Enviando..." : "Registrar mensagem"}
                  </button>
                </div>
              </div>
            )}
            <div className="mt-5 space-y-3">
              {complaint.messages.map((item) => (
                <article key={item.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm text-[#082544]">{item.author?.name ?? "Sistema"}</strong>
                    <span className="text-xs text-slate-400">{formatDate(item.createdAt)}</span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.content}</p>
                  <span
                    className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-bold ${item.visibleToReporter ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                  >
                    {item.visibleToReporter ? "Visível ao denunciante" : "Anotação interna"}
                  </span>
                </article>
              ))}
              {complaint.messages.length === 0 && (
                <p className="text-sm text-slate-500">Nenhuma mensagem registrada.</p>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <UserRound className="text-[#123c69]" size={19} />
              <h2 className="font-extrabold text-[#082544]">Atendimento</h2>
            </div>
            <dl className="mt-4 space-y-3">
              <Detail label="Responsável" value={complaint.assignedAdmin?.name ?? "Não atribuído"} />
              <Detail label="Criada em" value={formatDate(complaint.createdAt)} />
              <Detail label="Última atualização" value={formatDate(complaint.updatedAt)} />
              <Detail label="Encerrada em" value={formatDate(complaint.closedAt)} />
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <Paperclip className="text-[#123c69]" size={19} />
              <h2 className="font-extrabold text-[#082544]">Anexos</h2>
            </div>
            <div className="mt-4 space-y-3">
              {complaint.attachments.map((item) => (
                <div key={item.id} className="rounded-xl bg-slate-50 p-4">
                  <p className="break-all text-sm font-bold text-slate-700">{item.fileName}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.mimeType} · {formatFileSize(item.sizeBytes)} · {formatDate(item.createdAt, false)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => previewAttachment(item)}
                      disabled={Boolean(previewingAttachmentId)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#123c69] px-3 text-xs font-bold text-white disabled:opacity-50"
                    >
                      <Eye size={14} />
                      {previewingAttachmentId === item.id ? "Abrindo..." : "Visualizar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadAttachment(item)}
                      disabled={Boolean(downloadingAttachmentId)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-[#123c69] disabled:opacity-50"
                    >
                      <Download size={14} />
                      {downloadingAttachmentId === item.id ? "Baixando..." : "Baixar"}
                    </button>
                  </div>
                </div>
              ))}
              {complaint.attachments.length === 0 && <p className="text-sm text-slate-500">Nenhum anexo enviado.</p>}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-[#123c69]" size={19} />
              <h2 className="font-extrabold text-[#082544]">Referências</h2>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 shrink-0" /> {complaint.location || "Local não informado"}
              </p>
              <p className="flex items-start gap-2">
                <UserRound size={15} className="mt-0.5 shrink-0" /> {complaint.relationshipLabel}
              </p>
            </div>
          </section>
        </aside>
      </div>

      {attachmentPreview && (
        <AttachmentPreviewDialog
          attachment={attachmentPreview.attachment}
          url={attachmentPreview.url}
          isDownloading={downloadingAttachmentId === attachmentPreview.attachment.id}
          onClose={closeAttachmentPreview}
          onDownload={() => downloadAttachment(attachmentPreview.attachment)}
        />
      )}

      {closeDialogOpen && !isClosed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="close-complaint-title"
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-700">
                <TriangleAlert size={21} />
              </span>
              <div>
                <h2 id="close-complaint-title" className="font-extrabold text-[#082544]">
                  Encerrar denúncia definitivamente?
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Esta ação é irreversível. Depois do encerramento não será possível alterar dados, status, responsável
                  ou registrar novas mensagens.
                </p>
              </div>
            </div>
            <label className="mt-5 block text-sm font-bold text-[#082544]">
              Motivo do encerramento
              <textarea
                autoFocus
                value={closeReason}
                onChange={(event) => setCloseReason(event.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="Descreva a conclusão e o motivo do encerramento"
                className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm leading-6 focus:border-red-400 focus:ring-3 focus:ring-red-100"
              />
            </label>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setCloseDialogOpen(false)}
                disabled={isClosing}
                className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (await closeComplaint()) setCloseDialogOpen(false);
                }}
                disabled={isClosing || closeReason.trim().length < 10}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-700 px-5 text-sm font-extrabold text-white disabled:opacity-60"
              >
                <LockKeyhole size={17} /> {isClosing ? "Encerrando..." : "Confirmar encerramento"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
