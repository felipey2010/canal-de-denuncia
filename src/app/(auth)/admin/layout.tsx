import { AdminShell } from "@/components/dashboard/admin-shell";
import { AdminDashboardProvider } from "@/contexts/admin-dashboard-context";

export default function AdminDashboardLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminDashboardProvider>
      <AdminShell>{children}</AdminShell>
    </AdminDashboardProvider>
  );
}
