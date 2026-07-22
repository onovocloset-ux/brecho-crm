"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { associarCompraSchema } from "@/lib/validations/compra";
import { calcularPontos } from "@/lib/fidelidade";

export async function associarCompra(formData: FormData) {
  const clienteId = String(formData.get("clienteId") ?? "");
  const parsed = associarCompraSchema.safeParse({
    compraId: formData.get("compraId"),
  });

  if (!clienteId || !parsed.success) {
    redirect(`/clientes/${clienteId}/associar-compra?erro=dados-invalidos`);
  }

  const { compraId } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const compra = await tx.compra.findFirst({
        where: { id: compraId, clienteId: null },
      });

      if (!compra) {
        throw new Error("JA_ASSOCIADA");
      }

      const pontos = calcularPontos(compra.valorTotal.toNumber());

      const resultado = await tx.compra.updateMany({
        where: { id: compraId, clienteId: null },
        data: { clienteId, pontosGanhos: pontos },
      });

      if (resultado.count === 0) {
        throw new Error("JA_ASSOCIADA");
      }

      await tx.cliente.update({
        where: { id: clienteId },
        data: { pontosFidelidade: { increment: pontos } },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "JA_ASSOCIADA") {
      redirect(`/clientes/${clienteId}/associar-compra?erro=ja-associada`);
    }
    throw error;
  }

  revalidatePath(`/clientes/${clienteId}`);
  redirect(`/clientes/${clienteId}`);
}
