import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Coins,
  Info,
  Layers,
  Play,
  Shield,
  Sparkles,
  Wallet,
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
import {
  findExactCoinSubset,
  formatCoinSelectionSummary,
} from '../../../shared/coins';
import { useTheme } from '../theme';
import { CARD_FRONT_THEMES, CardView } from './CardView';
import { WinStreakAura, WinStreakBadge } from './WinStreakFlame';

export interface DraggingCardInfo {
  card: Card;
  canPlay: boolean;
  disabledReason?: string;
  overTable: boolean;
  x: number;
  y: number;
  tiltDeg: number;
}

const WALLET_SELECTION_ID = '__COIN_WALLET__';

interface PlayerHandProps {
  state: ClientGameState;
  isMyTurn: boolean;
  canDrawNow: boolean;
  selectedCardId: string | null;
  onTapCard: (card: Card) => void;
  onConfirmPlaySelected: (card: Card) => void;
  onInterruptStop: (cardId: string) => void;
  onInterruptMirror: (card: Card) => void;
  onInterruptBribeStop: (coinCardIds: string[]) => void;
  onDefuseBailout: () => void;
  onClearSelection: () => void;
  onDragStateChange: (info: DraggingCardInfo | null) => void;
  onDraw: () => void;
  onOpenBlackMarket: () => void;
  onUseCeoSkill: () => void;
  onInspectMe: () => void;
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
    if (
      state.turnSubPhase === 'RESOLVING_DEFUSE' &&
      state.pendingDefuse?.playerId === state.myId
    ) {
      if (state.pendingDefuse.hasTycoonShield) {
        return {
          canPlay: false,
          disabledReason:
            'คุณมี "โล่เจ้าสัว 10฿" — บังคับใช้โล่ 10฿ ป้องกันก่อน!',
        };
      }
      return {
        canPlay: true,
        extraHint: '🛡️ แตะหรือลากขึ้นโต๊ะเพื่อใช้การ์ดกองทุนกู้ชีพทันที!',
      };
    }
    return {
      canPlay: false,
      disabledReason:
        'การ์ด "กองทุน" จะเด้งกระพริบให้กดใช้ทันทีเมื่อคุณจั่วโดน "ล้มละลาย"',
    };
  }

  if (card.type === 'BANKRUPTCY') {
    return { canPlay: false, disabledReason: 'การ์ดล้มละลายไม่สามารถถือเล่นได้' };
  }

  if (card.type === 'STOP') {
    if (state.turnSubPhase === 'ACTION_WINDOW' && state.actionWindow) {
      const topItem =
        state.actionWindow.stack[state.actionWindow.stack.length - 1];
      if (topItem && topItem.actorId !== state.myId) {
        return {
          canPlay: true,
          extraHint: '⚡ แตะหรือลากขึ้นโต๊ะเพื่อขัดขวางสกิลนี้ทันที!',
        };
      }
      return {
        canPlay: false,
        disabledReason: 'ไม่สามารถขัดขวางการ์ดที่ตัวเองเพิ่งลงได้',
      };
    }
    return {
      canPlay: false,
      disabledReason: `การ์ด "${card.name}" จะเด้งกระพริบให้กดใช้ทันทีที่มีคนเล่นสกิล`,
    };
  }

  if (card.type === 'MIRROR') {
    if (state.turnSubPhase === 'ACTION_WINDOW' && state.actionWindow) {
      const aw = state.actionWindow;
      if (
        !aw.isCurrentlyCanceled &&
        aw.isMirrorable &&
        aw.currentEffectiveTargetId === state.myId
      ) {
        return {
          canPlay: true,
          extraHint: '🪞 แตะหรือลากขึ้นโต๊ะเพื่อสะท้อนสกิลนี้ใส่คนอื่น!',
        };
      }
      return {
        canPlay: false,
        disabledReason: 'การ์ดสะท้อนกลับใช้ได้เฉพาะเมื่อคุณตกเป็นเป้าหมายของสกิลโจมตี',
      };
    }
    return {
      canPlay: false,
      disabledReason: `การ์ด "${card.name}" จะเด้งกระพริบให้กดใช้ทันทีเมื่อคุณโดนเล็งเป้า`,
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
      disabledReason: `ติดโทษจั่วสะสม +${state.pendingDraws} ห้ามใช้ "${CARD_DEFINITIONS[effectiveType].name}" หนีโทษ! (ต้องจั่วให้ครบ หรือทบด้วย "โจมตี +2")`,
      extraHint,
    };
  }

  return { canPlay: true, extraHint };
}

/**
 * Mahogany Bottom Rail Player Hand Tray:
 * - Type C Coin Grouping: all Coin cards collapse into ONE sleek 3D Stacked Gold "กระเป๋าทุน" (Wallet Card)!
 * - Drag skill cards upward onto the green poker table to play (Mouse + Touch), or Tap 2x.
 */
export const PlayerHand: React.FC<PlayerHandProps> = ({
  state,
  isMyTurn,
  canDrawNow,
  selectedCardId,
  onTapCard,
  onConfirmPlaySelected,
  onInterruptStop,
  onInterruptMirror,
  onInterruptBribeStop,
  onDefuseBailout,
  onClearSelection,
  onDragStateChange,
  onDraw,
  onOpenBlackMarket,
  onUseCeoSkill,
  onInspectMe,
}) => {
  const { themeId } = useTheme();
  const walletFront = CARD_FRONT_THEMES[themeId] ?? CARD_FRONT_THEMES.wallstreet_vip;
  const me = state.players.find((p) => p.id === state.myId);
  const myAvatar = getAvatarById(me?.avatarId);

  const isActionWindow =
    state.turnSubPhase === 'ACTION_WINDOW' && Boolean(state.actionWindow);
  const isMyDefuse =
    state.turnSubPhase === 'RESOLVING_DEFUSE' &&
    state.pendingDefuse?.playerId === state.myId;
  const canBailoutDefuseNow =
    isMyDefuse &&
    Boolean(state.pendingDefuse?.hasBailoutCard) &&
    !state.pendingDefuse?.hasTycoonShield;
  const awTopItem = state.actionWindow?.stack[state.actionWindow.stack.length - 1];
  const isAwTopActor = awTopItem?.actorId === state.myId;
  const canInterruptStop =
    isActionWindow && Boolean(me?.alive) && !isAwTopActor;
  const canInterruptMirror =
    isActionWindow &&
    Boolean(me?.alive) &&
    Boolean(state.actionWindow) &&
    !state.actionWindow!.isCurrentlyCanceled &&
    state.actionWindow!.isMirrorable &&
    state.actionWindow!.currentEffectiveTargetId === state.myId;
  const ceoSkillsActive = (state.settings.ceoSkillMode ?? 'OFF') !== 'OFF';
  const foxDiscount = ceoSkillsActive && me?.avatarId === 'fox' ? 1 : 0;
  const bribeCost = Math.max(
    1,
    5 - (state.blackMarketDiscount ?? 0) - foxDiscount
  );
  const hasActiveCeoSkill = ceoSkillsActive && myAvatar.skillType !== 'PASSIVE';
  const canUseCeoSkillNow =
    hasActiveCeoSkill &&
    Boolean(me?.alive) &&
    isMyTurn &&
    state.turnSubPhase === 'ACTION' &&
    (me?.ceoSkillUsesLeft ?? 0) > 0;
  const exact5Coins = useMemo(
    () => findExactCoinSubset(state.myHand, bribeCost),
    [state.myHand, bribeCost]
  );
  const coin5Summary = useMemo(
    () =>
      exact5Coins ? formatCoinSelectionSummary(state.myHand, exact5Coins) : '',
    [state.myHand, exact5Coins]
  );
  const canInterruptBribeStop =
    isActionWindow &&
    Boolean(me?.alive) &&
    !isAwTopActor &&
    Boolean(exact5Coins);

  const railRef = useRef<HTMLDivElement | null>(null);
  const suppressNextClickRef = useRef(false);
  const prevHandIdsRef = useRef<Set<string>>(
    new Set(state.myHand.map((c) => c.id))
  );
  const [newlyDrawnIds, setNewlyDrawnIds] = useState<Set<string>>(new Set());
  const [walletSelected, setWalletSelected] = useState(false);

  useEffect(() => {
    const prev = prevHandIdsRef.current;
    const added = state.myHand
      .filter((c) => !prev.has(c.id))
      .map((c) => c.id);
    prevHandIdsRef.current = new Set(state.myHand.map((c) => c.id));
    if (added.length > 0 && prev.size > 0) {
      setNewlyDrawnIds(new Set(added));
      const t = setTimeout(() => setNewlyDrawnIds(new Set()), 1200);
      return () => clearTimeout(t);
    }
  }, [state.myHand]);

  // Deselect wallet if user selects any regular card
  useEffect(() => {
    if (selectedCardId) {
      setWalletSelected(false);
    }
  }, [selectedCardId]);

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
          if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy)) {
            sess.abortedForScroll = true;
            return;
          }
          if (dy < -16) {
            sess.active = true;
          } else {
            return;
          }
        } else {
          if (Math.hypot(dx, dy) > 8) {
            sess.active = true;
          } else {
            return;
          }
        }
      }

      if (sess.active) {
        if (e.cancelable) e.preventDefault();
        const railTop =
          railRef.current?.getBoundingClientRect().top ??
          window.innerHeight * 0.72;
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

        const railTop =
          railRef.current?.getBoundingClientRect().top ??
          window.innerHeight * 0.72;
        const overTable = !cancelled && e.clientY < railTop - 12;

        setDragInfo(null);
        callbacksRef.current.onDragStateChange(null);

        if (overTable) {
          if (sess.canPlay) {
            callbacksRef.current.onConfirmPlaySelected(sess.card);
          } else {
            callbacksRef.current.onTapCard(sess.card);
          }
        }
      }
    };

    const onUp = (e: PointerEvent) => finishDrag(e, false);
    const onCancel = (e: PointerEvent) => finishDrag(e, true);

    window.addEventListener('pointermove', handlePointerMove, {
      passive: false,
    });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, []);

  // Split hand into Action/Defense cards vs Grouped Coins (Type C Wallet Card!)
  const { skillAndDefenseCards, coinCards, totalCoins, coinBreakdown } =
    useMemo(() => {
      const coins: Card[] = [];
      const others: Card[] = [];
      for (const c of state.myHand) {
        if (isCoinCard(c.type)) coins.push(c);
        else others.push(c);
      }

      coins.sort((a, b) => getCoinValue(b) - getCoinValue(a));

      const tierOrder: Record<string, number> = {
        DEFENSE: 0,
        TIER_1: 1,
        TIER_2: 2,
        TIER_3: 3,
        CRISIS: 5,
      };
      others.sort((a, b) => {
        const diff = (tierOrder[a.tier] ?? 9) - (tierOrder[b.tier] ?? 9);
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name, 'th');
      });

      const total = coins.reduce((acc, c) => acc + getCoinValue(c), 0);
      const counts = {
        c3: coins.filter((c) => c.coinValue === 3).length,
        c2: coins.filter((c) => c.coinValue === 2).length,
        c1: coins.filter((c) => c.coinValue === 1).length,
      };

      return {
        skillAndDefenseCards: others,
        coinCards: coins,
        totalCoins: total,
        coinBreakdown: counts,
      };
    }, [state.myHand]);

  // Close wallet selection if no coins remain
  useEffect(() => {
    if (coinCards.length === 0 && walletSelected) {
      setWalletSelected(false);
    }
  }, [coinCards.length, walletSelected]);

  const walletJustReceivedCoin = useMemo(
    () => coinCards.some((c) => newlyDrawnIds.has(c.id)),
    [coinCards, newlyDrawnIds]
  );

  const selectedCard = useMemo(
    () => skillAndDefenseCards.find((c) => c.id === selectedCardId) ?? null,
    [skillAndDefenseCards, selectedCardId]
  );
  const selectedPlayability = selectedCard
    ? getCardPlayability(selectedCard, state, isMyTurn)
    : null;

  const handleCardPointerDown = (
    e: React.PointerEvent,
    card: Card,
    playability: { canPlay: boolean; disabledReason?: string }
  ) => {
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

  const handleTapWallet = () => {
    if (canInterruptBribeStop && exact5Coins) {
      setWalletSelected(false);
      onInterruptBribeStop(exact5Coins);
      return;
    }
    if (walletSelected) {
      setWalletSelected(false);
      onOpenBlackMarket();
      return;
    }
    onClearSelection();
    setWalletSelected(true);
  };

  // Total visual fan slots = skill/defense cards + (1 wallet slot if player holds coins)
  const totalFanSlots =
    skillAndDefenseCards.length + (coinCards.length > 0 ? 1 : 0);
  const walletStackLayers = Math.min(3, Math.max(0, coinCards.length - 1));
  const overlapClass =
    totalFanSlots >= 10
      ? '-ml-8 sm:-ml-11'
      : totalFanSlots >= 7
        ? '-ml-6 sm:-ml-8'
        : totalFanSlots >= 5
          ? '-ml-4 sm:-ml-5'
          : '';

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
          'w-full bg-mahogany-rail border-t-2 pb-safe sm:pb-2.5 pt-1.5 sm:pt-2 px-2 sm:px-3 relative z-30 transition-all duration-300',
          isMyTurn
            ? 'border-amber-300 shadow-[0_-10px_38px_rgba(251,191,36,0.42)]'
            : 'border-[#D4AF37]/70 shadow-[0_-14px_34px_rgba(0,0,0,0.75)]',
        ].join(' ')}
      >
        {/* Glowing "⚡ ถึงตาคุณแล้ว!" Pill */}
        {isMyTurn &&
          state.turnSubPhase === 'ACTION' &&
          !selectedCard &&
          !walletSelected &&
          !dragInfo && (
            <div className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-40 max-w-[94vw]">
              <span className="inline-block px-3 sm:px-3.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-[#1A110B] text-[10px] sm:text-[11px] font-black border border-white shadow-[0_0_18px_rgba(251,191,36,0.9)] whitespace-nowrap">
                <span className="sm:hidden">⚡ ตาคุณแล้ว! ลากขึ้นหรือแตะ 2 ที</span>
                <span className="hidden sm:inline">
                  ⚡ ถึงตาคุณแล้ว! ลากการ์ดขึ้นโต๊ะ หรือแตะ 2 ครั้งเพื่อลง
                </span>
              </span>
            </div>
          )}

        <div className="pointer-events-none absolute inset-x-0 top-[2px] h-[1px] bg-[#FFF0B3]/35" />

        {/* Non-blocking Floating Detail Strip: Regular Skill/Defense Card */}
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
                {!selectedPlayability.canPlay &&
                  selectedPlayability.disabledReason && (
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
                    className="px-4 py-2.5 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] hover:brightness-110 active:scale-95 text-[#1A110B] font-extrabold text-xs flex items-center gap-1 shadow-md"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    ลงเลย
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

        {/* Non-blocking Floating Detail Strip: Type C Coin Wallet Card */}
        {walletSelected && coinCards.length > 0 && !dragInfo && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[calc(100%-20px)] max-w-xl z-40 animate-slide-up">
            <div className="bg-[#1A0D07]/95 backdrop-blur-md border-2 border-[#F5D76E] rounded-2xl px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.85)] flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-xs sm:text-sm text-[#FFF0B3] flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-[#F5D76E]" />
                    กระเป๋าทุนรวม {totalCoins} ฿ ({coinCards.length} ใบ)
                  </span>
                  <span className="text-[10px] font-bold text-[#E8D5A8]/80">
                    แตะซ้ำเพื่อเปิดตลาดมืด
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                  {coinCards.map((c) => (
                    <span
                      key={c.id}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-[#1A110B] border border-[#FFF0B3] shadow"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, #FFF0B3 0%, #D4AF37 60%, #8C5D0E 100%)',
                      }}
                    >
                      {c.coinValue}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setWalletSelected(false);
                    onOpenBlackMarket();
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] hover:brightness-110 text-[#1A110B] font-extrabold text-xs flex items-center gap-1 shadow-md"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  เปิดตลาดมืด
                </button>
                <button
                  type="button"
                  onClick={() => setWalletSelected(false)}
                  className="p-1.5 rounded-lg bg-[#2C150B] hover:bg-[#3F1F10] text-[#E8D5A8]"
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
            <button
              type="button"
              onClick={onInspectMe}
              title={`แตะเพื่อดูสกิลของ ${myAvatar.title}: ${myAvatar.skillName}`}
              className="group flex items-center gap-1.5 pr-2 py-0.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <div className="relative">
                {me && me.winStreak > 0 && (
                  <WinStreakAura winStreak={me.winStreak} size="sm" />
                )}
                <span
                  className={[
                    `relative z-10 w-7 h-7 rounded-full bg-gradient-to-br ${myAvatar.gradient} flex items-center justify-center text-sm border transition-transform group-hover:scale-105`,
                    isMyTurn
                      ? 'border-[#FFF0B3] animate-gold-halo'
                      : 'border-[#D4AF37]/70',
                  ].join(' ')}
                >
                  {myAvatar.emoji}
                </span>
              </div>
              <span className="text-xs font-bold text-[#F6EFE2] hidden sm:inline truncate max-w-[110px]">
                {me?.name ?? 'คุณ'}
              </span>
              {me && me.winStreak > 0 && (
                <WinStreakBadge winStreak={me.winStreak} />
              )}
              <Info className="w-3.5 h-3.5 text-amber-300/80 group-hover:text-amber-200 shrink-0" />
            </button>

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

            {ceoSkillsActive && me?.alive && myAvatar.skillType === 'PASSIVE' && (
              <button
                type="button"
                onClick={onInspectMe}
                title={`แตะเพื่อดูรายละเอียดสกิล ${myAvatar.skillName}`}
                className="inline-flex items-center gap-1 text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-950/85 hover:bg-emerald-900/90 border border-emerald-400/60 text-emerald-200 shadow cursor-pointer transition-colors"
              >
                <span>{myAvatar.emoji}</span>
                <span className="hidden sm:inline">{myAvatar.skillName}</span>
                <span className="sm:hidden">สกิล</span>
                {me.avatarId === 'cat' && (
                  <span className="text-[9.5px] opacity-90">
                    ({me.ceoSkillUsesLeft > 0 ? 'พร้อม' : 'ใช้แล้ว'})
                  </span>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {hasActiveCeoSkill && me?.alive && (
              <button
                type="button"
                disabled={!canUseCeoSkillNow}
                onClick={onUseCeoSkill}
                title={`${myAvatar.skillName}: ${myAvatar.skillSummary}`}
                className={[
                  'px-2.5 sm:px-3 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 border transition-all active:scale-95 shadow-lg',
                  canUseCeoSkillNow
                    ? `bg-gradient-to-r ${myAvatar.gradient} text-white border-white/80 hover:brightness-110 shadow-[0_0_20px_rgba(251,191,36,0.45)]`
                    : 'bg-[#1D0D07]/85 text-stone-500 border-stone-800 cursor-not-allowed',
                ].join(' ')}
              >
                <span>{myAvatar.emoji}</span>
                <span className="hidden md:inline">{myAvatar.skillName}</span>
                <span className="md:hidden">สกิล</span>
                <span className="px-1.5 py-0.2 rounded-md bg-black/35 text-[10px] font-black">
                  {me.ceoSkillUsesLeft}
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={!me?.alive}
              onClick={onOpenBlackMarket}
              className="px-3 py-2 sm:py-2 rounded-xl bg-gradient-to-b from-[#4B141D] to-[#26080E] hover:brightness-125 active:scale-95 disabled:opacity-40 text-[#FFF0B3] font-bold text-xs flex items-center gap-1.5 border border-[#D4AF37]/80 shadow-lg"
            >
              <Briefcase className="w-3.5 h-3.5 text-[#F5D76E]" />
              ตลาดมืด
            </button>

            <button
              type="button"
              disabled={!canDrawNow}
              onClick={onDraw}
              className={[
                'px-3.5 py-2 sm:px-3.5 sm:py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all active:scale-95 border',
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

        {/* Curved Fan Hand Tray: Skill/Defense Cards + Type C Single Coin Wallet Card */}
        <div className="max-w-6xl mx-auto">
          {!me?.alive ? (
            <div className="py-5 text-center text-sm text-red-200 font-bold bg-[#1D0808]/80 border border-red-800/70 rounded-2xl">
              💀 บริษัทของคุณถูกประทับตราล้มละลายแล้ว — นั่งจิบวิสกี้ชมการหักหลังของ CEO ที่เหลือ!
            </div>
          ) : totalFanSlots === 0 ? (
            <div className="py-5 text-center text-xs text-[#E8D5A8]/60 bg-[#1B0D07]/70 border border-[#D4AF37]/25 rounded-2xl">
              ไม่มีการ์ดเหลือในมือ — กดปุ่ม "จั่วจบเทิร์น" ด้านบน
            </div>
          ) : (
            <div
              className={[
                'flex items-end sm:justify-center overflow-x-auto overflow-y-hidden snap-x snap-proximity custom-scroll pt-10 sm:pt-12 pb-2 sm:pb-3 px-2.5 sm:px-4',
                overlapClass ? 'gap-0' : 'gap-1.5',
              ].join(' ')}
            >
              {skillAndDefenseCards.map((card, idx) => {
                const isBeingDragged = dragInfo?.card.id === card.id;
                const isSelected = !isBeingDragged && selectedCardId === card.id;
                const isJustDrawn = newlyDrawnIds.has(card.id);
                const playability = getCardPlayability(card, state, isMyTurn);

                const isStopInterrupt =
                  card.type === 'STOP' && canInterruptStop;
                const isMirrorInterrupt =
                  card.type === 'MIRROR' && canInterruptMirror;
                const isBailoutDefuse =
                  card.type === 'BAILOUT' && canBailoutDefuseNow;
                const isInterruptReady =
                  isStopInterrupt || isMirrorInterrupt || isBailoutDefuse;
                const isDimmedByWindow =
                  (isActionWindow || isMyDefuse) && !isInterruptReady;

                const isDebtBlocked =
                  state.pendingDraws > 0 &&
                  isMyTurn &&
                  !playability.canPlay &&
                  (card.type === 'SKIP' ||
                    card.type === 'REVERSE' ||
                    card.type === 'BOTTOM_DRAW');

                const mid = (totalFanSlots - 1) / 2;
                const offset = idx - mid;
                const angle =
                  isSelected || isInterruptReady || totalFanSlots <= 1
                    ? 0
                    : Math.max(-7, Math.min(7, offset * 1.8));
                const liftY = isInterruptReady
                  ? -28
                  : isSelected
                    ? -22
                    : Math.min(8, Math.abs(offset) * 1.4);

                return (
                  <div
                    key={card.id}
                    onPointerDown={(e) =>
                      handleCardPointerDown(e, card, playability)
                    }
                    style={{
                      transform: `translateY(${liftY}px) rotate(${angle}deg)`,
                      touchAction: 'pan-x',
                    }}
                    className={[
                      'shrink-0 transition-all duration-200 relative',
                      idx > 0 ? overlapClass : '',
                      playability.canPlay
                        ? 'cursor-grab active:cursor-grabbing'
                        : '',
                      isBeingDragged
                        ? 'opacity-25 scale-95'
                        : isInterruptReady
                          ? 'z-40 scale-[1.07]'
                          : isSelected
                            ? 'z-40 scale-105'
                            : isDimmedByWindow
                              ? 'opacity-45 grayscale-[30%]'
                              : 'hover:z-50 hover:!rotate-0 hover:!-translate-y-3',
                    ].join(' ')}
                  >
                    {/* Glowing Floating Action Badge Above Usable Interrupt / Bailout Cards */}
                    {isInterruptReady && (
                      <div
                        className={[
                          'pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide border shadow-lg animate-bounce',
                          isStopInterrupt
                            ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white border-rose-200 shadow-rose-500/60'
                            : isBailoutDefuse
                              ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 text-slate-950 border-white shadow-emerald-400/70'
                              : 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 border-white shadow-sky-400/60',
                        ].join(' ')}
                      >
                        {isStopInterrupt
                          ? '⚡ กดขัดขวาง!'
                          : isBailoutDefuse
                            ? '🛡️ กดใช้กองทุน!'
                            : '🪞 กดสะท้อน!'}
                      </div>
                    )}

                    <CardView
                      card={card}
                      size="md"
                      selected={isSelected || isInterruptReady}
                      disabled={isDebtBlocked}
                      disabledReason={playability.disabledReason}
                      playableHighlight={playability.canPlay}
                      className={[
                        isJustDrawn
                          ? 'animate-drawn-card-arrive ring-2 ring-[#FFF0B3]'
                          : '',
                        isStopInterrupt ? 'animate-interrupt-rose' : '',
                        isMirrorInterrupt ? 'animate-interrupt-sky' : '',
                        isBailoutDefuse ? 'animate-interrupt-emerald' : '',
                      ].join(' ')}
                      onClick={() => {
                        if (suppressNextClickRef.current) return;
                        if (isStopInterrupt) {
                          onInterruptStop(card.id);
                          return;
                        }
                        if (isMirrorInterrupt) {
                          onInterruptMirror(card);
                          return;
                        }
                        if (isBailoutDefuse) {
                          onDefuseBailout();
                          return;
                        }
                        onTapCard(card);
                      }}
                    />
                  </div>
                );
              })}

              {/* TYPE C: Single 3D Stacked Gold "กระเป๋าทุน" (Capital Wallet Card) */}
              {coinCards.length > 0 && (() => {
                const idx = skillAndDefenseCards.length;
                const mid = (totalFanSlots - 1) / 2;
                const offset = idx - mid;
                const isWalletInterrupt = canInterruptBribeStop;
                const isWalletDimmed =
                  (isActionWindow || isMyDefuse) && !isWalletInterrupt;
                const angle =
                  walletSelected || isWalletInterrupt || totalFanSlots <= 1
                    ? 0
                    : Math.max(-7, Math.min(7, offset * 1.8));
                const liftY = isWalletInterrupt
                  ? -26
                  : walletSelected
                    ? -22
                    : Math.min(8, Math.abs(offset) * 1.4);

                return (
                  <div
                    key={WALLET_SELECTION_ID}
                    style={{
                      transform: `translateY(${liftY}px) rotate(${angle}deg)`,
                    }}
                    className={[
                      'shrink-0 transition-all duration-200 relative',
                      skillAndDefenseCards.length > 0
                        ? overlapClass || 'ml-1.5'
                        : '',
                      isWalletInterrupt
                        ? 'z-40 scale-[1.06]'
                        : walletSelected
                          ? 'z-40 scale-105'
                          : isWalletDimmed
                            ? 'opacity-45 grayscale-[30%]'
                            : 'hover:z-50 hover:!rotate-0 hover:!-translate-y-3',
                    ].join(' ')}
                  >
                    {isWalletInterrupt && (
                      <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 border border-white shadow-lg shadow-amber-400/60 animate-bounce">
                        💰 จ่าย {bribeCost}฿ ขัด!{coin5Summary ? ` (${coin5Summary})` : ''}
                      </div>
                    )}

                    {/* 3D Stacked Thickness Behind Wallet Card */}
                    {Array.from({ length: walletStackLayers }).map((_, lIdx) => {
                      const shift = (walletStackLayers - lIdx) * 3;
                      return (
                        <div
                          key={lIdx}
                          style={{
                            transform: `translate(${shift}px, ${shift}px)`,
                          }}
                          className="pointer-events-none absolute inset-0 rounded-2xl bg-[#3D230B] border border-[#D4AF37]/75 shadow-md"
                        />
                      );
                    })}

                    <button
                      type="button"
                      onClick={handleTapWallet}
                      title={
                        isWalletInterrupt
                          ? `กดเพื่อจ่าย ${bribeCost}฿ (${coin5Summary}) ขัดขวางทันที!`
                          : 'กระเป๋าทุนรวม — แตะดูเหรียญ แตะซ้ำเปิดตลาดมืด'
                      }
                      className={[
                        'group relative w-[104px] h-[150px] sm:w-[136px] sm:h-[192px] p-[2.5px] rounded-2xl bg-gradient-to-br from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E] transition-all select-none text-left snap-center',
                        isWalletInterrupt
                          ? 'animate-interrupt-gold'
                          : walletSelected
                            ? 'ring-2 ring-[#FFF0B3] shadow-[0_14px_30px_rgba(212,175,55,0.55)] animate-card-tap-lift'
                            : 'shadow-lg shadow-[#D4AF37]/30',
                        walletJustReceivedCoin
                          ? 'animate-drawn-card-arrive ring-2 ring-[#FFF0B3]'
                          : '',
                      ].join(' ')}
                    >
                      <div
                        style={{
                          ...walletFront.bodyStyle,
                          borderColor: walletFront.innerBorder,
                        }}
                        className="w-full h-full rounded-[13px] border p-2 flex flex-col justify-between overflow-hidden relative"
                      >
                        {walletSelected && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
                          >
                            <div className="animate-card-sheen-sweep absolute -inset-y-6 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-24deg]" />
                          </div>
                        )}
                        {/* 4 Themed Corner Ornaments */}
                        <span
                          style={{ borderColor: walletFront.cornerColor }}
                          className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t-2 border-l-2"
                        />
                        <span
                          style={{ borderColor: walletFront.cornerColor }}
                          className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t-2 border-r-2"
                        />
                        <span
                          style={{ borderColor: walletFront.cornerColor }}
                          className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b-2 border-l-2"
                        />
                        <span
                          style={{ borderColor: walletFront.cornerColor }}
                          className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b-2 border-r-2"
                        />

                        {/* Top Bar + Themed Title Box */}
                        <div className="relative z-10 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[8.5px] font-black px-1.5 py-0.5 rounded-sm bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] text-[#1A110B] uppercase">
                              กระเป๋าทุน
                            </span>
                            <span className="text-[9.5px] font-extrabold text-[#FFF0B3] bg-black/55 border border-[#D4AF37]/70 px-1.5 py-0.5 rounded-sm leading-none">
                              {coinCards.length} ใบ
                            </span>
                          </div>

                          <div className={`rounded-md px-1.5 py-1 shadow-inner text-center ${walletFront.titleBoxClass}`}>
                            <div className={`text-[14px] sm:text-[15px] font-black leading-tight ${walletFront.titleTextClass}`}>
                              รวม ฿{totalCoins}
                            </div>
                          </div>
                        </div>

                        {/* Center Visual: Compact Gold Chips Breakdown */}
                        <div className="relative z-10 my-auto flex flex-col items-center gap-1.5 py-1">
                          <div
                            className={[
                              'w-11 h-11 rounded-full bg-gradient-to-br from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E] border-2 border-[#FFF0B3] flex items-center justify-center text-[#1A110B] shadow-md group-hover:scale-105 transition-transform art-anim-coin',
                              walletSelected ? 'animate-art-coin' : '',
                            ].join(' ')}
                          >
                            <Wallet className="w-5 h-5" />
                          </div>

                          {/* Denomination pills (฿3, ฿2, ฿1) */}
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            {coinBreakdown.c3 > 0 && (
                              <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-[#2B1607] border border-[#F5D76E]/75 text-[#FFF0B3]">
                                3฿×{coinBreakdown.c3}
                              </span>
                            )}
                            {coinBreakdown.c2 > 0 && (
                              <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-[#2B1607] border border-[#D4AF37]/75 text-[#F5D76E]">
                                2฿×{coinBreakdown.c2}
                              </span>
                            )}
                            {coinBreakdown.c1 > 0 && (
                              <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-[#2B1607] border border-[#A87914]/75 text-[#E8D5A8]">
                                1฿×{coinBreakdown.c1}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Bottom Ornamental Footer */}
                        <div className="relative z-10 flex items-center justify-center gap-1 pt-1 border-t border-[#D4AF37]/35 text-[8.5px] font-bold text-[#F5D76E]">
                          <Briefcase className="w-2.5 h-2.5" />
                          <span>แตะเปิดตลาดมืด</span>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
