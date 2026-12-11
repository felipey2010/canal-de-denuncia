import { GoogleDriveError, downloadGoogleDriveFile } from "@/lib/google-drive";
import { handleAdminApiError } from "@/lib/api-response";
import { writeAuditLog } from "@/lib/audit";
import { getRequestIp, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const maxDuration = 120;

export async function GET(
  request: NextRequest,
  context: RouteContext<"/api/admin/denuncias/[id]/anexos/[attachmentId]">,
) {
  try {
    const actor = await requireAdmin(request);
    const { id, attachmentId } = await context.params;
    if (!z.uuid().safeParse(id).success || !z.uuid().safeParse(attachmentId).success) {
      return NextResponse.json({ message: "Anexo inválido." }, { status: 400 });
    }

    const attachment = await prisma.complaint_attachments.findFirst({
      where: { id: attachmentId, complaint_id: id },
      select: { id: true, file_name: true, storage_key: true, mime_type: true },
    });
    if (!attachment) {
      return NextResponse.json({ message: "Anexo não encontrado." }, { status: 404 });
    }

    const driveResponse = await downloadGoogleDriveFile(attachment.storage_key);
    const preview = request.nextUrl.searchParams.get("mode") === "preview";
    await writeAuditLog({
      actorId: actor.id,
      action: preview ? "COMPLAINT_ATTACHMENT_VIEWED" : "COMPLAINT_ATTACHMENT_DOWNLOADED",
      entityType: "complaint_attachment",
      entityId: attachment.id,
      metadata: { complaintId: id, fileName: attachment.file_name },
      ipAddress: getRequestIp(request),
      userAgent: request.headers.get("user-agent"),
    });

    const safeAsciiName = attachment.file_name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\\r\n]/g, "_");
    const headers = new Headers({
      "Content-Type": attachment.mime_type,
      "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="${safeAsciiName}"; filename*=UTF-8''${encodeURIComponent(attachment.file_name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });
    const contentLength = driveResponse.headers.get("content-length");
    if (contentLength) headers.set("Content-Length", contentLength);
    return new NextResponse(driveResponse.body, { status: 200, headers });
  } catch (error) {
    if (error instanceof GoogleDriveError) {
      return NextResponse.json({ message: error.message }, { status: error.code === "CONFIGURATION" ? 503 : 502 });
    }
    return handleAdminApiError(error, "Não foi possível baixar o anexo.");
  }
}
