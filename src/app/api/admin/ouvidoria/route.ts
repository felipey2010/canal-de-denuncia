import { admin_role as AdminRole, admin_status as AdminStatus } from "@/generated/prisma/enums";
import { handleAdminApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const [manifestations, assignableAdmins] = await Promise.all([
      prisma.ouvidoria_manifestations.findMany({
        take: 200,
        orderBy: { created_at: "desc" },
        include: { admin_users: { select: { id: true, name: true, email: true } } },
      }),
      prisma.admin_users.findMany({
        where: {
          status: AdminStatus.active,
          role: { in: [AdminRole.super_admin, AdminRole.admin, AdminRole.analyst] },
        },
        orderBy: { name: "asc" },
        select: { id: true, name: true, email: true, role: true },
      }),
    ]);

    return NextResponse.json({
      data: manifestations.map((item) => ({
        id: item.id,
        protocol: item.protocol,
        type: item.type,
        isAnonymous: item.is_anonymous,
        name: item.name,
        email: item.email,
        phone: item.phone,
        subject: item.subject,
        message: item.message,
        status: item.status,
        assignedAdminId: item.assigned_admin_id,
        assignedAdmin: item.admin_users,
        response: item.response,
        internalNotes: item.internal_notes,
        respondedAt: item.responded_at,
        archivedAt: item.archived_at,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
      })),
      assignableAdmins,
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível consultar as manifestações.");
  }
}
