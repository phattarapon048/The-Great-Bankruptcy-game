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
  Zap,
} from 'lucide-react';
import { ClientGameState } from '../../../shared/types';
import { CARD_DEFINITIONS } from '../../../shared/cards';
import { getAvatarById } from '../../../shared/avatars';
import { CardView } from './CardView';
import { CardBack } from './CardBack';
import { getOrderedOpponentsWithSeats } from './OpponentStrip';
import { useTheme } from '../theme';

interface CenterTableProps {
  state: ClientGameState;
  serverTimeOffset: number;
  isMyTurn: boolean;
  canDrawNow: boolean;
  onDraw: () => void;
  onTapTableBackground: () => void;
}

type FlyOrigin = 'bottom' | 'top' | 'left' | 'right';

export const CenterTable: React.FC<CenterTableProps> = ({
  state,
  serverTimeOffset,
  isMyTurn,
  canDrawNow,
  onDraw,
  onTapTableBackground,
}) => {
  const { theme } = useTheme();
  const [logExpanded, setLogExpanded] = useState(false);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number | null>(null);
  const [flyAnim, setFlyAnim] = useState<{ key: number; origin: FlyOrigin } | null>(
    null
  );
  const [drawFlyAnim, setDrawFlyAnim] = useState<{
    key: number;
    dest: FlyOrigin;
  } | null>(null);
  const [deckSnapKey, setDeckSnapKey] = useState<number>(0);

  const prevDiscardTopIdRef = useRef<string | null>(state.discardPileTop?.id ?? null);
  const prevDiscardCountRef = useRef<number>(state.discardPileCount);
  const prevDeckCountRef = useRef<number>(state.drawDeckCount);
  const prevTurnPlayerRef = useRef<string | null>(state.currentTurnPlayerId);

  useEffect(() => {
    const topId = state.discardPileTop?.id ?? null;
    if (
      topId &&
      (topId !== prevDiscardTopIdRef.current ||
        state.discardPileCount > prevDiscardCountRef.current)
    ) {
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

  useEffect(() => {
    if (state.drawDeckCount < prevDeckCountRef.current) {
      setDeckSnapKey((k) => k + 1);
      // Who drew? The player whose turn just happened (prevTurnPlayerRef or pendingDefuse player)
      const drawerId =
        state.pendingDefuse?.playerId ??
        prevTurnPlayerRef.current ??
        state.currentTurnPlayerId;

      let dest: FlyOrigin = 'top';
      if (drawerId === state.myId) {
        dest = 'bottom';
      } else if (drawerId) {
        const seats = getOrderedOpponentsWithSeats(state.players, state.myId);
        const seat = seats.find((s) => s.player.id === drawerId);
        if (seat) dest = seat.side;
      }

      const key = Date.now();
      setDrawFlyAnim({ key, dest });
      setTimeout(() => {
        setDrawFlyAnim((cur) => (cur?.key === key ? null : cur));
      }, 1100);
    }
    prevDeckCountRef.current = state.drawDeckCount;
    prevTurnPlayerRef.current = state.currentTurnPlayerId;
  }, [
    state.drawDeckCount,
    state.currentTurnPlayerId,
    state.pendingDefuse?.playerId,
    state.players,
    state.myId,
  ]);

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
  const turnAvatar = getAvatarById(turnPlayer?.avatarId);

  const lastSkillName = state.lastPlayedSkill
    ? CARD_DEFINITIONS[state.lastPlayedSkill.cardType].name
    : null;
  const mimickedName =
    state.lastPlayedSkill?.cardType === 'MIMIC' &&
    state.lastPlayedSkill.effectiveType
      ? CARD_DEFINITIONS[state.lastPlayedSkill.effectiveType].name
      : null;

  let subPhaseNotice: string | null = null;
  if (state.turnSubPhase === 'RESOLVING_FAVOR' && state.pendingFavor) {
    subPhaseNotice = `🤝 รอ ${state.pendingFavor.targetName} ส่งการ์ดให้ ${state.pendingFavor.requesterName}`;
  } else if (state.turnSubPhase === 'RESOLVING_DEFUSE' && state.pendingDefuse) {
    subPhaseNotice = `💣 ${state.pendingDefuse.playerName} จั่วโดนล้มละลาย! กำลังกู้วิกฤต...`;
  } else if (
    state.turnSubPhase === 'RESOLVING_REINSERT' &&
    state.pendingReinsert
  ) {
    subPhaseNotice = `🤫 ${state.pendingReinsert.playerName} กำลังแอบเสียบการ์ดล้มละลายกลับกอง...`;
  } else if (state.turnSubPhase === 'RESOLVING_SEE_FUTURE') {
    subPhaseNotice = `👁️ ${turnPlayer?.name ?? ''} กำลังแอบดูโผ 3 ใบบนสุด...`;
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

  const isClockwise = state.direction === 1;
  const flowColor = isClockwise ? theme.borderAccent : '#38BDF8';

  return (
    <div
      onClick={onTapTableBackground}
      className="flex-1 flex flex-col items-center justify-center pt-[74px] sm:pt-[116px] pb-1.5 sm:pb-2 px-3 sm:px-[136px] gap-1.5 sm:gap-2.5 min-h-0 relative"
    >
      {/* Decorative Themed Art Deco Table Oval Line on Felt */}
      <div
        style={{ borderColor: theme.ovalAccent }}
        className="pointer-events-none absolute inset-x-3 sm:inset-x-14 inset-y-3 sm:inset-y-4 rounded-[44px] sm:rounded-[110px] border shadow-[inset_0_0_45px_rgba(0,0,0,0.3)]"
      />
      <div
        style={{ borderColor: theme.ovalAccent, opacity: 0.45 }}
        className="pointer-events-none absolute inset-x-5 sm:inset-x-16 inset-y-5 sm:inset-y-6 rounded-[38px] sm:rounded-[102px] border"
      />

      {/* Subtle Pulsing & Flowing Turn-Direction Track Around Oval Table */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 sm:inset-x-14 inset-y-3 sm:inset-y-4 z-[2]"
      >
        <svg
          viewBox="0 0 400 220"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          <rect
            x="4"
            y="4"
            width="392"
            height="212"
            rx="78"
            ry="78"
            stroke={flowColor}
            strokeOpacity="0.42"
            strokeWidth="2.2"
            strokeDasharray="10 14"
            strokeLinecap="round"
            className={
              isClockwise ? 'animate-turn-flow-cw' : 'animate-turn-flow-ccw'
            }
          />
        </svg>

        {/* 4 Subtle Pulsing Directional Chevrons (Top, Right, Bottom, Left) */}
        {/* Top Edge: Right for CW, Left for CCW */}
        <div
          style={{ color: flowColor }}
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 animate-turn-arrow-pulse flex items-center gap-0.5 text-[11px] sm:text-xs font-black tracking-tighter drop-shadow-[0_0_6px_rgba(0,0,0,0.9)]"
        >
          {isClockwise ? '› › ›' : '‹ ‹ ‹'}
        </div>

        {/* Bottom Edge: Left for CW, Right for CCW */}
        <div
          style={{ color: flowColor, animationDelay: '1.1s' }}
          className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 animate-turn-arrow-pulse flex items-center gap-0.5 text-[11px] sm:text-xs font-black tracking-tighter drop-shadow-[0_0_6px_rgba(0,0,0,0.9)]"
        >
          {isClockwise ? '‹ ‹ ‹' : '› › ›'}
        </div>

        {/* Left Edge: Up for CW, Down for CCW */}
        <div
          style={{ color: flowColor, animationDelay: '0.55s' }}
          className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-turn-arrow-pulse flex flex-col items-center leading-[0.65] text-[11px] sm:text-xs font-black drop-shadow-[0_0_6px_rgba(0,0,0,0.9)]"
        >
          <span className={isClockwise ? '-rotate-90' : 'rotate-90'}>››</span>
        </div>

        {/* Right Edge: Down for CW, Up for CCW */}
        <div
          style={{ color: flowColor, animationDelay: '1.65s' }}
          className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 animate-turn-arrow-pulse flex flex-col items-center leading-[0.65] text-[11px] sm:text-xs font-black drop-shadow-[0_0_6px_rgba(0,0,0,0.9)]"
        >
          <span className={isClockwise ? 'rotate-90' : '-rotate-90'}>››</span>
        </div>
      </div>

      {/* UNMISTAKABLE Active Turn Indicator Plaque (Avatar + Large Name + Timer + Direction) */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-1.5 max-w-xl">
        {turnPlayer && (
          <div
            className={[
              'flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full border-2 shadow-xl transition-all',
              isMyTurn
                ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-white text-[#1A110B] shadow-amber-500/40'
                : 'bg-[#1D0E08]/95 border-[#F5D76E] text-[#FFF0B3] shadow-black/50',
            ].join(' ')}
          >
            <span
              className={`w-7 h-7 rounded-full bg-gradient-to-br ${turnAvatar.gradient} flex items-center justify-center text-sm border border-white/80 shrink-0 shadow`}
            >
              {turnAvatar.emoji}
            </span>
            <div className="leading-tight">
              <div className="text-[11px] sm:text-xs font-black flex items-center gap-1">
                {isMyTurn ? (
                  <>
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    ตาของคุณแล้ว!
                  </>
                ) : (
                  <>ตาของ {turnPlayer.name}</>
                )}
              </div>
              {subPhaseNotice && (
                <div
                  className={`text-[9.5px] font-bold ${
                    isMyTurn ? 'text-[#3B180E]' : 'text-amber-300'
                  }`}
                >
                  {subPhaseNotice}
                </div>
              )}
            </div>
          </div>
        )}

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
        className="relative z-10 flex items-center justify-center gap-4 sm:gap-12 py-0.5 sm:py-1"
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
              <div className="sm:hidden">
                <CardBack
                  size="sm"
                  className={
                    canDrawNow
                      ? 'ring-2 ring-[#F5D76E]/90 shadow-[0_10px_22px_rgba(0,0,0,0.7),0_0_24px_rgba(251,191,36,0.5)]'
                      : 'shadow-[0_10px_20px_rgba(0,0,0,0.65)]'
                  }
                />
              </div>
                <div className="hidden sm:block">
                <CardBack
                  size="md"
                  className={
                    canDrawNow
                      ? 'ring-2 ring-[#F5D76E]/90 shadow-[0_14px_30px_rgba(0,0,0,0.7),0_0_28px_rgba(251,191,36,0.5)]'
                      : 'shadow-[0_12px_25px_rgba(0,0,0,0.65)]'
                  }
                />
              </div>

              {/* Flying Drawn Card Effect soaring from Deck to Drawer's Seat */}
              {drawFlyAnim && (
                <div
                  key={`drawfly_${drawFlyAnim.key}`}
                  className={[
                    'pointer-events-none absolute inset-0 z-40',
                    drawFlyAnim.dest === 'bottom'
                      ? 'animate-draw-fly-bottom'
                      : drawFlyAnim.dest === 'left'
                        ? 'animate-draw-fly-left'
                        : drawFlyAnim.dest === 'right'
                          ? 'animate-draw-fly-right'
                          : 'animate-draw-fly-top',
                  ].join(' ')}
                >
                  <div className="sm:hidden">
                    <CardBack
                      size="sm"
                      className="ring-2 ring-[#FFF0B3] shadow-[0_0_24px_rgba(251,191,36,0.7)]"
                    />
                  </div>
                  <div className="hidden sm:block">
                    <CardBack
                      size="md"
                      className="ring-2 ring-[#FFF0B3] shadow-[0_0_28px_rgba(251,191,36,0.7)]"
                    />
                  </div>
                </div>
              )}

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

        {/* Natural Tilted Discard Pile */}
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

                {flyAnim && (
                  <div
                    key={`ring_${flyAnim.key}`}
                    className="pointer-events-none absolute -inset-2 rounded-2xl border-2 border-[#F5D76E] animate-card-slam-ring"
                  />
                )}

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

      {/* Collapsible Live Action Log */}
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
