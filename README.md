# MyLife Website Codebase (Local MVP + Showcase)

This folder contains the 0-1 implementation for local development.

## Structure

- `frontend/`: React + TypeScript + Vite + Framer Motion + Zustand
- `backend/`: Express + TypeScript + Prisma + MySQL + JWT + Multer + Sharp

## Quick Start

1. Install dependencies
```bash
pnpm install
```

2. Configure env files
```bash
# backend
cp backend/.env.example backend/.env
# frontend
cp frontend/.env.example frontend/.env
```

3. Prepare database & seed data
```bash
pnpm --filter backend prisma:generate
pnpm --filter backend prisma:migrate --name init_local
pnpm --filter backend seed:admin
pnpm --filter backend seed:demo
```

4. Run frontend + backend
```bash
pnpm dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:4000`
Health: `GET http://localhost:4000/api/health`
Showcase: `GET http://localhost:4000/api/showcase`

## Admin Default (from backend .env)

- username: `admin`
- password: `admin123456`

## Utility Scripts

- `pnpm check`: frontend/backend type check
- `pnpm clean`: clean generated artifacts and temp files
- `pnpm --filter backend seed:demo`: append a full demo dataset for local preview
