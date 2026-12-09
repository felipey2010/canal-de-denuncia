"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { AdminAccount } from "@/types/admin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const INITIAL_FORM = { name: "", email: "", role: "analyst" };

export function useAdminManagement() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const adminsQuery = useQuery({
    queryKey: QUERY_KEYS.admins,
    queryFn: () => apiRequest<{ data: AdminAccount[] }>(API_ROUTES.admin.admins),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message: string }>(API_ROUTES.admin.admins, {
        method: "POST",
        body: JSON.stringify(form),
      }),
    onSuccess: (result) => {
      toast.success(result.message);
      setModalOpen(false);
      setForm(INITIAL_FORM);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admins });
    },
    onError: (error) => {
      if (error.message === "Autenticação necessária." || error.message.includes("Sessão")) {
        router.replace(ROUTES.adminLogin);
      } else if (error.message.includes("troca de senha")) {
        router.replace(ROUTES.adminChangePassword);
      } else {
        toast.error(error.message);
      }
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ message: string }>(API_ROUTES.admin.resetAdminPassword(id), { method: "POST" }),
    onSuccess: (result) => toast.success(result.message),
    onError: (error) => toast.error(error.message),
  });

  return {
    modalOpen,
    setModalOpen,
    form,
    setForm,
    admins: adminsQuery.data?.data ?? [],
    isLoading: adminsQuery.isLoading,
    isError: adminsQuery.isError,
    error: adminsQuery.error,
    createAdmin: () => createMutation.mutate(),
    isCreating: createMutation.isPending,
    resetPassword: (id: string) => resetPasswordMutation.mutate(id),
    isResetting: resetPasswordMutation.isPending,
  };
}
