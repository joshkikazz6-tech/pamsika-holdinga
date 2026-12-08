import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  ArrowRight,
  ArrowUpRight,
  Download,
  ChevronLeft,
  ChevronRight,
  User,
  Mail,
  MoveHorizontal,
  LayoutGrid,
} from 'lucide-react';
import { ECOSYSTEM_SERVICES, type EcosystemService } from '../types/ecosystem.ts';
import PaMsikaLogo from './PaMsikaLogo.tsx';
import LearnMoreModal from './LearnMoreModal.tsx';
import { useAuth } from '../lib/AuthContext.tsx';
import { fetchListings } from '../lib/marketplace.ts';
import { useMarketplaceStatus } from '../lib/useMarketplaceStatus.ts';
import ServiceShowcase from './ServiceShowcase.tsx';
import EcosystemMobile from './EcosystemMobile.tsx';
import { useIsMobile } from '../lib/useIsMobile.ts';

interface ExploreEcosystemProps {
  onNavigateHome: () => void;
  onNavigateStore?: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAppsModal: () => void;
  onOpenContactModal: () => void;
  onOpenProfileModal: () => void;
}

// Same focus ring as HomePage
const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec] dark:focus-visible:outline-purple-400';

const TOTAL = ECOSYSTEM_SERVICES.length;
const clamp1 = (n: number) => Math.max(-1, Math.min(1, n));

// Slide-in animation lives here so no other file has to change.
// Reduced-motion users get no movement at all (including the floating showcase).
const localCss = `
@keyframes ecoInRight { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; } }
@keyframes ecoInLeft  { from { opacity: 0; transform: translateX(-28px); } to { opacity: 1; transform: none; } }
.eco-in-right { animation: ecoInRight 450ms cubic-bezier(.2,.7,.2,1) both; }
.eco-in-left  { animation: ecoInLeft 450ms cubic-bezier(.2,.7,.2,1) both; }
@media (prefers-reduced-motion: reduce) {
  .eco-in-right, .eco-in-left, .animate-subtle-float { animation: none !important; }
}
`;

function EcosystemSlides({
  onNavigateHome,
  isDark,
  onToggleTheme,
  onOpenContactModal,
  onOpenProfileModal,
}: ExploreEcosystemProps) {
  const auth = useAuth();
  const signedIn = Boolean(auth.user);

  const [slide, setSlide] = useState<{ index: number; dir: 'left' | 'right' }>({ index: 0, dir: 'right' });
  const [modalService, setModalService] = useState<EcosystemService | null>(null);

  // Checks (and wakes) the marketplace so its listings and the button below are ready quickly.
  const marketplaceStatus = useMarketplaceStatus();

  const rootRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const index = slide.index;
  const service = ECOSYSTEM_SERVICES[index];

  const step = useCallback((delta: number) => {
    setSlide((s) => {
      // loops: after the last card comes the first one, before the first comes the last
      const next = (s.index + delta + TOTAL) % TOTAL;
      return { index: next, dir: delta > 0 ? 'right' : 'left' };
    });
  }, []);

  const goTo = useCallback((to: number) => {
    setSlide((s) => (to === s.index ? s : { index: to, dir: to > s.index ? 'right' : 'left' }));
  }, []);

  // Keyboard arrows (ignored while any dialog is open or while typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (modalService || document.querySelector('[aria-modal="true"]')) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      step(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, modalService]);

  // Illustration tilt: pointer devices only, no React re-renders, one DOM write per frame,
  // disabled for reduced-motion users.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (reduce.matches || !fine.matches) return;
    let raf = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      raf = 0;
      if (tiltRef.current) {
        tiltRef.current.style.transform = `perspective(1000px) rotateY(${nx * 4}deg) rotateX(${-ny * 4}deg)`;
      }
    };
    const onMove = (e: MouseEvent) => {
      const r = rootRef.current?.getBoundingClientRect();
      if (!r) return;
      nx = clamp1((e.clientX - (r.left + r.width * 0.75)) / (r.width * 0.25));
      ny = clamp1((e.clientY - (r.top + r.height * 0.5)) / (r.height * 0.5));
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Fetch the live products for this slide and its neighbours ahead of time,
  // so the next swap never shows an empty frame.
  useEffect(() => {
    [index, index - 1, index + 1].forEach((i) => {
      const svc = ECOSYSTEM_SERVICES[(i + TOTAL) % TOTAL];
      if (svc.listings) fetchListings(svc.listings.category).catch(() => undefined);
    });
  }, [index]);

  // Touch swipe: horizontal intent only
  const onTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touchStart.current;
    touchStart.current = null;
    if (!s) return;
    const dx = s.x - e.changedTouches[0].clientX;
    const dy = s.y - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) step(dx > 0 ? 1 : -1);
  };

  const pad = 'px-5 sm:px-8 lg:px-12';
  const animClass = slide.dir === 'right' ? 'eco-in-right' : 'eco-in-left';

  const arrowClass = `w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white border-2 border-white/30 shadow-[0_6px_16px_-2px_rgba(89,22,236,0.55)] transition-all active:scale-95 hover:scale-105 cursor-pointer ${focusRing} ${
    isDark ? 'bg-purple-500 hover:bg-purple-400' : 'bg-[#5219ea] hover:bg-[#4512d1]'
  }`;

  return (
    <div
      ref={rootRef}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}
      className={`relative h-dvh w-full overflow-hidden flex flex-col selection:bg-[#5916ec]/20 transition-colors duration-500 ${
        isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfafd] text-[#141723]'
      }`}
    >
      <style>{localCss}</style>

      {/* ---------- Background (same aurora language as the home page) ---------- */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        {isDark ? (
          <>
            <div className="absolute -top-12 -right-12 w-[60vw] h-[80vh] rounded-full blur-[120px] bg-purple-900/35" />
            <div className="absolute -bottom-24 left-[30%] w-[50vw] h-[60vh] rounded-full blur-[130px] bg-amber-900/20" />
          </>
        ) : (
          <>
            <div className="absolute -top-12 -right-12 w-[60vw] h-[80vh] rounded-full blur-[120px] bg-[#9b66db]/22" />
            <div className="absolute -bottom-24 left-[30%] w-[50vw] h-[60vh] rounded-full blur-[130px] bg-[#fae8b4]/45" />
          </>
        )}
      </div>

      {/* ---------- Header: one slim row, identical to the home page ---------- */}
      <header
        className={`relative z-30 shrink-0 h-16 lg:h-[72px] flex items-center justify-between gap-2 ${pad} max-[350px]:px-3 border-b backdrop-blur-md transition-colors duration-300 ${
          isDark ? 'border-slate-800/80 bg-[#0d0f17]/70' : 'border-black/[0.06] bg-white/60'
        }`}
      >
        <button
          onClick={onNavigateHome}
          className={`group shrink-0 rounded-lg cursor-pointer ${focusRing}`}
          aria-label="Pa_mSiKa Holdings home"
        >
          <PaMsikaLogo size="header" />
        </button>

        <div className="flex items-center gap-1.5 max-[350px]:gap-1 min-[400px]:gap-2 sm:gap-3">
          <button
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className={`w-10 h-10 max-[350px]:w-9 max-[350px]:h-9 shrink-0 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${focusRing} ${
              isDark ? 'bg-slate-800 text-amber-300 hover:bg-slate-700' : 'bg-[#ece6f7] text-[#1e2029] hover:bg-[#e1daee]'
            }`}
          >
            {isDark ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>

          {/* "Explore Apps" takes the user back to the home page (what Overview used to do) */}
          <button
            onClick={onNavigateHome}
            className={`hidden min-[480px]:inline-flex items-center h-10 px-4 sm:px-5 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white text-sm font-semibold shadow-[0_4px_14px_rgba(89,22,236,0.3)] transition-all active:scale-95 whitespace-nowrap cursor-pointer ${focusRing}`}
          >
            Explore Apps
          </button>
          <button
            onClick={onNavigateHome}
            aria-label="Explore Apps"
            title="Explore Apps"
            className={`min-[480px]:hidden w-10 h-10 max-[350px]:w-9 max-[350px]:h-9 shrink-0 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${focusRing} ${
              isDark ? 'bg-purple-500/15 text-purple-300 hover:bg-purple-500/25' : 'bg-[#5916ec]/10 text-[#5916ec] hover:bg-[#5916ec]/15'
            }`}
          >
            <LayoutGrid className="w-[18px] h-[18px]" />
          </button>

          <button
            onClick={onOpenContactModal}
            className={`hidden sm:inline-flex items-center h-10 px-5 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] text-sm font-semibold shadow-sm transition-all active:scale-95 whitespace-nowrap cursor-pointer ${focusRing}`}
          >
            Get in Touch
          </button>
          <button
            onClick={onOpenContactModal}
            aria-label="Get in touch"
            className={`sm:hidden w-10 h-10 max-[350px]:w-9 max-[350px]:h-9 shrink-0 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] flex items-center justify-center shadow-sm transition-all active:scale-95 cursor-pointer ${focusRing}`}
          >
            <Mail className="w-[18px] h-[18px]" />
          </button>

          <button
            onClick={onOpenProfileModal}
            aria-label={signedIn ? 'Your account' : 'Sign in'}
            title={signedIn ? 'Your account' : 'Sign in'}
            className={`relative w-10 h-10 max-[350px]:w-9 max-[350px]:h-9 shrink-0 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white flex items-center justify-center shadow-[0_4px_14px_rgba(89,22,236,0.3)] transition-all active:scale-95 cursor-pointer ${focusRing}`}
          >
            <User className="w-[18px] h-[18px]" />
            {signedIn && (
              <span
                className={`absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 ${
                  isDark ? 'border-[#0d0f17]' : 'border-white'
                }`}
              />
            )}
          </button>
        </div>
      </header>

      {/* ---------- Slide: sized from the available height, never scrolls ---------- */}
      <main
        aria-label="Ecosystem services"
        className={`relative z-10 flex-1 min-h-0 ${pad} py-[clamp(0.5rem,2vh,1.5rem)]`}
      >
        <p className="sr-only" aria-live="polite">
          {`Service ${index + 1} of ${TOTAL}: ${service.title}`}
        </p>

        <div className="h-full min-h-0 flex flex-col gap-[clamp(0.5rem,2vh,1.5rem)] landscape:sm:grid landscape:sm:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] landscape:sm:grid-rows-[minmax(0,1fr)] landscape:sm:gap-x-[clamp(1rem,3vw,3rem)]">
          {/* Text column (its width drives the title size via cqw) */}
          <div className="[container-type:inline-size] min-w-0 shrink-0 landscape:sm:shrink flex flex-col justify-center landscape:sm:min-h-0">
            <div key={service.id} className={animClass}>
              <div className="w-16 sm:w-20 h-1.5 rounded-full bg-[#5219ea] mb-[clamp(0.5rem,2.2vh,1.75rem)]" />

              <h1
                style={{ fontSize: 'clamp(2.25rem, min(12.5cqw, 11vh), 6.5rem)' }}
                className={`font-black tracking-[-0.04em] leading-[0.98] select-none ${
                  isDark ? 'text-white' : 'text-[#141723]'
                }`}
              >
                <span className="block">{service.displayTitle[0]}</span>{' '}
                <span className="block">{service.displayTitle[1]}</span>
              </h1>

              <p
                style={{ fontSize: 'clamp(0.875rem, min(2.1vw, 2.7vh), 1.375rem)' }}
                className="font-medium leading-snug text-slate-600 dark:text-slate-300 mt-[clamp(0.5rem,2vh,1.5rem)] max-w-[32rem] line-clamp-3 [@media(max-height:520px)]:line-clamp-2"
              >
                {service.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-[clamp(0.75rem,3.2vh,2.5rem)]">
                <button
                  onClick={() => setModalService(service)}
                  style={{ height: 'clamp(2.5rem, 6.2vh, 3.5rem)', fontSize: 'clamp(0.8125rem, 1.9vh, 1rem)', paddingInline: 'clamp(0.75rem, 4.5cqw, 2rem)' }}
                  className={`group inline-flex items-center gap-2 sm:gap-3 rounded-full bg-[#5219ea] hover:bg-[#4512d1] text-white font-bold whitespace-nowrap shadow-[0_10px_24px_-6px_rgba(82,25,234,0.5)] hover:shadow-[0_14px_30px_-6px_rgba(82,25,234,0.62)] transition-all active:scale-95 cursor-pointer ${focusRing}`}
                >
                  <span className="text-white" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>
                    Learn More
                  </span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-1" />
                </button>

                <a
                  href={service.cta.href}
                  {...(service.cta.kind === 'external'
                    ? { target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${service.cta.label} (opens in a new tab)` }
                    : {})}
                  style={{ height: 'clamp(2.5rem, 6.2vh, 3.5rem)', fontSize: 'clamp(0.8125rem, 1.9vh, 1rem)', paddingInline: 'clamp(0.75rem, 4.5cqw, 1.75rem)' }}
                  className={`inline-flex items-center gap-2 rounded-full border font-semibold whitespace-nowrap shadow-sm backdrop-blur-md transition-all active:scale-95 cursor-pointer ${focusRing} ${
                    isDark
                      ? 'border-purple-400 text-purple-300 hover:bg-purple-950/40 bg-slate-800/60'
                      : 'border-[#5219ea] text-[#5219ea] hover:bg-[#5219ea]/5 bg-white/70'
                  }`}
                >
                  <span>{service.cta.label}</span>
                  {service.cta.kind === 'external' ? (
                    <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={2.2} />
                  ) : (
                    <Download className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={2.2} />
                  )}
                </a>
              </div>

              {service.cta.kind === 'external' && marketplaceStatus !== 'checking' && (
                <p
                  role="status"
                  className="mt-[clamp(0.4rem,1.4vh,0.9rem)] flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 [@media(max-height:520px)]:hidden"
                >
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      marketplaceStatus === 'online'
                        ? 'bg-emerald-500'
                        : marketplaceStatus === 'waking'
                        ? 'bg-amber-500 motion-safe:animate-pulse'
                        : 'bg-slate-400'
                    }`}
                  />
                  {marketplaceStatus === 'online'
                    ? 'Marketplace is online'
                    : marketplaceStatus === 'waking'
                    ? 'Marketplace is waking up. It may take a moment to open.'
                    : 'Marketplace is unreachable right now'}
                </p>
              )}
            </div>
          </div>

          {/* Illustration: always a square = the smaller of the free width and free height */}
          <div className="relative flex-1 min-h-0 min-w-0 [container-type:size] flex items-center justify-center landscape:sm:flex-none">
            <div
              ref={tiltRef}
              style={{ width: 'min(100cqw, 100cqh, 840px)', aspectRatio: '1 / 1' }}
              className="relative transition-transform duration-300 ease-out"
            >
              <div key={service.id} className={`absolute inset-0 ${animClass}`}>
                <div
                  className={`absolute inset-[8%] rounded-full blur-[60px] pointer-events-none ${
                    isDark ? 'bg-purple-600/30' : 'bg-[#9861dd]/25'
                  }`}
                />
                <ServiceShowcase service={service} isDark={isDark} />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ---------- Pagination: arrows, hint and 6 dots, always on screen ---------- */}
      <footer
        className={`relative z-20 shrink-0 grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 py-1 sm:py-0 sm:h-12 ${pad}`}
      >
        <button
          onClick={() => step(-1)}
          aria-label="Previous service"
          title="Previous service (Left Arrow)"
          className={`${arrowClass} col-start-1 row-start-2 sm:row-start-1`}
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={3} />
        </button>

        <div className="contents sm:flex sm:items-center sm:gap-5 sm:col-start-2 sm:row-start-1 sm:justify-self-center">
          <p
            className={`col-span-3 row-start-1 justify-self-center sm:col-auto sm:row-auto flex items-center gap-1.5 whitespace-nowrap text-[11.5px] max-[350px]:text-[10.5px] sm:text-[13px] font-bold select-none ${
              isDark ? 'text-slate-100' : 'text-[#141723]'
            }`}
          >
            <MoveHorizontal className="w-4 h-4 text-[#5219ea] dark:text-purple-300" strokeWidth={2.8} aria-hidden="true" />
            <span>Swipe or use arrows to explore more services</span>
          </p>

          <div
            role="group"
            aria-label="Choose a service"
            className="col-start-2 row-start-2 justify-self-center sm:col-auto sm:row-auto flex items-center"
          >
            {ECOSYSTEM_SERVICES.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.id}
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}: ${s.title}`}
                  aria-current={active ? 'true' : undefined}
                  title={`${i + 1}. ${s.title}`}
                  className={`h-6 px-1 flex items-center justify-center rounded-full cursor-pointer ${focusRing}`}
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all duration-300 ${
                      active
                        ? 'w-7 bg-[#5219ea] shadow-[0_2px_8px_rgba(82,25,234,0.4)]'
                        : isDark
                        ? 'w-2.5 bg-slate-600'
                        : 'w-2.5 bg-[#c4b6ea]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => step(1)}
          aria-label="Next service"
          title="Next service (Right Arrow)"
          className={`${arrowClass} col-start-3 row-start-2 sm:row-start-1`}
        >
          <ChevronRight className="w-6 h-6" strokeWidth={3} />
        </button>
      </footer>

      {/* The details modal scrolls inside itself; the page never does */}
      <LearnMoreModal service={modalService} onClose={() => setModalService(null)} isDark={isDark} />
    </div>
  );
}

/** Phones (under 768px) get the scrolling list of division cards; larger screens keep the full-screen slides. */
export default function ExploreEcosystem(props: ExploreEcosystemProps) {
  const isMobile = useIsMobile();
  return isMobile ? <EcosystemMobile {...props} /> : <EcosystemSlides {...props} />;
}