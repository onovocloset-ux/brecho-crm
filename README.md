# CRM do Brechó

CRM interno para gestão de clientes e vendas do brechó, com importação do TicTag (CSV/Excel). Next.js (App Router) + Prisma + Postgres (Supabase).

## Fase atual

- Login simples (usuário/senha) para proteger o painel
- Importação de CSV/Excel do TicTag com mapeamento de colunas e deduplicação
- Cadastro de clientes, histórico de compras (lançamento manual ou associação de compras importadas) e relatórios básicos de vendas/clientes mais frequentes
- Fidelidade: 1 ponto por R$ 1 gasto, resgate manual registrado

As próximas fases (mensagens por e-mail/WhatsApp, assistente virtual via WhatsApp) ainda não estão implementadas.

## Setup local

1. **Instalar dependências**

   ```bash
   npm install
   ```

2. **Criar o banco no Supabase** (se ainda não tiver um): [supabase.com](https://supabase.com) → New Project → espere provisionar → Project Settings → Database → Connection string.

3. **Configurar variáveis de ambiente**

   ```bash
   cp .env.example .env
   ```

   Preencha `.env` com:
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

Pensado para rodar na [Vercel](https://vercel.com), com o banco no Supabase (o mesmo banco usado em desenvolvimento — não há ambiente de produção separado por enquanto).

1. **Criar conta no GitHub** ([github.com/signup](https://github.com/signup)) e um repositório novo (ex: `brecho-crm`, privado — o `.env` fica de fora do git, mas é dado de negócio) sem README/gitignore (o projeto já tem os dois). Subir o código:

   ```bash
   git remote add origin <url-do-repositorio>
   git push -u origin main
   ```

2. **Criar conta na Vercel** ([vercel.com/signup](https://vercel.com/signup)), de preferência com "Continue with GitHub" para já vir conectado.

3. No dashboard da Vercel, **Add New → Project**, selecionar o repositório, e antes de clicar em "Deploy" adicionar as variáveis de ambiente (mesmos valores do `.env` local):
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `SESSION_SECRET`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`

4. Clicar em **Deploy**. Como o banco já tem as tabelas e o usuário admin (criados no setup local), não é preciso rodar migration nem seed em produção — é o mesmo banco.

Deploys seguintes acontecem automaticamente a cada `git push` na branch principal.
