import "server-only";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth-constants";
import { prisma } from "@/lib/prisma";
import { admin_role as AdminRole, admin_status as AdminStatus } from "@/generated/prisma/enums";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { jwtVerify, SignJWT } from "jose";
import { cache } from "react";

export { ACCESS_COOKIE, REFRESH_COOKIE };

type AccessPayload = {
  sub: string;
  sid: string;
  role: AdminRole;
};

export class AuthError extends Error {
  constructor(
    message: string,
    public status = 401,
    public code = "UNAUTHORIZED",
  ) {
    super(message);
  }
}

function secret() {
  const value = process.env.AUTH_JWT_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_JWT_SECRET deve possuir pelo menos 32 caracteres.");
  return new TextEncoder().encode(value);
}

function accessTokenMinutes() {
  return Number(process.env.AUTH_ACCESS_TOKEN_MINUTES || 15);
}

function refreshTokenDays() {
  return Number(process.env.AUTH_REFRESH_TOKEN_DAYS || 7);
}

export function hashRefreshToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function generateTemporaryPassword() {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const special = "!@#$%&*";
  const all = upper + lower + digits + special;
  const pick = (chars: string) => chars[randomBytes(1)[0] % chars.length];
  const required = [pick(upper), pick(lower), pick(digits), pick(special)];
  while (required.length < 16) required.push(pick(all));
  return required.sort(() => randomBytes(1)[0] - 128).join("");
}

export async function signAccessToken(payload: AccessPayload) {
  return new SignJWT({ sid: payload.sid, role: payload.role })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${accessTokenMinutes()}m`)
    .setIssuer("voz-segura")
    .setAudience("voz-segura-admin")
    .sign(secret());
}

async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, secret(), {
    algorithms: ["HS256"],
    issuer: "voz-segura",
    audience: "voz-segura-admin",
  });
  if (!payload.sub || typeof payload.sid !== "string") throw new AuthError("Token inválido.");
  return { sub: payload.sub, sid: payload.sid };
}

export async function createAdminSession(admin: { id: string; role: AdminRole }, request: NextRequest) {
  const refreshToken = randomBytes(48).toString("base64url");
  const expiresAt = new Date(Date.now() + refreshTokenDays() * 86_400_000);
  const session = await prisma.admin_sessions.create({
    data: {
      admin_id: admin.id,
      refresh_token_hash: hashRefreshToken(refreshToken),
      ip_address: getRequestIp(request),
      user_agent: request.headers.get("user-agent"),
      expires_at: expiresAt,
    },
    select: { id: true },
  });
  const accessToken = await signAccessToken({ sub: admin.id, sid: session.id, role: admin.role });
  return { accessToken, refreshToken, expiresAt };
}

export async function refreshAdminSession(refreshToken: string, request: NextRequest) {
  const session = await prisma.admin_sessions.findUnique({
    where: { refresh_token_hash: hashRefreshToken(refreshToken) },
    select: {
      id: true,
      expires_at: true,
      revoked_at: true,
      admin_users: {
        select: { id: true, name: true, email: true, role: true, status: true, must_change_password: true },
      },
    },
  });
  if (
    !session ||
    session.revoked_at ||
    session.expires_at <= new Date() ||
    session.admin_users.status !== AdminStatus.active
  ) {
    throw new AuthError("Sessão inválida ou expirada.");
  }

  const nextRefreshToken = randomBytes(48).toString("base64url");
  await prisma.admin_sessions.update({
    where: { id: session.id },
    data: {
      refresh_token_hash: hashRefreshToken(nextRefreshToken),
      ip_address: getRequestIp(request),
      user_agent: request.headers.get("user-agent"),
    },
  });
  const accessToken = await signAccessToken({
    sub: session.admin_users.id,
    sid: session.id,
    role: session.admin_users.role,
  });

  return {
    tokens: { accessToken, refreshToken: nextRefreshToken, expiresAt: session.expires_at },
    user: {
      id: session.admin_users.id,
      name: session.admin_users.name,
      email: session.admin_users.email,
      role: session.admin_users.role,
      mustChangePassword: session.admin_users.must_change_password,
    },
    sessionId: session.id,
  };
}

export function setAuthCookies(
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string; expiresAt: Date },
) {
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: accessTokenMinutes() * 60,
  });
  response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    expires: tokens.expiresAt,
  });
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  response.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  response.headers.append("Set-Cookie", `${REFRESH_COOKIE}=; Path=/api/auth; Max-Age=0; HttpOnly; SameSite=Strict`);
}

export function getRequestIp(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || null;
}

export function assertSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const originHost = new URL(origin).host;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host || originHost !== host) throw new AuthError("Origem da requisição inválida.", 403, "INVALID_ORIGIN");
}

async function resolveAdmin(token: string, allowPasswordChangeRequired: boolean) {
  let payload: { sub: string; sid: string };
  try {
    payload = await verifyAccessToken(token);
  } catch {
    throw new AuthError("Sessão inválida ou expirada.");
  }
  const session = await prisma.admin_sessions.findFirst({
    where: { id: payload.sid, admin_id: payload.sub, revoked_at: null, expires_at: { gt: new Date() } },
    select: {
      id: true,
      admin_users: {
        select: { id: true, name: true, email: true, role: true, status: true, must_change_password: true },
      },
    },
  });
  if (!session || session.admin_users.status !== AdminStatus.active) throw new AuthError("Sessão não autorizada.");
  if (session.admin_users.must_change_password && !allowPasswordChangeRequired) {
    throw new AuthError("A troca de senha é obrigatória.", 403, "PASSWORD_CHANGE_REQUIRED");
  }
  return {
    id: session.admin_users.id,
    name: session.admin_users.name,
    email: session.admin_users.email,
    role: session.admin_users.role,
    status: session.admin_users.status,
    mustChangePassword: session.admin_users.must_change_password,
    sessionId: session.id,
  };
}

export async function requireAdmin(
  request: NextRequest,
  options: { roles?: AdminRole[]; allowPasswordChangeRequired?: boolean } = {},
) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : request.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) throw new AuthError("Autenticação necessária.");
  const admin = await resolveAdmin(token, options.allowPasswordChangeRequired ?? false);
  if (options.roles && !options.roles.includes(admin.role)) {
    throw new AuthError("Você não possui permissão para esta ação.", 403, "FORBIDDEN");
  }
  return admin;
}

export const getCurrentAdmin = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  try {
    return await resolveAdmin(token, true);
  } catch {
    return null;
  }
});
