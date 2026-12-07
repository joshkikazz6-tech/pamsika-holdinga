import { useEffect, useState } from 'react';
import { MARKETPLACE_ORIGIN } from './marketplace.ts';

export type MarketplaceStatus = 'checking' | 'waking' | 'online' | 'offline';

/** Show "waking up" if the marketplace has not answered after this long. */
const SLOW_MS = 3_000;
const TIMEOUT_MS = 60_000;
const RETRY_MS = 15_000;
const MAX_TRIES = 3;

/**
 * Asks the marketplace if it is awake. The same request also wakes it up when it is asleep
 * (free hosting stops idle sites), so people are not left waiting after they press a button.
 */
export function useMarketplaceStatus(): MarketplaceStatus {
  const [status, setStatus] = useState<MarketplaceStatus>('checking');

  useEffect(() => {
    let cancelled = false;
    let slowTimer = 0;
    let retryTimer = 0;
    let controller: AbortController | null = null;

    const check = (attempt: number) => {
      controller = new AbortController();
      const current = controller;
      slowTimer = window.setTimeout(() => {
        if (!cancelled) setStatus((s) => (s === 'checking' ? 'waking' : s));
      }, SLOW_MS);
      const timeout = window.setTimeout(() => current.abort(), TIMEOUT_MS);

      fetch(`${MARKETPLACE_ORIGIN}/health`, { signal: current.signal })
        .then((res) => {
          if (!res.ok) throw new Error('not ok');
          if (!cancelled) setStatus('online');
        })
        .catch(() => {
          if (cancelled) return;
          if (attempt < MAX_TRIES) {
            setStatus('waking');
            retryTimer = window.setTimeout(() => check(attempt + 1), RETRY_MS);
          } else {
            setStatus('offline');
          }
        })
        .finally(() => {
          window.clearTimeout(slowTimer);
          window.clearTimeout(timeout);
        });
    };

    check(1);
    return () => {
      cancelled = true;
      window.clearTimeout(slowTimer);
      window.clearTimeout(retryTimer);
      controller?.abort();
    };
  }, []);

  return status;
}