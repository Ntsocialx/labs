# TUT Labs — Backend

Express + TypeScript + Prisma REST API for the TUT South Campus Open Lab System.

## Prerequisites

- Node.js **20.x** (see `.nvmrc` at the repo root).
- A Neon DB project with its `DATABASE_URL` connection string.
- npm (bundled with Node).

## First-time setup

```bash
# from the repo root
cp backend/.env.example backend/.env
# edit backend/.env and paste your real DATABASE_URL + JWT_SECRET

cd backend
npm install
npx prisma migrate dev --name init   # creates the tables in Neon
```

> Until `DATABASE_URL` points at a real Neon DB, `prisma migrate dev` will fail with
> `P1001: Can't reach database server`. The app will still start, but `GET /api/v1/health`
> will report `db: "down"`.

## Daily development

```bash
# from the repo root — boots backend AND frontend
npm run dev

# backend only (this folder)
npm run dev
```

Backend listens on `http://localhost:3001` by default.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Hot-reload Express via `tsx watch` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled JS (production) |
| `npm run prisma:generate` | Regenerate the Prisma client |
| `npm run prisma:migrate` | Create + apply a new migration (dev) |
| `npm run prisma:studio` | Open the Prisma data browser |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint over `src/` |

## ESM note (important!)

This package uses native ESM (`"type": "module"`). When importing **relative files** in
TypeScript, you **must** include the `.js` extension — even though the source file is `.ts`:

```ts
// ✅ correct
import { env } from './lib/env.js';
import { router } from './routes/index.js';

// ❌ wrong — Node ESM will not resolve this
import { env } from './lib/env';
```

The `tsx` runner accepts this transparently, and the compiled JS in `dist/` will also
be valid ESM.

## Project layout

```
backend/
├── prisma/
│   └── schema.prisma       # data model — see ../backend/prisma/schema.prisma
└── src/
    ├── index.ts            # Express bootstrap
    ├── lib/
    │   ├── env.ts          # zod-validated env loader
    │   └── prisma.ts       # PrismaClient singleton
    ├── middleware/
    │   ├── auth.ts         # JWT verify (not yet wired to routes)
    │   ├── errorHandler.ts # centralized error → JSON
    │   └── notFound.ts     # 404 catch-all
    └── routes/
        ├── index.ts        # route aggregator
        └── health.routes.ts# GET /health
```

## Deploying to Render

1. Push this repo to GitHub.
2. Render → **New Web Service** → connect the repo → set root directory to `backend`.
3. Build command: `npm install && npx prisma generate && npm run build`.
4. Start command: `npm start`.
5. Add the same env vars as `.env.example` to the Render dashboard.
