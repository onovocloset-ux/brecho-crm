import { z } from "zod";

export const columnMappingSchema = z.object({
  numeroPedido: z.string().min(1, "Mapeie a coluna do número do pedido."),
  data: z.string().min(1, "Mapeie a coluna da data."),
  descricao: z.string().min(1, "Mapeie a coluna de descrição do item."),
  valor: z.string().min(1, "Mapeie a coluna de valor do item."),
  categoria: z.string().optional(),
  valorTotal: z.string().optional(),
});

export type ColumnMapping = z.infer<typeof columnMappingSchema>;

export const groupedCompraSchema = z.object({
  numeroPedido: z.string().min(1),
  data: z.date({ error: "Data inválida." }),
  valorTotal: z.number().positive("Valor total deve ser maior que zero."),
  itens: z
    .array(
      z.object({
        descricao: z.string().min(1, "Item sem descrição."),
        valor: z.number(),
        categoria: z.string().optional(),
      })
    )
    .min(1, "Pedido sem itens."),
});

export type GroupedCompra = z.infer<typeof groupedCompraSchema>;
