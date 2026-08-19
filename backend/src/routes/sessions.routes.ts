import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { store } from '../services/store.js';

export const sessionsRouter = Router();

const StartSessionSchema = z.object({
  labCode: z.string().min(1, 'Lab code is required'),
  notes: z.string().optional(),
});

const EndSessionSchema = z.object({
  labCode: z.string().min(1, 'Lab code is required'),
});

// POST /api/v1/sessions/start — Tutor starts/opens a lab session
sessionsRouter.post(
  '/start',
  requireAuth,
  requireRole('LAB_TUTOR', 'ADMIN'),
  (req: Request, res: Response): void => {
    const result = StartSessionSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: { message: 'Validation failed', details: result.error.flatten() } });
      return;
    }

    const { labCode, notes } = result.data;
    const lab = store.getLabByCode(labCode);
    if (!lab) {
      res.status(404).json({ error: { message: `Lab code '${labCode}' not found` } });
      return;
    }

    const tutorId = req.user!.id;
    const session = store.startSession(lab.id, tutorId, notes);

    res.status(201).json({
      message: `Lab ${lab.code} session started successfully. Status is now AVAILABLE.`,
      session,
    });
  },
);

// POST /api/v1/sessions/end — Tutor ends/closes a lab session
sessionsRouter.post(
  '/end',
  requireAuth,
  requireRole('LAB_TUTOR', 'ADMIN'),
  (req: Request, res: Response): void => {
    const result = EndSessionSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: { message: 'Validation failed', details: result.error.flatten() } });
      return;
    }

    const { labCode } = result.data;
    const lab = store.getLabByCode(labCode);
    if (!lab) {
      res.status(404).json({ error: { message: `Lab code '${labCode}' not found` } });
      return;
    }

    const session = store.endSession(lab.id);
    if (!session) {
      res.status(400).json({ error: { message: `No active session found for lab ${lab.code}` } });
      return;
    }

    res.json({
      message: `Lab ${lab.code} session ended successfully. Status is now UNSTAFFED.`,
      session,
    });
  },
);

// GET /api/v1/sessions/active — Fetch active session for current logged-in tutor
sessionsRouter.get('/active', requireAuth, (req: Request, res: Response): void => {
  const activeSession = store.getActiveSessionForTutor(req.user!.id);
  res.json({ session: activeSession || null });
});
