export type AdminNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  href: string | null;
  entityType: string | null;
  entityId: string | null;
  readAt: string | null;
  emailedAt: string | null;
  createdAt: string;
};

export type AdminNotificationsResponse = {
  data: AdminNotification[];
  unreadCount: number;
  pagination: PaginationMeta;
};
import type { PaginationMeta } from "./pagination";
