import { writeAuditLog } from "@/lib/audit";
import { assertSameOrigin, createAdminSession, getRequestIp, setAuthCookies } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminStatus } from "@/generated/prisma/enums";
import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  email: z.email("Informe um e-mail válido.").trim().toLowerCase(),
  password: z.string().min(8, "Informe a senha."),
});

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ message: "Credenciais inválidas." }, { status: 400 });

    const admin = await prisma.adminUser.findUnique({ where: { email: parsed.data.email } });
    const now = new Date();
    const context = { ipAddress: getRequestIp(request), userAgent: request.headers.get("user-agent") };

    if (!admin || admin.status !== AdminStatus.ACTIVE || (admin.lockedUntil && admin.lockedUntil > now)) {
      await writeAuditLog({
        actorId: admin?.id,
        action: "AUTH_LOGIN_FAILED",
        entityType: "admin_user",
        entityId: admin?.id,
        metadata: { reason: admin?.lockedUntil && admin.lockedUntil > now ? "locked" : "invalid_credentials" },
        ...context,
      });
      return NextResponse.json({ message: "E-mail ou senha inválidos." }, { status: 401 });
    }

    const validPassword = await compare(parsed.data.password, admin.passwordHash);
    if (!validPassword) {
      const attempts = admin.failedLoginAttempts + 1;
      await prisma.adminUser.update({
        where: { id: admin.id },
        data: {
          failedLoginAttempts: attempts >= MAX_ATTEMPTS ? 0 : attempts,
          lockedUntil: attempts >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null,
        },
      });
      await writeAuditLog({
        actorId: admin.id,
        action: "AUTH_LOGIN_FAILED",
        entityType: "admin_user",
        entityId: admin.id,
        metadata: { reason: "invalid_credentials", accountLocked: attempts >= MAX_ATTEMPTS },
        ...context,
      });
      return NextResponse.json({ message: "E-mail ou senha inválidos." }, { status: 401 });
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: now },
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
      data: { id: admin.id, name: admin.name, role: admin.role, mustChangePassword: admin.mustChangePassword },
    });
    setAuthCookies(response, tokens);
    return response;
  } catch {
    return NextResponse.json({ message: "Não foi possível realizar o login." }, { status: 500 });
  }
}
