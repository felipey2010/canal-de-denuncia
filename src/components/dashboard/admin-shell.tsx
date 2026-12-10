"use client";

import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/contexts/auth-context";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { activeSection, menuOpen, setMenuOpen, navItems, data } = useAdminDashboard();

  const isAuthPage = pathname === ROUTES.adminLogin || pathname === ROUTES.adminChangePassword;
  if (isAuthPage) {
    return <>{children}</>;
  }

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    void logout().catch((error) =>
      toast.error(error instanceof Error ? error.message : "Não foi possível encerrar a sessão."),
    );
  };

  return (
    <div className="min-h-screen bg-[#f3f6fa] lg:grid lg:grid-cols-[250px_1fr]">
      <div className="hidden h-screen lg:sticky lg:top-0 lg:block">
        <DashboardSidebar
          active={activeSection}
          items={navItems}
          pendingComplaints={data?.stats.awaitingTriage ?? 0}
          onLogout={handleLogout}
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
              onLogout={handleLogout}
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
