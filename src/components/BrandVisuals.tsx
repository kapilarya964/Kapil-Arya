import { useState } from 'react';
import type { ProductItem } from '../shared/types.ts';

/**
 * Original EverDrink™ wordmark matching the deep navy serif aesthetic
 * from the supplied official brand poster.
 */
export function EverDrinkWordmark({
  light = false,
  className = '',
}: {
  light?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`font-serif font-bold tracking-tight whitespace-nowrap shrink-0 select-none ${
        light ? 'text-white' : 'text-[#0A1F44]'
      } ${className}`}
    >
      EverDrink<sup className="text-[0.42em] font-sans font-semibold ml-0.5 align-super opacity-80">TM</sup>
    </span>
  );
}

/**
 * Minimal geometric brand emblem for footer, invoices, and packaging.
 */
export function EverDrinkEmblem({ light = false, size = 32 }: { light?: boolean; size?: number }) {
  const stroke = light ? '#FFFFFF' : '#0A1F44';
  const accent = light ? '#C8D3E0' : '#3B64A3';
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="18" stroke={stroke} strokeWidth="1.5" />
      <path
        d="M20 9C20 9 11 19.2 11 24.5C11 29.5 15 32.5 20 32.5C25 32.5 29 29.5 29 24.5C29 19.2 20 9 20 9Z"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 25.5C16.2 23.8 18.2 23.8 20 25.5C21.8 27.2 23.8 27.2 25.5 25.5"
        stroke={accent}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface MockupPalette {
  bg: string;
  cap: string;
  bodyTop: string;
  bodyMid: string;
  labelBg: string;
  labelBorder: string;
  accent: string;
  accentSoft: string;
  text: string;
  subText: string;
  isCan: boolean;
  subtitle: string;
  volume: string;
}

const VARIANT_PALETTES: Record<string, MockupPalette> = {
  natural: {
    bg: 'from-[#EAF2FA] via-[#F5F9FD] to-[#DDE8F4]',
    cap: '#0A1F44',
    bodyTop: '#FFFFFF',
    bodyMid: '#E3EEF9',
    labelBg: '#FFFFFF',
    labelBorder: '#C8D3E0',
    accent: '#0A1F44',
    accentSoft: '#2E67B1',
    text: '#0A1F44',
    subText: '#475569',
    isCan: false,
    subtitle: 'PACKAGED WATER',
    volume: '500 ml',
  },
  mineral: {
    bg: 'from-[#E4EDF6] via-[#F2F6FB] to-[#D4E1EE]',
    cap: '#1C355E',
    bodyTop: '#F8FBFF',
    bodyMid: '#D8E5F2',
    labelBg: '#F9FBFD',
    labelBorder: '#94A3B8',
    accent: '#0A1F44',
    accentSoft: '#5A7DA8',
    text: '#0A1F44',
    subText: '#475569',
    isCan: false,
    subtitle: 'MINERAL CONCEPT',
    volume: '750 ml',
  },
  sparkling: {
    bg: 'from-[#0D2754] via-[#133368] to-[#081936]',
    cap: '#CBD5E1',
    bodyTop: '#244A82',
    bodyMid: '#0D254D',
    labelBg: '#0A1F44',
    labelBorder: '#C8D3E0',
    accent: '#C8D3E0',
    accentSoft: '#7BA7DE',
    text: '#FFFFFF',
    subText: '#CBD5E1',
    isCan: false,
    subtitle: 'SPARKLING',
    volume: '330 ml',
  },
  energy: {
    bg: 'from-[#0B1426] via-[#142544] to-[#070E1C]',
    cap: '#94A3B8',
    bodyTop: '#16294D',
    bodyMid: '#0A1730',
    labelBg: '#0A1F44',
    labelBorder: '#94A3B8',
    accent: '#E2E8F0',
    accentSoft: '#60A5FA',
    text: '#FFFFFF',
    subText: '#CBD5E1',
    isCan: true,
    subtitle: 'ENERGY',
    volume: '250 ml',
  },
  hydrate: {
    bg: 'from-[#E7F0F9] via-[#F4F8FC] to-[#D6E6F5]',
    cap: '#1E4C8A',
    bodyTop: '#F3F8FE',
    bodyMid: '#CEE2F6',
    labelBg: '#FFFFFF',
    labelBorder: '#B7CAE0',
    accent: '#123A73',
    accentSoft: '#3B82C4',
    text: '#0A1F44',
    subText: '#475569',
    isCan: false,
    subtitle: 'HYDRATE',
    volume: '500 ml',
  },
};

function BottleVectorMockup({ product }: { product: ProductItem }) {
  const p = VARIANT_PALETTES[product.variantTheme] || VARIANT_PALETTES.natural;
  const gradId = `ed-body-${product.id}-${product.variantTheme}`;
  const glossId = `ed-gloss-${product.id}-${product.variantTheme}`;
  const capId = `ed-cap-${product.id}-${product.variantTheme}`;

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${p.bg} flex items-center justify-center p-6 relative overflow-hidden`}
    >
      <div
        className="w-full h-full max-w-[220px] flex items-center justify-center"
        aria-label={`${product.name} studio packaging mockup`}
      >
        {p.isCan ? (
          <svg viewBox="0 0 180 280" className="w-full h-full max-h-[260px] drop-shadow-xl">
            <defs>
              <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#071226" />
                <stop offset="28%" stopColor={p.bodyTop} />
                <stop offset="55%" stopColor="#264373" />
                <stop offset="82%" stopColor={p.bodyMid} />
                <stop offset="100%" stopColor="#050C1B" />
              </linearGradient>
              <linearGradient id={capId} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#64748B" />
                <stop offset="45%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
            </defs>
            {/* Shadow */}
            <ellipse cx="90" cy="258" rx="44" ry="8" fill="#000000" opacity="0.28" />
            {/* Rim Top */}
            <path d="M56 36 C56 30 124 30 124 36 L128 46 L52 46 Z" fill={`url(#${capId})`} />
            <ellipse cx="90" cy="34" rx="34" ry="6" fill="#CBD5E1" />
            {/* Can Body */}
            <path
              d="M52 46 L128 46 L128 242 C128 250 118 256 90 256 C62 256 52 250 52 242 Z"
              fill={`url(#${gradId})`}
            />
            {/* Metallic bottom rim */}
            <path
              d="M52 242 C52 250 62 256 90 256 C118 256 128 250 128 242 L123 249 C120 253 108 256 90 256 C72 256 60 253 57 249 Z"
              fill="#94A3B8"
              opacity="0.7"
            />
            {/* Accent diagonal silver lines */}
            <line x1="52" y1="90" x2="128" y2="90" stroke="#C8D3E0" strokeWidth="1" opacity="0.55" />
            <line x1="52" y1="196" x2="128" y2="196" stroke="#C8D3E0" strokeWidth="1" opacity="0.55" />
            {/* Wave band */}
            <path
              d="M52 162 Q72 150 90 162 T128 158 L128 184 Q108 192 90 182 T52 184 Z"
              fill={p.accentSoft}
              opacity="0.35"
            />
            {/* Typography */}
            <text
              x="90"
              y="128"
              textAnchor="middle"
              fill={p.text}
              fontFamily="Playfair Display, Georgia, serif"
              fontWeight="700"
              fontSize="16"
            >
              EverDrink
            </text>
            <text
              x="90"
              y="144"
              textAnchor="middle"
              fill={p.subText}
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="600"
              fontSize="7"
              letterSpacing="2"
            >
              {p.subtitle}
            </text>
            <text
              x="90"
              y="222"
              textAnchor="middle"
              fill="#CBD5E1"
              fontFamily="JetBrains Mono, monospace"
              fontSize="8.5"
            >
              {p.volume}
            </text>
            {/* Subtle highlight streak */}
            <rect x="65" y="48" width="9" height="196" fill="#FFFFFF" opacity="0.1" rx="4" />
          </svg>
        ) : (
          <svg viewBox="0 0 180 300" className="w-full h-full max-h-[268px] drop-shadow-xl">
            <defs>
              <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor={p.bodyMid} />
                <stop offset="28%" stopColor={p.bodyTop} />
                <stop offset="68%" stopColor={p.bodyMid} />
                <stop offset="100%" stopColor={product.variantTheme === 'sparkling' ? '#07142B' : '#B9CBE0'} />
              </linearGradient>
              <linearGradient id={glossId} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={capId} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stopColor={product.variantTheme === 'sparkling' ? '#64748B' : '#050F24'} />
                <stop offset="45%" stopColor={p.cap} />
                <stop offset="100%" stopColor={product.variantTheme === 'sparkling' ? '#475569' : '#061530'} />
              </linearGradient>
            </defs>
            {/* Floor shadow */}
            <ellipse
              cx="90"
              cy="282"
              rx="42"
              ry="7"
              fill={product.variantTheme === 'sparkling' ? '#000000' : '#0A1F44'}
              opacity={product.variantTheme === 'sparkling' ? '0.35' : '0.16'}
            />
            {/* Cap */}
            <rect x="73" y="18" width="34" height="22" rx="4" fill={`url(#${capId})`} />
            <line x1="76" y1="24" x2="104" y2="24" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />
            <rect x="71" y="38" width="38" height="4" rx="2" fill={p.cap} />
            {/* Bottle silhouette */}
            <path
              d="M74 42 L106 42 L109 60 C114 78 134 90 134 114 L134 260 C134 274 123 282 90 282 C57 282 46 274 46 260 L46 114 C46 90 66 78 71 60 Z"
              fill={`url(#${gradId})`}
              stroke={p.labelBorder}
              strokeWidth="1"
            />
            {/* Subtle contour ribs */}
            <line x1="48" y1="118" x2="132" y2="118" stroke={p.labelBorder} strokeOpacity="0.45" strokeWidth="1" />
            <line x1="48" y1="242" x2="132" y2="242" stroke={p.labelBorder} strokeOpacity="0.45" strokeWidth="1" />
            <line x1="48" y1="256" x2="132" y2="256" stroke={p.labelBorder} strokeOpacity="0.35" strokeWidth="1" />
            {/* Wrap Label */}
            <rect
              x="47"
              y="132"
              width="86"
              height="96"
              fill={p.labelBg}
              stroke={p.labelBorder}
              strokeWidth="0.9"
            />
            {/* Wave graphic inside label */}
            <path
              d="M47 190 Q70 176 90 189 T133 185 L133 210 L47 210 Z"
              fill={p.accentSoft}
              opacity={product.variantTheme === 'sparkling' ? '0.45' : '0.28'}
            />
            <path
              d="M47 196 Q68 184 90 196 T133 192 L133 214 L47 214 Z"
              fill={p.accent}
              opacity={product.variantTheme === 'sparkling' ? '0.4' : '0.82'}
            />
            {/* Sparkling bubbles */}
            {product.variantTheme === 'sparkling' && (
              <g fill="#FFFFFF" opacity="0.55">
                <circle cx="62" cy="96" r="2" />
                <circle cx="116" cy="106" r="1.5" />
                <circle cx="76" cy="84" r="1.5" />
                <circle cx="104" cy="92" r="2.2" />
                <circle cx="58" cy="252" r="1.8" />
                <circle cx="118" cy="264" r="2.2" />
                <circle cx="84" cy="266" r="1.4" />
              </g>
            )}
            {/* Label typography */}
            <text
              x="90"
              y="158"
              textAnchor="middle"
              fill={p.text}
              fontFamily="Playfair Display, Georgia, serif"
              fontWeight="700"
              fontSize="14.5"
            >
              EverDrink
            </text>
            <text
              x="90"
              y="172"
              textAnchor="middle"
              fill={p.subText}
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="600"
              fontSize="5.8"
              letterSpacing="1.2"
            >
              {p.subtitle}
            </text>
            <text
              x="90"
              y="222"
              textAnchor="middle"
              fill={product.variantTheme === 'sparkling' ? '#E2E8F0' : '#0A1F44'}
              fontFamily="JetBrains Mono, monospace"
              fontSize="7"
              fontWeight="500"
            >
              {p.volume}
            </text>
            {/* Vertical glass reflection */}
            <path d="M59 88 C55 102 55 112 55 124 L55 256 L66 256 L66 116 C66 102 65 92 67 84 Z" fill={`url(#${glossId})`} />
          </svg>
        )}
      </div>
      <span className="sr-only">{product.name}</span>
    </div>
  );
}

export function ProductVisual({
  product,
  className = 'aspect-[4/3]',
}: {
  product: ProductItem;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EAF2FA] ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <BottleVectorMockup product={product} />
    </div>
  );
}
