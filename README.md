# NestJS Template

Backend template moderno com NestJS + Fastify + Drizzle ORM + PostgreSQL (Supabase).

---

## Stack

| Camada | Tecnologia | Por quê |
|---|---|---|
| Runtime | Node.js + TypeScript | Tipagem forte, ecossistema maduro |
| Framework | NestJS + Fastify | Estrutura escalável, Fastify ~2x mais rápido que Express |
| ORM / Migrations | Drizzle ORM | Type-safe, leve, sem "magic", migrations versionadas |
| Banco | PostgreSQL (Supabase) | Isolado — fácil de trocar |
| Validação | class-validator + ValidationPipe | Schema validation automática nos DTOs |
| Segurança | @fastify/helmet + @nestjs/throttler | Headers de segurança + rate limiting global |

---

## Estrutura

```
src/
├── common/
│   └── filters/
│       └── global-exception.filter.ts  # Formato de erro consistente em toda a API
├── database/
│   ├── migrations/                     # Arquivos SQL gerados pelo Drizzle
│   ├── schema/
│   │   ├── users.schema.ts             # Definição da tabela + tipos inferidos
│   │   └── index.ts                    # Re-export central dos schemas
│   └── database.module.ts              # Módulo global — isola o driver do banco
├── users/
│   ├── dto/
│   │   └── create-user.dto.ts          # Validação do body da request
│   ├── users.controller.ts             # Rotas HTTP
│   ├── users.service.ts                # Regras de negócio
│   └── users.module.ts
├── app.module.ts                       # Módulo raiz
└── main.ts                             # Bootstrap: Fastify, Helmet, CORS, Pipes
```

---

## Configuração

### 1. Instalar dependências

```bash
npm install
```

### 2. Variáveis de ambiente

```bash
cp .env.example .env
```

Preencha `DATABASE_URL` com a connection string do Supabase:
> Supabase → Project Settings → Database → Connection string (URI mode)

```env
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres
ALLOWED_ORIGINS=http://localhost:3000,https://meuapp.com
```

---

## Migrations

```bash
# Gerar migration a partir dos schemas (após alterar src/database/schema/)
npm run db:generate

# Aplicar migrations no banco
npm run db:migrate

# Visualizar banco no browser (Drizzle Studio)
npm run db:studio

# Push direto sem migration (útil em desenvolvimento inicial)
npm run db:push
```

---

## Desenvolvimento

```bash
npm run start:dev
```

---

## Build & Produção

```bash
npm run build
npm run start
```

---

## Endpoint disponível

```
POST /api/v1/users
Content-Type: application/json

{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "minimo8chars"
}
```

**Resposta 201:**
```json
{
  "id": "uuid",
  "name": "João Silva",
  "email": "joao@email.com",
  "createdAt": "...",
  "updatedAt": "..."
}
```

> `passwordHash` nunca é retornado na resposta.

---

## Segurança implementada

- **Helmet** — headers HTTP de segurança (XSS, clickjacking, etc.)
- **CORS** — origens permitidas configuráveis por env
- **Rate Limiting** — 20 requests / 60s por IP (configurável via `THROTTLE_TTL` e `THROTTLE_LIMIT`)
- **ValidationPipe** — `whitelist: true` strips campos não declarados no DTO, `forbidNonWhitelisted` rejeita requests com campos extras
- **bcrypt** — senhas com salt rounds 12

---

## Trocar o banco (Supabase → outro PostgreSQL)

Apenas altere `DATABASE_URL` no `.env`. O `DatabaseModule` aceita qualquer PostgreSQL pois usa `postgres-js` como driver.

Para trocar de driver (ex: `pg`, `neon`), edite apenas `src/database/database.module.ts` — nenhum outro arquivo precisa mudar.
