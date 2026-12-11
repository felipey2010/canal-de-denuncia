"use client";

import { ADMIN_ROLE_LABELS } from "@/constants/admin";
import type { AdminUser, DashboardSection } from "@/types/admin";
import { Menu } from "lucide-react";
import { NotificationCenter } from "./notification-center";

type DashboardHeaderProps = {
  title: DashboardSection;
  user: AdminUser;
  onOpenMenu: () => void;
};

function getUserInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function DashboardHeader({ title, user, onOpenMenu }: DashboardHeaderProps) {
  return (
    <header className="flex h-19 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          aria-label="Abrir menu"
          onClick={onOpenMenu}
          className="grid size-10 place-items-center rounded-lg border border-slate-200 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="font-extrabold text-[#082544]">{title}</h1>
          <p className="hidden text-xs text-slate-500 sm:block">Acompanhe e gerencie o canal de integridade</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <NotificationCenter />
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-1.5 pr-3 text-left">
          <span className="grid size-8 place-items-center rounded-lg bg-[#123c69] text-xs font-extrabold text-white">
            {getUserInitials(user.name)}
          </span>
          <span className="hidden sm:block">
            <strong className="block text-xs text-[#082544]">{user.name}</strong>
            <small className="text-[10px] text-slate-500">{ADMIN_ROLE_LABELS[user.role] ?? user.role}</small>
          </span>
        </div>
      </div>
    </header>
  );
}
