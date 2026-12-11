import "server-only";

import { randomUUID } from "node:crypto";

type DriveConfiguration = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  folderId: string;
};

type DriveUpload = {
  id: string;
  name: string;
};

let cachedAccessToken: { value: string; expiresAt: number } | null = null;

export class GoogleDriveError extends Error {
  readonly code: "CONFIGURATION" | "AUTHENTICATION" | "UPLOAD" | "DOWNLOAD" | "DELETE";

  constructor(message: string, code: "CONFIGURATION" | "AUTHENTICATION" | "UPLOAD" | "DOWNLOAD" | "DELETE") {
    super(message);
    this.code = code;
  }
}

function getConfiguration(): DriveConfiguration {
  const configuration = {
    clientId: process.env.GOOGLE_DRIVE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_DRIVE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
    folderId: process.env.GOOGLE_DRIVE_FOLDER_ID,
  };
  if (
    !configuration.clientId ||
    !configuration.clientSecret ||
    !configuration.refreshToken ||
    !configuration.folderId
  ) {
    throw new GoogleDriveError("O armazenamento de anexos não está configurado.", "CONFIGURATION");
  }
  return configuration as DriveConfiguration;
}

async function getAccessToken() {
  if (cachedAccessToken && cachedAccessToken.expiresAt > Date.now() + 60_000) return cachedAccessToken.value;
  const configuration = getConfiguration();
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: configuration.clientId,
      client_secret: configuration.clientSecret,
      refresh_token: configuration.refreshToken,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new GoogleDriveError("Não foi possível autenticar o armazenamento de anexos.", "AUTHENTICATION");
  }
  const payload = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!payload.access_token) {
    throw new GoogleDriveError("O Google Drive não retornou um token de acesso.", "AUTHENTICATION");
  }
  cachedAccessToken = {
    value: payload.access_token,
    expiresAt: Date.now() + (payload.expires_in ?? 3600) * 1000,
  };
  return payload.access_token;
}

export async function uploadGoogleDriveFile(input: {
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
  protocol: string;
}) {
  const configuration = getConfiguration();
  const accessToken = await getAccessToken();
  const boundary = `voz-segura-${randomUUID()}`;
  const metadata = JSON.stringify({
    name: `${input.protocol}-${randomUUID()}-${sanitizeDriveName(input.fileName)}`,
    parents: [configuration.folderId],
    appProperties: { protocol: input.protocol, source: "voz-segura" },
  });
  const prefix = Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
      `--${boundary}\r\nContent-Type: ${input.mimeType}\r\n\r\n`,
  );
  const suffix = Buffer.from(`\r\n--${boundary}--`);
  const body = Buffer.concat([prefix, Buffer.from(input.bytes), suffix]);
  const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
      "Content-Length": String(body.byteLength),
    },
    body,
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) {
    throw new GoogleDriveError("Não foi possível enviar um anexo ao Google Drive.", "UPLOAD");
  }
  const uploaded = (await response.json()) as Partial<DriveUpload>;
  if (!uploaded.id || !uploaded.name) {
    throw new GoogleDriveError("O Google Drive não confirmou o envio do anexo.", "UPLOAD");
  }
  return uploaded as DriveUpload;
}

export async function downloadGoogleDriveFile(fileId: string) {
  const accessToken = await getAccessToken();
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok || !response.body) {
    throw new GoogleDriveError("Não foi possível baixar o anexo do Google Drive.", "DOWNLOAD");
  }
  return response;
}

export async function deleteGoogleDriveFile(fileId: string) {
  try {
    const accessToken = await getAccessToken();
    const response = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok && response.status !== 404) {
      throw new GoogleDriveError("Não foi possível remover o anexo do Google Drive.", "DELETE");
    }
    return true;
  } catch {
    // Cleanup is best-effort. Failed removals remain private in the configured folder.
    return false;
  }
}

function sanitizeDriveName(value: string) {
  return value
    .normalize("NFC")
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .slice(0, 180);
}
