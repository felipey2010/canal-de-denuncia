import { writeAuditLog } from "@/lib/audit";
import { AuthError, assertSameOrigin, generateTemporaryPassword, getRequestIp, requireAdmin } from "@/lib/auth";
import { sendCredentialsEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { AdminRole, AdminStatus } from "@/generated/prisma/enums";
import { hash } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(3).max(160),
  email: z.email().trim().toLowerCase(),
  role: z.enum([AdminRole.ADMIN, AdminRole.ANALYST, AdminRole.AUDITOR, AdminRole.SUPER_ADMIN]),
});
const allowedRoles = [AdminRole.SUPER_ADMIN, AdminRole.ADMIN];

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request, { roles: allowedRoles });
    const admins = await prisma.adminUser.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        mustChangePassword: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ data: admins });
  } catch (error) {
    if (error instanceof AuthError)
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    return NextResponse.json({ message: "Não foi possível listar os administradores." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireAdmin(request, { roles: allowedRoles });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json({ message: "Revise os dados do novo administrador." }, { status: 400 });
    if (parsed.data.role === AdminRole.SUPER_ADMIN && actor.role !== AdminRole.SUPER_ADMIN) {
      return NextResponse.json(
        { message: "Somente um superadministrador pode conceder essa função." },
        { status: 403 },
      );
    }
    const exists = await prisma.adminUser.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
    if (exists) return NextResponse.json({ message: "Já existe uma conta com este e-mail." }, { status: 409 });

    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await hash(temporaryPassword, Number(process.env.AUTH_BCRYPT_ROUNDS || 12));
    const admin = await prisma.adminUser.create({
      data: { ...parsed.data, passwordHash, status: AdminStatus.ACTIVE, mustChangePassword: true },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        mustChangePassword: true,
        createdAt: true,
      },
    });
    const context = { ipAddress: getRequestIp(request), userAgent: request.headers.get("user-agent") };
    await writeAuditLog({
      actorId: actor.id,
      action: "ADMIN_ACCOUNT_CREATED",
      entityType: "admin_user",
      entityId: admin.id,
      metadata: { role: admin.role },
      ...context,
    });

    let notificationSent = true;
    try {
      await sendCredentialsEmail({ name: admin.name, email: admin.email, temporaryPassword, reset: false });
      await writeAuditLog({
        actorId: actor.id,
        action: "ADMIN_CREDENTIALS_EMAIL_SENT",
        entityType: "admin_user",
        entityId: admin.id,
        ...context,
      });
    } catch {
      notificationSent = false;
      await writeAuditLog({
        actorId: actor.id,
        action: "ADMIN_CREDENTIALS_EMAIL_FAILED",
        entityType: "admin_user",
        entityId: admin.id,
        ...context,
      });
    }

    return NextResponse.json(
      {
        message: notificationSent
          ? "Administrador criado e credenciais enviadas por e-mail."
          : "Administrador criado, mas o e-mail não pôde ser enviado. Redefina a senha para tentar novamente.",
        notificationSent,
        data: admin,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AuthError)
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    return NextResponse.json({ message: "Não foi possível criar o administrador." }, { status: 500 });
  }
}
