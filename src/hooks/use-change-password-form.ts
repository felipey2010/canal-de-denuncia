"use client";

import { useAuth } from "@/contexts/auth-context";
import { changePasswordFormSchema, type ChangePasswordFormValues } from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export function useChangePasswordForm() {
  const { changePassword, isAuthenticating } = useAuth();
  const [visibleFields, setVisibleFields] = useState<Partial<Record<keyof ChangePasswordFormValues, boolean>>>({});

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmation: "" },
  });

  async function submit(values: ChangePasswordFormValues) {
    try {
      const result = await changePassword(values);
      toast.success(result.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível alterar a senha.");
    }
  }

  function toggleFieldVisibility(field: keyof ChangePasswordFormValues) {
    setVisibleFields((prev) => ({ ...prev, [field]: !prev[field] }));
  }

  return {
    form,
    visibleFields,
    toggleFieldVisibility,
    isPending: isAuthenticating,
    submit,
  };
}
