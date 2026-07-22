import { ClienteForm } from "../_components/ClienteForm";
import { createCliente } from "../actions";

export default function NovoClientePage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Novo cliente
      </h1>
      <ClienteForm action={createCliente} submitLabel="Cadastrar" />
    </div>
  );
}
