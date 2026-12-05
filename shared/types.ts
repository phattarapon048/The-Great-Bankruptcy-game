export type GameMode = 'NORMAL' | 'HARDCORE';

export type RoomPhase = 'LOBBY' | 'PLAYING' | 'GAME_OVER';

export type TurnSubPhase =
  | 'ACTION'
  | 'ACTION_WINDOW'
  | 'RESOLVING_SEE_FUTURE'
  | 'RESOLVING_FAVOR'
  | 'RESOLVING_DEFUSE'
  | 'RESOLVING_REINSERT';

export type CardTier =
  | 'CRISIS'
  | 'DEFENSE'
  | 'COIN'
  | 'TIER_1'
  | 'TIER_2'
  | 'TIER_3';

export type CardType =
  // Group A: Crisis & Financial Resources
  | 'BANKRUPTCY'
  | 'BAILOUT'
  | 'COIN_1'
  | 'COIN_2'
  | 'COIN_3'
  // Group B: Tier 1 — Rare Skills
  | 'SEE_FUTURE'
  | 'DISCARD_ALL'
  | 'MIMIC'
  // Group C: Tier 2 — Uncommon Skills
  | 'SHUFFLE'
  | 'STEAL'
  | 'FAVOR'
  | 'DRAW_TWO'
  // Group D: Tier 3 — Common Skills
  | 'SKIP'
  | 'STOP'
  | 'REVERSE'
  | 'MIRROR'
  | 'BOTTOM_DRAW';

export type SkillCardType =
  | 'SEE_FUTURE'
  | 'DISCARD_ALL'
  | 'MIMIC'
  | 'SHUFFLE'
  | 'STEAL'
  | 'FAVOR'
  | 'DRAW_TWO'
  | 'SKIP'
  | 'STOP'
  | 'REVERSE'
  | 'MIRROR'
  | 'BOTTOM_DRAW';

export type BlackMarketDealType =
  | 'BM_4_STEAL'
  | 'BM_5_STOP'
  | 'BM_7_PEEK'
  | 'BM_9_LOCK'
  | 'BM_10_SHIELD';

export interface Card {
  id: string;
  type: CardType;
  tier: CardTier;
  name: string;
  subtitle: string;
  description: string;
  coinValue?: number;
}

export interface CardDefinition {
  type: CardType;
  tier: CardTier;
  count: number;
  name: string;
  subtitle: string;
  description: string;
  coinValue?: number;
}

export interface LastPlayedSkill {
  cardType: SkillCardType;
  effectiveType: SkillCardType | null;
  playedByName: string;
}

export type StackActionKind =
  | 'SKILL'
  | 'BM_4_STEAL'
  | 'STOP'
  | 'BM_5_STOP'
  | 'MIRROR';

export interface ActionStackItem {
  id: string;
  kind: StackActionKind;
  actorId: string;
  actorName: string;
  /** For SKILL items */
  skillType?: SkillCardType;
  /** Resolved skill type (for MIMIC, this is what it mimics; otherwise same as skillType) */
  effectiveSkillType?: SkillCardType | null;
  /** For DISCARD_ALL, captures the skill type played right before it */
  discardTargetSkillType?: SkillCardType | null;
  /** For single-target skills / BM_4_STEAL / DRAW_TWO */
  targetId?: string;
  targetName?: string;
  /** For MIRROR: new redirected target */
  newTargetId?: string;
  newTargetName?: string;
  /** Human-readable Thai summary */
  label: string;
}

export interface ActionWindowPublicState {
  stack: ActionStackItem[];
  expiresAt: number;
  durationMs: number;
  passedPlayerIds: string[];
  /** Computed preview: whether base action is currently canceled by odd STOP chain */
  isCurrentlyCanceled: boolean;
  /** Computed preview: who will currently be hit if mirrorable */
  currentEffectiveTargetId: string | null;
  currentEffectiveTargetName: string | null;
  /** Whether the base action can be mirrored */
  isMirrorable: boolean;
}

export interface PublicPlayer {
  id: string;
  name: string;
  isHost: boolean;
  alive: boolean;
  connected: boolean;
  handCount: number;
  hasTycoonShield: boolean;
  eliminatedAt?: number;
}

export interface GameLogEntry {
  id: string;
  timestamp: number;
  text: string;
  tone: 'info' | 'action' | 'warning' | 'danger' | 'success' | 'market';
}

export interface PendingSeeFutureState {
  playerId: string;
  canReorder: boolean;
  sourceLabel: string;
  cards: Card[];
}

export interface PendingFavorState {
  requesterId: string;
  requesterName: string;
  targetId: string;
  targetName: string;
}

export interface PendingDefuseState {
  playerId: string;
  playerName: string;
  hasBailoutCard: boolean;
  hasTycoonShield: boolean;
}

export interface PendingReinsertState {
  playerId: string;
  playerName: string;
  deckSize: number;
}

export interface BankruptcyBanner {
  id: string;
  playerId: string;
  playerName: string;
  survived: boolean;
  shieldUsed?: 'BAILOUT' | 'TYCOON_SHIELD';
  timestamp: number;
}

export interface ClientGameState {
  roomCode: string;
  phase: RoomPhase;
  mode: GameMode;
  turnSubPhase: TurnSubPhase;
  players: PublicPlayer[];
  myId: string;
  myHand: Card[];
  drawDeckCount: number;
  discardPileTop: Card | null;
  discardPileCount: number;
  lastPlayedSkill: LastPlayedSkill | null;
  currentTurnPlayerId: string | null;
  direction: 1 | -1;
  pendingDraws: number;
  actionWindow: ActionWindowPublicState | null;
  /** Only populated for the active player inspecting top 3 cards */
  seeFuture: PendingSeeFutureState | null;
  /** Public summary of who is peeking / choosing favor / defusing */
  pendingFavor: PendingFavorState | null;
  pendingDefuse: PendingDefuseState | null;
  pendingReinsert: PendingReinsertState | null;
  winnerId: string | null;
  winnerName: string | null;
  logs: GameLogEntry[];
  lastBanner: BankruptcyBanner | null;
  serverTime: number;
}

export interface SocketAck<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

export interface JoinRoomResult {
  roomCode: string;
  playerId: string;
  reconnectToken: string;
}
