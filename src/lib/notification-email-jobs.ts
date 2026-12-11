import "server-only";

import { writeAuditLog } from "@/lib/audit";
import { sendNewComplaintEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "node:crypto";
import { z } from "zod";

const complaintEmailPayloadSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  protocol: z.string().min(1),
  category: z.string().min(1),
  createdAt: z.string().datetime(),
  href: z.string().url().nullable(),
});

export async function processPendingNotificationEmails(limit = 20) {
  const now = new Date();
  const staleLock = new Date(now.getTime() - 5 * 60_000);

  await prisma.notification_email_jobs.updateMany({
    where: { status: "processing", locked_at: { lt: staleLock } },
    data: { status: "failed", locked_at: null, lock_token: null, next_attempt_at: now },
  });

  const candidates = await prisma.notification_email_jobs.findMany({
    where: {
      status: { in: ["pending", "failed"] },
      next_attempt_at: { lte: now },
      attempts: { lt: prisma.notification_email_jobs.fields.max_attempts },
    },
    orderBy: { next_attempt_at: "asc" },
    take: Math.min(Math.max(limit, 1), 50),
  });

  const results = await Promise.all(
    candidates.map(async (candidate) => {
      const lockToken = randomUUID();
      const claimed = await prisma.notification_email_jobs.updateMany({
        where: {
          id: candidate.id,
          status: { in: ["pending", "failed"] },
          lock_token: null,
        },
        data: { status: "processing", locked_at: new Date(), lock_token: lockToken },
      });
      if (claimed.count === 0) return "skipped" as const;

      const attempt = candidate.attempts + 1;
      try {
        const payload = complaintEmailPayloadSchema.parse(candidate.payload);
        await sendNewComplaintEmail({
          ...payload,
          createdAt: new Date(payload.createdAt),
          href: payload.href ?? undefined,
        });
        await prisma.$transaction([
          prisma.notification_email_jobs.update({
            where: { id: candidate.id },
            data: {
              status: "sent",
              attempts: attempt,
              sent_at: new Date(),
              locked_at: null,
              lock_token: null,
              last_error: null,
              updated_at: new Date(),
            },
          }),
          prisma.admin_notifications.update({
            where: { id: candidate.notification_id },
            data: { emailed_at: new Date(), email_error: null },
          }),
        ]);
        await writeAuditLog({
          action: "COMPLAINT_NOTIFICATION_EMAIL_SENT",
          entityType: "admin_notification",
          entityId: candidate.notification_id,
          metadata: { attempt },
        }).catch(() => undefined);
        return "sent" as const;
      } catch (error) {
        const message = (error instanceof Error ? error.message : "Falha desconhecida").slice(0, 1000);
        const exhausted = attempt >= candidate.max_attempts;
        const retryDelay = Math.min(60, 2 ** (attempt - 1)) * 60_000;
        await prisma.$transaction([
          prisma.notification_email_jobs.update({
            where: { id: candidate.id },
            data: {
              status: exhausted ? "dead" : "failed",
              attempts: attempt,
              next_attempt_at: new Date(Date.now() + retryDelay),
              locked_at: null,
              lock_token: null,
              last_error: message,
              updated_at: new Date(),
            },
          }),
          prisma.admin_notifications.update({
            where: { id: candidate.notification_id },
            data: { email_error: message },
          }),
        ]);
        await writeAuditLog({
          action: exhausted ? "COMPLAINT_NOTIFICATION_EMAIL_FAILED" : "COMPLAINT_NOTIFICATION_EMAIL_RETRY_SCHEDULED",
          entityType: "admin_notification",
          entityId: candidate.notification_id,
          metadata: { attempt, maxAttempts: candidate.max_attempts, error: message },
        }).catch(() => undefined);
        return "failed" as const;
      }
    }),
  );

  return {
    claimed: results.filter((result) => result !== "skipped").length,
    sent: results.filter((result) => result === "sent").length,
    failed: results.filter((result) => result === "failed").length,
  };
}
