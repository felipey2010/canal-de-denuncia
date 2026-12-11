import "server-only";

import { ALLOWED_ATTACHMENT_TYPES, ATTACHMENT_LIMITS } from "@/constants/attachments";
import { createHash } from "node:crypto";

export type ValidatedAttachment = {
  fileName: string;
  mimeType: string;
  size: number;
  bytes: Uint8Array;
  checksum: string;
};

export class AttachmentValidationError extends Error {}

export async function validateComplaintAttachments(files: File[]) {
  if (files.length > ATTACHMENT_LIMITS.maxFiles) {
    throw new AttachmentValidationError(`Envie no máximo ${ATTACHMENT_LIMITS.maxFiles} arquivos.`);
  }
  const totalBytes = files.reduce((total, file) => total + file.size, 0);
  if (totalBytes > ATTACHMENT_LIMITS.maxTotalBytes) {
    throw new AttachmentValidationError("O tamanho total dos anexos não pode ultrapassar 50 MB.");
  }

  return Promise.all(
    files.map(async (file): Promise<ValidatedAttachment> => {
      if (file.size === 0) throw new AttachmentValidationError(`O arquivo “${file.name}” está vazio.`);
      if (file.size > ATTACHMENT_LIMITS.maxFileBytes) {
        throw new AttachmentValidationError(`O arquivo “${file.name}” ultrapassa 20 MB.`);
      }
      if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type as (typeof ALLOWED_ATTACHMENT_TYPES)[number])) {
        throw new AttachmentValidationError(`O formato do arquivo “${file.name}” não é permitido.`);
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!matchesFileSignature(file.type, bytes)) {
        throw new AttachmentValidationError(
          `O conteúdo do arquivo “${file.name}” não corresponde ao formato informado.`,
        );
      }
      const fileName = sanitizeOriginalName(file.name);
      return {
        fileName,
        mimeType: file.type,
        size: file.size,
        bytes,
        checksum: `sha256:${createHash("sha256").update(bytes).digest("hex")}`,
      };
    }),
  );
}

function sanitizeOriginalName(value: string) {
  const name =
    value
      .split(/[\\/]/)
      .pop()
      ?.normalize("NFC")
      .replace(/[\u0000-\u001f]/g, "") || "anexo";
  return name.slice(0, 255);
}

function matchesFileSignature(mimeType: string, bytes: Uint8Array) {
  const ascii = (start: number, length: number) => Buffer.from(bytes.subarray(start, start + length)).toString("ascii");
  const starts = (...values: number[]) => values.every((value, index) => bytes[index] === value);
  switch (mimeType) {
    case "application/pdf":
      return ascii(0, 5) === "%PDF-";
    case "image/jpeg":
      return starts(0xff, 0xd8, 0xff);
    case "image/png":
      return starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP";
    case "audio/mpeg":
      return ascii(0, 3) === "ID3" || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
    case "audio/wav":
      return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WAVE";
    case "audio/ogg":
      return ascii(0, 4) === "OggS";
    case "audio/mp4":
    case "video/mp4":
    case "video/quicktime":
      return ascii(4, 4) === "ftyp";
    case "video/webm":
      return starts(0x1a, 0x45, 0xdf, 0xa3);
    default:
      return false;
  }
}
