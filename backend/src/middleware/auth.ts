import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../lib/env.js';

export type AuthenticatedUser = {
  id: string;
  role: 'STUDENT' | 'LAB_TUTOR' | 'LAB_TECHNICIAN' | 'ADMIN';
};

// Augment Express's Request so handlers can read req.user.
declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: { message: 'Missing or malformed Authorization header' } });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub?: string; role?: AuthenticatedUser['role'] };
    if (!payload.sub || !payload.role) {
      res.status(401).json({ error: { message: 'Invalid token payload' } });
      return;
    }
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: { message: 'Invalid or expired token' } });
  }
}

/**
 * Role-gated middleware factory. Use after requireAuth, e.g.:
 *   router.get('/admin', requireAuth, requireRole('ADMIN'), handler)
 */
export function requireRole(...allowed: AuthenticatedUser['role'][]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: { message: 'Not authenticated' } });
      return;
    }
    if (!allowed.includes(req.user.role)) {
      res.status(403).json({ error: { message: 'Forbidden' } });
      return;
    }
    next();
  };
}
