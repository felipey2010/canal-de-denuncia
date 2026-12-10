"use client";

import { API_ROUTES, ROUTES } from "@/constants/routes";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import { apiRequest } from "@/lib/api-client";
import { loginSchema, type LoginFormValues } from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { AdminUser } from "@/types/admin";

type LoginResponse = {
  message: string;
  data: AdminUser;
};

export function useLoginForm() {
  const router = useRouter();
  const { setUser } = useAdminDashboard();
  const [passwordVisible, setPasswordVisible] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: LoginFormValues) =>
      apiRequest<LoginResponse>(
        API_ROUTES.auth.login,
        { method: "POST", body: JSON.stringify(values) },
        "Não foi possível entrar.",
      ),
    onSuccess: (result) => {
      setUser(result.data);
      toast.success(result.message);
      router.replace(result.data.mustChangePassword ? ROUTES.adminChangePassword : ROUTES.admin);
    },
    onError: (error) => toast.error(error.message),
  });

  return {
    form,
    passwordVisible,
    togglePasswordVisibility: () => setPasswordVisible((prev) => !prev),
    isPending: mutation.isPending,
    submit: (values: LoginFormValues) => mutation.mutate(values),
  };
}
