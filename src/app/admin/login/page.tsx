import type { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LoginForm } from "../../../components/dashboard/login/login-form";

export const metadata: Metadata = { title: "Acesso administrativo" };
export const instant = false;

export default async function LoginPage() {
  const admin = await getCurrentAdmin();
  if (admin) redirect(admin.mustChangePassword ? "/admin/alterar-senha" : "/admin");
  return <LoginForm />;
}
