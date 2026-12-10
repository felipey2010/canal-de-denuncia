import { writeAuditLog } from "@/lib/audit";
import {
  assertSameOrigin,
  AuthError,
  clearAuthCookies,
  getRequestIp,
  REFRESH_COOKIE,
  refreshAdminSession,
  setAuthCookies,
} from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
    if (!refreshToken) throw new AuthError("Sessão expirada.");

    const refreshed = await refreshAdminSession(refreshToken, request);
    await writeAuditLog({
      actorId: refreshed.user.id,
      action: "AUTH_SESSION_REFRESHED",
      entityType: "admin_session",
      entityId: refreshed.sessionId,
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    const response = NextResponse.json({ data: refreshed.user });
    setAuthCookies(response, refreshed.tokens);
    return response;
  } catch (error) {
    const response = NextResponse.json(
      {
        message: error instanceof AuthError ? error.message : "Não foi possível renovar a sessão.",
        code: error instanceof AuthError ? error.code : "REFRESH_FAILED",
      },
      { status: error instanceof AuthError ? error.status : 500 },
    );
    clearAuthCookies(response);
    return response;
  }
}
