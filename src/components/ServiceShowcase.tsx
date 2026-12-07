import { useEffect, useMemo, useState } from 'react';
import type { EcosystemService } from '../types/ecosystem.ts';
import { fetchListings, formatPrice, productUrl, type MarketplaceListing } from '../lib/marketplace.ts';

/** How long each product stays on screen. */
const SWAP_MS = 10_000;
/** One automatic retry if the marketplace could not be reached the first time. */
const RETRY_MS = 15_000;
/** The round Pa_mSiKA logo from the home page, shown whenever there is no product to show. */
const LOGO_SRC = '/assets/brand/hero_orb.png';

interface ServiceShowcaseProps {
  service: EcosystemService;
  isDark: boolean;
}

export default function ServiceShowcase({ service, isDark }: ServiceShowcaseProps) {
  const hasListings = Boolean(service.listings);
  const category = service.listings?.category;

  const [items, setItems] = useState<MarketplaceListing[]>([]);
  const [broken, setBroken] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const reduceMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useEffect(() => {
    if (!hasListings) return;
    let cancelled = false;
    let retry = 0;
    fetchListings(category, attempt > 0)
      .then((data) => {
        if (!cancelled) setItems(data.items.filter((i) => i.image));
      })
      .catch(() => {
        if (!cancelled && attempt === 0) retry = window.setTimeout(() => setAttempt(1), RETRY_MS);
      });
    return () => {
      cancelled = true;
      window.clearTimeout(retry);
    };
  }, [hasListings, category, attempt]);

  // Products whose photo failed to load are skipped.
  const visible = items.filter((i) => !broken.includes(i.id));
  const count = visible.length;
  const current = count ? active % count : 0;
  const showProducts = count > 0;

  // Next product every 10 seconds. Paused while hovered or focused, while the tab is hidden,
  // and for people who prefer reduced motion (they can use the dots instead).
  useEffect(() => {
    if (count < 2 || paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((a) => (a + 1) % count);
    }, SWAP_MS);
    return () => window.clearInterval(timer);
  }, [count, paused, reduceMotion, current]);

  return (
    <div
      className="relative w-full h-full"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Logo: shown while loading and whenever there is nothing to show */}
      <div
        aria-hidden={showProducts}
        className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
          showProducts ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div
          className={`absolute inset-[8%] rounded-full blur-[60px] pointer-events-none ${
            isDark ? 'bg-purple-600/30' : 'bg-[#9861dd]/25'
          }`}
        />
        <img
          src={LOGO_SRC}
          alt={showProducts ? '' : 'Pa_mSiKA'}
          decoding="async"
          draggable={false}
          className="relative w-full h-full object-contain select-none pointer-events-none animate-subtle-float drop-shadow-[0_20px_45px_rgba(89,22,236,0.25)]"
        />
      </div>

      {showProducts && (
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label={`Live ${service.title} listings`}
          className={`absolute inset-0 rounded-3xl overflow-hidden animate-subtle-float shadow-[0_20px_45px_rgba(89,22,236,0.18)] ring-1 ${
            isDark ? 'ring-white/10 bg-slate-900' : 'ring-black/5 bg-white'
          }`}
        >
          {visible.map((p, i) => {
            const on = i === current;
            return (
              <a
                key={p.id}
                href={productUrl(p.id)}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={on ? 0 : -1}
                aria-hidden={!on}
                aria-label={`${p.name}, ${formatPrice(p.price)}. Opens on the marketplace`}
                draggable={false}
                className={`absolute inset-0 block transition-opacity duration-700 motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white ${
                  on ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <img
                  src={p.image}
                  alt=""
                  decoding="async"
                  draggable={false}
                  onError={() => setBroken((b) => (b.includes(p.id) ? b : [...b, p.id]))}
                  className="absolute inset-0 w-full h-full object-cover select-none"
                />
                <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                <div className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 max-w-[calc(100%-7.5rem)] space-y-2">
                  <div className="text-white text-sm sm:text-xl font-bold leading-snug line-clamp-2 drop-shadow">
                    {p.name}
                  </div>
                  <span className="inline-block rounded-full bg-white px-3 py-1 text-sm sm:text-lg font-extrabold text-[#5219ea] shadow">
                    {formatPrice(p.price)}
                  </span>
                </div>
              </a>
            );
          })}

          <span className="absolute z-10 top-4 left-4 sm:top-6 sm:left-6 pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur px-3 py-1 text-[11px] sm:text-xs font-semibold text-white">
            <span className="relative flex w-2 h-2" aria-hidden="true">
              <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
            </span>
            Live on the marketplace
          </span>

          {count > 1 && (
            <div className="absolute z-10 bottom-3 right-3 sm:bottom-5 sm:right-5 flex items-center">
              {visible.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show product ${i + 1} of ${count}`}
                  aria-current={i === current}
                  className="p-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-full"
                >
                  <span
                    className={`block h-2 rounded-full transition-all ${
                      i === current ? 'w-5 bg-white' : 'w-2 bg-white/50'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}