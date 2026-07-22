import { ImportWizard } from "./_components/ImportWizard";

export default function ImportarPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Importar CSV do TicTag
      </h1>
      <p className="mt-2 mb-6 text-zinc-600 dark:text-zinc-400">
        Envie o arquivo exportado do TicTag. Pedidos já importados
        anteriormente são identificados automaticamente e ignorados.
      </p>
      <ImportWizard />
    </div>
  );
}
