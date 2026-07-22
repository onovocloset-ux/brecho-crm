import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { NovaCompraForm } from "./_components/NovaCompraForm";
import { ResgatarPontosForm } from "./_components/ResgatarPontosForm";
import { criarCompraManual, resgatarPontos } from "./_components/actions";

interface ClienteDetalhePageProps {
  params: Promise<{ id: string }>;
}

const origemLabel: Record<string, string> = {
  MANUAL: "Manual",
  IMPORTADO_TICTAG: "TicTag",
};

export default async function ClienteDetalhePage({
  params,
}: ClienteDetalhePageProps) {
  const { id } = await params;

  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: {
      compras: {
        include: { itens: true },
        orderBy: { data: "desc" },
      },
      resgates: {
        orderBy: { data: "desc" },
      },
    },
  });

  if (!cliente) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {cliente.nome}
          </h1>
          <Link href={`/clientes/${cliente.id}/editar`}>
            <Button variant="secondary">Editar</Button>
          </Link>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-zinc-600 dark:text-zinc-400 sm:grid-cols-4">
          <div>
            <dt className="font-medium text-zinc-500 dark:text-zinc-500">
              Telefone
            </dt>
            <dd>{cliente.telefone ?? "—"}</dd>
          </div>
          <div>
            <dt className="font-medium text-zinc-500 dark:text-zinc-500">
              E-mail
            </dt>
            <dd>{cliente.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="font-medium text-zinc-500 dark:text-zinc-500">
              Nascimento
            </dt>
            <dd>
              {cliente.dataNascimento
                ? cliente.dataNascimento.toLocaleDateString("pt-BR")
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-zinc-500 dark:text-zinc-500">
              Pontos de fidelidade
            </dt>
            <dd>{cliente.pontosFidelidade}</dd>
          </div>
        </dl>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Histórico de compras
          </h2>
          <Link
            href={`/clientes/${cliente.id}/associar-compra`}
            className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
          >
            Associar compra existente
          </Link>
        </div>

        {cliente.compras.length === 0 ? (
          <p className="text-zinc-600 dark:text-zinc-400">
            Nenhuma compra registrada ainda.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {cliente.compras.map((compra) => (
              <div
                key={compra.id}
                className="rounded-md border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-zinc-900 dark:text-zinc-50">
                    {compra.data.toLocaleDateString("pt-BR")}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {origemLabel[compra.origem] ?? compra.origem}
                  </span>
                  {compra.numeroPedido && (
                    <span className="text-zinc-500 dark:text-zinc-500">
                      Pedido {compra.numeroPedido}
                    </span>
                  )}
                  <span className="font-medium text-zinc-900 dark:text-zinc-50">
                    {formatCurrency(compra.valorTotal)}
                  </span>
                  {compra.pontosGanhos > 0 && (
                    <span className="text-xs text-green-600 dark:text-green-400">
                      +{compra.pontosGanhos} pontos
                    </span>
                  )}
                </div>
                <ul className="text-sm text-zinc-600 dark:text-zinc-400">
                  {compra.itens.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        {item.descricao}
                        {item.categoria ? ` (${item.categoria})` : ""}
                      </span>
                      <span>{formatCurrency(item.valor)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Resgatar pontos
        </h2>
        <ResgatarPontosForm
          action={resgatarPontos.bind(null, cliente.id)}
          saldoAtual={cliente.pontosFidelidade}
        />

        <h3 className="mt-6 mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Histórico de resgates
        </h3>
        {cliente.resgates.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Nenhum resgate registrado ainda.
          </p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
            {cliente.resgates.map((resgate) => (
              <li key={resgate.id} className="flex justify-between">
                <span>
                  {resgate.data.toLocaleDateString("pt-BR")}
                  {resgate.observacao ? ` — ${resgate.observacao}` : ""}
                </span>
                <span>-{resgate.pontos} pontos</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Registrar nova compra
        </h2>
        <NovaCompraForm action={criarCompraManual.bind(null, cliente.id)} />
      </div>
    </div>
  );
}
