"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { novaCompraManualSchema } from "@/lib/validations/compra";

export interface CompraFormState {
  error?: string;
  success?: boolean;
}

export async function criarCompraManual(
  clienteId: string,
  _prevState: CompraFormState,
  formData: FormData
): Promise<CompraFormState> {
  const itensPorLinha = new Map<string, Record<string, string>>();

  for (const [key, value] of formData.entries()) {
    const match = key.match(/^itens\.([^.]+)\.(descricao|valor|categoria)$/);
    if (!match) continue;
    const [, linhaId, campo] = match;
    itensPorLinha.set(linhaId, {
      ...itensPorLinha.get(linhaId),
      [campo]: String(value),
    });
  }

  const itensCandidatos = [...itensPorLinha.values()].filter(
    (item) => item.descricao?.trim() || item.valor?.trim()
  );

  const parsed = novaCompraManualSchema.safeParse({
    data: formData.get("data"),
    itens: itensCandidatos,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const valorTotal = parsed.data.itens.reduce(
    (soma, item) => soma + item.valor,
    0
  );

  await prisma.compra.create({
    data: {
      clienteId,
      data: parsed.data.data,
      valorTotal,
      origem: "MANUAL",
      itens: {
        create: parsed.data.itens.map((item) => ({
          descricao: item.descricao,
          valor: item.valor,
          categoria: item.categoria,
        })),
      },
    },
  });

  revalidatePath(`/clientes/${clienteId}`);
  return { success: true };
}
