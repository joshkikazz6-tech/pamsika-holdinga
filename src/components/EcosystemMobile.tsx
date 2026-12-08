import { useCallback, useEffect, useState, type ComponentType } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Car,
  ChevronUp,
  Download,
  House,
  Moon,
  Smartphone,
  Store,
  Sun,
} from 'lucide-react';
import { ECOSYSTEM_SERVICES, type EcosystemService } from '../types/ecosystem.ts';
import PaMsikaLogo from './PaMsikaLogo.tsx';
import LearnMoreModal from './LearnMoreModal.tsx';
import MobileNav, { type MobileRoute } from './MobileNav.tsx';
import ServiceShowcase from './ServiceShowcase.tsx';
import { useAuth } from '../lib/AuthContext.tsx';
import { useMarketplaceStatus } from '../lib/useMarketplaceStatus.ts';

interface EcosystemMobileProps {
  onNavigateHome: () => void;
  onNavigateStore?: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenContactModal: () => void;
  onOpenProfileModal: () => void;
}

type IconProps = { className?: string; strokeWidth?: number };

/** Clothes hanger (the icon set has no hanger). */
function HangerIcon({ className, strokeWidth = 1.8 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 8V6.6a2.3 2.3 0 1 0-2.3-2.3" />
      <path d="M12 8 3.6 14.4a1.4 1.4 0 0 0 .85 2.5h15.1a1.4 1.4 0 0 0 .85-2.5L12 8Z" />
    </svg>
  );
}

const ICONS: Record<string, ComponentType<IconProps>> = {
  fashion: HangerIcon,
  'real-estate': House,
  electronics: Smartphone,
  motors: Car,
  ntchito: Briefcase,
  dolo: Store,
};

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec] dark:focus-visible:outline-purple-400';

/** Black circle with a gold ring and gold line icon, as in the design. */
function IconBadge({ id }: { id: string }) {
  const Icon = ICONS[id] ?? Store;
  return (
    <span className="w-12 h-12 shrink-0 rounded-full bg-black ring-2 ring-[#c59846]/80 shadow-md flex items-center justify-center">
      <Icon className="w-6 h-6 text-[#e2bc54]" strokeWidth={1.6} />
    </span>
  );
}

function DivisionCard({
  service,
  isDark,
  onLearnMore,
}: {
  service: EcosystemService;
  isDark: boolean;
  onLearnMore: () => void;
}) {
  const external = service.cta.kind === 'external';
  return (
    <article
      aria-labelledby={`div-${service.id}`}
      className={`rounded-[28px] p-4 border ${
        isDark
          ? 'bg-[#121622]/90 border-slate-700/60 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)]'
          : 'bg-white border-[#ece6f7] shadow-[0_12px_32px_-14px_rgba(82,25,234,0.22)]'
      }`}
    >
      <div className="flex items-center gap-3">
        <IconBadge id={service.id} />
        <div className="min-w-0">
          <h2 id={`div-${service.id}`} className="text-[17px] font-extrabold leading-tight tracking-tight">
            {service.title}
          </h2>
          <p className="text-[13px] leading-snug text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
            {service.shortDescription}
          </p>
        </div>
      </div>

      {/* Wide photo strip: live marketplace products, or the logo when there is nothing to show */}
      <div className="relative mt-4 w-full aspect-[5/2]">
        <ServiceShowcase service={service} isDark={isDark} variant="card" />
      </div>

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={onLearnMore}
          className={`shrink-0 min-h-11 px-4 rounded-full bg-[#5219ea] hover:bg-[#4512d1] text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_20px_-6px_rgba(82,25,234,0.5)] active:scale-95 transition-all cursor-pointer ${focusRing}`}
        >
          <span style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>Learn More</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <a
          href={service.cta.href}
          {...(external
            ? { target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${service.cta.label} (opens in a new tab)` }
            : {})}
          className={`flex-1 min-w-0 min-h-11 px-2.5 py-1.5 rounded-full border text-[13px] font-bold leading-tight text-center inline-flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer ${focusRing} ${
            isDark
              ? 'border-purple-400 text-purple-300 hover:bg-purple-950/40'
              : 'border-[#5219ea] text-[#5219ea] hover:bg-[#5219ea]/5'
          }`}
        >
          <span>{service.cta.label}</span>
          {external ? <ArrowUpRight className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
        </a>
      </div>
    </article>
  );
}

export default function EcosystemMobile({
  onNavigateHome,
  onNavigateStore,
  isDark,
  onToggleTheme,
  onOpenContactModal,
  onOpenProfileModal,
}: EcosystemMobileProps) {
  const auth = useAuth();
  const [modalService, setModalService] = useState<EcosystemService | null>(null);
  const [showTop, setShowTop] = useState(false);
  const marketplaceStatus = useMarketplaceStatus();
  const closeModal = useCallback(() => setModalService(null), []);

  // The back-to-top button appears after a little scrolling.
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toTop = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  };

  const navigate = (route: MobileRoute) => {
    if (route === 'home') onNavigateHome();
    else if (route === 'store') onNavigateStore?.();
  };

  return (
    <div
      style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}
      className={`relative min-h-dvh overflow-x-clip selection:bg-[#5916ec]/20 transition-colors duration-500 ${
        isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfafd] text-[#141723]'
      }`}
    >
      {/* Soft lavender glow, top right */}
      <div className="absolute inset-x-0 top-0 h-[560px] pointer-events-none select-none overflow-hidden [mask-image:linear-gradient(to_bottom,#000_45%,transparent)]" aria-hidden="true">
        <div className={`absolute -top-28 -right-24 w-[22rem] h-[22rem] rounded-full ${isDark ? 'bg-purple-800/30' : 'bg-[#dccfff]/70'} blur-2xl`} />
        <div className={`absolute top-24 -right-40 w-[26rem] h-[26rem] rounded-full ${isDark ? 'bg-purple-900/20' : 'bg-[#efe7ff]/80'} blur-3xl`} />
      </div>

      <header
        className={`sticky top-0 z-30 h-[72px] px-4 flex items-center justify-between gap-3 border-b backdrop-blur-md ${
          isDark ? 'bg-[#0d0f17]/85 border-slate-800/80' : 'bg-white/85 border-black/[0.05]'
        }`}
      >
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="Pa_mSiKa Holdings home"
          className={`group rounded-lg cursor-pointer ${focusRing}`}
        >
          <PaMsikaLogo size="md" />
        </button>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${focusRing} ${
              isDark ? 'bg-slate-800 text-amber-300 hover:bg-slate-700' : 'bg-[#ece6f7] text-[#1e2029] hover:bg-[#e1daee]'
            }`}
          >
            {isDark ? <Moon className="w-[19px] h-[19px]" /> : <Sun className="w-[19px] h-[19px]" />}
          </button>
          <MobileNav
            isDark={isDark}
            signedIn={Boolean(auth.user)}
            current="ecosystem"
            onNavigate={navigate}
            onOpenContact={onOpenContactModal}
            onOpenProfile={onOpenProfileModal}
          />
        </div>
      </header>

      <main className="relative z-10 px-4 pt-7 pb-28">
        <div className="w-16 h-1.5 rounded-full bg-[#5219ea] mb-4" />
        <h1 className="text-[2.6rem] sm:text-5xl font-black tracking-[-0.04em] leading-[1.02]">
          <span className="block">Explore Our</span>
          <span
            className={`block bg-gradient-to-r bg-clip-text text-transparent ${
              isDark ? 'from-[#8f63ff] to-[#c0a6ff]' : 'from-[#4a14e0] to-[#7b4dff]'
            }`}
          >
            Divisions
          </span>
        </h1>
        <p className="mt-3 text-[15px] font-medium leading-snug text-slate-600 dark:text-slate-300 max-w-[22rem]">
          Discover our growing portfolio of services and solutions.
        </p>

        {(marketplaceStatus === 'waking' || marketplaceStatus === 'offline') && (
          <p role="status" className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full shrink-0 ${
                marketplaceStatus === 'waking' ? 'bg-amber-500 motion-safe:animate-pulse' : 'bg-slate-400'
              }`}
            />
            {marketplaceStatus === 'waking'
              ? 'Marketplace is waking up. Products may take a moment to appear.'
              : 'Marketplace is unreachable right now'}
          </p>
        )}

        <ul className="mt-7 space-y-5">
          {ECOSYSTEM_SERVICES.map((service) => (
            <li key={service.id}>
              <DivisionCard service={service} isDark={isDark} onLearnMore={() => setModalService(service)} />
            </li>
          ))}
        </ul>

        <p className="mt-10 text-center text-xs text-slate-400">&copy; {new Date().getFullYear()} Pa_mSiKa Holdings Ltd.</p>
      </main>

      {showTop && (
        <button
          type="button"
          onClick={toTop}
          aria-label="Back to top"
          style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
          className={`fixed right-5 z-40 w-[52px] h-[52px] rounded-full bg-[#5219ea] hover:bg-[#4512d1] text-white flex items-center justify-center shadow-[0_10px_24px_-4px_rgba(82,25,234,0.6)] active:scale-95 transition-all cursor-pointer ${focusRing}`}
        >
          <ChevronUp className="w-7 h-7" strokeWidth={2.6} />
        </button>
      )}

      <LearnMoreModal service={modalService} isDark={isDark} onClose={closeModal} />
    </div>
  );
}