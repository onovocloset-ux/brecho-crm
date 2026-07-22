import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseFile } from "@/lib/import/parseFile";
import { groupRows } from "@/lib/import/grouping";
import { partitionByDuplicates } from "@/lib/import/dedupe";
import { columnMappingSchema } from "@/lib/validations/import";
import { getSession } from "@/lib/auth/session";

export async function POST(request: Request) {
  const session = await getSession();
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

  await prisma.$transaction(
    async (tx) => {
      const importacao = await tx.importacaoCsv.create({
        data: {
          nomeArquivo: file.name,
          mapeamentoColunas: mappingParsed.data,
          totalLinhas: rows.length,
          linhasCriadas: novos.length,
          linhasDuplicadas: duplicados.length,
          linhasComErro: erros.length,
          usuarioId: session.userId,
        },
      });

      for (const grupo of novos) {
        await tx.compra.create({
          data: {
            numeroPedido: grupo.numeroPedido,
            data: grupo.data,
            valorTotal: grupo.valorTotal,
            origem: "IMPORTADO_TICTAG",
            importacaoId: importacao.id,
            itens: {
              create: grupo.itens.map((item) => ({
                descricao: item.descricao,
                valor: item.valor,
                categoria: item.categoria,
              })),
            },
          },
        });
      }
    },
    { timeout: 30000 }
  );

  return NextResponse.json({
    totalLinhas: rows.length,
    totalPedidos: grupos.length,
    criados: novos.length,
    duplicados: duplicados.length,
    linhasComErro: erros.length,
  });
}
