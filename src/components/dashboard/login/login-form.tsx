"use client";

import { ROUTES } from "@/constants/routes";
import { useLoginForm } from "@/hooks/use-login-form";
import { Eye, EyeOff, KeyRound, LockKeyhole, LogIn, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function LoginForm() {
  const { form, passwordVisible, togglePasswordVisibility, isPending, submit } = useLoginForm();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <main className="grid min-h-screen place-items-center bg-[#061d36] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-9">
        <Link href={ROUTES.home} className="mx-auto flex w-fit items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-[#123c69] text-white">
            <ShieldCheck />
          </span>
          <span>
            <strong className="block text-sm text-[#082544]">VOZ SEGURA</strong>
            <small className="text-[10px] font-bold tracking-widest text-slate-400">ÁREA ADMINISTRATIVA</small>
          </span>
        </Link>
        <h1 className="mt-8 text-center text-2xl font-extrabold text-[#082544]">Acesse sua conta</h1>
        <p className="mt-2 text-center text-sm text-slate-500">Use as credenciais recebidas por e-mail.</p>
        <form onSubmit={handleSubmit(submit)} className="mt-8 space-y-5" noValidate>
          <label className="block text-sm font-bold text-[#082544]">
            E-mail
            <input
              {...register("email")}
              type="email"
              autoComplete="username"
              className="mt-2 h-12 w-full rounded-xl border border-slate-300 px-4 text-sm focus:border-[#123c69] focus:ring-3 focus:ring-blue-100"
            />
            {errors.email && <span className="mt-1 block text-xs text-red-600">{errors.email.message}</span>}
          </label>
          <label className="block text-sm font-bold text-[#082544]">
            Senha
            <div className="relative mt-2">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                {...register("password")}
                type={passwordVisible ? "text" : "password"}
                autoComplete="current-password"
                className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-12 text-sm focus:border-[#123c69] focus:ring-3 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                aria-label={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
                title={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span className="mt-1 block text-xs text-red-600">{errors.password.message}</span>}
          </label>
          <button
            disabled={isPending}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#123c69] text-sm font-extrabold text-white hover:bg-[#082544] disabled:opacity-60"
          >
            <LogIn size={18} />
            {isPending ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
          <LockKeyhole size={13} /> Acesso restrito e auditado.
        </p>
      </div>
    </main>
  );
}
