import { AUTH_LIMITS } from "@/constants/admin";
import { writeAuditLog } from "@/lib/audit";
import { assertSameOrigin, createAdminSession, getRequestIp, setAuthCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/schemas/auth";
import { admin_status as AdminStatus } from "@/generated/prisma/enums";
import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ message: "Credenciais inválidas." }, { status: 400 });

    const admin = await prisma.admin_users.findUnique({ where: { email: parsed.data.email } });
    const now = new Date();
    const context = { ipAddress: getRequestIp(request), userAgent: request.headers.get("user-agent") };

    if (!admin || admin.status !== AdminStatus.active || (admin.locked_until && admin.locked_until > now)) {
      await writeAuditLog({
        actorId: admin?.id,
        action: "AUTH_LOGIN_FAILED",
        entityType: "admin_user",
        entityId: admin?.id,
        metadata: {
          reason: admin?.locked_until && admin.locked_until > now ? "locked" : "invalid_credentials",
        },
        ...context,
      });
      return NextResponse.json({ message: "E-mail ou senha inválidos." }, { status: 401 });
    }

    const validPassword = await compare(parsed.data.password, admin.password_hash);
    if (!validPassword) {
      const attempts = admin.failed_login_attempts + 1;
      await prisma.admin_users.update({
        where: { id: admin.id },
        data: {
          failed_login_attempts: attempts >= AUTH_LIMITS.maxLoginAttempts ? 0 : attempts,
          locked_until:
            attempts >= AUTH_LIMITS.maxLoginAttempts
              ? new Date(Date.now() + AUTH_LIMITS.lockMinutes * 60_000)
              : null,
        },
      });
      await writeAuditLog({
        actorId: admin.id,
        action: "AUTH_LOGIN_FAILED",
        entityType: "admin_user",
        entityId: admin.id,
        metadata: { reason: "invalid_credentials", accountLocked: attempts >= AUTH_LIMITS.maxLoginAttempts },
        ...context,
      });
      return NextResponse.json({ message: "E-mail ou senha inválidos." }, { status: 401 });
    }

    await prisma.admin_users.update({
      where: { id: admin.id },
      data: { failed_login_attempts: 0, locked_until: null, last_login_at: now },
    });
    const tokens = await createAdminSession(admin, request);
    await writeAuditLog({
      actorId: admin.id,
      action: "AUTH_LOGIN_SUCCEEDED",
      entityType: "admin_user",
      entityId: admin.id,
      ...context,
    });

    const response = NextResponse.json({
      message: "Login realizado com sucesso.",
      data: {
        id: admin.id,
        name: admin.name,
        role: admin.role,
        mustChangePassword: admin.must_change_password,
      },
    });
    setAuthCookies(response, tokens);
    return response;
  } catch {
    return NextResponse.json({ message: "Não foi possível realizar o login." }, { status: 500 });
  }
}
