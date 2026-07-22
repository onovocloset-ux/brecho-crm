import Link from "next/link";

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Dashboard
      </h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Use{" "}
        <Link href="/clientes" className="underline">
          Clientes
        </Link>{" "}
        para cadastrar clientes e ver o histórico de compras,{" "}
        <Link href="/relatorios" className="underline">
          Relatórios
        </Link>{" "}
        para acompanhar vendas, ou{" "}
        <Link href="/importar" className="underline">
          Importar CSV
        </Link>{" "}
        para trazer os dados do TicTag.
      </p>
    </div>
  );
}
