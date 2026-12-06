import crypto from 'crypto';
import {
  ActionStackItem,
  ActionWindowPublicState,
  BankruptcyBanner,
  BlackMarketDealType,
  Card,
  CeoDraftPublicState,
  CeoSkillBanner,
  ChatMessage,
  ClientGameState,
  GameLogEntry,
  GameMode,
  JoinRoomResult,
  LastPlayedSkill,
  MarketEventMode,
  MarketEventPublicState,
  MarketEventType,
  MvpAward,
  PendingDefuseState,
  PendingFavorState,
  PendingReinsertState,
  PendingSeeFutureState,
  PlayerStats,
  PrivateCeoPeek,
  PublicPlayer,
  RoomPhase,
  RoomSettings,
  SkillCardType,
  TableReaction,
  TableThemeId,
  TurnSubPhase,
} from '../../shared/types';
import {
  ALL_CARD_TYPES,
  AUTO_DECK_STYLES,
  BLACK_MARKET_DEALS,
  BLOCKED_BY_DRAW_DEBT,
  CARD_DEFINITIONS,
  createDeckFromCounts,
  createFull124Deck,
  getCoinValue,
  isCoinCard,
  isSkillCard,
  MIRRORABLE_SKILL_TYPES,
  resolveEffectiveDeckCounts,
  TARGETED_SKILL_TYPES,
  validateDeckCounts,
} from '../../shared/cards';
import { BOT_PRESET_NAMES, CEO_AVATARS, getAvatarById, QUICK_TAUNTS } from '../../shared/avatars';
import { findExactCoinSubset } from '../../shared/coins';

export const ACTION_WINDOW_MS = 5000;
const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_LOGS = 60;
const MAX_CHAT = 50;

export interface ServerPlayer {
  id: string;
  reconnectToken: string;
  socketId: string | null;
  name: string;
  avatarId: string;
  isHost: boolean;
  isBot: boolean;
  alive: boolean;
  connected: boolean;
  hand: Card[];
  tycoonShieldCoins: Card[];
  winStreak: number;
  ceoSkillUsesLeft: number;
  privateCeoPeek: PrivateCeoPeek | null;
  eliminatedAt?: number;
  stats: PlayerStats;
}

interface InternalCeoDraft {
  expiresAt: number;
  choicesByPlayerId: Map<string, string[]>;
  pickedByPlayerId: Map<string, string>;
  timer: ReturnType<typeof setTimeout> | null;
}

interface InternalActionWindow {
  stack: ActionStackItem[];
  expiresAt: number;
  durationMs: number;
  passedPlayerIds: Set<string>;
  timer: ReturnType<typeof setTimeout> | null;
}

export interface RoomState {
  roomCode: string;
  phase: RoomPhase;
  mode: GameMode;
  settings: RoomSettings;
  turnSubPhase: TurnSubPhase;
  players: ServerPlayer[];
  drawDeck: Card[];
  discardPile: Card[];
  lastPlayedSkill: LastPlayedSkill | null;
  currentTurnPlayerId: string | null;
  turnExpiresAt: number | null;
  turnTimer: ReturnType<typeof setTimeout> | null;
  botTimer: ReturnType<typeof setTimeout> | null;
  botActionsThisTurn: number;
  botKnowsTopIsBankruptcy: boolean;
  direction: 1 | -1;
  pendingDraws: number;
  actionWindow: InternalActionWindow | null;
  seeFuture: PendingSeeFutureState | null;
  pendingFavor: PendingFavorState | null;
  pendingDefuse: PendingDefuseState | null;
  pendingReinsert: PendingReinsertState | null;
  pendingBankruptcyCard: Card | null;
  winnerId: string | null;
  winnerName: string | null;
  mvpAwards: MvpAward[];
  logs: GameLogEntry[];
  chatMessages: ChatMessage[];
  lastBanner: BankruptcyBanner | null;
  turnCount: number;
  turnsInCurrentRound: number;
  roundsSinceMarketEvent: number;
  surpriseTurnsUntilEvent: number;
  activeMarketEvent: MarketEventPublicState | null;
  lastMarketEventType: MarketEventType | null;
  lastCeoSkillBanner: CeoSkillBanner | null;
  ceoDraft: InternalCeoDraft | null;
  createdAt: number;
}

export type BroadcastFn = (roomCode: string) => void;
export type ReactionBroadcastFn = (roomCode: string, reaction: TableReaction) => void;

function createEmptyStats(): PlayerStats {
  return {
    skillsPlayed: 0,
    stopsPlayed: 0,
    mirrorsPlayed: 0,
    coinsSpent: 0,
    bankruptciesDefused: 0,
    cardsDrawn: 0,
  };
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function makeId(prefix = 'id'): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export function evaluateActionStack(stack: ActionStackItem[]): {
  canceled: boolean[];
  isBaseCanceled: boolean;
  isMirrorable: boolean;
  effectiveTargetId: string | null;
  effectiveTargetName: string | null;
} {
  const canceled = new Array<boolean>(stack.length).fill(false);
  for (let i = stack.length - 1; i >= 1; i--) {
    const item = stack[i];
    if ((item.kind === 'STOP' || item.kind === 'BM_5_STOP') && !canceled[i]) {
      canceled[i - 1] = true;
    }
  }

  const base = stack[0];
  const isBaseCanceled = canceled[0] ?? false;

  const isMirrorable =
    base.kind === 'BM_4_STEAL' ||
    base.kind === 'CEO_SHARK_TAKEOVER' ||
    base.kind === 'CEO_WOLF_BITE' ||
    (base.kind === 'SKILL' &&
      base.effectiveSkillType != null &&
      MIRRORABLE_SKILL_TYPES.has(base.effectiveSkillType));

  let effectiveTargetId = base.targetId ?? null;
  let effectiveTargetName = base.targetName ?? null;

  if (!isBaseCanceled && isMirrorable) {
    for (let i = 1; i < stack.length; i++) {
      if (stack[i].kind === 'MIRROR' && !canceled[i] && stack[i].newTargetId) {
        effectiveTargetId = stack[i].newTargetId!;
        effectiveTargetName = stack[i].newTargetName ?? null;
      }
    }
  }

  return {
    canceled,
    isBaseCanceled,
    isMirrorable,
    effectiveTargetId,
    effectiveTargetName,
  };
}

export class GameEngine {
  private rooms = new Map<string, RoomState>();
  private socketIndex = new Map<string, { roomCode: string; playerId: string }>();
  private onBroadcast: BroadcastFn;
  private onReaction?: ReactionBroadcastFn;
  private defaultActionWindowMs: number;
  private enableAutoTimers: boolean;

  constructor(
    onBroadcast: BroadcastFn,
    actionWindowMs = ACTION_WINDOW_MS,
    options?: { onReaction?: ReactionBroadcastFn; enableAutoTimers?: boolean }
  ) {
    this.onBroadcast = onBroadcast;
    this.onReaction = options?.onReaction;
    this.defaultActionWindowMs = actionWindowMs;
    this.enableAutoTimers = options?.enableAutoTimers ?? true;
  }

  public getRoom(roomCode: string): RoomState | undefined {
    return this.rooms.get(roomCode.toUpperCase());
  }

  public getSocketMembership(
    socketId: string
  ): { roomCode: string; playerId: string } | undefined {
    return this.socketIndex.get(socketId);
  }

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 200; attempt++) {
      let code = '';
      for (let i = 0; i < 4; i++) {
        code += ROOM_CODE_CHARS[crypto.randomInt(0, ROOM_CODE_CHARS.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    throw new Error('ไม่สามารถสร้างรหัสห้องได้ กรุณาลองใหม่');
  }

  private pickRandomAvatar(usedIds?: Set<string>): string {
    const unused = usedIds
      ? CEO_AVATARS.filter((a) => !usedIds.has(a.id))
      : CEO_AVATARS;
    const pool = unused.length > 0 ? unused : CEO_AVATARS;
    return pool[crypto.randomInt(0, pool.length)].id;
  }

  private addLog(
    room: RoomState,
    text: string,
    tone: GameLogEntry['tone'] = 'info'
  ): void {
    room.logs.push({
      id: makeId('log'),
      timestamp: Date.now(),
      text,
      tone,
    });
    if (room.logs.length > MAX_LOGS) {
      room.logs.splice(0, room.logs.length - MAX_LOGS);
    }
  }

  private getAlivePlayers(room: RoomState): ServerPlayer[] {
    return room.players.filter((p) => p.alive);
  }

  private getPlayer(room: RoomState, playerId: string): ServerPlayer | undefined {
    return room.players.find((p) => p.id === playerId);
  }

  private getNextAlivePlayer(
    room: RoomState,
    fromPlayerId: string,
    dir?: 1 | -1
  ): ServerPlayer | null {
    const useDir = dir ?? room.direction;
    const total = room.players.length;
    if (total === 0) return null;

    const startIdx = room.players.findIndex((p) => p.id === fromPlayerId);
    if (startIdx === -1) {
      return room.players.find((p) => p.alive) ?? null;
    }

    for (let step = 1; step <= total; step++) {
      const idx = (startIdx + step * useDir + total * 10) % total;
      if (room.players[idx].alive) {
        return room.players[idx];
      }
    }
    return null;
  }

  private clearActionWindowTimer(room: RoomState): void {
    if (room.actionWindow?.timer) {
      clearTimeout(room.actionWindow.timer);
      room.actionWindow.timer = null;
    }
  }

  private clearTurnTimer(room: RoomState): void {
    if (room.turnTimer) {
      clearTimeout(room.turnTimer);
      room.turnTimer = null;
    }
    room.turnExpiresAt = null;
  }

  private clearBotTimer(room: RoomState): void {
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
  }

  private clearAllTimers(room: RoomState): void {
    this.clearActionWindowTimer(room);
    this.clearTurnTimer(room);
    this.clearBotTimer(room);
    if (room.ceoDraft?.timer) {
      clearTimeout(room.ceoDraft.timer);
      room.ceoDraft.timer = null;
    }
  }

  private syncAndBroadcast(room: RoomState): void {
    if (this.enableAutoTimers && room.phase === 'PLAYING') {
      this.refreshTurnTimer(room);
      this.scheduleBotStep(room);
    } else {
      this.clearTurnTimer(room);
      this.clearBotTimer(room);
    }
    this.onBroadcast(room.roomCode);
  }

  private getActionWindowDurationMs(room: RoomState): number {
    if (room.settings?.actionWindowSec) {
      return room.settings.actionWindowSec * 1000;
    }
    return this.defaultActionWindowMs;
  }

  private refreshTurnTimer(room: RoomState): void {
    this.clearTurnTimer(room);
    if (room.phase !== 'PLAYING') return;
    if (room.turnSubPhase === 'ACTION_WINDOW') return;
    const timeoutSec = room.settings.turnTimeoutSec;
    if (!timeoutSec || timeoutSec <= 0) return;

    // Identify whose decision we are waiting on
    const activePlayerId = this.getBlockingPlayerId(room);
    if (!activePlayerId) return;
    const activePlayer = this.getPlayer(room, activePlayerId);
    if (!activePlayer || activePlayer.isBot) return; // bots act immediately via botTimer

    const durationMs = timeoutSec * 1000;
    room.turnExpiresAt = Date.now() + durationMs;
    const code = room.roomCode;
    const subPhaseSnapshot = room.turnSubPhase;

    room.turnTimer = setTimeout(() => {
      const r = this.rooms.get(code);
      if (!r || r.phase !== 'PLAYING' || r.turnSubPhase !== subPhaseSnapshot) return;
      const blockerId = this.getBlockingPlayerId(r);
      if (!blockerId || blockerId !== activePlayerId) return;
      const p = this.getPlayer(r, blockerId);
      if (!p || !p.alive) return;

      this.addLog(
        r,
        `⏰ CEO ${p.name} หมดเวลาตัดสินใจ (AFK) — ระบบดำเนินการให้อัตโนมัติ!`,
        'warning'
      );

      try {
        if (r.turnSubPhase === 'ACTION') {
          this.drawCard(code, p.id);
        } else if (r.turnSubPhase === 'RESOLVING_SEE_FUTURE') {
          this.finishSeeFuture(code, p.id);
        } else if (r.turnSubPhase === 'RESOLVING_FAVOR') {
          const fallbackCard = this.pickLeastValuableCard(p.hand);
          if (fallbackCard) {
            this.respondFavor(code, p.id, fallbackCard.id);
          }
        } else if (r.turnSubPhase === 'RESOLVING_DEFUSE' && r.pendingDefuse) {
          const shield = r.pendingDefuse.hasBailoutCard ? 'BAILOUT' : 'TYCOON_SHIELD';
          this.chooseDefuse(code, p.id, shield);
        } else if (r.turnSubPhase === 'RESOLVING_REINSERT') {
          this.reinsertBankruptcy(code, p.id, 'RANDOM');
        }
      } catch {
        // Ignore if state changed concurrently
      }
    }, durationMs);
  }

  private getBlockingPlayerId(room: RoomState): string | null {
    switch (room.turnSubPhase) {
      case 'ACTION':
        return room.currentTurnPlayerId;
      case 'RESOLVING_SEE_FUTURE':
        return room.seeFuture?.playerId ?? null;
      case 'RESOLVING_FAVOR':
        return room.pendingFavor?.targetId ?? null;
      case 'RESOLVING_DEFUSE':
        return room.pendingDefuse?.playerId ?? null;
      case 'RESOLVING_REINSERT':
        return room.pendingReinsert?.playerId ?? null;
      default:
        return null;
    }
  }

  public createRoom(
    playerName: string,
    socketId: string,
    avatarId?: string
  ): JoinRoomResult {
    const cleanName = playerName.trim().slice(0, 20);
    if (!cleanName) throw new Error('กรุณากรอกชื่อ CEO ของคุณ');

    const roomCode = this.generateRoomCode();
    const chosenAvatar =
      avatarId && CEO_AVATARS.some((a) => a.id === avatarId)
        ? avatarId
        : this.pickRandomAvatar();

    const player: ServerPlayer = {
      id: makeId('ceo'),
      reconnectToken: makeId('tok'),
      socketId,
      name: cleanName,
      avatarId: chosenAvatar,
      isHost: true,
      isBot: false,
      alive: true,
      connected: true,
      hand: [],
      tycoonShieldCoins: [],
      winStreak: 0,
      ceoSkillUsesLeft: 0,
      privateCeoPeek: null,
      stats: createEmptyStats(),
    };

    const room: RoomState = {
      roomCode,
      phase: 'LOBBY',
      mode: 'NORMAL',
      settings: {
        actionWindowSec: 5,
        turnTimeoutSec: 45,
        tableTheme: 'wallstreet_vip',
        enableMarketEvents: true,
        marketEventMode: 'STANDARD',
        marketEventIntervalRounds: 2,
        ceoSkillMode: 'OFF',
        deckMode: 'STANDARD',
        autoDeckStyle: 'BALANCED',
      },
      turnSubPhase: 'ACTION',
      players: [player],
      drawDeck: [],
      discardPile: [],
      lastPlayedSkill: null,
      currentTurnPlayerId: null,
      turnExpiresAt: null,
      turnTimer: null,
      botTimer: null,
      botActionsThisTurn: 0,
      botKnowsTopIsBankruptcy: false,
      direction: 1,
      pendingDraws: 0,
      actionWindow: null,
      seeFuture: null,
      pendingFavor: null,
      pendingDefuse: null,
      pendingReinsert: null,
      pendingBankruptcyCard: null,
      winnerId: null,
      winnerName: null,
      mvpAwards: [],
      logs: [],
      chatMessages: [],
      lastBanner: null,
      turnCount: 0,
      turnsInCurrentRound: 0,
      roundsSinceMarketEvent: 0,
      surpriseTurnsUntilEvent: 0,
      activeMarketEvent: null,
      lastMarketEventType: null,
      lastCeoSkillBanner: null,
      ceoDraft: null,
      createdAt: Date.now(),
    };

    this.addLog(room, `🏢 CEO ${cleanName} เปิดห้องประชุม #${roomCode}`, 'info');
    this.rooms.set(roomCode, room);
    this.socketIndex.set(socketId, { roomCode, playerId: player.id });
    this.syncAndBroadcast(room);

    return {
      roomCode,
      playerId: player.id,
      reconnectToken: player.reconnectToken,
    };
  }

  public joinRoom(
    roomCodeRaw: string,
    playerName: string,
    socketId: string,
    avatarId?: string
  ): JoinRoomResult {
    const roomCode = roomCodeRaw.trim().toUpperCase();
    const cleanName = playerName.trim().slice(0, 20);
    if (!cleanName) throw new Error('กรุณากรอกชื่อ CEO ของคุณ');
    if (roomCode.length !== 4) throw new Error('รหัสห้องต้องเป็นตัวอักษร 4 หลัก');

    const room = this.rooms.get(roomCode);
    if (!room) throw new Error(`ไม่พบห้องรหัส "${roomCode}"`);
    if (room.phase !== 'LOBBY')
      throw new Error('เกมในห้องนี้เริ่มไปแล้ว ไม่สามารถเข้าร่วมได้');
    if (room.players.length >= 10)
      throw new Error('ห้องเต็มแล้ว (รองรับสูงสุด 10 CEO)');

    const dupName = room.players.some(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    const finalName = dupName
      ? `${cleanName} #${room.players.length + 1}`
      : cleanName;

    const usedAvatars = new Set(room.players.map((p) => p.avatarId));
    const chosenAvatar =
      avatarId && CEO_AVATARS.some((a) => a.id === avatarId)
        ? avatarId
        : this.pickRandomAvatar(usedAvatars);

    const player: ServerPlayer = {
      id: makeId('ceo'),
      reconnectToken: makeId('tok'),
      socketId,
      name: finalName,
      avatarId: chosenAvatar,
      isHost: false,
      isBot: false,
      alive: true,
      connected: true,
      hand: [],
      tycoonShieldCoins: [],
      winStreak: 0,
      ceoSkillUsesLeft: 0,
      privateCeoPeek: null,
      stats: createEmptyStats(),
    };

    room.players.push(player);
    this.socketIndex.set(socketId, { roomCode, playerId: player.id });
    this.addLog(room, `💼 CEO ${finalName} เข้าร่วมห้องประชุม`, 'info');
    this.syncAndBroadcast(room);

    return {
      roomCode,
      playerId: player.id,
      reconnectToken: player.reconnectToken,
    };
  }

  public addBot(roomCode: string, hostId: string): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) throw new Error('เฉพาะ Host เท่านั้นที่เพิ่มบอทได้');
    if (room.phase !== 'LOBBY') throw new Error('เพิ่มบอทได้เฉพาะในหน้าล็อบบี้เท่านั้น');
    if (room.players.length >= 10) throw new Error('ห้องเต็มแล้ว (สูงสุด 10 CEO)');

    const usedNames = new Set(room.players.map((p) => p.name));
    const availableNames = BOT_PRESET_NAMES.filter((n) => !usedNames.has(n));
    const botName =
      availableNames.length > 0
        ? availableNames[crypto.randomInt(0, availableNames.length)]
        : `บอท CEO #${room.players.length + 1}`;

    const usedAvatars = new Set(room.players.map((p) => p.avatarId));
    const bot: ServerPlayer = {
      id: makeId('bot'),
      reconnectToken: makeId('btok'),
      socketId: null,
      name: botName,
      avatarId: this.pickRandomAvatar(usedAvatars),
      isHost: false,
      isBot: true,
      alive: true,
      connected: true,
      hand: [],
      tycoonShieldCoins: [],
      winStreak: 0,
      ceoSkillUsesLeft: 0,
      privateCeoPeek: null,
      stats: createEmptyStats(),
    };

    room.players.push(bot);
    this.addLog(room, `🤖 ${botName} (AI CEO) เข้าร่วมโต๊ะประชุม!`, 'info');
    this.syncAndBroadcast(room);
  }

  public setAvatar(roomCode: string, playerId: string, avatarId: string): void {
    const room = this.requireRoom(roomCode);
    const player = this.requirePlayer(room, playerId);
    if (!CEO_AVATARS.some((a) => a.id === avatarId)) {
      throw new Error('ไม่พบ Avatar นี้');
    }
    player.avatarId = avatarId;
    this.syncAndBroadcast(room);
  }

  public updateSettings(
    roomCode: string,
    hostId: string,
    partial: Partial<RoomSettings>
  ): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) throw new Error('เฉพาะ Host เท่านั้นที่ปรับตั้งค่าห้องได้');
    if (room.phase !== 'LOBBY') throw new Error('ปรับตั้งค่าได้เฉพาะในหน้าล็อบบี้');

    let deckChanged = false;
    if (
      partial.actionWindowSec !== undefined &&
      [3, 5, 8].includes(partial.actionWindowSec)
    ) {
      room.settings.actionWindowSec = partial.actionWindowSec;
    }
    if (
      partial.turnTimeoutSec !== undefined &&
      [0, 30, 45, 60].includes(partial.turnTimeoutSec)
    ) {
      room.settings.turnTimeoutSec = partial.turnTimeoutSec;
    }
    if (typeof partial.enableMarketEvents === 'boolean') {
      room.settings.enableMarketEvents = partial.enableMarketEvents;
      if (partial.marketEventMode === undefined) {
        room.settings.marketEventMode = partial.enableMarketEvents
          ? 'STANDARD'
          : 'OFF';
      }
    }
    if (
      partial.marketEventMode !== undefined &&
      ['OFF', 'STANDARD', 'CUSTOM', 'SURPRISE'].includes(partial.marketEventMode)
    ) {
      room.settings.marketEventMode = partial.marketEventMode;
      room.settings.enableMarketEvents = partial.marketEventMode !== 'OFF';
    }
    if (
      typeof partial.marketEventIntervalRounds === 'number' &&
      Number.isFinite(partial.marketEventIntervalRounds)
    ) {
      room.settings.marketEventIntervalRounds = Math.max(
        1,
        Math.min(5, Math.floor(partial.marketEventIntervalRounds))
      );
    }
    if (
      partial.ceoSkillMode !== undefined &&
      ['OFF', 'PICK', 'RANDOM'].includes(partial.ceoSkillMode)
    ) {
      room.settings.ceoSkillMode = partial.ceoSkillMode;
    }
    if (
      partial.tableTheme !== undefined &&
      [
        'wallstreet_vip',
        'crimson_royale',
        'obsidian_marble',
        'cyberpunk_2099',
        'sakura_yakuza',
        'christmas_gala',
      ].includes(partial.tableTheme)
    ) {
      room.settings.tableTheme = partial.tableTheme;
    }
    if (
      partial.deckMode !== undefined &&
      ['STANDARD', 'AUTO', 'CUSTOM'].includes(partial.deckMode)
    ) {
      room.settings.deckMode = partial.deckMode;
      deckChanged = true;
    }
    if (
      partial.autoDeckStyle !== undefined &&
      ['BALANCED', 'TURBO', 'CHAOS', 'TYCOON'].includes(partial.autoDeckStyle)
    ) {
      room.settings.autoDeckStyle = partial.autoDeckStyle;
      deckChanged = true;
    }
    if (partial.customDeckCounts !== undefined) {
      const sanitized: Partial<Record<(typeof ALL_CARD_TYPES)[number], number>> = {};
      for (const type of ALL_CARD_TYPES) {
        const raw = partial.customDeckCounts[type];
        if (typeof raw === 'number' && Number.isFinite(raw)) {
          sanitized[type] = Math.max(0, Math.min(30, Math.floor(raw)));
        }
      }
      room.settings.customDeckCounts = sanitized;
      deckChanged = true;
    }

    if (deckChanged) {
      const dm = room.settings.deckMode ?? 'STANDARD';
      const styleInfo = AUTO_DECK_STYLES.find(
        (s) => s.id === (room.settings.autoDeckStyle ?? 'BALANCED')
      );
      const label =
        dm === 'STANDARD'
          ? 'มาตรฐาน 124 ใบ'
          : dm === 'AUTO'
            ? `คำนวณอัตโนมัติ (${styleInfo?.emoji ?? '⚡'} ${styleInfo?.name ?? 'สมดุล'})`
            : 'ปรับแต่งจำนวนการ์ดเอง';
      this.addLog(room, `🃏 Host ตั้งค่ากองการ์ด: ${label}`, 'info');
    } else {
      this.addLog(
        room,
        `⚙️ ตั้งค่าห้อง: Action Window ${room.settings.actionWindowSec} วิ | เวลาเทิร์น ${
          room.settings.turnTimeoutSec === 0
            ? 'ไม่จำกัด'
            : `${room.settings.turnTimeoutSec} วิ`
        }`,
        'info'
      );
    }
    this.syncAndBroadcast(room);
  }

  public setRoomTheme(
    roomCode: string,
    hostId: string,
    themeId: TableThemeId
  ): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) {
      throw new Error('เฉพาะหัวห้อง (Host) เท่านั้นที่เปลี่ยนธีมห้องได้');
    }
    const validThemes: TableThemeId[] = [
      'wallstreet_vip',
      'crimson_royale',
      'obsidian_marble',
      'cyberpunk_2099',
      'sakura_yakuza',
      'christmas_gala',
    ];
    if (!validThemes.includes(themeId)) {
      throw new Error('ไม่พบธีมที่เลือก');
    }
    room.settings.tableTheme = themeId;
    this.addLog(room, `🎨 หัวห้องเปลี่ยนธีมโต๊ะให้ทุกคนในห้องแล้ว`, 'info');
    this.onBroadcast(room.roomCode);
  }

  public sendChat(roomCode: string, playerId: string, textRaw: string): void {
    const room = this.requireRoom(roomCode);
    const player = this.requirePlayer(room, playerId);
    const text = textRaw.trim().slice(0, 140);
    if (!text) return;

    room.chatMessages.push({
      id: makeId('msg'),
      playerId: player.id,
      playerName: player.name,
      avatarId: player.avatarId,
      text,
      timestamp: Date.now(),
    });
    if (room.chatMessages.length > MAX_CHAT) {
      room.chatMessages.splice(0, room.chatMessages.length - MAX_CHAT);
    }
    this.onBroadcast(room.roomCode);
  }

  public sendReaction(
    roomCode: string,
    playerId: string,
    emoji: string,
    phrase?: string
  ): void {
    const room = this.requireRoom(roomCode);
    const player = this.requirePlayer(room, playerId);
    const cleanEmoji = emoji.trim().slice(0, 8);
    if (!cleanEmoji) return;

    const reaction: TableReaction = {
      id: makeId('rxn'),
      playerId: player.id,
      playerName: player.name,
      avatarId: player.avatarId,
      emoji: cleanEmoji,
      phrase: phrase ? phrase.trim().slice(0, 40) : undefined,
      timestamp: Date.now(),
    };
    this.onReaction?.(room.roomCode, reaction);
  }

  public reconnectPlayer(
    roomCodeRaw: string,
    reconnectToken: string,
    socketId: string
  ): JoinRoomResult {
    const roomCode = roomCodeRaw.trim().toUpperCase();
    const room = this.rooms.get(roomCode);
    if (!room) throw new Error('ไม่พบห้องนี้แล้ว');

    const player = room.players.find(
      (p) => !p.isBot && p.reconnectToken === reconnectToken
    );
    if (!player) throw new Error('เซสชันหมดอายุหรือไม่พบข้อมูลผู้เล่น');

    if (player.socketId && player.socketId !== socketId) {
      this.socketIndex.delete(player.socketId);
    }

    player.socketId = socketId;
    player.connected = true;
    this.socketIndex.set(socketId, { roomCode, playerId: player.id });
    this.addLog(room, `🔌 CEO ${player.name} กลับเข้าสู่ห้องประชุมแล้ว`, 'success');
    this.onBroadcast(roomCode);

    return {
      roomCode,
      playerId: player.id,
      reconnectToken: player.reconnectToken,
    };
  }

  public handleDisconnect(socketId: string): void {
    const membership = this.socketIndex.get(socketId);
    if (!membership) return;
    this.socketIndex.delete(socketId);

    const room = this.rooms.get(membership.roomCode);
    if (!room) return;

    const player = this.getPlayer(room, membership.playerId);
    if (!player) return;

    if (player.socketId === socketId) {
      player.socketId = null;
      player.connected = false;
    }

    this.addLog(
      room,
      room.phase === 'LOBBY'
        ? `⚠️ CEO ${player.name} หลุดการเชื่อมต่อ`
        : `⚠️ CEO ${player.name} ขาดการเชื่อมต่อชั่วคราว (รีเฟรชเพื่อกลับมาได้)`,
      'warning'
    );
    this.ensureConnectedHost(room);

    const hasConnectedHuman = room.players.some((p) => !p.isBot && p.connected);
    if (!hasConnectedHuman) {
      setTimeout(() => {
        const current = this.rooms.get(room.roomCode);
        if (current && !current.players.some((p) => !p.isBot && p.connected)) {
          this.clearAllTimers(current);
          this.rooms.delete(room.roomCode);
        }
      }, 120_000);
    }

    this.onBroadcast(room.roomCode);
  }

  public leaveRoom(socketId: string): void {
    const membership = this.socketIndex.get(socketId);
    if (!membership) return;
    this.socketIndex.delete(socketId);

    const room = this.rooms.get(membership.roomCode);
    if (!room) return;

    const idx = room.players.findIndex((p) => p.id === membership.playerId);
    if (idx === -1) return;
    const player = room.players[idx];

    if (room.phase === 'LOBBY' || room.phase === 'GAME_OVER') {
      room.players.splice(idx, 1);
      this.addLog(room, `🚪 CEO ${player.name} ออกจากห้องประชุม`, 'info');
      const hasHuman = room.players.some((p) => !p.isBot);
      if (!hasHuman) {
        this.clearAllTimers(room);
        this.rooms.delete(room.roomCode);
        return;
      }
      this.ensureConnectedHost(room);
      this.onBroadcast(room.roomCode);
      return;
    }

    player.connected = false;
    player.socketId = null;
    if (player.alive) {
      this.forceEliminatePlayer(room, player, 'ลาออกจากบริษัทกลางคัน (ออกจากห้อง)');
    }
    this.ensureConnectedHost(room);
    this.syncAndBroadcast(room);
  }

  private ensureConnectedHost(room: RoomState): void {
    const currentHost = room.players.find((p) => p.isHost && !p.isBot);
    if (currentHost && currentHost.connected) return;
    const candidate =
      room.players.find((p) => !p.isBot && p.connected) ??
      room.players.find((p) => !p.isBot);
    if (!candidate) return;
    for (const p of room.players) {
      p.isHost = p.id === candidate.id;
    }
  }

  public setGameMode(roomCode: string, playerId: string, mode: GameMode): void {
    const room = this.requireRoom(roomCode);
    const player = this.requirePlayer(room, playerId);
    if (!player.isHost) throw new Error('เฉพาะ Host เท่านั้นที่เปลี่ยนโหมดเกมได้');
    if (room.phase !== 'LOBBY')
      throw new Error('เปลี่ยนโหมดได้เฉพาะตอนอยู่ในล็อบบี้เท่านั้น');

    room.mode = mode;
    this.addLog(
      room,
      `⚙️ Host เปลี่ยนโหมดเป็น ${
        mode === 'NORMAL'
          ? 'โหมดปกติ (Normal)'
          : 'โหมดฮาร์ดคอร์ (Hardcore — ล้มละลาย 9 ใบ!)'
      }`,
      'info'
    );
    this.onBroadcast(room.roomCode);
  }

  public kickDisconnectedInLobby(
    roomCode: string,
    hostId: string,
    targetId: string
  ): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) throw new Error('เฉพาะ Host เท่านั้น');
    if (hostId === targetId) throw new Error('ไม่สามารถเตะตัวเองได้');

    const target = this.requirePlayer(room, targetId);
    if (room.phase === 'LOBBY') {
      room.players = room.players.filter((p) => p.id !== targetId);
      if (target.socketId) this.socketIndex.delete(target.socketId);
      this.addLog(
        room,
        target.isBot
          ? `🤖 Host นำ ${target.name} ออกจากโต๊ะ`
          : `🚫 Host เชิญ CEO ${target.name} ออกจากห้อง`,
        'warning'
      );
      this.onBroadcast(room.roomCode);
      return;
    }

    if (room.phase === 'PLAYING' && !target.connected && target.alive) {
      this.forceEliminatePlayer(room, target, 'ขาดการเชื่อมต่อและถูก Host ตัดสิทธิ์');
      this.syncAndBroadcast(room);
    }
  }

  private isCeoSkillsActive(room: RoomState): boolean {
    return Boolean(
      room.settings.ceoSkillMode && room.settings.ceoSkillMode !== 'OFF'
    );
  }

  private getEffectiveBlackMarketCost(
    room: RoomState,
    player: ServerPlayer,
    dealType: BlackMarketDealType
  ): number {
    const dealDef = BLACK_MARKET_DEALS.find((d) => d.id === dealType);
    const baseCost = dealDef?.cost ?? 0;
    let discount = this.getBlackMarketDiscount(room);
    if (this.isCeoSkillsActive(room)) {
      if (player.avatarId === 'fox' && dealType === 'BM_5_STOP') {
        discount += 1; // Fox: 5฿ -> 4฿ permanently
      }
      if (player.avatarId === 'dragon' && dealType === 'BM_10_SHIELD') {
        discount += 2; // Dragon: 10฿ -> 8฿ permanently
      }
    }
    return Math.max(1, baseCost - discount);
  }

  private emitCeoSkillBanner(
    room: RoomState,
    actor: ServerPlayer,
    skillName: string,
    detail: string
  ): void {
    room.lastCeoSkillBanner = {
      id: makeId('csb'),
      actorId: actor.id,
      actorName: actor.name,
      avatarId: actor.avatarId,
      skillName,
      detail,
      timestamp: Date.now(),
    };
  }

  public startGame(roomCode: string, hostId: string): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) throw new Error('เฉพาะ Host เท่านั้นที่เริ่มเกมได้');
    if (room.phase === 'PLAYING' || room.phase === 'DRAFTING') {
      throw new Error('เกมกำลังดำเนินอยู่แล้ว');
    }

    room.players = room.players.filter((p) => p.connected || p.isBot);
    this.ensureConnectedHost(room);

    const n = room.players.length;
    if (n < 2 || n > 10) {
      throw new Error('ต้องมี CEO (รวมบอท) ระหว่าง 2 ถึง 10 คนเพื่อเริ่มเกม');
    }

    this.clearAllTimers(room);
    room.ceoDraft = null;
    room.lastCeoSkillBanner = null;

    // Random CEO Mode: <=5 players get a 15-sec 2-Choose-1 unique Draft! 6-10 get 1 unique random CEO!
    if (room.settings.ceoSkillMode === 'RANDOM') {
      const shuffledAvatars = shuffleInPlace(CEO_AVATARS.map((a) => a.id));
      if (n <= 5) {
        const choicesByPlayerId = new Map<string, string[]>();
        const pickedByPlayerId = new Map<string, string>();
        let cursor = 0;

        for (const p of room.players) {
          const pair = [shuffledAvatars[cursor], shuffledAvatars[cursor + 1]];
          cursor += 2;
          choicesByPlayerId.set(p.id, pair);
          if (p.isBot) {
            const botPick = pair[crypto.randomInt(0, pair.length)];
            pickedByPlayerId.set(p.id, botPick);
            p.avatarId = botPick;
          }
        }

        const draftDurationMs = 15_000;
        room.phase = 'DRAFTING';
        room.ceoDraft = {
          expiresAt: Date.now() + draftDurationMs,
          choicesByPlayerId,
          pickedByPlayerId,
          timer: this.enableAutoTimers
            ? setTimeout(() => {
                this.autoCompleteCeoDraft(room.roomCode);
              }, draftDurationMs)
            : null,
        };

        this.addLog(
          room,
          `🎲 สุ่มแจกตัวละคร CEO คนละ 2 ตัว! เลือกตัวที่ต้องการภายใน 15 วินาที...`,
          'info'
        );
        this.onBroadcast(room.roomCode);
        return;
      } else {
        // 6-10 players: 1 unique random CEO each immediately
        room.players.forEach((p, idx) => {
          p.avatarId = shuffledAvatars[idx % shuffledAvatars.length];
        });
      }
    }

    this.finalizeAndDealGame(room);
  }

  public pickDraftCeo(roomCode: string, playerId: string, avatarId: string): void {
    const room = this.requireRoom(roomCode);
    if (room.phase !== 'DRAFTING' || !room.ceoDraft) {
      throw new Error('ไม่ได้อยู่ในขั้นตอนเลือกตัวละครสุ่ม');
    }
    const player = this.requirePlayer(room, playerId);
    const choices = room.ceoDraft.choicesByPlayerId.get(player.id);
    if (!choices || !choices.includes(avatarId)) {
      throw new Error('ตัวละครนี้ไม่ได้อยู่ในตัวเลือกที่สุ่มให้คุณ');
    }

    room.ceoDraft.pickedByPlayerId.set(player.id, avatarId);
    player.avatarId = avatarId;

    const allPicked = room.players.every((p) =>
      room.ceoDraft!.pickedByPlayerId.has(p.id)
    );
    if (allPicked) {
      if (room.ceoDraft.timer) {
        clearTimeout(room.ceoDraft.timer);
        room.ceoDraft.timer = null;
      }
      room.ceoDraft = null;
      this.finalizeAndDealGame(room);
      return;
    }

    this.onBroadcast(room.roomCode);
  }

  private autoCompleteCeoDraft(roomCode: string): void {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'DRAFTING' || !room.ceoDraft) return;
    if (room.ceoDraft.timer) {
      clearTimeout(room.ceoDraft.timer);
      room.ceoDraft.timer = null;
    }
    for (const p of room.players) {
      if (!room.ceoDraft.pickedByPlayerId.has(p.id)) {
        const choices = room.ceoDraft.choicesByPlayerId.get(p.id);
        if (choices && choices.length > 0) {
          p.avatarId = choices[0];
        }
      }
    }
    room.ceoDraft = null;
    this.finalizeAndDealGame(room);
  }

  private finalizeAndDealGame(room: RoomState): void {
    const n = room.players.length;
    const deckMode = room.settings.deckMode ?? 'STANDARD';
    let finalDrawDeck: Card[] = [];
    let bankruptcyCount = 0;
    let deckLabel = 'มาตรฐาน 124 ใบ';

    if (deckMode === 'STANDARD') {
      // Exact 124-Card Standard Setup
      const fullDeck = createFull124Deck();
      const bankruptcyCards = fullDeck.filter((c) => c.type === 'BANKRUPTCY'); // 9
      const bailoutCards = fullDeck.filter((c) => c.type === 'BAILOUT'); // 11
      const mainPool = fullDeck.filter(
        (c) => c.type !== 'BANKRUPTCY' && c.type !== 'BAILOUT'
      ); // 104 (59 Skills + 45 Coins)

      shuffleInPlace(mainPool);

      for (const p of room.players) {
        p.alive = true;
        p.eliminatedAt = undefined;
        p.tycoonShieldCoins = [];
        p.stats = createEmptyStats();
        const dealt = mainPool.splice(0, 4);
        const bailout = bailoutCards.pop();
        if (!bailout) throw new Error('Internal deck error: insufficient BAILOUT cards');
        p.hand = [...dealt, bailout];
      }

      const deckBailout = bailoutCards.pop();
      bankruptcyCount = room.mode === 'HARDCORE' ? 9 : n - 1;
      const selectedBankruptcies = bankruptcyCards.slice(0, bankruptcyCount);

      finalDrawDeck = [
        ...mainPool,
        ...(deckBailout ? [deckBailout] : []),
        ...selectedBankruptcies,
      ];
      shuffleInPlace(finalDrawDeck);
    } else {
      // Auto-Scaled (by player count + style) OR Custom Deck Setup
      const counts = resolveEffectiveDeckCounts(n, room.mode, room.settings);
      const validation = validateDeckCounts(counts, n);
      if (!validation.valid) {
        throw new Error(validation.error ?? 'จำนวนการ์ดที่ตั้งค่าไม่เพียงพอสำหรับการเริ่มเกม');
      }

      const builtDeck = createDeckFromCounts(counts);
      const bankruptcyCards = builtDeck.filter((c) => c.type === 'BANKRUPTCY');
      const bailoutCards = builtDeck.filter((c) => c.type === 'BAILOUT');
      const mainPool = builtDeck.filter(
        (c) => c.type !== 'BANKRUPTCY' && c.type !== 'BAILOUT'
      );

      shuffleInPlace(mainPool);

      for (const p of room.players) {
        p.alive = true;
        p.eliminatedAt = undefined;
        p.tycoonShieldCoins = [];
        p.stats = createEmptyStats();
        const dealt = mainPool.splice(0, 4);
        const bailout = bailoutCards.pop();
        if (!bailout) throw new Error('การ์ดกองทุนไม่เพียงพอสำหรับแจกเริ่มต้น');
        p.hand = [...dealt, bailout];
      }

      bankruptcyCount = bankruptcyCards.length;
      finalDrawDeck = [...mainPool, ...bailoutCards, ...bankruptcyCards];
      shuffleInPlace(finalDrawDeck);

      if (deckMode === 'AUTO') {
        const styleInfo = AUTO_DECK_STYLES.find(
          (s) => s.id === (room.settings.autoDeckStyle ?? 'BALANCED')
        );
        deckLabel = `อัตโนมัติ ${styleInfo?.emoji ?? '⚡'} ${styleInfo?.name ?? 'สมดุล'} (${validation.totalCards} ใบ)`;
      } else {
        deckLabel = `ปรับเอง (${validation.totalCards} ใบ)`;
      }
    }

    room.phase = 'PLAYING';
    room.turnSubPhase = 'ACTION';
    room.drawDeck = finalDrawDeck;
    room.discardPile = [];
    room.lastPlayedSkill = null;
    room.direction = 1;
    room.pendingDraws = 0;
    room.actionWindow = null;
    room.seeFuture = null;
    room.pendingFavor = null;
    room.pendingDefuse = null;
    room.pendingReinsert = null;
    room.pendingBankruptcyCard = null;
    room.turnCount = 0;
    room.turnsInCurrentRound = 0;
    room.roundsSinceMarketEvent = 0;
    room.surpriseTurnsUntilEvent = this.rollSurpriseInterval(n);
    room.activeMarketEvent = null;
    room.lastMarketEventType = null;
    room.lastCeoSkillBanner = null;
    room.ceoDraft = null;
    room.winnerId = null;
    room.winnerName = null;
    room.mvpAwards = [];
    room.lastBanner = null;
    room.logs = [];
    room.botActionsThisTurn = 0;
    room.botKnowsTopIsBankruptcy = false;

    // Initialize CEO Skills & Passives if enabled!
    const skillsActive = this.isCeoSkillsActive(room);
    for (const p of room.players) {
      const av = getAvatarById(p.avatarId);
      p.ceoSkillUsesLeft = skillsActive ? av.skillMaxUses : 0;
      p.privateCeoPeek = null;
      if (skillsActive && p.avatarId === 'tycoon') {
        p.hand.push({
          id: makeId('tycoon2'),
          ...CARD_DEFINITIONS.COIN_2,
        });
      }
    }

    const firstPlayer = room.players[crypto.randomInt(0, room.players.length)];
    room.currentTurnPlayerId = firstPlayer.id;

    this.addLog(
      room,
      `🚀 เริ่มศึก The Great Bankruptcy! (${n} CEO | กองการ์ด: ${deckLabel} | ล้มละลาย ${bankruptcyCount} ใบในกอง${
        skillsActive ? ' | 🎭 เปิดสกิลประจำตัว CEO!' : ''
      })`,
      'success'
    );
    if (skillsActive) {
      for (const p of room.players) {
        if (p.avatarId === 'tycoon') {
          this.addLog(
            room,
            `🎩 [ทุนตั้งตัว] CEO ${p.name} เริ่มต้นด้วยเหรียญ 2฿ ฟรี 1 ใบ!`,
            'market'
          );
        }
      }
    }
    this.addLog(room, `🎯 เทิร์นแรกเป็นของ CEO ${firstPlayer.name}`, 'action');
    this.syncAndBroadcast(room);
  }

  public returnToLobby(roomCode: string, hostId: string): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) throw new Error('เฉพาะ Host เท่านั้น');

    this.clearAllTimers(room);
    room.phase = 'LOBBY';
    room.turnSubPhase = 'ACTION';
    room.drawDeck = [];
    room.discardPile = [];
    room.lastPlayedSkill = null;
    room.currentTurnPlayerId = null;
    room.pendingDraws = 0;
    room.actionWindow = null;
    room.seeFuture = null;
    room.pendingFavor = null;
    room.pendingDefuse = null;
    room.pendingReinsert = null;
    room.pendingBankruptcyCard = null;
    room.turnCount = 0;
    room.turnsInCurrentRound = 0;
    room.roundsSinceMarketEvent = 0;
    room.surpriseTurnsUntilEvent = 0;
    room.activeMarketEvent = null;
    room.lastMarketEventType = null;
    room.lastCeoSkillBanner = null;
    room.ceoDraft = null;
    room.winnerId = null;
    room.winnerName = null;
    room.mvpAwards = [];
    room.lastBanner = null;

    room.players = room.players.filter((p) => p.connected || p.isBot);
    for (const p of room.players) {
      p.alive = true;
      p.hand = [];
      p.tycoonShieldCoins = [];
      p.eliminatedAt = undefined;
      p.stats = createEmptyStats();
    }
    this.ensureConnectedHost(room);
    this.addLog(room, `🔄 กลับเข้าสู่ห้องล็อบบี้เพื่อเตรียมรอบใหม่`, 'info');
    this.syncAndBroadcast(room);
  }

  public playCard(
    roomCode: string,
    playerId: string,
    cardId: string,
    targetId?: string
  ): void {
    const room = this.requireRoom(roomCode);
    if (room.phase !== 'PLAYING') throw new Error('เกมยังไม่ได้เริ่ม');

    const player = this.requirePlayer(room, playerId);
    if (!player.alive) throw new Error('บริษัทของคุณล้มละลายไปแล้ว!');

    const cardIdx = player.hand.findIndex((c) => c.id === cardId);
    if (cardIdx === -1) throw new Error('ไม่พบการ์ดใบนี้ในมือของคุณ');
    const card = player.hand[cardIdx];

    // 1. Out-of-turn interrupts during ACTION_WINDOW
    if (room.turnSubPhase === 'ACTION_WINDOW') {
      if (!room.actionWindow) throw new Error('ไม่มี Action Window ที่เปิดอยู่');

      if (card.type === 'STOP') {
        const top = room.actionWindow.stack[room.actionWindow.stack.length - 1];
        if (top.actorId === player.id) {
          throw new Error('ไม่สามารถขัดขวางการกระทำของตัวเองได้');
        }
        player.hand.splice(cardIdx, 1);
        player.stats.skillsPlayed += 1;
        player.stats.stopsPlayed += 1;
        room.discardPile.push(card);
        room.lastPlayedSkill = {
          cardType: 'STOP',
          effectiveType: 'STOP',
          playedByName: player.name,
        };

        const item: ActionStackItem = {
          id: makeId('stk'),
          kind: 'STOP',
          actorId: player.id,
          actorName: player.name,
          skillType: 'STOP',
          effectiveSkillType: 'STOP',
          label: `${player.name} ลง "กูว่าไม่เวิร์คว่ะ" ขัดขวาง!`,
        };
        this.pushToActionWindow(room, item);
        this.addLog(room, `✋ CEO ${player.name} แทรก "กูว่าไม่เวิร์คว่ะ"!`, 'warning');
        this.syncAndBroadcast(room);
        return;
      }

      if (card.type === 'MIRROR') {
        const evalRes = evaluateActionStack(room.actionWindow.stack);
        if (evalRes.isBaseCanceled) {
          throw new Error('การโจมตีกำลังถูกขัดขวางอยู่ ไม่จำเป็นต้องโยนต่อ');
        }
        if (!evalRes.isMirrorable) {
          throw new Error('การ์ดใบนี้ไม่สามารถใช้ "กูไม่รับ" โยนต่อได้');
        }
        if (evalRes.effectiveTargetId !== player.id) {
          throw new Error('คุณไม่ใช่เป้าหมายปัจจุบัน จึงใช้ "กูไม่รับ" ไม่ได้');
        }
        if (!targetId) throw new Error('กรุณาเลือกเป้าหมายใหม่ที่จะโยนผลไปใส่');
        if (targetId === player.id) throw new Error('ไม่สามารถโยนใส่ตัวเองได้');

        const newTarget = this.requirePlayer(room, targetId);
        if (!newTarget.alive) throw new Error('เป้าหมายล้มละลายไปแล้ว');

        player.hand.splice(cardIdx, 1);
        player.stats.skillsPlayed += 1;
        player.stats.mirrorsPlayed += 1;
        room.discardPile.push(card);
        room.lastPlayedSkill = {
          cardType: 'MIRROR',
          effectiveType: 'MIRROR',
          playedByName: player.name,
        };

        const item: ActionStackItem = {
          id: makeId('stk'),
          kind: 'MIRROR',
          actorId: player.id,
          actorName: player.name,
          skillType: 'MIRROR',
          effectiveSkillType: 'MIRROR',
          newTargetId: newTarget.id,
          newTargetName: newTarget.name,
          label: `${player.name} ใช้ "กูไม่รับ" โยนต่อให้ ${newTarget.name}!`,
        };
        this.pushToActionWindow(room, item);
        this.addLog(
          room,
          `🪞 CEO ${player.name} ใช้ "กูไม่รับ" โยนผลโจมตีไปให้ CEO ${newTarget.name}!`,
          'warning'
        );
        this.syncAndBroadcast(room);
        return;
      }

      throw new Error(
        'ช่วง Action Window ลงแทรกได้เฉพาะ "กูว่าไม่เวิร์คว่ะ", "กูไม่รับ" หรือ "ยัดซอง 5 เหรียญ" เท่านั้น'
      );
    }

    // 2. Normal Turn Action Phase
    if (room.turnSubPhase !== 'ACTION') {
      throw new Error('กรุณารอให้ขั้นตอนปัจจุบันเสร็จสิ้นก่อน');
    }
    if (room.currentTurnPlayerId !== player.id) {
      throw new Error('ยังไม่ถึงเทิร์นของคุณ');
    }
    if (!isSkillCard(card.type)) {
      throw new Error(
        'การ์ดใบนี้ไม่สามารถกดลงเล่นโดยตรงได้ (เหรียญใช้ในตลาดมืด, กองทุนใช้ตอนโดนล้มละลาย)'
      );
    }
    if (card.type === 'STOP' || card.type === 'MIRROR') {
      throw new Error(`การ์ด "${card.name}" ใช้ลงแทรกเฉพาะช่วง Action Window เท่านั้น`);
    }

    let effectiveSkillType: SkillCardType | null = card.type;
    if (card.type === 'MIMIC') {
      const prev = room.lastPlayedSkill?.effectiveType ?? null;
      if (!prev || prev === 'STOP' || prev === 'MIRROR') {
        player.hand.splice(cardIdx, 1);
        player.stats.skillsPlayed += 1;
        room.discardPile.push(card);
        room.lastPlayedSkill = {
          cardType: 'MIMIC',
          effectiveType: prev,
          playedByName: player.name,
        };
        this.addLog(
          room,
          `🃏 CEO ${player.name} เล่น "ไอเดียมึงเป็นของกูแล้ว" แต่สกิลล่าสุด${
            prev ? ` (${CARD_DEFINITIONS[prev].name})` : 'ยังไม่มี'
          } ก๊อปปี้ไม่ได้ — ทิ้งการ์ดฟรี!`,
          'info'
        );
        this.syncAndBroadcast(room);
        return;
      }
      effectiveSkillType = prev;
    }

    if (room.pendingDraws > 0 && BLOCKED_BY_DRAW_DEBT.has(effectiveSkillType)) {
      throw new Error(
        `ติดโทษจั่วสะสม +${room.pendingDraws} ห้ามใช้ "${CARD_DEFINITIONS[effectiveSkillType].name}" หนีโทษ! (ต้องจั่วให้ครบ หรือทบด้วย "โดน +2 กูไปดิ")`
      );
    }

    let resolvedTarget: ServerPlayer | null = null;
    if (TARGETED_SKILL_TYPES.has(effectiveSkillType)) {
      if (!targetId) throw new Error('กรุณาเลือกคู่แข่งเป้าหมาย');
      if (targetId === player.id) throw new Error('ไม่สามารถเลือกตัวเองเป็นเป้าหมายได้');
      const target = this.requirePlayer(room, targetId);
      if (!target.alive) throw new Error('เป้าหมายล้มละลายไปแล้ว');
      resolvedTarget = target;
    } else if (effectiveSkillType === 'DRAW_TWO') {
      const nextP = this.getNextAlivePlayer(room, player.id);
      if (!nextP) throw new Error('ไม่พบผู้เล่นถัดไป');
      resolvedTarget = nextP;
    }

    const discardTargetSkillType: SkillCardType | null =
      effectiveSkillType === 'DISCARD_ALL'
        ? room.lastPlayedSkill?.cardType ?? null
        : null;

    player.hand.splice(cardIdx, 1);
    player.stats.skillsPlayed += 1;
    room.discardPile.push(card);
    room.lastPlayedSkill = {
      cardType: card.type,
      effectiveType: effectiveSkillType,
      playedByName: player.name,
    };

    const actionVerb =
      card.type === 'MIMIC'
        ? `ใช้ "ไอเดียมึงเป็นของกูแล้ว" ก๊อปปี้ "${CARD_DEFINITIONS[effectiveSkillType].name}"`
        : `เล่น "${card.name}"`;

    let label = `${player.name} ${actionVerb}`;
    if (resolvedTarget) {
      if (effectiveSkillType === 'DRAW_TWO') {
        label += ` ใส่ ${resolvedTarget.name} (ทบเป็น +${room.pendingDraws + 2})`;
      } else {
        label += ` ใส่ ${resolvedTarget.name}`;
      }
    } else if (effectiveSkillType === 'DISCARD_ALL') {
      label += discardTargetSkillType
        ? ` (สั่งทิ้ง "${CARD_DEFINITIONS[discardTargetSkillType].name}" ทั้งโต๊ะ!)`
        : ' (ยังไม่มีสกิลก่อนหน้า)';
    }

    const baseItem: ActionStackItem = {
      id: makeId('stk'),
      kind: 'SKILL',
      actorId: player.id,
      actorName: player.name,
      skillType: card.type,
      effectiveSkillType,
      discardTargetSkillType,
      targetId: resolvedTarget?.id,
      targetName: resolvedTarget?.name,
      label,
    };

    this.addLog(room, `⚡ ${label}`, 'action');
    this.openActionWindow(room, baseItem);
    this.syncAndBroadcast(room);
  }

  public playBlackMarket(
    roomCode: string,
    playerId: string,
    dealType: BlackMarketDealType,
    coinCardIds: string[],
    targetId?: string
  ): void {
    const room = this.requireRoom(roomCode);
    if (room.phase !== 'PLAYING') throw new Error('เกมยังไม่ได้เริ่ม');

    const player = this.requirePlayer(room, playerId);
    if (!player.alive) throw new Error('บริษัทของคุณล้มละลายไปแล้ว');

    const dealDef = BLACK_MARKET_DEALS.find((d) => d.id === dealType);
    if (!dealDef) throw new Error('ไม่พบดีลตลาดมืดนี้');

    const uniqueIds = new Set(coinCardIds);
    if (uniqueIds.size !== coinCardIds.length || coinCardIds.length === 0) {
      throw new Error('รายการเหรียญที่เลือกไม่ถูกต้อง');
    }

    const selectedCards: Card[] = [];
    let totalValue = 0;
    for (const id of coinCardIds) {
      const found = player.hand.find((c) => c.id === id);
      if (!found || !isCoinCard(found.type)) {
        throw new Error('ต้องเลือกเฉพาะการ์ดเหรียญทุนที่มีอยู่ในมือเท่านั้น');
      }
      selectedCards.push(found);
      totalValue += getCoinValue(found);
    }

    const effectiveCost = this.getEffectiveBlackMarketCost(
      room,
      player,
      dealType
    );

    if (totalValue !== effectiveCost) {
      throw new Error(
        `ตลาดมืดรับเฉพาะเงินพอดีเป๊ะ (ไม่มีเงินทอน)! ต้องจ่าย ${effectiveCost} เหรียญ แต่คุณเลือก ${totalValue} เหรียญ`
      );
    }

    if (dealType === 'BM_5_STOP') {
      if (room.turnSubPhase !== 'ACTION_WINDOW' || !room.actionWindow) {
        throw new Error(`"ยัดซองสั่งเบรก (${effectiveCost} เหรียญ)" ใช้ได้เฉพาะช่วง Action Window เท่านั้น`);
      }
      const top = room.actionWindow.stack[room.actionWindow.stack.length - 1];
      if (top.actorId === player.id) {
        throw new Error('ไม่สามารถยัดซองขัดขวางการกระทำของตัวเองได้');
      }

      player.hand = player.hand.filter((c) => !uniqueIds.has(c.id));
      player.stats.coinsSpent += effectiveCost;
      player.stats.stopsPlayed += 1;
      room.discardPile.push(...selectedCards);

      const item: ActionStackItem = {
        id: makeId('stk'),
        kind: 'BM_5_STOP',
        actorId: player.id,
        actorName: player.name,
        label: `${player.name} จ่าย ${effectiveCost} เหรียญ "ยัดซองสั่งเบรก"!`,
      };
      this.pushToActionWindow(room, item);
      this.addLog(
        room,
        `💵 CEO ${player.name} จ่าย ${effectiveCost} เหรียญ "ยัดซองสั่งเบรก" ขัดขวาง!`,
        'market'
      );
      this.syncAndBroadcast(room);
      return;
    }

    if (room.turnSubPhase !== 'ACTION') {
      throw new Error('กรุณารอให้ขั้นตอนปัจจุบันเสร็จสิ้นก่อน');
    }
    if (room.currentTurnPlayerId !== player.id) {
      throw new Error('ดีลนี้ซื้อได้เฉพาะในเทิร์นของคุณเท่านั้น');
    }

    if (dealType === 'BM_4_STEAL') {
      if (!targetId) throw new Error('กรุณาเลือกคู่แข่งเป้าหมาย');
      if (targetId === player.id) throw new Error('ไม่สามารถฉกการ์ดตัวเองได้');
      const target = this.requirePlayer(room, targetId);
      if (!target.alive) throw new Error('เป้าหมายล้มละลายไปแล้ว');

      player.hand = player.hand.filter((c) => !uniqueIds.has(c.id));
      player.stats.coinsSpent += effectiveCost;
      room.discardPile.push(...selectedCards);

      const baseItem: ActionStackItem = {
        id: makeId('stk'),
        kind: 'BM_4_STEAL',
        actorId: player.id,
        actorName: player.name,
        targetId: target.id,
        targetName: target.name,
        label: `${player.name} จ่าย ${effectiveCost} เหรียญ "จ้างนักสืบแอบฉก" ใส่ ${target.name}`,
      };
      this.addLog(room, `🕵️ ${baseItem.label}`, 'market');
      this.openActionWindow(room, baseItem);
      this.syncAndBroadcast(room);
      return;
    }

    if (dealType === 'BM_10_SHIELD') {
      if (player.tycoonShieldCoins.length > 0) {
        throw new Error('คุณมี "กองทุนเจ้าสัว 10 เหรียญ" เปิดใช้งานบนโปรไฟล์อยู่แล้ว');
      }
      player.hand = player.hand.filter((c) => !uniqueIds.has(c.id));
      player.stats.coinsSpent += effectiveCost;
      player.tycoonShieldCoins = selectedCards;

      this.addLog(
        room,
        `👑 [โซนเจ้าสัว] CEO ${player.name} จ่าย ${effectiveCost} เหรียญตั้ง "กองทุนเจ้าสัว"! (โล่กันล้มละลาย 1 ครั้ง — ห้ามขัดขวาง!)`,
        'market'
      );
      this.syncAndBroadcast(room);
      return;
    }

    if (dealType === 'BM_7_PEEK' || dealType === 'BM_9_LOCK') {
      player.hand = player.hand.filter((c) => !uniqueIds.has(c.id));
      player.stats.coinsSpent += effectiveCost;
      room.discardPile.push(...selectedCards);

      const canReorder = dealType === 'BM_9_LOCK';
      const label = canReorder
        ? `ล็อกผลตลาด (${effectiveCost} เหรียญ)`
        : `ซื้อโผวงใน (${effectiveCost} เหรียญ)`;
      this.addLog(
        room,
        `👑 [โซนเจ้าสัว] CEO ${player.name} ใช้ดีล "${label}" (ห้ามขัดขวาง!)`,
        'market'
      );
      this.enterSeeFuture(room, player, canReorder, label);
      this.syncAndBroadcast(room);
      return;
    }
  }

  public useCeoSkill(
    roomCode: string,
    playerId: string,
    targetId?: string
  ): void {
    const room = this.requireRoom(roomCode);
    if (room.phase !== 'PLAYING') throw new Error('เกมยังไม่ได้เริ่ม');
    if (!this.isCeoSkillsActive(room)) {
      throw new Error('ห้องนี้ไม่ได้เปิดโหมดสกิลประจำตัว CEO');
    }
    const player = this.requirePlayer(room, playerId);
    if (!player.alive) throw new Error('บริษัทของคุณล้มละลายไปแล้ว');
    if (room.currentTurnPlayerId !== player.id) {
      throw new Error('ใช้สกิลประจำตัวได้เฉพาะในเทิร์นของคุณเท่านั้น');
    }
    if (room.turnSubPhase !== 'ACTION') {
      throw new Error('รอให้ขั้นตอนปัจจุบันเสร็จสิ้นก่อน');
    }
    if (player.ceoSkillUsesLeft <= 0) {
      throw new Error('คุณใช้สกิลประจำตัวครบจำนวนแล้วในรอบนี้');
    }

    const av = getAvatarById(player.avatarId);

    switch (player.avatarId) {
      case 'wolf': {
        const nextP = this.getNextAlivePlayer(room, player.id);
        if (!nextP) throw new Error('ไม่พบผู้เล่นถัดไป');
        player.ceoSkillUsesLeft -= 1;
        this.emitCeoSkillBanner(
          room,
          player,
          av.skillName,
          `ส่งโทษจั่ว +1 ใส่ ${nextP.name}!`
        );
        const baseItem: ActionStackItem = {
          id: makeId('stk'),
          kind: 'CEO_WOLF_BITE',
          actorId: player.id,
          actorName: player.name,
          targetId: nextP.id,
          targetName: nextP.name,
          label: `🐺 ${player.name} ใช้สกิล "ล่าค่าหัว (+1)" ใส่ ${nextP.name}!`,
        };
        this.addLog(room, baseItem.label, 'action');
        this.openActionWindow(room, baseItem);
        this.syncAndBroadcast(room);
        return;
      }

      case 'shark': {
        if (!targetId) throw new Error('กรุณาเลือกคู่แข่งเป้าหมายบนโต๊ะ');
        if (targetId === player.id) {
          throw new Error('ไม่สามารถฮุบกิจการตัวเองได้');
        }
        const target = this.requirePlayer(room, targetId);
        if (!target.alive) throw new Error('เป้าหมายล้มละลายไปแล้ว');
        player.ceoSkillUsesLeft -= 1;
        this.emitCeoSkillBanner(
          room,
          player,
          av.skillName,
          `พุ่งฉกเหรียญใหญ่ที่สุดของ ${target.name}!`
        );
        const baseItem: ActionStackItem = {
          id: makeId('stk'),
          kind: 'CEO_SHARK_TAKEOVER',
          actorId: player.id,
          actorName: player.name,
          targetId: target.id,
          targetName: target.name,
          label: `🦈 ${player.name} ใช้สกิล "ฮุบกิจการ" ฉกเหรียญจาก ${target.name}!`,
        };
        this.addLog(room, baseItem.label, 'action');
        this.openActionWindow(room, baseItem);
        this.syncAndBroadcast(room);
        return;
      }

      case 'crown': {
        player.ceoSkillUsesLeft -= 1;
        room.direction = (room.direction * -1) as 1 | -1;
        const dirText =
          room.direction === 1 ? 'ตามเข็มนาฬิกา (→)' : 'ทวนเข็มนาฬิกา (←)';
        this.emitCeoSkillBanner(
          room,
          player,
          av.skillName,
          `สั่งกลับทิศเป็น ${dirText} ฟรี!`
        );
        this.addLog(
          room,
          `👑 [คำสั่งบอร์ด] CEO ${player.name} สั่งเปลี่ยนทิศทางการวนเป็น ${dirText} โดยไม่เสียเทิร์น!`,
          'action'
        );
        this.syncAndBroadcast(room);
        return;
      }

      case 'eagle': {
        if (room.drawDeck.length === 0) {
          throw new Error('กองจั่วไม่มีการ์ดเหลือให้ส่อง');
        }
        player.ceoSkillUsesLeft -= 1;
        const topCard = room.drawDeck[0];
        player.privateCeoPeek = {
          id: makeId('peek'),
          kind: 'EAGLE_TOP',
          title: '🦅 สายตาเหยี่ยว — การ์ดใบบนสุดของกองจั่ว',
          cards: [topCard],
          expiresAt: Date.now() + 6500,
        };
        this.addLog(
          room,
          `🦅 [สายตาเหยี่ยว] CEO ${player.name} แอบส่องการ์ดใบบนสุดของกองจั่วเงียบๆ!`,
          'info'
        );
        this.syncAndBroadcast(room);
        return;
      }

      case 'alien': {
        if (!targetId) throw new Error('กรุณาเลือกคู่แข่งเป้าหมายบนโต๊ะ');
        if (targetId === player.id) throw new Error('ไม่สามารถสแกนตัวเองได้');
        const target = this.requirePlayer(room, targetId);
        if (!target.alive) throw new Error('เป้าหมายล้มละลายไปแล้ว');
        player.ceoSkillUsesLeft -= 1;
        player.privateCeoPeek = {
          id: makeId('peek'),
          kind: 'ALIEN_HAND',
          title: '👽 สแกนจิตต่างดาว — การ์ดในมือคู่แข่ง',
          targetName: target.name,
          cards: [...target.hand],
          expiresAt: Date.now() + 6500,
        };
        this.syncAndBroadcast(room);
        return;
      }

      case 'robot': {
        player.ceoSkillUsesLeft -= 1;
        shuffleInPlace(room.drawDeck);
        room.botKnowsTopIsBankruptcy = false;
        this.emitCeoSkillBanner(
          room,
          player,
          av.skillName,
          'รีรันอัลกอริทึม สับกองจั่วใหม่ฟรี!'
        );
        this.addLog(
          room,
          `🤖 [อัลกอริทึมแม่นยำ] CEO ${player.name} สับกองจั่วใหม่ทั้งหมดฟรีโดยไม่เสียการ์ด!`,
          'action'
        );
        this.syncAndBroadcast(room);
        return;
      }

      default:
        throw new Error('ตัวละครนี้เป็นสกิลติดตัวอัตโนมัติ (ไม่ต้องกดใช้)');
    }
  }

  public passActionWindow(roomCode: string, playerId: string): void {
    const room = this.requireRoom(roomCode);
    if (room.turnSubPhase !== 'ACTION_WINDOW' || !room.actionWindow) return;

    const player = this.requirePlayer(room, playerId);
    if (!player.alive) return;

    const top = room.actionWindow.stack[room.actionWindow.stack.length - 1];
    if (top.actorId === player.id) return;

    room.actionWindow.passedPlayerIds.add(player.id);

    const eligibleResponders = this.getAlivePlayers(room).filter(
      (p) => p.id !== top.actorId && (p.connected || p.isBot)
    );
    const allPassed = eligibleResponders.every((p) =>
      room.actionWindow!.passedPlayerIds.has(p.id)
    );

    if (allPassed) {
      this.resolveActionWindow(room.roomCode);
    } else {
      this.syncAndBroadcast(room);
    }
  }

  private openActionWindow(room: RoomState, baseItem: ActionStackItem): void {
    this.clearActionWindowTimer(room);
    const dur = this.getActionWindowDurationMs(room);
    room.turnSubPhase = 'ACTION_WINDOW';
    room.actionWindow = {
      stack: [baseItem],
      expiresAt: Date.now() + dur,
      durationMs: dur,
      passedPlayerIds: new Set<string>(),
      timer: null,
    };
    this.scheduleActionWindowTimer(room);
  }

  private pushToActionWindow(room: RoomState, item: ActionStackItem): void {
    if (!room.actionWindow) return;
    this.clearActionWindowTimer(room);
    const dur = this.getActionWindowDurationMs(room);
    room.actionWindow.stack.push(item);
    room.actionWindow.passedPlayerIds.clear();
    room.actionWindow.durationMs = dur;
    room.actionWindow.expiresAt = Date.now() + dur;
    this.scheduleActionWindowTimer(room);
  }

  private scheduleActionWindowTimer(room: RoomState): void {
    if (!room.actionWindow) return;
    const code = room.roomCode;
    const dur = room.actionWindow.durationMs;
    room.actionWindow.timer = setTimeout(() => {
      this.resolveActionWindow(code);
    }, dur);
  }

  public resolveActionWindow(roomCode: string): void {
    const room = this.rooms.get(roomCode.toUpperCase());
    if (!room || room.turnSubPhase !== 'ACTION_WINDOW' || !room.actionWindow) return;

    this.clearActionWindowTimer(room);
    const stack = room.actionWindow.stack;
    room.actionWindow = null;

    const evalRes = evaluateActionStack(stack);
    const base = stack[0];

    if (evalRes.isBaseCanceled) {
      this.addLog(room, `🚫 ถูกขัดขวางสำเร็จ! "${base.label}" ถูกยกเลิก`, 'warning');
      room.turnSubPhase = 'ACTION';
      this.syncAndBroadcast(room);
      return;
    }

    const actor = this.getPlayer(room, base.actorId);
    if (!actor || !actor.alive) {
      room.turnSubPhase = 'ACTION';
      this.syncAndBroadcast(room);
      return;
    }

    // Crown Passive: If any non-canceled MIRROR on stack was played by Crown, draw 1 safe card!
    if (this.isCeoSkillsActive(room)) {
      for (let i = 1; i < stack.length; i++) {
        const stItem = stack[i];
        if (stItem.kind === 'MIRROR' && !evalRes.canceled[i]) {
          const mirrorActor = this.getPlayer(room, stItem.actorId);
          if (mirrorActor && mirrorActor.alive && mirrorActor.avatarId === 'crown') {
            const safeIdx = room.drawDeck.findIndex((c) => c.type !== 'BANKRUPTCY');
            if (safeIdx !== -1) {
              const [safeCard] = room.drawDeck.splice(safeIdx, 1);
              mirrorActor.hand.push(safeCard);
              this.emitCeoSkillBanner(
                room,
                mirrorActor,
                'อำนาจบอร์ด',
                'สะท้อนสำเร็จ! จั่วการ์ดปลอดภัยฟรี 1 ใบ'
              );
              this.addLog(
                room,
                `👑 [อำนาจบอร์ด] CEO ${mirrorActor.name} สะท้อนสำเร็จ รับการ์ดปลอดภัยฟรี 1 ใบ!`,
                'success'
              );
            }
          }
        }
      }
    }

    if (base.kind === 'BM_4_STEAL') {
      this.executeSteal(room, actor, evalRes.effectiveTargetId, 'นักสืบแอบฉก');
      room.turnSubPhase = 'ACTION';
      this.syncAndBroadcast(room);
      return;
    }

    if (base.kind === 'CEO_SHARK_TAKEOVER') {
      const target = evalRes.effectiveTargetId
        ? this.getPlayer(room, evalRes.effectiveTargetId)
        : undefined;
      if (target && target.alive && target.id !== actor.id) {
        const targetCoins = target.hand
          .filter((c) => isCoinCard(c.type))
          .sort((a, b) => getCoinValue(b) - getCoinValue(a));
        if (targetCoins.length > 0) {
          const stolenCoin = targetCoins[0];
          const idx = target.hand.findIndex((c) => c.id === stolenCoin.id);
          if (idx !== -1) target.hand.splice(idx, 1);
          actor.hand.push(stolenCoin);
          this.addLog(
            room,
            `🦈 [ฮุบกิจการ] CEO ${actor.name} ฉกเหรียญ ${stolenCoin.coinValue}฿ จากกระเป๋าของ CEO ${target.name} สำเร็จ!`,
            'market'
          );
        } else {
          this.addLog(
            room,
            `🦈 [ฮุบกิจการ] CEO ${target.name} ไม่มีเหรียญให้ฉกเลย!`,
            'info'
          );
        }
      }
      room.turnSubPhase = 'ACTION';
      this.syncAndBroadcast(room);
      return;
    }

    if (base.kind === 'CEO_WOLF_BITE') {
      const target =
        (evalRes.effectiveTargetId
          ? this.getPlayer(room, evalRes.effectiveTargetId)
          : null) ?? this.getNextAlivePlayer(room, actor.id);
      let newDebt = room.pendingDraws + 1;
      if (
        target &&
        target.alive &&
        this.isCeoSkillsActive(room) &&
        target.avatarId === 'cat' &&
        target.ceoSkillUsesLeft > 0 &&
        newDebt >= 2
      ) {
        target.ceoSkillUsesLeft -= 1;
        newDebt -= 1;
        this.emitCeoSkillBanner(
          room,
          target,
          'เก้าชีวิต',
          `ลดโทษจั่วลง 1 ใบอัตโนมัติ (เหลือจั่ว ${newDebt} ใบ)!`
        );
        this.addLog(
          room,
          `😼 [เก้าชีวิต] CEO ${target.name} ลดโทษจั่วสะสมลง 1 ใบอัตโนมัติ!`,
          'success'
        );
      }
      room.pendingDraws = newDebt;
      if (target && target.alive) {
        room.currentTurnPlayerId = target.id;
        room.botActionsThisTurn = 0;
        room.botKnowsTopIsBankruptcy = false;
        this.addLog(
          room,
          `🐺 [ล่าค่าหัว] CEO ${target.name} โดนโทษจั่วสะสมเป็น ${newDebt} ใบ!`,
          'danger'
        );
      }
      room.turnSubPhase = 'ACTION';
      this.syncAndBroadcast(room);
      return;
    }

    const skill = base.effectiveSkillType;
    if (!skill) {
      room.turnSubPhase = 'ACTION';
      this.syncAndBroadcast(room);
      return;
    }

    switch (skill) {
      case 'SEE_FUTURE': {
        this.enterSeeFuture(room, actor, true, 'วงในเค้าว่ามา');
        break;
      }

      case 'DISCARD_ALL': {
        const targetType = base.discardTargetSkillType;
        if (!targetType) {
          this.addLog(room, `💨 ไม่มีสกิลก่อนหน้าให้ทิ้ง จึงไม่เกิดผลใดๆ`, 'info');
        } else {
          const targetDef = CARD_DEFINITIONS[targetType];
          let totalDiscarded = 0;
          const details: string[] = [];

          for (const p of this.getAlivePlayers(room)) {
            const matching = p.hand.filter((c) => c.type === targetType);
            if (matching.length > 0) {
              p.hand = p.hand.filter((c) => c.type !== targetType);
              room.discardPile.push(...matching);
              totalDiscarded += matching.length;
              details.push(`${p.name} (-${matching.length})`);
            }
          }

          if (totalDiscarded === 0) {
            this.addLog(
              room,
              `🧹 สั่งทิ้ง "${targetDef.name}" ทั้งโต๊ะ แต่ไม่มีใครถือการ์ดใบนี้เลย!`,
              'info'
            );
          } else {
            this.addLog(
              room,
              `🧹 ล้างบาง "${targetDef.name}" ทั้งโต๊ะ! ทิ้งรวม ${totalDiscarded} ใบ: ${details.join(', ')}`,
              'action'
            );
          }
        }
        room.turnSubPhase = 'ACTION';
        break;
      }

      case 'SHUFFLE': {
        shuffleInPlace(room.drawDeck);
        room.botKnowsTopIsBankruptcy = false;
        this.addLog(room, `🔀 กองจั่วถูกสับใหม่ทั้งหมดเรียบร้อย!`, 'action');
        room.turnSubPhase = 'ACTION';
        break;
      }

      case 'STEAL': {
        this.executeSteal(room, actor, evalRes.effectiveTargetId, 'โดนหนอนกูไปดิ');
        room.turnSubPhase = 'ACTION';
        break;
      }

      case 'FAVOR': {
        const target = evalRes.effectiveTargetId
          ? this.getPlayer(room, evalRes.effectiveTargetId)
          : undefined;
        if (!target || !target.alive) {
          room.turnSubPhase = 'ACTION';
          break;
        }
        if (target.id === actor.id) {
          this.addLog(
            room,
            `🪞 คำขอร้องย้อนศรกลับมาหา CEO ${actor.name} เอง! ไม่มีการเปลี่ยนมือ`,
            'info'
          );
          room.turnSubPhase = 'ACTION';
          break;
        }
        if (target.hand.length === 0) {
          this.addLog(
            room,
            `🤷 CEO ${target.name} ไม่มีการ์ดเหลือในมือให้ส่งต่อ!`,
            'info'
          );
          room.turnSubPhase = 'ACTION';
          break;
        }
        room.turnSubPhase = 'RESOLVING_FAVOR';
        room.pendingFavor = {
          requesterId: actor.id,
          requesterName: actor.name,
          targetId: target.id,
          targetName: target.name,
        };
        this.addLog(
          room,
          `🤝 รอ CEO ${target.name} เลือกส่งการ์ด 1 ใบให้ CEO ${actor.name}...`,
          'action'
        );
        break;
      }

      case 'DRAW_TWO': {
        const target =
          (evalRes.effectiveTargetId
            ? this.getPlayer(room, evalRes.effectiveTargetId)
            : null) ?? this.getNextAlivePlayer(room, actor.id);

        const isTomYumCrash =
          room.activeMarketEvent?.type === 'TOM_YUM_CRASH' &&
          room.activeMarketEvent.remainingTurns > 0;
        const addDraws = isTomYumCrash ? 3 : 2;
        let newDebt = room.pendingDraws + addDraws;
        if (
          target &&
          target.alive &&
          this.isCeoSkillsActive(room) &&
          target.avatarId === 'cat' &&
          target.ceoSkillUsesLeft > 0 &&
          newDebt >= 2
        ) {
          target.ceoSkillUsesLeft -= 1;
          newDebt -= 1;
          this.emitCeoSkillBanner(
            room,
            target,
            'เก้าชีวิต',
            `ลดโทษจั่วลง 1 ใบอัตโนมัติ (เหลือจั่ว ${newDebt} ใบ)!`
          );
          this.addLog(
            room,
            `😼 [เก้าชีวิต] CEO ${target.name} ลดโทษจั่วลง 1 ใบอัตโนมัติ (เหลือ ${newDebt} ใบ)!`,
            'success'
          );
        }
        room.pendingDraws = newDebt;
        if (target && target.alive) {
          room.currentTurnPlayerId = target.id;
          room.botActionsThisTurn = 0;
          room.botKnowsTopIsBankruptcy = false;
          this.addLog(
            room,
            `🔥 CEO ${target.name} รับโทษ +${addDraws}${
              isTomYumCrash ? ' (วิกฤตต้มยำกุ้ง!)' : ''
            }! ต้องจั่วสะสมทั้งหมด ${newDebt} ใบ!`,
            'danger'
          );
        }
        room.turnSubPhase = 'ACTION';
        break;
      }

      case 'SKIP': {
        this.addLog(room, `🏃 CEO ${actor.name} โดดร่มจบเทิร์นทันทีโดยไม่ต้องจั่ว!`, 'action');
        this.advanceTurn(room);
        break;
      }

      case 'REVERSE': {
        const aliveCount = this.getAlivePlayers(room).length;
        if (aliveCount <= 2) {
          this.addLog(
            room,
            `🔁 เหลือ 2 CEO — "กูให้อีกรอบ" มีผลเหมือนข้ามเทิร์น!`,
            'action'
          );
          this.advanceTurn(room);
        } else {
          room.direction = (room.direction * -1) as 1 | -1;
          this.addLog(
            room,
            `🔄 เปลี่ยนทิศทางการวนเป็น ${
              room.direction === 1 ? 'ตามเข็มนาฬิกา (→)' : 'ทวนเข็มนาฬิกา (←)'
            } และจบเทิร์นทันที!`,
            'action'
          );
          this.advanceTurn(room);
        }
        break;
      }

      case 'BOTTOM_DRAW': {
        this.addLog(room, `🕵️‍♂️ CEO ${actor.name} แอบจั่วการ์ดจากใต้สุดของกองจั่ว!`, 'action');
        this.executeDraw(room, actor, true);
        break;
      }

      default: {
        room.turnSubPhase = 'ACTION';
        break;
      }
    }

    this.syncAndBroadcast(room);
  }

  private executeSteal(
    room: RoomState,
    actor: ServerPlayer,
    targetId: string | null,
    sourceName: string
  ): void {
    const target = targetId ? this.getPlayer(room, targetId) : undefined;
    if (!target || !target.alive) return;

    if (target.id === actor.id) {
      this.addLog(
        room,
        `🪞 "${sourceName}" ย้อนศรกลับมาหา CEO ${actor.name} เอง! สุ่มหยิบการ์ดตัวเองคืนมือ`,
        'info'
      );
      return;
    }

    if (target.hand.length === 0) {
      this.addLog(room, `🤷 CEO ${target.name} ไม่มีการ์ดเหลือในมือให้ฉก!`, 'info');
      return;
    }

    const pickIdx = crypto.randomInt(0, target.hand.length);
    const [stolen] = target.hand.splice(pickIdx, 1);
    actor.hand.push(stolen);
    this.addLog(
      room,
      `🕵️ CEO ${actor.name} สุ่มฉกการ์ด 1 ใบจากมือ CEO ${target.name} สำเร็จ! (${sourceName})`,
      'action'
    );
  }

  private enterSeeFuture(
    room: RoomState,
    player: ServerPlayer,
    canReorder: boolean,
    sourceLabel: string
  ): void {
    const count = Math.min(3, room.drawDeck.length);
    if (count === 0) {
      this.addLog(room, `📭 กองจั่วไม่มีการ์ดเหลือให้แอบดู`, 'info');
      room.turnSubPhase = 'ACTION';
      return;
    }
    const topCards = room.drawDeck.slice(0, count);
    room.turnSubPhase = 'RESOLVING_SEE_FUTURE';
    room.seeFuture = {
      playerId: player.id,
      canReorder,
      sourceLabel,
      cards: topCards,
    };
  }

  public finishSeeFuture(
    roomCode: string,
    playerId: string,
    orderedCardIds?: string[]
  ): void {
    const room = this.requireRoom(roomCode);
    if (room.turnSubPhase !== 'RESOLVING_SEE_FUTURE' || !room.seeFuture) {
      throw new Error('ไม่มีการแอบดูอนาคตที่รอการยืนยัน');
    }
    if (room.seeFuture.playerId !== playerId) {
      throw new Error('ไม่ใช่สิทธิ์ของคุณ');
    }

    const peekCount = room.seeFuture.cards.length;
    if (room.seeFuture.canReorder && orderedCardIds) {
      if (orderedCardIds.length !== peekCount) {
        throw new Error('จำนวนการ์ดที่เรียงไม่ตรงกับที่แอบดู');
      }
      const existingTop = room.drawDeck.slice(0, peekCount);
      const map = new Map(existingTop.map((c) => [c.id, c]));
      const reordered: Card[] = [];
      const seen = new Set<string>();
      for (const id of orderedCardIds) {
        const card = map.get(id);
        if (!card || seen.has(id)) {
          throw new Error('รายการการ์ดที่เรียงลำดับไม่ถูกต้อง');
        }
        seen.add(id);
        reordered.push(card);
      }
      room.drawDeck.splice(0, peekCount, ...reordered);
      this.addLog(
        room,
        `👁️ CEO ${this.getPlayer(room, playerId)?.name ?? ''} แอบดูและจัดเรียงการ์ด ${peekCount} ใบบนสุดเรียบร้อย!`,
        'info'
      );
    } else {
      this.addLog(
        room,
        `👁️ CEO ${this.getPlayer(room, playerId)?.name ?? ''} ดูโผการ์ด ${peekCount} ใบบนสุดเรียบร้อย`,
        'info'
      );
    }

    room.seeFuture = null;
    room.turnSubPhase = 'ACTION';
    this.syncAndBroadcast(room);
  }

  public respondFavor(roomCode: string, playerId: string, cardId: string): void {
    const room = this.requireRoom(roomCode);
    if (room.turnSubPhase !== 'RESOLVING_FAVOR' || !room.pendingFavor) {
      throw new Error('ไม่มีคำขอการ์ดที่รอการส่งมอบ');
    }
    if (room.pendingFavor.targetId !== playerId) {
      throw new Error('ไม่ใช่คุณที่ต้องส่งการ์ด');
    }

    const target = this.requirePlayer(room, playerId);
    const requester = this.getPlayer(room, room.pendingFavor.requesterId);
    const idx = target.hand.findIndex((c) => c.id === cardId);
    if (idx === -1) throw new Error('ไม่พบการ์ดใบนี้ในมือของคุณ');

    const [given] = target.hand.splice(idx, 1);
    if (requester && requester.alive) {
      requester.hand.push(given);
      this.addLog(
        room,
        `🤝 CEO ${target.name} เลือกส่งการ์ด 1 ใบให้ CEO ${requester.name} เรียบร้อย`,
        'action'
      );
    }

    room.pendingFavor = null;
    room.turnSubPhase = 'ACTION';
    this.syncAndBroadcast(room);
  }

  public drawCard(roomCode: string, playerId: string): void {
    const room = this.requireRoom(roomCode);
    if (room.phase !== 'PLAYING') throw new Error('เกมยังไม่ได้เริ่ม');
    if (room.turnSubPhase !== 'ACTION') {
      throw new Error('ไม่สามารถจั่วการ์ดในขณะนี้ได้');
    }
    if (room.currentTurnPlayerId !== playerId) {
      throw new Error('ยังไม่ถึงเทิร์นของคุณ');
    }

    const player = this.requirePlayer(room, playerId);
    if (!player.alive) throw new Error('บริษัทของคุณล้มละลายไปแล้ว');

    this.executeDraw(room, player, false);
    this.syncAndBroadcast(room);
  }

  private executeDraw(
    room: RoomState,
    player: ServerPlayer,
    fromBottom: boolean
  ): void {
    if (room.drawDeck.length === 0) {
      this.addLog(room, `📭 กองจั่วหมดแล้ว! ข้ามไปเทิร์นถัดไป`, 'warning');
      room.pendingDraws = 0;
      this.advanceTurn(room);
      return;
    }

    const drawn = fromBottom ? room.drawDeck.pop()! : room.drawDeck.shift()!;
    player.stats.cardsDrawn += 1;
    if (room.pendingDraws > 0) {
      room.pendingDraws -= 1;
    }

    if (drawn.type === 'BANKRUPTCY') {
      const hasBailoutCard = player.hand.some((c) => c.type === 'BAILOUT');
      const hasTycoonShield = player.tycoonShieldCoins.length > 0;

      if (hasBailoutCard || hasTycoonShield) {
        room.pendingBankruptcyCard = drawn;
        room.turnSubPhase = 'RESOLVING_DEFUSE';
        room.pendingDefuse = {
          playerId: player.id,
          playerName: player.name,
          hasBailoutCard,
          hasTycoonShield,
        };
        this.addLog(
          room,
          `💣 สัญญาณเตือนภัย! CEO ${player.name} จั่วโดน "ล้มละลาย"! กำลังเลือกใช้กองทุนกู้วิกฤต...`,
          'danger'
        );
        return;
      }

      this.eliminateByBankruptcy(room, player, drawn);
      return;
    }

    player.hand.push(drawn);
    this.addLog(
      room,
      `🃏 CEO ${player.name} จั่วการ์ด 1 ใบ${fromBottom ? ' (จากใต้กอง)' : ''}`,
      'info'
    );

    if (room.pendingDraws > 0) {
      room.turnSubPhase = 'ACTION';
      this.addLog(
        room,
        `⚠️ CEO ${player.name} ยังเหลือโทษต้องจั่วอีก ${room.pendingDraws} ใบ!`,
        'warning'
      );
    } else {
      this.advanceTurn(room);
    }
  }

  public chooseDefuse(
    roomCode: string,
    playerId: string,
    shield: 'BAILOUT' | 'TYCOON_SHIELD'
  ): void {
    const room = this.requireRoom(roomCode);
    if (room.turnSubPhase !== 'RESOLVING_DEFUSE' || !room.pendingDefuse) {
      throw new Error('ไม่ได้อยู่ในขั้นตอนกู้วิกฤตล้มละลาย');
    }
    if (room.pendingDefuse.playerId !== playerId) {
      throw new Error('ไม่ใช่เทิร์นกู้วิกฤตของคุณ');
    }

    const player = this.requirePlayer(room, playerId);

    if (shield === 'BAILOUT') {
      if (player.tycoonShieldCoins.length > 0) {
        throw new Error(
          'คุณมี "กองทุนเจ้าสัว 10 เหรียญ" อยู่ — ต้องใช้โล่ 10 เหรียญป้องกันก่อน!'
        );
      }
      const idx = player.hand.findIndex((c) => c.type === 'BAILOUT');
      if (idx === -1) throw new Error('คุณไม่มีการ์ด "กองทุน" ในมือ');
      const [bailoutCard] = player.hand.splice(idx, 1);
      room.discardPile.push(bailoutCard);
      this.addLog(
        room,
        `🛡️ CEO ${player.name} ใช้การ์ด "กองทุน" รอดพ้นจากวิกฤตล้มละลายอย่างหวุดหวิด!`,
        'success'
      );
    } else {
      if (player.tycoonShieldCoins.length === 0) {
        throw new Error('คุณไม่มี "กองทุนเจ้าสัว 10 เหรียญ" บนโปรไฟล์');
      }
      room.discardPile.push(...player.tycoonShieldCoins);
      player.tycoonShieldCoins = [];
      this.addLog(
        room,
        `👑 CEO ${player.name} ทุบ "กองทุนเจ้าสัว 10 เหรียญ" กู้บริษัทสำเร็จ รอดตายหวุดหวิด!`,
        'success'
      );
    }

    player.stats.bankruptciesDefused += 1;

    room.lastBanner = {
      id: makeId('bnr'),
      playerId: player.id,
      playerName: player.name,
      survived: true,
      shieldUsed: shield,
      timestamp: Date.now(),
    };

    room.pendingDefuse = null;
    room.turnSubPhase = 'RESOLVING_REINSERT';
    room.pendingReinsert = {
      playerId: player.id,
      playerName: player.name,
      deckSize: room.drawDeck.length,
    };

    this.syncAndBroadcast(room);
  }

  public reinsertBankruptcy(
    roomCode: string,
    playerId: string,
    position: number | 'RANDOM'
  ): void {
    const room = this.requireRoom(roomCode);
    if (
      room.turnSubPhase !== 'RESOLVING_REINSERT' ||
      !room.pendingReinsert ||
      !room.pendingBankruptcyCard
    ) {
      throw new Error('ไม่ได้อยู่ในขั้นตอนเสียบการ์ดล้มละลายกลับกองจั่ว');
    }
    if (room.pendingReinsert.playerId !== playerId) {
      throw new Error('ไม่ใช่สิทธิ์ของคุณ');
    }

    const player = this.requirePlayer(room, playerId);
    const maxIdx = room.drawDeck.length;
    let insertIdx: number;

    if (position === 'RANDOM') {
      insertIdx = crypto.randomInt(0, maxIdx + 1);
    } else {
      const parsed = Math.floor(Number(position));
      if (Number.isNaN(parsed)) throw new Error('ตำแหน่งไม่ถูกต้อง');
      insertIdx = Math.max(0, Math.min(maxIdx, parsed));
    }

    room.drawDeck.splice(insertIdx, 0, room.pendingBankruptcyCard);
    room.pendingBankruptcyCard = null;
    room.pendingReinsert = null;

    this.addLog(
      room,
      `🤫 CEO ${player.name} แอบเสียบการ์ด "ล้มละลาย" กลับเข้ากองจั่วในตำแหน่งลับเรียบร้อย!`,
      'warning'
    );

    if (room.pendingDraws > 0) {
      room.turnSubPhase = 'ACTION';
      this.addLog(
        room,
        `⚠️ รอดตายแล้วแต่หนี้ยังไม่หมด! CEO ${player.name} ต้องจั่วต่ออีก ${room.pendingDraws} ใบ`,
        'warning'
      );
    } else {
      this.advanceTurn(room);
    }

    this.syncAndBroadcast(room);
  }

  private eliminateByBankruptcy(
    room: RoomState,
    player: ServerPlayer,
    _bankruptcyCard: Card
  ): void {
    player.alive = false;
    player.eliminatedAt = Date.now();
    room.discardPile.push(...player.hand);
    player.hand = [];
    if (player.tycoonShieldCoins.length > 0) {
      room.discardPile.push(...player.tycoonShieldCoins);
      player.tycoonShieldCoins = [];
    }
    room.pendingDraws = 0;

    room.lastBanner = {
      id: makeId('bnr'),
      playerId: player.id,
      playerName: player.name,
      survived: false,
      timestamp: Date.now(),
    };

    this.addLog(
      room,
      `💥 ล้มละลาย! บริษัทของ CEO ${player.name} ถูกปิดกิจการและตกรอบทันที!`,
      'danger'
    );

    // Trigger occasional cheeky bot reaction on elimination
    const aliveBots = this.getAlivePlayers(room).filter((p) => p.isBot);
    if (aliveBots.length > 0 && crypto.randomInt(0, 100) < 60) {
      const bot = aliveBots[crypto.randomInt(0, aliveBots.length)];
      const taunt = QUICK_TAUNTS[0]; // 💸 ล้มละลายไปซะ!
      setTimeout(() => {
        if (this.rooms.has(room.roomCode)) {
          this.onReaction?.(room.roomCode, {
            id: makeId('rxn'),
            playerId: bot.id,
            playerName: bot.name,
            avatarId: bot.avatarId,
            emoji: taunt.emoji,
            phrase: taunt.phrase,
            timestamp: Date.now(),
          });
        }
      }, 600);
    }

    if (!this.checkVictory(room)) {
      this.advanceTurn(room);
    }
  }

  private forceEliminatePlayer(
    room: RoomState,
    player: ServerPlayer,
    reason: string
  ): void {
    player.alive = false;
    player.eliminatedAt = Date.now();
    room.discardPile.push(...player.hand);
    player.hand = [];
    if (player.tycoonShieldCoins.length > 0) {
      room.discardPile.push(...player.tycoonShieldCoins);
      player.tycoonShieldCoins = [];
    }

    this.addLog(room, `💀 CEO ${player.name} ถูกตัดสิทธิ์ (${reason})`, 'danger');

    if (room.seeFuture?.playerId === player.id) {
      room.seeFuture = null;
      room.turnSubPhase = 'ACTION';
    }
    if (
      room.pendingFavor?.targetId === player.id ||
      room.pendingFavor?.requesterId === player.id
    ) {
      room.pendingFavor = null;
      room.turnSubPhase = 'ACTION';
    }
    if (room.pendingDefuse?.playerId === player.id) {
      room.pendingDefuse = null;
      room.pendingBankruptcyCard = null;
      room.turnSubPhase = 'ACTION';
    }
    if (room.pendingReinsert?.playerId === player.id) {
      if (room.pendingBankruptcyCard) {
        const idx = crypto.randomInt(0, room.drawDeck.length + 1);
        room.drawDeck.splice(idx, 0, room.pendingBankruptcyCard);
      }
      room.pendingReinsert = null;
      room.pendingBankruptcyCard = null;
      room.turnSubPhase = 'ACTION';
    }

    if (this.checkVictory(room)) return;

    if (room.currentTurnPlayerId === player.id) {
      this.clearActionWindowTimer(room);
      room.actionWindow = null;
      room.pendingDraws = 0;
      this.advanceTurn(room);
    }
  }

  private computeMvpAwards(room: RoomState): MvpAward[] {
    const awards: MvpAward[] = [];
    const pickBest = (selector: (p: ServerPlayer) => number, minVal: number) => {
      let best: ServerPlayer | null = null;
      let bestVal = minVal - 1;
      for (const p of room.players) {
        const v = selector(p);
        if (v > bestVal) {
          bestVal = v;
          best = p;
        }
      }
      return best && bestVal >= minVal ? { player: best, val: bestVal } : null;
    };

    const stopKing = pickBest((p) => p.stats.stopsPlayed, 1);
    if (stopKing) {
      awards.push({
        id: 'stop_king',
        title: 'เจ้าพ่อสายขัด',
        subtitle: 'Executive Veto King',
        emoji: '🛑',
        playerId: stopKing.player.id,
        playerName: stopKing.player.name,
        avatarId: stopKing.player.avatarId,
        valueLabel: `ขัดขวาง ${stopKing.val} ครั้ง`,
      });
    }

    const marketKing = pickBest((p) => p.stats.coinsSpent, 4);
    if (marketKing) {
      awards.push({
        id: 'market_king',
        title: 'ราชาตลาดมืด',
        subtitle: 'Black Market Tycoon',
        emoji: '🏪',
        playerId: marketKing.player.id,
        playerName: marketKing.player.name,
        avatarId: marketKing.player.avatarId,
        valueLabel: `เปย์ไป ${marketKing.val} เหรียญ`,
      });
    }

    const mirrorKing = pickBest((p) => p.stats.mirrorsPlayed, 1);
    if (mirrorKing) {
      awards.push({
        id: 'mirror_king',
        title: 'เทพเจ้าสายโยน',
        subtitle: 'Master Deflector',
        emoji: '🪞',
        playerId: mirrorKing.player.id,
        playerName: mirrorKing.player.name,
        avatarId: mirrorKing.player.avatarId,
        valueLabel: `โยนต่อ ${mirrorKing.val} ครั้ง`,
      });
    }

    const survivor = pickBest((p) => p.stats.bankruptciesDefused, 1);
    if (survivor) {
      awards.push({
        id: 'cat_lives',
        title: 'แมวเก้าชีวิต',
        subtitle: 'Crisis Survivor',
        emoji: '🍀',
        playerId: survivor.player.id,
        playerName: survivor.player.name,
        avatarId: survivor.player.avatarId,
        valueLabel: `รอดล้มละลาย ${survivor.val} ครั้ง`,
      });
    }

    const menace = pickBest((p) => p.stats.skillsPlayed, 2);
    if (menace && awards.length < 4) {
      awards.push({
        id: 'skill_menace',
        title: 'จอมป่วนบอร์ดบริหาร',
        subtitle: 'Boardroom Menace',
        emoji: '⚡',
        playerId: menace.player.id,
        playerName: menace.player.name,
        avatarId: menace.player.avatarId,
        valueLabel: `ลงสกิล ${menace.val} ใบ`,
      });
    }

    return awards.slice(0, 4);
  }

  private checkVictory(room: RoomState): boolean {
    const alive = this.getAlivePlayers(room);
    if (alive.length <= 1) {
      this.clearAllTimers(room);
      room.actionWindow = null;
      room.seeFuture = null;
      room.pendingFavor = null;
      room.pendingDefuse = null;
      room.pendingReinsert = null;
      room.pendingBankruptcyCard = null;
      room.phase = 'GAME_OVER';
      room.turnSubPhase = 'ACTION';

      const winner = alive[0] ?? null;
      room.winnerId = winner?.id ?? null;
      room.winnerName = winner?.name ?? null;
      room.mvpAwards = this.computeMvpAwards(room);

      if (winner) {
        for (const p of room.players) {
          if (p.id === winner.id) {
            p.winStreak += 1;
          } else {
            p.winStreak = 0;
          }
        }
        const streakSuffix =
          winner.winStreak >= 2
            ? ` 🔥 (ชนะติดต่อกัน ${winner.winStreak} สมัย!)`
            : ' 🔥';
        this.addLog(
          room,
          `🏆 ชัยชนะของผู้อยู่รอด! CEO ${winner.name} ครองตลาดแต่เพียงผู้เดียว!${streakSuffix}`,
          'success'
        );
      }
      return true;
    }
    return false;
  }

  private getEffectiveMarketEventMode(room: RoomState): MarketEventMode {
    if (room.settings.marketEventMode) return room.settings.marketEventMode;
    return room.settings.enableMarketEvents === false ? 'OFF' : 'STANDARD';
  }

  private rollSurpriseInterval(aliveCount: number): number {
    const safeAlive = Math.max(2, aliveCount);
    const minTurns = Math.max(3, safeAlive + 1);
    const maxTurns = Math.max(minTurns + 3, safeAlive * 3);
    return crypto.randomInt(minTurns, maxTurns + 1);
  }

  private getBlackMarketDiscount(room: RoomState): number {
    return room.activeMarketEvent?.type === 'BULL_MARKET' &&
      room.activeMarketEvent.remainingTurns > 0
      ? 1
      : 0;
  }

  private triggerRandomMarketEvent(room: RoomState): void {
    const alive = this.getAlivePlayers(room);
    if (alive.length < 2) return;

    const allEvents: MarketEventType[] = [
      'TOM_YUM_CRASH',
      'BULL_MARKET',
      'STIMULUS_GRANT',
      'SEC_AUDIT',
      'BOARDROOM_COUP',
      'STOCK_DIVIDEND',
    ];
    const candidates = allEvents.filter((e) => e !== room.lastMarketEventType);
    const chosen = candidates[crypto.randomInt(0, candidates.length)];
    room.lastMarketEventType = chosen;

    const roundTurns = Math.max(2, alive.length);
    const now = Date.now();
    const evtId = makeId('mkt');

    switch (chosen) {
      case 'TOM_YUM_CRASH': {
        room.activeMarketEvent = {
          id: evtId,
          type: 'TOM_YUM_CRASH',
          emoji: '📉',
          title: 'วิกฤตต้มยำกุ้ง!',
          headline: 'การ์ด "โจมตี +2" อัปเกรดเป็น "+3" ทันที!',
          detail: `มีผลครบ 1 รอบโต๊ะ (${roundTurns} ตา — โดนทุกคนเท่ากันก่อนตลาดกลับปกติ)`,
          remainingTurns: roundTurns,
          totalTurns: roundTurns,
          isOngoingEffect: true,
          timestamp: now,
        };
        this.addLog(
          room,
          `📰 [ข่าวด่วน] 📉 วิกฤตต้มยำกุ้ง! การ์ดโจมตี +2 เพิ่มเป็น +3 ครบ 1 รอบโต๊ะ (${roundTurns} ตา)!`,
          'danger'
        );
        break;
      }

      case 'BULL_MARKET': {
        room.activeMarketEvent = {
          id: evtId,
          type: 'BULL_MARKET',
          emoji: '📈',
          title: 'ตลาดกระทิงพุ่งแรง!',
          headline: 'ดีลตลาดมืดทุกรายการ ลดราคา 1฿ ชั่วคราว!',
          detail: `มีผลครบ 1 รอบโต๊ะ (${roundTurns} ตา — ยัดซอง 4฿ / โล่เจ้าสัว 9฿!)`,
          remainingTurns: roundTurns,
          totalTurns: roundTurns,
          isOngoingEffect: true,
          timestamp: now,
        };
        this.addLog(
          room,
          `📰 [ข่าวด่วน] 📈 ตลาดกระทิง! ดีลตลาดมืดทุกรายการลดราคา 1฿ ครบ 1 รอบโต๊ะ (${roundTurns} ตา)!`,
          'market'
        );
        break;
      }

      case 'STIMULUS_GRANT': {
        const sorted = [...alive].sort((a, b) => a.hand.length - b.hand.length);
        const target = sorted[0];
        const bonusCard: Card = {
          id: makeId('bonus2'),
          ...CARD_DEFINITIONS.COIN_2,
        };
        target.hand.push(bonusCard);
        room.activeMarketEvent = {
          id: evtId,
          type: 'STIMULUS_GRANT',
          emoji: '💸',
          title: 'รัฐแจกเงินเยียวยา!',
          headline: `CEO ${target.name} (การ์ดน้อยสุด) รับเหรียญ 2฿ ฟรี!`,
          detail: 'ช่วยพยุงสภาพคล่องผู้เล่นที่การ์ดในมือน้อยที่สุด (ปะข่าวไว้ 1 รอบโต๊ะ)',
          remainingTurns: roundTurns,
          totalTurns: roundTurns,
          isOngoingEffect: false,
          timestamp: now,
        };
        this.addLog(
          room,
          `📰 [ข่าวด่วน] 💸 รัฐแจกเงินเยียวยา! CEO ${target.name} รับเหรียญ 2฿ ฟรีเข้ามือ!`,
          'success'
        );
        break;
      }

      case 'SEC_AUDIT': {
        const withCards = alive.filter((p) => p.hand.length > 0);
        if (withCards.length === 0) {
          room.activeMarketEvent = null;
          return;
        }
        const sorted = [...withCards].sort(
          (a, b) => b.hand.length - a.hand.length
        );
        const richest = sorted[0];
        const peekCard =
          richest.hand[crypto.randomInt(0, richest.hand.length)];
        room.activeMarketEvent = {
          id: evtId,
          type: 'SEC_AUDIT',
          emoji: '🕵️',
          title: 'ปปง. บุกตรวจบัญชี!',
          headline: `เปิดโปงการ์ดในมือ CEO ${richest.name}: "${peekCard.name}"!`,
          detail: 'แฉการ์ด 1 ใบของคนที่ถือการ์ดเยอะสุดให้ทั้งโต๊ะเห็น (ปะข่าวไว้ 1 รอบโต๊ะ)',
          remainingTurns: roundTurns,
          totalTurns: roundTurns,
          isOngoingEffect: false,
          revealedPlayerName: richest.name,
          revealedCard: peekCard,
          timestamp: now,
        };
        this.addLog(
          room,
          `📰 [ข่าวด่วน] 🕵️ ปปง. บุกตรวจ! แฉการ์ดในมือ CEO ${richest.name}: พบ "${peekCard.name}"!`,
          'warning'
        );
        break;
      }

      case 'BOARDROOM_COUP': {
        if (alive.length >= 3) {
          room.direction = (room.direction * -1) as 1 | -1;
        }
        shuffleInPlace(room.drawDeck);
        room.activeMarketEvent = {
          id: evtId,
          type: 'BOARDROOM_COUP',
          emoji: '🌪️',
          title: 'รัฐประหารบอร์ดบริหาร!',
          headline:
            alive.length >= 3
              ? 'สลับทิศทางการวนรอบโต๊ะ + สับกองจั่วใหม่ทันที!'
              : 'สับกองจั่วใหม่ทั้งหมดทันที!',
          detail: 'แผนที่แอบดูไพ่ไว้พังยับหมดแล้ว! (ปะข่าวไว้ 1 รอบโต๊ะ)',
          remainingTurns: roundTurns,
          totalTurns: roundTurns,
          isOngoingEffect: false,
          timestamp: now,
        };
        this.addLog(
          room,
          `📰 [ข่าวด่วน] 🌪️ รัฐประหารบอร์ด! ${
            alive.length >= 3 ? 'กลับทิศการวน + ' : ''
          }สับกองจั่วใหม่ทั้งหมด!`,
          'warning'
        );
        break;
      }

      case 'STOCK_DIVIDEND': {
        for (const p of alive) {
          p.hand.push({
            id: makeId('bonus1'),
            ...CARD_DEFINITIONS.COIN_1,
          });
        }
        room.activeMarketEvent = {
          id: evtId,
          type: 'STOCK_DIVIDEND',
          emoji: '💰',
          title: 'ปันผลตลาดหุ้น!',
          headline: 'CEO ทุกคนบนโต๊ะรับเหรียญ 1฿ ฟรีคนละ 1 ใบ!',
          detail: 'รวยกันถ้วนหน้า เตรียมไปช้อปตลาดมืดกันได้เลย! (ปะข่าวไว้ 1 รอบโต๊ะ)',
          remainingTurns: roundTurns,
          totalTurns: roundTurns,
          isOngoingEffect: false,
          timestamp: now,
        };
        this.addLog(
          room,
          `📰 [ข่าวด่วน] 💰 ปันผลตลาดหุ้น! CEO ที่รอดชีวิตทุกคนรับเหรียญ 1฿ ฟรีคนละใบ!`,
          'success'
        );
        break;
      }
    }
  }

  private advanceTurn(room: RoomState): void {
    if (this.checkVictory(room)) return;
    room.turnCount += 1;
    const aliveCount = Math.max(2, this.getAlivePlayers(room).length);

    // 1. Tick down or expire existing market event (1 Full Round = aliveCount turns!)
    if (room.activeMarketEvent) {
      if (room.activeMarketEvent.remainingTurns > 1) {
        room.activeMarketEvent = {
          ...room.activeMarketEvent,
          remainingTurns: room.activeMarketEvent.remainingTurns - 1,
        };
      } else {
        const wasOngoing = room.activeMarketEvent.isOngoingEffect;
        const oldTitle = room.activeMarketEvent.title;
        room.activeMarketEvent = null;
        if (wasOngoing) {
          this.addLog(
            room,
            `📰 หมดเวลาข่าว "${oldTitle}" แล้ว — ตลาดกลับเข้าสู่สภาวะปกติ!`,
            'info'
          );
        }
      }
    }

    // 2. Full-Round / Surprise Market Event Triggering!
    const marketMode = this.getEffectiveMarketEventMode(room);
    if (marketMode === 'SURPRISE') {
      room.surpriseTurnsUntilEvent -= 1;
      if (room.surpriseTurnsUntilEvent <= 0) {
        this.triggerRandomMarketEvent(room);
        room.surpriseTurnsUntilEvent = this.rollSurpriseInterval(aliveCount);
      }
    } else if (marketMode === 'STANDARD' || marketMode === 'CUSTOM') {
      room.turnsInCurrentRound += 1;
      if (room.turnsInCurrentRound >= aliveCount) {
        room.turnsInCurrentRound = 0;
        room.roundsSinceMarketEvent += 1;
        const targetRounds =
          marketMode === 'CUSTOM'
            ? Math.max(1, Math.min(5, room.settings.marketEventIntervalRounds ?? 2))
            : 2;
        if (room.roundsSinceMarketEvent >= targetRounds) {
          room.roundsSinceMarketEvent = 0;
          this.triggerRandomMarketEvent(room);
        }
      }
    }

    const next = room.currentTurnPlayerId
      ? this.getNextAlivePlayer(room, room.currentTurnPlayerId)
      : this.getAlivePlayers(room)[0] ?? null;

    room.currentTurnPlayerId = next?.id ?? null;
    room.turnSubPhase = 'ACTION';
    room.botActionsThisTurn = 0;
    room.botKnowsTopIsBankruptcy = false;
    if (next) {
      this.addLog(room, `🎯 ถึงเทิร์นของ CEO ${next.name}`, 'info');
    }
  }

  // ==================== AI BOT ENGINE ====================

  private pickLeastValuableCard(hand: Card[]): Card | null {
    if (hand.length === 0) return null;
    const priority: Record<string, number> = {
      COIN_1: 1,
      COIN_2: 2,
      SHUFFLE: 3,
      BOTTOM_DRAW: 4,
      REVERSE: 5,
      SKIP: 6,
      COIN_3: 7,
      FAVOR: 8,
      STEAL: 9,
      SEE_FUTURE: 10,
      DISCARD_ALL: 11,
      MIMIC: 12,
      DRAW_TWO: 13,
      MIRROR: 14,
      STOP: 15,
      BAILOUT: 99,
    };
    return [...hand].sort(
      (a, b) => (priority[a.type] ?? 50) - (priority[b.type] ?? 50)
    )[0];
  }

  private scheduleBotStep(room: RoomState): void {
    this.clearBotTimer(room);
    if (room.phase !== 'PLAYING') return;

    const code = room.roomCode;

    // 1. Action Window: find first alive bot that hasn't passed and isn't top actor
    if (room.turnSubPhase === 'ACTION_WINDOW' && room.actionWindow) {
      const top = room.actionWindow.stack[room.actionWindow.stack.length - 1];
      const bot = this.getAlivePlayers(room).find(
        (p) =>
          p.isBot &&
          p.id !== top.actorId &&
          !room.actionWindow!.passedPlayerIds.has(p.id)
      );
      if (!bot) return;

      const delay = crypto.randomInt(650, 1200);
      room.botTimer = setTimeout(() => {
        this.runBotActionWindowDecision(code, bot.id);
      }, delay);
      return;
    }

    // 2. Blocking sub-phases (Defuse, Reinsert, Favor, See Future, Action)
    const blockerId = this.getBlockingPlayerId(room);
    if (!blockerId) return;
    const bot = this.getPlayer(room, blockerId);
    if (!bot || !bot.isBot || !bot.alive) return;

    const delay = crypto.randomInt(750, 1250);
    room.botTimer = setTimeout(() => {
      this.runBotTurnDecision(code, bot.id);
    }, delay);
  }

  private runBotActionWindowDecision(roomCode: string, botId: string): void {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING' || room.turnSubPhase !== 'ACTION_WINDOW' || !room.actionWindow) {
      return;
    }
    const bot = this.getPlayer(room, botId);
    if (!bot || !bot.alive) return;

    const evalRes = evaluateActionStack(room.actionWindow.stack);
    const base = room.actionWindow.stack[0];
    const isTargeted = !evalRes.isBaseCanceled && evalRes.effectiveTargetId === bot.id;

    try {
      // Priority 1: If targeted by mirrorable attack and bot holds MIRROR -> deflect!
      if (isTargeted && evalRes.isMirrorable) {
        const mirrorCard = bot.hand.find((c) => c.type === 'MIRROR');
        if (mirrorCard && crypto.randomInt(0, 100) < 82) {
          const opponents = this.getAlivePlayers(room).filter((p) => p.id !== bot.id);
          if (opponents.length > 0) {
            // Prefer bouncing back to attacker or richest player
            const attacker = opponents.find((o) => o.id === base.actorId);
            const target =
              attacker && crypto.randomInt(0, 100) < 60
                ? attacker
                : opponents[crypto.randomInt(0, opponents.length)];
            this.playCard(roomCode, bot.id, mirrorCard.id, target.id);
            return;
          }
        }
      }

      // Priority 2: If targeted by DRAW_TWO/STEAL/FAVOR or DISCARD_ALL hurts bot -> STOP or 5-coin Bribe
      const discardHurtsBot =
        base.effectiveSkillType === 'DISCARD_ALL' &&
        base.discardTargetSkillType != null &&
        bot.hand.some((c) => c.type === base.discardTargetSkillType);

      if (!evalRes.isBaseCanceled && (isTargeted || discardHurtsBot)) {
        const stopCard = bot.hand.find((c) => c.type === 'STOP');
        if (stopCard && crypto.randomInt(0, 100) < 65) {
          this.playCard(roomCode, bot.id, stopCard.id);
          return;
        }
        const bribeCost = this.getEffectiveBlackMarketCost(room, bot, 'BM_5_STOP');
        const bribe5 = findExactCoinSubset(bot.hand, bribeCost);
        if (
          bribe5 &&
          base.effectiveSkillType === 'DRAW_TWO' &&
          crypto.randomInt(0, 100) < 55
        ) {
          this.playBlackMarket(roomCode, bot.id, 'BM_5_STOP', bribe5);
          return;
        }
      }

      // Otherwise pass cleanly
      this.passActionWindow(roomCode, bot.id);
    } catch {
      try {
        this.passActionWindow(roomCode, bot.id);
      } catch {
        // ignore
      }
    }
  }

  private runBotTurnDecision(roomCode: string, botId: string): void {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'PLAYING') return;
    const bot = this.getPlayer(room, botId);
    if (!bot || !bot.alive) return;

    try {
      // Defuse
      if (room.turnSubPhase === 'RESOLVING_DEFUSE' && room.pendingDefuse?.playerId === bot.id) {
        const shield = room.pendingDefuse.hasTycoonShield ? 'TYCOON_SHIELD' : 'BAILOUT';
        this.chooseDefuse(roomCode, bot.id, shield);
        return;
      }

      // Reinsert
      if (room.turnSubPhase === 'RESOLVING_REINSERT' && room.pendingReinsert?.playerId === bot.id) {
        const roll = crypto.randomInt(0, 100);
        const pos =
          roll < 45
            ? 0 // Evil trap right on top!
            : roll < 70
              ? Math.min(1, room.drawDeck.length)
              : 'RANDOM';
        this.reinsertBankruptcy(roomCode, bot.id, pos);
        return;
      }

      // Favor
      if (room.turnSubPhase === 'RESOLVING_FAVOR' && room.pendingFavor?.targetId === bot.id) {
        const least = this.pickLeastValuableCard(bot.hand);
        if (least) this.respondFavor(roomCode, bot.id, least.id);
        return;
      }

      // See Future
      if (room.turnSubPhase === 'RESOLVING_SEE_FUTURE' && room.seeFuture?.playerId === bot.id) {
        const cards = [...room.seeFuture.cards];
        if (room.seeFuture.canReorder && cards.length >= 2) {
          const hasEscape = bot.hand.some((c) =>
            ['SKIP', 'REVERSE', 'DRAW_TWO', 'BOTTOM_DRAW'].includes(c.type)
          );
          const bankIdx = cards.findIndex((c) => c.type === 'BANKRUPTCY');
          if (bankIdx !== -1) {
            const [bCard] = cards.splice(bankIdx, 1);
            if (hasEscape && room.pendingDraws === 0) {
              // Put Bankruptcy right on top for the next CEO!
              cards.unshift(bCard);
              room.botKnowsTopIsBankruptcy = true;
            } else {
              // Put Bankruptcy at index 1 so bot draws safe card 0, next CEO hits Bankruptcy!
              cards.splice(1, 0, bCard);
              room.botKnowsTopIsBankruptcy = false;
            }
          }
          this.finishSeeFuture(roomCode, bot.id, cards.map((c) => c.id));
        } else {
          room.botKnowsTopIsBankruptcy = cards[0]?.type === 'BANKRUPTCY';
          this.finishSeeFuture(roomCode, bot.id);
        }
        return;
      }

      // Main ACTION phase
      if (room.turnSubPhase !== 'ACTION' || room.currentTurnPlayerId !== bot.id) {
        return;
      }

      const aliveOpponents = this.getAlivePlayers(room).filter((p) => p.id !== bot.id);
      const richOpponents = aliveOpponents.filter((p) => p.hand.length > 0);

      // Facing +2 Draw Debt
      if (room.pendingDraws > 0) {
        const d2 = bot.hand.find((c) => c.type === 'DRAW_TWO');
        if (d2) {
          this.playCard(roomCode, bot.id, d2.id);
          return;
        }
        const mimic = bot.hand.find((c) => c.type === 'MIMIC');
        if (mimic && room.lastPlayedSkill?.effectiveType === 'DRAW_TWO') {
          this.playCard(roomCode, bot.id, mimic.id);
          return;
        }
        this.drawCard(roomCode, bot.id);
        return;
      }

      // Cap bot actions per turn so it feels natural and never loops
      if (room.botActionsThisTurn < 2) {
        // 1. Buy Tycoon Shield if possible!
        if (bot.tycoonShieldCoins.length === 0) {
          const shieldCost = this.getEffectiveBlackMarketCost(
            room,
            bot,
            'BM_10_SHIELD'
          );
          const coins10 = findExactCoinSubset(bot.hand, shieldCost);
          if (coins10) {
            room.botActionsThisTurn += 1;
            this.playBlackMarket(roomCode, bot.id, 'BM_10_SHIELD', coins10);
            return;
          }
        }

        // 1.5 Use Bot Active CEO Skill opportunistically!
        if (
          this.isCeoSkillsActive(room) &&
          bot.ceoSkillUsesLeft > 0 &&
          crypto.randomInt(0, 100) < 35
        ) {
          if (bot.avatarId === 'wolf') {
            room.botActionsThisTurn += 1;
            this.useCeoSkill(roomCode, bot.id);
            return;
          }
          if (bot.avatarId === 'shark' && richOpponents.length > 0) {
            const targetWithCoins = richOpponents.find((o) =>
              o.hand.some((c) => isCoinCard(c.type))
            );
            if (targetWithCoins) {
              room.botActionsThisTurn += 1;
              this.useCeoSkill(roomCode, bot.id, targetWithCoins.id);
              return;
            }
          }
          if (bot.avatarId === 'robot' && room.botKnowsTopIsBankruptcy) {
            room.botActionsThisTurn += 1;
            this.useCeoSkill(roomCode, bot.id);
            return;
          }
        }

        // 2. If bot knows top is BANKRUPTCY -> escape or shuffle!
        if (room.botKnowsTopIsBankruptcy) {
          const escapeCard = bot.hand.find((c) =>
            ['DRAW_TWO', 'SKIP', 'REVERSE', 'BOTTOM_DRAW', 'SHUFFLE'].includes(c.type)
          );
          if (escapeCard) {
            room.botActionsThisTurn += 1;
            this.playCard(roomCode, bot.id, escapeCard.id);
            return;
          }
        }

        // 3. Peek with SEE_FUTURE (first action of turn)
        const seeCard = bot.hand.find((c) => c.type === 'SEE_FUTURE');
        if (seeCard && room.botActionsThisTurn === 0 && crypto.randomInt(0, 100) < 70) {
          room.botActionsThisTurn += 1;
          this.playCard(roomCode, bot.id, seeCard.id);
          return;
        }

        // 4. Offensive skills (STEAL, FAVOR, BM_4_STEAL, DISCARD_ALL)
        if (crypto.randomInt(0, 100) < 55) {
          const stealCard = bot.hand.find((c) => c.type === 'STEAL');
          if (stealCard && richOpponents.length > 0) {
            const target = richOpponents[crypto.randomInt(0, richOpponents.length)];
            room.botActionsThisTurn += 1;
            this.playCard(roomCode, bot.id, stealCard.id, target.id);
            return;
          }

          const favorCard = bot.hand.find((c) => c.type === 'FAVOR');
          if (favorCard && richOpponents.length > 0) {
            const target = richOpponents[crypto.randomInt(0, richOpponents.length)];
            room.botActionsThisTurn += 1;
            this.playCard(roomCode, bot.id, favorCard.id, target.id);
            return;
          }

          const coins4 = findExactCoinSubset(bot.hand, 4);
          if (coins4 && richOpponents.length > 0 && crypto.randomInt(0, 100) < 40) {
            const target = richOpponents[crypto.randomInt(0, richOpponents.length)];
            room.botActionsThisTurn += 1;
            this.playBlackMarket(roomCode, bot.id, 'BM_4_STEAL', coins4, target.id);
            return;
          }
        }

        // 5. Turn-ending attack/escape cards when deck is getting tense
        const dangerRatio = room.drawDeck.length <= 20 ? 65 : 30;
        if (crypto.randomInt(0, 100) < dangerRatio) {
          const endCard = bot.hand.find((c) =>
            ['DRAW_TWO', 'SKIP', 'REVERSE', 'BOTTOM_DRAW'].includes(c.type)
          );
          if (endCard) {
            room.botActionsThisTurn += 1;
            this.playCard(roomCode, bot.id, endCard.id);
            return;
          }
        }
      }

      // Default: Draw 1 card to end turn
      this.drawCard(roomCode, bot.id);
    } catch {
      try {
        if (room.turnSubPhase === 'ACTION' && room.currentTurnPlayerId === bot.id) {
          this.drawCard(roomCode, bot.id);
        }
      } catch {
        // ignore
      }
    }
  }

  private requireRoom(roomCode: string): RoomState {
    const room = this.rooms.get(roomCode.toUpperCase());
    if (!room) throw new Error('ไม่พบห้องประชุมนี้');
    return room;
  }

  private requirePlayer(room: RoomState, playerId: string): ServerPlayer {
    const p = this.getPlayer(room, playerId);
    if (!p) throw new Error('ไม่พบข้อมูลผู้เล่นในห้องนี้');
    return p;
  }

  public getClientState(
    roomCode: string,
    viewerPlayerId: string
  ): ClientGameState | null {
    const room = this.rooms.get(roomCode.toUpperCase());
    if (!room) return null;

    const viewer = this.getPlayer(room, viewerPlayerId);
    if (!viewer) return null;

    const skillsActive = this.isCeoSkillsActive(room);
    const viewerIsEagle = skillsActive && viewer.avatarId === 'eagle';
    const viewerIsRobot = skillsActive && viewer.avatarId === 'robot';

    const publicPlayers: PublicPlayer[] = room.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatarId: p.avatarId,
      isHost: p.isHost,
      isBot: p.isBot,
      alive: p.alive,
      connected: p.connected,
      handCount: p.hand.length,
      hasTycoonShield: p.tycoonShieldCoins.length > 0,
      winStreak: p.winStreak,
      ceoSkillUsesLeft: p.ceoSkillUsesLeft,
      visibleCoinsTotal: viewerIsEagle
        ? p.hand.reduce((sum, c) => sum + getCoinValue(c), 0)
        : undefined,
      eliminatedAt: p.eliminatedAt,
      stats: p.stats,
    }));

    let actionWindowPublic: ActionWindowPublicState | null = null;
    if (room.actionWindow) {
      const evalRes = evaluateActionStack(room.actionWindow.stack);
      actionWindowPublic = {
        stack: room.actionWindow.stack,
        expiresAt: room.actionWindow.expiresAt,
        durationMs: room.actionWindow.durationMs,
        passedPlayerIds: Array.from(room.actionWindow.passedPlayerIds),
        isCurrentlyCanceled: evalRes.isBaseCanceled,
        currentEffectiveTargetId: evalRes.effectiveTargetId,
        currentEffectiveTargetName: evalRes.effectiveTargetName,
        isMirrorable: evalRes.isMirrorable,
      };
    }

    const seeFutureForViewer =
      room.seeFuture && room.seeFuture.playerId === viewerPlayerId
        ? room.seeFuture
        : null;

    const now = Date.now();
    const privateCeoPeek =
      viewer.privateCeoPeek && viewer.privateCeoPeek.expiresAt > now
        ? viewer.privateCeoPeek
        : null;

    let ceoDraftPublic: CeoDraftPublicState | null = null;
    if (room.phase === 'DRAFTING' && room.ceoDraft) {
      ceoDraftPublic = {
        expiresAt: room.ceoDraft.expiresAt,
        myChoices: room.ceoDraft.choicesByPlayerId.get(viewer.id) ?? [],
        myPickedAvatarId:
          room.ceoDraft.pickedByPlayerId.get(viewer.id) ?? null,
        readyCount: room.ceoDraft.pickedByPlayerId.size,
        totalCount: room.players.length,
      };
    }

    let bankruptcyRiskPct: number | null = null;
    if (viewerIsRobot && room.phase === 'PLAYING') {
      const bankCount = room.drawDeck.filter(
        (c) => c.type === 'BANKRUPTCY'
      ).length;
      bankruptcyRiskPct =
        room.drawDeck.length > 0
          ? Math.round((bankCount / room.drawDeck.length) * 100)
          : 0;
    }

    return {
      roomCode: room.roomCode,
      phase: room.phase,
      mode: room.mode,
      settings: room.settings,
      turnSubPhase: room.turnSubPhase,
      players: publicPlayers,
      myId: viewer.id,
      myHand: viewer.hand,
      drawDeckCount: room.drawDeck.length,
      discardPileTop:
        room.discardPile.length > 0
          ? room.discardPile[room.discardPile.length - 1]
          : null,
      discardPileCount: room.discardPile.length,
      lastPlayedSkill: room.lastPlayedSkill,
      currentTurnPlayerId: room.currentTurnPlayerId,
      turnExpiresAt: room.turnExpiresAt,
      direction: room.direction,
      pendingDraws: room.pendingDraws,
      actionWindow: actionWindowPublic,
      seeFuture: seeFutureForViewer,
      pendingFavor: room.pendingFavor,
      pendingDefuse: room.pendingDefuse,
      pendingReinsert: room.pendingReinsert,
      winnerId: room.winnerId,
      winnerName: room.winnerName,
      mvpAwards: room.mvpAwards,
      logs: room.logs,
      chatMessages: room.chatMessages,
      lastBanner: room.lastBanner,
      activeMarketEvent: room.activeMarketEvent,
      blackMarketDiscount: this.getBlackMarketDiscount(room),
      lastCeoSkillBanner: room.lastCeoSkillBanner,
      privateCeoPeek,
      ceoDraft: ceoDraftPublic,
      bankruptcyRiskPct,
      serverTime: now,
    };
  }
}
