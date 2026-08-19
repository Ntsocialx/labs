'use client';

import { useEffect, useState } from 'react';
import { ApiError, api } from '@/lib/api';

type Health = {
  status: 'ok' | string;
  db: 'up' | 'down';
  uptime: number;
  timestamp: string;
};

type Status =
  | { kind: 'loading' }
  | { kind: 'ok'; health: Health }
  | { kind: 'down'; message: string };

export function HealthBadge() {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;
    api<Health>('/health')
      .then((health) => {
        if (!cancelled) setStatus({ kind: 'ok', health });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof ApiError
            ? `${err.status} ${err.message}`
            : err instanceof Error
              ? err.message
              : 'Unknown error';
        setStatus({ kind: 'down', message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status.kind === 'loading') {
    return <p className="text-sm text-muted-foreground">Checking backend…</p>;
  }

  if (status.kind === 'down') {
    return (
      <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm">
        <p className="font-semibold text-destructive">Backend unreachable</p>
        <p className="text-destructive/80">{status.message}</p>
      </div>
    );
  }

  const dbUp = status.health.db === 'up';
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p>
        <span className="font-semibold">Backend:</span>{' '}
        <span className="text-emerald-600">reachable</span>
      </p>
      <p>
        <span className="font-semibold">Database:</span>{' '}
        <span className={dbUp ? 'text-emerald-600' : 'text-amber-600'}>
          {dbUp ? 'up' : 'down (expected until DATABASE_URL is configured)'}
        </span>
      </p>
      <p className="text-xs text-muted-foreground">
        uptime {status.health.uptime}s · checked {new Date(status.health.timestamp).toLocaleTimeString()}
      </p>
    </div>
  );
}
