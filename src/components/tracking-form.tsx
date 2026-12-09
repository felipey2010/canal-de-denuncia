"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { PublicShell } from "@/components/public-shell";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  MessageSquareText,
  Search,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const trackingSchema = z.object({
  protocol: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^VS-\d{4}-\d{6}$/, "Use o formato VS-2026-000123."),
  password: z.string().trim().min(6, "A senha deve ter pelo menos 6 caracteres."),
});

type TrackingValues = z.infer<typeof trackingSchema>;

type TrackingResponse = {
  message: string;
  data: {
    protocol: string;
    status: string;
    statusLabel: string;
    createdAt: string;
    updatedAt: string;
    history: Array<{
      id: string;
      status: string;
      statusLabel: string;
      note: string | null;
      createdAt: string;
    }>;
  };
};

async function trackComplaint(values: TrackingValues): Promise<TrackingResponse> {
  const response = await fetch("/api/acompanhar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const body = (await response.json()) as TrackingResponse;

  if (!response.ok) {
    throw new Error(body.message || "Não foi possível consultar a denúncia.");
  }

  return body;
}

export function TrackingForm() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const tracking = useMutation({
    mutationFn: trackComplaint,
    onSuccess: (response) => toast.success(response.message),
    onError: (error) => toast.error(error.message),
  });
  const result = tracking.data?.data;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TrackingValues>({
    resolver: zodResolver(trackingSchema),
    defaultValues: { protocol: "", password: "" },
  });

  function submit(values: TrackingValues) {
    tracking.mutate(values);
  }

  return (
    <PublicShell>
      <section className="bg-[#082544] px-5 py-14 text-center text-white">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-white/10">
          <Search size={23} />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Acompanhe sua denúncia</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
          Consulte o andamento com o protocolo e a senha recebidos no momento do registro.
        </p>
      </section>

      <section className="px-5 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <form
            onSubmit={handleSubmit(submit)}
            noValidate
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_50px_-35px_rgba(8,37,68,.5)] sm:p-9"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-bold text-[#082544]">
                Número do protocolo
                <span className="relative mt-2 block">
                  <ClipboardList className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    {...register("protocol")}
                    aria-invalid={Boolean(errors.protocol)}
                    placeholder="VS-2026-000123"
                    className="h-14 w-full rounded-xl border border-slate-300 bg-slate-50 pl-12 pr-4 font-mono text-sm uppercase transition focus:border-[#123c69] focus:bg-white focus:ring-3 focus:ring-blue-100"
                  />
                </span>
                {errors.protocol && <span className="mt-2 block text-xs text-red-600">{errors.protocol.message}</span>}
              </label>
              <label className="text-sm font-bold text-[#082544]">
                Senha de acesso
                <span className="relative mt-2 block">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    {...register("password")}
                    type={passwordVisible ? "text" : "password"}
                    aria-invalid={Boolean(errors.password)}
                    placeholder="Digite sua senha"
                    className="h-14 w-full rounded-xl border border-slate-300 bg-slate-50 pl-12 pr-12 text-sm transition focus:border-[#123c69] focus:bg-white focus:ring-3 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setPasswordVisible((visible) => !visible)}
                    aria-label={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
                    title={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                  >
                    {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
                {errors.password && <span className="mt-2 block text-xs text-red-600">{errors.password.message}</span>}
              </label>
            </div>
            <button
              type="submit"
              disabled={isSubmitting || tracking.isPending}
              className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-extrabold text-white shadow-sm hover:bg-[#082544] disabled:opacity-60"
            >
              <Search size={19} /> {tracking.isPending ? "Consultando..." : "Consultar andamento"}
            </button>
            <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
              <LockKeyhole size={13} /> A consulta não registra dados de identificação.
            </p>
          </form>

          {result && (
            <article className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-emerald-50/60 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
                <div>
                  <p className="text-xs font-bold tracking-wider text-slate-500">PROTOCOLO CONSULTADO</p>
                  <h2 className="mt-1 font-mono text-lg font-extrabold text-[#082544]">{result.protocol}</h2>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-xs font-extrabold text-amber-800">
                  <Clock3 size={14} /> {result.statusLabel}
                </span>
              </div>
              <div className="p-6 sm:p-8">
                <h3 className="font-extrabold text-[#082544]">Histórico do atendimento</h3>
                <div className="mt-6 space-y-0">
                  {[
                    ...result.history.map((item) => ({
                      id: item.id,
                      icon: CheckCircle2,
                      title: item.statusLabel,
                      text: item.note || "Status atualizado pela equipe responsável.",
                      date: format(new Date(item.createdAt), "dd/MM/yyyy '·' HH:mm", { locale: ptBR }),
                      done: true,
                    })),
                    {
                      id: "proxima-etapa",
                      icon: MessageSquareText,
                      title: "Próxima atualização",
                      text: "Acompanhe pelo protocolo para receber novas informações.",
                      date: "Aguardando",
                      done: false,
                    },
                  ].map(({ id, icon: Icon, title, text, date, done }, index, timeline) => (
                    <div key={id} className="relative flex gap-4 pb-7 last:pb-0">
                      {index < timeline.length - 1 && (
                        <span className="absolute left-4.75 top-10 h-[calc(100%-2rem)] w-px bg-slate-200" />
                      )}
                      <span
                        className={`relative z-10 grid size-10 shrink-0 place-items-center rounded-full ${done ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}
                      >
                        <Icon size={18} />
                      </span>
                      <div className="pt-1">
                        <h4 className="text-sm font-extrabold text-[#082544]">{title}</h4>
                        <p className="mt-1 text-sm text-slate-600">{text}</p>
                        <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-slate-400">
                          <CalendarDays size={12} /> {date}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          )}

          <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm leading-6 text-[#123c69]">
            <strong>Não encontrou os dados?</strong> Confira se o protocolo e a senha foram digitados exatamente como
            aparecem no comprovante. Por segurança, não é possível recuperar uma senha perdida.
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
