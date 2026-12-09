import { prisma } from "@/lib/prisma";
import { verifySecret } from "@/lib/server-secret";
import { z } from "zod";

const trackingSchema = z.object({
  protocol: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^VS-\d{4}-\d{6}$/),
  password: z.string().trim().min(6).max(64),
});

const statusLabels: Record<string, string> = {
  RECEIVED: "Recebida",
  TRIAGE: "Em triagem",
  IN_ANALYSIS: "Em análise",
  WAITING_INFO: "Aguardando informações",
  INVESTIGATING: "Em investigação",
  CONCLUDED: "Concluída",
  ARCHIVED: "Arquivada",
};

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = trackingSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json({ message: "Protocolo ou senha em formato inválido." }, { status: 400 });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { protocol: parsed.data.protocol },
      select: {
        protocol: true,
        accessPasswordHash: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        statusHistory: {
          where: { visibleToReporter: true },
          orderBy: { createdAt: "asc" },
          select: { id: true, newStatus: true, note: true, createdAt: true },
        },
      },
    });

    if (!complaint || !verifySecret(parsed.data.password, complaint.accessPasswordHash)) {
      return Response.json({ message: "Protocolo ou senha não encontrados." }, { status: 404 });
    }

    return Response.json({
      message: "Denúncia localizada.",
      data: {
        protocol: complaint.protocol,
        status: complaint.status,
        statusLabel: statusLabels[complaint.status],
        createdAt: complaint.createdAt.toISOString(),
        updatedAt: complaint.updatedAt.toISOString(),
        history: complaint.statusHistory.map((item) => ({
          id: item.id,
          status: item.newStatus,
          statusLabel: statusLabels[item.newStatus],
          note: item.note,
          createdAt: item.createdAt.toISOString(),
        })),
      },
    });
  } catch {
    return Response.json(
      { message: "Não foi possível consultar a denúncia. Tente novamente mais tarde." },
      { status: 500 },
    );
  }
}
