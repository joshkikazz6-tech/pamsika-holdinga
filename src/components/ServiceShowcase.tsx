import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
  /**
   * 'hero' fills the big square on the desktop slides.
   * 'card' fills the wide strip inside a phone card: it adds arrows, and only loads
   * and rotates while it is on screen, so scrolling a long list stays light.
   */
  variant?: 'hero' | 'card';
}

export default function ServiceShowcase({ service, isDark, variant = 'hero' }: ServiceShowcaseProps) {
  const isCard = variant === 'card';
  const hasListings = Boolean(service.listings);
  const category = service.listings?.category;

  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(!isCard);
  const [seen, setSeen] = useState(!isCard);
  const [items, setItems] = useState<MarketplaceListing[]>([]);
  const [broken, setBroken] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const reduceMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  // Card variant: know when the strip is on screen (with a little room before it scrolls in).
  useEffect(() => {
    if (!isCard) return;
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isCard]);

  useEffect(() => {
    if (!hasListings || !seen) return;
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
  }, [hasListings, seen, category, attempt]);

  // Products whose photo failed to load are skipped.
  const visible = items.filter((i) => !broken.includes(i.id));
  const count = visible.length;
  const current = count ? active % count : 0;
  const showProducts = count > 0;

  // Next product every 10 seconds. Paused while hovered or focused, while the tab is hidden,
  // while off screen, and for people who prefer reduced motion (they can use the dots instead).
  useEffect(() => {
    if (count < 2 || paused || reduceMotion || !inView) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((a) => (a + 1) % count);
    }, SWAP_MS);
    return () => window.clearInterval(timer);
  }, [count, paused, reduceMotion, inView, current]);

  const radius = isCard ? 'rounded-2xl' : 'rounded-3xl';

  return (
    <div
      ref={rootRef}
      className="relative w-full h-full"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Logo: shown while loading and whenever there is nothing to show */}
      <div
        aria-hidden={showProducts}
        className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${radius} ${
          isCard ? (isDark ? 'bg-gradient-to-br from-slate-800 to-purple-950/60' : 'bg-gradient-to-br from-[#f3ecff] to-[#fdf2dc]') : ''
        } ${showProducts ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        {!isCard && (
          <div
            className={`absolute inset-[8%] rounded-full blur-[60px] pointer-events-none ${
              isDark ? 'bg-purple-600/30' : 'bg-[#9861dd]/25'
            }`}
          />
        )}
        <img
          src={LOGO_SRC}
          alt={showProducts ? '' : 'Pa_mSiKA'}
          decoding="async"
          draggable={false}
          className={`relative w-full h-full object-contain select-none pointer-events-none drop-shadow-[0_20px_45px_rgba(89,22,236,0.25)] ${
            isCard ? 'p-2' : 'animate-subtle-float'
          }`}
        />
      </div>

      {showProducts && (
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label={`Live ${service.title} listings`}
          className={`absolute inset-0 ${radius} overflow-hidden ring-1 ${
            isCard ? '' : 'animate-subtle-float shadow-[0_20px_45px_rgba(89,22,236,0.18)]'
          } ${isDark ? 'ring-white/10 bg-slate-900' : 'ring-black/5 bg-white'}`}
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
                {isCard ? (
                  <div className="absolute left-4 bottom-4 max-w-[62%] space-y-1.5">
                    <div className="text-white text-[15px] font-bold leading-snug line-clamp-2 drop-shadow">{p.name}</div>
                    <span className="inline-block rounded-full bg-white px-3 py-1 text-sm font-extrabold text-[#5219ea] shadow">
                      {formatPrice(p.price)}
                    </span>
                  </div>
                ) : (
                  <div className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 max-w-[calc(100%-7.5rem)] space-y-2">
                    <div className="text-white text-sm sm:text-xl font-bold leading-snug line-clamp-2 drop-shadow">{p.name}</div>
                    <span className="inline-block rounded-full bg-white px-3 py-1 text-sm sm:text-lg font-extrabold text-[#5219ea] shadow">
                      {formatPrice(p.price)}
                    </span>
                  </div>
                )}
              </a>
            );
          })}

          <span
            className={`absolute z-10 pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur font-semibold text-white ${
              isCard ? 'top-3 left-3 px-2.5 py-1 text-[11px]' : 'top-4 left-4 sm:top-6 sm:left-6 px-3 py-1 text-[11px] sm:text-xs'
            }`}
          >
            <span className="relative flex w-2 h-2" aria-hidden="true">
              <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
            </span>
            {isCard ? 'Live' : 'Live on the marketplace'}
          </span>

          {isCard && count > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActive((current - 1 + count) % count)}
                aria-label="Previous product"
                className="absolute z-10 left-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActive((current + 1) % count)}
                aria-label="Next product"
                className="absolute z-10 right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-white"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {count > 1 && (
            <div
              className={`absolute z-10 flex items-center ${
                isCard ? 'bottom-3 right-3' : 'bottom-3 right-3 sm:bottom-5 sm:right-5'
              }`}
            >
              {visible.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show product ${i + 1} of ${count}`}
                  aria-current={i === current}
                  className={`${isCard ? 'p-1' : 'p-1.5'} cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-full`}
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