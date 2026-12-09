import { AuthError, requireAdmin } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request, { allowPasswordChangeRequired: true });
    return NextResponse.json({ data: admin });
  } catch (error) {
    if (error instanceof AuthError)
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    return NextResponse.json({ message: "Não foi possível validar a sessão." }, { status: 500 });
  }
}
