"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { AuditLog } from "@/types/admin";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function useAuditLogs() {
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const query = useQuery({
    queryKey: QUERY_KEYS.audit,
    queryFn: () =>
      apiRequest<{ data: AuditLog[] }>(
        API_ROUTES.admin.audit,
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
  };
}
