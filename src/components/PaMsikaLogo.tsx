import React from 'react';

interface PaMsikaLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  className?: string;
  showText?: boolean;
}

export default function PaMsikaLogo({
  size = 'md',
  className = '',
  showText = true,
}: PaMsikaLogoProps) {
  // Dimension presets for the emblem badge
  const sizeMap = {
    sm: 'w-10 h-10',
    md: 'w-13 h-13 sm:w-14 sm:h-14',
    lg: 'w-16 h-16 sm:w-20 sm:h-20',
    hero: 'w-13 h-13 sm:w-14 sm:h-14 lg:w-[calc(86*var(--u))] lg:h-[calc(86*var(--u))]',
  };

  const emblemSize = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={`flex items-center select-none ${
        size === 'hero' ? 'gap-3.5 lg:gap-[calc(24*var(--u))]' : 'gap-3.5'
      } ${className}`}
    >
      {/* ================= PURE CODE VECTOR EMBLEM ================= */}
      <div
        className={`relative ${emblemSize} shrink-0 rounded-full transition-transform duration-300 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full overflow-visible drop-shadow-[0_2px_10px_rgba(0,0,0,0.18)]"
          xmlns="http://www.w3.org/2000/svg"
          shapeRendering="geometricPrecision"
          textRendering="geometricPrecision"
        >
          <defs>
            {/* Deep Obsidian Radial Background */}
            <radialGradient id="pamsikaEmblemBg" cx="46%" cy="42%" r="58%">
              <stop offset="0%" stopColor="#15161b" />
              <stop offset="60%" stopColor="#08080a" />
              <stop offset="100%" stopColor="#020202" />
            </radialGradient>

            {/* Specular Metallic Gold Gradient for Outer Ring */}
            <linearGradient id="pamsikaOuterGold" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#fdf0b8" />
              <stop offset="22%" stopColor="#e2bc54" />
              <stop offset="46%" stopColor="#9e6d15" />
              <stop offset="68%" stopColor="#fae8a8" />
              <stop offset="86%" stopColor="#c59228" />
              <stop offset="100%" stopColor="#ecc462" />
            </linearGradient>

            {/* Concentric Inner Gold Ring Gradient with specular reflection */}
            <linearGradient id="pamsikaInnerGold" x1="85%" y1="15%" x2="15%" y2="85%">
              <stop offset="0%" stopColor="#fae8a8" />
              <stop offset="28%" stopColor="#caa035" />
              <stop offset="58%" stopColor="#87590d" />
              <stop offset="82%" stopColor="#f8e090" />
              <stop offset="100%" stopColor="#dcae42" />
            </linearGradient>

            {/* Golden Serif Typography Gradient */}
            <linearGradient id="pamsikaTextGold" x1="0%" y1="20%" x2="100%" y2="80%">
              <stop offset="0%" stopColor="#fcf2c5" />
              <stop offset="28%" stopColor="#edd076" />
              <stop offset="65%" stopColor="#d5a438" />
              <stop offset="100%" stopColor="#ad7818" />
            </linearGradient>

            {/* Subtle Metallic Drop Shadow for Letters */}
            <filter id="pamsikaLetterShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0.6" stdDeviation="0.6" floodColor="#000000" floodOpacity="0.85" />
            </filter>
          </defs>

          {/* Solid Obsidian Circle Base */}
          <circle cx="50" cy="50" r="48" fill="url(#pamsikaEmblemBg)" />

          {/* Outer Concentric Gold Ring */}
          <circle
            cx="50"
            cy="50"
            r="44.8"
            fill="none"
            stroke="url(#pamsikaOuterGold)"
            strokeWidth="1.6"
          />

          {/* Clean Dark Gap Ring */}
          <circle
            cx="50"
            cy="50"
            r="42.6"
            fill="none"
            stroke="#050508"
            strokeWidth="1.2"
          />

          {/* Inner Concentric Gold Ring */}
          <circle
            cx="50"
            cy="50"
            r="39.8"
            fill="none"
            stroke="url(#pamsikaInnerGold)"
            strokeWidth="1.3"
          />

          {/* Specular Glint Highlight Arc at Top-Left */}
          <path
            d="M 23 32 A 44.8 44.8 0 0 1 42 12"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.8"
            strokeOpacity="0.4"
            strokeLinecap="round"
          />

          {/* "Pa_mSiKA" Gold Typography centered inside emblem */}
          <text
            x="50"
            y="51"
            textAnchor="middle"
            dominantBaseline="central"
            fill="url(#pamsikaTextGold)"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="17"
            fontWeight="700"
            letterSpacing="0.04em"
            filter="url(#pamsikaLetterShadow)"
            className="select-none"
          >
            Pa_mSiKA
          </text>
        </svg>
      </div>

      {/* ================= BRAND TYPOGRAPHY LOCKUP ================= */}
      {showText && (
        <div className="flex flex-col text-left">
          {/* Main Brand Wordmark */}
          <span
            className={`font-extrabold tracking-[-0.03em] leading-tight text-[#111625] dark:text-white transition-colors ${
              size === 'hero'
                ? 'text-[22px] sm:text-[24px] lg:text-[length:calc(29.4*var(--u))]'
                : 'text-[22px] sm:text-[24px]'
            }`}
          >
            Pa_mSiKa
          </span>

          {/* Tracked Golden Subtitle */}
          <span
            className={`font-bold tracking-[0.28em] text-[#c59846] leading-none mt-0.5 uppercase ${
              size === 'hero'
                ? 'text-[10px] sm:text-[10.5px] lg:text-[length:calc(17*var(--u))] lg:mt-[calc(4*var(--u))]'
                : 'text-[10px] sm:text-[10.5px]'
            }`}
          >
            HOLDINGS
          </span>
        </div>
      )}
    </div>
  );
}
