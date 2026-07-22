import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error(
      "ADMIN_USERNAME e ADMIN_PASSWORD precisam estar definidos no .env.local"
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.usuario.upsert({
    where: { username },
    update: {},
    create: { username, passwordHash },
  });

  console.log(`Usuário "${username}" pronto.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
