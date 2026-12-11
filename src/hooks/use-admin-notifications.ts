"use client";

import { QUERY_KEYS } from "@/constants/admin";
import { API_ROUTES } from "@/constants/routes";
import { apiRequest } from "@/lib/api-client";
import type { AdminNotificationsResponse } from "@/types/notification";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

async function fetchNotifications(page: number) {
  const params = new URLSearchParams({ page: String(page), pageSize: "15" });
  return apiRequest<AdminNotificationsResponse>(`${API_ROUTES.admin.notifications}?${params}`);
}

async function markNotificationRead(input: { id?: string; markAll?: boolean }) {
  return apiRequest<{ message?: string }>(API_ROUTES.admin.notifications, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function useAdminNotifications(page: number) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [...QUERY_KEYS.notifications, page],
    queryFn: () => fetchNotifications(page),
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
  const mutation = useMutation({
    mutationFn: markNotificationRead,
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.notifications });
      const snapshots = queryClient.getQueriesData<AdminNotificationsResponse>({ queryKey: QUERY_KEYS.notifications });
      const targetWasUnread = input.id
        ? snapshots.some(([, value]) => value?.data.some((item) => item.id === input.id && item.readAt === null))
        : false;
      const readAt = new Date().toISOString();

      queryClient.setQueriesData<AdminNotificationsResponse>({ queryKey: QUERY_KEYS.notifications }, (current) => {
        if (!current) return current;
        if (input.markAll) {
          return {
            ...current,
            unreadCount: 0,
            data: current.data.map((item) => ({ ...item, readAt: item.readAt ?? readAt })),
          };
        }
        return {
          ...current,
          unreadCount: targetWasUnread ? Math.max(0, current.unreadCount - 1) : current.unreadCount,
          data: current.data.map((item) => (item.id === input.id ? { ...item, readAt: item.readAt ?? readAt } : item)),
        };
      });
      return { snapshots };
    },
    onError: (_error, _input, context) => {
      context?.snapshots.forEach(([key, value]) => queryClient.setQueryData(key, value));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications }),
  });

  return {
    ...query,
    markRead: (id: string) => mutation.mutateAsync({ id }),
    markAllRead: () => mutation.mutateAsync({ markAll: true }),
    isUpdating: mutation.isPending,
  };
}
