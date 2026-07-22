"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { novaCompraManualSchema } from "@/lib/validations/compra";
import { resgatarPontosSchema } from "@/lib/validations/fidelidade";
import { calcularPontos } from "@/lib/fidelidade";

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
  const pontos = calcularPontos(valorTotal);

  await prisma.$transaction([
    prisma.compra.create({
      data: {
        clienteId,
        data: parsed.data.data,
        valorTotal,
        origem: "MANUAL",
        pontosGanhos: pontos,
        itens: {
          create: parsed.data.itens.map((item) => ({
            descricao: item.descricao,
            valor: item.valor,
            categoria: item.categoria,
          })),
        },
      },
    }),
    prisma.cliente.update({
      where: { id: clienteId },
      data: { pontosFidelidade: { increment: pontos } },
    }),
  ]);

  revalidatePath(`/clientes/${clienteId}`);
  return { success: true };
}

export interface ResgateFormState {
  error?: string;
  success?: boolean;
}

export async function resgatarPontos(
  clienteId: string,
  _prevState: ResgateFormState,
  formData: FormData
): Promise<ResgateFormState> {
  const parsed = resgatarPontosSchema.safeParse({
    pontos: formData.get("pontos"),
    observacao: formData.get("observacao"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const { pontos, observacao } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const resultado = await tx.cliente.updateMany({
        where: { id: clienteId, pontosFidelidade: { gte: pontos } },
        data: { pontosFidelidade: { decrement: pontos } },
      });

      if (resultado.count === 0) {
        throw new Error("SALDO_INSUFICIENTE");
      }

      await tx.resgatePontos.create({
        data: { clienteId, pontos, observacao },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SALDO_INSUFICIENTE") {
      return { error: "Saldo insuficiente para esse resgate." };
    }
    throw error;
  }

  revalidatePath(`/clientes/${clienteId}`);
  return { success: true };
}
