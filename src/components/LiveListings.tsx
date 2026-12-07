import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, ImageOff, RefreshCw } from 'lucide-react';
import type { EcosystemService } from '../types/ecosystem.ts';
import {
  MARKETPLACE_ORIGIN,
  fetchListings,
  formatPrice,
  productUrl,
  type ListingsResult,
} from '../lib/marketplace.ts';

interface LiveListingsProps {
  service: EcosystemService;
  isDark: boolean;
}

type State =
  | { status: 'loading'; slow: boolean }
  | { status: 'ready'; data: ListingsResult }
  | { status: 'error' };

function Tile({ href, name, price, badge, image, isDark }: {
  href: string;
  name: string;
  price: number;
  badge?: string;
  image?: string;
  isDark: boolean;
}) {
  const [broken, setBroken] = useState(false);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name}, ${formatPrice(price)}. Opens on the marketplace`}
      className={`group block rounded-2xl overflow-hidden border transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec] ${
        isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-white border-slate-200'
      }`}
    >
      <div className="relative aspect-square bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
        {image && !broken ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            onError={() => setBroken(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <ImageOff className="w-6 h-6 text-slate-400" aria-hidden="true" />
        )}
        {badge && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#5219ea] text-white">
            {badge}
          </span>
        )}
      </div>
      <div className="p-2.5">
        <div className="text-xs font-semibold leading-snug line-clamp-2">{name}</div>
        <div className="text-xs font-bold text-[#5219ea] dark:text-purple-300 mt-1">{formatPrice(price)}</div>
      </div>
    </a>
  );
}

export default function LiveListings({ service, isDark }: LiveListingsProps) {
  const [state, setState] = useState<State>({ status: 'loading', slow: false });
  const category = service.listings?.category;

  const load = useCallback(
    (force: boolean) => {
      setState({ status: 'loading', slow: false });
      const slowTimer = window.setTimeout(
        () => setState((s) => (s.status === 'loading' ? { status: 'loading', slow: true } : s)),
        5000,
      );
      fetchListings(category, force)
        .then((data) => setState({ status: 'ready', data }))
        .catch(() => setState({ status: 'error' }))
        .finally(() => window.clearTimeout(slowTimer));
    },
    [category],
  );

  const hasListings = Boolean(service.listings);
  useEffect(() => {
    if (hasListings) load(false);
  }, [hasListings, load]);

  if (!service.listings) return null;

  return (
    <section aria-labelledby={`live-${service.id}`}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3
          id={`live-${service.id}`}
          className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2"
        >
          <span className="relative flex w-2 h-2" aria-hidden="true">
            <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
          </span>
          Live on the marketplace
        </h3>
        {state.status === 'ready' && state.data.total > 0 && (
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {state.data.total.toLocaleString('en-US')} {state.data.total === 1 ? 'listing' : 'listings'}
          </span>
        )}
      </div>

      {state.status === 'loading' && (
        <div role="status" aria-live="polite">
          <div className="grid grid-cols-3 gap-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/60">
                <div className="aspect-square bg-slate-100 dark:bg-slate-800 motion-safe:animate-pulse" />
                <div className="p-2.5 space-y-2">
                  <div className="h-3 rounded bg-slate-100 dark:bg-slate-800 motion-safe:animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800 motion-safe:animate-pulse" />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {state.slow ? 'Waking up the marketplace. This can take a few seconds...' : 'Loading listings...'}
          </p>
        </div>
      )}

      {state.status === 'error' && (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300">Could not reach the marketplace right now.</p>
          <button
            type="button"
            onClick={() => load(true)}
            className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 dark:border-slate-600 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try again
          </button>
        </div>
      )}

      {state.status === 'ready' &&
        (state.data.items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center text-sm text-slate-500">
            No listings here yet. New items appear as sellers add them.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3">
              {state.data.items.slice(0, 3).map((p) => (
                <Tile
                  key={p.id}
                  href={productUrl(p.id)}
                  name={p.name}
                  price={p.price}
                  badge={p.badge}
                  image={p.image}
                  isDark={isDark}
                />
              ))}
            </div>
            {state.data.total > Math.min(3, state.data.items.length) && (
              <a
                href={MARKETPLACE_ORIGIN}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5219ea] dark:text-purple-300 hover:underline"
              >
                See all {state.data.total.toLocaleString('en-US')} on the marketplace
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </>
        ))}
    </section>
  );
}