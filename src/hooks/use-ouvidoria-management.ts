"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { OuvidoriaAssignableAdmin, OuvidoriaManifestation, UpdateOuvidoriaPayload } from "@/types/ouvidoria";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useOuvidoriaManagement() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: QUERY_KEYS.ouvidoria,
    queryFn: () =>
      apiRequest<{ data: OuvidoriaManifestation[]; assignableAdmins: OuvidoriaAssignableAdmin[] }>(
        API_ROUTES.admin.ouvidoria,
        undefined,
        "Não foi possível consultar as manifestações.",
      ),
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
  };
}
