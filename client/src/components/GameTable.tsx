import React, { useEffect, useRef, useState } from 'react';
import {
  HelpCircle,
  LogOut,
  MessageSquare,
  Music,
  Palette,
  ShieldCheck,
  Skull,
  TrendingDown,
} from 'lucide-react';
import { useTheme } from '../theme';
import {
  BlackMarketDealType,
  Card,
  ClientGameState,
  SkillCardType,
  TableReaction,
} from '../../../shared/types';
import { CARD_DEFINITIONS, TARGETED_SKILL_TYPES } from '../../../shared/cards';
import { getAvatarById } from '../../../shared/avatars';
import { sound } from '../sound';
import {
  DirectTargetMode,
  OpponentStrip,
} from './OpponentStrip';
import { CenterTable } from './CenterTable';
import { TableDecorations } from './TableDecorations';
import {
  DraggingCardInfo,
  PlayerHand,
  getCardPlayability,
} from './PlayerHand';
import { ActionWindowOverlay } from './ActionWindowOverlay';
import {
  ActiveSkillEffect,
  SkillEffectKind,
  SkillEffectOverlay,
} from './SkillEffectOverlay';
import { MarketEventOverlay } from './MarketEventOverlay';
import { CeoSkillOverlay } from './CeoSkillOverlay';
import {
  ChatReactionDrawer,
  FloatingReactionsOverlay,
} from './ChatReactionDrawer';
import { BlackMarketModal } from './modals/BlackMarketModal';
import { SeeFutureModal } from './modals/SeeFutureModal';
import { FavorGiveModal } from './modals/FavorGiveModal';
import {
  DefenseTearOverlay,
  DefuseModal,
  TornDefenseEffect,
} from './modals/DefuseModal';
import { ReinsertModal } from './modals/ReinsertModal';
import { CeoInspectModal } from './modals/CeoInspectModal';

interface GameTableProps {
  state: ClientGameState;
  serverTimeOffset: number;
  floatingReactions: TableReaction[];
  onPlayCard: (cardId: string, targetId?: string) => Promise<void>;
  onUseCeoSkill: (targetId?: string) => Promise<void>;
  onBlackMarket: (
    dealType: BlackMarketDealType,
    coinCardIds: string[],
    targetId?: string
  ) => Promise<void>;
  onPassWindow: () => Promise<void>;
  onDraw: () => Promise<void>;
  onFinishSeeFuture: (orderedCardIds?: string[]) => Promise<void>;
  onRespondFavor: (cardId: string) => Promise<void>;
  onDefuse: (shield: 'BAILOUT' | 'TYCOON_SHIELD') => Promise<void>;
  onReinsert: (position: number | 'RANDOM') => Promise<void>;
  onEliminateDisconnected: (targetId: string) => Promise<void>;
  onSendChat: (text: string) => Promise<void>;
  onSendReaction: (emoji: string, phrase?: string) => Promise<void>;
  onLeaveRoom: () => Promise<void>;
  onOpenRulebook: () => void;
  onOpenAudioSettings: () => void;
  onOpenThemePicker: () => void;
}

export const GameTable: React.FC<GameTableProps> = ({
  state,
  serverTimeOffset,
  floatingReactions,
  onPlayCard,
  onUseCeoSkill,
  onBlackMarket,
  onPassWindow,
  onDraw,
  onFinishSeeFuture,
  onRespondFavor,
  onDefuse,
  onReinsert,
  onEliminateDisconnected,
  onSendChat,
  onSendReaction,
  onLeaveRoom,
  onOpenRulebook,
  onOpenAudioSettings,
  onOpenThemePicker,
}) => {
  const { theme } = useTheme();
  // Pop-up & Double-Tap-to-Play selection state + Drag-to-Play state
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [dragInfo, setDragInfo] = useState<DraggingCardInfo | null>(null);
  const [pendingTargetCard, setPendingTargetCard] = useState<{
    card: Card;
    effectiveSkill: SkillCardType;
  } | null>(null);
  const [showBlackMarket, setShowBlackMarket] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [lastSeenChatCount, setLastSeenChatCount] = useState(
    state.chatMessages.length
  );
  const [visibleBannerId, setVisibleBannerId] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [pickingMirrorCard, setPickingMirrorCard] = useState<Card | null>(null);
  const [activeSkillEffect, setActiveSkillEffect] =
    useState<ActiveSkillEffect | null>(null);
  const [tornDefenseEffect, setTornDefenseEffect] =
    useState<TornDefenseEffect | null>(null);
  const [delayReinsertModal, setDelayReinsertModal] = useState(false);
  const [broadcastMarketEventId, setBroadcastMarketEventId] = useState<
    string | null
  >(null);
  const [pendingCeoSkillTarget, setPendingCeoSkillTarget] = useState(false);
  const [visibleCeoBannerId, setVisibleCeoBannerId] = useState<string | null>(
    null
  );
  const [dismissedPeekId, setDismissedPeekId] = useState<string | null>(null);
  const [inspectedPlayerId, setInspectedPlayerId] = useState<string | null>(
    null
  );

  const prevTopStackIdRef = useRef<string | null>(null);
  const prevDeckCountRef = useRef<number>(state.drawDeckCount);
  const prevDefuseIdRef = useRef<string | null>(null);
  const prevIsMyTurnRef = useRef<boolean>(false);
  const prevMarketEventIdRef = useRef<string | null>(null);
  const prevCeoBannerIdRef = useRef<string | null>(null);
  const prevPrivatePeekIdRef = useRef<string | null>(null);
  const skillFxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tearFxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const me = state.players.find((p) => p.id === state.myId);
  const isMyTurn = state.currentTurnPlayerId === state.myId && Boolean(me?.alive);
  const canDrawNow = isMyTurn && state.turnSubPhase === 'ACTION';

  useEffect(() => {
    if (showChat) {
      setLastSeenChatCount(state.chatMessages.length);
    }
  }, [showChat, state.chatMessages.length]);

  const unreadChat = showChat
    ? 0
    : Math.max(0, state.chatMessages.length - lastSeenChatCount);

  useEffect(() => {
    const stack = state.actionWindow?.stack ?? [];
    const top = stack[stack.length - 1];
    if (top && top.id !== prevTopStackIdRef.current) {
      prevTopStackIdRef.current = top.id;
      setPickingMirrorCard(null);

      let fxKind: SkillEffectKind | null = null;
      if (top.kind === 'STOP' || top.kind === 'BM_5_STOP') {
        sound.playStopInterrupt();
        fxKind = top.kind;
        setShaking(true);
        setTimeout(() => setShaking(false), 420);
      } else if (top.kind === 'MIRROR') {
        sound.playMirror();
        fxKind = 'MIRROR';
      } else if (top.kind === 'BM_4_STEAL') {
        sound.playBlackMarket();
        fxKind = 'BM_4_STEAL';
      } else if (top.kind === 'CEO_WOLF_BITE') {
        sound.playCardPlay();
        setShaking(true);
        setTimeout(() => setShaking(false), 420);
      } else if (top.kind === 'CEO_SHARK_TAKEOVER') {
        sound.playBlackMarket();
      } else {
        sound.playCardPlay();
        fxKind = top.skillType ?? top.effectiveSkillType ?? null;
        if (fxKind === 'DRAW_TWO' || fxKind === 'DISCARD_ALL') {
          setShaking(true);
          setTimeout(() => setShaking(false), 420);
        }
      }

      if (fxKind) {
        const effTargetId =
          top.newTargetId ??
          top.targetId ??
          state.actionWindow?.currentEffectiveTargetId ??
          null;
        const effTargetName =
          top.newTargetName ??
          top.targetName ??
          state.actionWindow?.currentEffectiveTargetName ??
          undefined;
        sound.announceSkill(fxKind, effTargetName, effTargetId === state.myId);
        if (skillFxTimerRef.current) clearTimeout(skillFxTimerRef.current);
        setActiveSkillEffect({
          key: `${top.id}_${Date.now()}`,
          kind: fxKind,
          actorName: top.actorName,
          targetName: effTargetName,
        });
        skillFxTimerRef.current = setTimeout(() => {
          setActiveSkillEffect(null);
        }, 1400);
      }
    }
    if (stack.length === 0) {
      prevTopStackIdRef.current = null;
      setPickingMirrorCard(null);
    }
  }, [state.actionWindow]);

  useEffect(() => {
    if (state.drawDeckCount < prevDeckCountRef.current) {
      sound.playDraw();
    }
    prevDeckCountRef.current = state.drawDeckCount;
  }, [state.drawDeckCount]);

  useEffect(() => {
    const defuseKey = state.pendingDefuse
      ? `${state.pendingDefuse.playerId}_${state.drawDeckCount}`
      : null;
    if (defuseKey && defuseKey !== prevDefuseIdRef.current) {
      prevDefuseIdRef.current = defuseKey;
      sound.playBankruptcyAlarm();
      sound.speakThai('ระวังนะคะ จั่วโดนล้มละลายค่ะ', { rate: 1.0, pitch: 1.15 });
      setShaking(true);
      setTimeout(() => setShaking(false), 550);
    }
    if (!defuseKey) {
      prevDefuseIdRef.current = null;
    }
  }, [state.pendingDefuse, state.drawDeckCount]);

  useEffect(() => {
    if (!state.lastBanner) return;
    setVisibleBannerId(state.lastBanner.id);
    if (state.lastBanner.survived) {
      sound.playDefuseSuccess();
      sound.speakThai('รอดตายหวุดหวิดเลยค่ะ', { rate: 0.98, pitch: 1.14 });
      if (tearFxTimerRef.current) clearTimeout(tearFxTimerRef.current);
      setTornDefenseEffect({
        key: `${state.lastBanner.id}_${Date.now()}`,
        shieldUsed: state.lastBanner.shieldUsed ?? 'BAILOUT',
        playerName: state.lastBanner.playerName,
      });
      if (state.lastBanner.playerId === state.myId) {
        setDelayReinsertModal(true);
      }
      tearFxTimerRef.current = setTimeout(() => {
        setTornDefenseEffect(null);
        setDelayReinsertModal(false);
      }, 1150);
    } else {
      sound.playBankruptcyAlarm();
      sound.speakThai(
        `ซีอีโอ ${state.lastBanner.playerName} ล้มละลาย ตกรอบค่ะ`,
        { rate: 0.96, pitch: 1.08 }
      );
      setShaking(true);
      setTimeout(() => setShaking(false), 550);
    }
    const t = setTimeout(() => setVisibleBannerId(null), 4000);
    return () => clearTimeout(t);
  }, [state.lastBanner?.id]);

  // Announce when it becomes your turn!
  useEffect(() => {
    if (isMyTurn && !prevIsMyTurnRef.current && state.turnSubPhase === 'ACTION') {
      sound.speakThai('ตาของคุณแล้วค่ะ', { rate: 0.98, pitch: 1.14 });
    }
    prevIsMyTurnRef.current = isMyTurn;
  }, [isMyTurn, state.turnSubPhase]);

  // Breaking News Market Event Broadcast + Soft Female Thai News Anchor Voiceover!
  useEffect(() => {
    const evt = state.activeMarketEvent;
    if (!evt || evt.id === prevMarketEventIdRef.current) return;
    prevMarketEventIdRef.current = evt.id;
    setBroadcastMarketEventId(evt.id);
    sound.playBlackMarket();
    sound.speakThai(`ข่าวด่วนเศรษฐกิจค่ะ ${evt.title} ${evt.headline}`, {
      rate: 1.0,
    });
    const t = setTimeout(() => {
      setBroadcastMarketEventId((cur) => (cur === evt.id ? null : cur));
    }, 5200);
    return () => clearTimeout(t);
  }, [state.activeMarketEvent?.id]);

  // CEO Skill Signature Cut-In Banner + Soft Female Thai Voiceover!
  useEffect(() => {
    const b = state.lastCeoSkillBanner;
    if (!b || b.id === prevCeoBannerIdRef.current) return;
    prevCeoBannerIdRef.current = b.id;
    setVisibleCeoBannerId(b.id);
    sound.playMirror();
    sound.speakThai(`${b.actorName} ใช้สกิล ${b.skillName} ค่ะ`, { rate: 1.0 });
    const t = setTimeout(() => {
      setVisibleCeoBannerId((cur) => (cur === b.id ? null : cur));
    }, 2750);
    return () => clearTimeout(t);
  }, [state.lastCeoSkillBanner?.id]);

  // Private Secret Peek (Eagle Top 1 Card / Alien Opponent Hand Scan)
  useEffect(() => {
    const peek = state.privateCeoPeek;
    if (!peek || peek.id === prevPrivatePeekIdRef.current) return;
    prevPrivatePeekIdRef.current = peek.id;
    setDismissedPeekId(null);
    sound.playCardPlay();
    sound.speakThai(
      peek.kind === 'EAGLE_TOP'
        ? 'สายตาเหยี่ยว แอบส่องใบบนสุดแล้วค่ะ'
        : `สแกนจิตต่างดาว แอบดูการ์ดของ ${peek.targetName ?? 'คู่แข่ง'} แล้วค่ะ`,
      { rate: 1.0 }
    );
  }, [state.privateCeoPeek?.id]);

  // Cancel CEO targeting if turn ends or phase leaves ACTION
  useEffect(() => {
    if (pendingCeoSkillTarget && (!isMyTurn || state.turnSubPhase !== 'ACTION')) {
      setPendingCeoSkillTarget(false);
    }
  }, [pendingCeoSkillTarget, isMyTurn, state.turnSubPhase]);

  // Clear selection if selected card leaves hand or phase changes away from ACTION
  useEffect(() => {
    if (selectedCardId && !state.myHand.some((c) => c.id === selectedCardId)) {
      setSelectedCardId(null);
    }
  }, [state.myHand, selectedCardId]);

  const executePlayCard = async (card: Card) => {
    setSelectedCardId(null);

    // Handle drag-to-play of BAILOUT directly when defending Bankruptcy!
    if (
      state.turnSubPhase === 'RESOLVING_DEFUSE' &&
      state.pendingDefuse?.playerId === state.myId &&
      card.type === 'BAILOUT' &&
      !state.pendingDefuse.hasTycoonShield
    ) {
      await onDefuse('BAILOUT');
      return;
    }

    // Handle drag-to-play of STOP or MIRROR directly during Action Window!
    if (state.turnSubPhase === 'ACTION_WINDOW' && state.actionWindow) {
      if (card.type === 'STOP') {
        await onPlayCard(card.id);
        return;
      }
      if (card.type === 'MIRROR') {
        setPickingMirrorCard(card);
        return;
      }
    }

    let effective: SkillCardType | null = null;
    if (card.type === 'MIMIC') {
      effective = state.lastPlayedSkill?.effectiveType ?? null;
    } else {
      effective = card.type as SkillCardType;
    }

    if (effective && TARGETED_SKILL_TYPES.has(effective)) {
      setPendingTargetCard({ card, effectiveSkill: effective });
      return;
    }

    await onPlayCard(card.id);
  };

  // Tactile Tap 1 = Pop-up Card | Tap 2 on SAME Card = Play immediately!
  const handleTapHandCard = (card: Card) => {
    if (selectedCardId === card.id) {
      const playability = getCardPlayability(card, state, isMyTurn);
      if (playability.canPlay) {
        void executePlayCard(card);
      } else {
        setSelectedCardId(null);
      }
      return;
    }
    sound.playTick(false);
    setSelectedCardId(card.id);
  };

  const handleTriggerCeoSkill = () => {
    if (!me) return;
    setSelectedCardId(null);
    const av = getAvatarById(me.avatarId);
    if (av.skillTargetRequired) {
      setPendingCeoSkillTarget(true);
      return;
    }
    void onUseCeoSkill();
  };

  const ceoSkillsActive = (state.settings.ceoSkillMode ?? 'OFF') !== 'OFF';
  const blackMarketExtraDiscounts: Partial<Record<BlackMarketDealType, number>> =
    {};
  if (ceoSkillsActive && me?.avatarId === 'fox') {
    blackMarketExtraDiscounts.BM_5_STOP = 1;
  }
  if (ceoSkillsActive && me?.avatarId === 'dragon') {
    blackMarketExtraDiscounts.BM_10_SHIELD = 2;
  }

  // Direct On-Table Character Targeting (for MIRROR, STEAL, FAVOR, MIMIC, SHARK, ALIEN)
  let directTargetMode: DirectTargetMode | null = null;
  if (
    pickingMirrorCard &&
    state.turnSubPhase === 'ACTION_WINDOW' &&
    state.actionWindow
  ) {
    const mirrorId = pickingMirrorCard.id;
    directTargetMode = {
      title: '🪞 สะท้อนกลับ',
      subtitle: 'เลือก CEO ที่จะโยนผลโจมตีไปใส่แทน',
      highlightAttackerId: state.actionWindow.stack[0]?.actorId,
      onSelectTarget: (targetId) => {
        setPickingMirrorCard(null);
        void onPlayCard(mirrorId, targetId);
      },
      onCancel: () => setPickingMirrorCard(null),
    };
  } else if (pendingCeoSkillTarget && me) {
    const myAv = getAvatarById(me.avatarId);
    directTargetMode = {
      title: `${myAv.emoji} ${myAv.skillName}`,
      subtitle:
        me.avatarId === 'shark'
          ? 'ฉกเหรียญมูลค่าสูงสุดในมือคนนี้มา 1 ใบ (ขัดขวาง/สะท้อนได้)'
          : 'แอบส่องการ์ดทั้งหมดในมือคนนี้นาน 6 วินาที (เจ้าตัวไม่รู้!)',
      onSelectTarget: (targetId) => {
        setPendingCeoSkillTarget(false);
        void onUseCeoSkill(targetId);
      },
      onCancel: () => setPendingCeoSkillTarget(false),
    };
  } else if (pendingTargetCard) {
    const cardId = pendingTargetCard.card.id;
    const eff = pendingTargetCard.effectiveSkill;
    directTargetMode = {
      title: `🎯 ${CARD_DEFINITIONS[eff].name}`,
      subtitle:
        eff === 'STEAL'
          ? 'สุ่มหยิบการ์ดจากมือคนนี้มา 1 ใบ'
          : 'ขอการ์ดจากคนนี้ 1 ใบ (เขาจะเลือกส่งให้)',
      onSelectTarget: (targetId) => {
        setPendingTargetCard(null);
        void onPlayCard(cardId, targetId);
      },
      onCancel: () => setPendingTargetCard(null),
    };
  }

  return (
    <div
      className={[
        'h-[100dvh] w-full bg-mahogany-rail flex flex-col overflow-hidden relative',
        shaking ? 'animate-screen-shake' : '',
      ].join(' ')}
    >
      {/* Top Themed Header Bar */}
      <header
        style={{ borderBottomColor: `${theme.borderAccent}99` }}
        className={`shrink-0 h-12 px-3 sm:px-4 border-b ${theme.headerBg} backdrop-blur flex items-center justify-between gap-2 z-30 shadow-md`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#D4AF37]/30 to-[#3B180E] border border-[#D4AF37]/70 flex items-center justify-center text-[#F5D76E] shrink-0">
            <TrendingDown className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-[#FFF0B3] truncate leading-tight tracking-wide">
              The Great Bankruptcy
            </div>
            <div className="text-[10px] text-[#E8D5A8]/75 leading-tight">
              VIP Boardroom • ห้อง{' '}
              <strong className="text-[#F5D76E] tracking-widest">
                {state.roomCode}
              </strong>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowChat(true)}
            className="relative px-2.5 py-1.5 rounded-xl bg-[#2B130B] hover:bg-[#3B1B10] border border-[#D4AF37]/45 text-[#F6EFE2] text-xs font-bold flex items-center gap-1"
            title="แชต & ส่งวลีปั่น"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#F5D76E]" />
            <span className="hidden sm:inline">แชต / ปั่น</span>
            {unreadChat > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-extrabold flex items-center justify-center border border-[#F5D76E]">
                {unreadChat > 9 ? '9+' : unreadChat}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenThemePicker}
            style={{ borderColor: `${theme.borderAccent}99`, color: theme.accentText }}
            className="px-2.5 py-1.5 rounded-xl bg-black/35 hover:bg-black/55 border text-xs font-bold flex items-center gap-1"
            title="เปลี่ยนธีมโต๊ะ & หลังการ์ด"
          >
            <Palette className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ธีม</span>
          </button>

          <button
            type="button"
            onClick={onOpenAudioSettings}
            style={{ borderColor: `${theme.borderAccent}99`, color: theme.accentText }}
            className="px-2.5 py-1.5 rounded-xl bg-black/35 hover:bg-black/55 border text-xs font-bold flex items-center gap-1"
            title="ตั้งค่าระดับเสียง & เลือกเพลงพื้นหลัง"
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden md:inline">เสียง / เพลง</span>
          </button>

          <button
            type="button"
            onClick={onOpenRulebook}
            className="px-2.5 py-1.5 rounded-xl bg-[#2B130B] hover:bg-[#3B1B10] border border-[#D4AF37]/45 text-[#F5D76E] text-xs font-bold flex items-center gap-1"
            title="คู่มือการ์ด & กติกา"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">คู่มือ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'ต้องการออกจากห้องนี้ใช่หรือไม่? (หากเกมยังไม่จบจะถือว่าสละสิทธิ์)'
                )
              ) {
                void onLeaveRoom();
              }
            }}
            className="p-1.5 rounded-xl bg-[#2B130B] hover:bg-red-950 border border-[#D4AF37]/45 text-[#E8D5A8] hover:text-red-300"
            title="ออกจากห้อง"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Oval VIP Poker Table Arena with Opponents Physically Seated Around Rim */}
      <div className="flex-1 min-h-0 p-1.5 sm:p-3 flex flex-col">
        <div
          style={
            !dragInfo?.overTable
              ? { borderColor: theme.borderAccent }
              : undefined
          }
          className={[
            'flex-1 min-h-0 rounded-[36px] sm:rounded-[96px] bg-poker-felt border-2 flex flex-col overflow-hidden relative transition-all duration-150',
            dragInfo?.overTable && dragInfo.canPlay
              ? 'border-[#FFF0B3] shadow-[inset_0_0_75px_rgba(251,191,36,0.35),0_0_0_3px_#D4AF37]'
              : dragInfo?.overTable && !dragInfo.canPlay
                ? 'border-red-400 shadow-[inset_0_0_65px_rgba(239,68,68,0.28),0_0_0_3px_#7F1D1D]'
                : 'shadow-[inset_0_0_58px_rgba(0,0,0,0.8),0_0_0_3px_rgba(0,0,0,0.65)]',
          ].join(' ')}
        >
          {/* Overhead Chandelier Spotlight Cone */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_62%_100%_at_50%_0%,rgba(245,215,110,0.16),transparent_75%)]" />

          {/* Bespoke Theme-Specific Tabletop Decorations, Props & Ambient Particles */}
          <TableDecorations />

          {/* Glowing Drop-Zone Beacon Overlay When Dragging a Card Over the Table */}
          {dragInfo && (
            <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
              <div
                className={[
                  'px-5 py-2.5 rounded-2xl border-2 backdrop-blur-md font-extrabold text-xs sm:text-sm shadow-2xl transition-all duration-150',
                  dragInfo.overTable && dragInfo.canPlay
                    ? 'bg-[#261408]/95 border-[#FFF0B3] text-[#FFF0B3] scale-110 shadow-[0_0_35px_rgba(251,191,36,0.7)]'
                    : dragInfo.overTable && !dragInfo.canPlay
                      ? 'bg-red-950/95 border-red-400 text-red-100 scale-105'
                      : 'bg-[#08241C]/85 border-[#D4AF37]/60 text-[#F5D76E] scale-95 opacity-85',
                ].join(' ')}
              >
                {dragInfo.canPlay
                  ? dragInfo.overTable
                    ? `✨ ปล่อยเพื่อลง "${dragInfo.card.name}" ทันที!`
                    : '⬆️ ลากขึ้นมาวางบนโต๊ะเพื่อลงการ์ด'
                  : `⚠️ ${dragInfo.disabledReason ?? 'ไม่สามารถลงการ์ดใบนี้ตอนนี้ได้'}`}
              </div>
            </div>
          )}

          {/* Opponents Seated Around the Oval Table Perimeter + Player-to-Player Turn Arrows + Live Attack Beam + Direct Targeting */}
          <OpponentStrip
            players={state.players}
            myId={state.myId}
            currentTurnPlayerId={state.currentTurnPlayerId}
            direction={state.direction}
            amIHost={Boolean(me?.isHost)}
            actionWindow={state.actionWindow}
            targetMode={directTargetMode}
            onInspectPlayer={(p) => setInspectedPlayerId(p.id)}
            onEliminateDisconnected={onEliminateDisconnected}
          />

          {/* Center Emerald Felt with 3D Deck & Flying-Card Discard Pile */}
          <CenterTable
            state={state}
            serverTimeOffset={serverTimeOffset}
            isMyTurn={isMyTurn}
            canDrawNow={canDrawNow}
            onDraw={() => {
              setSelectedCardId(null);
              void onDraw();
            }}
            onTapTableBackground={() => setSelectedCardId(null)}
          />
        </div>
      </div>

      {/* Dramatic Bankruptcy Elimination / Survival Banner */}
      {state.lastBanner && visibleBannerId === state.lastBanner.id && (
        <div className="fixed inset-x-0 top-24 z-40 px-4 flex justify-center pointer-events-none">
          <div
            className={[
              'px-5 py-3 rounded-2xl border-2 shadow-2xl flex items-center gap-3 animate-slide-up backdrop-blur-md',
              state.lastBanner.survived
                ? 'bg-emerald-950/95 border-[#D4AF37] text-emerald-100'
                : 'bg-red-950/95 border-red-500 text-red-100',
            ].join(' ')}
          >
            {state.lastBanner.survived ? (
              <ShieldCheck className="w-6 h-6 text-[#F5D76E] shrink-0" />
            ) : (
              <Skull className="w-6 h-6 text-red-400 shrink-0 animate-bounce" />
            )}
            <div className="text-xs sm:text-sm font-bold">
              {state.lastBanner.survived
                ? `CEO ${state.lastBanner.playerName} รอดตายจากวิกฤตล้มละลายด้วย ${
                    state.lastBanner.shieldUsed === 'TYCOON_SHIELD'
                      ? 'กองทุนเจ้าสัว 10 เหรียญ!'
                      : 'การ์ดกองทุน!'
                  }`
                : `💥 CEO ${state.lastBanner.playerName} ล้มละลายอย่างเป็นทางการ! ตกรอบทันที!`}
            </div>
          </div>
        </div>
      )}

      {/* Breaking News Market Event TV Banner & Ongoing Pill */}
      <MarketEventOverlay
        broadcastEvent={
          state.activeMarketEvent &&
          broadcastMarketEventId === state.activeMarketEvent.id
            ? state.activeMarketEvent
            : null
        }
        ongoingEvent={state.activeMarketEvent}
      />

      {/* CEO Ultimate Skill Cut-In Banner & Private Eagle/Alien Peek */}
      <CeoSkillOverlay
        banner={
          state.lastCeoSkillBanner &&
          visibleCeoBannerId === state.lastCeoSkillBanner.id
            ? state.lastCeoSkillBanner
            : null
        }
        privatePeek={
          state.privateCeoPeek && dismissedPeekId !== state.privateCeoPeek.id
            ? state.privateCeoPeek
            : null
        }
        serverTimeOffset={serverTimeOffset}
        onDismissPeek={() => {
          if (state.privateCeoPeek) {
            setDismissedPeekId(state.privateCeoPeek.id);
          }
        }}
      />

      {/* Bespoke Skill VFX Overlay */}
      <SkillEffectOverlay effect={activeSkillEffect} />

      {/* Torn Defense Card Rip Animation Overlay */}
      <DefenseTearOverlay effect={tornDefenseEffect} />

      {/* Floating Reactions Overlay */}
      <FloatingReactionsOverlay reactions={floatingReactions} />

      {/* Bottom Mahogany Rail Player Hand Tray (Drag-to-Play + Pop-up & Double-Tap + Blinking Interrupts) */}
      <PlayerHand
        state={state}
        isMyTurn={isMyTurn}
        canDrawNow={canDrawNow}
        selectedCardId={selectedCardId}
        onTapCard={handleTapHandCard}
        onConfirmPlaySelected={(card) => void executePlayCard(card)}
        onInterruptStop={(cardId) => void onPlayCard(cardId)}
        onInterruptMirror={(card) => setPickingMirrorCard(card)}
        onInterruptBribeStop={(coinIds) =>
          void onBlackMarket('BM_5_STOP', coinIds)
        }
        onDefuseBailout={() => void onDefuse('BAILOUT')}
        onClearSelection={() => setSelectedCardId(null)}
        onDragStateChange={setDragInfo}
        onDraw={() => {
          setSelectedCardId(null);
          void onDraw();
        }}
        onOpenBlackMarket={() => {
          setSelectedCardId(null);
          setShowBlackMarket(true);
        }}
        onUseCeoSkill={handleTriggerCeoSkill}
        onInspectMe={() => setInspectedPlayerId(state.myId)}
      />

      {/* Sleek Top Non-Blocking Action Window Status Strip */}
      {state.turnSubPhase === 'ACTION_WINDOW' && state.actionWindow && (
        <ActionWindowOverlay
          actionWindow={state.actionWindow}
          serverTimeOffset={serverTimeOffset}
          myId={state.myId}
          myAlive={Boolean(me?.alive)}
          myHand={state.myHand}
          players={state.players}
          blackMarketDiscount={state.blackMarketDiscount}
          bribeExtraDiscount={blackMarketExtraDiscounts.BM_5_STOP ?? 0}
          onPass={onPassWindow}
        />
      )}

      {/* Chat & Quick Taunts Drawer */}
      {showChat && (
        <ChatReactionDrawer
          messages={state.chatMessages}
          myId={state.myId}
          onSendChat={onSendChat}
          onSendReaction={onSendReaction}
          onClose={() => setShowChat(false)}
        />
      )}

      {/* Velvet Briefcase Black Market Modal */}
      {showBlackMarket && (
        <BlackMarketModal
          hand={state.myHand}
          players={state.players}
          myId={state.myId}
          isMyTurn={isMyTurn}
          isActionWindow={state.turnSubPhase === 'ACTION_WINDOW'}
          hasTycoonShield={Boolean(me?.hasTycoonShield)}
          discount={state.blackMarketDiscount}
          dealExtraDiscounts={blackMarketExtraDiscounts}
          onClose={() => setShowBlackMarket(false)}
          onConfirmDeal={async (dealType, coinCardIds, targetId) => {
            sound.playBlackMarket();
            await onBlackMarket(dealType, coinCardIds, targetId);
          }}
        />
      )}

      {/* See Future Modal */}
      {state.turnSubPhase === 'RESOLVING_SEE_FUTURE' && state.seeFuture && (
        <SeeFutureModal
          seeFuture={state.seeFuture}
          onConfirm={onFinishSeeFuture}
        />
      )}

      {/* Favor Give Card Modal */}
      {state.turnSubPhase === 'RESOLVING_FAVOR' &&
        state.pendingFavor &&
        state.pendingFavor.targetId === state.myId && (
          <FavorGiveModal
            favor={state.pendingFavor}
            myHand={state.myHand}
            onGiveCard={onRespondFavor}
          />
        )}

      {/* Defuse Modal */}
      {state.turnSubPhase === 'RESOLVING_DEFUSE' &&
        state.pendingDefuse &&
        state.pendingDefuse.playerId === state.myId && (
          <DefuseModal defuse={state.pendingDefuse} onDefuse={onDefuse} />
        )}

      {/* Re-insert Bankruptcy Modal (appears right after Torn Defense Card animation finishes!) */}
      {state.turnSubPhase === 'RESOLVING_REINSERT' &&
        state.pendingReinsert &&
        state.pendingReinsert.playerId === state.myId &&
        !delayReinsertModal && (
          <ReinsertModal
            reinsert={state.pendingReinsert}
            onReinsert={onReinsert}
          />
        )}

      {/* Tap-to-Inspect CEO Skill Popup (Self & Opponents!) */}
      {inspectedPlayerId &&
        (() => {
          const targetPlayer = state.players.find(
            (p) => p.id === inspectedPlayerId
          );
          if (!targetPlayer) return null;
          return (
            <CeoInspectModal
              player={targetPlayer}
              isMe={targetPlayer.id === state.myId}
              ceoSkillsActive={ceoSkillsActive}
              onClose={() => setInspectedPlayerId(null)}
            />
          );
        })()}
    </div>
  );
};
