# TUT Labs — Frontend

Next.js 14 (App Router) + Tailwind CSS + shadcn/ui for the TUT South Campus Open Lab System.

## Prerequisites

- Node.js **20.x** (see `.nvmrc` at the repo root).
- The backend running on `http://localhost:3001` (see `../backend/README.md`).

## First-time setup

```bash
# from the repo root
cp frontend/.env.example frontend/.env

cd frontend
npm install
```

## Daily development

```bash
# from the repo root — boots backend AND frontend
npm run dev

# frontend only (this folder)
npm run dev
```

Frontend runs on `http://localhost:3000`. It expects the backend on `http://localhost:3001`.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | `next dev` with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint with `next/core-web-vitals` |

## Project layout

```
frontend/
├── app/
│   ├── globals.css       # Tailwind + shadcn CSS variables (TUT brand)
│   ├── layout.tsx        # root layout
│   └── page.tsx          # landing page (calls /health on mount)
├── lib/
│   ├── api.ts            # typed fetch wrapper with Bearer-token support
│   └── utils.ts          # cn() helper for shadcn
├── components.json       # shadcn/ui config
├── tailwind.config.ts    # TUT brand tokens + shadcn keys
└── next.config.mjs
```

## Adding a shadcn component

This scaffold ships `components.json` and `lib/utils.ts` so the shadcn CLI can drop
components straight in. From the `frontend/` folder:

```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add dialog
```

Components will land in `frontend/components/ui/`.

## Deploying to Vercel

1. Push this repo to GitHub.
2. Vercel → **Add New Project** → import the repo.
3. Set the **Root Directory** to `frontend`.
4. Add `NEXT_PUBLIC_API_BASE_URL` pointing at your Render backend URL.
5. Deploy. The backend URL is baked into the build at build time, so update the env var
   and redeploy whenever the backend URL changes.
