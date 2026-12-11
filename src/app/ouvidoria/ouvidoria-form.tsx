"use client";

import { PublicShell } from "@/components/public-shell";
import { useOuvidoriaForm } from "@/hooks/use-ouvidoria-form";
import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Heart,
  Lightbulb,
  LockKeyhole,
  MessageCircleWarning,
  MessageSquareText,
  RotateCcw,
  Send,
  ShieldCheck,
} from "lucide-react";

const types = [
  { value: "compliment", label: "Elogio", description: "Reconheça um bom atendimento", icon: Heart },
  { value: "complaint", label: "Reclamação", description: "Relate uma insatisfação", icon: MessageCircleWarning },
  { value: "suggestion", label: "Sugestão", description: "Proponha uma melhoria", icon: Lightbulb },
  { value: "request", label: "Solicitação", description: "Peça informações ou providências", icon: ClipboardList },
] as const;

export function OuvidoriaForm() {
  const { form, type, isAnonymous, message, result, isPending, submit, toggleAnonymous, resetManifestation } =
    useOuvidoriaForm();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = form;

  const inputClass =
    "mt-2 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 transition placeholder:text-slate-400 focus:border-[#123c69] focus:ring-3 focus:ring-blue-100";
  const labelClass = "block text-sm font-bold text-[#082544]";

  return (
    <PublicShell>
      <section className="bg-[#082544] px-5 py-14 text-center text-white">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-white/10">
          <MessageSquareText size={23} />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Ouvidoria</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
          Envie elogios, reclamações, sugestões ou solicitações. Sua manifestação será encaminhada ao setor responsável.
        </p>
      </section>

      <section className="px-5 py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-7 lg:grid-cols-[1fr_300px]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-9">
            {result ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 size={32} />
                </span>
                <h2 className="mt-5 text-2xl font-extrabold text-[#082544]">Manifestação registrada</h2>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
                  Recebemos sua manifestação. Guarde o protocolo para futuras referências e contatos com a Ouvidoria.
                </p>
                <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-[#082544] px-6 py-5 text-white">
                  <p className="text-xs font-bold tracking-[.16em] text-blue-200">PROTOCOLO</p>
                  <p className="mt-2 font-mono text-2xl font-black tracking-wider">{result.data.protocol}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetManifestation();
                  }}
                  className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw size={17} /> Registrar nova manifestação
                </button>
              </div>
            ) : (
              <>
                <div>
                  <h2 className="text-xl font-extrabold text-[#082544]">Registrar manifestação</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Preencha os dados abaixo. Os campos obrigatórios estão indicados.
                  </p>
                </div>

                <form onSubmit={handleSubmit(submit)} className="mt-7 space-y-6" noValidate>
                  <div>
                    <p className={labelClass}>Tipo de manifestação</p>
                    <input type="hidden" {...register("type")} />
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {types.map(({ value, label, description, icon: Icon }) => {
                        const selected = type === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setValue("type", value, { shouldValidate: true })}
                            className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                              selected
                                ? "border-[#123c69] bg-blue-50 ring-1 ring-[#123c69]"
                                : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                            }`}
                          >
                            <span
                              className={`grid size-9 shrink-0 place-items-center rounded-lg ${selected ? "bg-[#123c69] text-white" : "bg-slate-100 text-slate-500"}`}
                            >
                              <Icon size={18} />
                            </span>
                            <span>
                              <strong className="block text-sm text-[#082544]">{label}</strong>
                              <span className="mt-1 block text-xs text-slate-500">{description}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.type && <p className="mt-2 text-xs text-red-600">{errors.type.message}</p>}
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isAnonymous}
                      onClick={toggleAnonymous}
                      className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${isAnonymous ? "bg-[#123c69]" : "bg-slate-300"}`}
                    >
                      <span
                        className={`absolute top-1 size-4 rounded-full bg-white shadow transition-all ${isAnonymous ? "left-6" : "left-1"}`}
                      />
                    </button>
                    <div>
                      <p className="text-sm font-bold text-[#082544]">Enviar de forma anônima</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Seus dados de identificação não serão armazenados, mas não será possível enviar uma resposta
                        individual.
                      </p>
                    </div>
                  </div>

                  {!isAnonymous && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className={`${labelClass} sm:col-span-2`}>
                        Nome completo
                        <input
                          {...register("name")}
                          autoComplete="name"
                          className={inputClass}
                          placeholder="Informe seu nome"
                        />
                        {errors.name && <span className="mt-2 block text-xs text-red-600">{errors.name.message}</span>}
                      </label>
                      <label className={labelClass}>
                        E-mail
                        <input
                          {...register("email")}
                          type="email"
                          autoComplete="email"
                          className={inputClass}
                          placeholder="voce@exemplo.com"
                        />
                        {errors.email && (
                          <span className="mt-2 block text-xs text-red-600">{errors.email.message}</span>
                        )}
                      </label>
                      <label className={labelClass}>
                        Telefone <span className="font-normal text-slate-400">(opcional)</span>
                        <input
                          {...register("phone")}
                          type="tel"
                          autoComplete="tel"
                          className={inputClass}
                          placeholder="(00) 00000-0000"
                        />
                        {errors.phone && (
                          <span className="mt-2 block text-xs text-red-600">{errors.phone.message}</span>
                        )}
                      </label>
                    </div>
                  )}

                  <label className={labelClass}>
                    Assunto
                    <input {...register("subject")} className={inputClass} placeholder="Resuma o motivo do contato" />
                    {errors.subject && (
                      <span className="mt-2 block text-xs text-red-600">{errors.subject.message}</span>
                    )}
                  </label>

                  <label className={labelClass}>
                    <span className="flex items-center justify-between gap-3">
                      Descrição
                      <span className="text-xs font-normal text-slate-400">{message?.length ?? 0}/5000</span>
                    </span>
                    <textarea
                      {...register("message")}
                      rows={7}
                      maxLength={5000}
                      className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-6 text-slate-800 placeholder:text-slate-400 focus:border-[#123c69] focus:ring-3 focus:ring-blue-100"
                      placeholder="Descreva sua manifestação com o máximo de detalhes possível."
                    />
                    {errors.message && (
                      <span className="mt-2 block text-xs text-red-600">{errors.message.message}</span>
                    )}
                  </label>

                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
                    <input
                      {...register("consent")}
                      type="checkbox"
                      className="mt-0.5 size-4 rounded border-slate-300 accent-[#123c69]"
                    />
                    <span className="text-xs leading-5 text-slate-600">
                      Autorizo o tratamento dos dados informados exclusivamente para atendimento desta manifestação, nos
                      termos da LGPD.
                    </span>
                  </label>
                  {errors.consent && <p className="-mt-4 text-xs text-red-600">{errors.consent.message}</p>}

                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-extrabold text-white hover:bg-[#082544] disabled:opacity-60"
                  >
                    <Send size={18} /> {isPending ? "Enviando..." : "Enviar manifestação"}
                  </button>
                </form>
              </>
            )}
          </div>

          <aside className="space-y-5">
            {[
              {
                icon: ShieldCheck,
                title: "Tratamento responsável",
                text: "As informações são acessadas somente pela equipe autorizada.",
              },
              {
                icon: Clock3,
                title: "Prazo de resposta",
                text: "Manifestações identificadas recebem retorno conforme a complexidade do atendimento.",
              },
              {
                icon: LockKeyhole,
                title: "Privacidade",
                text: "Você pode optar pelo envio anônimo sem armazenar dados pessoais.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-[#123c69]">
                  <Icon size={19} />
                </span>
                <h3 className="mt-4 text-sm font-extrabold text-[#082544]">{title}</h3>
                <p className="mt-2 text-xs leading-5 text-slate-500">{text}</p>
              </div>
            ))}
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
