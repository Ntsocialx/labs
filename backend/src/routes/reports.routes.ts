import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { store } from '../services/store.js';

export const reportsRouter = Router();

const CreateReportSchema = z.object({
  labCode: z.string().min(1, 'Lab code is required'),
  assetTag: z.string().min(1, 'Asset Tag (e.g. PC-110-04) is required'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
});

const UpdateStatusSchema = z.object({
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED']),
});

// POST /api/v1/reports — Submit broken equipment report (Student or Staff)
reportsRouter.post('/', requireAuth, (req: Request, res: Response): void => {
  const result = CreateReportSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: { message: 'Validation failed', details: result.error.flatten() } });
    return;
  }

  const { labCode, assetTag, description } = result.data;

  try {
    const report = store.createReport(labCode, req.user!.id, assetTag, description);
    res.status(201).json({
      message: 'Equipment report submitted successfully',
      report,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create report';
    res.status(400).json({ error: { message } });
  }
});

// GET /api/v1/reports — Fetch list of equipment reports (Filterable by status or lab)
reportsRouter.get('/', requireAuth, (req: Request, res: Response): void => {
  const statusFilter = (req.query.status as string) || 'ALL';
  const labIdFilter = (req.query.labId as string) || 'ALL';

  const reports = store.getReports(statusFilter, labIdFilter);
  res.json({
    reports,
    total: reports.length,
  });
});

// PATCH /api/v1/reports/:id/status — Technician updates repair status (OPEN -> IN_PROGRESS -> RESOLVED)
reportsRouter.patch(
  '/:id/status',
  requireAuth,
  requireRole('LAB_TECHNICIAN', 'ADMIN'),
  (req: Request, res: Response): void => {
    const id = req.params.id;
    if (!id) {
      res.status(400).json({ error: { message: 'Report ID parameter is required' } });
      return;
    }

    const result = UpdateStatusSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: { message: 'Validation failed', details: result.error.flatten() } });
      return;
    }

    const { status } = result.data;
    const updated = store.updateReportStatus(id, status, req.user!.id);

    if (!updated) {
      res.status(404).json({ error: { message: `Report with ID '${id}' not found` } });
      return;
    }

    res.json({
      message: `Report ${id} status updated to ${status}`,
      report: updated,
    });
  },
);
