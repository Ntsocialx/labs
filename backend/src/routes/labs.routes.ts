import { Router, Request, Response } from 'express';
import { store } from '../services/store.js';

export const labsRouter = Router();

// GET /api/v1/labs — List all 3 TUT labs with real-time computed availability status
labsRouter.get('/', (_req: Request, res: Response): void => {
  const labsWithStatus = store.getLabsWithStatus();
  res.json({
    labs: labsWithStatus,
    timestamp: new Date().toISOString(),
  });
});

// GET /api/v1/labs/:code — Detailed info for specific lab by code (110-120, 10-G10, 10-262)
labsRouter.get('/:code', (req: Request, res: Response): void => {
  const code = req.params.code;
  if (!code) {
    res.status(400).json({ error: { message: 'Lab code parameter is required' } });
    return;
  }
  const labsWithStatus = store.getLabsWithStatus();
  const lab = labsWithStatus.find((l) => l.code.toLowerCase() === code.toLowerCase());

  if (!lab) {
    res.status(404).json({ error: { message: `Lab with code '${code}' not found` } });
    return;
  }

  res.json({ lab });
});
