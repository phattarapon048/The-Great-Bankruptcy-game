import assert from 'assert';
import { GameEngine } from './gameEngine';
import { createFull124Deck, CARD_DEFINITIONS } from '../../shared/cards';
import { Card, CardType, TableReaction } from '../../shared/types';
import { findExactCoinSubset } from '../../shared/coins';

function makeCard(type: CardType, idx = 99): Card {
  const def = CARD_DEFINITIONS[type];
  return {
    id: `TEST_${type}_${idx}`,
    type,
    tier: def.tier,
    name: def.name,
    subtitle: def.subtitle,
    description: def.description,
    coinValue: def.coinValue,
  };
}

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✅ ${name}`);
    passed++;
  } catch (err) {
    console.error(`❌ ${name}`);
    throw err;
  }
}

test('1. Exact 124-card deck ecosystem', () => {
  const deck = createFull124Deck();
  assert.strictEqual(deck.length, 124);
  const counts = new Map<CardType, number>();
  for (const c of deck) {
    counts.set(c.type, (counts.get(c.type) ?? 0) + 1);
  }
  assert.strictEqual(counts.get('BANKRUPTCY'), 9);
  assert.strictEqual(counts.get('BAILOUT'), 11);
  assert.strictEqual(counts.get('COIN_1'), 15);
  assert.strictEqual(counts.get('COIN_2'), 15);
  assert.strictEqual(counts.get('COIN_3'), 15);
  assert.strictEqual(counts.get('SEE_FUTURE'), 3);
  assert.strictEqual(counts.get('DISCARD_ALL'), 3);
  assert.strictEqual(counts.get('MIMIC'), 3);
  assert.strictEqual(counts.get('SHUFFLE'), 5);
  assert.strictEqual(counts.get('STEAL'), 5);
  assert.strictEqual(counts.get('FAVOR'), 5);
  assert.strictEqual(counts.get('DRAW_TWO'), 5);
  assert.strictEqual(counts.get('SKIP'), 6);
  assert.strictEqual(counts.get('STOP'), 6);
  assert.strictEqual(counts.get('REVERSE'), 6);
  assert.strictEqual(counts.get('MIRROR'), 6);
  assert.strictEqual(counts.get('BOTTOM_DRAW'), 6);
});

test('2. Setup Normal vs Hardcore deck counts & Anti-Cheat', () => {
  const eng = new GameEngine(() => {}, 5000, { enableAutoTimers: false });
  const host = eng.createRoom('Alice', 's1', 'tycoon');
  const p2 = eng.joinRoom(host.roomCode, 'Bob', 's2', 'wolf');
  eng.joinRoom(host.roomCode, 'Charlie', 's3', 'shark');

  eng.startGame(host.roomCode, host.playerId);
  const room = eng.getRoom(host.roomCode)!;
  assert.strictEqual(room.players.length, 3);
  for (const p of room.players) {
    assert.strictEqual(p.hand.length, 5);
    assert.strictEqual(p.hand.filter((c) => c.type === 'BAILOUT').length, 1);
  }
  assert.strictEqual(room.drawDeck.filter((c) => c.type === 'BANKRUPTCY').length, 2);
  assert.strictEqual(room.drawDeck.filter((c) => c.type === 'BAILOUT').length, 1);

  const clientView = eng.getClientState(host.roomCode, p2.playerId)!;
  assert.strictEqual('drawDeck' in clientView, false);
  for (const pub of clientView.players) {
    assert.strictEqual('hand' in pub, false);
    assert.strictEqual(pub.handCount, 5);
  }

  eng.returnToLobby(host.roomCode, host.playerId);
  eng.setGameMode(host.roomCode, host.playerId, 'HARDCORE');
  eng.startGame(host.roomCode, host.playerId);
  assert.strictEqual(room.drawDeck.filter((c) => c.type === 'BANKRUPTCY').length, 9);
});

test('3. Chained STOP & MIRROR resolution + Stats tracking', () => {
  const eng = new GameEngine(() => {}, 5000, { enableAutoTimers: false });
  const a = eng.createRoom('A', 'sA');
  eng.joinRoom(a.roomCode, 'B', 'sB');
  eng.joinRoom(a.roomCode, 'C', 'sC');
  eng.startGame(a.roomCode, a.playerId);

  const room = eng.getRoom(a.roomCode)!;
  const [pA, pB, pC] = room.players;
  room.currentTurnPlayerId = pA.id;

  const stealCard = makeCard('STEAL', 1);
  const mirrorCard = makeCard('MIRROR', 1);
  const stopCard = makeCard('STOP', 1);
  const bLoot = makeCard('COIN_3', 1);
  pA.hand = [stealCard];
  pB.hand = [mirrorCard, bLoot];
  pC.hand = [stopCard];

  eng.playCard(a.roomCode, pA.id, stealCard.id, pB.id);
  eng.playCard(a.roomCode, pB.id, mirrorCard.id, pC.id);
  eng.playCard(a.roomCode, pC.id, stopCard.id);
  eng.resolveActionWindow(a.roomCode);

  assert.strictEqual(pB.hand.length, 0);
  assert.strictEqual(pA.hand.some((x) => x.id === bLoot.id), true);
  assert.strictEqual(pB.stats.mirrorsPlayed, 1);
  assert.strictEqual(pC.stats.stopsPlayed, 1);
});

test('4. DISCARD_ALL ignores coins/BM and hits ALL alive players including caster', () => {
  const eng = new GameEngine(() => {}, 5000, { enableAutoTimers: false });
  const a = eng.createRoom('A', 'sA');
  eng.joinRoom(a.roomCode, 'B', 'sB');
  eng.startGame(a.roomCode, a.playerId);

  const room = eng.getRoom(a.roomCode)!;
  const [pA, pB] = room.players;
  room.currentTurnPlayerId = pA.id;

  const shuf1 = makeCard('SHUFFLE', 1);
  const shuf2 = makeCard('SHUFFLE', 2);
  const shuf3 = makeCard('SHUFFLE', 3);
  const discAll = makeCard('DISCARD_ALL', 1);
  const c3a = makeCard('COIN_3', 1);
  const c3b = makeCard('COIN_3', 2);
  const c3c = makeCard('COIN_3', 3);
  const c1 = makeCard('COIN_1', 1);

  pA.hand = [shuf1, shuf2, discAll, c3a, c3b, c3c, c1];
  pB.hand = [shuf3, makeCard('SKIP', 1)];

  eng.playCard(a.roomCode, pA.id, shuf1.id);
  eng.resolveActionWindow(a.roomCode);
  eng.playBlackMarket(a.roomCode, pA.id, 'BM_10_SHIELD', [c3a.id, c3b.id, c3c.id, c1.id]);
  assert.strictEqual(pA.stats.coinsSpent, 10);
  assert.strictEqual(room.lastPlayedSkill?.cardType, 'SHUFFLE');

  eng.playCard(a.roomCode, pA.id, discAll.id);
  eng.resolveActionWindow(a.roomCode);

  assert.strictEqual(pA.hand.some((c) => c.type === 'SHUFFLE'), false);
  assert.strictEqual(pB.hand.some((c) => c.type === 'SHUFFLE'), false);
});

test('5. MIMIC rules: copies last skill, STOP/MIRROR no-op, MIMIC->MIMIC chain', () => {
  const eng = new GameEngine(() => {}, 5000, { enableAutoTimers: false });
  const a = eng.createRoom('A', 'sA');
  eng.joinRoom(a.roomCode, 'B', 'sB');
  eng.startGame(a.roomCode, a.playerId);

  const room = eng.getRoom(a.roomCode)!;
  const pA = room.players[0];
  room.currentTurnPlayerId = pA.id;

  room.lastPlayedSkill = { cardType: 'STOP', effectiveType: 'STOP', playedByName: 'B' };
  const mimic1 = makeCard('MIMIC', 1);
  pA.hand = [mimic1];
  eng.playCard(a.roomCode, pA.id, mimic1.id);
  assert.strictEqual(room.turnSubPhase, 'ACTION');

  const shuf = makeCard('SHUFFLE', 1);
  const mimic2 = makeCard('MIMIC', 2);
  const mimic3 = makeCard('MIMIC', 3);
  pA.hand = [shuf, mimic2, mimic3];

  eng.playCard(a.roomCode, pA.id, shuf.id);
  eng.resolveActionWindow(a.roomCode);
  eng.playCard(a.roomCode, pA.id, mimic2.id);
  assert.strictEqual(room.actionWindow?.stack[0].effectiveSkillType, 'SHUFFLE');
  eng.resolveActionWindow(a.roomCode);
  eng.playCard(a.roomCode, pA.id, mimic3.id);
  assert.strictEqual(room.actionWindow?.stack[0].effectiveSkillType, 'SHUFFLE');
  eng.resolveActionWindow(a.roomCode);
});

test('6. DRAW_TWO stacking, debt blocking, and mid-debt Bankruptcy survival', () => {
  const eng = new GameEngine(() => {}, 5000, { enableAutoTimers: false });
  const a = eng.createRoom('A', 'sA');
  eng.joinRoom(a.roomCode, 'B', 'sB');
  eng.startGame(a.roomCode, a.playerId);

  const room = eng.getRoom(a.roomCode)!;
  const [pA, pB] = room.players;
  room.currentTurnPlayerId = pA.id;

  const d2a = makeCard('DRAW_TWO', 1);
  const skipB = makeCard('SKIP', 1);
  const revB = makeCard('REVERSE', 1);
  const botB = makeCard('BOTTOM_DRAW', 1);
  const bailB = makeCard('BAILOUT', 1);

  pA.hand = [d2a];
  pB.hand = [skipB, revB, botB, bailB];
  room.drawDeck = [makeCard('BANKRUPTCY', 1), makeCard('COIN_1', 1)];

  eng.playCard(a.roomCode, pA.id, d2a.id);
  eng.resolveActionWindow(a.roomCode);

  assert.throws(() => eng.playCard(a.roomCode, pB.id, skipB.id));
  assert.throws(() => eng.playCard(a.roomCode, pB.id, revB.id));
  assert.throws(() => eng.playCard(a.roomCode, pB.id, botB.id));

  eng.drawCard(a.roomCode, pB.id);
  eng.chooseDefuse(a.roomCode, pB.id, 'BAILOUT');
  eng.reinsertBankruptcy(a.roomCode, pB.id, 999);
  assert.strictEqual(pB.stats.bankruptciesDefused, 1);
  assert.strictEqual(room.pendingDraws, 1);
  assert.strictEqual(room.currentTurnPlayerId, pB.id);

  eng.drawCard(a.roomCode, pB.id);
  assert.strictEqual(room.pendingDraws, 0);
  assert.strictEqual(room.currentTurnPlayerId, pA.id);
});

test('7. Black Market exact-change validation & 2-player REVERSE', () => {
  const eng = new GameEngine(() => {}, 5000, { enableAutoTimers: false });
  const a = eng.createRoom('A', 'sA');
  eng.joinRoom(a.roomCode, 'B', 'sB');
  eng.startGame(a.roomCode, a.playerId);

  const room = eng.getRoom(a.roomCode)!;
  const [pA, pB] = room.players;
  room.currentTurnPlayerId = pA.id;

  const c3 = makeCard('COIN_3', 1);
  const c2 = makeCard('COIN_2', 1);
  const rev = makeCard('REVERSE', 1);
  pA.hand = [c3, c2, rev];

  assert.strictEqual(findExactCoinSubset(pA.hand, 4), null);
  assert.throws(() =>
    eng.playBlackMarket(a.roomCode, pA.id, 'BM_4_STEAL', [c3.id, c2.id], pB.id)
  );

  eng.playCard(a.roomCode, pA.id, rev.id);
  eng.resolveActionWindow(a.roomCode);
  assert.strictEqual(room.currentTurnPlayerId, pB.id);
});

test('8. V2.0: Bots, Room Settings, Chat, Reactions & MVP Awards', () => {
  const reactions: TableReaction[] = [];
  const eng = new GameEngine(() => {}, 5000, {
    enableAutoTimers: false,
    onReaction: (_rc, rx) => reactions.push(rx),
  });
  const host = eng.createRoom('Host', 's1', 'crown');
  eng.addBot(host.roomCode, host.playerId);
  eng.updateSettings(host.roomCode, host.playerId, {
    actionWindowSec: 8,
    turnTimeoutSec: 30,
  });
  eng.sendChat(host.roomCode, host.playerId, 'พร้อมรบแล้ว!');
  eng.sendReaction(host.roomCode, host.playerId, '💸', 'ล้มละลายไปซะ!');

  const room = eng.getRoom(host.roomCode)!;
  assert.strictEqual(room.players.length, 2);
  assert.strictEqual(room.players[1].isBot, true);
  assert.strictEqual(room.settings.actionWindowSec, 8);
  assert.strictEqual(room.settings.turnTimeoutSec, 30);
  assert.strictEqual(room.chatMessages.length, 1);
  assert.strictEqual(reactions.length, 1);

  eng.startGame(host.roomCode, host.playerId);
  const [pHost, pBot] = room.players;
  room.currentTurnPlayerId = pHost.id;
  pHost.stats.stopsPlayed = 3;
  pHost.stats.coinsSpent = 10;
  pBot.hand = [makeCard('COIN_1', 1)];
  room.drawDeck = [makeCard('BANKRUPTCY', 1)];
  room.currentTurnPlayerId = pBot.id;

  eng.drawCard(host.roomCode, pBot.id);
  assert.strictEqual(room.phase, 'GAME_OVER');
  assert.strictEqual(room.winnerId, pHost.id);
  assert.strictEqual(room.mvpAwards.length >= 2, true);
});

console.log(`\n🎉 All ${passed} V2.0 engine test suites passed!`);
process.exit(0);
