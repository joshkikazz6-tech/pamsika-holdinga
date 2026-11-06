/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, ExternalLink, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { EcosystemService } from '../types/ecosystem.ts';

interface LearnMoreModalProps {
  service: EcosystemService | null;
  onClose: () => void;
  isDark?: boolean;
}

export default function LearnMoreModal({
  service,
  onClose,
  isDark = false
}: LearnMoreModalProps) {
  if (!service) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-8 shadow-2xl border transition-all ${
          isDark
            ? 'bg-[#121622] text-slate-100 border-slate-700/80'
            : 'bg-white text-[#141723] border-slate-200'
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-[#5219ea]" />
              <span className="text-xs font-bold tracking-widest uppercase text-[#c59846]">
                {service.category}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {service.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-6 mt-6">
          {/* Main Description */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Overview & Scope
            </h3>
            <p className="text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
              {service.fullDescription}
            </p>
          </div>

          {/* Key Service Highlights */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#5219ea]" />
              What Users Can Expect
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {service.highlights.map((highlight, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 transition-all ${
                    isDark
                      ? 'bg-slate-800/40 border-slate-700/60'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-slate-600 dark:text-slate-300 leading-snug">
                    {highlight}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Metrics / Key Stats if available */}
          {service.stats && service.stats.length > 0 && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              {service.stats.map((stat, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-center ${
                    isDark ? 'bg-purple-950/20 border-purple-800/40' : 'bg-purple-50/60 border-purple-100'
                  }`}
                >
                  <div className="text-2xl sm:text-3xl font-black text-[#5219ea] dark:text-purple-400">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            Back to Showcase
          </button>

          <a
            href={service.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-7 py-3 rounded-full bg-[#5219ea] hover:bg-[#4311ce] text-white text-sm font-bold flex items-center gap-2 shadow-[0_4px_16px_rgba(82,25,234,0.35)] hover:shadow-[0_6px_20px_rgba(82,25,234,0.45)] transition-all active:scale-95 cursor-pointer"
          >
            <span>{service.secondaryButtonText === 'Join' ? 'Join Marketplace' : 'Visit Official Portal'}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
