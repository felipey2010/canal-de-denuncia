"use client";

import { useChangePasswordForm } from "@/hooks/use-change-password-form";
import { useAuth } from "@/contexts/auth-context";
import type { ChangePasswordFormValues } from "@/schemas/auth";
import { Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";

const PASSWORD_FIELDS: Array<[keyof ChangePasswordFormValues, string]> = [
  ["currentPassword", "Senha atual"],
  ["newPassword", "Nova senha"],
  ["confirmation", "Confirme a nova senha"],
];

export function ChangePasswordForm() {
  const { user } = useAuth();
  const mandatory = Boolean(user?.mustChangePassword);
  const { form, visibleFields, toggleFieldVisibility, isPending, submit } = useChangePasswordForm();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 px-5 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-9">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-blue-50 text-[#123c69]">
          <ShieldCheck />
        </span>
        <h1 className="mt-5 text-center text-2xl font-extrabold text-[#082544]">
          {mandatory ? "Crie uma nova senha" : "Alterar senha"}
        </h1>
        <p className="mt-2 text-center text-sm leading-6 text-slate-500">
          {mandatory
            ? "Por segurança, a senha temporária precisa ser substituída antes de acessar o painel."
            : "Informe sua senha atual e escolha uma nova credencial."}
        </p>
        <form onSubmit={handleSubmit(submit)} className="mt-7 space-y-4" noValidate>
          {PASSWORD_FIELDS.map(([field, label]) => (
            <label key={field} className="block text-sm font-bold text-[#082544]">
              {label}
              <div className="relative mt-2">
                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  {...register(field)}
                  type={visibleFields[field] ? "text" : "password"}
                  autoComplete={field === "currentPassword" ? "current-password" : "new-password"}
                  className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-12 text-sm focus:border-[#123c69] focus:ring-3 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => toggleFieldVisibility(field)}
                  aria-label={
                    visibleFields[field] ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`
                  }
                  title={visibleFields[field] ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  {visibleFields[field] ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors[field]?.message && (
                <span className="mt-1 block text-xs text-red-600">{errors[field]?.message}</span>
              )}
            </label>
          ))}
          <p className="rounded-xl bg-blue-50 p-4 text-xs leading-5 text-[#123c69]">
            Use pelo menos 12 caracteres, com letras maiúsculas e minúsculas, número e símbolo.
          </p>
          <button
            disabled={isPending}
            className="h-13 w-full rounded-xl bg-[#123c69] text-sm font-extrabold text-white hover:bg-[#082544] disabled:opacity-60"
          >
            {isPending ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      </div>
    </main>
  );
}
