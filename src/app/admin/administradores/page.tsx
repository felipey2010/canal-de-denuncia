"use client";

import { AdminManagement } from "@/components/dashboard/admin-management";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";

export default function AdminUsersPage() {
  const { user, canManageAdmins } = useAdminDashboard();

  if (!user) return null;

  if (!canManageAdmins) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        Você não possui permissão para acessar esta página.
      </div>
    );
  }

  return <AdminManagement currentUserId={user.id} currentUserRole={user.role} />;
}
