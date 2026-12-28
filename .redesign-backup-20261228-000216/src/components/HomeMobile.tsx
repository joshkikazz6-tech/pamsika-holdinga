import { ArrowRight, Download, LayoutGrid } from 'lucide-react';
import { IconBadge, MobileGlow, MobileHeader } from './MobileKit.tsx';
import type { MobileRoute } from './MobileNav.tsx';

interface HomeMobileProps {
  isDark: boolean;
  signedIn: boolean;
  onToggleTheme: () => void;
  onNavigate: (route: MobileRoute) => void;
  onOpenContact: () => void;
  onOpenProfile: () => void;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec] dark:focus-visible:outline-purple-400';

export default function HomeMobile({
  isDark,
  signedIn,
  onToggleTheme,
  onNavigate,
  onOpenContact,
  onOpenProfile,
}: HomeMobileProps) {
  const card = `rounded-[28px] p-5 border ${
    isDark
      ? 'bg-[#121622]/90 border-slate-700/60 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)]'
      : 'bg-white border-[#ece6f7] shadow-[0_12px_32px_-14px_rgba(82,25,234,0.22)]'
  }`;

  return (
    <div
      style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}
      className={`relative min-h-dvh overflow-x-clip selection:bg-[#5916ec]/20 transition-colors duration-500 ${
        isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfafd] text-[#141723]'
      }`}
    >
      <MobileGlow isDark={isDark} />

      <MobileHeader
        isDark={isDark}
        signedIn={signedIn}
        current="home"
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        onOpenContact={onOpenContact}
        onOpenProfile={onOpenProfile}
      />

      <main className="relative z-10 px-4 pt-7 pb-10">
        <div className="w-16 h-1.5 rounded-full bg-[#5219ea] mb-4" />
        <h1 className="text-[3.4rem] font-black tracking-[-0.045em] leading-none">Welcome</h1>

        {/* The round logo as the hero artwork */}
        <div className="relative mt-5 mx-auto w-[min(64vw,16.5rem)] aspect-square" aria-hidden="true">
          <div className={`absolute inset-[6%] rounded-full blur-[60px] ${isDark ? 'bg-purple-600/30' : 'bg-[#9861dd]/30'}`} />
          <img
            src="/assets/brand/hero_orb.png"
            alt=""
            decoding="async"
            draggable={false}
            className="relative w-full h-full object-contain animate-subtle-float drop-shadow-[0_20px_45px_rgba(89,22,236,0.25)] select-none"
          />
        </div>

        <ul className="mt-8 space-y-5">
          <li>
            <article aria-labelledby="home-ecosystem" className={card}>
              <div className="flex items-center gap-3">
                <IconBadge Icon={LayoutGrid} />
                <div className="min-w-0">
                  <h2 id="home-ecosystem" className="text-[17px] font-extrabold leading-tight tracking-tight">
                    Explore Ecosystem
                  </h2>
                  <p className="text-[13px] leading-snug text-slate-500 dark:text-slate-400 mt-0.5">
                    Discover our growing portfolio of services and solutions.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ecosystem')}
                className={`mt-4 w-full min-h-12 rounded-full bg-[#5219ea] hover:bg-[#4512d1] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(82,25,234,0.5)] active:scale-[0.98] transition-all cursor-pointer ${focusRing}`}
              >
                <span style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>Explore Ecosystem</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          </li>

          <li>
            <article aria-labelledby="home-apps" className={card}>
              <div className="flex items-center gap-3">
                <IconBadge Icon={Download} />
                <div className="min-w-0">
                  <h2 id="home-apps" className="text-[17px] font-extrabold leading-tight tracking-tight">
                    Flagship Apps
                  </h2>
                  <p className="text-[13px] leading-snug text-slate-500 dark:text-slate-400 mt-0.5">
                    Download apps from the Pa_mSiKa ecosystem.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('store')}
                className={`mt-4 w-full min-h-12 rounded-full border text-sm font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer ${focusRing} ${
                  isDark
                    ? 'border-purple-400 text-purple-300 hover:bg-purple-950/40'
                    : 'border-[#5219ea] text-[#5219ea] hover:bg-[#5219ea]/5'
                }`}
              >
                Download Flagship Apps
                <Download className="w-4 h-4" />
              </button>
            </article>
          </li>
        </ul>

        <p className="mt-8 text-center text-xs text-slate-400">&copy; {new Date().getFullYear()} Pa_mSiKa Holdings Ltd.</p>
      </main>
    </div>
  );
}