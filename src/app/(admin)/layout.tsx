import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session.isLoggedIn) {
    redirect("/login");
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 px-6 py-3 dark:border-zinc-800">
        <nav className="flex items-center gap-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          <span className="font-semibold text-zinc-900 dark:text-zinc-50">
            CRM do Brechó
          </span>
          <Link href="/dashboard" className="hover:underline">
            Dashboard
          </Link>
          <Link href="/clientes" className="hover:underline">
            Clientes
          </Link>
          <Link href="/relatorios" className="hover:underline">
            Relatórios
          </Link>
          <Link href="/importar" className="hover:underline">
            Importar CSV
          </Link>
        </nav>
        <form action="/api/logout" method="post">
          <button
            type="submit"
            className="text-sm text-zinc-500 hover:underline dark:text-zinc-400"
          >
            Sair ({session.username})
          </button>
        </form>
      </header>
      <main className="flex flex-1 flex-col p-6">{children}</main>
    </div>
  );
}
