import React from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Ban,
  Coins,
  Copy,
  Eye,
  Flame,
  HandHeart,
  Landmark,
  Repeat2,
  ShieldCheck,
  Shuffle,
  Skull,
  Sparkles,
  Trash2,
  UserMinus,
  Wind,
} from 'lucide-react';
import { Card, CardTier, CardType } from '../../../shared/types';
import { TableThemeId, useTheme } from '../theme';
import { CardArt } from './CardArt';

interface CardFrontThemeStyle {
  bodyStyle: React.CSSProperties;
  innerBorder: string;
  cornerColor: string;
  titleBoxClass: string;
  titleTextClass: string;
  footerBorder: string;
  footerTextClass: string;
  diamondBg: string;
}

export const CARD_FRONT_THEMES: Record<TableThemeId, CardFrontThemeStyle> = {
  wallstreet_vip: {
    bodyStyle: {
      background:
        'repeating-linear-gradient(92deg, rgba(255,200,130,0.045) 0px, rgba(255,200,130,0.045) 1.5px, rgba(15,7,3,0.22) 1.5px, rgba(15,7,3,0.22) 6px), linear-gradient(160deg, #3c2012 0%, #261209 55%, #1a0c05 100%)',
    },
    innerBorder: 'rgba(212, 175, 55, 0.75)',
    cornerColor: '#D4AF37',
    titleBoxClass: 'bg-vintage-cream border border-[#C7A14A]',
    titleTextClass: 'text-[#1A110B]',
    footerBorder: 'rgba(212, 175, 55, 0.35)',
    footerTextClass: 'text-[#E8D5A8]/85',
    diamondBg: '#D4AF37',
  },
  crimson_royale: {
    bodyStyle: {
      background:
        'radial-gradient(circle at 50% 25%, rgba(245,197,66,0.12), transparent 65%), linear-gradient(160deg, #4B0A16 0%, #2B050C 58%, #160206 100%)',
    },
    innerBorder: 'rgba(245, 197, 66, 0.8)',
    cornerColor: '#F5C542',
    titleBoxClass: 'bg-[#FFF8EC] border border-[#E5B842]',
    titleTextClass: 'text-[#2B070C]',
    footerBorder: 'rgba(245, 197, 66, 0.38)',
    footerTextClass: 'text-[#FFE28A]/85',
    diamondBg: '#F5C542',
  },
  obsidian_marble: {
    bodyStyle: {
      background:
        'linear-gradient(125deg, transparent 35%, rgba(229,193,88,0.12) 36.5%, transparent 38%), linear-gradient(160deg, #222631 0%, #12141B 55%, #07080C 100%)',
    },
    innerBorder: 'rgba(229, 193, 88, 0.75)',
    cornerColor: '#E5C158',
    titleBoxClass: 'bg-[#F8F6F0] border border-[#D4AF37]',
    titleTextClass: 'text-[#111318]',
    footerBorder: 'rgba(229, 193, 88, 0.35)',
    footerTextClass: 'text-[#F5DE8A]/85',
    diamondBg: '#E5C158',
  },
  cyberpunk_2099: {
    bodyStyle: {
      background:
        'linear-gradient(to right, rgba(34,211,238,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,70,239,0.05) 1px, transparent 1px), linear-gradient(160deg, #101938 0%, #090D24 55%, #050714 100%)',
      backgroundSize: '14px 14px, 14px 14px, 100% 100%',
    },
    innerBorder: 'rgba(34, 211, 238, 0.8)',
    cornerColor: '#22D3EE',
    titleBoxClass: 'bg-[#08132B]/95 border border-cyan-400/80 shadow-[0_0_10px_rgba(34,211,238,0.28)]',
    titleTextClass: 'text-cyan-100',
    footerBorder: 'rgba(34, 211, 238, 0.35)',
    footerTextClass: 'text-cyan-200/80',
    diamondBg: '#22D3EE',
  },
  sakura_yakuza: {
    bodyStyle: {
      background:
        'radial-gradient(circle at 82% 18%, rgba(251,207,232,0.26), transparent 46%), radial-gradient(circle at 18% 82%, rgba(244,114,182,0.18), transparent 52%), radial-gradient(1.5px 1.5px at 26% 42%, rgba(253,224,71,0.55), transparent), linear-gradient(160deg, #3D122E 0%, #240B29 52%, #13061B 100%)',
    },
    innerBorder: 'rgba(249, 168, 212, 0.85)',
    cornerColor: '#F5D76E',
    titleBoxClass:
      'bg-gradient-to-b from-[#FFF9FB] via-[#FFF0F6] to-[#FCE1EC] border border-[#E8B460] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_6px_rgba(0,0,0,0.25)]',
    titleTextClass: 'text-[#3B0F26]',
    footerBorder: 'rgba(245, 215, 110, 0.45)',
    footerTextClass: 'text-pink-200',
    diamondBg: '#F9A8D4',
  },
  christmas_gala: {
    bodyStyle: {
      background:
        'radial-gradient(circle at 50% 18%, rgba(254,240,138,0.22), transparent 55%), radial-gradient(circle at 18% 82%, rgba(22,163,74,0.34), transparent 52%), radial-gradient(1.5px 1.5px at 22% 38%, rgba(255,255,255,0.55), transparent), radial-gradient(1.5px 1.5px at 78% 64%, rgba(254,240,138,0.6), transparent), linear-gradient(160deg, #991B1B 0%, #6B0F1A 48%, #0E3B24 100%)',
    },
    innerBorder: 'rgba(253, 224, 71, 0.85)',
    cornerColor: '#FDE047',
    titleBoxClass:
      'bg-gradient-to-b from-[#FFFDF7] via-[#FFF7E2] to-[#F5E4B8] border border-[#E5B842] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_6px_rgba(0,0,0,0.28)]',
    titleTextClass: 'text-[#7F1D1D]',
    footerBorder: 'rgba(253, 224, 71, 0.45)',
    footerTextClass: 'text-[#FEF08A]',
    diamondBg: '#FDE047',
  },
};

export function getCardVisualStyle(tier: CardTier): {
  outerBorder: string;
  accentBar: string;
  badgeBg: string;
  badgeText: string;
  tierLabel: string;
  iconBg: string;
  glow: string;
} {
  switch (tier) {
    case 'CRISIS':
      return {
        outerBorder: 'from-red-500 via-rose-600 to-red-900',
        accentBar: 'bg-gradient-to-r from-red-600 via-rose-500 to-red-700 text-white',
        badgeBg: 'bg-red-700/90 border-red-400/60',
        badgeText: 'text-red-100',
        tierLabel: 'วิกฤตล้มละลาย',
        iconBg: 'bg-red-500/20 text-red-400 border-red-500/30',
        glow: 'shadow-red-500/40',
      };
    case 'DEFENSE':
      return {
        outerBorder: 'from-emerald-400 via-[#D4AF37] to-emerald-700',
        accentBar: 'bg-gradient-to-r from-emerald-700 via-emerald-600 to-[#B8860B] text-white',
        badgeBg: 'bg-emerald-800/90 border-emerald-400/60',
        badgeText: 'text-emerald-100',
        tierLabel: 'กองทุนป้องกัน',
        iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        glow: 'shadow-emerald-400/35',
      };
    case 'COIN':
      return {
        outerBorder: 'from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E]',
        accentBar: 'bg-gradient-to-r from-[#A87914] via-[#D4AF37] to-[#A87914] text-[#1A110B]',
        badgeBg: 'bg-[#8C5D0E]/90 border-[#F5D76E]/70',
        badgeText: 'text-[#FFF0B3]',
        tierLabel: 'เหรียญทุน',
        iconBg: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
        glow: 'shadow-[#D4AF37]/35',
      };
    case 'TIER_1':
      return {
        outerBorder: 'from-[#F5D76E] via-purple-500 to-fuchsia-700',
        accentBar: 'bg-gradient-to-r from-purple-700 via-fuchsia-600 to-[#B8860B] text-white',
        badgeBg: 'bg-purple-800/90 border-[#F5D76E]/70',
        badgeText: 'text-amber-100',
        tierLabel: 'Tier 1 • แรร์',
        iconBg: 'bg-fuchsia-500/20 text-amber-300 border-fuchsia-400/30',
        glow: 'shadow-purple-500/40',
      };
    case 'TIER_2':
      return {
        outerBorder: 'from-orange-400 via-rose-500 to-red-700',
        accentBar: 'bg-gradient-to-r from-orange-600 via-rose-600 to-orange-700 text-white',
        badgeBg: 'bg-orange-700/90 border-orange-300/60',
        badgeText: 'text-orange-50',
        tierLabel: 'Tier 2 • โหด',
        iconBg: 'bg-orange-500/20 text-orange-300 border-orange-400/30',
        glow: 'shadow-orange-500/40',
      };
    case 'TIER_3':
      return {
        outerBorder: 'from-sky-400 via-blue-600 to-indigo-800',
        accentBar: 'bg-gradient-to-r from-blue-700 via-sky-600 to-blue-800 text-white',
        badgeBg: 'bg-blue-800/90 border-sky-300/60',
        badgeText: 'text-sky-100',
        tierLabel: 'Tier 3 • สกิล',
        iconBg: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
        glow: 'shadow-sky-500/35',
      };
  }
}

export function CardTypeIcon({
  type,
  className = 'w-5 h-5',
}: {
  type: CardType;
  className?: string;
}) {
  switch (type) {
    case 'BANKRUPTCY':
      return <Skull className={className} />;
    case 'BAILOUT':
      return <Landmark className={className} />;
    case 'COIN_1':
    case 'COIN_2':
    case 'COIN_3':
      return <Coins className={className} />;
    case 'SEE_FUTURE':
      return <Eye className={className} />;
    case 'DISCARD_ALL':
      return <Trash2 className={className} />;
    case 'MIMIC':
      return <Copy className={className} />;
    case 'SHUFFLE':
      return <Shuffle className={className} />;
    case 'STEAL':
      return <UserMinus className={className} />;
    case 'FAVOR':
      return <HandHeart className={className} />;
    case 'DRAW_TWO':
      return <Flame className={className} />;
    case 'SKIP':
      return <Wind className={className} />;
    case 'STOP':
      return <Ban className={className} />;
    case 'REVERSE':
      return <Repeat2 className={className} />;
    case 'MIRROR':
      return <ShieldCheck className={className} />;
    case 'BOTTOM_DRAW':
      return <ArrowDownToLine className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

interface CardViewProps {
  card: Card;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  playableHighlight?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Clean Theme-Adaptive Card Front:
 * Adapts card body texture, corner ornaments, and title plaque to all 6 Table Themes
 * while preserving unmistakable Tier borders & clear Thai card names.
 */
export const CardView: React.FC<CardViewProps> = ({
  card,
  size = 'md',
  selected = false,
  disabled = false,
  disabledReason,
  playableHighlight = false,
  onClick,
  className = '',
}) => {
  const { themeId } = useTheme();
  const frontTheme = CARD_FRONT_THEMES[themeId] ?? CARD_FRONT_THEMES.wallstreet_vip;
  const style = getCardVisualStyle(card.tier);

  const sizeClasses =
    size === 'sm'
      ? 'w-[96px] h-[138px] p-[2.5px] rounded-xl'
      : size === 'lg'
        ? 'w-[244px] min-h-[346px] p-[3px] rounded-2xl'
        : 'w-[104px] h-[150px] sm:w-[136px] sm:h-[192px] p-[2.5px] rounded-2xl snap-center';

  const innerPadding =
    size === 'sm'
      ? 'p-1.5 rounded-[10px]'
      : size === 'lg'
        ? 'p-3 rounded-[13px]'
        : 'p-2 rounded-[13px]';

  return (
    <button
      type="button"
      onClick={onClick}
      data-animated={selected ? 'true' : undefined}
      title={disabledReason || card.description}
      className={[
        'group relative shrink-0 text-left bg-gradient-to-br transition-all duration-200 select-none',
        style.outerBorder,
        sizeClasses,
        selected
          ? '-translate-y-4 ring-2 ring-[#F5D76E] shadow-[0_14px_30px_rgba(212,175,55,0.45)] animate-card-tap-lift'
          : '',
        playableHighlight && !disabled && !selected
          ? 'hover:-translate-y-3 hover:shadow-[0_12px_26px_rgba(212,175,55,0.35)] shadow-lg ' +
            style.glow
          : 'hover:-translate-y-1.5 shadow-md shadow-black/60',
        disabled ? 'opacity-60 saturate-50' : '',
        className,
      ].join(' ')}
    >
      {/* Theme-Adaptive Inner Card Body */}
      <div
        style={{
          ...frontTheme.bodyStyle,
          borderColor: frontTheme.innerBorder,
        }}
        className={[
          'w-full h-full border flex flex-col justify-between overflow-hidden relative',
          innerPadding,
        ].join(' ')}
      >
        {/* Smooth Diagonal Light Sheen Sweep When Card Is Tapped/Selected */}
        {selected && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
          >
            <div className="animate-card-sheen-sweep absolute -inset-y-6 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-24deg]" />
          </div>
        )}

        {/* Deluxe Cyberpunk 2099 Hex Grid, PCB Circuitry & Neon HUD Overlay */}
        {themeId === 'cyberpunk_2099' && (
          <svg
            viewBox="0 0 130 185"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Tech Corner Brackets */}
            <path
              d="M6 16 V6 H20 M124 16 V6 H110 M6 169 V179 H20 M124 169 V179 H110"
              stroke="#22D3EE"
              strokeOpacity="0.7"
              strokeWidth="1.3"
            />
            {/* Glowing PCB Circuit Paths */}
            <g stroke="#22D3EE" strokeOpacity="0.52" strokeWidth="1.1" strokeLinecap="round">
              <path d="M5 72 H14 L20 78 V96" />
              <circle cx="20" cy="96" r="2" fill="#22D3EE" />
              <path d="M125 118 H115 L109 112 V94" />
              <circle cx="109" cy="94" r="2" fill="#22D3EE" />
            </g>
            <g stroke="#E879F9" strokeOpacity="0.52" strokeWidth="1.1" strokeLinecap="round">
              <path d="M125 68 H116 L110 74 V86" />
              <circle cx="110" cy="86" r="2" fill="#E879F9" />
              <path d="M5 130 H15 L21 124 V112" />
              <circle cx="21" cy="112" r="2" fill="#E879F9" />
            </g>
            {/* Subtle Hexagonal Tech Nodes */}
            <polygon
              points="106,144 114,148 114,156 106,160 98,156 98,148"
              stroke="#22D3EE"
              strokeOpacity="0.4"
              strokeWidth="0.9"
            />
            <polygon
              points="24,148 31,152 31,159 24,163 17,159 17,152"
              stroke="#E879F9"
              strokeOpacity="0.4"
              strokeWidth="0.9"
            />
            {/* Twin Neon Status LEDs */}
            <circle cx="16" cy="172" r="2" fill="#22D3EE" />
            <circle cx="23" cy="172" r="2" fill="#E879F9" />
          </svg>
        )}

        {/* Deluxe Christmas Holiday Filigree & Snowflakes Watermark */}
        {themeId === 'christmas_gala' && (
          <svg
            viewBox="0 0 130 185"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Delicate inner white frost frame */}
            <rect
              x="4"
              y="4"
              width="122"
              height="177"
              rx="8"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
            {/* Top-right & bottom-left snowflakes */}
            <g stroke="#FEF08A" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round">
              <line x1="108" y1="68" x2="108" y2="82" />
              <line x1="101" y1="75" x2="115" y2="75" />
              <line x1="103" y1="70" x2="113" y2="80" />
              <line x1="113" y1="70" x2="103" y2="80" />
            </g>
            <g stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round">
              <line x1="22" y1="120" x2="22" y2="132" />
              <line x1="16" y1="126" x2="28" y2="126" />
              <line x1="18" y1="122" x2="26" y2="130" />
              <line x1="26" y1="122" x2="18" y2="130" />
            </g>
            {/* Subtle Holly Berries at Bottom Corners */}
            <g opacity="0.85">
              <circle cx="15" cy="171" r="2.2" fill="#EF4444" />
              <circle cx="19" cy="173" r="1.9" fill="#FCA5A5" />
              <circle cx="115" cy="171" r="2.2" fill="#EF4444" />
              <circle cx="111" cy="173" r="1.9" fill="#FCA5A5" />
            </g>
          </svg>
        )}

        {/* Deluxe Sakura Yakuza Japanese Seigaiha Waves, Blossoms & Red Hanko Seal */}
        {themeId === 'sakura_yakuza' && (
          <svg
            viewBox="0 0 130 185"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Delicate Japanese Inner Gold Rim */}
            <rect
              x="4"
              y="4"
              width="122"
              height="177"
              rx="8"
              stroke="#F5D76E"
              strokeOpacity="0.38"
              strokeWidth="0.9"
            />
            {/* Seigaiha Scallop Waves Along Lower Background */}
            <g stroke="#F9A8D4" strokeOpacity="0.28" strokeWidth="1">
              <path d="M4 156 A18 18 0 0 1 40 156 A18 18 0 0 1 76 156 A18 18 0 0 1 112 156 A18 18 0 0 1 130 156" />
              <path d="M10 156 A12 12 0 0 1 34 156 M46 156 A12 12 0 0 1 70 156 M82 156 A12 12 0 0 1 106 156" />
              <path d="M-12 170 A18 18 0 0 1 24 170 A18 18 0 0 1 60 170 A18 18 0 0 1 96 170 A18 18 0 0 1 132 170" />
            </g>
            {/* Graceful Sakura Branch & Blossoms in Upper-Right */}
            <path
              d="M126 64 Q108 72 95 86 M112 71 Q106 64 101 60"
              stroke="#F5D76E"
              strokeOpacity="0.65"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <g transform="translate(108 72)" fill="#F9A8D4" fillOpacity="0.82">
              <circle cx="0" cy="-4.2" r="2.6" />
              <circle cx="4" cy="-1.3" r="2.6" />
              <circle cx="2.5" cy="3.4" r="2.6" />
              <circle cx="-2.5" cy="3.4" r="2.6" />
              <circle cx="-4" cy="-1.3" r="2.6" />
              <circle cx="0" cy="0" r="1.7" fill="#FDE047" />
            </g>
            {/* Drifting Sakura Petals */}
            <ellipse
              cx="22"
              cy="84"
              rx="4"
              ry="2"
              transform="rotate(-32 22 84)"
              fill="#FBCFE8"
              fillOpacity="0.72"
            />
            <ellipse
              cx="104"
              cy="126"
              rx="3.8"
              ry="1.9"
              transform="rotate(26 104 126)"
              fill="#F9A8D4"
              fillOpacity="0.72"
            />
            {/* Miniature Crimson Japanese Hanko Seal Stamp (Bottom-Left) */}
            <g transform="translate(11 146)" opacity="0.85">
              <rect
                x="0"
                y="0"
                width="13"
                height="13"
                rx="2"
                fill="#B91C1C"
                stroke="#FCA5A5"
                strokeWidth="0.9"
              />
              <path
                d="M3.5 4.2 H9.5 M6.5 3 V10.2 M4 7.2 H9"
                stroke="#FFF1F2"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </g>
          </svg>
        )}

        {/* 4 Geometric Theme Corner Ornaments */}
        <span
          style={{ borderColor: frontTheme.cornerColor }}
          className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t-2 border-l-2 rounded-tl-[2px] opacity-85"
        />
        <span
          style={{ borderColor: frontTheme.cornerColor }}
          className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t-2 border-r-2 rounded-tr-[2px] opacity-85"
        />
        <span
          style={{ borderColor: frontTheme.cornerColor }}
          className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b-2 border-l-2 rounded-bl-[2px] opacity-85"
        />
        <span
          style={{ borderColor: frontTheme.cornerColor }}
          className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b-2 border-r-2 rounded-br-[2px] opacity-85"
        />

        {/* TOP: Tier Accent Strip + Themed Clear Title Box */}
        <div className="relative z-10 space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span
              className={[
                'text-[8.5px] font-bold px-1.5 py-0.5 rounded-sm tracking-wide uppercase truncate shadow-sm',
                style.accentBar,
              ].join(' ')}
            >
              {style.tierLabel}
            </span>
            {card.coinValue ? (
              <span className="text-[10px] font-extrabold text-[#1A110B] bg-gradient-to-br from-[#FFF0B3] to-[#D4AF37] px-1.5 py-0.5 rounded-sm leading-none shadow">
                ฿{card.coinValue}
              </span>
            ) : null}
          </div>

          <div className={`rounded-md px-1.5 py-1 shadow-inner ${frontTheme.titleBoxClass}`}>
            <div
              className={[
                'font-extrabold text-center leading-tight',
                frontTheme.titleTextClass,
                size === 'sm'
                  ? 'text-[10.5px] line-clamp-2'
                  : size === 'lg'
                    ? 'text-[15px]'
                    : 'text-[12px] sm:text-[13px] line-clamp-2',
              ].join(' ')}
            >
              {card.name}
            </div>
          </div>
        </div>

        {/* CENTER: Big Iconic Art Deco Vector Medallion */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto py-1">
          <div className="transition-transform duration-200 group-hover:scale-105 drop-shadow-[0_6px_12px_rgba(0,0,0,0.7)]">
            <CardArt
              type={card.type}
              animated={selected}
              className={
                size === 'lg'
                  ? 'w-24 h-24'
                  : size === 'sm'
                    ? 'w-14 h-14'
                    : 'w-[72px] h-[72px] sm:w-[82px] sm:h-[82px]'
              }
            />
          </div>
        </div>

        {/* BOTTOM: Classic Satirical Subtitle Footer (or full description on lg) */}
        {size === 'lg' ? (
          <div className={`relative z-10 rounded-md px-2 py-1.5 shadow-inner ${frontTheme.titleBoxClass}`}>
            <p className={`text-[11.5px] font-medium leading-relaxed text-center ${frontTheme.titleTextClass}`}>
              {card.description}
            </p>
          </div>
        ) : disabled && disabledReason ? (
          <div className="relative z-10 bg-red-950/90 border border-red-500/60 rounded-md px-1.5 py-0.5 text-[9px] font-bold text-red-200 flex items-center justify-center gap-0.5">
            <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
            <span className="truncate">ห้ามใช้ตอนนี้</span>
          </div>
        ) : (
          <div
            style={{ borderTopColor: frontTheme.footerBorder }}
            className="relative z-10 flex items-center justify-center gap-1 pt-1 border-t"
          >
            <span
              style={{ backgroundColor: frontTheme.diamondBg }}
              className="w-1.5 h-1.5 rotate-45 opacity-80 shrink-0"
            />
            <span className={`text-[8.5px] font-semibold truncate ${frontTheme.footerTextClass}`}>
              {card.subtitle}
            </span>
            <span
              style={{ backgroundColor: frontTheme.diamondBg }}
              className="w-1.5 h-1.5 rotate-45 opacity-80 shrink-0"
            />
          </div>
        )}
      </div>
    </button>
  );
};
