/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Sun,
  Moon,
  ArrowRight,
  Globe,
  ChevronLeft,
  ChevronRight,
  User,
  MoveHorizontal,
  ArrowLeft
} from 'lucide-react';
import { ECOSYSTEM_SERVICES, EcosystemService } from '../types/ecosystem.ts';
import PaMsikaLogo from './PaMsikaLogo.tsx';
import LearnMoreModal from './LearnMoreModal.tsx';

interface ExploreEcosystemProps {
  onNavigateHome: () => void;
  onNavigateStore?: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAppsModal: () => void;
  onOpenContactModal: () => void;
  onOpenProfileModal: () => void;
}

export default function ExploreEcosystem({
  onNavigateHome,
  onNavigateStore,
  isDark,
  onToggleTheme,
  onOpenAppsModal,
  onOpenContactModal,
  onOpenProfileModal
}: ExploreEcosystemProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');
  const [selectedServiceForModal, setSelectedServiceForModal] = useState<EcosystemService | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentService = ECOSYSTEM_SERVICES[currentIndex];
  const totalSlides = ECOSYSTEM_SERVICES.length;

  // Next / Prev slide handlers with boundaries
  const nextSlide = () => {
    if (currentIndex < totalSlides - 1) {
      setSlideDirection('right');
      setCurrentIndex(prev => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      setSlideDirection('left');
      setCurrentIndex(prev => prev - 1);
    }
  };

  const goToSlide = (index: number) => {
    setSlideDirection(index > currentIndex ? 'right' : 'left');
    setCurrentIndex(index);
  };

  // Keyboard navigation (ArrowLeft & ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not intercept if a modal is open
      if (selectedServiceForModal) return;

      if (e.key === 'ArrowRight') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, selectedServiceForModal]);

  // Mouse perspective movement on right illustration
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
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

  // Touch swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;

    // Only swipe if horizontal intent dominates vertical scroll
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
      if (diffX > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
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
          {/* Brand Wordmark & Pure Code Vector Emblem - Click takes back to Homepage */}
          <div className="flex items-center gap-4">
            <button
              onClick={onNavigateHome}
              className="group focus:outline-none cursor-pointer flex items-center gap-2"
              title="Return to Pa_mSiKa Holdings Home"
              aria-label="Return to Pa_mSiKa Holdings Home"
            >
              <PaMsikaLogo size="md" />
            </button>

            {/* Back to Home Breadcrumb Pill */}
            <button
              onClick={onNavigateHome}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                  : 'bg-slate-100/80 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>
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

            {/* Explore Apps Pill Button */}
            <button
              onClick={onNavigateStore || onOpenAppsModal}
              className="px-5 sm:px-7 py-2.5 sm:py-3 rounded-full bg-[#5916ec] hover:bg-[#4d0fd6] text-white font-semibold text-[14px] sm:text-[15px] shadow-[0_4px_16px_rgba(89,22,236,0.28)] hover:shadow-[0_6px_22px_rgba(89,22,236,0.38)] transition-all duration-200 active:scale-95 whitespace-nowrap cursor-pointer"
            >
              Explore Apps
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

      {/* ===================== ECOSYSTEM SERVICE SLIDE ===================== */}
      <main className="relative z-10 w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 flex-1 flex items-center py-6 lg:py-2">
        <div
          key={currentService.id}
          className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center transition-all duration-500 ease-out animate-in fade-in slide-in-from-right-4"
        >
          {/* Left Column: Line, Title, Description, Action Buttons */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center z-20">
            {/* Small Purple Decorative Horizontal Accent Line matching reference screenshot */}
            <div className="w-20 sm:w-24 h-1.5 sm:h-2 rounded-full bg-[#5219ea] mb-6 sm:mb-8 shadow-xs" />

            {/* Large Bold Service Title matching two-line stack from screenshot */}
            <h1
              className={`text-[3.5rem] sm:text-[4.75rem] md:text-[5.5rem] lg:text-[5.75rem] xl:text-[6.25rem] font-black tracking-[-0.04em] leading-[0.98] select-none transition-colors duration-300 ${
                isDark ? 'text-white' : 'text-[#141723]'
              }`}
            >
              <span className="block">{currentService.displayTitle[0]}</span>
              <span className="block">{currentService.displayTitle[1]}</span>
            </h1>

            {/* Service Description */}
            <p className="text-lg sm:text-xl md:text-[22px] font-medium leading-relaxed text-slate-600 dark:text-slate-300 mt-5 sm:mt-7 max-w-xl">
              {currentService.shortDescription}
            </p>

            {/* Two Action Buttons Row */}
            <div className="flex items-center gap-4 sm:gap-5 mt-8 sm:mt-10 lg:mt-12 flex-wrap">
              {/* Button 1: Learn More -> */}
              <button
                onClick={() => setSelectedServiceForModal(currentService)}
                className="group px-8 sm:px-9 py-3.5 sm:py-4.5 rounded-full bg-[#5219ea] hover:bg-[#4512d1] text-white font-semibold text-[15px] sm:text-[16px] flex items-center gap-3 shadow-[0_12px_28px_-6px_rgba(82,25,234,0.52)] hover:shadow-[0_16px_34px_-6px_rgba(82,25,234,0.64)] transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>Learn More</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              {/* Button 2: Visit Website (or Join) -> Opens https://pa-msika.onrender.com/ */}
              <a
                href={currentService.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-7 sm:px-8 py-3.5 sm:py-4.5 rounded-full font-semibold text-[15px] sm:text-[16px] flex items-center gap-3 border shadow-sm transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap ${
                  isDark
                    ? 'border-purple-400 text-purple-300 hover:bg-purple-950/40 bg-slate-800/60'
                    : 'border-[#5219ea] text-[#5219ea] hover:bg-[#5219ea]/5 bg-white/70'
                }`}
              >
                <Globe className="w-5 h-5 stroke-[2] shrink-0" />
                <span>{currentService.secondaryButtonText}</span>
              </a>
            </div>
          </div>

          {/* Right Column: 3D Illustration inside/around Circular Gold Frame */}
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

              {/* Illustration matching service */}
              <div className="relative z-10 w-full h-full flex items-center justify-center">
                <img
                  src={currentService.illustration}
                  alt={`${currentService.title} Showcase`}
                  className="w-full h-full object-contain filter drop-shadow-[0_20px_45px_rgba(89,22,236,0.18)] select-none pointer-events-none animate-subtle-float rounded-3xl"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Specular light sweep on hover */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none z-20 mix-blend-overlay" />
            </div>
          </div>
        </div>
      </main>

      {/* ===================== CAROUSEL CONTROLS BAR ===================== */}
      <footer className="relative z-20 w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-16 py-5 flex items-center justify-between">
        {/* Previous Slide Arrow Button (Bottom Left) */}
        <div>
          <button
            onClick={prevSlide}
            disabled={currentIndex === 0}
            aria-label="Previous service"
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 shadow-md cursor-pointer ${
              currentIndex === 0
                ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400'
                : isDark
                ? 'bg-slate-800 text-purple-400 hover:bg-slate-700 hover:scale-105 border border-slate-700'
                : 'bg-white/95 text-[#5219ea] hover:bg-white hover:scale-105 border border-purple-100/80'
            }`}
            title="Previous service (Left Arrow)"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.4]" />
          </button>
        </div>

        {/* Center: Swipe Instruction & 6 Pagination Indicators */}
        <div className="flex flex-col items-center gap-2.5">
          {/* Bottom Swipe Instruction Pill */}
          <div
            className={`px-4 py-1.5 rounded-full backdrop-blur-md border shadow-xs flex items-center gap-2 text-xs font-semibold select-none ${
              isDark
                ? 'bg-slate-800/80 border-slate-700 text-slate-300'
                : 'bg-white/85 border-[#eeeaf7] text-slate-600'
            }`}
          >
            <MoveHorizontal className="w-3.5 h-3.5 text-[#5219ea]" />
            <span>Swipe or use arrows to explore more services</span>
          </div>

          {/* 6 Pagination Indicators */}
          <div className="flex items-center gap-2 pt-0.5">
            {ECOSYSTEM_SERVICES.map((s, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={s.id}
                  onClick={() => goToSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                  className={`transition-all duration-300 rounded-full cursor-pointer focus:outline-none ${
                    isActive
                      ? 'w-7 h-2.5 bg-[#5219ea] shadow-[0_2px_8px_rgba(82,25,234,0.4)]'
                      : isDark
                      ? 'w-2.5 h-2.5 bg-slate-700 hover:bg-slate-600'
                      : 'w-2.5 h-2.5 bg-[#d8ceee] hover:bg-[#c2b2e8]'
                  }`}
                  title={`${idx + 1}. ${s.title}`}
                />
              );
            })}
          </div>
        </div>

        {/* Next Slide Arrow Button (Bottom Right) */}
        <div>
          <button
            onClick={nextSlide}
            disabled={currentIndex === totalSlides - 1}
            aria-label="Next service"
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 shadow-md cursor-pointer ${
              currentIndex === totalSlides - 1
                ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400'
                : isDark
                ? 'bg-slate-800 text-purple-400 hover:bg-slate-700 hover:scale-105 border border-slate-700'
                : 'bg-white/95 text-[#5219ea] hover:bg-white hover:scale-105 border border-purple-100/80'
            }`}
            title="Next service (Right Arrow)"
          >
            <ChevronRight className="w-6 h-6 stroke-[2.4]" />
          </button>
        </div>
      </footer>

      {/* ===================== LEARN MORE MODAL ===================== */}
      <LearnMoreModal
        service={selectedServiceForModal}
        onClose={() => setSelectedServiceForModal(null)}
        isDark={isDark}
      />
    </div>
  );
}
