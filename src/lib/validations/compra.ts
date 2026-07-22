import { z } from "zod";
import { parseDateInput } from "@/lib/format";

export const itemManualSchema = z.object({
  descricao: z.string().trim().min(1, "Item sem descrição."),
  valor: z.coerce.number().positive("Valor deve ser maior que zero."),
  categoria: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() ? v.trim() : undefined)),
});

export const novaCompraManualSchema = z.object({
  data: z
    .string()
    .min(1, "Data é obrigatória.")
    .transform((v, ctx) => {
      const date = parseDateInput(v);
      if (Number.isNaN(date.getTime())) {
        ctx.addIssue({ code: "custom", message: "Data inválida." });
        return z.NEVER;
      }
      return date;
    }),
  itens: z.array(itemManualSchema).min(1, "Adicione ao menos um item."),
});

export type ItemManualInput = z.infer<typeof itemManualSchema>;
export type NovaCompraManualInput = z.infer<typeof novaCompraManualSchema>;

export const associarCompraSchema = z.object({
  compraId: z.string().min(1),
});
