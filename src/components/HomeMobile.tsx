import { ArrowRight, Download } from 'lucide-react';
import { MobileHeader } from './MobileKit.tsx';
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
  const pill = `w-full min-h-[3.75rem] px-3 min-[360px]:px-5 rounded-full inline-flex items-center justify-center gap-2 min-[360px]:gap-3 text-center transition-all duration-200 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer ${focusRing}`;
  const footerLink = `min-h-11 px-1.5 min-[360px]:px-2.5 cursor-pointer hover:underline ${focusRing}`;

  return (
    <div
      className={`relative isolate flex min-h-dvh flex-col overflow-x-clip font-['Montserrat',system-ui,sans-serif] selection:bg-[#5916ec]/20 transition-colors duration-500 ${
        isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfbfd] text-[#10102e]'
      }`}
    >
      <HomeBackdrop isDark={isDark} />

      <MobileHeader
        variant="home"
        isDark={isDark}
        signedIn={signedIn}
        current="home"
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        onOpenContact={onOpenContact}
        onOpenProfile={onOpenProfile}
      />

      <main className="relative flex flex-1 flex-col items-center px-[clamp(1.25rem,10vw,2.5rem)] pt-[clamp(1.25rem,5dvh,3rem)] pb-10">
        <div className="w-[min(56vw,32dvh,17rem)] min-w-40 aspect-square" aria-hidden="true">
          <img
            src="/assets/brand/hero_orb.png"
            alt=""
            decoding="async"
            draggable={false}
            className="w-full h-full object-contain select-none animate-subtle-float motion-reduce:animate-none drop-shadow-[0_18px_40px_rgba(89,22,236,0.35)]"
          />
        </div>

        <h1 className="mt-[clamp(2rem,7dvh,4.5rem)] text-[clamp(3rem,16.5vw,4.5rem)] font-black tracking-[-0.045em] leading-none">
          Welcome
        </h1>

        <div className="mt-8 flex w-full max-w-sm flex-col gap-5">
          <button
            type="button"
            onClick={() => onNavigate('ecosystem')}
            className={`${pill} bg-[#560ef0] hover:bg-[#4a0bd4] text-white text-[17px] font-bold shadow-[0_12px_26px_-10px_rgba(86,14,240,0.75)]`}
          >
            Explore Ecosystem
            <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('store')}
            className={`${pill} border text-[15px] min-[360px]:text-base font-semibold ${
              isDark
                ? 'bg-purple-500/15 border-purple-400/35 text-white hover:bg-purple-500/25'
                : 'bg-[#ece6fd]/90 border-[#d3c4f8] text-[#10102e] hover:bg-[#e3dafc]'
            }`}
          >
            <span className={`flex w-8 h-8 shrink-0 items-center justify-center rounded-lg border-2 ${isDark ? 'border-[#e2bc54] text-[#e2bc54]' : 'border-[#c98a0c] text-[#c98a0c]'}`}>
              <Download className="w-5 h-5" aria-hidden="true" />
            </span>
            Download Flagship Apps
          </button>
        </div>
      </main>

      <footer className={`relative px-4 pb-4 text-xs ${isDark ? 'text-slate-400' : 'text-[#55527a]'}`}>
        <p>&copy; {new Date().getFullYear()} Pa_mSiKA Holdings Ltd.</p>
        <nav aria-label="Footer" className={`flex flex-wrap items-center justify-end divide-x ${isDark ? 'text-purple-300 divide-purple-400/30' : 'text-[#3f14c4] divide-[#3f14c4]/25'}`}>
          <button type="button" onClick={() => onNavigate('ecosystem')} className={footerLink}>Explore Ecosystem</button>
          <button type="button" onClick={() => onNavigate('store')} className={footerLink}>Flagship Apps</button>
          <button type="button" onClick={onOpenContact} className={footerLink}>Contact</button>
        </nav>
      </footer>
    </div>
  );
}

/** Lavender and champagne light with flowing curves, behind the whole page. */
function HomeBackdrop({ isDark }: { isDark: boolean }) {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none select-none" aria-hidden="true">
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-[radial-gradient(90%_40%_at_100%_18%,rgba(109,40,217,0.42),transparent_70%),radial-gradient(70%_28%_at_0%_42%,rgba(197,152,70,0.13),transparent_70%),radial-gradient(80%_25%_at_100%_75%,rgba(197,152,70,0.12),transparent_70%),radial-gradient(100%_28%_at_60%_100%,rgba(91,33,182,0.3),transparent_70%)]'
            : 'bg-[radial-gradient(85%_36%_at_100%_18%,rgba(139,75,238,0.62),transparent_72%),radial-gradient(70%_26%_at_0%_42%,rgba(255,218,160,0.42),transparent_72%),radial-gradient(85%_26%_at_100%_73%,rgba(255,214,150,0.55),transparent_72%),radial-gradient(110%_24%_at_80%_100%,rgba(177,140,250,0.5),transparent_72%)]'
        }`}
      />
      <svg viewBox="0 0 390 760" preserveAspectRatio="none" fill="none" className={`absolute inset-0 w-full h-full ${isDark ? 'opacity-45' : ''}`}>
        <defs>
          <linearGradient id="homeCurveGold" x1="0" x2="1">
            <stop offset="0" stopColor="#f3cd83" stopOpacity="0" />
            <stop offset="0.55" stopColor="#efc06a" />
            <stop offset="1" stopColor="#fff3d6" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <path d="M40 390C190 345 260 345 390 185V245C300 370 210 400 40 390Z" fill="#fff" fillOpacity={isDark ? 0.05 : 0.28} />
        <path d="M40 390C190 345 260 345 390 185M95 380C250 370 310 300 390 215M45 230C80 180 110 160 150 140M0 735C130 725 250 640 390 610" stroke="url(#homeCurveGold)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <path d="M0 750C160 750 260 690 390 668V760H0Z" fill="#a78bfa" fillOpacity="0.16" />
      </svg>
    </div>
  );
}
