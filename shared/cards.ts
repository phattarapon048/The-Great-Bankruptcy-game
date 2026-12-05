import { Card, CardDefinition, CardType, SkillCardType } from './types';

export const CARD_DEFINITIONS: Record<CardType, CardDefinition> = {
  // Group A: Crisis & Financial Resources (65 cards)
  BANKRUPTCY: {
    type: 'BANKRUPTCY',
    tier: 'CRISIS',
    count: 9,
    name: 'ล้มละลาย',
    subtitle: 'Bankruptcy Crisis',
    description:
      'จั่วโดนใบนี้บริษัทล้มละลายและตกรอบทันที! เว้นแต่จะใช้การ์ด "กองทุน" หรือ "กองทุนเจ้าสัว 10 เหรียญ" ช่วยกู้วิกฤต',
  },
  BAILOUT: {
    type: 'BAILOUT',
    tier: 'DEFENSE',
    count: 11,
    name: 'กองทุน',
    subtitle: 'Emergency Bailout',
    description:
      'ช่วยรอดจากการ์ด "ล้มละลาย" และนำการ์ดล้มละลายแอบเสียบกลับเข้ากองจั่วในตำแหน่งใดก็ได้ตามใจชอบ (ไม่สามารถถูกขัดด้วย "กูว่าไม่เวิร์คว่ะ")',
  },
  COIN_1: {
    type: 'COIN_1',
    tier: 'COIN',
    count: 15,
    name: 'เหรียญทุน 1',
    subtitle: 'Capital Coin • 1',
    description:
      'เหรียญทุนมูลค่า 1 เหรียญ เก็บซ่อนในมือรวมกับการ์ดสกิล ใช้ซื้อดีลในตลาดมืด (ต้องจ่ายพอดีเป๊ะ ไม่มีเงินทอน!)',
    coinValue: 1,
  },
  COIN_2: {
    type: 'COIN_2',
    tier: 'COIN',
    count: 15,
    name: 'เหรียญทุน 2',
    subtitle: 'Capital Coin • 2',
    description:
      'เหรียญทุนมูลค่า 2 เหรียญ เก็บซ่อนในมือรวมกับการ์ดสกิล ใช้ซื้อดีลในตลาดมืด (ต้องจ่ายพอดีเป๊ะ ไม่มีเงินทอน!)',
    coinValue: 2,
  },
  COIN_3: {
    type: 'COIN_3',
    tier: 'COIN',
    count: 15,
    name: 'เหรียญทุน 3',
    subtitle: 'Capital Coin • 3',
    description:
      'เหรียญทุนมูลค่า 3 เหรียญ เก็บซ่อนในมือรวมกับการ์ดสกิล ใช้ซื้อดีลในตลาดมืด (ต้องจ่ายพอดีเป๊ะ ไม่มีเงินทอน!)',
    coinValue: 3,
  },

  // Group B: Tier 1 — Rare Skills (3 cards each = 9 cards | Gold/Amethyst)
  SEE_FUTURE: {
    type: 'SEE_FUTURE',
    tier: 'TIER_1',
    count: 3,
    name: 'วงในเค้าว่ามา',
    subtitle: 'Insider Forecast',
    description:
      'แอบดูการ์ด 3 ใบบนสุดของกองจั่ว และสลับเรียงลำดับใหม่ได้ตามใจชอบก่อนวางกลับลงไป',
  },
  DISCARD_ALL: {
    type: 'DISCARD_ALL',
    tier: 'TIER_1',
    count: 3,
    name: 'กูว่าแผนนี้ไม่เวิร์คหรอกเพื่อน',
    subtitle: 'Corporate Veto (AoE)',
    description:
      'สั่งให้ CEO ทุกคนบนโต๊ะ (รวมถึงตัวเอง) ทิ้งการ์ดในมือทั้งหมดที่มีประเภทตรงกับการ์ดสกิลใบล่าสุดก่อนหน้านี้',
  },
  MIMIC: {
    type: 'MIMIC',
    tier: 'TIER_1',
    count: 3,
    name: 'ไอเดียมึงเป็นของกูแล้ว',
    subtitle: 'Hostile Copycat',
    description:
      'ก๊อปปี้ความสามารถของการ์ดสกิลใบล่าสุดที่ถูกเล่นลงกองทิ้ง (ใช้ได้เฉพาะในเทิร์นตัวเอง)',
  },

  // Group C: Tier 2 — Uncommon Skills (5 cards each = 20 cards | Crimson/Orange)
  SHUFFLE: {
    type: 'SHUFFLE',
    tier: 'TIER_2',
    count: 5,
    name: 'กูว่าต้องมีการเปลี่ยนแปลง',
    subtitle: 'Market Shakeup',
    description: 'สับกองจั่วใหม่ทั้งหมดทันที',
  },
  STEAL: {
    type: 'STEAL',
    tier: 'TIER_2',
    count: 5,
    name: 'โดนหนอนกูไปดิ',
    subtitle: 'Corporate Spy',
    description: 'เลือกคู่แข่ง 1 คน แล้วสุ่มหยิบการ์ดจากมือเขามาเป็นของเรา 1 ใบ',
  },
  FAVOR: {
    type: 'FAVOR',
    tier: 'TIER_2',
    count: 5,
    name: 'ช่วยพี่หน่อยน้อง',
    subtitle: 'Seniority Favor',
    description:
      'เลือกผู้เล่น 1 คน เพื่อขอการ์ด 1 ใบ โดยผู้เล่นคนนั้นจะเป็นคนเลือกการ์ดส่งให้เราเอง',
  },
  DRAW_TWO: {
    type: 'DRAW_TWO',
    tier: 'TIER_2',
    count: 5,
    name: 'โดน +2 กูไปดิ',
    subtitle: 'Debt Dump +2',
    description:
      'จบเทิร์นทันทีโดยไม่ต้องจั่ว และบังคับให้คนถัดไปจั่วเพิ่ม 2 ใบ (ซ้อนทบยอดต่อได้เรื่อยๆ)',
  },

  // Group D: Tier 3 — Common Skills (6 cards each = 30 cards | Royal Blue/Emerald)
  SKIP: {
    type: 'SKIP',
    tier: 'TIER_3',
    count: 6,
    name: 'ใครจะอยู่ก็อยู่ กูไม่อยู่',
    subtitle: 'Golden Parachute',
    description: 'จบเทิร์นของตัวเองทันทีโดยไม่ต้องจั่วการ์ด (ห้ามใช้หนีโทษ +2)',
  },
  STOP: {
    type: 'STOP',
    tier: 'TIER_3',
    count: 6,
    name: 'กูว่าไม่เวิร์คว่ะ',
    subtitle: 'Executive Nope',
    description:
      'ลงแทรกได้ทุกเมื่อในช่วง Action Window เพื่อขัดขวางและยกเลิกผลของการ์ดสกิล (หรือดีลตลาดมืดราคา 5 เหรียญลงไป)',
  },
  REVERSE: {
    type: 'REVERSE',
    tier: 'TIER_3',
    count: 6,
    name: 'กูให้อีกรอบ',
    subtitle: 'Board Reversal',
    description:
      'เปลี่ยนทิศทางการวนลำดับผู้เล่น และจบเทิร์นทันทีโดยไม่ต้องจั่ว (หากเหลือ 2 คน มีผลเหมือนข้าม / ห้ามใช้หนีโทษ +2)',
  },
  MIRROR: {
    type: 'MIRROR',
    tier: 'TIER_3',
    count: 6,
    name: 'กูไม่รับ',
    subtitle: 'Deflect Liability',
    description:
      'ลงแทรกเมื่อตกเป็นเป้าหมายของการ์ดโจมตี เพื่อโยนผลนั้นไปใส่ผู้เล่นคนอื่นที่เลือกแทน',
  },
  BOTTOM_DRAW: {
    type: 'BOTTOM_DRAW',
    tier: 'TIER_3',
    count: 6,
    name: 'แอบดีลใต้โต๊ะ',
    subtitle: 'Under-the-Table Draw',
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
  const deck: Card[] = [];
  const types = Object.keys(CARD_DEFINITIONS) as CardType[];

  for (const type of types) {
    const def = CARD_DEFINITIONS[type];
    for (let i = 1; i <= def.count; i++) {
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
    description: 'เทิร์นตัวเอง: เลือกคู่แข่ง 1 คน สุ่มฉกการ์ดจากมือเขามา 1 ใบ (ถูกขัดและโยนต่อได้)',
    interruptible: true,
    needsTarget: true,
  },
  {
    id: 'BM_5_STOP',
    cost: 5,
    zone: 'RETAIL',
    name: 'ยัดซองสั่งเบรก',
    subtitle: 'Bribe Veto',
    description: 'ลงแทรกในช่วง Action Window: มีผลเหมือน "กูว่าไม่เวิร์คว่ะ" ยกเลิกการ์ดบนสแต็ก (ถูกขัดกลับได้)',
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
