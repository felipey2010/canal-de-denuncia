import { admin_role as AdminRole } from "@/generated/prisma/enums";
import { writeAuditLog } from "@/lib/audit";
import { AuthError, assertSameOrigin, getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ status: z.enum(["received", "in_analysis", "answered", "archived"]) });

export async function PATCH(request: NextRequest, context: RouteContext<"/api/admin/ouvidoria/[id]">) {
  try {
    assertSameOrigin(request);
    const actor = await requireAdmin(request, {
      roles: [AdminRole.super_admin, AdminRole.admin, AdminRole.analyst],
    });
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json({ message: "Manifestação inválida." }, { status: 400 });
    }
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ message: "Status inválido." }, { status: 400 });
    }

    const current = await prisma.ouvidoria_manifestations.findUnique({
      where: { id },
      select: { id: true, protocol: true, status: true },
    });
    if (!current) return NextResponse.json({ message: "Manifestação não encontrada." }, { status: 404 });

    const updated = await prisma.ouvidoria_manifestations.update({
      where: { id },
      data: { status: parsed.data.status },
      select: { status: true, updated_at: true },
    });
    await writeAuditLog({
      actorId: actor.id,
      action: "OUVIDORIA_STATUS_CHANGED",
      entityType: "ouvidoria_manifestation",
      entityId: current.id,
      metadata: { protocol: current.protocol, previousStatus: current.status, newStatus: updated.status },
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({
      message: "Status atualizado com sucesso.",
      data: { status: updated.status, updatedAt: updated.updated_at },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível atualizar a manifestação." }, { status: 500 });
  }
}
