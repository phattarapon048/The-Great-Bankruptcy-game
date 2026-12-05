import React, { useEffect, useState } from 'react';
import {
  HelpCircle,
  LogOut,
  ShieldCheck,
  Skull,
  TrendingDown,
} from 'lucide-react';
import {
  BlackMarketDealType,
  Card,
  ClientGameState,
  SkillCardType,
} from '../../../shared/types';
import { CARD_DEFINITIONS, TARGETED_SKILL_TYPES } from '../../../shared/cards';
import { OpponentStrip } from './OpponentStrip';
import { CenterTable } from './CenterTable';
import { PlayerHand, getCardPlayability } from './PlayerHand';
import { ActionWindowOverlay } from './ActionWindowOverlay';
import { BlackMarketModal } from './modals/BlackMarketModal';
import { TargetSelectorModal } from './modals/TargetSelectorModal';
import { SeeFutureModal } from './modals/SeeFutureModal';
import { FavorGiveModal } from './modals/FavorGiveModal';
import { DefuseModal } from './modals/DefuseModal';
import { ReinsertModal } from './modals/ReinsertModal';
import { CardInspectModal } from './modals/CardInspectModal';

interface GameTableProps {
  state: ClientGameState;
  serverTimeOffset: number;
  onPlayCard: (cardId: string, targetId?: string) => Promise<void>;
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
  onLeaveRoom: () => Promise<void>;
  onOpenRulebook: () => void;
}

export const GameTable: React.FC<GameTableProps> = ({
  state,
  serverTimeOffset,
  onPlayCard,
  onBlackMarket,
  onPassWindow,
  onDraw,
  onFinishSeeFuture,
  onRespondFavor,
  onDefuse,
  onReinsert,
  onEliminateDisconnected,
  onLeaveRoom,
  onOpenRulebook,
}) => {
  const [inspectedCard, setInspectedCard] = useState<Card | null>(null);
  const [pendingTargetCard, setPendingTargetCard] = useState<{
    card: Card;
    effectiveSkill: SkillCardType;
  } | null>(null);
  const [showBlackMarket, setShowBlackMarket] = useState(false);
  const [visibleBannerId, setVisibleBannerId] = useState<string | null>(null);

  const me = state.players.find((p) => p.id === state.myId);
  const isMyTurn = state.currentTurnPlayerId === state.myId && Boolean(me?.alive);
  const canDrawNow = isMyTurn && state.turnSubPhase === 'ACTION';

  // Show dramatic Bankruptcy/Survival banner briefly whenever lastBanner changes
  useEffect(() => {
    if (!state.lastBanner) return;
    setVisibleBannerId(state.lastBanner.id);
    const t = setTimeout(() => setVisibleBannerId(null), 4000);
    return () => clearTimeout(t);
  }, [state.lastBanner?.id]);

  // Clear inspected card if it's no longer in hand
  useEffect(() => {
    if (inspectedCard && !state.myHand.some((c) => c.id === inspectedCard.id)) {
      setInspectedCard(null);
    }
  }, [state.myHand, inspectedCard]);

  const handlePlayInspected = async () => {
    if (!inspectedCard) return;
    const card = inspectedCard;
    setInspectedCard(null);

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

  const inspectPlayability = inspectedCard
    ? getCardPlayability(inspectedCard, state, isMyTurn)
    : null;

  return (
    <div className="h-[100dvh] w-full bg-wallstreet-grid flex flex-col overflow-hidden relative">
      {/* Top App Header */}
      <header className="shrink-0 h-12 px-3 sm:px-4 border-b border-slate-800/90 bg-[#0D1322]/95 backdrop-blur flex items-center justify-between gap-2 z-30">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
            <TrendingDown className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-amber-200 truncate leading-tight">
              The Great Bankruptcy
            </div>
            <div className="text-[10px] text-slate-400 leading-tight">
              ห้อง <strong className="text-amber-300 tracking-wider">{state.roomCode}</strong>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenRulebook}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1"
            title="คู่มือการ์ด & กติกา"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">คู่มือการ์ด</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('ต้องการออกจากห้องนี้ใช่หรือไม่? (หากเกมยังไม่จบจะถือว่าสละสิทธิ์)')) {
                void onLeaveRoom();
              }
            }}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 border border-slate-700 text-slate-300 hover:text-rose-300"
            title="ออกจากห้อง"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Opponent Strip */}
      <OpponentStrip
        players={state.players}
        myId={state.myId}
        currentTurnPlayerId={state.currentTurnPlayerId}
        direction={state.direction}
        amIHost={Boolean(me?.isHost)}
        onEliminateDisconnected={onEliminateDisconnected}
      />

      {/* Dramatic Bankruptcy Elimination / Survival Banner */}
      {state.lastBanner && visibleBannerId === state.lastBanner.id && (
        <div className="fixed inset-x-0 top-28 z-40 px-4 flex justify-center pointer-events-none">
          <div
            className={[
              'px-5 py-3 rounded-2xl border-2 shadow-2xl flex items-center gap-3 animate-slide-up backdrop-blur-md',
              state.lastBanner.survived
                ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                : 'bg-red-950/95 border-red-500 text-red-100',
            ].join(' ')}
          >
            {state.lastBanner.survived ? (
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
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

      {/* Center Table */}
      <CenterTable
        state={state}
        isMyTurn={isMyTurn}
        canDrawNow={canDrawNow}
        onDraw={() => void onDraw()}
      />

      {/* Bottom Player Hand */}
      <PlayerHand
        state={state}
        isMyTurn={isMyTurn}
        canDrawNow={canDrawNow}
        onInspectCard={(card) => setInspectedCard(card)}
        onDraw={() => void onDraw()}
        onOpenBlackMarket={() => setShowBlackMarket(true)}
      />

      {/* Floating Action Window Overlay (5s Interrupt Timer) */}
      {state.turnSubPhase === 'ACTION_WINDOW' && state.actionWindow && (
        <ActionWindowOverlay
          actionWindow={state.actionWindow}
          serverTimeOffset={serverTimeOffset}
          myId={state.myId}
          myAlive={Boolean(me?.alive)}
          myHand={state.myHand}
          players={state.players}
          onPlayStop={(cardId) => onPlayCard(cardId)}
          onPlayBribeStop={(coinIds) => onBlackMarket('BM_5_STOP', coinIds)}
          onPlayMirror={(cardId, newTargetId) => onPlayCard(cardId, newTargetId)}
          onPass={onPassWindow}
        />
      )}

      {/* Card Inspect Modal */}
      {inspectedCard && inspectPlayability && (
        <CardInspectModal
          card={inspectedCard}
          canPlay={inspectPlayability.canPlay}
          disabledReason={inspectPlayability.disabledReason}
          extraHint={inspectPlayability.extraHint}
          onPlay={() => void handlePlayInspected()}
          onClose={() => setInspectedCard(null)}
        />
      )}

      {/* Target Selector Modal (for STEAL / FAVOR / MIMIC) */}
      {pendingTargetCard && (
        <TargetSelectorModal
          title={CARD_DEFINITIONS[pendingTargetCard.effectiveSkill].name}
          subtitle={
            pendingTargetCard.effectiveSkill === 'STEAL'
              ? 'เลือก CEO เป้าหมายเพื่อสุ่มหยิบการ์ดจากมือเขามา 1 ใบ'
              : 'เลือก CEO เป้าหมายเพื่อขอการ์ด 1 ใบ (เขาจะเป็นคนเลือกส่งให้คุณ)'
          }
          players={state.players}
          myId={state.myId}
          onSelect={async (targetId) => {
            const cardId = pendingTargetCard.card.id;
            setPendingTargetCard(null);
            await onPlayCard(cardId, targetId);
          }}
          onClose={() => setPendingTargetCard(null)}
        />
      )}

      {/* Black Market Modal */}
      {showBlackMarket && (
        <BlackMarketModal
          hand={state.myHand}
          players={state.players}
          myId={state.myId}
          isMyTurn={isMyTurn}
          isActionWindow={state.turnSubPhase === 'ACTION_WINDOW'}
          hasTycoonShield={Boolean(me?.hasTycoonShield)}
          onClose={() => setShowBlackMarket(false)}
          onConfirmDeal={onBlackMarket}
        />
      )}

      {/* See Future / Peek Modal (Only visible to the peeking player) */}
      {state.turnSubPhase === 'RESOLVING_SEE_FUTURE' && state.seeFuture && (
        <SeeFutureModal
          seeFuture={state.seeFuture}
          onConfirm={onFinishSeeFuture}
        />
      )}

      {/* Favor Give Card Modal (Only visible to the target player) */}
      {state.turnSubPhase === 'RESOLVING_FAVOR' &&
        state.pendingFavor &&
        state.pendingFavor.targetId === state.myId && (
          <FavorGiveModal
            favor={state.pendingFavor}
            myHand={state.myHand}
            onGiveCard={onRespondFavor}
          />
        )}

      {/* Defuse Modal (Only visible to the player who drew BANKRUPTCY) */}
      {state.turnSubPhase === 'RESOLVING_DEFUSE' &&
        state.pendingDefuse &&
        state.pendingDefuse.playerId === state.myId && (
          <DefuseModal defuse={state.pendingDefuse} onDefuse={onDefuse} />
        )}

      {/* Re-insert Bankruptcy Modal */}
      {state.turnSubPhase === 'RESOLVING_REINSERT' &&
        state.pendingReinsert &&
        state.pendingReinsert.playerId === state.myId && (
          <ReinsertModal
            reinsert={state.pendingReinsert}
            onReinsert={onReinsert}
          />
        )}
    </div>
  );
};
