"use client";

import type { ComplaintFormValues } from "@/schemas/complaint";
import { AttachmentLocalPreviewGrid } from "./attachment-local-preview";
import { ChevronLeft, Send, ShieldCheck } from "lucide-react";

type ComplaintReviewStepProps = {
  data: Partial<ComplaintFormValues>;
  files: File[];
  isSubmitting: boolean;
  onBack: () => void;
  onConfirm: () => void;
};

export function ComplaintReviewStep({ data, files, isSubmitting, onBack, onConfirm }: ComplaintReviewStepProps) {
  const fields: Array<[string, string | undefined]> = [
    ["Tipo de ocorrência", data.category],
    ["Relação com a empresa", data.relation],
    ["Data aproximada", data.date || "Não informada"],
    ["Local", data.location || "Não informado"],
    ["Pessoas envolvidas", data.people || "Não informadas"],
    ["Testemunhas", data.witnesses || "Não informadas"],
  ];

  return (
    <div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <ShieldCheck className="text-[#187b65]" />
          <div>
            <h2 className="font-extrabold text-[#082544]">Revise antes de enviar</h2>
            <p className="text-sm text-slate-500">Após o envio, o conteúdo não poderá ser alterado.</p>
          </div>
        </div>
        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
          {fields.map(([term, value]) => (
            <div key={term} className="rounded-xl bg-slate-50 p-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">{term}</dt>
              <dd className="mt-2 text-sm font-semibold text-slate-700">{value}</dd>
            </div>
          ))}
          <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
            <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">Descrição</dt>
            <dd className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{data.description}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
            <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">Anexos</dt>
            <dd className="mt-2">
              {files.length === 0 ? (
                <span className="text-sm font-semibold text-slate-700">Nenhum anexo selecionado</span>
              ) : (
                <AttachmentLocalPreviewGrid files={files} />
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <button
          onClick={onBack}
          className="flex h-13 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ChevronLeft size={18} /> Voltar e editar
        </button>
        <button
          onClick={onConfirm}
          disabled={isSubmitting}
          className="flex h-13 flex-[1.4] items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-extrabold text-white hover:bg-[#082544] disabled:opacity-60"
        >
          <Send size={18} /> {isSubmitting ? "Enviando..." : "Enviar denúncia"}
        </button>
      </div>
    </div>
  );
}
