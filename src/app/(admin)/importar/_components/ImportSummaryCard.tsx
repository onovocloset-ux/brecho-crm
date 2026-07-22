interface ImportSummaryCardProps {
  totalLinhas: number;
  totalPedidos: number;
  novos: number;
  duplicados: number;
  linhasComErro: number;
}

export function ImportSummaryCard({
  totalLinhas,
  totalPedidos,
  novos,
  duplicados,
  linhasComErro,
}: ImportSummaryCardProps) {
  const stats = [
    { label: "Linhas no arquivo", value: totalLinhas },
    { label: "Pedidos identificados", value: totalPedidos },
    { label: "Novos", value: novos },
    { label: "Já importados (ignorados)", value: duplicados },
    { label: "Com erro", value: linhasComErro },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-md border border-zinc-200 p-4 text-center dark:border-zinc-800"
        >
          <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {stat.value}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  );
}
