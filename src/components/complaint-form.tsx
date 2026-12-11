"use client";

import { ComplaintReceiptStep } from "@/components/complaint/complaint-receipt-step";
import { ComplaintReviewStep } from "@/components/complaint/complaint-review-step";
import { ComplaintStepIndicator } from "@/components/complaint/complaint-step-indicator";
import { AttachmentLocalPreviewGrid } from "@/components/complaint/attachment-local-preview";
import { PublicShell } from "@/components/public-shell";
import { COMPLAINT_CATEGORY_OPTIONS, REPORTER_RELATIONSHIP_OPTIONS } from "@/constants/complaints";
import { ATTACHMENT_ACCEPT } from "@/constants/attachments";
import { useComplaintForm } from "@/hooks/use-complaint-form";
import { CheckCircle2, EyeOff, FileUp, Info, MessageSquareText } from "lucide-react";

const INPUT_CLASS =
  "mt-2 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 transition placeholder:text-slate-400 focus:border-[#123c69] focus:ring-3 focus:ring-blue-100";
const LABEL_CLASS = "text-sm font-bold text-[#082544]";

export function ComplaintForm() {
  const {
    step,
    setStep,
    copied,
    credentials,
    submittedAt,
    files,
    form,
    data,
    isSubmitting,
    isDownloadingReceipt,
    downloadReceipt,
    goToReview,
    submitComplaint,
    copyCredentials,
    addFiles,
    removeFile,
  } = useComplaintForm();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <PublicShell>
      <section className="border-b border-slate-200 bg-white px-5 py-10">
        <div className="mx-auto max-w-4xl text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-blue-50 text-[#123c69]">
            <MessageSquareText size={23} />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#082544]">Registre uma denúncia</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            Conte o que aconteceu com o máximo de detalhes que puder. Você não precisa se identificar.
          </p>
        </div>
        <ComplaintStepIndicator step={step} />
      </section>

      <section className="px-5 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl">
          {step === 1 && (
            <form onSubmit={handleSubmit(goToReview)} noValidate className="space-y-6">
              <div className="flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm leading-6 text-emerald-900">
                <EyeOff className="mt-0.5 shrink-0" size={20} />
                <p>
                  <strong>Seu anonimato está protegido.</strong> Não coletamos seu nome, e-mail ou dados de
                  identificação. O contato ao final é totalmente opcional.
                </p>
              </div>

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                  <span className="grid size-9 place-items-center rounded-xl bg-blue-50 text-[#123c69]">
                    <Info size={18} />
                  </span>
                  <div>
                    <h2 className="font-extrabold text-[#082544]">Sobre a ocorrência</h2>
                    <p className="text-xs text-slate-500">Campos marcados com * são obrigatórios</p>
                  </div>
                </div>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <label className={LABEL_CLASS}>
                    Tipo de ocorrência *
                    <select {...register("category")} aria-invalid={Boolean(errors.category)} className={INPUT_CLASS}>
                      <option value="">Selecione uma opção</option>
                      {COMPLAINT_CATEGORY_OPTIONS.map((option) => (
                        <option key={option.value}>{option.label}</option>
                      ))}
                    </select>
                    {errors.category && (
                      <span className="mt-1 block text-xs text-red-600">{errors.category.message}</span>
                    )}
                  </label>

                  <label className={LABEL_CLASS}>
                    Sua relação com a empresa *
                    <select {...register("relation")} aria-invalid={Boolean(errors.relation)} className={INPUT_CLASS}>
                      <option value="">Selecione uma opção</option>
                      {REPORTER_RELATIONSHIP_OPTIONS.map((option) => (
                        <option key={option.value}>{option.label}</option>
                      ))}
                    </select>
                    {errors.relation && (
                      <span className="mt-1 block text-xs text-red-600">{errors.relation.message}</span>
                    )}
                  </label>

                  <label className={LABEL_CLASS}>
                    Data aproximada
                    <input type="date" {...register("date")} className={INPUT_CLASS} />
                  </label>

                  <label className={LABEL_CLASS}>
                    Local da ocorrência
                    <input
                      {...register("location")}
                      placeholder="Ex.: escritório, filial, online"
                      className={INPUT_CLASS}
                    />
                  </label>

                  <label className={`${LABEL_CLASS} sm:col-span-2`}>
                    Pessoas envolvidas
                    <input
                      {...register("people")}
                      placeholder="Nomes, funções ou qualquer informação que ajude na identificação"
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                  <span className="grid size-9 place-items-center rounded-xl bg-blue-50 text-[#123c69]">
                    <MessageSquareText size={18} />
                  </span>
                  <div>
                    <h2 className="font-extrabold text-[#082544]">Conte o que aconteceu</h2>
                    <p className="text-xs text-slate-500">Seja objetivo e inclua datas, locais e pessoas, se souber</p>
                  </div>
                </div>
                <label className={`${LABEL_CLASS} mt-6 block`}>
                  Descrição detalhada *
                  <textarea
                    {...register("description")}
                    aria-invalid={Boolean(errors.description)}
                    rows={7}
                    placeholder="Descreva os fatos com suas próprias palavras..."
                    className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-sm leading-6 focus:border-[#123c69] focus:ring-3 focus:ring-blue-100"
                  />
                  {errors.description && (
                    <span className="mt-1 block text-xs text-red-600">{errors.description.message}</span>
                  )}
                  <span className="mt-1 block text-right text-xs font-medium text-slate-400">
                    {(data.description ?? "").length} caracteres
                  </span>
                </label>
                <label className={`${LABEL_CLASS} mt-4 block`}>
                  Há testemunhas?
                  <textarea
                    {...register("witnesses")}
                    rows={3}
                    placeholder="Informe nomes ou funções, se houver"
                    className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-sm focus:border-[#123c69] focus:ring-3 focus:ring-blue-100"
                  />
                </label>
                <label className="mt-5 flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-7 text-center text-sm font-bold text-slate-600 hover:border-[#123c69] hover:bg-blue-50">
                  <FileUp size={22} className="text-[#123c69]" />
                  <span>
                    Adicionar evidências{" "}
                    <small className="mt-1 block font-medium text-slate-400">
                      PDF, imagens, áudios ou vídeos · até 5 arquivos, 20 MB cada
                    </small>
                  </span>
                  <input
                    type="file"
                    className="sr-only"
                    multiple
                    accept={ATTACHMENT_ACCEPT}
                    onChange={(event) => {
                      addFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />
                </label>
                <AttachmentLocalPreviewGrid files={files} onRemove={removeFile} />
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                <h2 className="font-extrabold text-[#082544]">Contato opcional</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Caso queira receber contato direto da equipe, informe um e-mail ou telefone. Isso encerra o anonimato
                  total.
                </p>
                <label className={`${LABEL_CLASS} mt-5 block`}>
                  E-mail ou telefone
                  <input
                    {...register("contact")}
                    placeholder="Deixe em branco para permanecer anônimo"
                    className={INPUT_CLASS}
                  />
                </label>
              </section>

              <label className="flex items-start gap-3 rounded-2xl bg-slate-100 p-5 text-sm leading-6 text-slate-600">
                <input {...register("acceptedTerms")} type="checkbox" className="mt-1 size-4 accent-[#123c69]" />
                <span>
                  Declaro que as informações fornecidas são verdadeiras, de acordo com o meu conhecimento, e estou
                  ciente de que relatos falsos podem prejudicar pessoas e investigações.
                  {errors.acceptedTerms && (
                    <strong className="mt-1 block text-xs text-red-600">{errors.acceptedTerms.message}</strong>
                  )}
                </span>
              </label>

              <button
                type="submit"
                className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-extrabold text-white shadow-xs hover:bg-[#082544]"
              >
                Revisar denúncia <CheckCircle2 size={19} />
              </button>
            </form>
          )}

          {step === 2 && (
            <ComplaintReviewStep
              data={data}
              files={files}
              isSubmitting={isSubmitting}
              onBack={() => setStep(1)}
              onConfirm={submitComplaint}
            />
          )}

          {step === 3 && (
            <ComplaintReceiptStep
              credentials={credentials}
              category={data.category}
              submittedAt={submittedAt}
              copied={copied}
              isDownloadingReceipt={isDownloadingReceipt}
              onCopy={copyCredentials}
              onDownloadReceipt={downloadReceipt}
            />
          )}
        </div>
      </section>
    </PublicShell>
  );
}
