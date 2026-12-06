export type GameMode = 'NORMAL' | 'HARDCORE';

export type RoomPhase = 'LOBBY' | 'DRAFTING' | 'PLAYING' | 'GAME_OVER';

export type CeoSkillMode = 'OFF' | 'PICK' | 'RANDOM';

export type MarketEventMode = 'OFF' | 'STANDARD' | 'CUSTOM' | 'SURPRISE';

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

export type TableThemeId =
  | 'wallstreet_vip'
  | 'crimson_royale'
  | 'obsidian_marble'
  | 'cyberpunk_2099'
  | 'sakura_yakuza'
  | 'christmas_gala';

export type DeckConfigMode = 'STANDARD' | 'AUTO' | 'CUSTOM';

export type AutoDeckStyle = 'BALANCED' | 'TURBO' | 'CHAOS' | 'TYCOON';

export type DeckCardCounts = Record<CardType, number>;

export interface RoomSettings {
  actionWindowSec: 3 | 5 | 8;
  /** 0 = disabled, otherwise 30 / 45 / 60 seconds */
  turnTimeoutSec: 0 | 30 | 45 | 60;
  tableTheme?: TableThemeId;
  enableMarketEvents?: boolean;
  marketEventMode?: MarketEventMode;
  /** Number of full table rounds (1-5) between events when marketEventMode === 'CUSTOM' */
  marketEventIntervalRounds?: number;
  ceoSkillMode?: CeoSkillMode;
  deckMode?: DeckConfigMode;
  autoDeckStyle?: AutoDeckStyle;
  customDeckCounts?: Partial<DeckCardCounts>;
}

export type MarketEventType =
  | 'TOM_YUM_CRASH'
  | 'BULL_MARKET'
  | 'STIMULUS_GRANT'
  | 'SEC_AUDIT'
  | 'BOARDROOM_COUP'
  | 'STOCK_DIVIDEND';

export interface MarketEventPublicState {
  id: string;
  type: MarketEventType;
  emoji: string;
  title: string;
  headline: string;
  detail: string;
  remainingTurns: number;
  totalTurns: number;
  isOngoingEffect: boolean;
  revealedPlayerName?: string;
  revealedCard?: Card;
  timestamp: number;
}

export interface PlayerStats {
  skillsPlayed: number;
  stopsPlayed: number;
  mirrorsPlayed: number;
  coinsSpent: number;
  bankruptciesDefused: number;
  cardsDrawn: number;
}

export interface MvpAward {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  playerId: string;
  playerName: string;
  avatarId: string;
  valueLabel: string;
}

export interface TableReaction {
  id: string;
  playerId: string;
  playerName: string;
  avatarId: string;
  emoji: string;
  phrase?: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  avatarId: string;
  text: string;
  timestamp: number;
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
  | 'MIRROR'
  | 'CEO_WOLF_BITE'
  | 'CEO_SHARK_TAKEOVER';

export interface ActionStackItem {
  id: string;
  kind: StackActionKind;
  actorId: string;
  actorName: string;
  skillType?: SkillCardType;
  effectiveSkillType?: SkillCardType | null;
  discardTargetSkillType?: SkillCardType | null;
  targetId?: string;
  targetName?: string;
  newTargetId?: string;
  newTargetName?: string;
  label: string;
}

export interface ActionWindowPublicState {
  stack: ActionStackItem[];
  expiresAt: number;
  durationMs: number;
  passedPlayerIds: string[];
  isCurrentlyCanceled: boolean;
  currentEffectiveTargetId: string | null;
  currentEffectiveTargetName: string | null;
  isMirrorable: boolean;
}

export interface PublicPlayer {
  id: string;
  name: string;
  avatarId: string;
  isHost: boolean;
  isBot: boolean;
  alive: boolean;
  connected: boolean;
  handCount: number;
  hasTycoonShield: boolean;
  winStreak: number;
  ceoSkillUsesLeft: number;
  /** Only populated when viewer has Eagle's passive vision! */
  visibleCoinsTotal?: number;
  eliminatedAt?: number;
  stats: PlayerStats;
}

export interface CeoSkillBanner {
  id: string;
  actorId: string;
  actorName: string;
  avatarId: string;
  skillName: string;
  detail: string;
  timestamp: number;
}

export interface PrivateCeoPeek {
  id: string;
  kind: 'EAGLE_TOP' | 'ALIEN_HAND';
  title: string;
  targetName?: string;
  cards: Card[];
  expiresAt: number;
}

export interface CeoDraftPublicState {
  expiresAt: number;
  myChoices: string[];
  myPickedAvatarId: string | null;
  readyCount: number;
  totalCount: number;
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
  settings: RoomSettings;
  turnSubPhase: TurnSubPhase;
  players: PublicPlayer[];
  myId: string;
  myHand: Card[];
  drawDeckCount: number;
  discardPileTop: Card | null;
  discardPileCount: number;
  lastPlayedSkill: LastPlayedSkill | null;
  currentTurnPlayerId: string | null;
  turnExpiresAt: number | null;
  direction: 1 | -1;
  pendingDraws: number;
  actionWindow: ActionWindowPublicState | null;
  seeFuture: PendingSeeFutureState | null;
  pendingFavor: PendingFavorState | null;
  pendingDefuse: PendingDefuseState | null;
  pendingReinsert: PendingReinsertState | null;
  winnerId: string | null;
  winnerName: string | null;
  mvpAwards: MvpAward[];
  logs: GameLogEntry[];
  chatMessages: ChatMessage[];
  lastBanner: BankruptcyBanner | null;
  activeMarketEvent: MarketEventPublicState | null;
  blackMarketDiscount: number;
  lastCeoSkillBanner: CeoSkillBanner | null;
  privateCeoPeek: PrivateCeoPeek | null;
  ceoDraft: CeoDraftPublicState | null;
  /** Only populated when viewer is Robot CEO (live bankruptcy draw probability 0-100) */
  bankruptcyRiskPct: number | null;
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
