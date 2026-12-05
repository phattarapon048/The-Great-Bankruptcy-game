import React, { useEffect, useState } from 'react';
import {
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

interface CenterTableProps {
  state: ClientGameState;
  serverTimeOffset: number;
  isMyTurn: boolean;
  canDrawNow: boolean;
  onDraw: () => void;
}

/**
 * Center of the VIP Emerald Poker Felt:
 * Subtle gold Art Deco table oval, 3D stacked Walnut CardBack Draw Deck,
 * natural tilted Discard Pile with Last Played Skill plaque, and Executive Ledger Log.
 */
export const CenterTable: React.FC<CenterTableProps> = ({
  state,
  serverTimeOffset,
  isMyTurn,
  canDrawNow,
  onDraw,
}) => {
  const [logExpanded, setLogExpanded] = useState(false);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number | null>(null);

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
      ? '🎯 เทิร์นของคุณ! ลงสกิล เปิดตลาดมืด หรือแตะกองจั่วเพื่อจบเทิร์น'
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
    statusBannerText = `👁️ CEO ${turnPlayer?.name ?? ''} กำลังแอบดูโผ 3 ใบบนสุดของกองจั่ว...`;
  }

  const recentLogs = [...state.logs].reverse();
  const stackLayers = Math.min(5, Math.max(1, Math.ceil(state.drawDeckCount / 18)));

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-3 py-1.5 gap-3 min-h-0 relative">
      {/* Decorative Gold Art Deco Table Oval Line on Felt */}
      <div className="pointer-events-none absolute inset-x-4 sm:inset-x-10 inset-y-2 rounded-[44px] sm:rounded-[90px] border border-[#D4AF37]/25 shadow-[inset_0_0_40px_rgba(0,0,0,0.28)]" />
      <div className="pointer-events-none absolute inset-x-6 sm:inset-x-12 inset-y-3.5 rounded-[40px] sm:rounded-[84px] border border-[#D4AF37]/12" />

      {/* Turn Banner, AFK Countdown & Pending +2 Debt Plaque */}
      <div className="relative z-10 w-full max-w-2xl flex flex-wrap items-center justify-center gap-2">
        <div
          className={[
            'px-4 py-1.5 rounded-full border text-xs sm:text-sm font-bold text-center shadow-lg backdrop-blur-sm',
            isMyTurn && state.turnSubPhase === 'ACTION'
              ? 'bg-[#2C160A]/95 border-[#F5D76E] text-[#FFF0B3] shadow-[#D4AF37]/20'
              : 'bg-[#08241C]/90 border-[#D4AF37]/40 text-[#F6EFE2]',
          ].join(' ')}
        >
          {statusBannerText}
        </div>

        {turnSecondsLeft !== null && (
          <div
            className={[
              'px-3 py-1.5 rounded-full border text-xs font-extrabold font-mono flex items-center gap-1 shadow',
              turnSecondsLeft <= 10
                ? 'bg-red-950/90 border-red-400 text-red-200 animate-pulse'
                : 'bg-[#1D1008]/90 border-[#D4AF37]/50 text-[#F5D76E]',
            ].join(' ')}
          >
            <Clock className="w-3.5 h-3.5" />
            {turnSecondsLeft}s
          </div>
        )}

        {state.pendingDraws > 0 && (
          <div className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-red-700 via-red-600 to-orange-600 border border-[#F5D76E]/70 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-xl shadow-red-900/50 animate-pulse-urgent">
            <Flame className="w-4 h-4 fill-current" />
            โทษจั่วสะสม: +{state.pendingDraws} ใบ!
          </div>
        )}
      </div>

      {/* Center Felt: 3D Stacked Draw Deck & Tilted Discard Pile */}
      <div className="relative z-10 flex items-center justify-center gap-7 sm:gap-14 py-1">
        {/* 3D Stacked Draw Deck */}
        <div className="flex flex-col items-center gap-2">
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
            {/* 3D Physical Stack Thickness Layers */}
            {Array.from({ length: stackLayers }).map((_, idx) => {
              const offset = (stackLayers - idx) * 2.5;
              return (
                <div
                  key={idx}
                  style={{
                    transform: `translate(${offset}px, ${offset}px)`,
                  }}
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[#1A0D06] border border-[#8E691D]/70 shadow-md"
                />
              );
            })}

            {/* Top CardBack ("BUSINESS TIME") */}
            <div className="relative">
              <CardBack
                size="md"
                className={
                  canDrawNow
                    ? 'ring-2 ring-[#F5D76E]/85 shadow-[0_14px_30px_rgba(0,0,0,0.7),0_0_24px_rgba(212,175,55,0.35)]'
                    : 'shadow-[0_12px_25px_rgba(0,0,0,0.65)]'
                }
              />

              {/* Brass Plaque: Remaining Cards + Draw CTA */}
              <div className="absolute -bottom-2.5 inset-x-2 flex items-center justify-center">
                <span
                  className={[
                    'px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border shadow-lg whitespace-nowrap',
                    canDrawNow
                      ? 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] text-[#1A110B] border-[#FFF0B3]'
                      : 'bg-[#1F1008]/95 text-[#F5D76E] border-[#D4AF37]/60',
                  ].join(' ')}
                >
                  {canDrawNow
                    ? state.pendingDraws > 0
                      ? `จั่วใช้หนี้ (${state.drawDeckCount})`
                      : `แตะเพื่อจั่ว (${state.drawDeckCount})`
                    : `เหลือ ${state.drawDeckCount} ใบ`}
                </span>
              </div>
            </div>
          </button>
          <span className="text-[10.5px] font-bold text-[#E8D5A8]/85 mt-1">
            {state.mode === 'HARDCORE' ? '🔥 โหมดฮาร์ดคอร์' : '🛡️ โหมดปกติ'}
          </span>
        </div>

        {/* Natural Tilted Discard Pile */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            {state.discardPileTop ? (
              <>
                {/* Underlying naturally rotated phantom discarded cards */}
                {state.discardPileCount > 2 && (
                  <div className="pointer-events-none absolute inset-0 -rotate-6 -translate-x-1.5 translate-y-1 rounded-2xl bg-walnut-wood border border-[#D4AF37]/40 opacity-65 shadow-lg" />
                )}
                {state.discardPileCount > 1 && (
                  <div className="pointer-events-none absolute inset-0 rotate-6 translate-x-1.5 translate-y-0.5 rounded-2xl bg-walnut-wood border border-[#D4AF37]/55 opacity-80 shadow-lg" />
                )}
                <div className="relative rotate-2 transition-transform duration-300">
                  <CardView card={state.discardPileTop} size="md" />
                </div>
              </>
            ) : (
              <div className="w-[126px] h-[182px] sm:w-[140px] sm:h-[200px] rounded-2xl border-2 border-dashed border-[#D4AF37]/35 bg-[#06241B]/55 flex flex-col items-center justify-center p-3 text-center">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#D4AF37]/60">
                  DISCARD
                </span>
                <span className="text-xs font-semibold text-[#E8D5A8]/55 mt-1">
                  กองทิ้งว่าง
                </span>
              </div>
            )}
          </div>

          {/* Last Played Skill Vintage Brass Plaque */}
          <div className="text-[11px] text-center max-w-[180px]">
            {lastSkillName ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#241108]/90 border border-[#D4AF37]/60 text-[#FFF0B3] font-bold shadow truncate max-w-full">
                <Sparkles className="w-3 h-3 shrink-0 text-[#F5D76E]" />
                <span className="truncate">
                  สกิลล่าสุด: {lastSkillName}
                  {mimickedName ? ` (${mimickedName})` : ''}
                </span>
              </span>
            ) : (
              <span className="text-[#E8D5A8]/55">สกิลล่าสุด: ยังไม่มี</span>
            )}
          </div>
        </div>
      </div>

      {/* Executive Ledger Collapsible Live Action Log */}
      <div className="relative z-10 w-full max-w-2xl bg-[#1A0D07]/90 border border-[#D4AF37]/40 rounded-2xl overflow-hidden shadow-lg backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setLogExpanded((v) => !v)}
          className="w-full px-3.5 py-2 flex items-center justify-between text-xs hover:bg-white/[0.04] transition-colors"
        >
          <div className="flex items-center gap-2 min-w-0">
            <ScrollText className="w-3.5 h-3.5 text-[#F5D76E] shrink-0" />
            <span className="font-bold text-[#F5D76E] shrink-0">Live Log:</span>
            <span className="text-[#F6EFE2] truncate">
              {recentLogs[0]?.text ?? 'เริ่มประชุมบอร์ดแล้ว...'}
            </span>
          </div>
          {logExpanded ? (
            <ChevronDown className="w-4 h-4 text-[#D4AF37] shrink-0" />
          ) : (
            <ChevronUp className="w-4 h-4 text-[#D4AF37] shrink-0" />
          )}
        </button>

        {logExpanded && (
          <div className="max-h-36 overflow-y-auto custom-scroll border-t border-[#D4AF37]/25 px-3.5 py-2 space-y-1.5 bg-[#120804]/95">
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
                <div key={entry.id} className={`text-[11px] leading-snug ${toneClass}`}>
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
