import { COMPLAINT_CATEGORY_LABELS, REPORTER_RELATIONSHIP_LABELS } from "@/constants/complaints";
import {
  admin_role as AdminRole,
  admin_status as AdminStatus,
  complaint_status as ComplaintStatus,
} from "@/generated/prisma/enums";
import { handleAdminApiError } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";
import { assertSameOrigin, getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateComplaintSchema } from "@/schemas/complaint";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const MANAGE_ROLES = [AdminRole.super_admin, AdminRole.admin, AdminRole.analyst];
const CLOSED_STATUSES: ComplaintStatus[] = [ComplaintStatus.concluded, ComplaintStatus.archived];

export async function GET(request: NextRequest, context: RouteContext<"/api/admin/denuncias/[id]">) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json({ message: "Denúncia inválida." }, { status: 400 });
    }

    const [complaint, assignableAdmins] = await Promise.all([
      prisma.complaints.findUnique({
        where: { id },
        select: {
          id: true,
          protocol: true,
          is_anonymous: true,
          contact: true,
          category: true,
          relationship: true,
          occurrence_date: true,
          location: true,
          involved_people: true,
          description: true,
          witnesses: true,
          status: true,
          priority: true,
          assigned_admin_id: true,
          created_at: true,
          updated_at: true,
          closed_at: true,
          admin_users: { select: { id: true, name: true, email: true } },
          complaint_attachments: {
            orderBy: { created_at: "asc" },
            select: { id: true, file_name: true, mime_type: true, size_bytes: true, created_at: true },
          },
          complaint_status_history: {
            orderBy: { created_at: "desc" },
            select: {
              id: true,
              previous_status: true,
              new_status: true,
              note: true,
              visible_to_reporter: true,
              created_at: true,
              admin_users: { select: { id: true, name: true, email: true } },
            },
          },
          complaint_messages: {
            orderBy: { created_at: "desc" },
            select: {
              id: true,
              content: true,
              visible_to_reporter: true,
              created_at: true,
              admin_users: { select: { id: true, name: true, email: true } },
            },
          },
        },
      }),
      prisma.admin_users.findMany({
        where: { status: AdminStatus.active, role: { in: MANAGE_ROLES } },
        orderBy: { name: "asc" },
        select: { id: true, name: true, email: true, role: true },
      }),
    ]);

    if (!complaint) {
      return NextResponse.json({ message: "Denúncia não encontrada." }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        id: complaint.id,
        protocol: complaint.protocol,
        isAnonymous: complaint.is_anonymous,
        contact: complaint.contact,
        category: complaint.category,
        categoryLabel: COMPLAINT_CATEGORY_LABELS[complaint.category],
        relationship: complaint.relationship,
        relationshipLabel: REPORTER_RELATIONSHIP_LABELS[complaint.relationship],
        occurrenceDate: complaint.occurrence_date?.toISOString() ?? null,
        location: complaint.location,
        involvedPeople: complaint.involved_people,
        description: complaint.description,
        witnesses: complaint.witnesses,
        status: complaint.status,
        priority: complaint.priority,
        assignedAdminId: complaint.assigned_admin_id,
        assignedAdmin: complaint.admin_users,
        createdAt: complaint.created_at.toISOString(),
        updatedAt: complaint.updated_at.toISOString(),
        closedAt: complaint.closed_at?.toISOString() ?? null,
        attachments: complaint.complaint_attachments.map((item) => ({
          id: item.id,
          fileName: item.file_name,
          mimeType: item.mime_type,
          sizeBytes: Number(item.size_bytes),
          createdAt: item.created_at.toISOString(),
        })),
        history: complaint.complaint_status_history.map((item) => ({
          id: item.id,
          previousStatus: item.previous_status,
          newStatus: item.new_status,
          note: item.note,
          visibleToReporter: item.visible_to_reporter,
          createdAt: item.created_at.toISOString(),
          changedBy: item.admin_users,
        })),
        messages: complaint.complaint_messages.map((item) => ({
          id: item.id,
          content: item.content,
          visibleToReporter: item.visible_to_reporter,
          createdAt: item.created_at.toISOString(),
          author: item.admin_users,
        })),
        assignableAdmins,
      },
    });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível carregar os detalhes da denúncia.");
  }
}

export async function PATCH(request: NextRequest, context: RouteContext<"/api/admin/denuncias/[id]">) {
  try {
    assertSameOrigin(request);
    const actor = await requireAdmin(request, { roles: MANAGE_ROLES });
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json({ message: "Denúncia inválida." }, { status: 400 });
    }

    const parsed = updateComplaintSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ message: "Revise os dados informados." }, { status: 400 });
    }

    const existing = await prisma.complaints.findUnique({
      where: { id },
      select: { id: true, status: true, priority: true, assigned_admin_id: true, closed_at: true },
    });
    if (!existing) {
      return NextResponse.json({ message: "Denúncia não encontrada." }, { status: 404 });
    }

    if (parsed.data.assignedAdminId) {
      const assignee = await prisma.admin_users.findFirst({
        where: { id: parsed.data.assignedAdminId, status: AdminStatus.active, role: { in: MANAGE_ROLES } },
        select: { id: true },
      });
      if (!assignee) {
        return NextResponse.json({ message: "Responsável inválido ou inativo." }, { status: 400 });
      }
    }

    const statusChanged = existing.status !== parsed.data.status;
    const isClosed = CLOSED_STATUSES.includes(parsed.data.status);
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.complaints.update({
        where: { id },
        data: {
          status: parsed.data.status,
          priority: parsed.data.priority,
          assigned_admin_id: parsed.data.assignedAdminId,
          updated_at: now,
          closed_at: isClosed ? (existing.closed_at ?? now) : null,
        },
      });

      if (statusChanged || parsed.data.note) {
        await tx.complaint_status_history.create({
          data: {
            complaint_id: id,
            previous_status: existing.status,
            new_status: parsed.data.status,
            note: parsed.data.note || null,
            visible_to_reporter: parsed.data.visibleToReporter,
            changed_by_id: actor.id,
          },
        });
      }
    });

    await writeAuditLog({
      actorId: actor.id,
      action: "COMPLAINT_UPDATED",
      entityType: "complaint",
      entityId: id,
      metadata: {
        previousStatus: existing.status,
        newStatus: parsed.data.status,
        previousPriority: existing.priority,
        newPriority: parsed.data.priority,
        assignedAdminId: parsed.data.assignedAdminId,
      },
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ message: "Denúncia atualizada com sucesso." });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível atualizar a denúncia.");
  }
}
