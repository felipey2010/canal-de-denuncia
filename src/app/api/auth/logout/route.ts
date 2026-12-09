import { writeAuditLog } from "@/lib/audit";
import { AuthError, assertSameOrigin, clearAuthCookies, getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ message: "Sessão encerrada." });
  try {
    assertSameOrigin(request);
    const admin = await requireAdmin(request, { allowPasswordChangeRequired: true });
    await prisma.adminSession.update({ where: { id: admin.sessionId }, data: { revokedAt: new Date() } });
    await writeAuditLog({
      actorId: admin.id,
      action: "AUTH_LOGOUT",
      entityType: "admin_session",
      entityId: admin.sessionId,
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });
  } catch (error) {
    if (!(error instanceof AuthError))
      return NextResponse.json({ message: "Não foi possível encerrar a sessão." }, { status: 500 });
  }
  clearAuthCookies(response);
  return response;
}
