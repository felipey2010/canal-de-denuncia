import { AdminDashboardProvider } from "@/components/dashboard/admin-dashboard-provider";
import { getCurrentAdmin } from "@/lib/auth";

export default async function AdminDashboardLayout({ children }: LayoutProps<"/admin">) {
  const admin = await getCurrentAdmin();
  const initialUser = admin
    ? {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        mustChangePassword: admin.mustChangePassword,
      }
    : null;

  return <AdminDashboardProvider initialUser={initialUser}>{children}</AdminDashboardProvider>;
}
