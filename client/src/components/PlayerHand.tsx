import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Coins,
  Layers,
  Play,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { Card, ClientGameState } from '../../../shared/types';
import {
  BLOCKED_BY_DRAW_DEBT,
  CARD_DEFINITIONS,
  getCoinValue,
  isCoinCard,
  isSkillCard,
} from '../../../shared/cards';
import { getAvatarById } from '../../../shared/avatars';
import { CardView } from './CardView';

export interface DraggingCardInfo {
  card: Card;
  canPlay: boolean;
  disabledReason?: string;
  overTable: boolean;
  x: number;
  y: number;
  tiltDeg: number;
}

interface PlayerHandProps {
  state: ClientGameState;
  isMyTurn: boolean;
  canDrawNow: boolean;
  selectedCardId: string | null;
  onTapCard: (card: Card) => void;
  onConfirmPlaySelected: (card: Card) => void;
  onClearSelection: () => void;
  onDragStateChange: (info: DraggingCardInfo | null) => void;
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
        'เหรียญทุนใช้สำหรับจ่ายซื้อดีลใน "ตลาดมืด" (กดปุ่ม ตลาดมืด)',
    };
  }

  if (card.type === 'BAILOUT') {
    return {
      canPlay: false,
      disabledReason:
        'การ์ด "กองทุน" จะเปิดให้ใช้โดยอัตโนมัติทันทีที่คุณจั่วโดน "ล้มละลาย"',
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
    return { canPlay: false, disabledReason: 'รอให้ถึงตาของคุณก่อน' };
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
        ? `สกิลล่าสุดคือ "${CARD_DEFINITIONS[prev].name}" — ลงตอนนี้จะเป็นการทิ้งการ์ดฟรี`
        : 'ยังไม่มีสกิลก่อนหน้า — ลงตอนนี้จะเป็นการทิ้งการ์ดฟรี';
      return { canPlay: true, extraHint };
    }
    effectiveType = prev;
    extraHint = `จะก๊อปปี้ความสามารถของ: "${CARD_DEFINITIONS[prev].name}"`;
  }

  if (card.type === 'DISCARD_ALL') {
    const prevCard = state.lastPlayedSkill?.cardType ?? null;
    extraHint = prevCard
      ? `จะสั่งให้ CEO ทุกคน (รวมตัวเอง) ทิ้ง "${CARD_DEFINITIONS[prevCard].name}" ทั้งหมดในมือ!`
      : 'ยังไม่มีสกิลก่อนหน้า (ลงตอนนี้จะไม่เกิดผลใดๆ)';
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
 * Mahogany Bottom Rail Player Hand Tray:
 * - Drag card upward onto the green poker table to play! (Mouse + Touch)
 * - Or Tap 1 to pop up & Tap 2 to play!
 */
export const PlayerHand: React.FC<PlayerHandProps> = ({
  state,
  isMyTurn,
  canDrawNow,
  selectedCardId,
  onTapCard,
  onConfirmPlaySelected,
  onClearSelection,
  onDragStateChange,
  onDraw,
  onOpenBlackMarket,
}) => {
  const me = state.players.find((p) => p.id === state.myId);
  const myAvatar = getAvatarById(me?.avatarId);

  const railRef = useRef<HTMLDivElement | null>(null);
  const suppressNextClickRef = useRef(false);
  const prevHandIdsRef = useRef<Set<string>>(new Set(state.myHand.map((c) => c.id)));
  const [newlyDrawnIds, setNewlyDrawnIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const prev = prevHandIdsRef.current;
    const added = state.myHand
      .filter((c) => !prev.has(c.id))
      .map((c) => c.id);
    prevHandIdsRef.current = new Set(state.myHand.map((c) => c.id));
    if (added.length > 0 && prev.size > 0) {
      setNewlyDrawnIds(new Set(added));
      const t = setTimeout(() => setNewlyDrawnIds(new Set()), 900);
      return () => clearTimeout(t);
    }
  }, [state.myHand]);

  const [dragInfo, setDragInfo] = useState<DraggingCardInfo | null>(null);

  const dragSessionRef = useRef<{
    pointerId: number;
    pointerType: string;
    card: Card;
    canPlay: boolean;
    disabledReason?: string;
    startX: number;
    startY: number;
    active: boolean;
    abortedForScroll: boolean;
  } | null>(null);

  // Keep latest callbacks in refs for global pointer listeners
  const callbacksRef = useRef({
    onConfirmPlaySelected,
    onTapCard,
    onDragStateChange,
  });
  callbacksRef.current = {
    onConfirmPlaySelected,
    onTapCard,
    onDragStateChange,
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const sess = dragSessionRef.current;
      if (!sess || sess.pointerId !== e.pointerId || sess.abortedForScroll) {
        return;
      }

      const dx = e.clientX - sess.startX;
      const dy = e.clientY - sess.startY;

      if (!sess.active) {
        if (sess.pointerType === 'touch') {
          // If finger moves predominantly sideways -> let native horizontal scroll win!
          if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy)) {
            sess.abortedForScroll = true;
            return;
          }
          // Pull upward toward the poker table -> start dragging!
          if (dy < -16) {
            sess.active = true;
          } else {
            return;
          }
        } else {
          // Mouse / Pen: drag starts smoothly after 8px
          if (Math.hypot(dx, dy) > 8) {
            sess.active = true;
          } else {
            return;
          }
        }
      }

      if (sess.active) {
        if (e.cancelable) e.preventDefault();
        const railTop = railRef.current?.getBoundingClientRect().top ?? window.innerHeight * 0.72;
        const overTable = e.clientY < railTop - 12;
        const tiltDeg = Math.max(-14, Math.min(14, dx * 0.06));
        const info: DraggingCardInfo = {
          card: sess.card,
          canPlay: sess.canPlay,
          disabledReason: sess.disabledReason,
          overTable,
          x: e.clientX,
          y: e.clientY,
          tiltDeg,
        };
        setDragInfo(info);
        callbacksRef.current.onDragStateChange(info);
      }
    };

    const finishDrag = (e: PointerEvent, cancelled: boolean) => {
      const sess = dragSessionRef.current;
      if (!sess || sess.pointerId !== e.pointerId) return;
      dragSessionRef.current = null;

      if (sess.active) {
        suppressNextClickRef.current = true;
        setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 80);

        const railTop = railRef.current?.getBoundingClientRect().top ?? window.innerHeight * 0.72;
        const overTable = !cancelled && e.clientY < railTop - 12;

        setDragInfo(null);
        callbacksRef.current.onDragStateChange(null);

        if (overTable) {
          if (sess.canPlay) {
            callbacksRef.current.onConfirmPlaySelected(sess.card);
          } else {
            // Select card so user sees the clear explanation tooltip
            callbacksRef.current.onTapCard(sess.card);
          }
        }
      }
    };

    const onUp = (e: PointerEvent) => finishDrag(e, false);
    const onCancel = (e: PointerEvent) => finishDrag(e, true);

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, []);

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

  const selectedCard = useMemo(
    () => state.myHand.find((c) => c.id === selectedCardId) ?? null,
    [state.myHand, selectedCardId]
  );
  const selectedPlayability = selectedCard
    ? getCardPlayability(selectedCard, state, isMyTurn)
    : null;

  const handleCardPointerDown = (
    e: React.PointerEvent,
    card: Card,
    playability: { canPlay: boolean; disabledReason?: string }
  ) => {
    // Only primary mouse button or touch
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragSessionRef.current = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      card,
      canPlay: playability.canPlay,
      disabledReason: playability.disabledReason,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      abortedForScroll: false,
    };
  };

  return (
    <>
      {/* Floating Ghost Card Following Pointer / Finger During Drag */}
      {dragInfo && (
        <div
          style={{
            left: dragInfo.x,
            top: dragInfo.y,
            transform: `translate(-50%, -60%) rotate(${dragInfo.tiltDeg}deg) scale(${
              dragInfo.overTable && dragInfo.canPlay ? 1.08 : 1.0
            })`,
          }}
          className="fixed z-[70] pointer-events-none select-none transition-transform duration-75"
        >
          <div
            className={[
              'rounded-2xl transition-shadow',
              dragInfo.overTable && dragInfo.canPlay
                ? 'shadow-[0_22px_50px_rgba(251,191,36,0.65)] ring-2 ring-[#FFF0B3]'
                : dragInfo.overTable && !dragInfo.canPlay
                  ? 'shadow-[0_18px_36px_rgba(239,68,68,0.55)] ring-2 ring-red-400'
                  : 'shadow-[0_20px_40px_rgba(0,0,0,0.75)]',
            ].join(' ')}
          >
            <CardView card={dragInfo.card} size="md" />
          </div>
        </div>
      )}

      <div
        ref={railRef}
        className={[
          'w-full bg-mahogany-rail border-t-2 pb-2.5 pt-2 px-3 relative z-30 transition-all duration-300',
          isMyTurn
            ? 'border-amber-300 shadow-[0_-10px_38px_rgba(251,191,36,0.42)]'
            : 'border-[#D4AF37]/70 shadow-[0_-14px_34px_rgba(0,0,0,0.75)]',
        ].join(' ')}
      >
        {/* Glowing "⚡ ถึงตาคุณแล้ว!" Pill on Top Edge of Your Hand Rail */}
        {isMyTurn && state.turnSubPhase === 'ACTION' && !selectedCard && !dragInfo && (
          <div className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-40">
            <span className="px-3.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-[#1A110B] text-[11px] font-black border border-white shadow-[0_0_18px_rgba(251,191,36,0.9)] whitespace-nowrap">
              ⚡ ถึงตาคุณแล้ว! ลากการ์ดขึ้นโต๊ะ หรือแตะ 2 ครั้งเพื่อลง
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-[2px] h-[1px] bg-[#FFF0B3]/35" />

        {/* Non-blocking Floating Card Detail Strip when a card is popped up */}
        {selectedCard && selectedPlayability && !dragInfo && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[calc(100%-20px)] max-w-xl z-40 animate-slide-up">
            <div className="bg-[#1A0D07]/95 backdrop-blur-md border-2 border-[#D4AF37] rounded-2xl px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.8)] flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-xs sm:text-sm text-[#FFF0B3]">
                    {selectedCard.name}
                  </span>
                  {selectedPlayability.canPlay && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] inline-flex items-center gap-1 animate-pulse">
                      <Sparkles className="w-2.5 h-2.5" />
                      ลากขึ้นโต๊ะ หรือแตะซ้ำเพื่อลง!
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#F6EFE2]/90 leading-snug mt-0.5">
                  {selectedCard.description}
                </p>
                {selectedPlayability.extraHint && (
                  <p className="text-[10.5px] text-fuchsia-300 font-semibold mt-0.5">
                    💡 {selectedPlayability.extraHint}
                  </p>
                )}
                {!selectedPlayability.canPlay && selectedPlayability.disabledReason && (
                  <p className="text-[10.5px] text-rose-300 font-semibold mt-0.5 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>{selectedPlayability.disabledReason}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {selectedPlayability.canPlay && (
                  <button
                    type="button"
                    onClick={() => onConfirmPlaySelected(selectedCard)}
                    className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] hover:brightness-110 text-[#1A110B] font-extrabold text-xs flex items-center gap-1 shadow-md"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    ลงเลย
                  </button>
                )}
                {isCoinCard(selectedCard.type) && me?.alive && (
                  <button
                    type="button"
                    onClick={() => {
                      onClearSelection();
                      onOpenBlackMarket();
                    }}
                    className="px-2.5 py-2 rounded-xl bg-[#4B141D] hover:bg-[#611B26] border border-[#D4AF37]/70 text-[#FFF0B3] font-bold text-xs flex items-center gap-1"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-[#F5D76E]" />
                    ตลาดมืด
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="p-1.5 rounded-lg bg-[#2C150B] hover:bg-[#3F1F10] text-[#E8D5A8]"
                  title="ยกเลิกการเลือก"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Player Seat Info & Quick Action Bar */}
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span
                className={[
                  `w-7 h-7 rounded-full bg-gradient-to-br ${myAvatar.gradient} flex items-center justify-center text-sm border`,
                  isMyTurn
                    ? 'border-[#FFF0B3] animate-gold-halo'
                    : 'border-[#D4AF37]/70',
                ].join(' ')}
              >
                {myAvatar.emoji}
              </span>
              <span className="text-xs font-bold text-[#F6EFE2] hidden sm:inline truncate max-w-[110px]">
                {me?.name ?? 'คุณ'}
              </span>
            </div>

            <span className="text-xs font-bold text-[#E8D5A8] flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[#F5D76E]" />
              {state.myHand.length} ใบ
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2 py-0.5 rounded-full bg-[#1C0E06] border border-[#D4AF37]/70 text-[#F5D76E] shadow-inner">
              <Coins className="w-3 h-3" />
              {totalCoins} ฿
            </span>

            {me?.hasTycoonShield && (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow">
                <Shield className="w-3 h-3 fill-current" />
                โล่ 10฿
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!me?.alive}
              onClick={onOpenBlackMarket}
              className="px-3 py-1.5 sm:py-2 rounded-xl bg-gradient-to-b from-[#4B141D] to-[#26080E] hover:brightness-125 disabled:opacity-40 text-[#FFF0B3] font-bold text-xs flex items-center gap-1.5 border border-[#D4AF37]/80 shadow-lg"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#F5D76E]" />
              ตลาดมืด
            </button>

            <button
              type="button"
              disabled={!canDrawNow}
              onClick={onDraw}
              className={[
                'px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all border',
                canDrawNow
                  ? state.pendingDraws > 0
                    ? 'bg-gradient-to-r from-red-600 to-orange-600 hover:brightness-110 text-white border-[#F5D76E] shadow-lg shadow-red-900/50 animate-pulse-urgent'
                    : 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] hover:brightness-110 text-[#1A110B] border-[#FFF0B3] shadow-lg shadow-[#D4AF37]/30'
                  : 'bg-[#1D0D07]/80 text-stone-500 border-stone-800 cursor-not-allowed',
              ].join(' ')}
            >
              <Layers className="w-3.5 h-3.5" />
              {state.pendingDraws > 0
                ? `จั่วหนี้ (${state.pendingDraws})`
                : 'จั่วจบเทิร์น'}
            </button>
          </div>
        </div>

        {/* Curved Fan / Scrollable Hand Tray (Drag-to-Play + Double-Tap, zero stray vertical scrollbar) */}
        <div className="max-w-6xl mx-auto">
          {!me?.alive ? (
            <div className="py-5 text-center text-sm text-red-200 font-bold bg-[#1D0808]/80 border border-red-800/70 rounded-2xl">
              💀 บริษัทของคุณถูกประทับตราล้มละลายแล้ว — นั่งจิบวิสกี้ชมการหักหลังของ CEO ที่เหลือ!
            </div>
          ) : sortedHand.length === 0 ? (
            <div className="py-5 text-center text-xs text-[#E8D5A8]/60 bg-[#1B0D07]/70 border border-[#D4AF37]/25 rounded-2xl">
              ไม่มีการ์ดเหลือในมือ — กดปุ่ม "จั่วจบเทิร์น" ด้านบน
            </div>
          ) : (
            <div className="flex items-end sm:justify-center gap-1.5 sm:gap-1 overflow-x-auto overflow-y-hidden custom-scroll pt-9 pb-3 px-2">
              {sortedHand.map((card, idx) => {
                const isBeingDragged = dragInfo?.card.id === card.id;
                const isSelected = !isBeingDragged && selectedCardId === card.id;
                const isJustDrawn = newlyDrawnIds.has(card.id);
                const playability = getCardPlayability(card, state, isMyTurn);
                const isDebtBlocked =
                  state.pendingDraws > 0 &&
                  isMyTurn &&
                  !playability.canPlay &&
                  (card.type === 'SKIP' ||
                    card.type === 'REVERSE' ||
                    card.type === 'BOTTOM_DRAW');

                const mid = (sortedHand.length - 1) / 2;
                const offset = idx - mid;
                const angle =
                  isSelected || sortedHand.length <= 1
                    ? 0
                    : Math.max(-7, Math.min(7, offset * 1.8));
                const liftY = isSelected
                  ? -22
                  : Math.min(8, Math.abs(offset) * 1.4);

                return (
                  <div
                    key={card.id}
                    onPointerDown={(e) => handleCardPointerDown(e, card, playability)}
                    style={{
                      transform: `translateY(${liftY}px) rotate(${angle}deg)`,
                      touchAction: 'pan-x',
                    }}
                    className={[
                      'shrink-0 transition-all duration-200 relative',
                      playability.canPlay ? 'cursor-grab active:cursor-grabbing' : '',
                      isBeingDragged
                        ? 'opacity-25 scale-95'
                        : isSelected
                          ? 'z-30 scale-105'
                          : 'hover:z-20 hover:!rotate-0 hover:!-translate-y-2',
                    ].join(' ')}
                  >
                    {isSelected && playability.canPlay && (
                      <div className="pointer-events-none absolute -top-6 inset-x-0 flex justify-center z-40">
                        <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] text-[9.5px] font-black shadow-lg border border-[#FFF0B3] whitespace-nowrap">
                          ลากวาง / แตะซ้ำ!
                        </span>
                      </div>
                    )}

                    <CardView
                      card={card}
                      size="md"
                      selected={isSelected}
                      disabled={isDebtBlocked}
                      disabledReason={playability.disabledReason}
                      playableHighlight={playability.canPlay}
                      className={isJustDrawn ? 'animate-drawn-card-arrive ring-2 ring-[#FFF0B3]' : ''}
                      onClick={() => {
                        if (suppressNextClickRef.current) return;
                        onTapCard(card);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
