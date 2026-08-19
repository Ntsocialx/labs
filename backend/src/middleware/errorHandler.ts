import type { NextFunction, Request, Response } from 'express';

// Express distinguishes error handlers by their 4-arg signature. Don't rename `next`.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const isDev = process.env.NODE_ENV !== 'production';

  if (err instanceof Error) {
    console.error('Unhandled error:', err);
    res.status(500).json({
      error: {
        message: err.message || 'Internal server error',
        ...(isDev ? { stack: err.stack } : {}),
      },
    });
    return;
  }

  console.error('Unhandled non-Error throw:', err);
  res.status(500).json({ error: { message: 'Internal server error' } });
}
