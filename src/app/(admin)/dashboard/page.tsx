export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Dashboard
      </h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Relatórios de vendas e clientes chegam numa próxima etapa. Por
        enquanto, use{" "}
        <a href="/importar" className="underline">
          Importar CSV
        </a>{" "}
        para trazer os dados do TicTag.
      </p>
    </div>
  );
}
