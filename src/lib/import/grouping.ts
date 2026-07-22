import type { ColumnMapping } from "@/lib/validations/import";
import { groupedCompraSchema, type GroupedCompra } from "@/lib/validations/import";

export interface GroupingError {
  linha: number;
  mensagem: string;
}

export interface GroupingResult {
  grupos: GroupedCompra[];
  erros: GroupingError[];
}

export function groupRows(
  rows: Record<string, string>[],
  mapping: ColumnMapping
): GroupingResult {
  const grupos = new Map<
    string,
    {
      numeroPedido: string;
      dataRaw: string;
      valorTotalRaw?: string;
      itens: { descricao: string; valorRaw: string; categoria?: string }[];
    }
  >();
  const erros: GroupingError[] = [];

  rows.forEach((row, index) => {
    const linha = index + 2; // +1 header, +1 para índice 1-based

    const numeroPedido = row[mapping.numeroPedido]?.trim();
    const dataRaw = row[mapping.data]?.trim();
    const descricao = row[mapping.descricao]?.trim();
    const valorRaw = row[mapping.valor]?.trim();
    const categoria = mapping.categoria
      ? row[mapping.categoria]?.trim()
      : undefined;
    const valorTotalRaw = mapping.valorTotal
      ? row[mapping.valorTotal]?.trim()
      : undefined;

    if (!numeroPedido || !dataRaw || !descricao || !valorRaw) {
      erros.push({
        linha,
        mensagem: "Linha com campos obrigatórios em branco.",
      });
      return;
    }

    const existing = grupos.get(numeroPedido);
    if (existing) {
      existing.itens.push({ descricao, valorRaw, categoria });
    } else {
      grupos.set(numeroPedido, {
        numeroPedido,
        dataRaw,
        valorTotalRaw,
        itens: [{ descricao, valorRaw, categoria }],
      });
    }
  });

  const resultado: GroupedCompra[] = [];

  for (const grupo of grupos.values()) {
    const data = parseDate(grupo.dataRaw);
    const itens = grupo.itens.map((item) => ({
      descricao: item.descricao,
      valor: parseValor(item.valorRaw),
      categoria: item.categoria || undefined,
    }));
    const valorTotal = grupo.valorTotalRaw
      ? parseValor(grupo.valorTotalRaw)
      : itens.reduce((soma, item) => soma + item.valor, 0);

    const candidato = {
      numeroPedido: grupo.numeroPedido,
      data,
      valorTotal,
      itens,
    };

    const parsed = groupedCompraSchema.safeParse(candidato);
    if (parsed.success) {
      resultado.push(parsed.data);
    } else {
      erros.push({
        linha: 0,
        mensagem: `Pedido ${grupo.numeroPedido}: ${parsed.error.issues[0]?.message ?? "dados inválidos"}`,
      });
    }
  }

  return { grupos: resultado, erros };
}

function parseValor(raw: string): number {
  const limpo = raw.replace(/[^\d,.-]/g, "");
  const temVirgula = limpo.includes(",");
  const temPonto = limpo.includes(".");

  let normalizado = limpo;
  if (temVirgula && temPonto) {
    normalizado = limpo.replace(/\./g, "").replace(",", ".");
  } else if (temVirgula) {
    normalizado = limpo.replace(",", ".");
  }

  const valor = Number.parseFloat(normalizado);
  return Number.isFinite(valor) ? valor : NaN;
}

function parseDate(raw: string): Date {
  const brMatch = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (brMatch) {
    const [, dia, mes, anoRaw] = brMatch;
    const ano = anoRaw.length === 2 ? `20${anoRaw}` : anoRaw;
    return new Date(Number(ano), Number(mes) - 1, Number(dia));
  }

  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const [, ano, mes, dia] = isoMatch;
    return new Date(Number(ano), Number(mes) - 1, Number(dia));
  }

  return new Date(raw);
}
