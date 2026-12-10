import { prisma } from "@/lib/prisma";
import { ouvidoriaSchema } from "@/schemas/ouvidoria";
import { randomInt } from "node:crypto";

async function generateProtocol() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const protocol = `OUV-${new Date().getFullYear()}-${randomInt(100000, 1000000)}`;
    const exists = await prisma.ouvidoria_manifestations.findUnique({ where: { protocol }, select: { id: true } });
    if (!exists) return protocol;
  }
  throw new Error("Não foi possível gerar um protocolo único.");
}

export async function POST(request: Request) {
  try {
    const parsed = ouvidoriaSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json(
        { message: "Revise os dados da manifestação.", errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const protocol = await generateProtocol();
    const manifestation = await prisma.ouvidoria_manifestations.create({
      data: {
        protocol,
        type: parsed.data.type,
        is_anonymous: parsed.data.isAnonymous,
        name: parsed.data.isAnonymous ? null : parsed.data.name,
        email: parsed.data.isAnonymous ? null : parsed.data.email,
        phone: parsed.data.isAnonymous ? null : parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
        consent_at: new Date(),
      },
      select: { protocol: true, created_at: true },
    });

    return Response.json(
      {
        message: "Manifestação registrada com sucesso.",
        data: { protocol: manifestation.protocol, createdAt: manifestation.created_at.toISOString() },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Falha ao registrar manifestação da Ouvidoria:", error);
    return Response.json({ message: "Não foi possível registrar a manifestação. Tente novamente." }, { status: 500 });
  }
}
