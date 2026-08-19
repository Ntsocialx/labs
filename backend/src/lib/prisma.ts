import { PrismaClient } from '@prisma/client';

// PrismaClient singleton. In dev, `tsx watch` reloads modules on every save,
// which would normally create a fresh PrismaClient each time and exhaust the
// connection pool. We cache one instance on `globalThis` so hot reload reuses it.

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  globalThis.__prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma;
}
