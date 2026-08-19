import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const healthRouter = Router();

/**
 * GET /health
 * Pings the database with `SELECT 1` and reports both the API status and DB status.
 * Mounted at /api/v1/health (see src/index.ts).
 */
healthRouter.get('/', async (_req, res) => {
  const dbUp = await prisma
    .$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`
    .then(() => true)
    .catch(() => false);

  res.json({
    status: 'ok',
    db: dbUp ? 'up' : 'down',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
