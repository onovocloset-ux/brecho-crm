"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ClienteFormState } from "../actions";

export interface ClienteFormDefaultValues {
  nome?: string;
  telefone?: string;
  email?: string;
  dataNascimento?: string;
}

interface ClienteFormProps {
  action: (
    prevState: ClienteFormState,
    formData: FormData
  ) => Promise<ClienteFormState>;
  defaultValues?: ClienteFormDefaultValues;
  submitLabel?: string;
}

const initialState: ClienteFormState = {};

export function ClienteForm({
  action,
  defaultValues,
  submitLabel = "Salvar",
}: ClienteFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="flex max-w-md flex-col gap-4 rounded-lg border border-zinc-200 p-6 dark:border-zinc-800"
    >
      <div>
        <label
          htmlFor="nome"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Nome <span className="text-red-500">*</span>
        </label>
        <Input
          id="nome"
          name="nome"
          required
          defaultValue={defaultValues?.nome}
        />
      </div>

      <div>
        <label
          htmlFor="telefone"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Telefone
        </label>
        <Input
          id="telefone"
          name="telefone"
          defaultValue={defaultValues?.telefone}
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          E-mail
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          defaultValue={defaultValues?.email}
        />
      </div>

      <div>
        <label
          htmlFor="dataNascimento"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Data de nascimento
        </label>
        <Input
          id="dataNascimento"
          name="dataNascimento"
          type="date"
          defaultValue={defaultValues?.dataNascimento}
        />
      </div>

      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Salvando..." : submitLabel}
      </Button>
    </form>
  );
}
