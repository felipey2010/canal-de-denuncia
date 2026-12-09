import { COMPLAINT_CATEGORY_BY_LABEL, REPORTER_RELATIONSHIP_BY_LABEL } from "@/constants/complaints";
import { prisma } from "@/lib/prisma";
import { generateAccessPassword, hashSecret } from "@/lib/server-secret";
import { complaintApiSchema } from "@/schemas/complaint";
import { randomInt } from "node:crypto";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = complaintApiSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { message: "Revise os dados informados.", errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const category = COMPLAINT_CATEGORY_BY_LABEL[parsed.data.category];
    const relationship = REPORTER_RELATIONSHIP_BY_LABEL[parsed.data.relation];

    if (!category || !relationship) {
      return Response.json({ message: "Categoria ou vínculo inválido." }, { status: 400 });
    }

    const protocol = `VS-${new Date().getFullYear()}-${randomInt(100000, 1000000)}`;
    const accessPassword = generateAccessPassword();
    const contact = parsed.data.contact.trim() || null;

    const complaint = await prisma.complaints.create({
      data: {
        protocol,
        access_password_hash: hashSecret(accessPassword),
        is_anonymous: contact === null,
        contact,
        category,
        relationship,
        occurrence_date: parsed.data.date ? new Date(`${parsed.data.date}T00:00:00.000Z`) : null,
        location: parsed.data.location.trim() || null,
        involved_people: parsed.data.people.trim() || null,
        description: parsed.data.description,
        witnesses: parsed.data.witnesses.trim() || null,
        complaint_status_history: {
          create: {
            new_status: "received",
            note: "Denúncia recebida pela plataforma.",
          },
        },
      },
      select: { protocol: true, created_at: true },
    });

    return Response.json(
      {
        message: "Denúncia registrada com sucesso.",
        data: {
          protocol: complaint.protocol,
          password: accessPassword,
          createdAt: complaint.created_at.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch {
    return Response.json(
      { message: "Não foi possível registrar a denúncia. Tente novamente mais tarde." },
      { status: 500 },
    );
  }
}
