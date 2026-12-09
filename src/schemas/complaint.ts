import { PROTOCOL_REGEX } from "@/constants/complaints";
import { z } from "zod";

export const complaintFormSchema = z.object({
  category: z.string().min(1, "Selecione o tipo de ocorrência."),
  relation: z.string().min(1, "Selecione sua relação com a empresa."),
  date: z.string(),
  location: z.string().max(255, "Informe no máximo 255 caracteres."),
  people: z.string().max(1000, "Informe no máximo 1.000 caracteres."),
  description: z.string().trim().min(30, "Descreva a ocorrência com pelo menos 30 caracteres."),
  witnesses: z.string().max(1000, "Informe no máximo 1.000 caracteres."),
  contact: z.string().max(255, "Informe no máximo 255 caracteres."),
  acceptedTerms: z.boolean().refine((value) => value, "Confirme a declaração para continuar."),
});

export type ComplaintFormValues = z.infer<typeof complaintFormSchema>;

export const complaintApiSchema = z.object({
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

export const trackingSchema = z.object({
  protocol: z
    .string()
    .trim()
    .toUpperCase()
    .regex(PROTOCOL_REGEX, "Use o formato VS-2026-000123."),
  password: z.string().trim().min(6, "A senha deve ter pelo menos 6 caracteres.").max(64),
});

export type TrackingFormValues = z.infer<typeof trackingSchema>;
