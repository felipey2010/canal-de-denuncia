import type { Metadata } from "next";
import { LoginForm } from "../../../components/dashboard/login/login-form";

export const metadata: Metadata = { title: "Acesso administrativo" };
export default function LoginPage() {
  return <LoginForm />;
}
