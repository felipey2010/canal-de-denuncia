import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminRole } from "@/generated/prisma/enums";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request, { roles: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN, AdminRole.AUDITOR] });
    const logs = await prisma.auditLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        createdAt: true,
        ipAddress: true,
        actor: { select: { name: true } },
      },
    });
    return NextResponse.json({
      data: logs.map((log) => ({
        ...log,
        id: log.id.toString(),
        ipRecorded: Boolean(log.ipAddress),
        ipAddress: undefined,
      })),
    });
  } catch (error) {
    if (error instanceof AuthError)
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    return NextResponse.json({ message: "Não foi possível consultar a auditoria." }, { status: 500 });
  }
}
