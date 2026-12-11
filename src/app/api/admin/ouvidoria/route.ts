import { admin_role as AdminRole, admin_status as AdminStatus } from "@/generated/prisma/enums";
import { handleAdminApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { paginationMeta, parsePagination } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const { searchParams } = request.nextUrl;
    const { page, pageSize, skip } = parsePagination(searchParams, 20, 50);
    const query = searchParams.get("q")?.trim() ?? "";
    const status = searchParams.get("status") ?? "all";
    const type = searchParams.get("type") ?? "all";
    const where: Prisma.ouvidoria_manifestationsWhereInput = {
      ...(status !== "all" ? { status } : {}),
      ...(type !== "all" ? { type } : {}),
      ...(query
        ? {
            OR: [
              { protocol: { contains: query, mode: "insensitive" } },
              { subject: { contains: query, mode: "insensitive" } },
              { name: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [manifestations, totalItems, statusTotals, total, assignableAdmins] = await Promise.all([
      prisma.ouvidoria_manifestations.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { created_at: "desc" },
        include: { admin_users: { select: { id: true, name: true, email: true } } },
      }),
      prisma.ouvidoria_manifestations.count({ where }),
      prisma.ouvidoria_manifestations.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.ouvidoria_manifestations.count(),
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
      pagination: paginationMeta(page, pageSize, totalItems),
      totals: {
        total,
        received: statusTotals.find((item) => item.status === "received")?._count._all ?? 0,
        inAnalysis: statusTotals.find((item) => item.status === "in_analysis")?._count._all ?? 0,
        answered: statusTotals.find((item) => item.status === "answered")?._count._all ?? 0,
      },
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível consultar as manifestações.");
  }
}
