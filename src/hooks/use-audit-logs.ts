"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { AuditLog } from "@/types/admin";
import type { PaginationMeta } from "@/types/pagination";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function useAuditLogs() {
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: [...QUERY_KEYS.audit, page],
    queryFn: () =>
      apiRequest<{ data: AuditLog[]; pagination: PaginationMeta }>(
        `${API_ROUTES.admin.audit}?page=${page}&pageSize=25`,
        undefined,
        "Não foi possível consultar a auditoria.",
      ),
  });

  return {
    logs: query.data?.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    selectedLog,
    setSelectedLog,
    pagination: query.data?.pagination,
    setPage,
    isFetching: query.isFetching,
  };
}
