import { writeAuditLog } from "@/lib/audit";
import { AuthError, assertSameOrigin, generateTemporaryPassword, getRequestIp, requireAdmin } from "@/lib/auth";
import { sendCredentialsEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { admin_role as AdminRole } from "@/generated/prisma/enums";
import { hash } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const allowedRoles = [AdminRole.super_admin, AdminRole.admin];

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/admin/administradores/[id]/redefinir-senha">,
) {
  try {
    assertSameOrigin(request);
    const actor = await requireAdmin(request, { roles: allowedRoles });
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success)
      return NextResponse.json({ message: "Administrador inválido." }, { status: 400 });
    if (id === actor.id)
      return NextResponse.json({ message: "Use a opção de troca de senha para sua própria conta." }, { status: 400 });

    const target = await prisma.admin_users.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!target) return NextResponse.json({ message: "Administrador não encontrado." }, { status: 404 });
    if (target.role === AdminRole.super_admin && actor.role !== AdminRole.super_admin) {
      return NextResponse.json(
        { message: "Somente um superadministrador pode redefinir essa conta." },
        { status: 403 },
      );
    }

    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await hash(temporaryPassword, Number(process.env.AUTH_BCRYPT_ROUNDS || 12));
    await prisma.$transaction([
      prisma.admin_users.update({
        where: { id: target.id },
        data: {
          password_hash: passwordHash,
          must_change_password: true,
          password_changed_at: new Date(),
          failed_login_attempts: 0,
          locked_until: null,
        },
      }),
      prisma.admin_sessions.updateMany({
        where: { admin_id: target.id, revoked_at: null },
        data: { revoked_at: new Date() },
      }),
    ]);
    const auditContext = { ipAddress: getRequestIp(request), userAgent: request.headers.get("user-agent") };
    await writeAuditLog({
      actorId: actor.id,
      action: "ADMIN_PASSWORD_RESET",
      entityType: "admin_user",
      entityId: target.id,
      ...auditContext,
    });

    let notificationSent = true;
    try {
      await sendCredentialsEmail({ name: target.name, email: target.email, temporaryPassword, reset: true });
      await writeAuditLog({
        actorId: actor.id,
        action: "ADMIN_PASSWORD_RESET_EMAIL_SENT",
        entityType: "admin_user",
        entityId: target.id,
        ...auditContext,
      });
    } catch {
      notificationSent = false;
      await writeAuditLog({
        actorId: actor.id,
        action: "ADMIN_PASSWORD_RESET_EMAIL_FAILED",
        entityType: "admin_user",
        entityId: target.id,
        ...auditContext,
      });
    }
    return NextResponse.json({
      message: notificationSent
        ? "Senha redefinida e enviada por e-mail."
        : "Senha redefinida, mas o e-mail não pôde ser enviado.",
      notificationSent,
    });
  } catch (error) {
    if (error instanceof AuthError)
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    return NextResponse.json({ message: "Não foi possível redefinir a senha." }, { status: 500 });
  }
}
