import { processPendingNotificationEmails } from "@/lib/notification-email-jobs";
import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

function isAuthorized(request: NextRequest) {
  const configuredSecret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");
  const suppliedSecret = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!configuredSecret || configuredSecret.length !== suppliedSecret.length) return false;
  return timingSafeEqual(Buffer.from(configuredSecret), Buffer.from(suppliedSecret));
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  const result = await processPendingNotificationEmails(20);
  return NextResponse.json({ message: "Fila de notificações processada.", data: result });
}

export const GET = POST;
