import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Crown,
  Flame,
  Hand,
  Layers,
  Newspaper,
  ShieldAlert,
  Sparkles,
  Square,
  Store,
  Users,
  Volume2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { BLACK_MARKET_DEALS, CARD_DEFINITIONS } from '../../../../shared/cards';
import { CEO_AVATARS } from '../../../../shared/avatars';
import { CardTier, CardType } from '../../../../shared/types';
import { sound } from '../../sound';
import { CardArt } from '../CardArt';
import { getCardVisualStyle } from '../CardView';

interface RulebookModalProps {
  onClose: () => void;
}

const CARD_TLDR: Record<CardType, string> = {
  BANKRUPTCY: 'จั่วโดนคือตกรอบทันที ยกเว้นมีกองทุน หรือโล่เจ้าสัว 10 บาทช่วยป้องกัน',
  BAILOUT: 'ใช้กันล้มละลาย แล้วแอบเสียบการ์ดล้มละลายกลับกองตรงตำแหน่งไหนก็ได้ตามใจ',
  COIN_1: 'เหรียญมูลค่า 1 บาท เก็บสะสมไว้ซื้อดีลในตลาดมืด',
  COIN_2: 'เหรียญมูลค่า 2 บาท เก็บสะสมไว้ซื้อดีลในตลาดมืด',
  COIN_3: 'เหรียญมูลค่า 3 บาท เก็บสะสมไว้ซื้อดีลในตลาดมืด',
  SEE_FUTURE: 'แอบดูการ์ด 3 ใบบนสุดของกองจั่ว และสลับเรียงลำดับใหม่ได้ตามใจชอบ',
  DISCARD_ALL: 'สั่งให้ทุกคนทั้งโต๊ะรวมถึงตัวเอง ทิ้งการ์ดที่เหมือนกับสกิลล่าสุดทั้งหมด',
  MIMIC: 'ก๊อปปี้ความสามารถของสกิลล่าสุดที่ถูกเล่นลงกองทิ้ง ใช้ได้เฉพาะในตาตัวเอง',
  SHUFFLE: 'สับกองจั่วใหม่ทั้งหมดทันที',
  STEAL: 'เลือกผู้เล่น 1 คน แล้วสุ่มขโมยการ์ดจากมือเขามา 1 ใบ',
  FAVOR: 'เลือกผู้เล่น 1 คน บังคับให้เขาเลือกส่งการ์ดให้เรา 1 ใบ',
  DRAW_TWO: 'จบตาตัวเองไม่ต้องจั่ว และบังคับคนถัดไปจั่วเพิ่ม 2 ใบ สามารถซ้อนทบยอดต่อได้เรื่อยๆ',
  SKIP: 'จบตาตัวเองทันทีโดยไม่ต้องจั่ว ห้ามใช้หนีโทษจั่วบวกสอง',
  STOP: 'ลงแทรกในช่วงขัดขวาง เพื่อยกเลิกสกิลหรือดีลตลาดมืดราคา 5 บาทลงไป สามารถซ้อนขัดกันต่อได้',
  REVERSE: 'เปลี่ยนทิศทางการวนรอบโต๊ะและจบตาไม่ต้องจั่ว หากเหลือ 2 คนจะมีผลเหมือนข้ามเทิร์น ห้ามใช้หนีโทษบวกสอง',
  MIRROR: 'ลงแทรกเมื่อตกเป็นเป้าหมายโจมตี เพื่อสะท้อนผลนั้นโยนไปใส่คนอื่นแทนได้',
  BOTTOM_DRAW: 'จั่วการ์ดจากใต้สุดของกองแทนใบบนสุด ห้ามใช้หนีโทษบวกสอง',
};

// Skills FIRST, then Crisis & Coins!
const GROUPS: { id: string; title: string; tierFilter: CardTier[]; types: CardType[] }[] = [
  {
    id: 'B',
    title: 'Tier 1 • สกิลหายาก (9 ใบ)',
    tierFilter: ['TIER_1'],
    types: ['SEE_FUTURE', 'DISCARD_ALL', 'MIMIC'],
  },
  {
    id: 'C',
    title: 'Tier 2 • สกิลจู่โจม & ป่วน (20 ใบ)',
    tierFilter: ['TIER_2'],
    types: ['DRAW_TWO', 'STEAL', 'FAVOR', 'SHUFFLE'],
  },
  {
    id: 'D',
    title: 'Tier 3 • สกิลพื้นฐาน & สวนกลับ (30 ใบ)',
    tierFilter: ['TIER_3'],
    types: ['STOP', 'MIRROR', 'SKIP', 'REVERSE', 'BOTTOM_DRAW'],
  },
  {
    id: 'A',
    title: 'วิกฤต ป้องกัน & เหรียญทุน (65 ใบ)',
    tierFilter: ['CRISIS', 'DEFENSE', 'COIN'],
    types: ['BANKRUPTCY', 'BAILOUT', 'COIN_1', 'COIN_2', 'COIN_3'],
  },
];

interface SpeechQueueItem {
  id: string;
  text: string;
}

export const RulebookModal: React.FC<RulebookModalProps> = ({ onClose }) => {
  // Skills & Cards Tab FIRST as requested!
  const [tab, setTab] = useState<'CARDS' | 'CEO' | 'QUICK' | 'MARKET'>('CARDS');
  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [readingAll, setReadingAll] = useState<boolean>(false);

  const cancelledRef = useRef<boolean>(false);

  const stopSpeech = () => {
    cancelledRef.current = true;
    setSpeakingId(null);
    setReadingAll(false);
    sound.stopVoice();
  };

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  // Stop speech cleanly when switching tabs
  const switchTab = (nextTab: 'CARDS' | 'CEO' | 'QUICK' | 'MARKET') => {
    stopSpeech();
    setTab(nextTab);
  };

  const speakSingle = (id: string, text: string) => {
    if (speakingId === id && !readingAll) {
      stopSpeech();
      return;
    }
    stopSpeech();
    cancelledRef.current = false;
    setSpeakingId(id);

    sound.speakThai(text, {
      force: true,
      rate: 1.0,
      onEnd: () => {
        if (!cancelledRef.current) setSpeakingId(null);
      },
    });
  };

  const buildAllQueueForCurrentTab = (): SpeechQueueItem[] => {
    if (tab === 'CARDS') {
      const visible =
        groupFilter === 'ALL'
          ? GROUPS
          : GROUPS.filter((g) => g.id === groupFilter);
      const items: SpeechQueueItem[] = [];
      for (const g of visible) {
        for (const t of g.types) {
          const def = CARD_DEFINITIONS[t];
          items.push({
            id: `card_${t}`,
            text: `การ์ด ${def.name} ${CARD_TLDR[t]}`,
          });
        }
      }
      return items;
    }

    if (tab === 'CEO') {
      return CEO_AVATARS.map((av) => ({
        id: `ceo_${av.id}`,
        text: `ซีอีโอ ${av.title} สกิล ${av.skillName} ${av.skillSummary}`,
      }));
    }

    if (tab === 'QUICK') {
      return [
        {
          id: 'rule_steps',
          text: 'วิธีเล่นในหนึ่งเทิร์น ขั้นตอนที่ 1 ลงการ์ดสกิลหรือซื้อดีลตลาดมืดกี่ใบก็ได้ ขั้นตอนที่ 2 จั่วการ์ด 1 ใบเพื่อจบตา เป้าหมายคือรอดเป็นคนสุดท้าย อย่าจั่วโดนล้มละลายโดยไม่มีกองทุนช่วย',
        },
        {
          id: 'rule_window',
          text: 'กฎช่วงขัดขวางหรือ Action Window มีเวลา 5 วินาที สามารถกดการ์ดขัดขวาง หรือจ่าย 5 บาท ยัดซอง เพื่อยกเลิกสกิลได้ หรือใช้การ์ดสะท้อนกลับเพื่อโยนการโจมตีไปใส่คนอื่นแทน',
        },
        {
          id: 'rule_debt',
          text: 'กฎโทษจั่วสะสม บวกสอง เมื่อโดนโจมตีบวกสอง สามารถใช้การ์ดขัดขวาง สะท้อนกลับ หรือลงบวกสองทบยอดส่งต่อได้ แต่ห้ามใช้ข้ามเทิร์น ย้อนกลับ หรือจั่วใต้กองหนีโทษ',
        },
      ];
    }

    return BLACK_MARKET_DEALS.map((d) => ({
      id: `bm_${d.id}`,
      text: `ดีลตลาดมืด ราคา ${d.cost} บาท ${d.name} ${d.description}`,
    }));
  };

  const handleReadAll = () => {
    if (readingAll) {
      stopSpeech();
      return;
    }
    const queue = buildAllQueueForCurrentTab();
    if (queue.length === 0) return;

    stopSpeech();
    cancelledRef.current = false;
    setReadingAll(true);

    const playAt = (idx: number) => {
      if (cancelledRef.current || idx >= queue.length) {
        if (!cancelledRef.current) {
          setReadingAll(false);
          setSpeakingId(null);
        }
        return;
      }
      const item = queue[idx];
      setSpeakingId(item.id);
      sound.speakThai(item.text, {
        force: true,
        rate: 1.0,
        onEnd: () => {
          if (!cancelledRef.current) playAt(idx + 1);
        },
      });
    };

    playAt(0);
  };

  const visibleGroups =
    groupFilter === 'ALL'
      ? GROUPS
      : GROUPS.filter((g) => g.id === groupFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={() => {
        stopSpeech();
        onClose();
      }}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-[#140B07] border-2 border-[#D4AF37]/70 rounded-t-3xl sm:rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Top-Right "อ่านทั้งหมด" Button */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#D4AF37]/35 bg-gradient-to-r from-[#2A130B] via-[#1B0C07] to-[#2A130B] gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F5D76E] to-[#9B7014] flex items-center justify-center text-[#1A110B] shadow shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-base sm:text-lg text-[#FFF0B3] leading-tight truncate">
                คู่มือสกิลการ์ด & กติกาเกม
              </h2>
              <p className="text-[11px] text-[#E8D5A8]/75 truncate">
                กดปุ่มลำโพงเพื่อฟังเสียงอ่านความสามารถแต่ละใบได้ทันที
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReadAll}
              className={[
                'px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition-all shadow',
                readingAll
                  ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white animate-pulse'
                  : 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] hover:brightness-110 border-[#FFF0B3] text-[#1A110B]',
              ].join(' ')}
              title="อ่านเนื้อหาทั้งหมดในหน้านี้ด้วยเสียงพากย์ไทย"
            >
              {readingAll ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>หยุดอ่าน</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>อ่านทั้งหมด</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              className="p-2 rounded-xl bg-[#2A130B] hover:bg-[#3E1D11] border border-[#D4AF37]/40 text-[#F5D76E]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs: CARDS / SKILLS FIRST + CEO SKILLS! */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 px-4 py-3 border-b border-[#D4AF37]/25 bg-[#1C0E08]">
          <button
            type="button"
            onClick={() => switchTab('CARDS')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'CARDS'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow'
                : 'bg-[#29140C] text-[#E8D5A8] hover:bg-[#381B10]'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            การ์ด (17)
          </button>
          <button
            type="button"
            onClick={() => switchTab('CEO')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'CEO'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow'
                : 'bg-[#29140C] text-[#E8D5A8] hover:bg-[#381B10]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            สกิล CEO (10)
          </button>
          <button
            type="button"
            onClick={() => switchTab('QUICK')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'QUICK'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow'
                : 'bg-[#29140C] text-[#E8D5A8] hover:bg-[#381B10]'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            กติกา 30 วิ
          </button>
          <button
            type="button"
            onClick={() => switchTab('MARKET')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'MARKET'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow'
                : 'bg-[#29140C] text-[#E8D5A8] hover:bg-[#381B10]'
            }`}
          >
            <Store className="w-4 h-4 shrink-0" />
            ตลาดมืด
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-4">
          {/* TAB 1 (DEFAULT): SKILLS & CARD ENCYCLOPEDIA WITH SPEAKER BUTTONS */}
          {tab === 'CARDS' && (
            <div className="space-y-4">
              {/* Filter Pills */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'ALL', label: 'ทั้งหมด (17)' },
                  { id: 'B', label: 'Tier 1 หายาก' },
                  { id: 'C', label: 'Tier 2 จู่โจม' },
                  { id: 'D', label: 'Tier 3 พื้นฐาน' },
                  { id: 'A', label: 'วิกฤต & ทุน' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setGroupFilter(f.id);
                    }}
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                      groupFilter === f.id
                        ? 'bg-[#D4AF37] text-[#1A110B] border-[#FFF0B3]'
                        : 'bg-[#26120A] text-[#E8D5A8] border-[#D4AF37]/30 hover:border-[#D4AF37]/70'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {visibleGroups.map((group) => (
                <div key={group.id} className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#F5D76E]">
                    {group.title}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {group.types.map((t) => {
                      const def = CARD_DEFINITIONS[t];
                      const style = getCardVisualStyle(def.tier);
                      const itemId = `card_${t}`;
                      const isSpeaking = speakingId === itemId;
                      return (
                        <div
                          key={t}
                          className={[
                            'p-3 rounded-2xl border flex items-center gap-3 transition-all',
                            isSpeaking
                              ? 'bg-amber-500/15 border-amber-300 ring-1 ring-amber-300/60 shadow-lg'
                              : 'bg-[#21100A] border-[#D4AF37]/30 hover:border-[#D4AF37]/70',
                          ].join(' ')}
                        >
                          <div
                            className={`p-0.5 rounded-xl bg-gradient-to-br ${style.outerBorder} shrink-0`}
                          >
                            <div className="bg-[#180B06] rounded-[10px] p-1">
                              <CardArt
                                type={t}
                                animated={isSpeaking}
                                className="w-11 h-11"
                              />
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="font-extrabold text-sm text-[#FFF0B3] truncate">
                                {def.name}
                              </span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/45 border border-[#D4AF37]/35 text-[#F5D76E] shrink-0">
                                {def.count} ใบ
                              </span>
                            </div>
                            <p className="text-[11.5px] text-[#F6EFE2]/85 leading-snug mt-0.5">
                              {CARD_TLDR[t]}
                            </p>
                          </div>

                          {/* Individual Speaker Button */}
                          <button
                            type="button"
                            onClick={() =>
                              speakSingle(itemId, `การ์ด ${def.name} ${CARD_TLDR[t]}`)
                            }
                            title={`อ่านความสามารถการ์ด ${def.name}`}
                            className={[
                              'w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-all active:scale-95',
                              isSpeaking
                                ? 'bg-amber-400 border-white text-slate-950 animate-pulse'
                                : 'bg-black/45 hover:bg-amber-500/25 border-[#D4AF37]/45 text-[#F5D76E]',
                            ].join(' ')}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: ALL 10 CEO CHARACTER SKILLS WITH SPEAKER BUTTONS */}
          {tab === 'CEO' && (
            <div className="space-y-3.5">
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-[#D4AF37]/45 text-xs text-[#FFF0B3] space-y-1">
                <div className="font-extrabold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#F5D76E]" />
                  ระบบสกิลประจำตัว CEO (เปิด/ปิดได้ที่ห้องรอ)
                </div>
                <p className="text-[#E8D5A8]/90 leading-relaxed">
                  • <strong>โหมดเลือกเอง:</strong> เลือก CEO ตัวโปรดจากห้องรอแล้วใช้สกิลได้เลย •{' '}
                  <strong>โหมดสุ่มตัว:</strong> ห้อง 2–5 คน จะสุ่ม 2 ตัวไม่ซ้ำกันให้เลือก 1 ตัว (15 วิ) / ห้อง 6–10 คน สุ่มแจก 1 ตัวไม่ซ้ำทันที!
                </p>
                <p className="text-amber-300 font-bold">
                  💡 ทริค: ระหว่างเล่น แตะที่ตัวละครของตัวเอง (มุมล่างซ้าย) หรือตัวละครของคู่แข่งบนโต๊ะเพื่อดูสกิลและจำนวนครั้งที่เหลือได้ตลอดเวลา!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CEO_AVATARS.map((av) => {
                  const itemId = `ceo_${av.id}`;
                  const isSpeaking = speakingId === itemId;
                  const typeLabel =
                    av.skillType === 'PASSIVE'
                      ? av.skillMaxUses > 0
                        ? `ติดตัว ${av.skillMaxUses}×`
                        : 'ติดตัว'
                      : av.skillType === 'ACTIVE'
                        ? `กดใช้ ${av.skillMaxUses}×`
                        : `ผสม ${av.skillMaxUses}×`;
                  const typeClass =
                    av.skillType === 'PASSIVE'
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                      : av.skillType === 'ACTIVE'
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                        : 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/50';

                  return (
                    <div
                      key={av.id}
                      className={[
                        'p-3 rounded-2xl border flex items-start gap-3 transition-all',
                        isSpeaking
                          ? 'bg-amber-500/15 border-amber-300 ring-1 ring-amber-300/60 shadow-lg'
                          : 'bg-[#21100A] border-[#D4AF37]/30 hover:border-[#D4AF37]/70',
                      ].join(' ')}
                    >
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${av.gradient} flex items-center justify-center text-2xl shrink-0 border border-white/50 shadow`}
                      >
                        {av.emoji}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span className="font-extrabold text-sm text-[#FFF0B3] truncate">
                            {av.title}
                          </span>
                          <span
                            className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-md border shrink-0 ${typeClass}`}
                          >
                            {typeLabel}
                          </span>
                        </div>
                        <div className="text-[11px] font-bold text-amber-300 mt-0.5">
                          ✦ {av.skillName}{' '}
                          <span className="text-[10px] font-normal text-[#E8D5A8]/65">
                            ({av.roleTag})
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#F6EFE2]/85 leading-snug mt-0.5">
                          {av.skillSummary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          speakSingle(
                            itemId,
                            `ซีอีโอ ${av.title} สกิล ${av.skillName} ${av.skillSummary}`
                          )
                        }
                        title={`ฟังเสียงสกิลของ ${av.title}`}
                        className={[
                          'w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-all active:scale-95',
                          isSpeaking
                            ? 'bg-amber-400 border-white text-slate-950 animate-pulse'
                            : 'bg-black/45 hover:bg-amber-500/25 border-[#D4AF37]/45 text-[#F5D76E]',
                        ].join(' ')}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: QUICK START 30-SECOND GUIDE WITH SPEAKER BUTTONS */}
          {tab === 'QUICK' && (
            <div className="space-y-4">
              {/* 3 Big Visual Turn Steps */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#F5D76E]">
                    วิธีเล่นใน 1 เทิร์น
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakSingle(
                        'rule_steps',
                        'วิธีเล่นในหนึ่งเทิร์น ขั้นตอนที่ 1 ลงการ์ดสกิลหรือซื้อดีลตลาดมืดกี่ใบก็ได้ ขั้นตอนที่ 2 จั่วการ์ด 1 ใบเพื่อจบตา เป้าหมายคือรอดเป็นคนสุดท้าย อย่าจั่วโดนล้มละลายโดยไม่มีกองทุนช่วย'
                      )
                    }
                    className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold flex items-center gap-1 ${
                      speakingId === 'rule_steps'
                        ? 'bg-amber-400 border-white text-slate-950 animate-pulse'
                        : 'bg-[#26120A] border-[#D4AF37]/45 text-[#F5D76E]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    อ่านส่วนนี้
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="p-3.5 rounded-2xl bg-vintage-cream text-[#1A110B] border-2 border-[#C7A14A] shadow">
                    <div className="text-xs font-black text-[#8C5D0E] uppercase">
                      ขั้นตอนที่ 1
                    </div>
                    <div className="text-base font-extrabold mt-0.5">
                      ลงสกิล / ซื้อตลาดมืด
                    </div>
                    <p className="text-xs text-[#3A2718] mt-1 leading-relaxed">
                      ในตาคุณ จะลงการ์ดกี่ใบก็ได้ (หรือไม่ลงเลยก็ได้) <strong>ลากการ์ดขึ้นโต๊ะ</strong> หรือ <strong>แตะ 2 ครั้ง</strong> เพื่อลง!
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-vintage-cream text-[#1A110B] border-2 border-[#C7A14A] shadow">
                    <div className="text-xs font-black text-[#8C5D0E] uppercase">
                      ขั้นตอนที่ 2
                    </div>
                    <div className="text-base font-extrabold mt-0.5">
                      จั่ว 1 ใบ เพื่อจบตา
                    </div>
                    <p className="text-xs text-[#3A2718] mt-1 leading-relaxed">
                      แตะกองจั่วกลางโต๊ะเพื่อจั่ว 1 ใบแล้วส่งตาให้คนถัดไป (ยกเว้นใช้การ์ดข้าม/ย้อน/+2/จั่วใต้กอง)
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-red-950/90 text-red-50 border-2 border-red-500/70 shadow">
                    <div className="text-xs font-black text-red-300 uppercase">
                      เป้าหมายเกม
                    </div>
                    <div className="text-base font-extrabold mt-0.5">
                      รอดเป็นคนสุดท้าย!
                    </div>
                    <p className="text-xs text-red-100/90 mt-1 leading-relaxed">
                      ใครจั่วโดน <strong>"ล้มละลาย"</strong> แล้วไม่มี <strong>กองทุน</strong> หรือ <strong>โล่เจ้าสัว 10฿</strong> = ตกรอบทันที!
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Window Cheat Sheet */}
              <div
                className={`p-4 rounded-2xl border space-y-2 transition-all ${
                  speakingId === 'rule_window'
                    ? 'bg-amber-500/15 border-amber-300'
                    : 'bg-[#21100A] border-[#D4AF37]/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#FFF0B3] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#F5D76E]" />
                    ช่วงขัดขวาง (Action Window)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      speakSingle(
                        'rule_window',
                        'กฎช่วงขัดขวาง สามารถแตะการ์ดขัดขวาง หรือจ่าย 5 บาท ยัดซอง เพื่อยกเลิกสกิลได้ หรือแตะการ์ดสะท้อนกลับเพื่อโยนการโจมตีไปใส่คนอื่นแทน'
                      )
                    }
                    className={`p-1.5 rounded-xl border ${
                      speakingId === 'rule_window'
                        ? 'bg-amber-400 border-white text-slate-950 animate-pulse'
                        : 'bg-black/40 border-[#D4AF37]/45 text-[#F5D76E]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#F6EFE2]">
                  <div className="p-2.5 rounded-xl bg-black/35 border border-rose-500/35">
                    <strong className="text-rose-300">✋ ขัดขวาง! (NOPE) / ยัดซอง 5฿:</strong>
                    <p className="text-[#E8D5A8]/85 mt-0.5">
                      ยกเลิกการ์ดใบก่อนหน้า • ซ้อนขัดกันได้เรื่อยๆ (ขัดเป็นเลขคี่ = ยกเลิก, เลขคู่ = ออกผลต่อ!)
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/35 border border-sky-500/35">
                    <strong className="text-sky-300">🪞 สะท้อนกลับ:</strong>
                    <p className="text-[#E8D5A8]/85 mt-0.5">
                      ใช้ตอนคุณตกเป็นเป้าหมายโจมตี แตะการ์ดแล้วจิ้มที่ตัวละครบนโต๊ะเพื่อโยนผลไปใส่แทนได้ทันที!
                    </p>
                  </div>
                </div>
              </div>

              {/* +2 Debt Do & Don't Cheat Sheet */}
              <div
                className={`p-4 rounded-2xl border space-y-2 transition-all ${
                  speakingId === 'rule_debt'
                    ? 'bg-amber-500/15 border-amber-300'
                    : 'bg-[#21100A] border-red-500/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-red-300 flex items-center gap-2">
                    <Flame className="w-4 h-4" />
                    กฎโทษจั่วสะสม (+2 Debt)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      speakSingle(
                        'rule_debt',
                        'กฎโทษจั่วสะสม บวกสอง เมื่อโดนโจมตีบวกสอง สามารถใช้การ์ดขัดขวาง สะท้อนกลับ หรือลงโจมตีบวกสองทบยอดส่งต่อได้ แต่ห้ามใช้ข้ามเทิร์น ย้อนกลับ หรือจั่วใต้กองหนีโทษ'
                      )
                    }
                    className={`p-1.5 rounded-xl border ${
                      speakingId === 'rule_debt'
                        ? 'bg-amber-400 border-white text-slate-950 animate-pulse'
                        : 'bg-black/40 border-[#D4AF37]/45 text-[#F5D76E]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-100 space-y-1">
                    <div className="font-extrabold text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> สิ่งที่ทำได้เมื่อโดน +2
                    </div>
                    <p>• ขัดด้วย <strong>ขัดขวาง!</strong> หรือโยนด้วย <strong>สะท้อนกลับ</strong></p>
                    <p>• ลง <strong>โจมตี +2</strong> ทบเพิ่มเป็น +4 → +6 ส่งต่อได้!</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-100 space-y-1">
                    <div className="font-extrabold text-red-300 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> สิ่งที่ห้ามทำเมื่อโดน +2
                    </div>
                    <p>• ห้ามใช้ <strong>ข้ามเทิร์น / ย้อนกลับ / จั่วใต้กอง</strong> หนีโทษ!</p>
                    <p>• จั่วโดนล้มละลายกลางโทษแล้วรอด → ยังต้องจั่วที่เหลือให้ครบ!</p>
                  </div>
                </div>
              </div>

              {/* Breaking News & CEO Skills Extra Modes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-[#21100A] border border-amber-400/40 text-[#F6EFE2] space-y-1">
                  <div className="font-extrabold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> 🎭 สกิลประจำตัว CEO (10 ตัว)
                  </div>
                  <p className="text-[#E8D5A8]/85 leading-relaxed">
                    เปิดโหมด <strong>เลือกเอง</strong> หรือ <strong>สุ่มตัว (≤5 คน สุ่ม 2 เลือก 1)</strong> ในห้องรอ • แตะที่ตัวละครตัวเองหรือคู่แข่งบนโต๊ะเพื่อดูสกิลได้ตลอดเกม!
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-[#21100A] border border-rose-400/40 text-[#F6EFE2] space-y-1">
                  <div className="font-extrabold text-rose-300 flex items-center gap-1.5">
                    <Newspaper className="w-3.5 h-3.5" /> 📰 ข่าวด่วนเศรษฐกิจ (นับเป็นรอบโต๊ะ!)
                  </div>
                  <p className="text-[#E8D5A8]/85 leading-relaxed">
                    ตั้งค่าได้ 4 แบบ: <strong>ปิด / มาตรฐาน (ทุก 2 รอบ) / ตั้งเอง (1–5 รอบ) / สุ่มเซอร์ไพรส์</strong> • ข่าวจะปะไว้บนโต๊ะและมีผลครบ <strong>1 รอบเต็ม</strong> เพื่อให้โดนทุกคนเท่ากันก่อนตลาดกลับปกติ!
                  </p>
                </div>
              </div>

              {/* Quick Controls Tip */}
              <div className="p-3 rounded-2xl bg-[#1C0E08] border border-[#D4AF37]/30 text-xs text-[#E8D5A8] flex items-center gap-2.5">
                <Hand className="w-5 h-5 text-[#F5D76E] shrink-0" />
                <span>
                  <strong>ทริคเล่นไว:</strong> แตะการ์ด 1 ครั้งเพื่อดูคำอธิบายแบบไม่บังโต๊ะ • แตะซ้ำอีกครั้ง หรือ <strong>ลากขึ้นโต๊ะ</strong> เพื่อลงทันที!
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: BLACK MARKET DEALS WITH SPEAKER BUTTONS */}
          {tab === 'MARKET' && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-[#D4AF37]/45 text-xs text-[#FFF0B3]">
                <strong>กฎเหล็กตลาดมืด:</strong> ต้องจ่ายเหรียญให้ <strong>พอดีราคาเป๊ะ (ไม่มีเงินทอน!)</strong> • ดีลราคา 7฿ ขึ้นไป (โซนเจ้าสัว) <strong>ห้ามถูกขัดขวางเด็ดขาด!</strong>
              </div>

              <div className="space-y-2">
                {BLACK_MARKET_DEALS.map((deal) => {
                  const itemId = `bm_${deal.id}`;
                  const isSpeaking = speakingId === itemId;
                  return (
                    <div
                      key={deal.id}
                      className={[
                        'p-3.5 rounded-2xl border flex items-center gap-3.5 transition-all',
                        isSpeaking
                          ? 'bg-amber-500/15 border-amber-300 ring-1 ring-amber-300/60'
                          : deal.zone === 'TYCOON'
                            ? 'bg-gradient-to-r from-[#2B1508] to-[#1D0D07] border-[#D4AF37]/60'
                            : 'bg-[#21100A] border-[#D4AF37]/30',
                      ].join(' ')}
                    >
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E] text-[#1A110B] font-black text-base flex items-center justify-center shrink-0 shadow">
                        {deal.cost}฿
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-[#FFF0B3]">
                            {deal.name}
                          </span>
                          {deal.zone === 'TYCOON' ? (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D4AF37]/25 border border-[#F5D76E]/60 text-[#FFF0B3] flex items-center gap-1">
                              <Crown className="w-3 h-3" /> ห้ามขัดขวาง
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-200">
                              ขัดขวางได้
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#E8D5A8]/85 mt-0.5 leading-snug">
                          {deal.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakSingle(
                            itemId,
                            `ดีลตลาดมืด ราคา ${deal.cost} บาท ${deal.name} ${deal.description}`
                          )
                        }
                        title={`อ่านดีล ${deal.name}`}
                        className={[
                          'w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-all active:scale-95',
                          isSpeaking
                            ? 'bg-amber-400 border-white text-slate-950 animate-pulse'
                            : 'bg-black/45 hover:bg-amber-500/25 border-[#D4AF37]/45 text-[#F5D76E]',
                        ].join(' ')}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
