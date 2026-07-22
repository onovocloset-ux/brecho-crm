import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { toInputDate } from "@/lib/format";
import { ClienteForm } from "../../_components/ClienteForm";
import { updateCliente } from "../../actions";

interface EditarClientePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditarClientePage({
  params,
}: EditarClientePageProps) {
  const { id } = await params;
  const cliente = await prisma.cliente.findUnique({ where: { id } });

  if (!cliente) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Editar cliente
      </h1>
      <ClienteForm
        action={updateCliente.bind(null, id)}
        submitLabel="Salvar alterações"
        defaultValues={{
          nome: cliente.nome,
          telefone: cliente.telefone ?? undefined,
          email: cliente.email ?? undefined,
          dataNascimento: cliente.dataNascimento
            ? toInputDate(cliente.dataNascimento)
            : undefined,
        }}
      />
    </div>
  );
}
