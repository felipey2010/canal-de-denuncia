import { prisma } from "@/lib/prisma";
import { generateAccessPassword, hashSecret } from "@/lib/server-secret";
import { ComplaintCategory, ReporterRelationship } from "@/generated/prisma/enums";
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
  "Assédio moral": ComplaintCategory.MORAL_HARASSMENT,
  "Assédio sexual": ComplaintCategory.SEXUAL_HARASSMENT,
  "Fraude ou corrupção": ComplaintCategory.FRAUD_OR_CORRUPTION,
  Discriminação: ComplaintCategory.DISCRIMINATION,
  "Conflito de interesses": ComplaintCategory.CONFLICT_OF_INTEREST,
  "Violação de política interna": ComplaintCategory.POLICY_VIOLATION,
  Outro: ComplaintCategory.OTHER,
};

const relationshipMap: Record<string, ReporterRelationship> = {
  "Colaborador(a)": ReporterRelationship.EMPLOYEE,
  "Ex-colaborador(a)": ReporterRelationship.FORMER_EMPLOYEE,
  "Fornecedor(a)": ReporterRelationship.SUPPLIER,
  Cliente: ReporterRelationship.CUSTOMER,
  "Terceiro(a)": ReporterRelationship.THIRD_PARTY,
  "Prefiro não informar": ReporterRelationship.NOT_INFORMED,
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

    const complaint = await prisma.complaint.create({
      data: {
        protocol,
        accessPasswordHash: hashSecret(accessPassword),
        isAnonymous: contact === null,
        contact,
        category,
        relationship,
        occurrenceDate: parsed.data.date ? new Date(`${parsed.data.date}T00:00:00.000Z`) : null,
        location: parsed.data.location.trim() || null,
        involvedPeople: parsed.data.people.trim() || null,
        description: parsed.data.description,
        witnesses: parsed.data.witnesses.trim() || null,
        statusHistory: {
          create: {
            newStatus: "RECEIVED",
            note: "Denúncia recebida pela plataforma.",
          },
        },
      },
      select: { protocol: true, createdAt: true },
    });

    return Response.json(
      {
        message: "Denúncia registrada com sucesso.",
        data: {
          protocol: complaint.protocol,
          password: accessPassword,
          createdAt: complaint.createdAt.toISOString(),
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
