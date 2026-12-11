"use client";

import type { ComplaintCredentials } from "@/types/complaint";
import { AlertTriangle, CheckCircle2, ClipboardCopy, Download, LockKeyhole, Printer, ShieldCheck } from "lucide-react";

type ComplaintReceiptStepProps = {
  credentials: ComplaintCredentials;
  category?: string;
  submittedAt: string;
  copied: boolean;
  isDownloadingReceipt: boolean;
  onCopy: () => void;
  onDownloadReceipt: () => void;
};

export function ComplaintReceiptStep({
  credentials,
  category,
  submittedAt,
  copied,
  isDownloadingReceipt,
  onCopy,
  onDownloadReceipt,
}: ComplaintReceiptStepProps) {
  return (
    <div id="receipt-page" className="text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700">
        <CheckCircle2 size={32} />
      </div>
      <h2 className="mt-5 text-3xl font-extrabold text-[#082544]">Denúncia registrada</h2>
      <p className="mt-2 text-slate-600">Guarde o protocolo e a senha. Eles não poderão ser recuperados.</p>

      <article
        id="receipt"
        className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-xs sm:p-9"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-[#123c69] text-white">
              <ShieldCheck size={22} />
            </span>
            <div>
              <strong className="block text-[#082544]">VOZ SEGURA</strong>
              <span className="text-xs text-slate-500">Comprovante de registro</span>
            </div>
          </div>
          <span className="w-fit rounded-full bg-emerald-100 px-4 py-2 text-xs font-extrabold text-emerald-800">
            RECEBIDA
          </span>
        </div>

        <div className="mt-7 rounded-2xl bg-[#082544] p-6 text-center text-white">
          <p className="text-xs font-bold tracking-[0.15em] text-blue-200">PROTOCOLO</p>
          <p className="mt-2 font-mono text-2xl font-black tracking-wider sm:text-3xl">{credentials.protocol}</p>
          <div className="mx-auto mt-5 h-px max-w-xs bg-white/15" />
          <p className="mt-5 text-xs font-bold tracking-[0.15em] text-blue-200">SENHA DE ACESSO</p>
          <p className="mt-2 font-mono text-xl font-black tracking-[0.2em]">{credentials.password}</p>
        </div>

        <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <span className="text-xs font-bold text-slate-400">TIPO</span>
            <p className="mt-1 font-bold text-slate-700">{category}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <span className="text-xs font-bold text-slate-400">DATA DO REGISTRO</span>
            <p className="mt-1 font-bold text-slate-700">{submittedAt}</p>
          </div>
        </div>

        <div className="mt-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          <AlertTriangle className="mt-0.5 shrink-0" size={19} />
          <p>
            <strong>Guarde este comprovante em local seguro.</strong> Sem o protocolo e a senha, não será possível
            consultar o andamento.
          </p>
        </div>
      </article>

      <div className="no-print mt-5 grid gap-3 sm:grid-cols-3">
        <button
          onClick={onCopy}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ClipboardCopy size={17} /> {copied ? "Copiado!" : "Copiar dados"}
        </button>
        <button
          onClick={() => window.print()}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <Printer size={17} /> Imprimir
        </button>
        <button
          onClick={onDownloadReceipt}
          disabled={isDownloadingReceipt}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-bold text-white hover:bg-[#082544] disabled:cursor-wait disabled:opacity-60"
        >
          <Download size={17} /> {isDownloadingReceipt ? "Gerando PDF..." : "Salvar em PDF"}
        </button>
      </div>

      <p className="no-print mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
        <LockKeyhole size={13} /> O relato será analisado apenas pela equipe autorizada.
      </p>
    </div>
  );
}
