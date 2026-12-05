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
import { CardArt } from './CardArt';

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
 * Clean Vintage 1920s Walnut Wood + Art Deco Gold Frame Card Front.
 * Description text is intentionally removed from sm/md cards so the card face
 * stays ultra-clean and iconic (full description shows in the floating tooltip on tap).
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
  const style = getCardVisualStyle(card.tier);

  const sizeClasses =
    size === 'sm'
      ? 'w-[104px] h-[148px] p-[2.5px] rounded-xl'
      : size === 'lg'
        ? 'w-[244px] min-h-[346px] p-[3px] rounded-2xl'
        : 'w-[122px] h-[172px] sm:w-[136px] sm:h-[192px] p-[2.5px] rounded-2xl';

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
      title={disabledReason || card.description}
      className={[
        'group relative shrink-0 text-left bg-gradient-to-br transition-all duration-200 select-none',
        style.outerBorder,
        sizeClasses,
        selected
          ? '-translate-y-4 ring-2 ring-[#F5D76E] shadow-[0_14px_30px_rgba(212,175,55,0.45)]'
          : '',
        playableHighlight && !disabled && !selected
          ? 'hover:-translate-y-3 hover:shadow-[0_12px_26px_rgba(212,175,55,0.35)] shadow-lg ' +
            style.glow
          : 'hover:-translate-y-1.5 shadow-md shadow-black/60',
        disabled ? 'opacity-60 saturate-50' : '',
        className,
      ].join(' ')}
    >
      {/* Walnut Wood Inner Card Body */}
      <div
        className={[
          'w-full h-full bg-walnut-wood border border-[#D4AF37]/75 flex flex-col justify-between overflow-hidden relative',
          innerPadding,
        ].join(' ')}
      >
        {/* 4 Geometric Art Deco Gold Corner Ornaments */}
        <span className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-[#D4AF37]/85 rounded-tl-[2px]" />
        <span className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-[#D4AF37]/85 rounded-tr-[2px]" />
        <span className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-[#D4AF37]/85 rounded-bl-[2px]" />
        <span className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-[#D4AF37]/85 rounded-br-[2px]" />

        {/* TOP: Tier Accent Strip + Vintage Cream Paper Title Box (#F6EFE2) */}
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

          <div className="bg-vintage-cream border border-[#C7A14A] rounded-md px-1.5 py-1 shadow-inner">
            <div
              className={[
                'font-extrabold text-[#1A110B] text-center leading-tight',
                size === 'sm'
                  ? 'text-[10.5px] line-clamp-2'
                  : size === 'lg'
                    ? 'text-[15px]'
                    : 'text-[11.5px] sm:text-[12.5px] line-clamp-2',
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

        {/* BOTTOM: Clean Art Deco Ornamental Footer (Description only shown in lg preview) */}
        {size === 'lg' ? (
          <div className="relative z-10 bg-vintage-cream border border-[#C7A14A] rounded-md px-2 py-1.5 shadow-inner">
            <p className="text-[11.5px] font-medium text-[#1F140C] leading-relaxed text-center">
              {card.description}
            </p>
          </div>
        ) : disabled && disabledReason ? (
          <div className="relative z-10 bg-red-950/90 border border-red-500/60 rounded-md px-1.5 py-0.5 text-[9px] font-bold text-red-200 flex items-center justify-center gap-0.5">
            <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
            <span className="truncate">ห้ามใช้ตอนนี้</span>
          </div>
        ) : (
          <div className="relative z-10 flex items-center justify-center gap-1.5 pt-1 border-t border-[#D4AF37]/30">
            <span className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37]/75 shrink-0" />
            <span className="text-[8.5px] font-semibold tracking-wider uppercase text-[#E8D5A8]/75 truncate">
              {card.subtitle}
            </span>
            <span className="w-1.5 h-1.5 rotate-45 bg-[#D4AF37]/75 shrink-0" />
          </div>
        )}
      </div>
    </button>
  );
};
