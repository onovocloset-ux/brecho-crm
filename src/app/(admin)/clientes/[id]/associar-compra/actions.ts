"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { associarCompraSchema } from "@/lib/validations/compra";

export async function associarCompra(formData: FormData) {
  const clienteId = String(formData.get("clienteId") ?? "");
  const parsed = associarCompraSchema.safeParse({
    compraId: formData.get("compraId"),
  });

  if (!clienteId || !parsed.success) {
    redirect(`/clientes/${clienteId}/associar-compra?erro=dados-invalidos`);
  }

  await prisma.compra.updateMany({
    where: { id: parsed.data.compraId, clienteId: null },
    data: { clienteId },
  });

  revalidatePath(`/clientes/${clienteId}`);
  redirect(`/clientes/${clienteId}`);
}
