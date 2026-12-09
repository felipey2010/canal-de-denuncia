import { handleAdminApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { admin_role as AdminRole } from "@/generated/prisma/enums";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request, { roles: [AdminRole.super_admin, AdminRole.admin, AdminRole.auditor] });
    const logs = await prisma.audit_logs.findMany({
      take: 100,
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
    });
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
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível consultar a auditoria.");
  }
}
