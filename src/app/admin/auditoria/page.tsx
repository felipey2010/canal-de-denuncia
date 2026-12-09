"use client";

import { AuditManagement } from "@/components/dashboard/audit-management";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";

export default function AdminAuditPage() {
  const { user, canViewAudit } = useAdminDashboard();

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
