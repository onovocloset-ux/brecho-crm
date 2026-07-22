-- CreateEnum
CREATE TYPE "OrigemCompra" AS ENUM ('MANUAL', 'IMPORTADO_TICTAG');

-- CreateEnum
CREATE TYPE "CanalMensagem" AS ENUM ('WHATSAPP', 'EMAIL');

-- CreateEnum
CREATE TYPE "StatusMensagem" AS ENUM ('PENDENTE', 'ENVIADA', 'FALHA', 'LIDA');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "nome" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clientes" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "telefone" TEXT,
    "email" TEXT,
    "dataNascimento" DATE,
    "dataCadastro" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pontosFidelidade" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "importacoes_csv" (
    "id" TEXT NOT NULL,
    "nomeArquivo" TEXT NOT NULL,
    "dataImportacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "mapeamentoColunas" JSONB NOT NULL,
    "totalLinhas" INTEGER NOT NULL,
    "linhasCriadas" INTEGER NOT NULL,
    "linhasDuplicadas" INTEGER NOT NULL,
    "linhasComErro" INTEGER NOT NULL,
    "usuarioId" TEXT,

    CONSTRAINT "importacoes_csv_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "compras" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT,
    "data" TIMESTAMP(3) NOT NULL,
    "valorTotal" DECIMAL(10,2) NOT NULL,
    "origem" "OrigemCompra" NOT NULL,
    "numeroPedido" TEXT,
    "importacaoId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "compras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itens_compra" (
    "id" TEXT NOT NULL,
    "compraId" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "categoria" TEXT,

    CONSTRAINT "itens_compra_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mensagens_enviadas" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "canal" "CanalMensagem" NOT NULL,
    "conteudo" TEXT NOT NULL,
    "dataEnvio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "StatusMensagem" NOT NULL DEFAULT 'PENDENTE',

    CONSTRAINT "mensagens_enviadas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_username_key" ON "usuarios"("username");

-- CreateIndex
CREATE INDEX "clientes_telefone_idx" ON "clientes"("telefone");

-- CreateIndex
CREATE INDEX "clientes_email_idx" ON "clientes"("email");

-- CreateIndex
CREATE INDEX "compras_clienteId_idx" ON "compras"("clienteId");

-- CreateIndex
CREATE INDEX "compras_data_idx" ON "compras"("data");

-- CreateIndex
CREATE UNIQUE INDEX "compras_origem_numeroPedido_key" ON "compras"("origem", "numeroPedido");

-- CreateIndex
CREATE INDEX "itens_compra_compraId_idx" ON "itens_compra"("compraId");

-- CreateIndex
CREATE INDEX "mensagens_enviadas_clienteId_idx" ON "mensagens_enviadas"("clienteId");

-- AddForeignKey
ALTER TABLE "compras" ADD CONSTRAINT "compras_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "compras" ADD CONSTRAINT "compras_importacaoId_fkey" FOREIGN KEY ("importacaoId") REFERENCES "importacoes_csv"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itens_compra" ADD CONSTRAINT "itens_compra_compraId_fkey" FOREIGN KEY ("compraId") REFERENCES "compras"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensagens_enviadas" ADD CONSTRAINT "mensagens_enviadas_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
