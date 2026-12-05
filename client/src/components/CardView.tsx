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

export function getCardVisualStyle(tier: CardTier): {
  outerBorder: string;
  badgeBg: string;
  badgeText: string;
  tierLabel: string;
  iconBg: string;
  glow: string;
} {
  switch (tier) {
    case 'CRISIS':
      return {
        outerBorder: 'from-red-500 via-rose-600 to-red-800',
        badgeBg: 'bg-red-500/20 border-red-400/40',
        badgeText: 'text-red-300',
        tierLabel: 'วิกฤต!',
        iconBg: 'bg-red-500/20 text-red-400 border-red-500/30',
        glow: 'shadow-red-500/25',
      };
    case 'DEFENSE':
      return {
        outerBorder: 'from-emerald-400 via-teal-500 to-amber-400',
        badgeBg: 'bg-emerald-500/20 border-emerald-400/40',
        badgeText: 'text-emerald-300',
        tierLabel: 'กองทุน',
        iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
        glow: 'shadow-emerald-500/25',
      };
    case 'COIN':
      return {
        outerBorder: 'from-amber-300 via-yellow-500 to-amber-700',
        badgeBg: 'bg-amber-500/20 border-amber-400/40',
        badgeText: 'text-amber-300',
        tierLabel: 'เหรียญทุน',
        iconBg: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
        glow: 'shadow-amber-500/20',
      };
    case 'TIER_1':
      return {
        outerBorder: 'from-amber-400 via-fuchsia-500 to-purple-600',
        badgeBg: 'bg-fuchsia-500/20 border-amber-400/40',
        badgeText: 'text-amber-200',
        tierLabel: 'Tier 1 • แรร์',
        iconBg: 'bg-fuchsia-500/20 text-amber-300 border-fuchsia-400/30',
        glow: 'shadow-fuchsia-500/25',
      };
    case 'TIER_2':
      return {
        outerBorder: 'from-rose-500 via-orange-500 to-amber-500',
        badgeBg: 'bg-orange-500/20 border-orange-400/40',
        badgeText: 'text-orange-200',
        tierLabel: 'Tier 2 • โหด',
        iconBg: 'bg-orange-500/20 text-orange-300 border-orange-400/30',
        glow: 'shadow-orange-500/20',
      };
    case 'TIER_3':
      return {
        outerBorder: 'from-sky-400 via-blue-500 to-emerald-400',
        badgeBg: 'bg-sky-500/20 border-sky-400/40',
        badgeText: 'text-sky-200',
        tierLabel: 'Tier 3 • สกิล',
        iconBg: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
        glow: 'shadow-sky-500/20',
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
      ? 'w-[104px] h-[142px] p-[1.5px] rounded-xl'
      : size === 'lg'
        ? 'w-[220px] min-h-[296px] p-[2px] rounded-2xl'
        : 'w-[122px] h-[168px] sm:w-[134px] sm:h-[184px] p-[2px] rounded-2xl';

  const innerPadding = size === 'sm' ? 'p-2 rounded-[10px]' : size === 'lg' ? 'p-4 rounded-[14px]' : 'p-2.5 rounded-[14px]';

  return (
    <button
      type="button"
      onClick={onClick}
      title={disabledReason || card.description}
      className={[
        'group relative shrink-0 text-left bg-gradient-to-br transition-all duration-200 select-none',
        style.outerBorder,
        sizeClasses,
        selected ? '-translate-y-3 ring-2 ring-amber-400 shadow-xl shadow-amber-500/30' : '',
        playableHighlight && !disabled && !selected
          ? 'hover:-translate-y-2 shadow-lg ' + style.glow
          : 'hover:-translate-y-1',
        disabled ? 'opacity-55 saturate-50' : '',
        className,
      ].join(' ')}
    >
      <div
        className={[
          'w-full h-full bg-[#101726] flex flex-col justify-between overflow-hidden relative',
          innerPadding,
        ].join(' ')}
      >
        {/* Subtle top gradient sheen */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/[0.06] to-transparent" />

        {/* Header: Tier pill & Coin value */}
        <div className="relative z-10 flex items-center justify-between gap-1">
          <span
            className={[
              'text-[9px] font-semibold px-1.5 py-0.5 rounded-full border truncate',
              style.badgeBg,
              style.badgeText,
            ].join(' ')}
          >
            {style.tierLabel}
          </span>
          {card.coinValue ? (
            <span className="text-xs font-extrabold text-amber-300 bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 rounded-md leading-none">
              ฿{card.coinValue}
            </span>
          ) : null}
        </div>

        {/* Center Icon Emblem */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto py-1">
          <div
            className={[
              'rounded-xl border flex items-center justify-center mb-1.5 transition-transform group-hover:scale-105',
              style.iconBg,
              size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-16 h-16' : 'w-11 h-11',
            ].join(' ')}
          >
            {card.coinValue ? (
              <span
                className={
                  size === 'lg'
                    ? 'text-3xl font-extrabold'
                    : size === 'sm'
                      ? 'text-lg font-extrabold'
                      : 'text-xl font-extrabold'
                }
              >
                {card.coinValue}
              </span>
            ) : (
              <CardTypeIcon
                type={card.type}
                className={size === 'lg' ? 'w-8 h-8' : size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}
              />
            )}
          </div>

          <div
            className={[
              'font-bold text-center text-slate-100 leading-tight',
              size === 'sm'
                ? 'text-[11px] line-clamp-2'
                : size === 'lg'
                  ? 'text-base'
                  : 'text-[12px] sm:text-[13px] line-clamp-2',
            ].join(' ')}
          >
            {card.name}
          </div>

          {size !== 'sm' && (
            <div className="text-[10px] text-slate-400 text-center truncate max-w-full mt-0.5">
              {card.subtitle}
            </div>
          )}
        </div>

        {/* Footer description snippet on lg, or indicator on md */}
        {size === 'lg' ? (
          <p className="relative z-10 text-xs text-slate-300 leading-relaxed bg-slate-900/80 border border-slate-700/60 rounded-xl p-2.5 mt-2">
            {card.description}
          </p>
        ) : (
          <div className="relative z-10 flex items-center justify-between pt-1 border-t border-slate-800/80">
            <span className="text-[9px] text-slate-400 truncate">
              {disabled && disabledReason ? (
                <span className="text-rose-400 flex items-center gap-0.5">
                  <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                  ห้ามใช้ตอนนี้
                </span>
              ) : playableHighlight ? (
                <span className="text-amber-300 font-medium">แตะเพื่อดู / ลง</span>
              ) : (
                <span>แตะเพื่อดู</span>
              )}
            </span>
          </div>
        )}
      </div>
    </button>
  );
};
