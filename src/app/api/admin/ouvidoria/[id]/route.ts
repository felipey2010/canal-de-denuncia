import { admin_role as AdminRole } from "@/generated/prisma/enums";
import { writeAuditLog } from "@/lib/audit";
import { handleAdminApiError } from "@/lib/api-response";
import { assertSameOrigin, getRequestIp, requireAdmin } from "@/lib/auth";
import { sendOuvidoriaResponseEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { updateOuvidoriaSchema } from "@/schemas/ouvidoria";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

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
    const parsed = updateOuvidoriaSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Revise os dados informados." },
        { status: 400 },
      );
    }

    const current = await prisma.ouvidoria_manifestations.findUnique({
      where: { id },
      select: {
        id: true,
        protocol: true,
        status: true,
        assigned_admin_id: true,
        response: true,
        internal_notes: true,
        name: true,
        email: true,
        subject: true,
      },
    });
    if (!current) return NextResponse.json({ message: "Manifestação não encontrada." }, { status: 404 });

    if (parsed.data.assignedAdminId) {
      const assignee = await prisma.admin_users.findFirst({
        where: {
          id: parsed.data.assignedAdminId,
          status: "active",
          role: { in: [AdminRole.super_admin, AdminRole.admin, AdminRole.analyst] },
        },
        select: { id: true },
      });
      if (!assignee) return NextResponse.json({ message: "Responsável inválido ou inativo." }, { status: 400 });
    }

    const hasNewResponse = Boolean(parsed.data.response && parsed.data.response !== current.response);
    const nextStatus = hasNewResponse ? "answered" : parsed.data.status;
    const updated = await prisma.ouvidoria_manifestations.update({
      where: { id },
      data: {
        status: nextStatus,
        assigned_admin_id: parsed.data.assignedAdminId,
        response: parsed.data.response,
        internal_notes: parsed.data.internalNotes,
        responded_at: hasNewResponse ? new Date() : undefined,
        archived_at: nextStatus === "archived" ? new Date() : nextStatus ? null : undefined,
      },
      include: { admin_users: { select: { id: true, name: true, email: true } } },
    });
    await writeAuditLog({
      actorId: actor.id,
      action: "OUVIDORIA_UPDATED",
      entityType: "ouvidoria_manifestation",
      entityId: current.id,
      metadata: {
        protocol: current.protocol,
        previousStatus: current.status,
        newStatus: updated.status,
        previousAssignedAdminId: current.assigned_admin_id,
        assignedAdminId: updated.assigned_admin_id,
        responseChanged: hasNewResponse,
        internalNotesChanged:
          parsed.data.internalNotes !== undefined && parsed.data.internalNotes !== current.internal_notes,
      },
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    let notificationSent: boolean | null = null;
    if (hasNewResponse && current.email) {
      try {
        await sendOuvidoriaResponseEmail({
          name: current.name ?? "manifestante",
          email: current.email,
          protocol: current.protocol,
          subject: current.subject,
          response: updated.response!,
        });
        notificationSent = true;
      } catch {
        notificationSent = false;
      }
      await writeAuditLog({
        actorId: actor.id,
        action: notificationSent ? "OUVIDORIA_RESPONSE_EMAIL_SENT" : "OUVIDORIA_RESPONSE_EMAIL_FAILED",
        entityType: "ouvidoria_manifestation",
        entityId: current.id,
        metadata: { protocol: current.protocol },
        ipAddress: getRequestIp(request),
        userAgent: request.headers.get("user-agent"),
      });
    }

    return NextResponse.json({
      message:
        notificationSent === false
          ? "Manifestação atualizada, mas o e-mail de resposta não pôde ser enviado."
          : "Manifestação atualizada com sucesso.",
      notificationSent,
      data: {
        status: updated.status,
        assignedAdminId: updated.assigned_admin_id,
        assignedAdmin: updated.admin_users,
        response: updated.response,
        internalNotes: updated.internal_notes,
        respondedAt: updated.responded_at,
        archivedAt: updated.archived_at,
        updatedAt: updated.updated_at,
      },
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível atualizar a manifestação.");
  }
}
