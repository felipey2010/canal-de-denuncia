import { z } from "zod";

export const strongPasswordSchema = z
  .string()
  .min(12, "Use ao menos 12 caracteres.")
  .regex(/[a-z]/, "Inclua uma letra minúscula.")
  .regex(/[A-Z]/, "Inclua uma letra maiúscula.")
  .regex(/[0-9]/, "Inclua um número.")
  .regex(/[^A-Za-z0-9]/, "Inclua um caractere especial.");

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido.").trim().toLowerCase(),
  password: z.string().min(8, "Informe sua senha."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const changePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(8, "Informe a senha temporária."),
    newPassword: strongPasswordSchema,
    confirmation: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmation, {
    message: "As senhas não coincidem.",
    path: ["confirmation"],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;

export const changePasswordApiSchema = z.object({
  currentPassword: z.string().min(8),
  newPassword: strongPasswordSchema,
});
