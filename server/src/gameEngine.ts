import crypto from 'crypto';
import {
  ActionStackItem,
  ActionWindowPublicState,
  BankruptcyBanner,
  BlackMarketDealType,
  Card,
  ClientGameState,
  GameLogEntry,
  GameMode,
  JoinRoomResult,
  LastPlayedSkill,
  PendingDefuseState,
  PendingFavorState,
  PendingReinsertState,
  PendingSeeFutureState,
  PublicPlayer,
  RoomPhase,
  SkillCardType,
  TurnSubPhase,
} from '../../shared/types';
import {
  BLACK_MARKET_DEALS,
  BLOCKED_BY_DRAW_DEBT,
  CARD_DEFINITIONS,
  createFull124Deck,
  getCoinValue,
  isCoinCard,
  isSkillCard,
  MIRRORABLE_SKILL_TYPES,
  TARGETED_SKILL_TYPES,
} from '../../shared/cards';

export const ACTION_WINDOW_MS = 5000;
const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_LOGS = 60;

export interface ServerPlayer {
  id: string;
  reconnectToken: string;
  socketId: string | null;
  name: string;
  isHost: boolean;
  alive: boolean;
  connected: boolean;
  hand: Card[];
  tycoonShieldCoins: Card[];
  eliminatedAt?: number;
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
  turnSubPhase: TurnSubPhase;
  players: ServerPlayer[];
  drawDeck: Card[];
  discardPile: Card[];
  lastPlayedSkill: LastPlayedSkill | null;
  currentTurnPlayerId: string | null;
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
  logs: GameLogEntry[];
  lastBanner: BankruptcyBanner | null;
  createdAt: number;
}

export type BroadcastFn = (roomCode: string) => void;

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
  private actionWindowMs: number;

  constructor(onBroadcast: BroadcastFn, actionWindowMs = ACTION_WINDOW_MS) {
    this.onBroadcast = onBroadcast;
    this.actionWindowMs = actionWindowMs;
  }

  public getRoom(roomCode: string): RoomState | undefined {
    return this.rooms.get(roomCode.toUpperCase());
  }

  public getSocketMembership(socketId: string): { roomCode: string; playerId: string } | undefined {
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

  private addLog(room: RoomState, text: string, tone: GameLogEntry['tone'] = 'info'): void {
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

  private getNextAlivePlayer(room: RoomState, fromPlayerId: string, dir?: 1 | -1): ServerPlayer | null {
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

  public createRoom(playerName: string, socketId: string): JoinRoomResult {
    const cleanName = playerName.trim().slice(0, 20);
    if (!cleanName) throw new Error('กรุณากรอกชื่อ CEO ของคุณ');

    const roomCode = this.generateRoomCode();
    const player: ServerPlayer = {
      id: makeId('ceo'),
      reconnectToken: makeId('tok'),
      socketId,
      name: cleanName,
      isHost: true,
      alive: true,
      connected: true,
      hand: [],
      tycoonShieldCoins: [],
    };

    const room: RoomState = {
      roomCode,
      phase: 'LOBBY',
      mode: 'NORMAL',
      turnSubPhase: 'ACTION',
      players: [player],
      drawDeck: [],
      discardPile: [],
      lastPlayedSkill: null,
      currentTurnPlayerId: null,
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
      logs: [],
      lastBanner: null,
      createdAt: Date.now(),
    };

    this.addLog(room, `🏢 CEO ${cleanName} เปิดห้องประชุม #${roomCode}`, 'info');
    this.rooms.set(roomCode, room);
    this.socketIndex.set(socketId, { roomCode, playerId: player.id });
    this.onBroadcast(roomCode);

    return {
      roomCode,
      playerId: player.id,
      reconnectToken: player.reconnectToken,
    };
  }

  public joinRoom(roomCodeRaw: string, playerName: string, socketId: string): JoinRoomResult {
    const roomCode = roomCodeRaw.trim().toUpperCase();
    const cleanName = playerName.trim().slice(0, 20);
    if (!cleanName) throw new Error('กรุณากรอกชื่อ CEO ของคุณ');
    if (roomCode.length !== 4) throw new Error('รหัสห้องต้องเป็นตัวอักษร 4 หลัก');

    const room = this.rooms.get(roomCode);
    if (!room) throw new Error(`ไม่พบห้องรหัส "${roomCode}"`);
    if (room.phase !== 'LOBBY') throw new Error('เกมในห้องนี้เริ่มไปแล้ว ไม่สามารถเข้าร่วมได้');
    if (room.players.length >= 10) throw new Error('ห้องเต็มแล้ว (รองรับสูงสุด 10 CEO)');

    const dupName = room.players.some(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    const finalName = dupName ? `${cleanName} #${room.players.length + 1}` : cleanName;

    const player: ServerPlayer = {
      id: makeId('ceo'),
      reconnectToken: makeId('tok'),
      socketId,
      name: finalName,
      isHost: false,
      alive: true,
      connected: true,
      hand: [],
      tycoonShieldCoins: [],
    };

    room.players.push(player);
    this.socketIndex.set(socketId, { roomCode, playerId: player.id });
    this.addLog(room, `💼 CEO ${finalName} เข้าร่วมห้องประชุม`, 'info');
    this.onBroadcast(roomCode);

    return {
      roomCode,
      playerId: player.id,
      reconnectToken: player.reconnectToken,
    };
  }

  public reconnectPlayer(roomCodeRaw: string, reconnectToken: string, socketId: string): JoinRoomResult {
    const roomCode = roomCodeRaw.trim().toUpperCase();
    const room = this.rooms.get(roomCode);
    if (!room) throw new Error('ไม่พบห้องนี้แล้ว');

    const player = room.players.find((p) => p.reconnectToken === reconnectToken);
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

    if (room.phase === 'LOBBY') {
      // Remove disconnected player in lobby cleanly if no one else, or keep briefly
      // Actually removing cleanly if all disconnected cleans up memory
      this.addLog(room, `⚠️ CEO ${player.name} หลุดการเชื่อมต่อ`, 'warning');
      this.ensureConnectedHost(room);
    } else {
      this.addLog(room, `⚠️ CEO ${player.name} ขาดการเชื่อมต่อชั่วคราว (สามารถรีเฟรชเพื่อกลับมาได้)`, 'warning');
      this.ensureConnectedHost(room);
    }

    if (room.players.every((p) => !p.connected)) {
      // Schedule room cleanup if empty/all disconnected for 2 minutes
      setTimeout(() => {
        const current = this.rooms.get(room.roomCode);
        if (current && current.players.every((p) => !p.connected)) {
          this.clearActionWindowTimer(current);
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
      if (room.players.length === 0) {
        this.clearActionWindowTimer(room);
        this.rooms.delete(room.roomCode);
        return;
      }
      this.ensureConnectedHost(room);
      this.onBroadcast(room.roomCode);
      return;
    }

    // Mid-game voluntary leave: eliminate the player cleanly so the game continues
    player.connected = false;
    player.socketId = null;
    if (player.alive) {
      this.forceEliminatePlayer(room, player, 'ลาออกจากบริษัทกลางคัน (ออกจากห้อง)');
    }
    this.ensureConnectedHost(room);
    this.onBroadcast(room.roomCode);
  }

  private ensureConnectedHost(room: RoomState): void {
    const currentHost = room.players.find((p) => p.isHost);
    if (currentHost && currentHost.connected) return;
    const candidate = room.players.find((p) => p.connected) ?? room.players[0];
    if (!candidate) return;
    for (const p of room.players) {
      p.isHost = p.id === candidate.id;
    }
  }

  public setGameMode(roomCode: string, playerId: string, mode: GameMode): void {
    const room = this.requireRoom(roomCode);
    const player = this.requirePlayer(room, playerId);
    if (!player.isHost) throw new Error('เฉพาะ Host เท่านั้นที่เปลี่ยนโหมดเกมได้');
    if (room.phase !== 'LOBBY') throw new Error('เปลี่ยนโหมดได้เฉพาะตอนอยู่ในล็อบบี้เท่านั้น');

    room.mode = mode;
    this.addLog(
      room,
      `⚙️ Host เปลี่ยนโหมดเป็น ${mode === 'NORMAL' ? 'โหมดปกติ (Normal)' : 'โหมดฮาร์ดคอร์ (Hardcore — ล้มละลาย 9 ใบ!)'}`,
      'info'
    );
    this.onBroadcast(room.roomCode);
  }

  public kickDisconnectedInLobby(roomCode: string, hostId: string, targetId: string): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) throw new Error('เฉพาะ Host เท่านั้น');
    if (hostId === targetId) throw new Error('ไม่สามารถเตะตัวเองได้');

    const target = this.requirePlayer(room, targetId);
    if (room.phase === 'LOBBY') {
      room.players = room.players.filter((p) => p.id !== targetId);
      if (target.socketId) this.socketIndex.delete(target.socketId);
      this.addLog(room, `🚫 Host เชิญ CEO ${target.name} ออกจากห้อง`, 'warning');
      this.onBroadcast(room.roomCode);
      return;
    }

    if (room.phase === 'PLAYING' && !target.connected && target.alive) {
      this.forceEliminatePlayer(room, target, 'ขาดการเชื่อมต่อและถูก Host ตัดสิทธิ์');
      this.onBroadcast(room.roomCode);
    }
  }

  public startGame(roomCode: string, hostId: string): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) throw new Error('เฉพาะ Host เท่านั้นที่เริ่มเกมได้');
    if (room.phase === 'PLAYING') throw new Error('เกมกำลังดำเนินอยู่แล้ว');

    // Remove disconnected players if restarting from lobby/game over
    room.players = room.players.filter((p) => p.connected);
    this.ensureConnectedHost(room);

    const n = room.players.length;
    if (n < 2 || n > 10) {
      throw new Error('ต้องมี CEO ที่เชื่อมต่ออยู่ระหว่าง 2 ถึง 10 คนเพื่อเริ่มเกม');
    }

    this.clearActionWindowTimer(room);

    // Exact 124-Card Setup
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
      // Deal 4 cards from 104-card pool + 1 BAILOUT = 5 cards total
      const dealt = mainPool.splice(0, 4);
      const bailout = bailoutCards.pop();
      if (!bailout) throw new Error('Internal deck error: insufficient BAILOUT cards');
      p.hand = [...dealt, bailout];
    }

    // Place 1 BAILOUT + Bankruptcy cards (N - 1 for Normal, or 9 for Hardcore) into remaining draw deck
    const deckBailout = bailoutCards.pop();
    const bankruptcyCount = room.mode === 'HARDCORE' ? 9 : n - 1;
    const selectedBankruptcies = bankruptcyCards.slice(0, bankruptcyCount);

    const finalDrawDeck: Card[] = [
      ...mainPool,
      ...(deckBailout ? [deckBailout] : []),
      ...selectedBankruptcies,
    ];
    shuffleInPlace(finalDrawDeck);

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
    room.winnerId = null;
    room.winnerName = null;
    room.lastBanner = null;
    room.logs = [];

    const firstPlayer = room.players[crypto.randomInt(0, room.players.length)];
    room.currentTurnPlayerId = firstPlayer.id;

    this.addLog(
      room,
      `🚀 เริ่มศึก The Great Bankruptcy! (${n} CEO | โหมด ${room.mode === 'NORMAL' ? 'ปกติ' : 'ฮาร์ดคอร์'} | ล้มละลาย ${bankruptcyCount} ใบในกอง)`,
      'success'
    );
    this.addLog(room, `🎯 เทิร์นแรกเป็นของ CEO ${firstPlayer.name}`, 'action');
    this.onBroadcast(room.roomCode);
  }

  public returnToLobby(roomCode: string, hostId: string): void {
    const room = this.requireRoom(roomCode);
    const host = this.requirePlayer(room, hostId);
    if (!host.isHost) throw new Error('เฉพาะ Host เท่านั้น');

    this.clearActionWindowTimer(room);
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
    room.winnerId = null;
    room.winnerName = null;
    room.lastBanner = null;

    room.players = room.players.filter((p) => p.connected);
    for (const p of room.players) {
      p.alive = true;
      p.hand = [];
      p.tycoonShieldCoins = [];
      p.eliminatedAt = undefined;
    }
    this.ensureConnectedHost(room);
    this.addLog(room, `🔄 กลับเข้าสู่ห้องล็อบบี้เพื่อเตรียมรอบใหม่`, 'info');
    this.onBroadcast(room.roomCode);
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
        this.onBroadcast(room.roomCode);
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
        this.onBroadcast(room.roomCode);
        return;
      }

      throw new Error('ช่วง Action Window ลงแทรกได้เฉพาะ "กูว่าไม่เวิร์คว่ะ", "กูไม่รับ" หรือ "ยัดซอง 5 เหรียญ" เท่านั้น');
    }

    // 2. Normal Turn Action Phase
    if (room.turnSubPhase !== 'ACTION') {
      throw new Error('กรุณารอให้ขั้นตอนปัจจุบันเสร็จสิ้นก่อน');
    }
    if (room.currentTurnPlayerId !== player.id) {
      throw new Error('ยังไม่ถึงเทิร์นของคุณ');
    }
    if (!isSkillCard(card.type)) {
      throw new Error('การ์ดใบนี้ไม่สามารถกดลงเล่นโดยตรงได้ (เหรียญใช้ในตลาดมืด, กองทุนใช้ตอนโดนล้มละลาย)');
    }
    if (card.type === 'STOP' || card.type === 'MIRROR') {
      throw new Error(`การ์ด "${card.name}" ใช้ลงแทรกเฉพาะช่วง Action Window เท่านั้น`);
    }

    // Determine effective skill (for MIMIC)
    let effectiveSkillType: SkillCardType | null = card.type;
    if (card.type === 'MIMIC') {
      const prev = room.lastPlayedSkill?.effectiveType ?? null;
      if (!prev || prev === 'STOP' || prev === 'MIRROR') {
        // Discards with no effect per exact rule
        player.hand.splice(cardIdx, 1);
        room.discardPile.push(card);
        room.lastPlayedSkill = {
          cardType: 'MIMIC',
          effectiveType: prev,
          playedByName: player.name,
        };
        this.addLog(
          room,
          `🃏 CEO ${player.name} เล่น "ไอเดียมึงเป็นของกูแล้ว" แต่สกิลล่าสุด${prev ? ` (${CARD_DEFINITIONS[prev].name})` : 'ยังไม่มี'} ก๊อปปี้ไม่ได้ — ทิ้งการ์ดฟรี!`,
          'info'
        );
        this.onBroadcast(room.roomCode);
        return;
      }
      effectiveSkillType = prev;
    }

    // Enforce +2 Draw Debt Restriction
    if (room.pendingDraws > 0 && BLOCKED_BY_DRAW_DEBT.has(effectiveSkillType)) {
      throw new Error(
        `ติดโทษจั่วสะสม +${room.pendingDraws} ห้ามใช้ "${CARD_DEFINITIONS[effectiveSkillType].name}" หนีโทษ! (ต้องจั่วให้ครบ หรือทบด้วย "โดน +2 กูไปดิ")`
      );
    }

    // Validate Target if needed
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

    // Capture previous skill for DISCARD_ALL before overwriting lastPlayedSkill
    const discardTargetSkillType: SkillCardType | null =
      effectiveSkillType === 'DISCARD_ALL'
        ? room.lastPlayedSkill?.cardType ?? null
        : null;

    // Remove card from hand & push to discard
    player.hand.splice(cardIdx, 1);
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
    this.onBroadcast(room.roomCode);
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

    // Validate exact change coin cards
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

    if (totalValue !== dealDef.cost) {
      throw new Error(
        `ตลาดมืดรับเฉพาะเงินพอดีเป๊ะ (ไม่มีเงินทอน)! ต้องจ่าย ${dealDef.cost} เหรียญ แต่คุณเลือก ${totalValue} เหรียญ`
      );
    }

    // Case 1: BM_5_STOP (Out of turn during ACTION_WINDOW)
    if (dealType === 'BM_5_STOP') {
      if (room.turnSubPhase !== 'ACTION_WINDOW' || !room.actionWindow) {
        throw new Error('"ยัดซองสั่งเบรก (5 เหรียญ)" ใช้ได้เฉพาะช่วง Action Window เท่านั้น');
      }
      const top = room.actionWindow.stack[room.actionWindow.stack.length - 1];
      if (top.actorId === player.id) {
        throw new Error('ไม่สามารถยัดซองขัดขวางการกระทำของตัวเองได้');
      }

      // Discard selected coins (do NOT overwrite lastPlayedSkill!)
      player.hand = player.hand.filter((c) => !uniqueIds.has(c.id));
      room.discardPile.push(...selectedCards);

      const item: ActionStackItem = {
        id: makeId('stk'),
        kind: 'BM_5_STOP',
        actorId: player.id,
        actorName: player.name,
        label: `${player.name} จ่าย 5 เหรียญ "ยัดซองสั่งเบรก"!`,
      };
      this.pushToActionWindow(room, item);
      this.addLog(room, `💵 CEO ${player.name} จ่าย 5 เหรียญ "ยัดซองสั่งเบรก" ขัดขวาง!`, 'market');
      this.onBroadcast(room.roomCode);
      return;
    }

    // All other Black Market deals must be on own turn during ACTION
    if (room.turnSubPhase !== 'ACTION') {
      throw new Error('กรุณารอให้ขั้นตอนปัจจุบันเสร็จสิ้นก่อน');
    }
    if (room.currentTurnPlayerId !== player.id) {
      throw new Error('ดีลนี้ซื้อได้เฉพาะในเทิร์นของคุณเท่านั้น');
    }

    // Case 2: BM_4_STEAL (Retail Zone — interruptible)
    if (dealType === 'BM_4_STEAL') {
      if (!targetId) throw new Error('กรุณาเลือกคู่แข่งเป้าหมาย');
      if (targetId === player.id) throw new Error('ไม่สามารถฉกการ์ดตัวเองได้');
      const target = this.requirePlayer(room, targetId);
      if (!target.alive) throw new Error('เป้าหมายล้มละลายไปแล้ว');

      player.hand = player.hand.filter((c) => !uniqueIds.has(c.id));
      room.discardPile.push(...selectedCards);

      const baseItem: ActionStackItem = {
        id: makeId('stk'),
        kind: 'BM_4_STEAL',
        actorId: player.id,
        actorName: player.name,
        targetId: target.id,
        targetName: target.name,
        label: `${player.name} จ่าย 4 เหรียญ "จ้างนักสืบแอบฉก" ใส่ ${target.name}`,
      };
      this.addLog(room, `🕵️ ${baseItem.label}`, 'market');
      this.openActionWindow(room, baseItem);
      this.onBroadcast(room.roomCode);
      return;
    }

    // Zone 2: Tycoon Zone (> 5 Coins — UNSTOPPABLE, resolves immediately!)
    if (dealType === 'BM_10_SHIELD') {
      if (player.tycoonShieldCoins.length > 0) {
        throw new Error('คุณมี "กองทุนเจ้าสัว 10 เหรียญ" เปิดใช้งานบนโปรไฟล์อยู่แล้ว');
      }
      player.hand = player.hand.filter((c) => !uniqueIds.has(c.id));
      // Coins move onto public profile (NOT discarded until used!)
      player.tycoonShieldCoins = selectedCards;

      this.addLog(
        room,
        `👑 [โซนเจ้าสัว] CEO ${player.name} จ่าย 10 เหรียญตั้ง "กองทุนเจ้าสัว"! (โล่กันล้มละลาย 1 ครั้ง — ห้ามขัดขวาง!)`,
        'market'
      );
      this.onBroadcast(room.roomCode);
      return;
    }

    if (dealType === 'BM_7_PEEK' || dealType === 'BM_9_LOCK') {
      player.hand = player.hand.filter((c) => !uniqueIds.has(c.id));
      room.discardPile.push(...selectedCards);

      const canReorder = dealType === 'BM_9_LOCK';
      const label = canReorder ? 'ล็อกผลตลาด (9 เหรียญ)' : 'ซื้อโผวงใน (7 เหรียญ)';
      this.addLog(
        room,
        `👑 [โซนเจ้าสัว] CEO ${player.name} ใช้ดีล "${label}" (ห้ามขัดขวาง!)`,
        'market'
      );
      this.enterSeeFuture(room, player, canReorder, label);
      this.onBroadcast(room.roomCode);
      return;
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

    // Resolve early if every other alive connected player has passed
    const eligibleResponders = this.getAlivePlayers(room).filter(
      (p) => p.id !== top.actorId && p.connected
    );
    const allPassed = eligibleResponders.every((p) =>
      room.actionWindow!.passedPlayerIds.has(p.id)
    );

    if (allPassed) {
      this.resolveActionWindow(room.roomCode);
    } else {
      this.onBroadcast(room.roomCode);
    }
  }

  private openActionWindow(room: RoomState, baseItem: ActionStackItem): void {
    this.clearActionWindowTimer(room);
    room.turnSubPhase = 'ACTION_WINDOW';
    room.actionWindow = {
      stack: [baseItem],
      expiresAt: Date.now() + this.actionWindowMs,
      durationMs: this.actionWindowMs,
      passedPlayerIds: new Set<string>(),
      timer: null,
    };
    this.scheduleActionWindowTimer(room);
  }

  private pushToActionWindow(room: RoomState, item: ActionStackItem): void {
    if (!room.actionWindow) return;
    this.clearActionWindowTimer(room);
    room.actionWindow.stack.push(item);
    room.actionWindow.passedPlayerIds.clear();
    room.actionWindow.expiresAt = Date.now() + this.actionWindowMs;
    this.scheduleActionWindowTimer(room);
  }

  private scheduleActionWindowTimer(room: RoomState): void {
    if (!room.actionWindow) return;
    const code = room.roomCode;
    room.actionWindow.timer = setTimeout(() => {
      this.resolveActionWindow(code);
    }, this.actionWindowMs);
  }

  /** Exposed primarily for deterministic testing and internal timer trigger */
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
      this.onBroadcast(room.roomCode);
      return;
    }

    const actor = this.getPlayer(room, base.actorId);
    if (!actor || !actor.alive) {
      room.turnSubPhase = 'ACTION';
      this.onBroadcast(room.roomCode);
      return;
    }

    // Check if BM_4_STEAL
    if (base.kind === 'BM_4_STEAL') {
      this.executeSteal(room, actor, evalRes.effectiveTargetId, 'นักสืบแอบฉก');
      room.turnSubPhase = 'ACTION';
      this.onBroadcast(room.roomCode);
      return;
    }

    const skill = base.effectiveSkillType;
    if (!skill) {
      room.turnSubPhase = 'ACTION';
      this.onBroadcast(room.roomCode);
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

        const newDebt = room.pendingDraws + 2;
        room.pendingDraws = newDebt;
        if (target && target.alive) {
          room.currentTurnPlayerId = target.id;
          this.addLog(
            room,
            `🔥 CEO ${target.name} รับโทษ +2! ต้องจั่วสะสมทั้งหมด ${newDebt} ใบ (หรือทบ +2 ต่อไป!)`,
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
            `🔄 เปลี่ยนทิศทางการวนเป็น ${room.direction === 1 ? 'ตามเข็มนาฬิกา (→)' : 'ทวนเข็มนาฬิกา (←)'} และจบเทิร์นทันที!`,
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

    this.onBroadcast(room.roomCode);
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
      this.addLog(
        room,
        `🤷 CEO ${target.name} ไม่มีการ์ดเหลือในมือให้ฉก!`,
        'info'
      );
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
    this.onBroadcast(room.roomCode);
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
    this.onBroadcast(room.roomCode);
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
    this.onBroadcast(room.roomCode);
  }

  private executeDraw(room: RoomState, player: ServerPlayer, fromBottom: boolean): void {
    if (room.drawDeck.length === 0) {
      this.addLog(room, `📭 กองจั่วหมดแล้ว! ข้ามไปเทิร์นถัดไป`, 'warning');
      room.pendingDraws = 0;
      this.advanceTurn(room);
      return;
    }

    const drawn = fromBottom ? room.drawDeck.pop()! : room.drawDeck.shift()!;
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

      // No shield -> Eliminated immediately!
      this.eliminateByBankruptcy(room, player, drawn);
      return;
    }

    // Normal card drawn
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

    this.onBroadcast(room.roomCode);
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

    this.onBroadcast(room.roomCode);
  }

  private eliminateByBankruptcy(
    room: RoomState,
    player: ServerPlayer,
    _bankruptcyCard: Card
  ): void {
    player.alive = false;
    player.eliminatedAt = Date.now();
    // Discard all player's hand cards (and any coins)
    room.discardPile.push(...player.hand);
    player.hand = [];
    if (player.tycoonShieldCoins.length > 0) {
      room.discardPile.push(...player.tycoonShieldCoins);
      player.tycoonShieldCoins = [];
    }
    // The bankruptcyCard is removed from the game (not put in drawDeck or discardPile)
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

    // Clean up any pending sub-phase held by this player
    if (room.seeFuture?.playerId === player.id) {
      room.seeFuture = null;
      room.turnSubPhase = 'ACTION';
    }
    if (room.pendingFavor?.targetId === player.id || room.pendingFavor?.requesterId === player.id) {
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
        // Put bankruptcy back at a random position so deck remains balanced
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

  private checkVictory(room: RoomState): boolean {
    const alive = this.getAlivePlayers(room);
    if (alive.length <= 1) {
      this.clearActionWindowTimer(room);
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

      if (winner) {
        this.addLog(
          room,
          `🏆 ชัยชนะของผู้อยู่รอด! CEO ${winner.name} ครองตลาดแต่เพียงผู้เดียว!`,
          'success'
        );
      }
      return true;
    }
    return false;
  }

  private advanceTurn(room: RoomState): void {
    if (this.checkVictory(room)) return;
    const next = room.currentTurnPlayerId
      ? this.getNextAlivePlayer(room, room.currentTurnPlayerId)
      : this.getAlivePlayers(room)[0] ?? null;

    room.currentTurnPlayerId = next?.id ?? null;
    room.turnSubPhase = 'ACTION';
    if (next) {
      this.addLog(room, `🎯 ถึงเทิร์นของ CEO ${next.name}`, 'info');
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

  /**
   * Builds a strictly Anti-Cheat client projection for a specific player.
   * NEVER leaks draw deck order or any opponent's hand contents!
   */
  public getClientState(roomCode: string, viewerPlayerId: string): ClientGameState | null {
    const room = this.rooms.get(roomCode.toUpperCase());
    if (!room) return null;

    const viewer = this.getPlayer(room, viewerPlayerId);
    if (!viewer) return null;

    const publicPlayers: PublicPlayer[] = room.players.map((p) => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      alive: p.alive,
      connected: p.connected,
      handCount: p.hand.length,
      hasTycoonShield: p.tycoonShieldCoins.length > 0,
      eliminatedAt: p.eliminatedAt,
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

    // Only send the top-3 peeked cards to the player who is peeking!
    const seeFutureForViewer =
      room.seeFuture && room.seeFuture.playerId === viewerPlayerId
        ? room.seeFuture
        : null;

    return {
      roomCode: room.roomCode,
      phase: room.phase,
      mode: room.mode,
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
      direction: room.direction,
      pendingDraws: room.pendingDraws,
      actionWindow: actionWindowPublic,
      seeFuture: seeFutureForViewer,
      pendingFavor: room.pendingFavor,
      pendingDefuse: room.pendingDefuse,
      pendingReinsert: room.pendingReinsert,
      winnerId: room.winnerId,
      winnerName: room.winnerName,
      logs: room.logs,
      lastBanner: room.lastBanner,
      serverTime: Date.now(),
    };
  }
}
