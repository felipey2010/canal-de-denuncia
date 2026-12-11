"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { OuvidoriaListResponse, OuvidoriaManifestation, UpdateOuvidoriaPayload } from "@/types/ouvidoria";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useOuvidoriaManagement(filters: { page: number; search: string; status: string; type: string }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [...QUERY_KEYS.ouvidoria, filters],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(filters.page),
        pageSize: "20",
        status: filters.status,
        type: filters.type,
      });
      if (filters.search) params.set("q", filters.search);
      return apiRequest<OuvidoriaListResponse>(
        `${API_ROUTES.admin.ouvidoria}?${params}`,
        undefined,
        "Não foi possível consultar as manifestações.",
      );
    },
    placeholderData: (previousData) => previousData,
  });
  const update = useMutation({
    mutationFn: ({ id, ...data }: UpdateOuvidoriaPayload) =>
      apiRequest<{ message: string; data: Partial<OuvidoriaManifestation> }>(
        API_ROUTES.admin.ouvidoriaDetail(id),
        { method: "PATCH", body: JSON.stringify(data) },
        "Não foi possível atualizar a manifestação.",
      ),
    onSuccess: (response) => {
      toast.success(response.message);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ouvidoria });
    },
    onError: (error) => toast.error(error.message),
  });

  return {
    manifestations: query.data?.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    updateManifestation: update.mutateAsync,
    isUpdating: update.isPending,
    assignableAdmins: query.data?.assignableAdmins ?? [],
    pagination: query.data?.pagination,
    totals: query.data?.totals,
    isFetching: query.isFetching,
  };
}
