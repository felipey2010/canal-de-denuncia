import { AUTH_LIMITS } from "@/constants/admin";
import { handleAdminApiError } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";
import { assertSameOrigin, generateTemporaryPassword, getRequestIp, requireAdmin } from "@/lib/auth";
import { sendCredentialsEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { paginationMeta, parsePagination } from "@/lib/pagination";
import { admin_role as AdminRole, admin_status as AdminStatus } from "@/generated/prisma/enums";
import { hash } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(3).max(160),
  email: z.email().trim().toLowerCase(),
  role: z.enum([AdminRole.admin, AdminRole.analyst, AdminRole.auditor, AdminRole.super_admin]),
});
const allowedRoles = [AdminRole.super_admin, AdminRole.admin];

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request, { roles: allowedRoles });
    const { page, pageSize, skip } = parsePagination(request.nextUrl.searchParams, 20, 50);
    const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
    const where = query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {};
    const [admins, totalItems] = await Promise.all([
      prisma.admin_users.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { created_at: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          must_change_password: true,
          last_login_at: true,
          created_at: true,
        },
      }),
      prisma.admin_users.count({ where }),
    ]);
    return NextResponse.json({
      data: admins.map((admin) => ({
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        status: admin.status,
        mustChangePassword: admin.must_change_password,
        lastLoginAt: admin.last_login_at,
        createdAt: admin.created_at,
      })),
      pagination: paginationMeta(page, pageSize, totalItems),
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível listar os administradores.");
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireAdmin(request, { roles: allowedRoles });
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json({ message: "Revise os dados do novo administrador." }, { status: 400 });
    if (parsed.data.role === AdminRole.super_admin && actor.role !== AdminRole.super_admin) {
      return NextResponse.json(
        { message: "Somente um superadministrador pode conceder essa função." },
        { status: 403 },
      );
    }
    const exists = await prisma.admin_users.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
    if (exists) return NextResponse.json({ message: "Já existe uma conta com este e-mail." }, { status: 409 });

    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await hash(
      temporaryPassword,
      Number(process.env.AUTH_BCRYPT_ROUNDS || AUTH_LIMITS.defaultBcryptRounds),
    );
    const admin = await prisma.admin_users.create({
      data: {
        ...parsed.data,
        password_hash: passwordHash,
        status: AdminStatus.active,
        must_change_password: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        must_change_password: true,
        created_at: true,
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
        data: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          status: admin.status,
          mustChangePassword: admin.must_change_password,
          createdAt: admin.created_at,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível criar o administrador.");
  }
}
