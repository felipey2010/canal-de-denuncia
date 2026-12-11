import {
  COMPLAINT_CATEGORY_BY_LABEL,
  COMPLAINT_CATEGORY_LABELS,
  REPORTER_RELATIONSHIP_BY_LABEL,
} from "@/constants/complaints";
import { admin_status as AdminStatus } from "@/generated/prisma/enums";
import { AttachmentValidationError, validateComplaintAttachments } from "@/lib/complaint-attachments";
import { deleteGoogleDriveFile, GoogleDriveError, uploadGoogleDriveFile } from "@/lib/google-drive";
import { processPendingNotificationEmails } from "@/lib/notification-email-jobs";
import { prisma } from "@/lib/prisma";
import { generateAccessPassword, hashSecret } from "@/lib/server-secret";
import { complaintApiSchema } from "@/schemas/complaint";
import { randomInt } from "node:crypto";
import { after } from "next/server";

export const maxDuration = 300;

export async function POST(request: Request) {
  const uploadedFileIds: string[] = [];
  try {
    const { body, files } = await parseComplaintRequest(request);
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
    const validatedAttachments = await validateComplaintAttachments(files);
    const uploadedAttachments: Array<{
      fileName: string;
      storageKey: string;
      mimeType: string;
      size: number;
      checksum: string;
    }> = [];

    for (const attachment of validatedAttachments) {
      const uploaded = await uploadGoogleDriveFile({
        fileName: attachment.fileName,
        mimeType: attachment.mimeType,
        bytes: attachment.bytes,
        protocol,
      });
      uploadedFileIds.push(uploaded.id);
      uploadedAttachments.push({
        fileName: attachment.fileName,
        storageKey: uploaded.id,
        mimeType: attachment.mimeType,
        size: attachment.size,
        checksum: attachment.checksum,
      });
    }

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

      if (uploadedAttachments.length > 0) {
        await transaction.complaint_attachments.createMany({
          data: uploadedAttachments.map((attachment) => ({
            complaint_id: createdComplaint.id,
            file_name: attachment.fileName,
            storage_key: attachment.storageKey,
            mime_type: attachment.mimeType,
            size_bytes: BigInt(attachment.size),
            checksum: attachment.checksum,
          })),
        });
      }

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
  } catch (error) {
    await Promise.all(uploadedFileIds.map((fileId) => deleteGoogleDriveFile(fileId)));
    if (error instanceof AttachmentValidationError) {
      return Response.json({ message: error.message }, { status: 400 });
    }
    if (error instanceof GoogleDriveError) {
      return Response.json({ message: error.message }, { status: error.code === "CONFIGURATION" ? 503 : 502 });
    }
    return Response.json(
      { message: "Não foi possível registrar a denúncia. Tente novamente mais tarde." },
      { status: 500 },
    );
  }
}

async function parseComplaintRequest(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return { body: (await request.json()) as unknown, files: [] as File[] };
  }

  const formData = await request.formData();
  const payload = formData.get("payload");
  if (typeof payload !== "string") {
    throw new AttachmentValidationError("Os dados da denúncia não foram informados corretamente.");
  }
  let body: unknown;
  try {
    body = JSON.parse(payload) as unknown;
  } catch {
    throw new AttachmentValidationError("Os dados da denúncia são inválidos.");
  }
  const files = formData.getAll("files").filter((entry): entry is File => entry instanceof File);
  return { body, files };
}
