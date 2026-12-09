"use client";

import { ROUTES } from "@/constants/routes";
import type { DashboardSection, NavItem } from "@/types/admin";
import { LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";

type DashboardSidebarProps = {
  active: DashboardSection;
  items: NavItem[];
  pendingComplaints: number;
  onNavigate?: () => void;
  onLogout: () => void;
};

export function DashboardSidebar({
  active,
  items,
  pendingComplaints,
  onNavigate,
  onLogout,
}: DashboardSidebarProps) {
  return (
    <aside className="flex h-full flex-col bg-[#071e36] text-slate-300">
      <Link href={ROUTES.home} className="flex h-19 items-center gap-3 border-b border-white/10 px-6">
        <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-white">
          <ShieldCheck size={21} />
        </span>
        <span>
          <strong className="block text-sm text-white">VOZ SEGURA</strong>
          <small className="text-[10px] font-bold tracking-[.15em] text-slate-500">ADMIN</small>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-[10px] font-extrabold tracking-[.16em] text-slate-500">GESTÃO</p>
        {items.map(({ id, href, icon: Icon }) => (
          <Link
            key={id}
            href={href}
            onClick={onNavigate}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
              active === id ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon size={18} />
            {id}
            {id === "Denúncias" && pendingComplaints > 0 && (
              <span className="ml-auto rounded-full bg-blue-500 px-2 py-0.5 text-[10px] text-white">
                {pendingComplaints}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={onLogout}
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold hover:bg-white/5"
        >
          <LogOut size={18} /> Sair
        </button>
      </div>
    </aside>
  );
}
