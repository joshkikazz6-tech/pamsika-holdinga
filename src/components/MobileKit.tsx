import type { ComponentType } from 'react';
import { Moon, Sun } from 'lucide-react';
import PaMsikaLogo from './PaMsikaLogo.tsx';
import MobileNav, { type MobileRoute } from './MobileNav.tsx';

export type IconProps = { className?: string; strokeWidth?: number };

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec] dark:focus-visible:outline-purple-400';

/** Soft lavender glow in the top right corner, shared by the phone pages. */
export function MobileGlow({ isDark }: { isDark: boolean }) {
  return (
    <div
      className="absolute inset-x-0 top-0 h-[560px] pointer-events-none select-none overflow-hidden [mask-image:linear-gradient(to_bottom,#000_45%,transparent)]"
      aria-hidden="true"
    >
      <div className={`absolute -top-28 -right-24 w-[22rem] h-[22rem] rounded-full ${isDark ? 'bg-purple-800/30' : 'bg-[#dccfff]/70'} blur-2xl`} />
      <div className={`absolute top-24 -right-40 w-[26rem] h-[26rem] rounded-full ${isDark ? 'bg-purple-900/20' : 'bg-[#efe7ff]/80'} blur-3xl`} />
    </div>
  );
}

interface MobileHeaderProps {
  isDark: boolean;
  signedIn: boolean;
  current: MobileRoute;
  onToggleTheme: () => void;
  onNavigate: (route: MobileRoute) => void;
  onOpenContact: () => void;
  onOpenProfile: () => void;
  variant?: 'default' | 'home';
}

/** Logo on the left; sun button and hamburger on the right. */
export function MobileHeader({
  isDark,
  signedIn,
  current,
  onToggleTheme,
  onNavigate,
  onOpenContact,
  onOpenProfile,
  variant = 'default',
}: MobileHeaderProps) {
  const home = variant === 'home';

  return (
    <header
      className={`sticky top-0 z-30 h-[72px] ${home ? 'px-3 min-[360px]:px-4' : 'px-4'} flex items-center justify-between gap-3 border-b backdrop-blur-md ${
        isDark ? 'bg-[#0d0f17]/85 border-slate-800/80' : 'bg-white/85 border-black/[0.05]'
      }`}
    >
      <button
        type="button"
        onClick={() => onNavigate('home')}
        aria-label="Pa_mSiKa Holdings home"
        className={`group rounded-lg cursor-pointer ${focusRing}`}
      >
        <PaMsikaLogo size="md" name={home ? 'Pa_mSiKA' : undefined} />
      </button>
      <div className={`flex items-center ${home ? 'gap-1.5 min-[360px]:gap-2.5' : 'gap-2.5'}`}>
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
          signedIn={signedIn}
          current={current}
          onNavigate={onNavigate}
          onOpenContact={onOpenContact}
          onOpenProfile={onOpenProfile}
          solid={home}
        />
      </div>
    </header>
  );
}

/** Black circle with a gold ring and gold line icon, as in the design. */
export function IconBadge({ Icon }: { Icon: ComponentType<IconProps> }) {
  return (
    <span className="w-12 h-12 shrink-0 rounded-full bg-black ring-2 ring-[#c59846]/80 shadow-md flex items-center justify-center">
      <Icon className="w-6 h-6 text-[#e2bc54]" strokeWidth={1.6} />
    </span>
  );
}