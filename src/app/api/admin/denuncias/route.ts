import { COMPLAINT_CATEGORY_LABELS, COMPLAINT_STATUS_LABELS } from "@/constants/complaints";
import type { complaint_category, complaint_status } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { handleAdminApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { paginationMeta, parsePagination } from "@/lib/pagination";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const { searchParams } = request.nextUrl;
    const { page, pageSize, skip } = parsePagination(searchParams, 20, 50);
    const query = searchParams.get("q")?.trim() ?? "";
    const normalizedQuery = query.toLocaleLowerCase("pt-BR");
    const categories = Object.entries(COMPLAINT_CATEGORY_LABELS)
      .filter(([, label]) => label.toLocaleLowerCase("pt-BR").includes(normalizedQuery))
      .map(([value]) => value as complaint_category);
    const statuses = Object.entries(COMPLAINT_STATUS_LABELS)
      .filter(([, label]) => label.toLocaleLowerCase("pt-BR").includes(normalizedQuery))
      .map(([value]) => value as complaint_status);

    const where: Prisma.complaintsWhereInput = query
      ? {
          OR: [
            { protocol: { contains: query, mode: "insensitive" } },
            ...(categories.length ? [{ category: { in: categories } }] : []),
            ...(statuses.length ? [{ status: { in: statuses } }] : []),
          ],
        }
      : {};

    const [complaints, totalItems] = await Promise.all([
      prisma.complaints.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { created_at: "desc" },
        select: {
          id: true,
          protocol: true,
          category: true,
          created_at: true,
          priority: true,
          status: true,
        },
      }),
      prisma.complaints.count({ where }),
    ]);

    return NextResponse.json({
      data: complaints.map((complaint) => ({
        id: complaint.id,
        protocol: complaint.protocol,
        category: COMPLAINT_CATEGORY_LABELS[complaint.category],
        createdAt: complaint.created_at.toISOString(),
        priority: complaint.priority,
        status: complaint.status,
      })),
      pagination: paginationMeta(page, pageSize, totalItems),
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível consultar as denúncias.");
  }
}
