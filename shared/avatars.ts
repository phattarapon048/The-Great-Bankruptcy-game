export interface CeoAvatar {
  id: string;
  emoji: string;
  title: string;
  gradient: string;
}

export const CEO_AVATARS: CeoAvatar[] = [
  { id: 'tycoon', emoji: '🎩', title: 'เจ้าสัวทองคำ', gradient: 'from-amber-400 to-yellow-600' },
  { id: 'wolf', emoji: '🐺', title: 'หมาป่าวอลล์สตรีท', gradient: 'from-slate-400 to-indigo-600' },
  { id: 'shark', emoji: '🦈', title: 'ฉลามกองทุน', gradient: 'from-cyan-400 to-blue-600' },
  { id: 'fox', emoji: '🦊', title: 'ประธานสายปั่น', gradient: 'from-orange-400 to-rose-600' },
  { id: 'crown', emoji: '👑', title: 'ราชินีหุ้นปั่น', gradient: 'from-fuchsia-400 to-amber-500' },
  { id: 'cat', emoji: '😼', title: 'แมวเก้าชีวิต', gradient: 'from-emerald-400 to-teal-600' },
  { id: 'eagle', emoji: '🦅', title: 'เหยี่ยวตลาดมืด', gradient: 'from-amber-500 to-red-600' },
  { id: 'dragon', emoji: '🐉', title: 'มังกรทุนหนา', gradient: 'from-rose-500 to-purple-600' },
  { id: 'alien', emoji: '👽', title: 'วงในต่างดาว', gradient: 'from-lime-400 to-emerald-600' },
  { id: 'robot', emoji: '🤖', title: 'บอทเทรดอัลโก', gradient: 'from-sky-400 to-violet-600' },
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
