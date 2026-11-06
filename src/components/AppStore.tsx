/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Sun,
  Moon,
  Search,
  Download,
  Star,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Laptop,
  Smartphone,
  Monitor,
  Terminal,
  X,
  Sparkles,
  ArrowLeft,
  User,
  SlidersHorizontal,
  Flame,
  Award,
  Lock,
  ArrowDownToLine
} from 'lucide-react';
import { PAMSIKA_APPS, PaMsikaApp } from '../types/store.ts';
import PaMsikaLogo from './PaMsikaLogo.tsx';

interface AppStoreProps {
  onNavigateHome: () => void;
  onNavigateEcosystem: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAppsModal: () => void;
  onOpenContactModal: () => void;
  onOpenProfileModal: () => void;
}

export default function AppStore({
  onNavigateHome,
  onNavigateEcosystem,
  isDark,
  onToggleTheme,
  onOpenAppsModal,
  onOpenContactModal,
  onOpenProfileModal
}: AppStoreProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedApp, setSelectedApp] = useState<PaMsikaApp | null>(null);

  // Track install status for apps (appId -> status)
  const [installedApps, setInstalledApps] = useState<Record<string, 'downloading' | 'installed'>>({});
  const [installProgress, setInstallProgress] = useState<Record<string, number>>({});

  const categories = ['All', 'Finance', 'Lifestyle', 'Enterprise', 'Marketplace', 'Careers', 'Mobility'];

  // Filtered and searched apps
  const filteredApps = useMemo(() => {
    return PAMSIKA_APPS.filter(app => {
      const matchesCategory = selectedCategory === 'All' || app.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.shortTagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const featuredApp = PAMSIKA_APPS[0]; // Pa_mSiKa Pay

  const handleInstallClick = (e: React.MouseEvent, app: PaMsikaApp) => {
    e.stopPropagation();
    if (installedApps[app.id] === 'installed') {
      window.open(app.downloadUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setInstalledApps(prev => ({ ...prev, [app.id]: 'downloading' }));
    setInstallProgress(prev => ({ ...prev, [app.id]: 0 }));

    let prog = 0;
    const interval = setInterval(() => {
      prog += 20;
      if (prog >= 100) {
        clearInterval(interval);
        setInstallProgress(prev => ({ ...prev, [app.id]: 100 }));
        setTimeout(() => {
          setInstalledApps(prev => ({ ...prev, [app.id]: 'installed' }));
        }, 400);
      } else {
        setInstallProgress(prev => ({ ...prev, [app.id]: prog }));
      }
    }, 150);
  };

  return (
    <div
      className={`min-h-screen relative flex flex-col justify-between font-sans overflow-x-hidden selection:bg-[#5916ec]/20 selection:text-[#5916ec] transition-colors duration-500 ${
        isDark ? 'bg-[#0d0f17] text-slate-100' : 'bg-[#fdfafd] text-[#141723]'
      }`}
    >
      {/* Radiant Background Ambient Gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
        <div
          className={`absolute -top-12 -right-12 w-[60vw] h-[80vh] rounded-full blur-[120px] transition-opacity duration-700 ${
            isDark
              ? 'bg-purple-900/35'
              : 'bg-gradient-to-bl from-[#9b66db]/25 via-[#b689ed]/18 to-transparent'
          }`}
        />
        <div
          className={`absolute -bottom-24 left-[30%] w-[50vw] h-[60vh] rounded-full blur-[130px] transition-opacity duration-700 ${
            isDark
              ? 'bg-amber-900/20'
              : 'bg-gradient-to-tr from-[#fae8b4]/40 via-[#fdf3db]/25 to-transparent'
          }`}
        />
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
          {/* Brand Wordmark & Emblem */}
          <div className="flex items-center gap-4">
            <button
              onClick={onNavigateHome}
              className="group focus:outline-none cursor-pointer"
              title="Return to Pa_mSiKa Holdings Home"
              aria-label="Return to Pa_mSiKa Holdings Home"
            >
              <PaMsikaLogo size="md" />
            </button>

            {/* Breadcrumb Navigation Pills */}
            <div className="hidden md:flex items-center gap-2 pl-2">
              <button
                onClick={onNavigateHome}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isDark
                    ? 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                    : 'bg-slate-100/80 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <button
                onClick={onNavigateEcosystem}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isDark
                    ? 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                    : 'bg-slate-100/80 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80'
                }`}
              >
                Ecosystem
              </button>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#5916ec] text-white shadow-xs">
                Flagship App Store
              </span>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
            {/* Theme Toggle Sun Button */}
            <button
              onClick={onToggleTheme}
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

            {/* Explore Apps Pill Button (Active state on store) */}
            <button
              onClick={() => {}}
              className="px-5 sm:px-7 py-2.5 sm:py-3 rounded-full bg-[#5916ec] text-white font-semibold text-[14px] sm:text-[15px] shadow-[0_4px_16px_rgba(89,22,236,0.28)] transition-all duration-200 whitespace-nowrap cursor-default ring-2 ring-[#c59846]/40"
            >
              Flagship Apps
            </button>

            {/* Get in Touch Pill Button */}
            <button
              onClick={onOpenContactModal}
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#e8ad52] hover:bg-[#dda043] text-[#141723] font-semibold text-[14px] sm:text-[15px] shadow-sm hover:shadow transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer"
            >
              Get in Touch
            </button>

            {/* User Profile Circle Button */}
            <button
              onClick={onOpenProfileModal}
              aria-label="User profile"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(89,22,236,0.28)] hover:shadow-[0_6px_22px_rgba(89,22,236,0.38)] transition-all duration-200 active:scale-95 shrink-0 cursor-pointer"
              title="Pa_mSiKa Executive ID"
            >
              <User className="w-5 h-5 stroke-[2.3]" />
            </button>
          </div>
        </div>
      </header>

      {/* ===================== STORE HERO SEARCH & SPOTLIGHT ===================== */}
      <main className="relative z-10 w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 flex-1 py-8">
        {/* Play Store Title & Search Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5219ea]" />
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#c59846]">
                Pa_mSiKa Verified Distribution Network
              </span>
            </div>
            <h1
              className={`text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight ${
                isDark ? 'text-white' : 'text-[#141723]'
              }`}
            >
              Flagship Application Hub
            </h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Cryptographically verified, institutional-grade clients for mobile, desktop, and sovereign cloud.
            </p>
          </div>

          {/* Search Input Box */}
          <div className="w-full md:w-96 relative">
            <div
              className={`flex items-center px-4 py-3 rounded-full border shadow-sm transition-all focus-within:ring-2 focus-within:ring-[#5219ea] ${
                isDark
                  ? 'bg-slate-800/80 border-slate-700/80 text-white'
                  : 'bg-white border-[#ecebf6] text-[#141723]'
              }`}
            >
              <Search className="w-4 h-4 text-slate-400 shrink-0 mr-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search Pa_mSiKa apps, tools..."
                className="w-full bg-transparent text-sm focus:outline-none placeholder-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Tabs (Google Play Style Pills) */}
        <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-6 scrollbar-none">
          {categories.map(cat => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#5219ea] text-white shadow-[0_4px_14px_rgba(82,25,234,0.35)]'
                    : isDark
                    ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60'
                    : 'bg-white/90 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80'
                }`}
              >
                {cat === 'All' ? 'All Applications' : cat}
              </button>
            );
          })}
        </div>

        {/* ===================== FEATURED HERO SPOTLIGHT BANNER ===================== */}
        {selectedCategory === 'All' && searchQuery === '' && (
          <div
            onClick={() => setSelectedApp(featuredApp)}
            className={`relative w-full rounded-3xl p-6 sm:p-10 mb-10 overflow-hidden border shadow-xl cursor-pointer group transition-all duration-300 hover:shadow-2xl ${
              isDark
                ? 'bg-gradient-to-r from-purple-950/70 via-slate-900 to-[#121622] border-purple-500/30'
                : 'bg-gradient-to-r from-purple-50/90 via-white to-amber-50/60 border-purple-100'
            }`}
          >
            {/* Ambient Background Glow inside banner */}
            <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#5219ea]/15 blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#c59846]/15 text-[#c59846] border border-[#c59846]/30 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    Editor's Choice Flagship
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Updated v4.2</span>
                </div>

                <h2
                  className={`text-2xl sm:text-4xl font-black tracking-tight leading-tight ${
                    isDark ? 'text-white' : 'text-[#141723]'
                  }`}
                >
                  {featuredApp.name}
                </h2>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-2xl leading-relaxed">
                  {featuredApp.shortTagline}
                </p>

                {/* Rating & Stats Strip */}
                <div className="flex items-center gap-5 sm:gap-8 mt-5 text-xs sm:text-sm">
                  <div className="flex items-center gap-1.5">
                    <div className="flex text-amber-400">
                      <Star className="w-4 h-4 fill-amber-400 stroke-none" />
                    </div>
                    <span className="font-bold">{featuredApp.rating}</span>
                    <span className="text-slate-400">({featuredApp.reviewCount})</span>
                  </div>
                  <div className="text-slate-400">·</div>
                  <div className="font-semibold">{featuredApp.downloads} downloads</div>
                  <div className="text-slate-400">·</div>
                  <div className="text-slate-500 font-mono text-xs">{featuredApp.size}</div>
                </div>

                {/* Platform Support Badges */}
                <div className="flex items-center gap-2 mt-4 text-xs text-slate-500 dark:text-slate-400">
                  <span>Available on:</span>
                  {featuredApp.platforms.map(p => (
                    <span
                      key={p}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                        isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {p}
                    </span>
                  ))}
                </div>

                {/* Action CTA */}
                <div className="flex items-center gap-4 mt-6">
                  <button
                    onClick={e => handleInstallClick(e, featuredApp)}
                    className="px-8 py-3.5 rounded-full bg-[#5219ea] hover:bg-[#4311ce] text-white font-bold text-sm flex items-center gap-2 shadow-[0_8px_20px_rgba(82,25,234,0.4)] transition-all active:scale-95"
                  >
                    {installedApps[featuredApp.id] === 'installed' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Launch App</span>
                      </>
                    ) : installedApps[featuredApp.id] === 'downloading' ? (
                      <>
                        <ArrowDownToLine className="w-4 h-4 animate-bounce" />
                        <span>Installing ({installProgress[featuredApp.id]}%)...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Install Suite</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setSelectedApp(featuredApp)}
                    className="px-6 py-3.5 rounded-full border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  >
                    View Details
                  </button>
                </div>
              </div>

              {/* Right preview icon/badge */}
              <div className="lg:col-span-4 flex items-center justify-center lg:justify-end">
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-gradient-to-tr from-[#5219ea] to-[#9333ea] flex items-center justify-center text-white shadow-2xl border-4 border-white/20 group-hover:scale-105 transition-transform duration-300">
                  <div className="text-center p-4">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-white/15 flex items-center justify-center mb-2">
                      <Sparkles className="w-8 h-8 text-amber-300" />
                    </div>
                    <div className="font-serif font-bold text-lg text-amber-200">Pa_mSiKa</div>
                    <div className="text-[10px] tracking-widest text-white/80 uppercase">Pay & Ledger</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== APPS GRID (PLAY STORE STYLE) ===================== */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {searchQuery ? `Search Results (${filteredApps.length})` : `${selectedCategory} Applications`}
            </h2>
            <span className="text-xs text-slate-400">
              Showing {filteredApps.length} verified packages
            </span>
          </div>

          {filteredApps.length === 0 ? (
            <div className="py-20 text-center">
              <Search className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="text-lg font-bold">No applications found</h3>
              <p className="text-sm text-slate-400 mt-1">Try searching for "Pay", "Fashion", or "Marketplace"</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredApps.map(app => {
                const isInstalled = installedApps[app.id] === 'installed';
                const isDownloading = installedApps[app.id] === 'downloading';
                const currentProgress = installProgress[app.id] || 0;

                return (
                  <div
                    key={app.id}
                    onClick={() => setSelectedApp(app)}
                    className={`rounded-3xl p-5 border transition-all duration-200 cursor-pointer group flex flex-col justify-between hover:shadow-xl hover:scale-[1.01] ${
                      isDark
                        ? 'bg-[#121622]/90 border-slate-700/70 hover:border-purple-500/50'
                        : 'bg-white border-[#ecebf6] hover:border-[#5219ea]/30'
                    }`}
                  >
                    {/* Top Row: App Icon & Info */}
                    <div>
                      <div className="flex items-start gap-4">
                        {/* App Icon */}
                        <div
                          className={`w-16 h-16 sm:w-18 sm:h-18 rounded-2xl shrink-0 overflow-hidden shadow-md flex items-center justify-center bg-gradient-to-tr ${app.iconBg} border border-white/20`}
                        >
                          {app.iconImage ? (
                            <img
                              src={app.iconImage}
                              alt={app.name}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span className="font-serif font-black text-xl text-white">PSK</span>
                          )}
                        </div>

                        {/* App Title & Metadata */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-bold text-base sm:text-lg leading-tight truncate">
                              {app.name}
                            </h3>
                            {app.isVerified && (
                              <CheckCircle2 className="w-4 h-4 text-[#5219ea] shrink-0" />
                            )}
                          </div>

                          <div className="text-xs text-slate-400 mt-0.5">{app.developer}</div>

                          <div className="flex items-center gap-2 mt-2 text-xs">
                            <div className="flex items-center gap-1 font-bold text-amber-500">
                              <span>{app.rating}</span>
                              <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" />
                            </div>
                            <span className="text-slate-300 dark:text-slate-700">·</span>
                            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                              {app.downloads}
                            </span>
                            <span className="text-slate-300 dark:text-slate-700">·</span>
                            <span className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                              {app.size}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Tagline */}
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-3.5 line-clamp-2 leading-relaxed">
                        {app.shortTagline}
                      </p>
                    </div>

                    {/* Bottom Row: Platform Pills & Install Button */}
                    <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1 overflow-x-hidden text-[10px] text-slate-400">
                        {app.platforms.slice(0, 3).map(p => (
                          <span
                            key={p}
                            className={`px-1.5 py-0.5 rounded ${
                              isDark ? 'bg-slate-800' : 'bg-slate-100'
                            }`}
                          >
                            {p}
                          </span>
                        ))}
                        {app.platforms.length > 3 && (
                          <span className="text-[10px] text-slate-400">+{app.platforms.length - 3}</span>
                        )}
                      </div>

                      {/* Install / Download button */}
                      <button
                        onClick={e => handleInstallClick(e, app)}
                        className={`px-5 py-2 rounded-full text-xs font-bold transition-all active:scale-95 shrink-0 cursor-pointer ${
                          isInstalled
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : isDownloading
                            ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30'
                            : 'bg-[#5219ea] hover:bg-[#4311ce] text-white shadow-sm hover:shadow'
                        }`}
                      >
                        {isInstalled
                          ? 'Open'
                          : isDownloading
                          ? `${currentProgress}%`
                          : 'Get'}
                      </button>
                    </div>

                    {/* Progress Bar when installing */}
                    {isDownloading && (
                      <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full bg-[#5219ea] transition-all duration-150"
                          style={{ width: `${currentProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ===================== APP DETAIL SHEET / MODAL (PLAY STORE STYLE) ===================== */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className={`relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 sm:p-8 shadow-2xl border transition-all ${
              isDark
                ? 'bg-[#121622] text-slate-100 border-slate-700/80'
                : 'bg-white text-[#141723] border-slate-200'
            }`}
          >
            {/* Modal Header Row */}
            <div className="flex items-start justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-4">
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shadow-lg shrink-0 flex items-center justify-center bg-gradient-to-tr ${selectedApp.iconBg} border border-white/20`}
                >
                  {selectedApp.iconImage ? (
                    <img
                      src={selectedApp.iconImage}
                      alt={selectedApp.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="font-serif font-black text-2xl text-white">PSK</span>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-black">{selectedApp.name}</h2>
                    <CheckCircle2 className="w-5 h-5 text-[#5219ea] shrink-0" />
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedApp.developer}</p>
                  <p className="text-xs text-[#c59846] font-semibold mt-1">
                    {selectedApp.category} · In-app services verified
                  </p>

                  {/* Play Store 4-column metric bar */}
                  <div className="flex items-center gap-6 mt-4 text-xs">
                    <div>
                      <div className="font-bold flex items-center gap-1">
                        <span>{selectedApp.rating}</span>
                        <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" />
                      </div>
                      <div className="text-[11px] text-slate-400">{selectedApp.reviewCount} reviews</div>
                    </div>
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                    <div>
                      <div className="font-bold">{selectedApp.downloads}</div>
                      <div className="text-[11px] text-slate-400">Downloads</div>
                    </div>
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                    <div>
                      <div className="font-bold font-mono">{selectedApp.size}</div>
                      <div className="text-[11px] text-slate-400">Package Size</div>
                    </div>
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                    <div>
                      <div className="font-bold">Rated 3+</div>
                      <div className="text-[11px] text-slate-400">Everyone</div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedApp(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Install Bar Action */}
            <div className="py-5 flex items-center justify-between flex-wrap gap-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Verified by Pa_mSiKa Sovereign Cryptographic Attestation</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={e => handleInstallClick(e, selectedApp)}
                  className={`px-8 py-3 rounded-full font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-2 ${
                    installedApps[selectedApp.id] === 'installed'
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-[#5219ea] hover:bg-[#4311ce] text-white'
                  }`}
                >
                  {installedApps[selectedApp.id] === 'installed' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Launch Installed Package</span>
                    </>
                  ) : installedApps[selectedApp.id] === 'downloading' ? (
                    <>
                      <ArrowDownToLine className="w-4 h-4 animate-bounce" />
                      <span>Downloading ({installProgress[selectedApp.id]}%)...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Install on Device</span>
                    </>
                  )}
                </button>

                <a
                  href={selectedApp.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-all"
                >
                  <span>Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Screenshots Slider Preview */}
            <div className="py-6 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
                Preview Screens
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedApp.screenshots.map((s, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl p-5 aspect-video bg-gradient-to-br ${s.bgGradient} text-white flex flex-col justify-end shadow-md border border-white/10`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center mb-2">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                    </div>
                    <h4 className="font-bold text-sm">{s.title}</h4>
                    <p className="text-xs text-white/80 mt-0.5">{s.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* About this app */}
            <div className="py-6 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
                About this app
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedApp.description}
              </p>

              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-4 mb-2">
                Key Capabilities
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {selectedApp.features.map((f, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-slate-600 dark:text-slate-300">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* What's new */}
            <div className="pt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
                What's new in v{selectedApp.version}
              </h3>
              <pre className="text-xs text-slate-600 dark:text-slate-300 font-sans whitespace-pre-line leading-relaxed">
                {selectedApp.whatsNew}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Quiet Bottom Legal */}
      <footer className="relative z-10 w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 py-4 flex items-center justify-between text-xs text-slate-400/80 dark:text-slate-500/80">
        <div>
          © {new Date().getFullYear()} Pa_mSiKa Holdings Ltd. Sovereign App Distribution Rail.
        </div>
        <div className="flex items-center gap-6">
          <button
            onClick={onNavigateHome}
            className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            onClick={onNavigateEcosystem}
            className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
          >
            Ecosystem
          </button>
          <button
            onClick={onOpenContactModal}
            className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
          >
            Developer Relations
          </button>
        </div>
      </footer>
    </div>
  );
}
