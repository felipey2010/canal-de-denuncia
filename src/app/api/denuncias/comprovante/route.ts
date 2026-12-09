import { complaint_category } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { createReceiptPdf } from "@/lib/receipt-pdf";
import { verifySecret } from "@/lib/server-secret";
import { z } from "zod";

const schema = z.object({
  protocol: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^VS-\d{4}-\d{6}$/),
  password: z.string().trim().min(6).max(64),
});

const categoryLabels: Record<complaint_category, string> = {
  moral_harassment: "Assédio moral",
  sexual_harassment: "Assédio sexual",
  fraud_or_corruption: "Fraude ou corrupção",
  discrimination: "Discriminação",
  conflict_of_interest: "Conflito de interesses",
  policy_violation: "Violação de política interna",
  other: "Outro",
};

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json({ message: "Dados do comprovante inválidos." }, { status: 400 });
    }

    const complaint = await prisma.complaints.findUnique({
      where: { protocol: parsed.data.protocol },
      select: { protocol: true, access_password_hash: true, category: true, created_at: true },
    });

    if (!complaint || !verifySecret(parsed.data.password, complaint.access_password_hash)) {
      return Response.json({ message: "Não foi possível validar os dados do comprovante." }, { status: 404 });
    }

    const pdf = await createReceiptPdf({
      protocol: complaint.protocol,
      password: parsed.data.password,
      category: categoryLabels[complaint.category],
      createdAt: complaint.created_at,
    });

    return new Response(Buffer.from(pdf), {
      headers: {
        "Cache-Control": "no-store, private",
        "Content-Disposition": `attachment; filename="comprovante-${complaint.protocol}.pdf"`,
        "Content-Type": "application/pdf",
      },
    });
  } catch (error) {
    console.error("Falha ao gerar comprovante em PDF:", error);
    return Response.json({ message: "Não foi possível gerar o comprovante." }, { status: 500 });
  }
}
