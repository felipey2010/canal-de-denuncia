"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { ComplaintsResponse } from "@/types/admin";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDeferredValue, useState } from "react";

export function useComplaintsManagement() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search.trim());

  const query = useQuery({
    queryKey: [...QUERY_KEYS.complaints, page, deferredSearch],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), pageSize: "20" });
      if (deferredSearch) params.set("q", deferredSearch);
      return apiRequest<ComplaintsResponse>(`${API_ROUTES.admin.complaints}?${params}`);
    },
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    page,
    setPage,
    search,
    setSearch: (value: string) => {
      setSearch(value);
      setPage(1);
    },
  };
}
