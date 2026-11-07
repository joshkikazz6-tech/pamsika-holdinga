import React, { useEffect, useRef, useState } from 'react';
import { Sun, Moon, ArrowRight, User, Mail, Download } from 'lucide-react';
import PaMsikaLogo from './PaMsikaLogo.tsx';

type Route = 'home' | 'ecosystem' | 'store';

interface HomePageProps {
  isDark: boolean;
  signedIn: boolean;
  onToggleTheme: () => void;
  onNavigate: (route: Route) => void;
  onOpenContact: () => void;
  onOpenProfile: () => void;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5916ec] dark:focus-visible:outline-purple-400';

export default function HomePage({
  isDark,
  signedIn,
  onToggleTheme,
  onNavigate,
  onOpenContact,
  onOpenProfile,
}: HomePageProps) {
  // Gentle 3D tilt of the orb (dark theme only)
  const rootRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  useEffect(() => {
    if (!isDark) return;
    const onMove = (e: MouseEvent) => {
      const r = rootRef.current?.getBoundingClientRect();
      if (!r) return;
      const x = (e.clientX - (r.left + r.width * 0.75)) / (r.width * 0.25);
      const y = (e.clientY - (r.top + r.height * 0.5)) / (r.height * 0.5);
      setTilt({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [isDark]);

  const pad = 'px-5 sm:px-8 lg:px-12';

  return (
    <div
      ref={rootRef}
      style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}
      className={`relative h-dvh w-full overflow-hidden flex flex-col selection:bg-[#5916ec]/20 transition-colors duration-500 ${
        isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfafd] text-[#141723]'
      }`}
    >
      {/* ---------- Background ---------- */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        {isDark ? (
          <>
            <div className="absolute -top-12 -right-12 w-[60vw] h-[80vh] rounded-full blur-[120px] bg-purple-900/35" />
            <div className="absolute -bottom-24 left-[30%] w-[50vw] h-[60vh] rounded-full blur-[130px] bg-amber-900/20" />
          </>
        ) : (
          <div className="hero-art absolute right-0 bottom-0 w-full h-[52%] lg:h-auto lg:top-[72px] lg:w-[58vw]" />
        )}
      </div>

      {/* ---------- Header: one slim row ---------- */}
      <header
        className={`relative z-30 shrink-0 h-16 lg:h-[72px] flex items-center justify-between gap-3 ${pad} border-b backdrop-blur-md transition-colors duration-300 ${
          isDark ? 'border-slate-800/80 bg-[#0d0f17]/70' : 'border-black/[0.06] bg-white/60'
        }`}
      >
        <button
          onClick={() => onNavigate('home')}
          className={`group rounded-lg cursor-pointer ${focusRing}`}
          aria-label="Pa_mSiKa Holdings home"
        >
          <PaMsikaLogo size="header" />
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${focusRing} ${
              isDark
                ? 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                : 'bg-[#ece6f7] text-[#1e2029] hover:bg-[#e1daee]'
            }`}
          >
            {isDark ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
          </button>

          <button
            onClick={onOpenContact}
            className={`hidden sm:inline-flex items-center h-10 px-5 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] text-sm font-semibold shadow-sm transition-all active:scale-95 whitespace-nowrap cursor-pointer ${focusRing}`}
          >
            Get in Touch
          </button>
          <button
            onClick={onOpenContact}
            aria-label="Get in touch"
            className={`sm:hidden w-10 h-10 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] flex items-center justify-center shadow-sm transition-all active:scale-95 cursor-pointer ${focusRing}`}
          >
            <Mail className="w-[18px] h-[18px]" />
          </button>

          <button
            onClick={onOpenProfile}
            aria-label={signedIn ? 'Your account' : 'Sign in'}
            title={signedIn ? 'Your account' : 'Sign in'}
            className={`relative w-10 h-10 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white flex items-center justify-center shadow-[0_4px_14px_rgba(89,22,236,0.3)] transition-all active:scale-95 cursor-pointer ${focusRing}`}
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

      {/* ---------- Hero ---------- */}
      <main className={`relative z-10 flex-1 min-h-0 flex items-start lg:items-center ${pad} pt-[7vh] sm:pt-[10vh] lg:pt-0`}>
        <div className="max-w-[44rem]">
          <h1
            style={{ fontSize: 'clamp(3rem, min(10vw, 15vh), 8.5rem)' }}
            className={`font-extrabold tracking-[-0.04em] leading-none select-none ${
              isDark ? 'text-white' : 'text-[#141723]'
            }`}
          >
            Welcome
          </h1>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-[clamp(1.25rem,4.5vh,2.75rem)]">
            <button
              onClick={() => onNavigate('ecosystem')}
              className={`group inline-flex items-center gap-3 h-12 lg:h-14 px-6 lg:px-8 rounded-full bg-[#5219ea] hover:bg-[#4512d1] text-white text-sm lg:text-base font-bold whitespace-nowrap shadow-[0_10px_24px_-6px_rgba(82,25,234,0.5)] hover:shadow-[0_14px_30px_-6px_rgba(82,25,234,0.62)] transition-all active:scale-95 cursor-pointer ${focusRing}`}
            >
              <span className="text-white" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>Explore Ecosystem</span>
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => onNavigate('store')}
              className={`inline-flex items-center gap-3 h-12 lg:h-14 px-5 lg:px-7 rounded-full border text-sm lg:text-base font-semibold whitespace-nowrap shadow-sm backdrop-blur-md transition-all active:scale-95 cursor-pointer ${focusRing} ${
                isDark
                  ? 'bg-slate-800/80 hover:bg-slate-800 text-slate-100 border-slate-700/80'
                  : 'bg-[#edeaf5]/90 hover:bg-[#e4e0f0] text-[#181c2b] border-white/70'
              }`}
            >
              <span className="w-6 h-6 rounded-md border-[1.5px] border-[#c59846] text-[#c59846] flex items-center justify-center shrink-0">
                <Download className="w-3.5 h-3.5" strokeWidth={2.2} />
              </span>
              Download Flagship Apps
            </button>
          </div>
        </div>
      </main>

      {/* ---------- Dark theme orb ---------- */}
      {isDark && (
        <div className="absolute z-0 pointer-events-none left-1/2 -translate-x-1/2 bottom-[7vh] w-[min(70vw,34vh)] lg:left-auto lg:translate-x-0 lg:right-[7vw] lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:w-[min(32vw,50vh,500px)] aspect-square">
          <div
            className="w-full h-full transition-transform duration-300 ease-out"
            style={{ transform: `perspective(1000px) rotateY(${tilt.x * 4}deg) rotateX(${-tilt.y * 4}deg)` }}
          >
            <div className="absolute inset-0 rounded-full blur-[70px] bg-purple-600/30" />
            <img
              src="/assets/brand/hero_orb.png"
              alt=""
              className="relative w-full h-full object-contain drop-shadow-[0_20px_45px_rgba(89,22,236,0.35)] animate-subtle-float"
            />
          </div>
        </div>
      )}

      {/* ---------- Footer ---------- */}
      <footer
        className={`relative z-10 shrink-0 h-10 flex items-center justify-between ${pad} text-[11px] ${
          isDark ? 'text-slate-500' : 'text-slate-500/90'
        }`}
      >
        <span>© {new Date().getFullYear()} Pa_mSiKa Holdings Ltd.</span>
        <nav className="hidden sm:flex items-center gap-6" aria-label="Footer">
          <button onClick={() => onNavigate('ecosystem')} className={`rounded hover:text-[#5916ec] dark:hover:text-slate-200 transition-colors cursor-pointer ${focusRing}`}>
            Explore Ecosystem
          </button>
          <button onClick={() => onNavigate('store')} className={`rounded hover:text-[#5916ec] dark:hover:text-slate-200 transition-colors cursor-pointer ${focusRing}`}>
            Flagship Apps
          </button>
          <button onClick={onOpenContact} className={`rounded hover:text-[#5916ec] dark:hover:text-slate-200 transition-colors cursor-pointer ${focusRing}`}>
            Contact
          </button>
        </nav>
      </footer>
    </div>
  );
}