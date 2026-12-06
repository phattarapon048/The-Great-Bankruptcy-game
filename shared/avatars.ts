export interface CeoAvatar {
  id: string;
  emoji: string;
  title: string;
  gradient: string;
  roleTag: string;
  skillName: string;
  skillType: 'PASSIVE' | 'ACTIVE' | 'HYBRID';
  skillTargetRequired?: boolean;
  skillMaxUses: number;
  skillSummary: string;
}

export const CEO_AVATARS: CeoAvatar[] = [
  {
    id: 'tycoon',
    emoji: '🎩',
    title: 'เจ้าสัวทองคำ',
    gradient: 'from-amber-400 to-yellow-600',
    roleTag: 'สายทุนหนา',
    skillName: 'ทุนตั้งตัว',
    skillType: 'PASSIVE',
    skillMaxUses: 0,
    skillSummary: 'เริ่มเกมรับเหรียญ 2฿ เพิ่มฟรีทันที 1 ใบ',
  },
  {
    id: 'wolf',
    emoji: '🐺',
    title: 'หมาป่าวอลล์สตรีท',
    gradient: 'from-slate-400 to-indigo-600',
    roleTag: 'สายจู่โจม',
    skillName: 'ล่าค่าหัว (+1)',
    skillType: 'ACTIVE',
    skillMaxUses: 1,
    skillSummary: 'กดใช้ (1 ครั้ง): จบตาโดยไม่ต้องจั่ว และส่งโทษจั่ว +1 ให้คนถัดไป (ทบโทษได้ / ขัดขวางได้)',
  },
  {
    id: 'shark',
    emoji: '🦈',
    title: 'ฉลามกองทุน',
    gradient: 'from-cyan-400 to-blue-600',
    roleTag: 'สายฮุบทุน',
    skillName: 'ฮุบกิจการ',
    skillType: 'ACTIVE',
    skillTargetRequired: true,
    skillMaxUses: 1,
    skillSummary: 'กดใช้ (1 ครั้ง): เลือกคู่แข่ง 1 คน ฉกเหรียญมูลค่าสูงสุดจากมือเขามา 1 ใบ (ขัดขวาง/สะท้อนได้)',
  },
  {
    id: 'fox',
    emoji: '🦊',
    title: 'ประธานสายปั่น',
    gradient: 'from-orange-400 to-rose-600',
    roleTag: 'สายขัดขวาง',
    skillName: 'เส้นสายใต้โต๊ะ',
    skillType: 'PASSIVE',
    skillMaxUses: 0,
    skillSummary: 'ดีล "ยัดซองสั่งเบรก" ลดราคาถาวรจาก 5฿ เหลือ 4฿ (ลดซ้อนตลาดกระทิงได้!)',
  },
  {
    id: 'crown',
    emoji: '👑',
    title: 'ราชินีหุ้นปั่น',
    gradient: 'from-fuchsia-400 to-amber-500',
    roleTag: 'สายคุมเกม',
    skillName: 'คำสั่งบอร์ด',
    skillType: 'HYBRID',
    skillMaxUses: 1,
    skillSummary: 'กดใช้ (1 ครั้ง): กลับทิศการวนรอบโต๊ะฟรีไม่จบตา + เมื่อสะท้อนกลับสำเร็จได้จั่วปลอดภัย 1 ใบ',
  },
  {
    id: 'cat',
    emoji: '😼',
    title: 'แมวเก้าชีวิต',
    gradient: 'from-emerald-400 to-teal-600',
    roleTag: 'สายรอดตาย',
    skillName: 'เก้าชีวิต',
    skillType: 'PASSIVE',
    skillMaxUses: 1,
    skillSummary: 'ครั้งแรกในเกมที่ติดโทษจั่วสะสม (+2 ขึ้นไป) ลดจำนวนที่ต้องจั่วลง 1 ใบอัตโนมัติ!',
  },
  {
    id: 'eagle',
    emoji: '🦅',
    title: 'เหยี่ยวตลาดมืด',
    gradient: 'from-amber-500 to-red-600',
    roleTag: 'สายข่าวกรอง',
    skillName: 'สายตาเหยี่ยว',
    skillType: 'HYBRID',
    skillMaxUses: 1,
    skillSummary: 'เห็นยอดเหรียญรวม (฿) ของทุกคนบนโต๊ะ + กดแอบส่องการ์ดใบบนสุดของกองจั่ว 1 ใบฟรี (1 ครั้ง)',
  },
  {
    id: 'dragon',
    emoji: '🐉',
    title: 'มังกรทุนหนา',
    gradient: 'from-rose-500 to-purple-600',
    roleTag: 'สายโล่ทอง',
    skillName: 'เกราะมังกรทอง',
    skillType: 'PASSIVE',
    skillMaxUses: 0,
    skillSummary: 'ดีล "ตั้งกองทุนเจ้าสัว (โล่ 10฿)" ลดราคาถาวรเหลือเพียง 8฿!',
  },
  {
    id: 'alien',
    emoji: '👽',
    title: 'วงในต่างดาว',
    gradient: 'from-lime-400 to-emerald-600',
    roleTag: 'สายส่องมือ',
    skillName: 'สแกนจิตต่างดาว',
    skillType: 'ACTIVE',
    skillTargetRequired: true,
    skillMaxUses: 2,
    skillSummary: 'กดใช้ (2 ครั้ง): เลือกคู่แข่ง 1 คน แอบดูการ์ดทั้งหมดในมือเขานาน 6 วินาที (เจ้าตัวไม่รู้!)',
  },
  {
    id: 'robot',
    emoji: '🤖',
    title: 'บอทเทรดอัลโก',
    gradient: 'from-sky-400 to-violet-600',
    roleTag: 'สายคำนวณ',
    skillName: 'อัลกอริทึมแม่นยำ',
    skillType: 'HYBRID',
    skillMaxUses: 1,
    skillSummary: 'โชว์ % โอกาสจั่วโดนล้มละลายตรงกองจั่วตลอดเกม + กดสับกองจั่วใหม่ฟรีไม่เสียการ์ด (1 ครั้ง)',
  },
];

export function getAvatarById(id?: string): CeoAvatar {
  return CEO_AVATARS.find((a) => a.id === id) ?? CEO_AVATARS[0];
}

export interface QuickTaunt {
  id: string;
  emoji: string;
  phrase: string;
}

export const QUICK_TAUNTS: QuickTaunt[] = [
  { id: 'bankrupt', emoji: '💸', phrase: 'ล้มละลายไปซะ!' },
  { id: 'nope', emoji: '🤡', phrase: 'กูว่าไม่เวิร์คว่ะ!' },
  { id: 'rich', emoji: '🤑', phrase: 'รวยอ่ะครับ~' },
  { id: 'sorry', emoji: '🙏', phrase: 'ขอโทษนะเพื่อน' },
  { id: 'plus2', emoji: '🔥', phrase: '+2 ไปกินซะ!' },
  { id: 'chill', emoji: '😱', phrase: 'ใจเย็นก่อนเพื่อน!' },
  { id: 'laugh', emoji: '😂', phrase: 'ฮ่าๆๆๆ' },
  { id: 'boss', emoji: '👑', phrase: 'เจ้าสัวมาแล้ว' },
];

export const BOT_PRESET_NAMES = [
  'บอทเจ้าสัวอีลอน',
  'บอทเสี่ยปั่นหุ้น',
  'บอทป้าบอร์ดโหด',
  'บอททนายตัวตึง',
  'บอททุนเทา',
  'บอทงบแต่งสวย',
  'บอทช้อนดอย',
  'บอทกองทุนผี',
  'บอทวงในลับ',
];
