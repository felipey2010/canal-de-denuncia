"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { OuvidoriaAssignableAdmin, OuvidoriaManifestation } from "@/types/admin";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

export function useOuvidoriaManagement() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<OuvidoriaManifestation | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [draft, setDraft] = useState({
    status: "received",
    assignedAdminId: "",
    response: "",
    internalNotes: "",
  });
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
    mutationFn: ({
      id,
      ...data
    }: {
      id: string;
      status?: string;
      assignedAdminId?: string | null;
      response?: string;
      internalNotes?: string;
    }) =>
      apiRequest<{ message: string; data: Partial<OuvidoriaManifestation> }>(
        API_ROUTES.admin.ouvidoriaDetail(id),
        { method: "PATCH", body: JSON.stringify(data) },
        "Não foi possível atualizar a manifestação.",
      ),
    onSuccess: (response) => {
      toast.success(response.message);
      setSelected((current) => (current ? { ...current, ...response.data } : null));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ouvidoria });
    },
    onError: (error) => toast.error(error.message),
  });

  const allManifestations = query.data?.data ?? [];
  const manifestations = allManifestations.filter(
    (item) =>
      `${item.protocol} ${item.subject} ${item.name ?? ""}`.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === "all" || item.status === statusFilter) &&
      (typeFilter === "all" || item.type === typeFilter),
  );

  return {
    manifestations,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    selected,
    openSelected: (item: OuvidoriaManifestation) => {
      setSelected(item);
      setDraft({
        status: item.status,
        assignedAdminId: item.assignedAdminId ?? "",
        response: item.response ?? "",
        internalNotes: item.internalNotes ?? "",
      });
    },
    closeSelected: () => setSelected(null),
    search,
    setSearch,
    updateStatus: (id: string, status: string) => update.mutate({ id, status }),
    saveSelected: () =>
      selected &&
      update.mutate({
        id: selected.id,
        status: draft.status,
        assignedAdminId: draft.assignedAdminId || null,
        response: draft.response,
        internalNotes: draft.internalNotes,
      }),
    isUpdating: update.isPending,
    assignableAdmins: query.data?.assignableAdmins ?? [],
    draft,
    setDraft,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    totals: {
      total: allManifestations.length,
      received: allManifestations.filter((item) => item.status === "received").length,
      inAnalysis: allManifestations.filter((item) => item.status === "in_analysis").length,
      answered: allManifestations.filter((item) => item.status === "answered").length,
    },
  };
}
