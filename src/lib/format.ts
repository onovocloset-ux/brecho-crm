import type { Decimal } from "@prisma/client/runtime/library";

export function formatCurrency(value: number | Decimal) {
  const n = typeof value === "number" ? value : value.toNumber();
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(n);
}

export function toInputDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Constrói a data no fuso local a partir de um input type="date" (yyyy-mm-dd).
// `new Date("yyyy-mm-dd")` interpreta a string como UTC e pode voltar um dia
// ao formatar no fuso local — por isso não usamos o coerce direto do zod aqui.
export function parseDateInput(value: string): Date {
  const [ano, mes, dia] = value.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}
