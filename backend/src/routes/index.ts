import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { healthRouter } from './health.routes.js';
import { labsRouter } from './labs.routes.js';
import { reportsRouter } from './reports.routes.js';
import { sessionsRouter } from './sessions.routes.js';

const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/labs', labsRouter);
router.use('/sessions', sessionsRouter);
router.use('/reports', reportsRouter);

export const apiRouter = router;
