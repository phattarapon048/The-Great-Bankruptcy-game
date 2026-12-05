import React, { useMemo } from 'react';
import { Coins, Layers, Shield, Store } from 'lucide-react';
import { Card, ClientGameState } from '../../../shared/types';
import {
  BLOCKED_BY_DRAW_DEBT,
  CARD_DEFINITIONS,
  getCoinValue,
  isCoinCard,
  isSkillCard,
} from '../../../shared/cards';
import { CardView } from './CardView';

interface PlayerHandProps {
  state: ClientGameState;
  isMyTurn: boolean;
  canDrawNow: boolean;
  onInspectCard: (card: Card) => void;
  onDraw: () => void;
  onOpenBlackMarket: () => void;
}

export function getCardPlayability(
  card: Card,
  state: ClientGameState,
  isMyTurn: boolean
): { canPlay: boolean; disabledReason?: string; extraHint?: string } {
  const me = state.players.find((p) => p.id === state.myId);
  if (!me || !me.alive) {
    return { canPlay: false, disabledReason: 'บริษัทของคุณล้มละลายไปแล้ว' };
  }

  if (isCoinCard(card.type)) {
    return {
      canPlay: false,
      disabledReason: 'การ์ดเหรียญทุนใช้สำหรับจ่ายซื้อดีลใน "ตลาดมืด" (กดปุ่ม ตลาดมืด ด้านล่าง)',
    };
  }

  if (card.type === 'BAILOUT') {
    return {
      canPlay: false,
      disabledReason: 'การ์ด "กองทุน" จะถูกเปิดให้ใช้โดยอัตโนมัติทันทีที่คุณจั่วโดน "ล้มละลาย"',
    };
  }

  if (card.type === 'BANKRUPTCY') {
    return { canPlay: false, disabledReason: 'การ์ดล้มละลายไม่สามารถถือเล่นได้' };
  }

  if (card.type === 'STOP' || card.type === 'MIRROR') {
    return {
      canPlay: false,
      disabledReason: `การ์ด "${card.name}" ใช้กดลงแทรกผ่านแถบ Action Window 5 วินาทีเท่านั้น`,
    };
  }

  if (!isMyTurn) {
    return { canPlay: false, disabledReason: 'รอให้ถึงเทิร์นของคุณก่อน' };
  }

  if (state.turnSubPhase !== 'ACTION') {
    return { canPlay: false, disabledReason: 'รอให้ขั้นตอนปัจจุบันเสร็จสิ้นก่อน' };
  }

  if (!isSkillCard(card.type)) {
    return { canPlay: false, disabledReason: 'ไม่สามารถลงการ์ดนี้ได้' };
  }

  // Handle MIMIC preview & restrictions
  let effectiveType = card.type;
  let extraHint: string | undefined;

  if (card.type === 'MIMIC') {
    const prev = state.lastPlayedSkill?.effectiveType ?? null;
    if (!prev || prev === 'STOP' || prev === 'MIRROR') {
      extraHint = prev
        ? `สกิลล่าสุดคือ "${CARD_DEFINITIONS[prev].name}" — หากลงตอนนี้จะเป็นการทิ้งการ์ดฟรี (ไม่มีผล)`
        : 'ยังไม่มีสกิลที่ถูกเล่นก่อนหน้า — หากลงตอนนี้จะเป็นการทิ้งการ์ดฟรี (ไม่มีผล)';
      return { canPlay: true, extraHint };
    }
    effectiveType = prev;
    extraHint = `จะก๊อปปี้ความสามารถของ: "${CARD_DEFINITIONS[prev].name}"`;
  }

  if (card.type === 'DISCARD_ALL') {
    const prevCard = state.lastPlayedSkill?.cardType ?? null;
    extraHint = prevCard
      ? `จะสั่งให้ CEO ทุกคน (รวมตัวเอง) ทิ้ง "${CARD_DEFINITIONS[prevCard].name}" ทั้งหมดในมือ!`
      : 'ยังไม่มีสกิลก่อนหน้า (หากลงตอนนี้จะไม่เกิดผลใดๆ)';
  }

  // Draw Debt (+2) restriction
  if (state.pendingDraws > 0 && BLOCKED_BY_DRAW_DEBT.has(effectiveType)) {
    return {
      canPlay: false,
      disabledReason: `ติดโทษจั่วสะสม +${state.pendingDraws} ห้ามใช้ "${CARD_DEFINITIONS[effectiveType].name}" หนีโทษ! (ต้องจั่วให้ครบ หรือทบด้วย "โดน +2 กูไปดิ")`,
      extraHint,
    };
  }

  return { canPlay: true, extraHint };
}

export const PlayerHand: React.FC<PlayerHandProps> = ({
  state,
  isMyTurn,
  canDrawNow,
  onInspectCard,
  onDraw,
  onOpenBlackMarket,
}) => {
  const me = state.players.find((p) => p.id === state.myId);

  const totalCoins = useMemo(
    () => state.myHand.reduce((acc, c) => acc + getCoinValue(c), 0),
    [state.myHand]
  );

  // Sort hand neatly: Bailout -> Skills (Tier 1 -> 2 -> 3) -> Coins (3 -> 2 -> 1)
  const sortedHand = useMemo(() => {
    const tierOrder: Record<string, number> = {
      DEFENSE: 0,
      TIER_1: 1,
      TIER_2: 2,
      TIER_3: 3,
      COIN: 4,
      CRISIS: 5,
    };
    return [...state.myHand].sort((a, b) => {
      const diff = (tierOrder[a.tier] ?? 9) - (tierOrder[b.tier] ?? 9);
      if (diff !== 0) return diff;
      if (a.coinValue && b.coinValue) return b.coinValue - a.coinValue;
      return a.name.localeCompare(b.name, 'th');
    });
  }, [state.myHand]);

  return (
    <div className="w-full bg-[#0D1322]/95 border-t border-slate-800/90 backdrop-blur-md pb-3 pt-2.5 px-3 shadow-[0_-10px_30px_rgba(0,0,0,0.45)]">
      {/* Quick Action Bar */}
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            มือคุณ ({state.myHand.length})
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300">
            <Coins className="w-3 h-3" />
            {totalCoins} ฿
          </span>
          {me?.hasTycoonShield && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
              <Shield className="w-3 h-3" />
              โล่เจ้าสัว
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!me?.alive}
            onClick={onOpenBlackMarket}
            className="px-3 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600/80 to-amber-600/80 hover:from-fuchsia-500 hover:to-amber-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 border border-amber-400/40 shadow"
          >
            <Store className="w-3.5 h-3.5" />
            ตลาดมืด
          </button>

          <button
            type="button"
            disabled={!canDrawNow}
            onClick={onDraw}
            className={[
              'px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all',
              canDrawNow
                ? state.pendingDraws > 0
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 hover:brightness-110 text-white shadow-lg shadow-red-500/30 animate-pulse-urgent'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed',
            ].join(' ')}
          >
            <Layers className="w-3.5 h-3.5" />
            {state.pendingDraws > 0
              ? `จั่วใช้หนี้ (${state.pendingDraws})`
              : 'จั่วการ์ดจบเทิร์น'}
          </button>
        </div>
      </div>

      {/* Horizontal Card Tray */}
      <div className="max-w-5xl mx-auto">
        {!me?.alive ? (
          <div className="py-6 text-center text-sm text-rose-300 font-semibold bg-rose-950/20 border border-rose-500/20 rounded-2xl">
            💀 บริษัทของคุณล้มละลายแล้ว — นั่งชมการหักหลังของ CEO ที่เหลืออยู่ต่อไป!
          </div>
        ) : sortedHand.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 bg-slate-900/50 border border-slate-800 rounded-2xl">
            ไม่มีการ์ดเหลือในมือ — กดปุ่ม "จั่วการ์ด" ด้านบน
          </div>
        ) : (
          <div className="flex items-end gap-2.5 overflow-x-auto custom-scroll pt-3 pb-1 px-1">
            {sortedHand.map((card) => {
              const playability = getCardPlayability(card, state, isMyTurn);
              const isDebtBlocked =
                state.pendingDraws > 0 &&
                isMyTurn &&
                !playability.canPlay &&
                (card.type === 'SKIP' ||
                  card.type === 'REVERSE' ||
                  card.type === 'BOTTOM_DRAW');
              return (
                <CardView
                  key={card.id}
                  card={card}
                  size="md"
                  disabled={isDebtBlocked}
                  disabledReason={playability.disabledReason}
                  playableHighlight={playability.canPlay}
                  onClick={() => onInspectCard(card)}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
