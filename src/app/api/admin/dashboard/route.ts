import { COMPLAINT_CATEGORY_LABELS } from "@/constants/complaints";
import { OUVIDORIA_TYPE_LABELS } from "@/constants/ouvidoria";
import { handleAdminApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

function monthKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Manaus",
    year: "numeric",
    month: "2-digit",
  }).format(date);
}

function monthLabel(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", month: "short" })
    .format(date)
    .replace(".", "")
    .toUpperCase();
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const volumeStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));

    const [
      total,
      awaitingTriage,
      investigating,
      concluded,
      thisMonth,
      highPriority,
      volumeRecords,
      categoryGroups,
      complaints,
      ouvidoriaTotal,
      ouvidoriaReceived,
      ouvidoriaInAnalysis,
      ouvidoriaAnswered,
      ouvidoriaThisMonth,
      ouvidoriaTypeGroups,
      ouvidoriaManifestations,
    ] = await Promise.all([
      prisma.complaints.count(),
      prisma.complaints.count({ where: { status: { in: ["received", "triage"] } } }),
      prisma.complaints.count({ where: { status: { in: ["in_analysis", "waiting_info", "investigating"] } } }),
      prisma.complaints.count({ where: { status: { in: ["concluded", "archived"] } } }),
      prisma.complaints.count({ where: { created_at: { gte: currentMonthStart } } }),
      prisma.complaints.count({
        where: { priority: { in: ["high", "critical"] }, status: { notIn: ["concluded", "archived"] } },
      }),
      prisma.complaints.findMany({
        where: { created_at: { gte: volumeStart } },
        select: { created_at: true },
      }),
      prisma.complaints.groupBy({ by: ["category"], _count: { _all: true } }),
      prisma.complaints.findMany({
        take: 10,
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
      prisma.ouvidoria_manifestations.count(),
      prisma.ouvidoria_manifestations.count({ where: { status: "received" } }),
      prisma.ouvidoria_manifestations.count({ where: { status: "in_analysis" } }),
      prisma.ouvidoria_manifestations.count({ where: { status: "answered" } }),
      prisma.ouvidoria_manifestations.count({ where: { created_at: { gte: currentMonthStart } } }),
      prisma.ouvidoria_manifestations.groupBy({ by: ["type"], _count: { _all: true } }),
      prisma.ouvidoria_manifestations.findMany({
        take: 6,
        orderBy: { created_at: "desc" },
        select: {
          id: true,
          protocol: true,
          type: true,
          subject: true,
          status: true,
          created_at: true,
        },
      }),
    ]);

    const monthlyVolume = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1));
      const key = monthKey(date);
      return {
        key,
        label: monthLabel(date),
        count: volumeRecords.filter((record) => monthKey(record.created_at) === key).length,
      };
    });

    const categories = categoryGroups
      .map((group) => ({
        category: group.category,
        label: COMPLAINT_CATEGORY_LABELS[group.category],
        count: group._count._all,
        percentage: total === 0 ? 0 : Math.round((group._count._all / total) * 100),
      }))
      .sort((first, second) => second.count - first.count);

    return NextResponse.json({
      data: {
        stats: {
          total,
          awaitingTriage,
          investigating,
          concluded,
          thisMonth,
          highPriority,
          investigationPercentage: total === 0 ? 0 : Math.round((investigating / total) * 100),
          resolutionPercentage: total === 0 ? 0 : Math.round((concluded / total) * 100),
        },
        monthlyVolume,
        categories,
        complaints: complaints.map((complaint) => ({
          id: complaint.id,
          protocol: complaint.protocol,
          category: COMPLAINT_CATEGORY_LABELS[complaint.category],
          createdAt: complaint.created_at,
          priority: complaint.priority,
          status: complaint.status,
        })),
        ouvidoria: {
          stats: {
            total: ouvidoriaTotal,
            received: ouvidoriaReceived,
            inAnalysis: ouvidoriaInAnalysis,
            answered: ouvidoriaAnswered,
            thisMonth: ouvidoriaThisMonth,
            responsePercentage: ouvidoriaTotal === 0 ? 0 : Math.round((ouvidoriaAnswered / ouvidoriaTotal) * 100),
          },
          types: ouvidoriaTypeGroups
            .map((group) => ({
              type: group.type,
              label: OUVIDORIA_TYPE_LABELS[group.type] ?? group.type,
              count: group._count._all,
              percentage: ouvidoriaTotal === 0 ? 0 : Math.round((group._count._all / ouvidoriaTotal) * 100),
            }))
            .sort((first, second) => second.count - first.count),
          manifestations: ouvidoriaManifestations.map((manifestation) => ({
            id: manifestation.id,
            protocol: manifestation.protocol,
            type: manifestation.type,
            typeLabel: OUVIDORIA_TYPE_LABELS[manifestation.type] ?? manifestation.type,
            subject: manifestation.subject,
            status: manifestation.status,
            createdAt: manifestation.created_at,
          })),
        },
      },
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível carregar o painel administrativo.");
  }
}
