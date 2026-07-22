import { prisma } from "@/lib/prisma";
import { formatCurrency, toInputDate } from "@/lib/format";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface RelatoriosPageProps {
  searchParams: Promise<{ de?: string; ate?: string }>;
}

function intervaloPadrao() {
  const agora = new Date();
  const inicio = new Date(agora.getFullYear(), agora.getMonth(), 1);
  const fim = new Date(
    agora.getFullYear(),
    agora.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );
  return { inicio, fim };
}

export default async function RelatoriosPage({
  searchParams,
}: RelatoriosPageProps) {
  const { de, ate } = await searchParams;
  const padrao = intervaloPadrao();

  const inicio = de ? new Date(`${de}T00:00:00`) : padrao.inicio;
  const fim = ate ? new Date(`${ate}T23:59:59.999`) : padrao.fim;

  const totais = await prisma.compra.aggregate({
    where: { data: { gte: inicio, lte: fim } },
    _sum: { valorTotal: true },
    _count: true,
  });

  const porCliente = await prisma.compra.groupBy({
    by: ["clienteId"],
    where: { data: { gte: inicio, lte: fim }, clienteId: { not: null } },
    _sum: { valorTotal: true },
    _count: { _all: true },
    orderBy: { _sum: { valorTotal: "desc" } },
    take: 10,
  });

  const clientes = await prisma.cliente.findMany({
    where: { id: { in: porCliente.map((p) => p.clienteId!) } },
  });
  const clientePorId = new Map(clientes.map((c) => [c.id, c]));

  const ranking = porCliente.map((linha) => ({
    clienteId: linha.clienteId!,
    cliente: clientePorId.get(linha.clienteId!),
    totalCompras: linha._count._all,
    totalGasto: linha._sum.valorTotal ?? 0,
  }));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Relatórios
      </h1>

      <form method="get" className="mb-6 flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="de"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            De
          </label>
          <Input id="de" name="de" type="date" defaultValue={de ?? toInputDate(padrao.inicio)} />
        </div>
        <div>
          <label
            htmlFor="ate"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Até
          </label>
          <Input id="ate" name="ate" type="date" defaultValue={ate ?? toInputDate(padrao.fim)} />
        </div>
        <Button type="submit">Filtrar</Button>
      </form>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-2">
        <div className="rounded-md border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {formatCurrency(totais._sum.valorTotal ?? 0)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Total vendido no período
          </p>
        </div>
        <div className="rounded-md border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {totais._count}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Pedidos no período
          </p>
        </div>
      </div>

      <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Clientes mais frequentes
      </h2>

      {ranking.length === 0 ? (
        <p className="text-zinc-600 dark:text-zinc-400">
          Nenhuma compra vinculada a um cliente neste período.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-3 py-2 font-medium text-zinc-700 dark:text-zinc-300">
                  Cliente
                </th>
                <th className="px-3 py-2 font-medium text-zinc-700 dark:text-zinc-300">
                  Compras
                </th>
                <th className="px-3 py-2 font-medium text-zinc-700 dark:text-zinc-300">
                  Total gasto
                </th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((linha) => (
                <tr
                  key={linha.clienteId}
                  className="border-t border-zinc-200 dark:border-zinc-800"
                >
                  <td className="px-3 py-2 text-zinc-900 dark:text-zinc-50">
                    {linha.cliente?.nome ?? "Cliente removido"}
                  </td>
                  <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                    {linha.totalCompras}
                  </td>
                  <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                    {formatCurrency(linha.totalGasto)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-500">
        Este ranking considera apenas compras já vinculadas a um cliente.
        Vendas importadas do TicTag sem cliente associado não entram nesta
        contagem até serem vinculadas manualmente em cada cliente.
      </p>
    </div>
  );
}
