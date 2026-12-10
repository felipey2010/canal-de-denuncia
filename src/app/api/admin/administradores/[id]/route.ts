import { admin_role as AdminRole, admin_status as AdminStatus } from "@/generated/prisma/enums";
import { handleAdminApiError } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";
import { assertSameOrigin, getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const allowedRoles = [AdminRole.super_admin, AdminRole.admin];
const schema = z
  .object({
    role: z.enum([AdminRole.super_admin, AdminRole.admin, AdminRole.analyst, AdminRole.auditor]).optional(),
    status: z.enum([AdminStatus.active, AdminStatus.inactive, AdminStatus.blocked]).optional(),
  })
  .refine((value) => value.role !== undefined || value.status !== undefined, "Informe uma alteração.");

export async function PATCH(request: NextRequest, context: RouteContext<"/api/admin/administradores/[id]">) {
  try {
    assertSameOrigin(request);
    const actor = await requireAdmin(request, { roles: allowedRoles });
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json({ message: "Administrador inválido." }, { status: 400 });
    }
    if (id === actor.id) {
      return NextResponse.json(
        { message: "Sua própria função e status não podem ser alterados por esta tela." },
        { status: 400 },
      );
    }

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Revise os dados." }, { status: 400 });
    }

    const target = await prisma.admin_users.findUnique({
      where: { id },
      select: { id: true, role: true, status: true },
    });
    if (!target) return NextResponse.json({ message: "Administrador não encontrado." }, { status: 404 });

    if (
      actor.role !== AdminRole.super_admin &&
      (target.role === AdminRole.super_admin || parsed.data.role === AdminRole.super_admin)
    ) {
      return NextResponse.json(
        { message: "Somente um superadministrador pode alterar contas dessa função." },
        { status: 403 },
      );
    }

    const removesActiveSuperAdmin =
      target.role === AdminRole.super_admin &&
      target.status === AdminStatus.active &&
      ((parsed.data.role !== undefined && parsed.data.role !== AdminRole.super_admin) ||
        (parsed.data.status !== undefined && parsed.data.status !== AdminStatus.active));
    if (removesActiveSuperAdmin) {
      const activeSuperAdmins = await prisma.admin_users.count({
        where: { role: AdminRole.super_admin, status: AdminStatus.active },
      });
      if (activeSuperAdmins <= 1) {
        return NextResponse.json(
          { message: "Não é possível remover o último superadministrador ativo." },
          { status: 409 },
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const account = await tx.admin_users.update({
        where: { id },
        data: parsed.data,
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
      });
      if (parsed.data.status && parsed.data.status !== AdminStatus.active) {
        await tx.admin_sessions.updateMany({
          where: { admin_id: id, revoked_at: null },
          data: { revoked_at: new Date() },
        });
      }
      return account;
    });

    await writeAuditLog({
      actorId: actor.id,
      action: "ADMIN_ACCOUNT_UPDATED",
      entityType: "admin_user",
      entityId: id,
      metadata: {
        previousRole: target.role,
        newRole: updated.role,
        previousStatus: target.status,
        newStatus: updated.status,
      },
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({
      message: "Administrador atualizado com sucesso.",
      data: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        status: updated.status,
        mustChangePassword: updated.must_change_password,
        lastLoginAt: updated.last_login_at,
        createdAt: updated.created_at,
      },
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível atualizar o administrador.");
  }
}
