"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Início" },
  { href: "/acompanhar", label: "Acompanhar denúncia" },
  { href: "/ouvidoria", label: "Ouvidoria" },
  { href: "/#duvidas", label: "Dúvidas" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-19 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Voz Segura - página inicial">
          <span className="grid size-10 place-items-center rounded-xl bg-black text-white shadow-xs border border-[#123c69]">
            <Image src="/assets/logo.png" alt="Logo" width={40} height={40} className="object-contain" />
          </span>
          <span className="leading-none">
            <strong className="block text-[15px] font-extrabold tracking-tight text-[#082544]">VOZ SEGURA</strong>
            <span className="mt-1 block text-[10px] font-bold tracking-[0.13em] text-slate-500">
              DENÚNCIAS E OUVIDORIA
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${pathname === link.href ? "bg-blue-50 text-[#123c69]" : "text-slate-600 hover:bg-slate-50 hover:text-[#123c69]"}`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/admin"
            className="ml-2 rounded-lg px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
          >
            Área administrativa
          </Link>
          <Link
            href="/denunciar"
            className="ml-2 rounded-full bg-[#123c69] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#082544]"
          >
            Fazer uma denúncia
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="grid size-11 place-items-center rounded-xl border border-slate-200 text-[#123c69] md:hidden"
          aria-expanded={open}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-100 bg-white px-5 py-4 shadow-lg md:hidden" aria-label="Navegação móvel">
          <div className="mx-auto grid max-w-7xl gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 font-semibold text-slate-600 hover:bg-slate-50"
            >
              Área administrativa
            </Link>
            <Link
              href="/denunciar"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-xl bg-[#123c69] px-4 py-3 text-center font-bold text-white"
            >
              Fazer uma denúncia
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
