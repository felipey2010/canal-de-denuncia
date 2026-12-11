import { handleAdminApiError } from "@/lib/api-response";
import { assertSameOrigin, requireAdmin } from "@/lib/auth";
import { processPendingNotificationEmails } from "@/lib/notification-email-jobs";
import { paginationMeta, parsePagination } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { after } from "next/server";
import { z } from "zod";

const updateNotificationSchema = z
  .object({
    id: z.string().uuid().optional(),
    markAll: z.boolean().optional(),
  })
  .refine((value) => Boolean(value.id) || value.markAll === true, {
    message: "Informe a notificação que deve ser atualizada.",
  })
  .refine((value) => !(value.id && value.markAll), {
    message: "Escolha uma notificação ou marque todas como lidas.",
  });

export async function GET(request: NextRequest) {
  try {
    const administrator = await requireAdmin(request);
    const { page, pageSize, skip } = parsePagination(request.nextUrl.searchParams, 15, 50);
    const [notifications, unreadCount, totalItems] = await Promise.all([
      prisma.admin_notifications.findMany({
        where: { admin_id: administrator.id },
        orderBy: { created_at: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.admin_notifications.count({
        where: { admin_id: administrator.id, read_at: null },
      }),
      prisma.admin_notifications.count({ where: { admin_id: administrator.id } }),
    ]);

    after(() => processPendingNotificationEmails(10).catch(() => undefined));

    return NextResponse.json({
      data: notifications.map((notification) => ({
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        href: notification.href,
        entityType: notification.entity_type,
        entityId: notification.entity_id,
        readAt: notification.read_at?.toISOString() ?? null,
        emailedAt: notification.emailed_at?.toISOString() ?? null,
        createdAt: notification.created_at.toISOString(),
      })),
      unreadCount,
      pagination: paginationMeta(page, pageSize, totalItems),
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível carregar as notificações.");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const administrator = await requireAdmin(request);
    const parsed = updateNotificationSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const result = await prisma.admin_notifications.updateMany({
      where: {
        admin_id: administrator.id,
        read_at: null,
        ...(parsed.data.id ? { id: parsed.data.id } : {}),
      },
      data: { read_at: new Date() },
    });

    return NextResponse.json({ message: "Notificação atualizada.", updated: result.count });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível atualizar a notificação.");
  }
}
