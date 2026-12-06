import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Newspaper,
  Pin,
  Radio,
  Volume2,
} from 'lucide-react';
import { MarketEventPublicState } from '../../../shared/types';
import { sound } from '../sound';
import { CardView } from './CardView';

interface MarketEventOverlayProps {
  /** Freshly triggered breaking news banner (auto-dismissed after ~5s) */
  broadcastEvent: MarketEventPublicState | null;
  /** Currently pinned 1-full-round market event (remainingTurns > 0) */
  ongoingEvent: MarketEventPublicState | null;
}

/**
 * TV Financial Breaking News Broadcast Overlay + Pinned 1-Full-Round News Board ("ปะข่าวไว้").
 * Players can tap the pinned news board anytime to expand full details or replay the news anchor voice!
 */
export const MarketEventOverlay: React.FC<MarketEventOverlayProps> = ({
  broadcastEvent,
  ongoingEvent,
}) => {
  const [expanded, setExpanded] = useState(false);

  // Auto-collapse when event changes or disappears
  useEffect(() => {
    setExpanded(false);
  }, [ongoingEvent?.id]);

  const showPinnedBoard =
    Boolean(ongoingEvent) &&
    (ongoingEvent?.remainingTurns ?? 0) > 0 &&
    broadcastEvent?.id !== ongoingEvent?.id;

  const getPinnedCompactSummary = (evt: MarketEventPublicState): string => {
    switch (evt.type) {
      case 'TOM_YUM_CRASH':
        return 'โจมตี +2 ➔ +3!';
      case 'BULL_MARKET':
        return 'ตลาดมืดลด -1฿!';
      case 'SEC_AUDIT':
        return evt.revealedCard && evt.revealedPlayerName
          ? `แฉ ${evt.revealedPlayerName}: ${evt.revealedCard.name}`
          : evt.title;
      case 'STIMULUS_GRANT':
        return 'แจกเหรียญ 2฿ ฟรี';
      case 'BOARDROOM_COUP':
        return 'สลับทิศ + สับกองแล้ว';
      case 'STOCK_DIVIDEND':
        return 'แจกทุกคน 1฿ แล้ว';
      default:
        return evt.title;
    }
  };

  const getPinnedTheme = (evt: MarketEventPublicState) => {
    if (evt.type === 'TOM_YUM_CRASH') {
      return {
        border: 'border-red-400/85',
        bg: 'bg-red-950/92',
        bar: 'from-red-500 to-orange-400',
        badge: 'bg-red-600/80 text-white',
        glow: 'shadow-[0_8px_28px_rgba(239,68,68,0.45)]',
      };
    }
    if (evt.type === 'BULL_MARKET') {
      return {
        border: 'border-emerald-400/85',
        bg: 'bg-emerald-950/92',
        bar: 'from-emerald-400 to-lime-300',
        badge: 'bg-emerald-600/80 text-white',
        glow: 'shadow-[0_8px_28px_rgba(16,185,129,0.4)]',
      };
    }
    return {
      border: 'border-amber-400/75',
      bg: 'bg-[#121626]/92',
      bar: 'from-amber-400 to-yellow-300',
      badge: 'bg-amber-500/25 text-amber-200 border border-amber-400/50',
      glow: 'shadow-[0_8px_24px_rgba(0,0,0,0.65)]',
    };
  };

  const totalTurns = Math.max(
    1,
    ongoingEvent?.totalTurns ?? ongoingEvent?.remainingTurns ?? 1
  );
  const pctLeft = ongoingEvent
    ? Math.min(100, Math.max(0, (ongoingEvent.remainingTurns / totalTurns) * 100))
    : 0;

  return (
    <>
      {/* 1. Pinned 1-Full-Round Breaking News Board ("ปะข่าวไว้") */}
      {showPinnedBoard &&
        ongoingEvent &&
        (() => {
          const st = getPinnedTheme(ongoingEvent);
          return (
            <div className="fixed left-2.5 sm:left-4 top-[54px] sm:top-[58px] z-35 max-w-[235px] sm:max-w-[295px]">
              <div
                className={`rounded-2xl border backdrop-blur-xl overflow-hidden transition-all ${st.border} ${st.bg} ${st.glow}`}
              >
                {/* Compact Clickable Pinned Header */}
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="w-full text-left px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-2 hover:bg-white/[0.06] transition-colors cursor-pointer"
                  title="แตะเพื่อเปิด/พับรายละเอียดข่าวด่วน"
                >
                  <span className="text-lg sm:text-xl leading-none shrink-0">
                    {ongoingEvent.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <Pin className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                      <span className="text-[9.5px] font-black uppercase tracking-wider text-amber-200 truncate">
                        {ongoingEvent.isOngoingEffect
                          ? 'ข่าวมีผลอยู่'
                          : 'ปะข่าวล่าสุด'}
                      </span>
                      <span
                        className={`ml-auto text-[9px] font-mono font-black px-1.5 py-0.2 rounded-full shrink-0 ${st.badge}`}
                      >
                        {ongoingEvent.remainingTurns}/{totalTurns} ตา
                      </span>
                    </div>
                    <div className="text-[11px] sm:text-xs font-extrabold text-white truncate leading-tight mt-0.5">
                      {ongoingEvent.title} • {getPinnedCompactSummary(ongoingEvent)}
                    </div>
                  </div>
                  {expanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                  )}
                </button>

                {/* Thin 1-Full-Round Countdown Progress Bar */}
                <div className="h-1 w-full bg-black/50">
                  <div
                    className={`h-full bg-gradient-to-r ${st.bar} transition-[width] duration-300`}
                    style={{ width: `${pctLeft}%` }}
                  />
                </div>

                {/* Expandable Full News Details + Exposed Card + Voice Replay */}
                {expanded && (
                  <div className="px-3 py-2.5 border-t border-white/15 bg-black/35 space-y-2 animate-slide-up">
                    <div className="text-xs font-extrabold text-amber-200 leading-snug">
                      {ongoingEvent.headline}
                    </div>
                    <div className="text-[11px] text-slate-200/90 leading-snug">
                      {ongoingEvent.detail}
                    </div>

                    {ongoingEvent.revealedCard && (
                      <div className="flex justify-center pt-1">
                        <div className="pointer-events-none scale-90 origin-top">
                          <CardView card={ongoingEvent.revealedCard} size="sm" />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                      <span className="text-[10px] font-bold text-slate-300">
                        เหลืออีก {ongoingEvent.remainingTurns} ตา (ครบ 1 รอบโต๊ะ)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          sound.speakThai(
                            `ข่าวด่วนค่ะ ${ongoingEvent.title} ${ongoingEvent.headline}`,
                            { force: true, rate: 1.0 }
                          )
                        }
                        className="px-2 py-0.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-[10px] font-bold flex items-center gap-1"
                      >
                        <Volume2 className="w-3 h-3" />
                        ฟังข่าว
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

      {/* 2. Dramatic TV Breaking News Broadcast Banner (5s Intro) */}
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
                {broadcastEvent.isOngoingEffect
                  ? `มีผล 1 รอบเต็ม (${broadcastEvent.totalTurns} ตา)`
                  : `ปะข่าว 1 รอบ (${broadcastEvent.totalTurns} ตา)`}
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
