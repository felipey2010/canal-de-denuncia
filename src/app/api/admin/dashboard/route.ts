import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

const categoryLabels: Record<string, string> = {
  moral_harassment: "Assédio moral",
  sexual_harassment: "Assédio sexual",
  fraud_or_corruption: "Fraude ou corrupção",
  discrimination: "Discriminação",
  conflict_of_interest: "Conflito de interesses",
  policy_violation: "Violação de política interna",
  other: "Outros",
};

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
        take: 100,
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
        label: categoryLabels[group.category],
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
          category: categoryLabels[complaint.category],
          createdAt: complaint.created_at,
          priority: complaint.priority,
          status: complaint.status,
        })),
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível carregar o painel administrativo." }, { status: 500 });
  }
}
