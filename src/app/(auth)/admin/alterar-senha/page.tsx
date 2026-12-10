import type { Metadata } from "next";
import { ChangePasswordForm } from "../../../../components/dashboard/login/change-password-form";

export const metadata: Metadata = { title: "Alterar senha" };
export default function ChangePasswordPage() {
  return <ChangePasswordForm />;
}
