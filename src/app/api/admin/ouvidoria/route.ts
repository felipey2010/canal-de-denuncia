import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const manifestations = await prisma.ouvidoria_manifestations.findMany({
      take: 200,
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({
      data: manifestations.map((item) => ({
        id: item.id,
        protocol: item.protocol,
        type: item.type,
        isAnonymous: item.is_anonymous,
        name: item.name,
        email: item.email,
        phone: item.phone,
        subject: item.subject,
        message: item.message,
        status: item.status,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
      })),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ message: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json({ message: "Não foi possível consultar as manifestações." }, { status: 500 });
  }
}
