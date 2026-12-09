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
  received: "Recebida",
  triage: "Em triagem",
  in_analysis: "Em análise",
  waiting_info: "Aguardando informações",
  investigating: "Em investigação",
  concluded: "Concluída",
  archived: "Arquivada",
};

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = trackingSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json({ message: "Protocolo ou senha em formato inválido." }, { status: 400 });
    }

    const complaint = await prisma.complaints.findUnique({
      where: { protocol: parsed.data.protocol },
      select: {
        protocol: true,
        access_password_hash: true,
        status: true,
        created_at: true,
        updated_at: true,
        complaint_status_history: {
          where: { visible_to_reporter: true },
          orderBy: { created_at: "asc" },
          select: { id: true, new_status: true, note: true, created_at: true },
        },
      },
    });

    if (!complaint || !verifySecret(parsed.data.password, complaint.access_password_hash)) {
      return Response.json({ message: "Protocolo ou senha não encontrados." }, { status: 404 });
    }

    return Response.json({
      message: "Denúncia localizada.",
      data: {
        protocol: complaint.protocol,
        status: complaint.status,
        statusLabel: statusLabels[complaint.status],
        createdAt: complaint.created_at.toISOString(),
        updatedAt: complaint.updated_at.toISOString(),
        history: complaint.complaint_status_history.map((item) => ({
          id: item.id,
          status: item.new_status,
          statusLabel: statusLabels[item.new_status],
          note: item.note,
          createdAt: item.created_at.toISOString(),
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
