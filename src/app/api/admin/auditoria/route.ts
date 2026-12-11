import { handleAdminApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { paginationMeta, parsePagination } from "@/lib/pagination";
import { admin_role as AdminRole } from "@/generated/prisma/enums";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request, { roles: [AdminRole.super_admin, AdminRole.admin, AdminRole.auditor] });
    const { page, pageSize, skip } = parsePagination(request.nextUrl.searchParams, 25, 100);
    const [logs, totalItems] = await Promise.all([
      prisma.audit_logs.findMany({
        skip,
        take: pageSize,
        orderBy: { created_at: "desc" },
        select: {
          id: true,
          action: true,
          entity_type: true,
          entity_id: true,
          metadata: true,
          created_at: true,
          ip_address: true,
          user_agent: true,
          admin_users: { select: { name: true, email: true, role: true } },
        },
      }),
      prisma.audit_logs.count(),
    ]);
    return NextResponse.json({
      data: logs.map((log) => ({
        id: log.id.toString(),
        action: log.action,
        entityType: log.entity_type,
        entityId: log.entity_id,
        metadata: log.metadata,
        createdAt: log.created_at,
        actor: log.admin_users,
        ipRecorded: Boolean(log.ip_address),
        userAgent: log.user_agent,
      })),
      pagination: paginationMeta(page, pageSize, totalItems),
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível consultar a auditoria.");
  }
}
