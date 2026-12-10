import { AUTH_LIMITS } from "@/constants/admin";
import { handleAdminApiError } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";
import { assertSameOrigin, getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changePasswordApiSchema } from "@/schemas/auth";
import { compare, hash } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdmin(request, { allowPasswordChangeRequired: true });
    const parsed = changePasswordApiSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: "A nova senha não atende aos requisitos.", errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    if (parsed.data.currentPassword === parsed.data.newPassword) {
      return NextResponse.json({ message: "A nova senha deve ser diferente da senha atual." }, { status: 400 });
    }
    const account = await prisma.admin_users.findUniqueOrThrow({
      where: { id: admin.id },
      select: { password_hash: true },
    });
    if (!(await compare(parsed.data.currentPassword, account.password_hash))) {
      return NextResponse.json({ message: "A senha atual está incorreta." }, { status: 400 });
    }
    const rounds = Number(process.env.AUTH_BCRYPT_ROUNDS || AUTH_LIMITS.defaultBcryptRounds);
    const passwordHash = await hash(parsed.data.newPassword, rounds);
    await prisma.$transaction([
      prisma.admin_users.update({
        where: { id: admin.id },
        data: { password_hash: passwordHash, must_change_password: false, password_changed_at: new Date() },
      }),
      prisma.admin_sessions.updateMany({
        where: { admin_id: admin.id, id: { not: admin.sessionId }, revoked_at: null },
        data: { revoked_at: new Date() },
      }),
    ]);
    await writeAuditLog({
      actorId: admin.id,
      action: "AUTH_PASSWORD_CHANGED",
      entityType: "admin_user",
      entityId: admin.id,
      metadata: { mandatoryChange: admin.mustChangePassword },
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });
    return NextResponse.json({
      message: "Senha alterada com sucesso.",
      data: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        mustChangePassword: false,
      },
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível alterar a senha.");
  }
}
