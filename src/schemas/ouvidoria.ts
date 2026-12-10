import { z } from "zod";

export const ouvidoriaSchema = z
  .object({
    type: z.enum(["compliment", "complaint", "suggestion", "request"], {
      message: "Selecione o tipo de manifestação.",
    }),
    isAnonymous: z.boolean(),
    name: z.string().trim().max(160, "Informe no máximo 160 caracteres."),
    email: z.union([z.literal(""), z.email("Informe um e-mail válido.")]),
    phone: z.string().trim().max(32, "Informe no máximo 32 caracteres."),
    subject: z.string().trim().min(5, "Informe um assunto com pelo menos 5 caracteres.").max(160),
    message: z
      .string()
      .trim()
      .min(20, "Descreva a manifestação com pelo menos 20 caracteres.")
      .max(5000, "Informe no máximo 5.000 caracteres."),
    consent: z.boolean().refine((value) => value, { message: "Confirme a autorização para o tratamento dos dados." }),
  })
  .superRefine((data, context) => {
    if (!data.isAnonymous && data.name.length < 3) {
      context.addIssue({ code: "custom", path: ["name"], message: "Informe seu nome completo." });
    }
    if (!data.isAnonymous && !data.email) {
      context.addIssue({ code: "custom", path: ["email"], message: "Informe seu e-mail." });
    }
  });

export type OuvidoriaInput = z.infer<typeof ouvidoriaSchema>;

export const updateOuvidoriaSchema = z
  .object({
    status: z.enum(["received", "in_analysis", "answered", "archived"]).optional(),
    assignedAdminId: z.uuid().nullable().optional(),
    response: z.string().trim().max(5000, "A resposta deve ter no máximo 5.000 caracteres.").optional(),
    internalNotes: z.string().trim().max(5000, "A observação deve ter no máximo 5.000 caracteres.").optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "Informe ao menos uma alteração.");

export type UpdateOuvidoriaInput = z.infer<typeof updateOuvidoriaSchema>;
