import type { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ChangePasswordForm } from "../../../components/dashboard/login/change-password-form";

export const metadata: Metadata = { title: "Alterar senha" };
export const instant = false;

export default async function ChangePasswordPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return <ChangePasswordForm mandatory={admin.mustChangePassword} />;
}
