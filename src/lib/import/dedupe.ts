import { prisma } from "@/lib/prisma";
import type { GroupedCompra } from "@/lib/validations/import";

export interface DedupeResult {
  novos: GroupedCompra[];
  duplicados: GroupedCompra[];
}

export async function partitionByDuplicates(
  grupos: GroupedCompra[]
): Promise<DedupeResult> {
  if (grupos.length === 0) {
    return { novos: [], duplicados: [] };
  }

  const existentes = await prisma.compra.findMany({
    where: {
      origem: "IMPORTADO_TICTAG",
      numeroPedido: { in: grupos.map((g) => g.numeroPedido) },
    },
    select: { numeroPedido: true },
  });

  const numerosExistentes = new Set(existentes.map((e) => e.numeroPedido));

  const novos: GroupedCompra[] = [];
  const duplicados: GroupedCompra[] = [];

  for (const grupo of grupos) {
    if (numerosExistentes.has(grupo.numeroPedido)) {
      duplicados.push(grupo);
    } else {
      novos.push(grupo);
    }
  }

  return { novos, duplicados };
}
