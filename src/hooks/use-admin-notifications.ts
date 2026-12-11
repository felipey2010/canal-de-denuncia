"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import type { AdminNotificationsResponse } from "@/types/notification";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

async function fetchNotifications() {
  const response = await fetch(API_ROUTES.admin.notifications, { credentials: "include" });
  const payload = (await response.json()) as AdminNotificationsResponse & { message?: string };
  if (!response.ok) throw new Error(payload.message ?? "Não foi possível carregar as notificações.");
  return payload;
}

async function markNotificationRead(input: { id?: string; markAll?: boolean }) {
  const response = await fetch(API_ROUTES.admin.notifications, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = (await response.json()) as { message?: string };
  if (!response.ok) throw new Error(payload.message ?? "Não foi possível atualizar a notificação.");
  return payload;
}

export function useAdminNotifications() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: QUERY_KEYS.notifications,
    queryFn: fetchNotifications,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
  const mutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications }),
  });

  return {
    ...query,
    markRead: (id: string) => mutation.mutateAsync({ id }),
    markAllRead: () => mutation.mutateAsync({ markAll: true }),
    isUpdating: mutation.isPending,
  };
}
