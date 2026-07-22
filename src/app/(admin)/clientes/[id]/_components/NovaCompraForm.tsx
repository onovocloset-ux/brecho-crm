"use client";

import { useActionState, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toInputDate } from "@/lib/format";
import type { CompraFormState } from "./actions";

type CompraAction = (
  prevState: CompraFormState,
  formData: FormData
) => Promise<CompraFormState>;

interface NovaCompraFormProps {
  action: CompraAction;
}

export function NovaCompraForm({ action }: NovaCompraFormProps) {
  const [formKey, setFormKey] = useState(0);
  return (
    <NovaCompraFormInner
      key={formKey}
      action={action}
      onReset={() => setFormKey((k) => k + 1)}
    />
  );
}

const initialState: CompraFormState = {};

function NovaCompraFormInner({
  action,
  onReset,
}: NovaCompraFormProps & { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [rowIds, setRowIds] = useState<number[]>([0]);
  const nextId = useRef(1);

  function addRow() {
    setRowIds((rows) => [...rows, nextId.current++]);
  }

  function removeRow(id: number) {
    setRowIds((rows) =>
      rows.length > 1 ? rows.filter((r) => r !== id) : rows
    );
  }

  if (state.success) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
        <p className="text-sm text-green-600 dark:text-green-400">
          Compra registrada com sucesso.
        </p>
        <Button variant="secondary" onClick={onReset} className="self-start">
          Registrar outra compra
        </Button>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-lg border border-zinc-200 p-6 dark:border-zinc-800"
    >
      <div>
        <label
          htmlFor="data"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Data da compra <span className="text-red-500">*</span>
        </label>
        <Input
          id="data"
          name="data"
          type="date"
          required
          defaultValue={toInputDate(new Date())}
          className="max-w-xs"
        />
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Itens
        </p>
        {rowIds.map((id) => (
          <div key={id} className="grid grid-cols-[2fr_1fr_1fr_auto] gap-2">
            <Input name={`itens.${id}.descricao`} placeholder="Descrição" />
            <Input
              name={`itens.${id}.valor`}
              placeholder="Valor"
              inputMode="decimal"
            />
            <Input name={`itens.${id}.categoria`} placeholder="Categoria" />
            <Button
              type="button"
              variant="secondary"
              onClick={() => removeRow(id)}
            >
              Remover
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          onClick={addRow}
          className="self-start"
        >
          + Adicionar item
        </Button>
      </div>

      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Salvando..." : "Registrar compra"}
      </Button>
    </form>
  );
}
