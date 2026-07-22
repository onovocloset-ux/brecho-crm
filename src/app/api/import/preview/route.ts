import { NextResponse } from "next/server";
import { parseFile } from "@/lib/import/parseFile";
import { groupRows } from "@/lib/import/grouping";
import { partitionByDuplicates } from "@/lib/import/dedupe";
import { columnMappingSchema } from "@/lib/validations/import";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const mappingRaw = formData.get("mapping");

  if (!(file instanceof File) || typeof mappingRaw !== "string") {
    return NextResponse.json(
      { error: "Arquivo ou mapeamento ausente." },
      { status: 400 }
    );
  }

  const mappingParsed = columnMappingSchema.safeParse(JSON.parse(mappingRaw));
  if (!mappingParsed.success) {
    return NextResponse.json(
      { error: mappingParsed.error.issues[0]?.message ?? "Mapeamento inválido." },
      { status: 400 }
    );
  }

  const { rows } = await parseFile(file);
  const { grupos, erros } = groupRows(rows, mappingParsed.data);
  const { novos, duplicados } = await partitionByDuplicates(grupos);

  return NextResponse.json({
    totalLinhas: rows.length,
    totalPedidos: grupos.length,
    novos: novos.length,
    duplicados: duplicados.length,
    linhasComErro: erros.length,
    amostraErros: erros.slice(0, 10),
  });
}
