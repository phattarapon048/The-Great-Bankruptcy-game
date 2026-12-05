import React, { createContext, useContext, useEffect, useState } from 'react';
import { BgmTrackId, sound } from './sound';

export type TableThemeId =
  | 'wallstreet_vip'
  | 'crimson_royale'
  | 'obsidian_marble'
  | 'cyberpunk_2099'
  | 'sakura_yakuza'
  | 'christmas_gala';

export interface TableThemeDef {
  id: TableThemeId;
  emoji: string;
  name: string;
  subtitle: string;
  defaultTrackId: BgmTrackId;
  trackLabel: string;
  feltSwatch: string;
  railSwatch: string;
  accentSwatch: string;
  headerBg: string;
  borderAccent: string;
  ovalAccent: string;
  accentText: string;
}

export const TABLE_THEMES: TableThemeDef[] = [
  {
    id: 'wallstreet_vip',
    emoji: '🟢',
    name: '1920s Wall Street VIP',
    subtitle: 'สักหลาดมรกต + ไม้มาฮอกกานี + กรอบทอง Art Deco',
    defaultTrackId: 'speakeasy_jazz',
    trackLabel: '🎷 1920s Speakeasy Jazz',
    feltSwatch: 'linear-gradient(135deg, #105240, #062119)',
    railSwatch: '#3B180E',
    accentSwatch: '#D4AF37',
    headerBg: 'bg-[#1B0B06]/95',
    borderAccent: '#D4AF37',
    ovalAccent: 'rgba(212, 175, 55, 0.28)',
    accentText: '#F5D76E',
  },
  {
    id: 'crimson_royale',
    emoji: '🔴',
    name: 'Crimson Casino Royale',
    subtitle: 'สักหลาดแดงกำมะหยี่ + ขอบไม้อีโบนี + ชิปคาสิโน & ดอกไพ่ทอง',
    defaultTrackId: 'high_roller',
    trackLabel: '🎰 High Roller Bossa',
    feltSwatch: 'linear-gradient(135deg, #6E1020, #2A050B)',
    railSwatch: '#18090C',
    accentSwatch: '#F5C542',
    headerBg: 'bg-[#140709]/95',
    borderAccent: '#F5C542',
    ovalAccent: 'rgba(245, 197, 66, 0.30)',
    accentText: '#FFE28A',
  },
  {
    id: 'obsidian_marble',
    emoji: '🏛️',
    name: 'Royal Obsidian Marble',
    subtitle: 'หินอ่อนดำลายทองคินสึงิ + ทองคำแท่งห้องประชุมเจ้าสัว',
    defaultTrackId: 'tycoon_waltz',
    trackLabel: '🥂 Tycoon Champagne Waltz',
    feltSwatch: 'linear-gradient(135deg, #1F2229, #0A0B0F)',
    railSwatch: '#14151A',
    accentSwatch: '#E5C158',
    headerBg: 'bg-[#0C0D11]/95',
    borderAccent: '#E5C158',
    ovalAccent: 'rgba(229, 193, 88, 0.28)',
    accentText: '#F5DE8A',
  },
  {
    id: 'cyberpunk_2099',
    emoji: '🔵',
    name: 'Cyberpunk Stock Exchange',
    subtitle: 'นีออนไซอัน-ม่วง + กราฟหุ้นโฮโลแกรม & มุมจอ HUD ปี 2099',
    defaultTrackId: 'cyber_synth',
    trackLabel: '⚡ Neon Stock Synthwave',
    feltSwatch: 'linear-gradient(135deg, #0E1F47, #090920)',
    railSwatch: '#0D0B1F',
    accentSwatch: '#22D3EE',
    headerBg: 'bg-[#080716]/95',
    borderAccent: '#22D3EE',
    ovalAccent: 'rgba(34, 211, 238, 0.38)',
    accentText: '#67E8F9',
  },
  {
    id: 'sakura_yakuza',
    emoji: '🌸',
    name: 'Sakura Yakuza Lounge',
    subtitle: 'กิ่งซากุระ + กลีบดอกไม้ปลิว + ลายคลื่นญี่ปุ่นเซไกฮะสีทอง',
    defaultTrackId: 'sakura_koto',
    trackLabel: '🌸 Midnight Tokyo Koto',
    feltSwatch: 'linear-gradient(135deg, #271538, #12091E)',
    railSwatch: '#260E1B',
    accentSwatch: '#F9A8D4',
    headerBg: 'bg-[#190913]/95',
    borderAccent: '#F472B6',
    ovalAccent: 'rgba(249, 168, 212, 0.34)',
    accentText: '#FBCFE8',
  },
  {
    id: 'christmas_gala',
    emoji: '🎄',
    name: 'Christmas VIP Gala',
    subtitle: 'ช่อใบสนเบอร์รี + ไฟประดับระยิบระยับ + เกล็ดหิมะโปรยกลางโต๊ะ',
    defaultTrackId: 'christmas_bells',
    trackLabel: '🎄 Christmas Sleigh Jazz',
    feltSwatch: 'linear-gradient(135deg, #0F4B2F, #072317)',
    railSwatch: '#58111A',
    accentSwatch: '#FDE047',
    headerBg: 'bg-[#2B080D]/95',
    borderAccent: '#FDE047',
    ovalAccent: 'rgba(253, 224, 71, 0.34)',
    accentText: '#FEF08A',
  },
];

const THEME_STORAGE_KEY = 'tgb_table_theme_v1';

interface ThemeContextValue {
  themeId: TableThemeId;
  theme: TableThemeDef;
  setThemeId: (id: TableThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'wallstreet_vip',
  theme: TABLE_THEMES[0],
  setThemeId: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [themeId, setThemeIdState] = useState<TableThemeId>(() => {
    try {
      const saved = localStorage.getItem(
        THEME_STORAGE_KEY
      ) as TableThemeId | null;
      if (saved && TABLE_THEMES.some((t) => t.id === saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'wallstreet_vip';
  });

  const theme =
    TABLE_THEMES.find((t) => t.id === themeId) ?? TABLE_THEMES[0];

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // ignore
    }
  }, [themeId]);

  const setThemeId = (id: TableThemeId) => {
    const next = TABLE_THEMES.find((t) => t.id === id);
    if (!next) return;
    setThemeIdState(id);
    // Automatically transition to the selected theme's signature soundtrack!
    sound.setTrack(next.defaultTrackId, true);
  };

  return React.createElement(
    ThemeContext.Provider,
    { value: { themeId, theme, setThemeId } },
    children
  );
};

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
