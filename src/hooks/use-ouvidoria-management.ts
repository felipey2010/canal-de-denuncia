"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import { OuvidoriaManifestation } from "@/types/admin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

export function useOuvidoriaManagement() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<OuvidoriaManifestation | null>(null);
  const [search, setSearch] = useState("");
  const query = useQuery({
    queryKey: QUERY_KEYS.ouvidoria,
    queryFn: () =>
      apiRequest<{ data: OuvidoriaManifestation[] }>(
        API_ROUTES.admin.ouvidoria,
        undefined,
        "Não foi possível consultar as manifestações.",
      ),
  });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest<{ message: string }>(
        API_ROUTES.admin.ouvidoriaDetail(id),
        { method: "PATCH", body: JSON.stringify({ status }) },
        "Não foi possível atualizar a manifestação.",
      ),
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ouvidoria });
    },
    onError: (error) => toast.error(error.message),
  });

  const manifestations = (query.data?.data ?? []).filter((item) =>
    `${item.protocol} ${item.subject} ${item.name ?? ""}`.toLowerCase().includes(search.toLowerCase()),
  );

  return {
    manifestations,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    selected,
    setSelected,
    search,
    setSearch,
    updateStatus: (id: string, status: string) => update.mutate({ id, status }),
    isUpdating: update.isPending,
  };
}
