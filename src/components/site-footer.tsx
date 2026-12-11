import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="bg-[#061d36] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-3 text-white">
            <span className="grid size-10 place-items-center rounded-xl bg-black text-white shadow-xs border border-[#123c69]">
              <Image src="/assets/logo.png" alt="Logo" width={40} height={40} className="object-contain" />
            </span>
            <div>
              <strong className="block text-sm tracking-wide">VOZ SEGURA</strong>
              <span className="text-[11px] tracking-widest text-slate-400">DENÚNCIAS E OUVIDORIA</span>
            </div>
          </div>
          <p className="mt-5 max-w-md text-sm leading-6 text-slate-400">
            Canais independentes e confidenciais para comunicar irregularidades, compartilhar experiências e ser ouvido
            com respeito e segurança.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">Acesso rápido</h2>
          <div className="mt-4 grid gap-3 text-sm">
            <Link href="/denunciar" className="hover:text-white">
              Registrar denúncia
            </Link>
            <Link href="/acompanhar" className="hover:text-white">
              Acompanhar denúncia
            </Link>
            <Link href="/ouvidoria" className="hover:text-white">
              Falar com a Ouvidoria
            </Link>
            <Link href="/#duvidas" className="hover:text-white">
              Perguntas frequentes
            </Link>
            <Link href="/admin" className="hover:text-white">
              Área administrativa
            </Link>
          </div>
        </div>
        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <LockKeyhole size={16} /> Privacidade e sigilo
          </h2>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            Você pode escolher se deseja se identificar. Em denúncias, guarde o protocolo e a senha para acompanhar o
            caso.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-slate-500">
        © 2026 Voz Segura. Ambiente de demonstração.
      </div>
    </footer>
  );
}
