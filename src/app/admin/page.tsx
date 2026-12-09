import type { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminDashboard } from "../../components/dashboard/admin-dashboard";

export const metadata: Metadata = { title: "Painel administrativo" };
export const instant = false;

export default async function AdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  if (admin.mustChangePassword) redirect("/admin/alterar-senha");
  return <AdminDashboard user={{ id: admin.id, name: admin.name, email: admin.email, role: admin.role }} />;
}
