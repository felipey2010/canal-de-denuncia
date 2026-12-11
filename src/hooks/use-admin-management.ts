"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { AdminAccount } from "@/types/admin";
import type { PaginationMeta } from "@/types/pagination";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDeferredValue, useState } from "react";
import { toast } from "sonner";

const INITIAL_FORM = { name: "", email: "", role: "analyst" };

export function useAdminManagement() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editing, setEditing] = useState<AdminAccount | null>(null);
  const [editForm, setEditForm] = useState({ role: "analyst", status: "active" });
  const [resetTarget, setResetTarget] = useState<AdminAccount | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search.trim());

  const adminsQuery = useQuery({
    queryKey: [...QUERY_KEYS.admins, page, deferredSearch],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), pageSize: "20" });
      if (deferredSearch) params.set("q", deferredSearch);
      return apiRequest<{ data: AdminAccount[]; pagination: PaginationMeta }>(`${API_ROUTES.admin.admins}?${params}`);
    },
    placeholderData: (previousData) => previousData,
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
    onError: (error) => toast.error(error.message),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ message: string }>(API_ROUTES.admin.resetAdminPassword(id), { method: "POST" }),
    onSuccess: (result) => {
      toast.success(result.message);
      setResetTarget(null);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admins });
    },
    onError: (error) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message: string; data: AdminAccount }>(API_ROUTES.admin.adminDetail(editing!.id), {
        method: "PATCH",
        body: JSON.stringify(editForm),
      }),
    onSuccess: (result) => {
      toast.success(result.message);
      setEditing(null);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admins });
    },
    onError: (error) => toast.error(error.message),
  });

  const admins = adminsQuery.data?.data ?? [];

  return {
    modalOpen,
    setModalOpen,
    form,
    setForm,
    admins,
    isLoading: adminsQuery.isLoading,
    isError: adminsQuery.isError,
    error: adminsQuery.error,
    createAdmin: () => createMutation.mutate(),
    isCreating: createMutation.isPending,
    resetTarget,
    setResetTarget,
    resetPassword: () => resetTarget && resetPasswordMutation.mutate(resetTarget.id),
    isResetting: resetPasswordMutation.isPending,
    editing,
    openEdit: (admin: AdminAccount) => {
      setEditing(admin);
      setEditForm({ role: admin.role, status: admin.status });
    },
    closeEdit: () => setEditing(null),
    editForm,
    setEditForm,
    updateAdmin: () => updateMutation.mutate(),
    isUpdating: updateMutation.isPending,
    search,
    setSearch: (value: string) => {
      setSearch(value);
      setPage(1);
    },
    pagination: adminsQuery.data?.pagination,
    setPage,
    isFetching: adminsQuery.isFetching,
  };
}
