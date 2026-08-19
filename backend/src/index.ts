import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './lib/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { apiRouter } from './routes/index.js';

const app = express();

// Security + parsing + logging. Order matters: helmet before cors is fine; cors
// before routes is required.
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// All REST endpoints live under /api/v1.
app.use('/api/v1', apiRouter);

// Root: tiny banner so it's obvious the server is up even before hitting /health.
app.get('/', (_req, res) => {
  res.json({
    name: 'TUT South Campus Open Lab System — API',
    version: '0.1.0',
    docs: '/api/v1/health',
  });
});

// 404 + error handler must come last.
app.use(notFound);
app.use(errorHandler);

const server = app.listen(env.PORT, () => {
  console.info(`[backend] listening on :${env.PORT} (${env.NODE_ENV})`);
});

// Graceful shutdown for clean restarts on Render / nodemon.
const shutdown = (signal: NodeJS.Signals) => {
  console.info(`[backend] received ${signal}, closing server...`);
  server.close(() => process.exit(0));
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
