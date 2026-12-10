import { admin_role as AdminRole } from "@/generated/prisma/enums";
import { handleAdminApiError } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";
import { assertSameOrigin, getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createComplaintMessageSchema } from "@/schemas/complaint";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const MANAGE_ROLES = [AdminRole.super_admin, AdminRole.admin, AdminRole.analyst];

export async function POST(request: NextRequest, context: RouteContext<"/api/admin/denuncias/[id]/mensagens">) {
  try {
    assertSameOrigin(request);
    const actor = await requireAdmin(request, { roles: MANAGE_ROLES });
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json({ message: "Denúncia inválida." }, { status: 400 });
    }

    const parsed = createComplaintMessageSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ message: "Digite uma mensagem válida." }, { status: 400 });
    }

    const complaint = await prisma.complaints.findUnique({
      where: { id },
      select: { id: true, closed_at: true },
    });
    if (!complaint) {
      return NextResponse.json({ message: "Denúncia não encontrada." }, { status: 404 });
    }
    if (complaint.closed_at) {
      return NextResponse.json(
        { message: "Esta denúncia foi encerrada definitivamente e não aceita novas mensagens." },
        { status: 409 },
      );
    }

    await prisma.$transaction([
      prisma.complaint_messages.create({
        data: {
          complaint_id: id,
          author_admin_id: actor.id,
          content: parsed.data.content,
          visible_to_reporter: parsed.data.visibleToReporter,
        },
      }),
      prisma.complaints.update({
        where: { id },
        data: { updated_at: new Date() },
      }),
    ]);

    await writeAuditLog({
      actorId: actor.id,
      action: "COMPLAINT_MESSAGE_ADDED",
      entityType: "complaint",
      entityId: id,
      metadata: { visibleToReporter: parsed.data.visibleToReporter },
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ message: "Mensagem registrada com sucesso." }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível registrar a mensagem.");
  }
}
