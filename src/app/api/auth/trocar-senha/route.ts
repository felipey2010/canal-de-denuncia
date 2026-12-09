import { writeAuditLog } from "@/lib/audit";
import { AuthError, assertSameOrigin, getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { compare, hash } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const strongPassword = z
  .string()
  .min(12, "A nova senha deve possuir pelo menos 12 caracteres.")
  .regex(/[a-z]/, "Inclua uma letra minúscula.")
  .regex(/[A-Z]/, "Inclua uma letra maiúscula.")
  .regex(/[0-9]/, "Inclua um número.")
  .regex(/[^A-Za-z0-9]/, "Inclua um caractere especial.");

const schema = z.object({ currentPassword: z.string().min(8), newPassword: strongPassword });

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdmin(request, { allowPasswordChangeRequired: true });
    const parsed = schema.safeParse(await request.json());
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
      return NextResponse.json({ message: "A senha atual está incorreta." }, { status: 401 });
    }
    const rounds = Number(process.env.AUTH_BCRYPT_ROUNDS || 12);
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
    return NextResponse.json({ message: "Senha alterada com sucesso." });
  } catch (error) {
    if (error instanceof AuthError)
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    return NextResponse.json({ message: "Não foi possível alterar a senha." }, { status: 500 });
  }
}
