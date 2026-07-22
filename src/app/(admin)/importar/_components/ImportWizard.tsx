"use client";

import { useState } from "react";
import { parseFile } from "@/lib/import/parseFile";
import { TARGET_FIELDS, type ColumnMapping } from "@/lib/import/fields";
import { Button } from "@/components/ui/Button";
import { FileDropzone } from "./FileDropzone";
import { ColumnMappingForm } from "./ColumnMappingForm";
import { ImportPreviewTable } from "./ImportPreviewTable";
import { ImportSummaryCard } from "./ImportSummaryCard";

type Step = "upload" | "mapping" | "preview" | "done";

interface PreviewResult {
  totalLinhas: number;
  totalPedidos: number;
  novos: number;
  duplicados: number;
  linhasComErro: number;
  amostraErros: { linha: number; mensagem: string }[];
}

interface CommitResult {
  totalLinhas: number;
  totalPedidos: number;
  criados: number;
  duplicados: number;
  linhasComErro: number;
}

async function parseJsonSafely(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      "Sessão expirada ou resposta inesperada do servidor. Recarregue a página e faça login novamente."
    );
  }
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error ?? "Erro ao processar a importação.");
  }
  return body;
}

export function ImportWizard() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [commit, setCommit] = useState<CommitResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelected(selected: File) {
    setError(null);
    setLoading(true);
    try {
      const parsed = await parseFile(selected);
      setFile(selected);
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      setMapping({});
      setStep("mapping");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao ler o arquivo.");
    } finally {
      setLoading(false);
    }
  }

  const camposObrigatoriosPreenchidos = TARGET_FIELDS.filter(
    (f) => f.required
  ).every((f) => Boolean(mapping[f.field]));

  async function handleContinuarParaPreview() {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("mapping", JSON.stringify(mapping));

      const response = await fetch("/api/import/preview", {
        method: "POST",
        body: formData,
      });
      const body = await parseJsonSafely(response);
      setPreview(body);
      setStep("preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao gerar preview.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmarImportacao() {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("mapping", JSON.stringify(mapping));

      const response = await fetch("/api/import/commit", {
        method: "POST",
        body: formData,
      });
      const body = await parseJsonSafely(response);
      setCommit(body);
      setStep("done");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Falha ao confirmar a importação."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReiniciar() {
    setStep("upload");
    setFile(null);
    setHeaders([]);
    setRows([]);
    setMapping({});
    setPreview(null);
    setCommit(null);
    setError(null);
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      {error && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      {step === "upload" && <FileDropzone onFileSelected={handleFileSelected} />}

      {step === "mapping" && (
        <>
          <ImportPreviewTable headers={headers} rows={rows} />
          <ColumnMappingForm
            headers={headers}
            mapping={mapping}
            onChange={setMapping}
          />
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleReiniciar}>
              Escolher outro arquivo
            </Button>
            <Button
              onClick={handleContinuarParaPreview}
              disabled={!camposObrigatoriosPreenchidos || loading}
            >
              {loading ? "Processando..." : "Ver preview"}
            </Button>
          </div>
        </>
      )}

      {step === "preview" && preview && (
        <>
          <ImportSummaryCard {...preview} />
          {preview.amostraErros.length > 0 && (
            <div className="rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <p className="font-medium">Algumas linhas tiveram erro:</p>
              <ul className="mt-1 list-disc pl-5">
                {preview.amostraErros.map((e, i) => (
                  <li key={i}>
                    {e.linha > 0 ? `Linha ${e.linha}: ` : ""}
                    {e.mensagem}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleReiniciar}>
              Cancelar
            </Button>
            <Button onClick={handleConfirmarImportacao} disabled={loading}>
              {loading ? "Importando..." : "Confirmar importação"}
            </Button>
          </div>
        </>
      )}

      {step === "done" && commit && (
        <>
          <ImportSummaryCard
            totalLinhas={commit.totalLinhas}
            totalPedidos={commit.totalPedidos}
            novos={commit.criados}
            duplicados={commit.duplicados}
            linhasComErro={commit.linhasComErro}
          />
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Importação concluída. {commit.criados} pedido(s) novo(s) criado(s).
          </p>
          <Button onClick={handleReiniciar}>Importar outro arquivo</Button>
        </>
      )}
    </div>
  );
}
