import {
  AutoDeckStyle,
  Card,
  CardDefinition,
  CardType,
  DeckCardCounts,
  GameMode,
  RoomSettings,
  SkillCardType,
} from './types';

export const CARD_DEFINITIONS: Record<CardType, CardDefinition> = {
  // Group A: Crisis & Financial Resources (65 cards)
  BANKRUPTCY: {
    type: 'BANKRUPTCY',
    tier: 'CRISIS',
    count: 9,
    name: 'ล้มละลาย',
    subtitle: 'จั่วโดน = ตกรอบทันที!',
    description:
      'จั่วโดนใบนี้บริษัทล้มละลายและตกรอบทันที! เว้นแต่จะใช้การ์ด "กองทุน" หรือ "กองทุนเจ้าสัว 10 เหรียญ" ช่วยกู้วิกฤต',
  },
  BAILOUT: {
    type: 'BAILOUT',
    tier: 'DEFENSE',
    count: 11,
    name: 'กองทุน',
    subtitle: 'กันล้มละลาย + เสียบกลับกอง',
    description:
      'ช่วยรอดจากการ์ด "ล้มละลาย" และนำการ์ดล้มละลายแอบเสียบกลับเข้ากองจั่วในตำแหน่งใดก็ได้ตามใจชอบ (ไม่สามารถถูกขัดด้วย "ขัดขวาง!")',
  },
  COIN_1: {
    type: 'COIN_1',
    tier: 'COIN',
    count: 15,
    name: 'เหรียญ 1฿',
    subtitle: 'เหรียญทุน 1',
    description:
      'เหรียญทุนมูลค่า 1 เหรียญ เก็บซ่อนในมือรวมกับการ์ดสกิล ใช้ซื้อดีลในตลาดมืด (ต้องจ่ายพอดีเป๊ะ ไม่มีเงินทอน!)',
    coinValue: 1,
  },
  COIN_2: {
    type: 'COIN_2',
    tier: 'COIN',
    count: 15,
    name: 'เหรียญ 2฿',
    subtitle: 'เหรียญทุน 2',
    description:
      'เหรียญทุนมูลค่า 2 เหรียญ เก็บซ่อนในมือรวมกับการ์ดสกิล ใช้ซื้อดีลในตลาดมืด (ต้องจ่ายพอดีเป๊ะ ไม่มีเงินทอน!)',
    coinValue: 2,
  },
  COIN_3: {
    type: 'COIN_3',
    tier: 'COIN',
    count: 15,
    name: 'เหรียญ 3฿',
    subtitle: 'เหรียญทุน 3',
    description:
      'เหรียญทุนมูลค่า 3 เหรียญ เก็บซ่อนในมือรวมกับการ์ดสกิล ใช้ซื้อดีลในตลาดมืด (ต้องจ่ายพอดีเป๊ะ ไม่มีเงินทอน!)',
    coinValue: 3,
  },

  // Group B: Tier 1 — Rare Skills (3 cards each = 9 cards | Border: Gold/Amethyst)
  SEE_FUTURE: {
    type: 'SEE_FUTURE',
    tier: 'TIER_1',
    count: 3,
    name: 'แอบดู 3 ใบ',
    subtitle: 'วงในเค้าว่ามา',
    description:
      'แอบดูการ์ด 3 ใบบนสุดของกองจั่ว และสลับเรียงลำดับใหม่ได้ตามใจชอบก่อนวางกลับลงไป',
  },
  DISCARD_ALL: {
    type: 'DISCARD_ALL',
    tier: 'TIER_1',
    count: 3,
    name: 'ล้างบางทั้งโต๊ะ',
    subtitle: 'กูว่าแผนนี้ไม่เวิร์คหรอกเพื่อน',
    description:
      'สั่งให้ CEO ทุกคนบนโต๊ะ (รวมถึงตัวเอง) ทิ้งการ์ดในมือทั้งหมดที่มีประเภทตรงกับการ์ดสกิลใบล่าสุดก่อนหน้านี้',
  },
  MIMIC: {
    type: 'MIMIC',
    tier: 'TIER_1',
    count: 3,
    name: 'ก๊อปปี้สกิล',
    subtitle: 'ไอเดียมึงเป็นของกูแล้ว',
    description:
      'ก๊อปปี้ความสามารถของการ์ดสกิลใบล่าสุดที่ถูกเล่นลงกองทิ้ง (ใช้ได้เฉพาะในเทิร์นตัวเอง)',
  },

  // Group C: Tier 2 — Uncommon Skills (5 cards each = 20 cards | Border: Crimson/Orange)
  SHUFFLE: {
    type: 'SHUFFLE',
    tier: 'TIER_2',
    count: 5,
    name: 'สับกองใหม่',
    subtitle: 'กูว่าต้องมีการเปลี่ยนแปลง',
    description: 'สับกองจั่วใหม่ทั้งหมดทันที',
  },
  STEAL: {
    type: 'STEAL',
    tier: 'TIER_2',
    count: 5,
    name: 'สุ่มขโมย 1 ใบ',
    subtitle: 'โดนหนอนกูไปดิ',
    description: 'เลือกคู่แข่ง 1 คน แล้วสุ่มหยิบการ์ดจากมือเขามาเป็นของเรา 1 ใบ',
  },
  FAVOR: {
    type: 'FAVOR',
    tier: 'TIER_2',
    count: 5,
    name: 'ขอการ์ด 1 ใบ',
    subtitle: 'ช่วยพี่หน่อยน้อง',
    description:
      'เลือกผู้เล่น 1 คน เพื่อขอการ์ด 1 ใบ โดยผู้เล่นคนนั้นจะเป็นคนเลือกการ์ดส่งให้เราเอง',
  },
  DRAW_TWO: {
    type: 'DRAW_TWO',
    tier: 'TIER_2',
    count: 5,
    name: 'โจมตี +2',
    subtitle: 'โดน +2 กูไปดิ',
    description:
      'จบเทิร์นทันทีโดยไม่ต้องจั่ว และบังคับให้คนถัดไปจั่วเพิ่ม 2 ใบ (ซ้อนทบยอดต่อได้เรื่อยๆ)',
  },

  // Group D: Tier 3 — Common Skills (6 cards each = 30 cards | Border: Royal Blue/Emerald)
  SKIP: {
    type: 'SKIP',
    tier: 'TIER_3',
    count: 6,
    name: 'ข้ามเทิร์น',
    subtitle: 'ใครจะอยู่ก็อยู่ กูไม่อยู่',
    description: 'จบเทิร์นของตัวเองทันทีโดยไม่ต้องจั่วการ์ด (ห้ามใช้หนีโทษ +2)',
  },
  STOP: {
    type: 'STOP',
    tier: 'TIER_3',
    count: 6,
    name: 'ขัดขวาง! (NOPE)',
    subtitle: 'กูว่าไม่เวิร์คว่ะ',
    description:
      'ลงแทรกได้ทุกเมื่อในช่วง Action Window เพื่อขัดขวางและยกเลิกผลของการ์ดสกิล (หรือดีลตลาดมืดราคา 5 เหรียญลงไป)',
  },
  REVERSE: {
    type: 'REVERSE',
    tier: 'TIER_3',
    count: 6,
    name: 'ย้อนกลับ',
    subtitle: 'กูให้อีกรอบ',
    description:
      'เปลี่ยนทิศทางการวนลำดับผู้เล่น และจบเทิร์นทันทีโดยไม่ต้องจั่ว (หากเหลือ 2 คน มีผลเหมือนข้าม / ห้ามใช้หนีโทษ +2)',
  },
  MIRROR: {
    type: 'MIRROR',
    tier: 'TIER_3',
    count: 6,
    name: 'สะท้อนกลับ',
    subtitle: 'กูไม่รับ',
    description:
      'ลงแทรกเมื่อตกเป็นเป้าหมายของการ์ดโจมตี เพื่อโยนผลนั้นไปใส่ผู้เล่นคนอื่นที่เลือกแทน',
  },
  BOTTOM_DRAW: {
    type: 'BOTTOM_DRAW',
    tier: 'TIER_3',
    count: 6,
    name: 'จั่วใต้กอง',
    subtitle: 'แอบดีลใต้โต๊ะ',
    description: 'จั่วการ์ดจากใต้สุดของกองจั่วแทนใบบนสุดเพื่อจบเทิร์น (ห้ามใช้หนีโทษ +2)',
  },
};

export const SKILL_CARD_TYPES: ReadonlySet<CardType> = new Set<CardType>([
  'SEE_FUTURE',
  'DISCARD_ALL',
  'MIMIC',
  'SHUFFLE',
  'STEAL',
  'FAVOR',
  'DRAW_TWO',
  'SKIP',
  'STOP',
  'REVERSE',
  'MIRROR',
  'BOTTOM_DRAW',
]);

export const COIN_CARD_TYPES: ReadonlySet<CardType> = new Set<CardType>([
  'COIN_1',
  'COIN_2',
  'COIN_3',
]);

export const BLOCKED_BY_DRAW_DEBT: ReadonlySet<SkillCardType> = new Set<SkillCardType>([
  'SKIP',
  'REVERSE',
  'BOTTOM_DRAW',
]);

export const TARGETED_SKILL_TYPES: ReadonlySet<SkillCardType> = new Set<SkillCardType>([
  'STEAL',
  'FAVOR',
]);

export const MIRRORABLE_SKILL_TYPES: ReadonlySet<SkillCardType> = new Set<SkillCardType>([
  'STEAL',
  'FAVOR',
  'DRAW_TWO',
]);

export function isSkillCard(type: CardType): type is SkillCardType {
  return SKILL_CARD_TYPES.has(type);
}

export function isCoinCard(type: CardType): boolean {
  return COIN_CARD_TYPES.has(type);
}

export function getCoinValue(card: Card): number {
  return card.coinValue ?? 0;
}

/**
 * Generates the exact 124-card ecosystem (pure deck, unique IDs).
 */
export function createFull124Deck(): Card[] {
  return createDeckFromCounts(getStandardDeckCounts());
}

export const ALL_CARD_TYPES: CardType[] = [
  'BANKRUPTCY',
  'BAILOUT',
  'COIN_1',
  'COIN_2',
  'COIN_3',
  'SEE_FUTURE',
  'DISCARD_ALL',
  'MIMIC',
  'SHUFFLE',
  'STEAL',
  'FAVOR',
  'DRAW_TWO',
  'SKIP',
  'STOP',
  'REVERSE',
  'MIRROR',
  'BOTTOM_DRAW',
];

export interface AutoDeckStyleInfo {
  id: AutoDeckStyle;
  name: string;
  emoji: string;
  shortDesc: string;
}

export const AUTO_DECK_STYLES: AutoDeckStyleInfo[] = [
  {
    id: 'BALANCED',
    name: 'สมดุล (ปกติ)',
    emoji: '⚖️',
    shortDesc: 'สัดส่วนการ์ดสมดุลตามจำนวนคน ครบทุกสาย เล่นสนุกพอดีเวลา',
  },
  {
    id: 'TURBO',
    name: 'เกมไว (Turbo)',
    emoji: '⚡',
    shortDesc: 'ย่อกองสั้นลง ~30% ลุ้นจั่วเจอล้มละลายเร็ว จบรอบไวทันใจ',
  },
  {
    id: 'CHAOS',
    name: 'สกิลเดือด (Chaos)',
    emoji: '💥',
    shortDesc: 'อัดสกิลโจมตี ขัดขวาง สะท้อน ขโมย ก๊อปปี้เน้นๆ หักหลังกันมันส์',
  },
  {
    id: 'TYCOON',
    name: 'เศรษฐีตลาดมืด (Tycoon)',
    emoji: '💰',
    shortDesc: 'เพิ่มเหรียญทุน 1/2/3฿ เยอะพิเศษ ช้อปตลาดมืด-ซื้อโล่ 10฿ รัวๆ',
  },
];

export function getStandardDeckCounts(): DeckCardCounts {
  const counts = {} as DeckCardCounts;
  for (const type of ALL_CARD_TYPES) {
    counts[type] = CARD_DEFINITIONS[type].count;
  }
  return counts;
}

export function createDeckFromCounts(counts: DeckCardCounts): Card[] {
  const deck: Card[] = [];
  for (const type of ALL_CARD_TYPES) {
    const def = CARD_DEFINITIONS[type];
    const qty = Math.max(0, Math.min(30, Math.floor(counts[type] ?? 0)));
    for (let i = 1; i <= qty; i++) {
      deck.push({
        id: `${type}_${i}`,
        type: def.type,
        tier: def.tier,
        name: def.name,
        subtitle: def.subtitle,
        description: def.description,
        coinValue: def.coinValue,
      });
    }
  }
  return deck;
}

/**
 * Automatically computes a balanced card count distribution based on player count (2-10),
 * game mode (NORMAL / HARDCORE), and chosen AutoDeckStyle.
 */
export function computeAutoScaledDeckCounts(
  playerCount: number,
  mode: GameMode,
  style: AutoDeckStyle = 'BALANCED'
): DeckCardCounts {
  const n = Math.max(2, Math.min(10, Math.round(playerCount)));
  // Smooth scale from ~0.50 (2p) to 1.00 (8-10p)
  const baseScale = Math.min(1, 0.34 + n * 0.085);

  const skillMult =
    style === 'TURBO'
      ? 0.72
      : style === 'CHAOS'
        ? 1.28
        : style === 'TYCOON'
          ? 0.85
          : 1.0;

  const coinMult =
    style === 'TURBO'
      ? 0.65
      : style === 'CHAOS'
        ? 0.65
        : style === 'TYCOON'
          ? 1.38
          : 1.0;

  const chaosBoostSet = new Set<CardType>([
    'DRAW_TWO',
    'STOP',
    'MIRROR',
    'STEAL',
    'DISCARD_ALL',
    'MIMIC',
    'SHUFFLE',
  ]);

  const counts = {} as DeckCardCounts;

  for (const type of ALL_CARD_TYPES) {
    if (type === 'BANKRUPTCY') {
      counts[type] =
        mode === 'HARDCORE'
          ? Math.min(12, Math.max(3, n + 2))
          : Math.max(1, n - 1);
      continue;
    }

    if (type === 'BAILOUT') {
      // Everyone starts with 1 Bailout; TURBO adds 0 extra in deck, others add 1-2 extra
      const extraInDeck = style === 'TURBO' ? 0 : n >= 7 ? 2 : 1;
      counts[type] = Math.min(15, n + extraInDeck);
      continue;
    }

    const std = CARD_DEFINITIONS[type].count;
    if (isCoinCard(type)) {
      const scaled = Math.round(std * baseScale * coinMult);
      counts[type] = Math.max(3, Math.min(24, scaled));
    } else {
      const extraBoost =
        style === 'CHAOS' && chaosBoostSet.has(type) ? 1.15 : 1.0;
      const scaled = Math.round(std * baseScale * skillMult * extraBoost);
      const minSkill = style === 'TURBO' ? 1 : 2;
      counts[type] = Math.max(minSkill, Math.min(15, scaled));
    }
  }

  // Safety guarantee: main pool must cover 4 starting cards per player + at least 10 draw cards
  const minMainPool = n * 4 + (style === 'TURBO' ? 8 : 12);
  let mainPoolCount = ALL_CARD_TYPES.filter(
    (t) => t !== 'BANKRUPTCY' && t !== 'BAILOUT'
  ).reduce((sum, t) => sum + counts[t], 0);

  const padOrder: CardType[] = [
    'STOP',
    'DRAW_TWO',
    'SKIP',
    'COIN_2',
    'STEAL',
    'REVERSE',
    'COIN_1',
    'COIN_3',
  ];
  let padIdx = 0;
  while (mainPoolCount < minMainPool) {
    const t = padOrder[padIdx % padOrder.length];
    counts[t] += 1;
    mainPoolCount += 1;
    padIdx += 1;
  }

  return counts;
}

export function resolveEffectiveDeckCounts(
  playerCount: number,
  mode: GameMode,
  settings?: RoomSettings
): DeckCardCounts {
  const deckMode = settings?.deckMode ?? 'STANDARD';
  if (deckMode === 'AUTO') {
    return computeAutoScaledDeckCounts(
      playerCount,
      mode,
      settings?.autoDeckStyle ?? 'BALANCED'
    );
  }
  if (deckMode === 'CUSTOM' && settings?.customDeckCounts) {
    const base = getStandardDeckCounts();
    for (const type of ALL_CARD_TYPES) {
      const val = settings.customDeckCounts[type];
      if (typeof val === 'number' && Number.isFinite(val)) {
        base[type] = Math.max(0, Math.min(30, Math.floor(val)));
      }
    }
    return base;
  }
  return getStandardDeckCounts();
}

export function validateDeckCounts(
  counts: DeckCardCounts,
  playerCount: number
): {
  valid: boolean;
  error?: string;
  totalCards: number;
  mainPoolCount: number;
  drawDeckAfterDeal: number;
} {
  const n = Math.max(2, Math.min(10, Math.round(playerCount)));
  const totalCards = ALL_CARD_TYPES.reduce((s, t) => s + (counts[t] ?? 0), 0);
  const bailouts = counts.BAILOUT ?? 0;
  const bankruptcies = counts.BANKRUPTCY ?? 0;
  const mainPoolCount = totalCards - bailouts - bankruptcies;
  const neededForDeal = n * 4;
  const remainingMain = mainPoolCount - neededForDeal;
  const extraBailouts = Math.max(0, bailouts - n);
  const drawDeckAfterDeal = remainingMain + extraBailouts + bankruptcies;

  if (bailouts < n) {
    return {
      valid: false,
      error: `การ์ด "กองทุน" ต้องมีอย่างน้อย ${n} ใบ (เท่าจำนวนผู้เล่น เพื่อแจกเริ่มต้นคนละ 1 ใบ)`,
      totalCards,
      mainPoolCount,
      drawDeckAfterDeal,
    };
  }
  if (bankruptcies < 1) {
    return {
      valid: false,
      error: 'ต้องมีการ์ด "ล้มละลาย" อย่างน้อย 1 ใบในกอง',
      totalCards,
      mainPoolCount,
      drawDeckAfterDeal,
    };
  }
  if (mainPoolCount < neededForDeal + 4) {
    return {
      valid: false,
      error: `การ์ดสกิลและเหรียญรวมกันต้องมีอย่างน้อย ${neededForDeal + 4} ใบ (ตอนนี้มี ${mainPoolCount} ใบ)`,
      totalCards,
      mainPoolCount,
      drawDeckAfterDeal,
    };
  }

  return {
    valid: true,
    totalCards,
    mainPoolCount,
    drawDeckAfterDeal,
  };
}

export interface BlackMarketDealDef {
  id: 'BM_4_STEAL' | 'BM_5_STOP' | 'BM_7_PEEK' | 'BM_9_LOCK' | 'BM_10_SHIELD';
  cost: number;
  zone: 'RETAIL' | 'TYCOON';
  name: string;
  subtitle: string;
  description: string;
  interruptible: boolean;
  needsTarget: boolean;
  outOfTurnOnly?: boolean;
}

export const BLACK_MARKET_DEALS: BlackMarketDealDef[] = [
  {
    id: 'BM_4_STEAL',
    cost: 4,
    zone: 'RETAIL',
    name: 'จ้างนักสืบแอบฉก',
    subtitle: 'Private Investigator',
    description: 'เทิร์นตัวเอง: เลือกคู่แข่ง 1 คน สุ่มฉกการ์ดจากมือเขามา 1 ใบ (ถูกขัดและสะท้อนได้)',
    interruptible: true,
    needsTarget: true,
  },
  {
    id: 'BM_5_STOP',
    cost: 5,
    zone: 'RETAIL',
    name: 'ยัดซองสั่งเบรก',
    subtitle: 'Bribe Veto',
    description: 'ลงแทรกในช่วง Action Window: มีผลเหมือน "ขัดขวาง! (NOPE)" ยกเลิกการ์ดบนสแต็ก (ถูกขัดกลับได้)',
    interruptible: true,
    needsTarget: false,
    outOfTurnOnly: true,
  },
  {
    id: 'BM_7_PEEK',
    cost: 7,
    zone: 'TYCOON',
    name: 'ซื้อโผวงใน',
    subtitle: 'Buy Insider Leak',
    description: 'เทิร์นตัวเอง: แอบดูการ์ด 3 ใบบนสุดของกองจั่ว (ดูอย่างเดียว ห้ามเรียงใหม่) — ห้ามขัดขวาง!',
    interruptible: false,
    needsTarget: false,
  },
  {
    id: 'BM_9_LOCK',
    cost: 9,
    zone: 'TYCOON',
    name: 'ล็อกผลตลาด',
    subtitle: 'Rig the Market',
    description: 'เทิร์นตัวเอง: แอบดูการ์ด 3 ใบบนสุดของกองจั่ว และสลับเรียงลำดับใหม่ได้ตามใจชอบ — ห้ามขัดขวาง!',
    interruptible: false,
    needsTarget: false,
  },
  {
    id: 'BM_10_SHIELD',
    cost: 10,
    zone: 'TYCOON',
    name: 'ตั้งกองทุนเจ้าสัว',
    subtitle: 'Tycoon Bankruptcy Shield',
    description: 'เทิร์นตัวเอง: ย้าย 10 เหรียญขึ้นโปรไฟล์เป็นโล่กันล้มละลาย 1 ครั้ง (ขโมยไม่ได้ ขัดไม่ได้!)',
    interruptible: false,
    needsTarget: false,
  },
];
