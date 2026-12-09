import { prisma } from "@/lib/prisma";
import { generateAccessPassword, hashSecret } from "@/lib/server-secret";
import {
  complaint_category as ComplaintCategory,
  reporter_relationship as ReporterRelationship,
} from "@/generated/prisma/enums";
import { randomInt } from "node:crypto";
import { z } from "zod";

const complaintSchema = z.object({
  category: z.string().min(1),
  relation: z.string().min(1),
  date: z.string().optional().default(""),
  location: z.string().max(255).optional().default(""),
  people: z.string().max(1000).optional().default(""),
  description: z.string().trim().min(30).max(20_000),
  witnesses: z.string().max(1000).optional().default(""),
  contact: z.string().max(255).optional().default(""),
  acceptedTerms: z.literal(true),
});

const categoryMap: Record<string, ComplaintCategory> = {
  "Assédio moral": ComplaintCategory.moral_harassment,
  "Assédio sexual": ComplaintCategory.sexual_harassment,
  "Fraude ou corrupção": ComplaintCategory.fraud_or_corruption,
  Discriminação: ComplaintCategory.discrimination,
  "Conflito de interesses": ComplaintCategory.conflict_of_interest,
  "Violação de política interna": ComplaintCategory.policy_violation,
  Outro: ComplaintCategory.other,
};

const relationshipMap: Record<string, ReporterRelationship> = {
  "Colaborador(a)": ReporterRelationship.employee,
  "Ex-colaborador(a)": ReporterRelationship.former_employee,
  "Fornecedor(a)": ReporterRelationship.supplier,
  Cliente: ReporterRelationship.customer,
  "Terceiro(a)": ReporterRelationship.third_party,
  "Prefiro não informar": ReporterRelationship.not_informed,
};

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = complaintSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { message: "Revise os dados informados.", errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const category = categoryMap[parsed.data.category];
    const relationship = relationshipMap[parsed.data.relation];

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
