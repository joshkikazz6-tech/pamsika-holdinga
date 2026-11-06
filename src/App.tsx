/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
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

export default function App() {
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
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    department: 'Executive Partnerships',
    message: ''
  });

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

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setActiveModal(null);
      setContactForm({
        name: '',
        email: '',
        department: 'Executive Partnerships',
        message: ''
      });
    }, 2000);
  };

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
          className={`min-h-screen relative flex flex-col justify-between font-sans overflow-x-hidden selection:bg-[#5916ec]/20 selection:text-[#5916ec] transition-colors duration-500 ${
            isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfafd] text-[#141723]'
          }`}
        >
          {/* Radiant Background Gradients matching exact design */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
            {/* Soft upper right purple aura */}
            <div
              className={`absolute -top-12 -right-12 w-[60vw] h-[80vh] rounded-full blur-[120px] transition-opacity duration-700 ${
                isDark
                  ? 'bg-purple-900/35'
                  : 'bg-gradient-to-bl from-[#9b66db]/25 via-[#b689ed]/18 to-transparent'
              }`}
            />

            {/* Soft bottom-center warm champagne/golden glow */}
            <div
              className={`absolute -bottom-24 left-[30%] w-[50vw] h-[60vh] rounded-full blur-[130px] transition-opacity duration-700 ${
                isDark
                  ? 'bg-amber-900/20'
                  : 'bg-gradient-to-tr from-[#fae8b4]/40 via-[#fdf3db]/25 to-transparent'
              }`}
            />

            {/* Subtle center-left light wash */}
            <div
              className={`absolute top-[25%] -left-[10%] w-[45vw] h-[65vh] rounded-full blur-[150px] pointer-events-none ${
                isDark ? 'bg-indigo-950/25' : 'bg-purple-100/35'
              }`}
            />
          </div>

          {/* ===================== TOP NAVIGATION BAR ===================== */}
          <header
            className={`relative z-30 w-full transition-colors duration-300 ${
              isDark
                ? 'border-b border-slate-800/80 bg-[#0d0f17]/70 backdrop-blur-md'
                : 'border-b border-[#ecebf6]/90 bg-white/40 backdrop-blur-md'
            }`}
          >
            <div className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 py-4 sm:py-5 flex items-center justify-between">
              {/* Brand Wordmark & Pure Code Vector Emblem */}
              <button
                onClick={() => setActiveModal(null)}
                className="group focus:outline-none cursor-pointer"
                aria-label="Pa_mSiKa Holdings Home"
              >
                <PaMsikaLogo size="md" />
              </button>

              {/* Right Action Controls */}
              <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
                {/* Theme Toggle Sun Button */}
                <button
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer ${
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
                  className="px-5 sm:px-7 py-2.5 sm:py-3 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white font-semibold text-[14px] sm:text-[15px] shadow-[0_4px_16px_rgba(89,22,236,0.28)] hover:shadow-[0_6px_22px_rgba(89,22,236,0.38)] transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer"
                >
                  Explore Apps
                </button>

                {/* Get in Touch Pill Button */}
                <button
                  onClick={() => setActiveModal('contact')}
                  className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] font-semibold text-[14px] sm:text-[15px] shadow-sm hover:shadow transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer"
                >
                  Get in Touch
                </button>

                {/* User Profile Circle Button */}
                <button
                  onClick={() => setActiveModal('profile')}
                  aria-label="User profile"
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(89,22,236,0.28)] hover:shadow-[0_6px_22px_rgba(89,22,236,0.38)] transition-all duration-200 active:scale-95 shrink-0 cursor-pointer"
                  title="Pa_mSiKa Executive ID"
                >
                  <User className="w-5 h-5 stroke-[2.3]" />
                </button>
              </div>
            </div>
          </header>

          {/* ===================== HERO MAIN SECTION ===================== */}
          <main className="relative z-10 w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 flex-1 flex items-center py-8 lg:py-4">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
              {/* Left Column: Headline & Action Buttons */}
              <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center z-20">
                {/* The Big "Welcome" Headline */}
                <h1
                  className={`text-[4.5rem] sm:text-[6rem] md:text-[7rem] lg:text-[7.25rem] xl:text-[8rem] font-black tracking-[-0.04em] leading-[0.98] select-none transition-colors duration-300 ${
                    isDark ? 'text-white' : 'text-[#141723]'
                  }`}
                >
                  Welcome
                </h1>

                {/* Action Buttons Row */}
                <div className="flex items-center gap-4 sm:gap-5 mt-8 sm:mt-11 lg:mt-13 flex-wrap">
                  {/* Button 1: Explore Ecosystem -> (Navigates to the full Explore Ecosystem page) */}
                  <button
                    onClick={() => navigateTo('ecosystem')}
                    className="group px-8 sm:px-9 py-3.5 sm:py-4.5 rounded-full bg-[#5219ea] hover:bg-[#4512d1] text-white font-semibold text-[15px] sm:text-[16px] flex items-center gap-3 shadow-[0_12px_28px_-6px_rgba(82,25,234,0.52)] hover:shadow-[0_16px_34px_-6px_rgba(82,25,234,0.64)] transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore Ecosystem</span>
                    <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>

                  {/* Button 2: Download Flagship Apps -> Navigates to Flagship App Store */}
                  <button
                    onClick={() => navigateTo('store')}
                    className={`px-7 sm:px-8 py-3.5 sm:py-4.5 rounded-full font-semibold text-[15px] sm:text-[16px] flex items-center gap-3.5 border shadow-sm transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap backdrop-blur-md ${
                      isDark
                        ? 'bg-slate-800/80 hover:bg-slate-800 text-slate-100 border-slate-700/80'
                        : 'bg-[#edeaf5]/90 hover:bg-[#e4e0f0] text-[#181c2b] border-white/70'
                    }`}
                  >
                    {/* Download Tray Badge Icon */}
                    <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-[5px] flex items-center justify-center border-[1.5px] border-[#c59846] text-[#c59846] shrink-0">
                      <svg
                        className="w-3.5 h-3.5"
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

              {/* Right Column: 3D Medallion & Ribbon Visual Artwork */}
              <div className="lg:col-span-6 xl:col-span-6 relative flex items-center justify-center lg:justify-end">
                <div
                  className="relative w-full max-w-[560px] lg:max-w-[660px] xl:max-w-[740px] aspect-[772/756] flex items-center justify-center transition-transform duration-300 ease-out"
                  style={{
                    transform: `perspective(1000px) rotateY(${mousePos.x * 4}deg) rotateX(${-mousePos.y * 4}deg)`
                  }}
                >
                  {/* Soft purple nebula ambient glow behind artwork */}
                  <div
                    className={`absolute inset-0 rounded-full blur-[80px] pointer-events-none transition-opacity duration-500 ${
                      isDark ? 'bg-purple-600/30 opacity-80' : 'bg-[#9861dd]/22 opacity-95'
                    }`}
                  />

                  {/* High-fidelity Medallion Artwork matching image */}
                  <img
                    src="/assets/aistudio/medallion_showcase.png"
                    alt="Pa_mSiKa Sovereign Medallion"
                    className="relative z-10 w-full h-full object-contain filter drop-shadow-[0_20px_45px_rgba(89,22,236,0.18)] select-none pointer-events-none animate-subtle-float"
                    referrerPolicy="no-referrer"
                  />

                  {/* Specular light sweep on hover */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none z-20 mix-blend-overlay" />
                </div>
              </div>
            </div>
          </main>

          {/* Quiet Bottom Attribution & Legal */}
          <footer className="relative z-10 w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 py-4 flex items-center justify-between text-xs text-slate-400/80 dark:text-slate-500/80">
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
      {/* 1. Contact Modal */}
      {activeModal === 'contact' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border transition-all ${
              isDark
                ? 'bg-[#121622] text-slate-100 border-slate-700/80'
                : 'bg-white text-[#141723] border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between pb-5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-2xl font-bold">Get in Touch</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Connect with Pa_mSiKa Holdings Executive Leadership.
                </p>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {contactSubmitted ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-1">Inquiry Dispatched</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                  Your message has been encrypted and routed to our executive liaison.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4 mt-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Full Name / Title
                  </label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="e.g. Elena Rostova, Managing Director"
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#5916ec] ${
                      isDark
                        ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Official Email
                  </label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="name@institution.com"
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#5916ec] ${
                      isDark
                        ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Inquiry Classification
                  </label>
                  <select
                    value={contactForm.department}
                    onChange={e => setContactForm({ ...contactForm, department: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#5916ec] ${
                      isDark
                        ? 'bg-slate-800 border-slate-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    <option value="Executive Partnerships">Executive & Institutional Partnerships</option>
                    <option value="Investor Relations">Investor Relations & Capital Allocation</option>
                    <option value="Enterprise Apps">Flagship Apps Deployment</option>
                    <option value="Press & Media">Media, Press & Corporate Communications</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Confidential Brief / Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Provide details regarding your proposal or inquiry..."
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#5916ec] ${
                      isDark
                        ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                    }`}
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] font-bold text-sm shadow-md transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Transmit Secure Inquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 2. User Profile Modal */}
      {activeModal === 'profile' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className={`relative w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl border transition-all ${
              isDark
                ? 'bg-[#121622] text-slate-100 border-slate-700/80'
                : 'bg-white text-[#141723] border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pa_mSiKa Executive ID
              </span>
              <button
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4 my-5">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#5916ec] to-[#9747ff] flex items-center justify-center text-white shadow-md text-2xl font-bold">
                JK
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Josh Kikazz</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">joshkikazz6@gmail.com</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Founding Partner Tier
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between items-center">
                <span>Holdings Member ID</span>
                <span className="font-mono font-semibold">PSK-9941-X</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between items-center">
                <span>Security Clearance</span>
                <span className="font-semibold text-purple-600 dark:text-purple-400">
                  Level 4 Sovereign Access
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between items-center">
                <span>Active Hardware Keys</span>
                <span className="font-semibold">2 YubiKey Bio Verified</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <button
                onClick={() => {
                  setActiveModal(null);
                  navigateTo('store');
                }}
                className="w-full py-2.5 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                Access Flagship App Store
              </button>
              <button
                onClick={() => setActiveModal(null)}
                className="w-full py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                Close Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
