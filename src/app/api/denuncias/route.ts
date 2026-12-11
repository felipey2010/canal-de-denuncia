import {
  COMPLAINT_CATEGORY_BY_LABEL,
  COMPLAINT_CATEGORY_LABELS,
  REPORTER_RELATIONSHIP_BY_LABEL,
} from "@/constants/complaints";
import { admin_status as AdminStatus } from "@/generated/prisma/enums";
import { processPendingNotificationEmails } from "@/lib/notification-email-jobs";
import { prisma } from "@/lib/prisma";
import { generateAccessPassword, hashSecret } from "@/lib/server-secret";
import { complaintApiSchema } from "@/schemas/complaint";
import { randomInt } from "node:crypto";
import { after } from "next/server";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = complaintApiSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { message: "Revise os dados informados.", errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const category = COMPLAINT_CATEGORY_BY_LABEL[parsed.data.category];
    const relationship = REPORTER_RELATIONSHIP_BY_LABEL[parsed.data.relation];

    if (!category || !relationship) {
      return Response.json({ message: "Categoria ou vínculo inválido." }, { status: 400 });
    }

    const protocol = `VS-${new Date().getFullYear()}-${randomInt(100000, 1000000)}`;
    const accessPassword = generateAccessPassword();
    const contact = parsed.data.contact.trim() || null;
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.FRONTEND_URL)?.replace(/\/$/, "");

    const { complaint, administrators } = await prisma.$transaction(async (transaction) => {
      const createdComplaint = await transaction.complaints.create({
        data: {
          protocol,
          access_password_hash: hashSecret(accessPassword),
          is_anonymous: contact === null,
          contact,
          category,
          relationship,
          occurrence_date: parsed.data.date ? new Date(`${parsed.data.date}T00:00:00.000Z`) : null,
          location: parsed.data.location.trim() || null,
          involved_people: parsed.data.people.trim() || null,
          description: parsed.data.description,
          witnesses: parsed.data.witnesses.trim() || null,
          complaint_status_history: {
            create: {
              new_status: "received",
              note: "Denúncia recebida pela plataforma.",
            },
          },
        },
        select: { id: true, protocol: true, category: true, created_at: true },
      });

      const activeAdministrators = await transaction.admin_users.findMany({
        where: { status: AdminStatus.active },
        select: { id: true, name: true, email: true },
      });

      if (activeAdministrators.length > 0) {
        await Promise.all(
          activeAdministrators.map((administrator) => {
            const href = `/admin/denuncias/${createdComplaint.id}`;
            return transaction.admin_notifications.create({
              data: {
                admin_id: administrator.id,
                type: "complaint_created",
                title: "Nova denúncia recebida",
                message: `${createdComplaint.protocol} · ${COMPLAINT_CATEGORY_LABELS[createdComplaint.category]}`,
                href,
                entity_type: "complaint",
                entity_id: createdComplaint.id,
                notification_email_jobs: {
                  create: {
                    admin_id: administrator.id,
                    payload: {
                      name: administrator.name,
                      email: administrator.email,
                      protocol: createdComplaint.protocol,
                      category: COMPLAINT_CATEGORY_LABELS[createdComplaint.category],
                      createdAt: createdComplaint.created_at.toISOString(),
                      href: siteUrl ? `${siteUrl}${href}` : null,
                    },
                  },
                },
              },
            });
          }),
        );
      }

      await transaction.audit_logs.create({
        data: {
          action: "COMPLAINT_NOTIFICATIONS_CREATED",
          entity_type: "complaint",
          entity_id: createdComplaint.id,
          metadata: { inAppRecipients: activeAdministrators.length, emailJobs: activeAdministrators.length },
        },
      });

      return { complaint: createdComplaint, administrators: activeAdministrators };
    });

    after(async () => {
      await processPendingNotificationEmails(Math.max(administrators.length, 1));
    });

    return Response.json(
      {
        message: "Denúncia registrada com sucesso.",
        data: {
          protocol: complaint.protocol,
          password: accessPassword,
          createdAt: complaint.created_at.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch {
    return Response.json(
      { message: "Não foi possível registrar a denúncia. Tente novamente mais tarde." },
      { status: 500 },
    );
  }
}
