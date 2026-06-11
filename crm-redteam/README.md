# RedTeam Auto CRM

Production-oriented CRM for automotive localization, firmware, multimedia, software activation and service operations.

## Stack

- Next.js 15, TypeScript, Tailwind, shadcn-style components, TanStack Query, Zustand, Recharts, Framer Motion
- NestJS, JWT access/refresh auth, RBAC, WebSocket gateway, rate limiting, Helmet, Zod DTO validation
- PostgreSQL, Prisma, Redis cache/queues, audit logs, soft delete, transactional finance operations
- Docker Compose, health checks, CI, backup script, environment-driven configuration

## Quick start

```bash
cp .env.example .env
pnpm install
docker compose up -d postgres redis
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Web: http://localhost:3000  
API: http://localhost:4000/api/v1/health

Default seeded owner:

- Email: `owner@redteam.local`
- Password: `ChangeMe!2026`

## Production notes

Use managed PostgreSQL with PITR, Redis with persistence, TLS termination, short-lived access tokens, refresh token rotation, private networking and CI-managed migrations. `scripts/backup-postgres.ps1` creates compressed logical backups and prunes old files according to `BACKUP_RETENTION_DAYS`.

## API surface

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/dashboard`
- `GET/POST /api/v1/clients`
- `GET/POST /api/v1/cars`
- `GET/POST/PATCH /api/v1/orders`
- `GET/POST /api/v1/finance/incomes`
- `GET/POST /api/v1/finance/expenses`
- `GET /api/v1/audit`
- `GET /api/v1/health`

## Reliability model

Finance writes are transaction-safe. All mutable entities use `deletedAt` soft delete fields. API input is validated with Zod. RBAC is enforced with Nest guards. Audit records capture actor, action, entity and immutable JSON payload. Redis is used for cache and retryable notification queues. Web clients auto-reconnect to websocket events and invalidate React Query caches on changes.
