"use client";

import { ROUTES } from "@/constants/routes";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, activeSection, menuOpen, setMenuOpen, navItems, data, logout } = useAdminDashboard();

  const isAuthPage = pathname === ROUTES.adminLogin || pathname === ROUTES.adminChangePassword;
  if (isAuthPage) {
    return <>{children}</>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f3f6fa] lg:grid lg:grid-cols-[250px_1fr]">
      <div className="hidden h-screen lg:sticky lg:top-0 lg:block">
        <DashboardSidebar
          active={activeSection}
          items={navItems}
          pendingComplaints={data?.stats.awaitingTriage ?? 0}
          onLogout={logout}
        />
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/50"
          />
          <div className="relative h-full w-70">
            <DashboardSidebar
              active={activeSection}
              items={navItems}
              pendingComplaints={data?.stats.awaitingTriage ?? 0}
              onNavigate={() => setMenuOpen(false)}
              onLogout={logout}
            />
            <button
              aria-label="Fechar menu"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-4 grid size-10 place-items-center text-white"
            >
              <X />
            </button>
          </div>
        </div>
      )}

      <main className="min-w-0">
        <DashboardHeader title={activeSection} user={user} onOpenMenu={() => setMenuOpen(true)} />
        <div className="p-5 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
