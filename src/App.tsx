import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sun,
  Moon,
  ArrowRight,
  Download,
  User,
  X,
  Check,
  ShieldCheck,
  Layers,
  Globe,
  Cpu,
  Wallet,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Copy,
  Terminal,
  Smartphone,
  Monitor,
  Laptop
} from 'lucide-react';
import PaMsikaLogo from './components/PaMsikaLogo.tsx';
import ExploreEcosystem from './components/ExploreEcosystem.tsx';
import AppStore from './components/AppStore.tsx';
import ContactModal from './components/ContactModal.tsx';
import AccountModal from './components/AccountModal.tsx';
import AuthModal from './components/AuthModal.tsx';
import { useAuth } from './lib/AuthContext.tsx';

export default function App() {
  const auth = useAuth();
  const [route, setRoute] = useState<'home' | 'ecosystem' | 'store'>(() => {
    if (typeof window === 'undefined') return 'home';
    if (window.location.hash === '#ecosystem') return 'ecosystem';
    if (
      window.location.hash === '#store' ||
      window.location.hash === '#download' ||
      window.location.hash === '#apps'
    )
      return 'store';
    return 'home';
  });

  const [isDark, setIsDark] = useState(false);
  const [activeModal, setActiveModal] = useState<
    'apps' | 'contact' | 'ecosystem' | 'download' | 'profile' | null
  >(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // Track mouse for 3D tilt interaction on the right medallion
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width * 0.75)) / (rect.width * 0.25);
      const y = (e.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5);
      setMousePos({
        x: Math.max(-1, Math.min(1, x)),
        y: Math.max(-1, Math.min(1, y))
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Listen to hash changes for browser forward/back
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#ecosystem') {
        setRoute('ecosystem');
      } else if (
        window.location.hash === '#store' ||
        window.location.hash === '#download' ||
        window.location.hash === '#apps'
      ) {
        setRoute('store');
      } else {
        setRoute('home');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (newRoute: 'home' | 'ecosystem' | 'store') => {
    setRoute(newRoute);
    if (newRoute === 'ecosystem') {
      window.location.hash = '#ecosystem';
    } else if (newRoute === 'store') {
      window.location.hash = '#download';
    } else {
      window.history.pushState(null, '', window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Theme toggle
  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  const handleDownloadTrigger = (platformName: string) => {
    setDownloadProgress(0);
    setDownloadSuccess(false);
    let p = 0;
    const interval = setInterval(() => {
      p += 15;
      if (p >= 100) {
        clearInterval(interval);
        setDownloadProgress(100);
        setTimeout(() => {
          setDownloadProgress(null);
          setDownloadSuccess(true);
        }, 500);
      } else {
        setDownloadProgress(p);
      }
    }, 120);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const closeModal = useCallback(() => setActiveModal(null), []);

  // Arriving from a password-reset email: open the "choose a new password" dialog
  useEffect(() => {
    if (auth.recovery) setActiveModal('profile');
  }, [auth.recovery]);

  return (
    <div className={isDark ? 'dark' : ''}>
      {/* ===================== VIEW ROUTING ===================== */}
      {route === 'store' ? (
        <AppStore
          onNavigateHome={() => navigateTo('home')}
          onNavigateEcosystem={() => navigateTo('ecosystem')}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenAppsModal={() => navigateTo('store')}
          onOpenContactModal={() => setActiveModal('contact')}
          onOpenProfileModal={() => setActiveModal('profile')}
        />
      ) : route === 'ecosystem' ? (
        <ExploreEcosystem
          onNavigateHome={() => navigateTo('home')}
          onNavigateStore={() => navigateTo('store')}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenAppsModal={() => navigateTo('store')}
          onOpenContactModal={() => setActiveModal('contact')}
          onOpenProfileModal={() => setActiveModal('profile')}
        />
      ) : (
        /* ===================== HOMEPAGE (UNALTERED 100% PRESERVED) ===================== */
        <div
          ref={heroRef}
          style={{ fontFamily: "'Montserrat', system-ui, sans-serif" }}
          className={`min-h-screen relative flex flex-col justify-between overflow-x-hidden selection:bg-[#5916ec]/20 selection:text-[#5916ec] transition-colors duration-500 ${
            isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfafd] text-[#141723]'
          }`}
        >
          {/* Background: artwork cropped from the reference design (light) / soft auras (dark) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
            {isDark ? (
              <>
                <div className="absolute -top-12 -right-12 w-[60vw] h-[80vh] rounded-full blur-[120px] bg-purple-900/35" />
                <div className="absolute -bottom-24 left-[30%] w-[50vw] h-[60vh] rounded-full blur-[130px] bg-amber-900/20" />
                <div className="absolute top-[25%] -left-[10%] w-[45vw] h-[65vh] rounded-full blur-[150px] bg-indigo-950/25" />
              </>
            ) : (
              <div
                className="hero-art absolute right-0 bottom-0 w-full h-[62%] top-auto lg:top-[calc(193*var(--u))] lg:h-auto lg:w-[calc(900*var(--u))]"
                aria-hidden="true"
              />
            )}
          </div>

          {/* ===================== TOP NAVIGATION BAR ===================== */}
          <header
            className={`relative z-30 w-full transition-colors duration-300 ${
              isDark
                ? 'border-b border-slate-800/80 bg-[#0d0f17]/70 backdrop-blur-md'
                : 'border-b border-[#ecebf6]/90 bg-white/40 backdrop-blur-md'
            }`}
          >
            <div className="w-full max-w-[1720px] lg:max-w-none mx-auto px-6 sm:px-10 lg:pl-[calc(92*var(--u))] lg:pr-[calc(70*var(--u))] py-4 sm:py-5 lg:py-0 lg:pt-[calc(74*var(--u))] lg:h-[calc(193*var(--u))] flex items-center justify-between">
              {/* Brand Wordmark & Pure Code Vector Emblem */}
              <button
                onClick={() => setActiveModal(null)}
                className="group focus:outline-none cursor-pointer"
                aria-label="Pa_mSiKa Holdings Home"
              >
                <PaMsikaLogo size="hero" />
              </button>

              {/* Right Action Controls */}
              <div className="flex items-center gap-3 sm:gap-4 md:gap-5 lg:gap-[calc(23*var(--u))]">
                {/* Theme Toggle Sun Button */}
                <button
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className={`w-11 h-11 sm:w-12 sm:h-12 lg:w-[calc(57*var(--u))] lg:h-[calc(57*var(--u))] rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer ${
                    isDark
                      ? 'bg-slate-800 text-amber-300 hover:bg-slate-700 shadow-inner'
                      : 'bg-[#ece6f7] hover:bg-[#e1daee] text-[#1e2029] shadow-sm'
                  }`}
                  title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                >
                  {isDark ? (
                    <Moon className="w-5 h-5 stroke-[2]" />
                  ) : (
                    <Sun className="w-5 h-5 stroke-[2]" />
                  )}
                </button>

                {/* Explore Apps Pill Button -> Navigates to Flagship App Store */}
                <button
                  onClick={() => navigateTo('store')}
                  className="px-5 sm:px-7 py-2.5 sm:py-3 lg:px-[calc(33*var(--u))] lg:py-0 lg:h-[calc(62*var(--u))] lg:text-[length:calc(17.9*var(--u))] rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white font-semibold text-[14px] sm:text-[15px] shadow-[0_4px_16px_rgba(89,22,236,0.28)] hover:shadow-[0_6px_22px_rgba(89,22,236,0.38)] transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer"
                >
                  Explore Apps
                </button>

                {/* Get in Touch Pill Button */}
                <button
                  onClick={() => setActiveModal('contact')}
                  className="px-5 sm:px-6 py-2.5 sm:py-3 lg:px-[calc(22*var(--u))] lg:py-0 lg:h-[calc(58*var(--u))] lg:text-[length:calc(17.2*var(--u))] rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] font-semibold text-[14px] sm:text-[15px] shadow-sm hover:shadow transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer"
                >
                  Get in Touch
                </button>

                {/* User Profile Circle Button */}
                <button
                  onClick={() => setActiveModal('profile')}
                  aria-label={auth.user ? 'Your account' : 'Sign in'}
                  className="w-11 h-11 sm:w-12 sm:h-12 lg:w-[calc(55*var(--u))] lg:h-[calc(55*var(--u))] rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(89,22,236,0.28)] hover:shadow-[0_6px_22px_rgba(89,22,236,0.38)] transition-all duration-200 active:scale-95 shrink-0 cursor-pointer"
                  title={auth.user ? 'Your account' : 'Sign in'}
                >
                  <User className="w-5 h-5 stroke-[2.3]" />
                </button>
              </div>
            </div>
          </header>

          {/* ===================== HERO MAIN SECTION ===================== */}
          <main className="relative z-10 w-full max-w-[1720px] lg:max-w-none mx-auto px-6 sm:px-10 lg:pl-[calc(92*var(--u))] lg:pr-[calc(70*var(--u))] flex-1 flex items-center py-8 lg:py-0">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
              {/* Left Column: Headline & Action Buttons */}
              <div className="lg:col-span-7 flex flex-col justify-center z-20">
                {/* The Big "Welcome" Headline */}
                <h1
                  className={`text-[4.5rem] sm:text-[6rem] md:text-[7rem] lg:text-[length:calc(122*var(--u))] font-extrabold tracking-[-0.04em] leading-[0.98] select-none transition-colors duration-300 ${
                    isDark ? 'text-white' : 'text-[#141723]'
                  }`}
                >
                  Welcome
                </h1>

                {/* Action Buttons Row */}
                <div className="flex items-center gap-4 sm:gap-5 lg:gap-[calc(26*var(--u))] mt-8 sm:mt-11 lg:mt-[calc(76*var(--u))] flex-wrap">
                  {/* Button 1: Explore Ecosystem -> (Navigates to the full Explore Ecosystem page) */}
                  <button
                    onClick={() => navigateTo('ecosystem')}
                    className="group px-8 sm:px-9 py-3.5 sm:py-4.5 lg:px-[calc(38*var(--u))] lg:py-0 lg:h-[calc(82*var(--u))] lg:text-[length:calc(19.7*var(--u))] lg:gap-[calc(22*var(--u))] rounded-full bg-[#5219ea] hover:bg-[#4512d1] text-white font-bold text-[15px] sm:text-[16px] flex items-center gap-3 shadow-[0_12px_28px_-6px_rgba(82,25,234,0.52)] hover:shadow-[0_16px_34px_-6px_rgba(82,25,234,0.64)] transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore Ecosystem</span>
                    <ArrowRight className="w-5 h-5 lg:w-[calc(26*var(--u))] lg:h-[calc(26*var(--u))] transition-transform duration-200 group-hover:translate-x-1" />
                  </button>

                  {/* Button 2: Download Flagship Apps -> Navigates to Flagship App Store */}
                  <button
                    onClick={() => navigateTo('store')}
                    className={`px-7 sm:px-8 py-3.5 sm:py-4.5 lg:px-[calc(34*var(--u))] lg:py-0 lg:h-[calc(82*var(--u))] lg:text-[length:calc(17.5*var(--u))] lg:gap-[calc(15*var(--u))] rounded-full font-semibold text-[15px] sm:text-[16px] flex items-center gap-3.5 border shadow-sm transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap backdrop-blur-md ${
                      isDark
                        ? 'bg-slate-800/80 hover:bg-slate-800 text-slate-100 border-slate-700/80'
                        : 'bg-[#edeaf5]/90 hover:bg-[#e4e0f0] text-[#181c2b] border-white/70'
                    }`}
                  >
                    {/* Download Tray Badge Icon */}
                    <div className="w-5 h-5 sm:w-6 sm:h-6 lg:w-[calc(34*var(--u))] lg:h-[calc(34*var(--u))] rounded-[5px] lg:rounded-[calc(7*var(--u))] flex items-center justify-center border-[1.5px] border-[#c59846] text-[#c59846] shrink-0">
                      <svg
                        className="w-3.5 h-3.5 lg:w-[calc(19*var(--u))] lg:h-[calc(19*var(--u))]"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M8 2.5v7" />
                        <path d="M4.5 6.5l3.5 3.5 3.5-3.5" />
                        <path d="M3 13.5h10" />
                      </svg>
                    </div>
                    <span>Download Flagship Apps</span>
                  </button>
                </div>
              </div>

              {/* Right Column: orb (dark mode only; in light mode the artwork layer behind everything shows it) */}
              <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end min-h-[320px]">
                {isDark && (
                  <div
                    className="relative w-full max-w-[420px] lg:max-w-[460px] aspect-square flex items-center justify-center transition-transform duration-300 ease-out"
                    style={{
                      transform: `perspective(1000px) rotateY(${mousePos.x * 4}deg) rotateX(${-mousePos.y * 4}deg)`
                    }}
                  >
                    <div className="absolute inset-0 rounded-full blur-[80px] pointer-events-none bg-purple-600/30 opacity-80" />
                    <img
                      src="/assets/brand/hero_orb.png"
                      alt="Pa_mSiKa Medallion"
                      className="relative z-10 w-full h-full object-contain filter drop-shadow-[0_20px_45px_rgba(89,22,236,0.35)] select-none pointer-events-none animate-subtle-float"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>
            </div>
          </main>

          {/* Quiet Bottom Attribution & Legal */}
          <footer className="relative lg:absolute lg:bottom-0 lg:inset-x-0 z-10 w-full max-w-[1720px] lg:max-w-none mx-auto px-6 sm:px-10 lg:pl-[calc(92*var(--u))] lg:pr-[calc(70*var(--u))] py-4 flex items-center justify-between text-xs text-slate-400/80 dark:text-slate-500/80">
            <div>
              © {new Date().getFullYear()} Pa_mSiKa Holdings Ltd. All rights reserved.
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={() => navigateTo('ecosystem')}
                className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
              >
                Explore Ecosystem
              </button>
              <button
                onClick={() => navigateTo('store')}
                className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
              >
                Flagship Apps Hub
              </button>
              <button
                onClick={() => setActiveModal('contact')}
                className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
              >
                Global Offices
              </button>
            </div>
          </footer>
        </div>
      )}

      {/* ===================== SHARED GLOBAL MODALS ===================== */}
      {activeModal === 'contact' && <ContactModal isDark={isDark} onClose={closeModal} />}
      {activeModal === 'profile' &&
        (auth.user && !auth.needsMfa && !auth.recovery ? (
          <AccountModal isDark={isDark} onClose={closeModal} />
        ) : (
          <AuthModal isDark={isDark} onClose={closeModal} />
        ))}
    </div>
  );
}
