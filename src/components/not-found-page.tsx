import { ArrowLeft, FileQuestion, Home, ShieldAlert } from "lucide-react";
import Link from "next/link";

type NotFoundPageProps = {
  unauthorized?: boolean;
};

export default function NotFoundPage({ unauthorized = false }: NotFoundPageProps) {
  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00e0b8]/8 blur-[100px]"
      />

      <section className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/8 bg-[#09111b]/85 px-6 py-10 text-center shadow-[0_30px_100px_-45px_rgba(0,0,0,.95)] backdrop-blur-xl sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-[#00e0b8]/70 to-transparent"
        />

        <div className="mx-auto grid size-16 place-items-center rounded-2xl border border-[#00e0b8]/20 bg-[#00e0b8]/8 text-[#00e0b8] shadow-[0_0_35px_rgba(0,224,184,.12)]">
          {unauthorized ? (
            <ShieldAlert className="size-7" aria-hidden="true" />
          ) : (
            <FileQuestion className="size-7" aria-hidden="true" />
          )}
        </div>

        <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#00e0b8]">Erro 404</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-[#e9f0f8] sm:text-4xl">
          Página não encontrada
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#8193a8] sm:text-base">
          {unauthorized
            ? "A página que você tentou acessar não existe ou não está disponível para o seu perfil."
            : "O endereço informado pode estar incorreto, ter sido removido ou não estar mais disponível."}
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#00e0b8] px-5 text-sm font-bold text-[#04110f] transition hover:bg-[#32ebca]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Voltar ao painel
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/3 px-5 text-sm font-semibold text-[#dce7f0] transition hover:border-white/20 hover:bg-white/6"
          >
            <Home className="size-4" aria-hidden="true" />
            Ir para o início
          </Link>
        </div>
      </section>
    </main>
  );
}
