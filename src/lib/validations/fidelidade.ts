import { z } from "zod";

export const resgatarPontosSchema = z.object({
  pontos: z.coerce
    .number()
    .int()
    .positive("Informe uma quantidade de pontos válida."),
  observacao: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : undefined)),
});

export type ResgatarPontosInput = z.infer<typeof resgatarPontosSchema>;
