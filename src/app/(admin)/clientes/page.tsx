import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface ClientesPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function ClientesPage({
  searchParams,
}: ClientesPageProps) {
  const { q } = await searchParams;

  const clientes = await prisma.cliente.findMany({
    where: q
      ? {
          OR: [
            { nome: { contains: q, mode: "insensitive" } },
            { telefone: { contains: q } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { nome: "asc" },
    take: 100,
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Clientes
        </h1>
        <Link href="/clientes/novo">
          <Button>Novo cliente</Button>
        </Link>
      </div>

      <form method="get" className="mb-6 flex max-w-sm gap-2">
        <Input
          name="q"
          placeholder="Buscar por nome, telefone ou e-mail"
          defaultValue={q ?? ""}
        />
        <Button type="submit" variant="secondary">
          Buscar
        </Button>
      </form>

      {clientes.length === 0 ? (
        <p className="text-zinc-600 dark:text-zinc-400">
          {q
            ? "Nenhum cliente encontrado para essa busca."
            : "Nenhum cliente cadastrado ainda."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-3 py-2 font-medium text-zinc-700 dark:text-zinc-300">
                  Nome
                </th>
                <th className="px-3 py-2 font-medium text-zinc-700 dark:text-zinc-300">
                  Telefone
                </th>
                <th className="px-3 py-2 font-medium text-zinc-700 dark:text-zinc-300">
                  E-mail
                </th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr
                  key={cliente.id}
                  className="border-t border-zinc-200 dark:border-zinc-800"
                >
                  <td className="px-3 py-2">
                    <Link
                      href={`/clientes/${cliente.id}`}
                      className="text-zinc-900 hover:underline dark:text-zinc-50"
                    >
                      {cliente.nome}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                    {cliente.telefone ?? "—"}
                  </td>
                  <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                    {cliente.email ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
