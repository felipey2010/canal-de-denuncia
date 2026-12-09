import { AuthError } from "@/lib/auth";
import { NextResponse } from "next/server";

export function handleAdminApiError(error: unknown, fallbackMessage: string) {
  if (error instanceof AuthError) {
    return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
  }

  return NextResponse.json({ message: fallbackMessage }, { status: 500 });
}
