"use client";

import { API_ROUTES, ROUTES } from "@/constants/routes";
import { useAdminDashboard } from "@/contexts/admin-dashboard-context";
import { apiRequest } from "@/lib/api-client";
import { changePasswordFormSchema, type ChangePasswordFormValues } from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export function useChangePasswordForm() {
  const router = useRouter();
  const { refreshUser } = useAdminDashboard();
  const [visibleFields, setVisibleFields] = useState<Partial<Record<keyof ChangePasswordFormValues, boolean>>>({});

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmation: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: ChangePasswordFormValues) =>
      apiRequest<{ message: string }>(
        API_ROUTES.auth.changePassword,
        {
          method: "POST",
          body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
        },
        "Não foi possível alterar a senha.",
      ),
    onSuccess: async (result) => {
      await refreshUser();
      toast.success(result.message);
      router.replace(ROUTES.admin);
      router.refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  function toggleFieldVisibility(field: keyof ChangePasswordFormValues) {
    setVisibleFields((prev) => ({ ...prev, [field]: !prev[field] }));
  }

  return {
    form,
    visibleFields,
    toggleFieldVisibility,
    isPending: mutation.isPending,
    submit: (values: ChangePasswordFormValues) => mutation.mutate(values),
  };
}
