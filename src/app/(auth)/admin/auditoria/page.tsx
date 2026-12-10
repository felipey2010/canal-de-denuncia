"use client";

import { AuditManagement } from "@/components/dashboard/audit-management";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import { useAuth } from "@/contexts/auth-context";

export default function AdminAuditPage() {
  const { user } = useAuth();
  const { canViewAudit } = useAdminDashboard();

  if (!user) return null;

  if (!canViewAudit) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        Você não possui permissão para acessar esta página.
      </div>
    );
  }

  return <AuditManagement />;
}
