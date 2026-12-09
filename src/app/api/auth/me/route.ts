import { handleAdminApiError } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request, { allowPasswordChangeRequired: true });
    return NextResponse.json({ data: admin });
  } catch (error) {
    return handleAdminApiError(error, "Não foi possível validar a sessão.");
  }
}
