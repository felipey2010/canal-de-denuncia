"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { PublicShell } from "@/components/public-shell";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ClipboardCopy,
  Download,
  EyeOff,
  FileUp,
  Info,
  LockKeyhole,
  MessageSquareText,
  Printer,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const complaintSchema = z.object({
  category: z.string().min(1, "Selecione o tipo de ocorrência."),
  relation: z.string().min(1, "Selecione sua relação com a empresa."),
  date: z.string(),
  location: z.string().max(255, "Informe no máximo 255 caracteres."),
  people: z.string().max(1000, "Informe no máximo 1.000 caracteres."),
  description: z.string().trim().min(30, "Descreva a ocorrência com pelo menos 30 caracteres."),
  witnesses: z.string().max(1000, "Informe no máximo 1.000 caracteres."),
  contact: z.string().max(255, "Informe no máximo 255 caracteres."),
  acceptedTerms: z.boolean().refine((value) => value, "Confirme a declaração para continuar."),
});

type FormData = z.infer<typeof complaintSchema>;
type ComplaintResponse = {
  message: string;
  data: { protocol: string; password: string; createdAt: string };
};

async function createComplaint(values: FormData): Promise<ComplaintResponse> {
  const response = await fetch("/api/denuncias", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const body = (await response.json()) as ComplaintResponse;

  if (!response.ok) {
    throw new Error(body.message || "Não foi possível registrar a denúncia.");
  }

  return body;
}

async function downloadReceipt(credentials: { protocol: string; password: string }) {
  const response = await fetch("/api/denuncias/comprovante", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const body = (await response.json()) as { message?: string };
    throw new Error(body.message || "Não foi possível gerar o comprovante.");
  }

  return response.blob();
}

const initialData: FormData = {
  category: "",
  relation: "",
  date: "",
  location: "",
  people: "",
  description: "",
  witnesses: "",
  contact: "",
  acceptedTerms: false,
};

export function ComplaintForm() {
  const [step, setStep] = useState(1);
  const [copied, setCopied] = useState(false);
  const [credentials, setCredentials] = useState({ protocol: "", password: "" });
  const [submittedAt, setSubmittedAt] = useState("");
  const { protocol, password } = credentials;
  const {
    register,
    handleSubmit,
    getValues,
    control,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(complaintSchema), defaultValues: initialData });
  const data = useWatch({ control, defaultValue: initialData });
  const complaintMutation = useMutation({
    mutationFn: createComplaint,
    onSuccess: (response) => {
      setCredentials({ protocol: response.data.protocol, password: response.data.password });
      setSubmittedAt(format(new Date(response.data.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }));
      setStep(3);
      toast.success(response.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (error) => toast.error(error.message),
  });
  const receiptMutation = useMutation({
    mutationFn: downloadReceipt,
    onSuccess: (file) => {
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `comprovante-${protocol}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Comprovante baixado com sucesso.");
    },
    onError: (error) => toast.error(error.message),
  });

  function review() {
    setStep(2);
    toast.success("Dados validados. Revise a denúncia antes de enviar.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finish() {
    complaintMutation.mutate(getValues());
  }
  
  async function copyProtocol() {
    await navigator.clipboard.writeText(`${protocol} | Senha: ${password}`);
    setCopied(true);
    toast.success("Protocolo e senha copiados.");
    setTimeout(() => setCopied(false), 1800);
  }

  const inputClass =
    "mt-2 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-800 transition placeholder:text-slate-400 focus:border-[#123c69] focus:ring-3 focus:ring-blue-100";
  const labelClass = "text-sm font-bold text-[#082544]";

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
        <div className="mx-auto mt-8 flex max-w-xl items-center">
          {["Relato", "Revisão", "Comprovante"].map((label, index) => {
            const number = index + 1;
            const active = step >= number;
            return (
              <div key={label} className={`flex items-center ${index < 2 ? "flex-1" : ""}`}>
                <div className="flex flex-col items-center gap-2">
                  <span
                    className={`grid size-9 place-items-center rounded-full text-sm font-extrabold ${active ? "bg-[#123c69] text-white" : "bg-slate-200 text-slate-500"}`}
                  >
                    {step > number ? <Check size={16} /> : number}
                  </span>
                  <span className={`text-xs font-bold ${active ? "text-[#123c69]" : "text-slate-400"}`}>{label}</span>
                </div>
                {index < 2 && (
                  <span className={`mb-5 h-0.5 flex-1 ${step > number ? "bg-[#123c69]" : "bg-slate-200"}`} />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-5 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl">
          {step === 1 && (
            <form onSubmit={handleSubmit(review)} noValidate className="space-y-6">
              <div className="flex gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm leading-6 text-emerald-900">
                <EyeOff className="mt-0.5 shrink-0" size={20} />
                <p>
                  <strong>Seu anonimato está protegido.</strong> Não coletamos seu nome, e-mail ou dados de
                  identificação. O contato ao final é totalmente opcional.
                </p>
              </div>
              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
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
                  <label className={labelClass}>
                    Tipo de ocorrência *
                    <select {...register("category")} aria-invalid={Boolean(errors.category)} className={inputClass}>
                      <option value="">Selecione uma opção</option>
                      <option>Assédio moral</option>
                      <option>Assédio sexual</option>
                      <option>Fraude ou corrupção</option>
                      <option>Discriminação</option>
                      <option>Conflito de interesses</option>
                      <option>Violação de política interna</option>
                      <option>Outro</option>
                    </select>
                    {errors.category && (
                      <span className="mt-1 block text-xs text-red-600">{errors.category.message}</span>
                    )}
                  </label>
                  <label className={labelClass}>
                    Sua relação com a empresa *
                    <select {...register("relation")} aria-invalid={Boolean(errors.relation)} className={inputClass}>
                      <option value="">Selecione uma opção</option>
                      <option>Colaborador(a)</option>
                      <option>Ex-colaborador(a)</option>
                      <option>Fornecedor(a)</option>
                      <option>Cliente</option>
                      <option>Terceiro(a)</option>
                      <option>Prefiro não informar</option>
                    </select>
                    {errors.relation && (
                      <span className="mt-1 block text-xs text-red-600">{errors.relation.message}</span>
                    )}
                  </label>
                  <label className={labelClass}>
                    Data aproximada
                    <input type="date" {...register("date")} className={inputClass} />
                  </label>
                  <label className={labelClass}>
                    Local da ocorrência
                    <input
                      {...register("location")}
                      placeholder="Ex.: escritório, filial, online"
                      className={inputClass}
                    />
                  </label>
                  <label className={`${labelClass} sm:col-span-2`}>
                    Pessoas envolvidas
                    <input
                      {...register("people")}
                      placeholder="Nomes, funções ou qualquer informação que ajude na identificação"
                      className={inputClass}
                    />
                  </label>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                  <span className="grid size-9 place-items-center rounded-xl bg-blue-50 text-[#123c69]">
                    <MessageSquareText size={18} />
                  </span>
                  <div>
                    <h2 className="font-extrabold text-[#082544]">Conte o que aconteceu</h2>
                    <p className="text-xs text-slate-500">Seja objetivo e inclua datas, locais e pessoas, se souber</p>
                  </div>
                </div>
                <label className={`${labelClass} mt-6 block`}>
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
                <label className={`${labelClass} mt-4 block`}>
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
                      PDF, imagens, áudios ou vídeos · até 20 MB
                    </small>
                  </span>
                  <input type="file" className="sr-only" multiple />
                </label>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <h2 className="font-extrabold text-[#082544]">Contato opcional</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Caso queira receber contato direto da equipe, informe um e-mail ou telefone. Isso encerra o anonimato
                  total.
                </p>
                <label className={`${labelClass} mt-5 block`}>
                  E-mail ou telefone
                  <input
                    {...register("contact")}
                    placeholder="Deixe em branco para permanecer anônimo"
                    className={inputClass}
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
                className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-extrabold text-white shadow-sm hover:bg-[#082544]"
              >
                Revisar denúncia <CheckCircle2 size={19} />
              </button>
            </form>
          )}

          {step === 2 && (
            <div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                  <ShieldCheck className="text-[#187b65]" />
                  <div>
                    <h2 className="font-extrabold text-[#082544]">Revise antes de enviar</h2>
                    <p className="text-sm text-slate-500">Após o envio, o conteúdo não poderá ser alterado.</p>
                  </div>
                </div>
                <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                  {[
                    ["Tipo de ocorrência", data.category],
                    ["Relação com a empresa", data.relation],
                    ["Data aproximada", data.date || "Não informada"],
                    ["Local", data.location || "Não informado"],
                    ["Pessoas envolvidas", data.people || "Não informadas"],
                    ["Testemunhas", data.witnesses || "Não informadas"],
                  ].map(([term, value]) => (
                    <div key={term} className="rounded-xl bg-slate-50 p-4">
                      <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">{term}</dt>
                      <dd className="mt-2 text-sm font-semibold text-slate-700">{value}</dd>
                    </div>
                  ))}
                  <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">Descrição</dt>
                    <dd className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{data.description}</dd>
                  </div>
                </dl>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  onClick={() => setStep(1)}
                  className="flex h-13 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  <ChevronLeft size={18} /> Voltar e editar
                </button>
                <button
                  onClick={finish}
                  disabled={complaintMutation.isPending}
                  className="flex h-13 flex-[1.4] items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-extrabold text-white hover:bg-[#082544] disabled:opacity-60"
                >
                  <Send size={18} /> {complaintMutation.isPending ? "Enviando..." : "Enviar denúncia"}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div id="receipt-page" className="text-center">
              <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="mt-5 text-3xl font-extrabold text-[#082544]">Denúncia registrada</h2>
              <p className="mt-2 text-slate-600">Guarde o protocolo e a senha. Eles não poderão ser recuperados.</p>
              <article
                id="receipt"
                className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 text-left shadow-sm sm:p-9"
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
                  <p className="mt-2 font-mono text-2xl font-black tracking-wider sm:text-3xl">{protocol}</p>
                  <div className="mx-auto mt-5 h-px max-w-xs bg-white/15" />
                  <p className="mt-5 text-xs font-bold tracking-[0.15em] text-blue-200">SENHA DE ACESSO</p>
                  <p className="mt-2 font-mono text-xl font-black tracking-[0.2em]">{password}</p>
                </div>
                <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <span className="text-xs font-bold text-slate-400">TIPO</span>
                    <p className="mt-1 font-bold text-slate-700">{data.category}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <span className="text-xs font-bold text-slate-400">DATA DO REGISTRO</span>
                    <p className="mt-1 font-bold text-slate-700">{submittedAt}</p>
                  </div>
                </div>
                <div className="mt-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                  <AlertTriangle className="mt-0.5 shrink-0" size={19} />
                  <p>
                    <strong>Guarde este comprovante em local seguro.</strong> Sem o protocolo e a senha, não será
                    possível consultar o andamento.
                  </p>
                </div>
              </article>
              <div className="no-print mt-5 grid gap-3 sm:grid-cols-3">
                <button
                  onClick={copyProtocol}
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
                  onClick={() => receiptMutation.mutate(credentials)}
                  disabled={receiptMutation.isPending}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-bold text-white hover:bg-[#082544] disabled:cursor-wait disabled:opacity-60"
                >
                  <Download size={17} /> {receiptMutation.isPending ? "Gerando PDF..." : "Salvar em PDF"}
                </button>
              </div>
              <p className="no-print mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
                <LockKeyhole size={13} /> O relato será analisado apenas pela equipe autorizada.
              </p>
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
