import { admin_role as AdminRole, complaint_status as ComplaintStatus } from "@/generated/prisma/enums";
import { handleAdminApiError } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";
import { assertSameOrigin, getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { closeComplaintSchema } from "@/schemas/complaint";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const MANAGE_ROLES = [AdminRole.super_admin, AdminRole.admin, AdminRole.analyst];

export async function POST(request: NextRequest, context: RouteContext<"/api/admin/denuncias/[id]/encerrar">) {
  try {
    assertSameOrigin(request);
    const actor = await requireAdmin(request, { roles: MANAGE_ROLES });
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json({ message: "Denúncia inválida." }, { status: 400 });
    }

    const parsed = closeComplaintSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Informe um motivo válido para o encerramento." },
        { status: 400 },
      );
    }

    const existing = await prisma.complaints.findUnique({
      where: { id },
      select: { id: true, status: true, closed_at: true },
    });
    if (!existing) {
      return NextResponse.json({ message: "Denúncia não encontrada." }, { status: 404 });
    }
    if (existing.closed_at) {
      return NextResponse.json({ message: "Esta denúncia já foi encerrada definitivamente." }, { status: 409 });
    }

    const now = new Date();
    await prisma.$transaction(async (tx) => {
      const result = await tx.complaints.updateMany({
        where: { id, closed_at: null },
        data: { status: ComplaintStatus.concluded, closed_at: now, updated_at: now },
      });
      if (result.count !== 1) throw new Error("COMPLAINT_ALREADY_CLOSED");

      await tx.complaint_status_history.create({
        data: {
          complaint_id: id,
          previous_status: existing.status,
          new_status: ComplaintStatus.concluded,
          note: `Denúncia encerrada definitivamente. ${parsed.data.reason}`,
          visible_to_reporter: true,
          changed_by_id: actor.id,
        },
      });
    });

    await writeAuditLog({
      actorId: actor.id,
      action: "COMPLAINT_CLOSED",
      entityType: "complaint",
      entityId: id,
      metadata: { previousStatus: existing.status, reason: parsed.data.reason, closedAt: now.toISOString() },
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ message: "Denúncia encerrada definitivamente." });
  } catch (error) {
    if (error instanceof Error && error.message === "COMPLAINT_ALREADY_CLOSED") {
      return NextResponse.json({ message: "Esta denúncia já foi encerrada definitivamente." }, { status: 409 });
    }
    return handleAdminApiError(error, "Não foi possível encerrar a denúncia.");
  }
}
