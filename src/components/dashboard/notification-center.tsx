"use client";

import { useAdminNotifications } from "@/hooks/use-admin-notifications";
import { Popover } from "@base-ui/react/popover";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bell, CheckCheck, ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function NotificationCenter() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isFetching, markRead, markAllRead, isUpdating } = useAdminNotifications(page);
  const unreadCount = data?.unreadCount ?? 0;

  const openNotification = (id: string, href: string | null, isUnread: boolean) => {
    if (isUnread) void markRead(id).catch(() => undefined);
    setOpen(false);
    if (href) router.push(href);
  };

  const handleMarkAll = () => {
    void markAllRead().catch((error) =>
      toast.error(error instanceof Error ? error.message : "Não foi possível atualizar as notificações."),
    );
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={unreadCount ? `${unreadCount} notificações não lidas` : "Notificações"}
        className="relative grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#123c69] hover:text-[#123c69]"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold leading-5 text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-[70]">
          <Popover.Popup className="w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl outline-none">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <div>
                <Popover.Title className="font-extrabold text-[#082544]">Notificações</Popover.Title>
                <Popover.Description className="text-xs text-slate-500">
                  Atualizações do canal de denúncias
                </Popover.Description>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAll}
                  disabled={isUpdating}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123c69] disabled:opacity-50"
                >
                  <CheckCheck size={15} />
                  Marcar lidas
                </button>
              )}
            </div>

            <div className="max-h-[min(28rem,65vh)] overflow-y-auto">
              {isLoading && (
                <div className="grid min-h-32 place-items-center text-slate-500">
                  <LoaderCircle className="animate-spin" size={22} />
                </div>
              )}
              {isError && <p className="p-5 text-center text-sm text-red-700">Falha ao carregar as notificações.</p>}
              {!isLoading && !isError && data?.data.length === 0 && (
                <p className="p-6 text-center text-sm text-slate-500">Nenhuma notificação por enquanto.</p>
              )}
              {data?.data.map((notification) => {
                const isUnread = notification.readAt === null;
                return (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => openNotification(notification.id, notification.href, isUnread)}
                    className={`flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-0 hover:bg-slate-50 ${isUnread ? "bg-blue-50/60" : "bg-white"}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 size-2 shrink-0 rounded-full ${isUnread ? "bg-blue-600" : "bg-slate-300"}`}
                    />
                    <span className="min-w-0">
                      <strong className="block text-sm text-[#082544]">{notification.title}</strong>
                      <span className="mt-0.5 block text-sm text-slate-600">{notification.message}</span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: ptBR })}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {data && data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
                <button
                  type="button"
                  aria-label="Página anterior de notificações"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || isFetching}
                  className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>
                Página {data.pagination.page} de {data.pagination.totalPages}
                <button
                  type="button"
                  aria-label="Próxima página de notificações"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= data.pagination.totalPages || isFetching}
                  className="grid size-9 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
