"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ResgateFormState } from "./actions";

type ResgateAction = (
  prevState: ResgateFormState,
  formData: FormData
) => Promise<ResgateFormState>;

interface ResgatarPontosFormProps {
  action: ResgateAction;
  saldoAtual: number;
}

export function ResgatarPontosForm({
  action,
  saldoAtual,
}: ResgatarPontosFormProps) {
  const [formKey, setFormKey] = useState(0);
  return (
    <ResgatarPontosFormInner
      key={formKey}
      action={action}
      saldoAtual={saldoAtual}
      onReset={() => setFormKey((k) => k + 1)}
    />
  );
}

const initialState: ResgateFormState = {};

function ResgatarPontosFormInner({
  action,
  saldoAtual,
  onReset,
}: ResgatarPontosFormProps & { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(action, initialState);

  if (state.success) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
        <p className="text-sm text-green-600 dark:text-green-400">
          Resgate registrado com sucesso.
        </p>
        <Button variant="secondary" onClick={onReset} className="self-start">
          Registrar outro resgate
        </Button>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="flex max-w-md flex-col gap-4 rounded-lg border border-zinc-200 p-6 dark:border-zinc-800"
    >
      <p className="text-sm text-zinc-500 dark:text-zinc-500">
        Saldo atual: {saldoAtual} pontos
      </p>

      <div>
        <label
          htmlFor="pontos"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Quantidade de pontos <span className="text-red-500">*</span>
        </label>
        <Input id="pontos" name="pontos" type="number" min={1} required />
      </div>

      <div>
        <label
          htmlFor="observacao"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Observação (opcional)
        </label>
        <Input
          id="observacao"
          name="observacao"
          placeholder="Ex: troca por produto"
        />
      </div>

      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Resgatando..." : "Resgatar"}
      </Button>
    </form>
  );
}
