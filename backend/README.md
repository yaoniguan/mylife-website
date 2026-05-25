# Backend

## Quick Start

1. Copy env file
```bash
cp .env.example .env
```

2. Install deps
```bash
pnpm install
```

3. Generate Prisma client + migrate
```bash
pnpm prisma:generate
pnpm prisma:migrate --name init_local
```

4. Seed admin + showcase sample data
```bash
pnpm seed:admin
pnpm seed:demo
```

5. Start API
```bash
pnpm dev
```

Health endpoint: `GET http://localhost:4000/api/health`
Showcase endpoint: `GET http://localhost:4000/api/showcase`

## Demo data notes

- `pnpm seed:demo` appends one full demo batch each time (no dedupe/cleanup).
- Generated records are marked with `[DEMO-<runId>]` in titles/content for easy identification.
