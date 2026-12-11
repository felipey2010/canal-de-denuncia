"use client";

import { useAuth } from "@/contexts/auth-context";
import { loginSchema, type LoginFormValues } from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export function useLoginForm() {
  const { login, isAuthenticating } = useAuth();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function submit(values: LoginFormValues) {
    try {
      const result = await login(values);
      toast.success(result.message);
      router.push("/admin");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível entrar.");
    }
  }

  return {
    form,
    passwordVisible,
    togglePasswordVisibility: () => setPasswordVisible((prev) => !prev),
    isPending: isAuthenticating,
    submit,
  };
}
