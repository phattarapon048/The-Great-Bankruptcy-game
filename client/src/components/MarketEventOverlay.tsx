import React from 'react';
import { Newspaper, Radio } from 'lucide-react';
import { MarketEventPublicState } from '../../../shared/types';
import { CardView } from './CardView';

interface MarketEventOverlayProps {
  /** Freshly triggered breaking news banner (auto-dismissed after ~4.8s) */
  broadcastEvent: MarketEventPublicState | null;
  /** Ongoing multi-turn market event (remainingTurns > 0) shown as a compact pill */
  ongoingEvent: MarketEventPublicState | null;
}

/**
 * TV Financial Breaking News Broadcast Overlay + Persistent Ongoing Market Pill.
 */
export const MarketEventOverlay: React.FC<MarketEventOverlayProps> = ({
  broadcastEvent,
  ongoingEvent,
}) => {
  const showOngoingPill =
    ongoingEvent &&
    ongoingEvent.remainingTurns > 0 &&
    broadcastEvent?.id !== ongoingEvent.id;

  return (
    <>
      {/* Persistent Compact Ongoing Market Pill (TOM_YUM_CRASH / BULL_MARKET) */}
      {showOngoingPill && ongoingEvent && (
        <div className="pointer-events-none fixed left-3 top-[54px] sm:top-[58px] z-30">
          <div
            className={[
              'px-3 py-1 rounded-full border backdrop-blur-md shadow-lg flex items-center gap-1.5 text-[10.5px] sm:text-xs font-extrabold',
              ongoingEvent.type === 'TOM_YUM_CRASH'
                ? 'bg-red-950/90 border-red-400/80 text-red-100 shadow-red-600/35'
                : 'bg-emerald-950/90 border-emerald-400/80 text-emerald-100 shadow-emerald-600/35',
            ].join(' ')}
          >
            <span>{ongoingEvent.emoji}</span>
            <span>
              {ongoingEvent.type === 'TOM_YUM_CRASH'
                ? 'ต้มยำกุ้ง: โจมตี +3'
                : 'ตลาดกระทิง: ตลาดมืด -1฿'}
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-black/45 text-[9.5px] text-amber-200 font-mono">
              {ongoingEvent.remainingTurns} ตา
            </span>
          </div>
        </div>
      )}

      {/* Dramatic TV Breaking News Broadcast Banner */}
      {broadcastEvent && (
        <div
          key={broadcastEvent.id}
          className="pointer-events-none fixed inset-x-0 top-[56px] sm:top-[62px] z-50 px-3 flex justify-center"
        >
          <div className="w-full max-w-lg rounded-2xl overflow-hidden border-2 border-red-400 bg-[#0D101B]/96 backdrop-blur-xl shadow-[0_18px_55px_rgba(220,38,38,0.55)] animate-slide-up">
            {/* Live TV Breaking News Red Ticker Strip */}
            <div className="px-3.5 py-1.5 bg-gradient-to-r from-red-700 via-rose-600 to-red-700 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-white">
                <Radio className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
                <span>BREAKING NEWS • ข่าวด่วนเศรษฐกิจ</span>
              </div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-black/35 text-amber-200 flex items-center gap-1">
                <Newspaper className="w-3 h-3" />
                {broadcastEvent.remainingTurns > 0
                  ? `${broadcastEvent.remainingTurns} เทิร์น`
                  : 'ออกผลทันที'}
              </span>
            </div>

            {/* News Content */}
            <div className="p-3.5 sm:p-4 flex items-center gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-400/20 via-rose-500/20 to-slate-900 border border-amber-300/60 flex items-center justify-center text-3xl shrink-0 shadow-inner">
                {broadcastEvent.emoji}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-base sm:text-lg font-black text-amber-200 leading-tight">
                  {broadcastEvent.title}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-white mt-0.5 leading-snug">
                  {broadcastEvent.headline}
                </div>
                <div className="text-[11px] text-slate-300/85 mt-0.5 leading-snug">
                  {broadcastEvent.detail}
                </div>
              </div>

              {/* Exposed Card Visual when SEC_AUDIT triggers! */}
              {broadcastEvent.revealedCard && (
                <div className="shrink-0 scale-90 origin-right drop-shadow-[0_10px_20px_rgba(251,191,36,0.45)]">
                  <CardView card={broadcastEvent.revealedCard} size="sm" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
