# CRM do Brechó

CRM interno para gestão de clientes e vendas do brechó, com importação do TicTag (CSV/Excel). Next.js (App Router) + Prisma + Postgres (Supabase).

## Fase atual

- Cadastro/modelo de dados (clientes, compras, itens, importações)
- Login simples (usuário/senha) para proteger o painel
- Importação de CSV/Excel do TicTag com mapeamento de colunas e deduplicação

As próximas fases (relatórios, fidelidade, mensagens, assistente WhatsApp) ainda não estão implementadas.

## Setup local

1. **Instalar dependências**

   ```bash
   npm install
   ```

2. **Criar o banco no Supabase** (se ainda não tiver um): [supabase.com](https://supabase.com) → New Project → espere provisionar → Project Settings → Database → Connection string.

3. **Configurar variáveis de ambiente**

   ```bash
   cp .env.example .env.local
   ```

   Preencha `.env.local` com:
   - `DATABASE_URL` / `DIRECT_URL`: connection strings do Supabase (pooled e direta — veja comentários no `.env.example`)
   - `SESSION_SECRET`: string aleatória de 32+ caracteres. Gere com:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - `ADMIN_USERNAME` / `ADMIN_PASSWORD`: credenciais do usuário inicial do painel

4. **Rodar as migrations e criar o usuário admin**

   ```bash
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

5. **Rodar o servidor**

   ```bash
   npm run dev
   ```

   Acesse [http://localhost:3000](http://localhost:3000), faça login com `ADMIN_USERNAME`/`ADMIN_PASSWORD`, e use **Importar CSV** para trazer os dados do TicTag.

## Importação do TicTag

O fluxo é: upload do arquivo → mapear as colunas do export para os campos do sistema → conferir o preview (quantos pedidos são novos vs. já importados) → confirmar. Pedidos já importados (identificados pelo número do pedido) são ignorados automaticamente, então o mesmo processo pode ser repetido a cada nova exportação (ex: semanalmente) sem duplicar dados.

## Deploy

Pensado para rodar na [Vercel](https://vercel.com), com o banco no Supabase. Configure as mesmas variáveis de ambiente do `.env.local` nas configurações do projeto na Vercel.
