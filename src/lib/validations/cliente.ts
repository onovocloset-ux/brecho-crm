import { z } from "zod";
import { parseDateInput } from "@/lib/format";

export const clienteSchema = z.object({
  nome: z.string().trim().min(1, "Nome é obrigatório."),
  telefone: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  email: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : null))
    .refine(
      (v) => v === null || z.email().safeParse(v).success,
      "E-mail inválido."
    ),
  dataNascimento: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() ? parseDateInput(v.trim()) : null)),
});

export type ClienteInput = z.infer<typeof clienteSchema>;
