export type TargetField =
  | "numeroPedido"
  | "data"
  | "valorTotal"
  | "descricao"
  | "valor"
  | "categoria";

export interface TargetFieldDef {
  field: TargetField;
  label: string;
  required: boolean;
}

// Ordem de exibição no formulário de mapeamento.
export const TARGET_FIELDS: TargetFieldDef[] = [
  { field: "numeroPedido", label: "Número do pedido", required: true },
  { field: "data", label: "Data", required: true },
  { field: "descricao", label: "Descrição do item", required: true },
  { field: "valor", label: "Valor do item", required: true },
  { field: "categoria", label: "Categoria", required: false },
  { field: "valorTotal", label: "Valor total do pedido", required: false },
];

// column name in the spreadsheet -> target field (or "" se não mapeada)
export type ColumnMapping = Partial<Record<TargetField, string>>;
