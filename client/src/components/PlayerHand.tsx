import React, { useMemo } from 'react';
import { Briefcase, Coins, Layers, Shield } from 'lucide-react';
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
      disabledReason:
        'การ์ดเหรียญทุนใช้สำหรับจ่ายซื้อดีลใน "กระเป๋าตลาดมืด" (กดปุ่ม ตลาดมืด ด้านล่าง)',
    };
  }

  if (card.type === 'BAILOUT') {
    return {
      canPlay: false,
      disabledReason:
        'การ์ด "กองทุน" จะถูกเปิดให้ใช้โดยอัตโนมัติทันทีที่คุณจั่วโดน "ล้มละลาย"',
    };
  }

  if (card.type === 'BANKRUPTCY') {
    return { canPlay: false, disabledReason: 'การ์ดล้มละลายไม่สามารถถือเล่นได้' };
  }

  if (card.type === 'STOP' || card.type === 'MIRROR') {
    return {
      canPlay: false,
      disabledReason: `การ์ด "${card.name}" ใช้กดลงแทรกผ่านแถบ Action Window เท่านั้น`,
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

  if (state.pendingDraws > 0 && BLOCKED_BY_DRAW_DEBT.has(effectiveType)) {
    return {
      canPlay: false,
      disabledReason: `ติดโทษจั่วสะสม +${state.pendingDraws} ห้ามใช้ "${CARD_DEFINITIONS[effectiveType].name}" หนีโทษ! (ต้องจั่วให้ครบ หรือทบด้วย "โดน +2 กูไปดิ")`,
      extraHint,
    };
  }

  return { canPlay: true, extraHint };
}

/**
 * Mahogany & Brass Bottom Rail Player Hand Tray with Gentle Curved Card Fan.
 */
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
    <div className="w-full bg-mahogany-rail border-t-2 border-[#D4AF37] pb-3 pt-2.5 px-3 shadow-[0_-14px_34px_rgba(0,0,0,0.7)] relative z-20">
      {/* Subtle inner brass pinstripe */}
      <div className="pointer-events-none absolute inset-x-0 top-[2px] h-[1px] bg-[#FFF0B3]/35" />

      {/* Quick Action Bar */}
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-wrap">
          <span className="text-xs font-bold text-[#F6EFE2] flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#F5D76E]" />
            มือคุณ ({state.myHand.length})
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#1C0E06] border border-[#D4AF37]/70 text-[#F5D76E] shadow-inner">
            <Coins className="w-3 h-3" />
            {totalCoins} ฿
          </span>
          {me?.hasTycoonShield && (
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow">
              <Shield className="w-3 h-3 fill-current" />
              โล่เจ้าสัว
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!me?.alive}
            onClick={onOpenBlackMarket}
            className="px-3 py-2 rounded-xl bg-gradient-to-b from-[#4B141D] to-[#26080E] hover:brightness-125 disabled:opacity-40 text-[#FFF0B3] font-bold text-xs flex items-center gap-1.5 border border-[#D4AF37]/80 shadow-lg"
          >
            <Briefcase className="w-3.5 h-3.5 text-[#F5D76E]" />
            ตลาดมืด
          </button>

          <button
            type="button"
            disabled={!canDrawNow}
            onClick={onDraw}
            className={[
              'px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all border',
              canDrawNow
                ? state.pendingDraws > 0
                  ? 'bg-gradient-to-r from-red-600 to-orange-600 hover:brightness-110 text-white border-[#F5D76E] shadow-lg shadow-red-900/50 animate-pulse-urgent'
                  : 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] hover:brightness-110 text-[#1A110B] border-[#FFF0B3] shadow-lg shadow-[#D4AF37]/30'
                : 'bg-[#1D0D07]/80 text-stone-500 border-stone-800 cursor-not-allowed',
            ].join(' ')}
          >
            <Layers className="w-3.5 h-3.5" />
            {state.pendingDraws > 0
              ? `จั่วใช้หนี้ (${state.pendingDraws})`
              : 'จั่วการ์ดจบเทิร์น'}
          </button>
        </div>
      </div>

      {/* Curved Fan / Scrollable Hand Tray */}
      <div className="max-w-6xl mx-auto">
        {!me?.alive ? (
          <div className="py-6 text-center text-sm text-red-200 font-bold bg-[#1D0808]/80 border border-red-800/70 rounded-2xl">
            💀 บริษัทของคุณถูกประทับตราล้มละลายแล้ว — นั่งจิบวิสกี้ชมการหักหลังของ CEO ที่เหลือ!
          </div>
        ) : sortedHand.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#E8D5A8]/60 bg-[#1B0D07]/70 border border-[#D4AF37]/25 rounded-2xl">
            ไม่มีการ์ดเหลือในมือ — กดปุ่ม "จั่วการ์ดจบเทิร์น" ด้านบน
          </div>
        ) : (
          <div className="flex items-end sm:justify-center gap-2 sm:gap-1.5 overflow-x-auto custom-scroll pt-5 pb-2 px-2">
            {sortedHand.map((card, idx) => {
              const playability = getCardPlayability(card, state, isMyTurn);
              const isDebtBlocked =
                state.pendingDraws > 0 &&
                isMyTurn &&
                !playability.canPlay &&
                (card.type === 'SKIP' ||
                  card.type === 'REVERSE' ||
                  card.type === 'BOTTOM_DRAW');

              // Subtle fan curvature (gentle tilt & arc) while staying crisp & easy to tap
              const mid = (sortedHand.length - 1) / 2;
              const offset = idx - mid;
              const angle = sortedHand.length <= 1 ? 0 : Math.max(-7, Math.min(7, offset * 1.9));
              const liftY = Math.min(10, Math.abs(offset) * 1.6);

              return (
                <div
                  key={card.id}
                  style={{
                    transform: `translateY(${liftY}px) rotate(${angle}deg)`,
                  }}
                  className="shrink-0 transition-transform duration-200 hover:z-30 hover:!rotate-0 hover:!-translate-y-3"
                >
                  <CardView
                    card={card}
                    size="md"
                    disabled={isDebtBlocked}
                    disabledReason={playability.disabledReason}
                    playableHighlight={playability.canPlay}
                    onClick={() => onInspectCard(card)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
