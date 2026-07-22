import type { Decimal } from "@prisma/client/runtime/library";

export function formatCurrency(value: number | Decimal) {
  const n = typeof value === "number" ? value : value.toNumber();
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(n);
}

export function toInputDate(date: Date) {
  return date.toISOString().slice(0, 10);
}
