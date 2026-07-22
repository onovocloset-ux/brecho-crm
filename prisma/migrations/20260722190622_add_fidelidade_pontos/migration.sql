-- AlterTable
ALTER TABLE "compras" ADD COLUMN     "pontosGanhos" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "resgates_pontos" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "pontos" INTEGER NOT NULL,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observacao" TEXT,

    CONSTRAINT "resgates_pontos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "resgates_pontos_clienteId_idx" ON "resgates_pontos"("clienteId");

-- AddForeignKey
ALTER TABLE "resgates_pontos" ADD CONSTRAINT "resgates_pontos_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
