import Link from "next/link";
import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { associarCompra } from "./actions";

interface AssociarCompraPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    numeroPedido?: string;
    data?: string;
    erro?: string;
  }>;
}

export default async function AssociarCompraPage({
  params,
  searchParams,
}: AssociarCompraPageProps) {
  const { id } = await params;
  const { numeroPedido, data, erro } = await searchParams;

  const cliente = await prisma.cliente.findUnique({ where: { id } });
  if (!cliente) {
    notFound();
  }

  const where: Prisma.CompraWhereInput = { clienteId: null };
  if (numeroPedido) {
    where.numeroPedido = { contains: numeroPedido, mode: "insensitive" };
  }
  if (data) {
    where.data = {
      gte: new Date(`${data}T00:00:00`),
      lte: new Date(`${data}T23:59:59.999`),
    };
  }

  const buscou = Boolean(numeroPedido || data);
  const compras = buscou
    ? await prisma.compra.findMany({
        where,
        include: { itens: true },
        orderBy: { data: "desc" },
        take: 25,
      })
    : [];

  return (
    <div>
      <h1 className="mb-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Associar compra existente
      </h1>
      <p className="mb-6 text-zinc-600 dark:text-zinc-400">
        Vincular uma compra já importada (sem cliente) a{" "}
        <strong>{cliente.nome}</strong>.
      </p>

      {erro && (
        <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {erro === "ja-associada"
            ? "Essa compra já foi associada a outro cliente."
            : "Não foi possível associar a compra. Tente novamente."}
        </p>
      )}

      <form method="get" className="mb-6 flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="numeroPedido"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Número do pedido
          </label>
          <Input
            id="numeroPedido"
            name="numeroPedido"
            defaultValue={numeroPedido ?? ""}
          />
        </div>
        <div>
          <label
            htmlFor="data"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Data
          </label>
          <Input id="data" name="data" type="date" defaultValue={data ?? ""} />
        </div>
        <Button type="submit">Buscar</Button>
      </form>

      {buscou && compras.length === 0 && (
        <p className="text-zinc-600 dark:text-zinc-400">
          Nenhuma compra sem cliente encontrada para essa busca.
        </p>
      )}

      {compras.length > 0 && (
        <div className="flex flex-col gap-3">
          {compras.map((compra) => (
            <div
              key={compra.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <div className="text-sm">
                <p className="text-zinc-900 dark:text-zinc-50">
                  {compra.data.toLocaleDateString("pt-BR")} —{" "}
                  {formatCurrency(compra.valorTotal)}
                  {compra.numeroPedido && ` — Pedido ${compra.numeroPedido}`}
                </p>
                <p className="text-zinc-500 dark:text-zinc-500">
                  {compra.itens.map((item) => item.descricao).join(", ")}
                </p>
              </div>
              <form action={associarCompra}>
                <input type="hidden" name="compraId" value={compra.id} />
                <input type="hidden" name="clienteId" value={cliente.id} />
                <Button type="submit" variant="secondary">
                  Associar a este cliente
                </Button>
              </form>
            </div>
          ))}
        </div>
      )}

      <Link
        href={`/clientes/${cliente.id}`}
        className="mt-6 inline-block text-sm text-zinc-600 hover:underline dark:text-zinc-400"
      >
        Voltar para o cliente
      </Link>
    </div>
  );
}
