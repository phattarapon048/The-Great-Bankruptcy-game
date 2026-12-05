import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { ClientGameState } from '../../../shared/types';
import { CARD_DEFINITIONS } from '../../../shared/cards';
import { CardView } from './CardView';
import { CardBack } from './CardBack';
import { getOrderedOpponentsWithSeats } from './OpponentStrip';

interface CenterTableProps {
  state: ClientGameState;
  serverTimeOffset: number;
  isMyTurn: boolean;
  canDrawNow: boolean;
  onDraw: () => void;
  onTapTableBackground: () => void;
}

type FlyOrigin = 'bottom' | 'top' | 'left' | 'right';

/**
 * Center of the VIP Emerald Poker Table:
 * Surrounded by seated opponents, featuring directional flying-card slam animations,
 * 3D stacked Walnut CardBack Draw Deck, natural tilted Discard Pile, and Executive Ledger Log.
 */
export const CenterTable: React.FC<CenterTableProps> = ({
  state,
  serverTimeOffset,
  isMyTurn,
  canDrawNow,
  onDraw,
  onTapTableBackground,
}) => {
  const [logExpanded, setLogExpanded] = useState(false);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number | null>(null);

  // Flying Card Slam Animation state
  const [flyAnim, setFlyAnim] = useState<{ key: number; origin: FlyOrigin } | null>(
    null
  );
  const [deckSnapKey, setDeckSnapKey] = useState<number>(0);

  const prevDiscardTopIdRef = useRef<string | null>(state.discardPileTop?.id ?? null);
  const prevDiscardCountRef = useRef<number>(state.discardPileCount);
  const prevDeckCountRef = useRef<number>(state.drawDeckCount);

  // Detect new card landing on Discard Pile -> trigger directional flying-card animation!
  useEffect(() => {
    const topId = state.discardPileTop?.id ?? null;
    if (
      topId &&
      (topId !== prevDiscardTopIdRef.current ||
        state.discardPileCount > prevDiscardCountRef.current)
    ) {
      // Determine who threw this card onto the felt
      let actorId: string | null = null;
      const stack = state.actionWindow?.stack;
      if (stack && stack.length > 0) {
        actorId = stack[stack.length - 1].actorId;
      } else if (state.lastPlayedSkill) {
        const match = state.players.find(
          (p) => p.name === state.lastPlayedSkill!.playedByName
        );
        actorId = match?.id ?? state.currentTurnPlayerId;
      } else {
        actorId = state.currentTurnPlayerId;
      }

      let origin: FlyOrigin = 'top';
      if (actorId === state.myId) {
        origin = 'bottom';
      } else if (actorId) {
        const seats = getOrderedOpponentsWithSeats(state.players, state.myId);
        const seat = seats.find((s) => s.player.id === actorId);
        if (seat) origin = seat.side;
      }

      setFlyAnim({ key: Date.now(), origin });
    }
    prevDiscardTopIdRef.current = topId;
    prevDiscardCountRef.current = state.discardPileCount;
  }, [
    state.discardPileTop?.id,
    state.discardPileCount,
    state.actionWindow,
    state.lastPlayedSkill,
    state.currentTurnPlayerId,
    state.players,
    state.myId,
  ]);

  // Detect card drawn from Draw Deck -> subtle crisp snap on deck
  useEffect(() => {
    if (state.drawDeckCount < prevDeckCountRef.current) {
      setDeckSnapKey((k) => k + 1);
    }
    prevDeckCountRef.current = state.drawDeckCount;
  }, [state.drawDeckCount]);

  useEffect(() => {
    if (!state.turnExpiresAt || state.turnSubPhase === 'ACTION_WINDOW') {
      setTurnSecondsLeft(null);
      return;
    }
    const tick = () => {
      const approxNow = Date.now() + serverTimeOffset;
      const secs = Math.max(
        0,
        Math.ceil((state.turnExpiresAt! - approxNow) / 1000)
      );
      setTurnSecondsLeft(secs);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [state.turnExpiresAt, state.turnSubPhase, serverTimeOffset]);

  const turnPlayer = state.players.find(
    (p) => p.id === state.currentTurnPlayerId
  );

  const lastSkillName = state.lastPlayedSkill
    ? CARD_DEFINITIONS[state.lastPlayedSkill.cardType].name
    : null;
  const mimickedName =
    state.lastPlayedSkill?.cardType === 'MIMIC' &&
    state.lastPlayedSkill.effectiveType
      ? CARD_DEFINITIONS[state.lastPlayedSkill.effectiveType].name
      : null;

  let statusBannerText = turnPlayer
    ? isMyTurn
      ? '🎯 เทิร์นของคุณ! แตะการ์ด 2 ครั้งเพื่อลง หรือแตะกองจั่ว'
      : `⏳ เทิร์นของ ${turnPlayer.isBot ? '🤖 ' : 'CEO '}${turnPlayer.name}`
    : 'กำลังเตรียมโต๊ะ...';

  if (state.turnSubPhase === 'RESOLVING_FAVOR' && state.pendingFavor) {
    statusBannerText = `🤝 รอ CEO ${state.pendingFavor.targetName} เลือกส่งการ์ดให้ CEO ${state.pendingFavor.requesterName}...`;
  } else if (state.turnSubPhase === 'RESOLVING_DEFUSE' && state.pendingDefuse) {
    statusBannerText = `💣 CEO ${state.pendingDefuse.playerName} จั่วโดนล้มละลาย! กำลังกู้วิกฤต...`;
  } else if (
    state.turnSubPhase === 'RESOLVING_REINSERT' &&
    state.pendingReinsert
  ) {
    statusBannerText = `🤫 CEO ${state.pendingReinsert.playerName} กำลังแอบเสียบการ์ดล้มละลายกลับกองจั่ว...`;
  } else if (state.turnSubPhase === 'RESOLVING_SEE_FUTURE') {
    statusBannerText = `👁️ CEO ${turnPlayer?.name ?? ''} กำลังแอบดูโผ 3 ใบบนสุด...`;
  }

  const recentLogs = [...state.logs].reverse();
  const stackLayers = Math.min(5, Math.max(1, Math.ceil(state.drawDeckCount / 18)));

  const flyClass =
    flyAnim?.origin === 'bottom'
      ? 'animate-card-fly-bottom'
      : flyAnim?.origin === 'left'
        ? 'animate-card-fly-left'
        : flyAnim?.origin === 'right'
          ? 'animate-card-fly-right'
          : flyAnim?.origin === 'top'
            ? 'animate-card-fly-top'
            : '';

  return (
    <div
      onClick={onTapTableBackground}
      className="flex-1 flex flex-col items-center justify-center pt-[86px] sm:pt-[108px] pb-2 px-[72px] sm:px-[140px] gap-2.5 min-h-0 relative"
    >
      {/* Decorative Gold Art Deco Table Oval Line on Felt */}
      <div className="pointer-events-none absolute inset-x-6 sm:inset-x-14 inset-y-4 rounded-[55px] sm:rounded-[110px] border border-[#D4AF37]/25 shadow-[inset_0_0_45px_rgba(0,0,0,0.3)]" />
      <div className="pointer-events-none absolute inset-x-8 sm:inset-x-16 inset-y-6 rounded-[48px] sm:rounded-[102px] border border-[#D4AF37]/12" />

      {/* Turn Banner, Direction Pill, AFK Countdown & Pending +2 Debt */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-1.5 max-w-xl">
        <div
          className={[
            'px-3 py-1 rounded-full border text-[11px] sm:text-xs font-bold text-center shadow-lg backdrop-blur-sm',
            isMyTurn && state.turnSubPhase === 'ACTION'
              ? 'bg-[#2C160A]/95 border-[#F5D76E] text-[#FFF0B3] shadow-[#D4AF37]/20'
              : 'bg-[#08241C]/90 border-[#D4AF37]/40 text-[#F6EFE2]',
          ].join(' ')}
        >
          {statusBannerText}
        </div>

        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full bg-[#231008]/90 border border-[#D4AF37]/50 text-[#F5D76E] shadow">
          {state.direction === 1 ? (
            <>
              ตามเข็ม <ArrowRight className="w-3 h-3" />
            </>
          ) : (
            <>
              <ArrowLeft className="w-3 h-3" /> ทวนเข็ม
            </>
          )}
        </span>

        {turnSecondsLeft !== null && (
          <div
            className={[
              'px-2.5 py-1 rounded-full border text-[11px] font-extrabold font-mono flex items-center gap-1 shadow',
              turnSecondsLeft <= 10
                ? 'bg-red-950/90 border-red-400 text-red-200 animate-pulse'
                : 'bg-[#1D1008]/90 border-[#D4AF37]/50 text-[#F5D76E]',
            ].join(' ')}
          >
            <Clock className="w-3 h-3" />
            {turnSecondsLeft}s
          </div>
        )}

        {state.pendingDraws > 0 && (
          <div className="px-3 py-1 rounded-full bg-gradient-to-r from-red-700 via-red-600 to-orange-600 border border-[#F5D76E]/70 text-white text-[11px] sm:text-xs font-extrabold flex items-center gap-1 shadow-xl shadow-red-900/50 animate-pulse-urgent">
            <Flame className="w-3.5 h-3.5 fill-current" />
            โทษจั่วสะสม: +{state.pendingDraws}!
          </div>
        )}
      </div>

      {/* Center Felt: 3D Stacked Draw Deck & Animated Flying Discard Pile */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex items-center justify-center gap-5 sm:gap-12 py-1"
      >
        {/* 3D Stacked Draw Deck */}
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            disabled={!canDrawNow}
            onClick={onDraw}
            className={[
              'group relative select-none transition-transform duration-200',
              canDrawNow
                ? 'cursor-pointer hover:-translate-y-1.5 active:translate-y-0'
                : 'cursor-default opacity-90',
            ].join(' ')}
          >
            {Array.from({ length: stackLayers }).map((_, idx) => {
              const offset = (stackLayers - idx) * 2.2;
              return (
                <div
                  key={idx}
                  style={{
                    transform: `translate(${offset}px, ${offset}px)`,
                  }}
                  className="pointer-events-none absolute inset-0 rounded-xl sm:rounded-2xl bg-[#1A0D06] border border-[#8E691D]/70 shadow-md"
                />
              );
            })}

            <div
              key={deckSnapKey}
              className={`relative ${deckSnapKey > 0 ? 'animate-deck-draw-snap' : ''}`}
            >
              {/* Responsive Deck Size: compact on small portrait phones so seats fit comfortably */}
              <div className="sm:hidden">
                <CardBack
                  size="sm"
                  className={
                    canDrawNow
                      ? 'ring-2 ring-[#F5D76E]/85 shadow-[0_10px_22px_rgba(0,0,0,0.7),0_0_20px_rgba(212,175,55,0.35)]'
                      : 'shadow-[0_10px_20px_rgba(0,0,0,0.65)]'
                  }
                />
              </div>
              <div className="hidden sm:block">
                <CardBack
                  size="md"
                  className={
                    canDrawNow
                      ? 'ring-2 ring-[#F5D76E]/85 shadow-[0_14px_30px_rgba(0,0,0,0.7),0_0_24px_rgba(212,175,55,0.35)]'
                      : 'shadow-[0_12px_25px_rgba(0,0,0,0.65)]'
                  }
                />
              </div>

              <div className="absolute -bottom-2.5 inset-x-1 flex items-center justify-center">
                <span
                  className={[
                    'px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-extrabold border shadow-lg whitespace-nowrap',
                    canDrawNow
                      ? 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] text-[#1A110B] border-[#FFF0B3]'
                      : 'bg-[#1F1008]/95 text-[#F5D76E] border-[#D4AF37]/60',
                  ].join(' ')}
                >
                  {canDrawNow
                    ? state.pendingDraws > 0
                      ? `จั่วหนี้ (${state.drawDeckCount})`
                      : `จั่ว (${state.drawDeckCount})`
                    : `เหลือ ${state.drawDeckCount}`}
                </span>
              </div>
            </div>
          </button>
          <span className="text-[10px] font-bold text-[#E8D5A8]/85 mt-1">
            {state.mode === 'HARDCORE' ? '🔥 ฮาร์ดคอร์' : '🛡️ ปกติ'}
          </span>
        </div>

        {/* Natural Tilted Discard Pile with Directional Flying-Card Slam Animation */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="relative">
            {state.discardPileTop ? (
              <>
                {state.discardPileCount > 2 && (
                  <div className="pointer-events-none absolute inset-0 -rotate-6 -translate-x-1.5 translate-y-1 rounded-xl sm:rounded-2xl bg-walnut-wood border border-[#D4AF37]/40 opacity-65 shadow-lg" />
                )}
                {state.discardPileCount > 1 && (
                  <div className="pointer-events-none absolute inset-0 rotate-6 translate-x-1.5 translate-y-0.5 rounded-xl sm:rounded-2xl bg-walnut-wood border border-[#D4AF37]/55 opacity-80 shadow-lg" />
                )}

                {/* Golden Impact Shockwave Ring on Card Landing */}
                {flyAnim && (
                  <div
                    key={`ring_${flyAnim.key}`}
                    className="pointer-events-none absolute -inset-2 rounded-2xl border-2 border-[#F5D76E] animate-card-slam-ring"
                  />
                )}

                {/* Newly Played Card Flying in from Player's Seat Direction */}
                <div
                  key={flyAnim ? `card_${flyAnim.key}` : state.discardPileTop.id}
                  className={`relative rotate-2 ${flyClass}`}
                >
                  <div className="sm:hidden">
                    <CardView card={state.discardPileTop} size="sm" />
                  </div>
                  <div className="hidden sm:block">
                    <CardView card={state.discardPileTop} size="md" />
                  </div>
                </div>
              </>
            ) : (
              <div className="w-[106px] h-[152px] sm:w-[140px] sm:h-[200px] rounded-xl sm:rounded-2xl border-2 border-dashed border-[#D4AF37]/35 bg-[#06241B]/55 flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]/60">
                  DISCARD
                </span>
                <span className="text-[11px] font-semibold text-[#E8D5A8]/55 mt-1">
                  กองทิ้งว่าง
                </span>
              </div>
            )}
          </div>

          <div className="text-[10px] sm:text-[11px] text-center max-w-[145px] sm:max-w-[180px]">
            {lastSkillName ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#241108]/90 border border-[#D4AF37]/60 text-[#FFF0B3] font-bold shadow truncate max-w-full">
                <Sparkles className="w-3 h-3 shrink-0 text-[#F5D76E]" />
                <span className="truncate">
                  {lastSkillName}
                  {mimickedName ? ` (${mimickedName})` : ''}
                </span>
              </span>
            ) : (
              <span className="text-[#E8D5A8]/55">ยังไม่มีสกิล</span>
            )}
          </div>
        </div>
      </div>

      {/* Executive Ledger Collapsible Live Action Log */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-md sm:max-w-lg bg-[#1A0D07]/90 border border-[#D4AF37]/40 rounded-2xl overflow-hidden shadow-lg backdrop-blur-sm"
      >
        <button
          type="button"
          onClick={() => setLogExpanded((v) => !v)}
          className="w-full px-3 py-1.5 flex items-center justify-between text-[11px] hover:bg-white/[0.04] transition-colors"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <ScrollText className="w-3.5 h-3.5 text-[#F5D76E] shrink-0" />
            <span className="font-bold text-[#F5D76E] shrink-0">Log:</span>
            <span className="text-[#F6EFE2] truncate">
              {recentLogs[0]?.text ?? 'เริ่มประชุมบอร์ดแล้ว...'}
            </span>
          </div>
          {logExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          )}
        </button>

        {logExpanded && (
          <div className="max-h-28 overflow-y-auto custom-scroll border-t border-[#D4AF37]/25 px-3 py-2 space-y-1 bg-[#120804]/95">
            {recentLogs.map((entry) => {
              const toneClass =
                entry.tone === 'danger'
                  ? 'text-red-300'
                  : entry.tone === 'warning'
                    ? 'text-amber-300'
                    : entry.tone === 'success'
                      ? 'text-emerald-300'
                      : entry.tone === 'market'
                        ? 'text-fuchsia-300'
                        : entry.tone === 'action'
                          ? 'text-sky-200'
                          : 'text-[#E8D5A8]/75';
              return (
                <div key={entry.id} className={`text-[10.5px] leading-snug ${toneClass}`}>
                  {entry.text}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
