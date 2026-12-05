import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Crown,
  Flame,
  Hand,
  Layers,
  ShieldAlert,
  Store,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { BLACK_MARKET_DEALS, CARD_DEFINITIONS } from '../../../../shared/cards';
import { CardTier, CardType } from '../../../../shared/types';
import { CardArt } from '../CardArt';
import { getCardVisualStyle } from '../CardView';

interface RulebookModalProps {
  onClose: () => void;
}

const CARD_TLDR: Record<CardType, string> = {
  BANKRUPTCY: 'จั่วโดน = ตกรอบทันที (ยกเว้นมีกองทุนช่วย)',
  BAILOUT: 'ใช้กันล้มละลาย + แอบเสียบล้มละลายกลับกองตรงไหนก็ได้',
  COIN_1: 'มูลค่า 1฿ เก็บซ่อนในมือไว้ซื้อของในตลาดมืด',
  COIN_2: 'มูลค่า 2฿ เก็บซ่อนในมือไว้ซื้อของในตลาดมืด',
  COIN_3: 'มูลค่า 3฿ เก็บซ่อนในมือไว้ซื้อของในตลาดมืด',
  SEE_FUTURE: 'แอบดู 3 ใบบนสุดของกองจั่ว + สลับลำดับได้ตามใจ',
  DISCARD_ALL: 'ทุกคนทั้งโต๊ะ (รวมตัวเอง) ทิ้งการ์ดที่เหมือนสกิลล่าสุดทั้งหมด!',
  MIMIC: 'ก๊อปปี้ผลสกิลล่าสุดในกองทิ้ง (ใช้ได้เฉพาะตาตัวเอง)',
  SHUFFLE: 'สับกองจั่วใหม่ทั้งหมดทันที',
  STEAL: 'เลือกเพื่อน 1 คน แล้วสุ่มฉกการ์ดจากมือเขามา 1 ใบ',
  FAVOR: 'เลือกเพื่อน 1 คน บังคับให้เขาเลือกส่งการ์ดให้เรา 1 ใบ',
  DRAW_TWO: 'จบตาไม่ต้องจั่ว! โยนโทษ +2 ให้คนถัดไป (ซ้อน 2→4→6 ได้)',
  SKIP: 'จบตาตัวเองทันทีไม่ต้องจั่ว (ห้ามใช้หนีโทษ +2)',
  STOP: 'ลงแทรกช่วง 5 วิ ยกเลิกสกิลหรือดีล ≤5฿ (ซ้อนขัดกันได้!)',
  REVERSE: 'กลับทิศทาง + จบตาไม่ต้องจั่ว (2 คน = ข้าม / ห้ามหนี +2)',
  MIRROR: 'ลงแทรกตอนโดนโจมตี โยนผลไปใส่คนอื่นแทนได้!',
  BOTTOM_DRAW: 'จั่วใบใต้สุดของกองแทนใบบนสุด (ห้ามใช้หนีโทษ +2)',
};

const GROUPS: { id: string; title: string; tierFilter: CardTier[]; types: CardType[] }[] = [
  {
    id: 'A',
    title: 'วิกฤต & เหรียญทุน (65 ใบ)',
    tierFilter: ['CRISIS', 'DEFENSE', 'COIN'],
    types: ['BANKRUPTCY', 'BAILOUT', 'COIN_1', 'COIN_2', 'COIN_3'],
  },
  {
    id: 'B',
    title: 'Tier 1 • สกิลแรร์ (9 ใบ)',
    tierFilter: ['TIER_1'],
    types: ['SEE_FUTURE', 'DISCARD_ALL', 'MIMIC'],
  },
  {
    id: 'C',
    title: 'Tier 2 • สกิลโหด (20 ใบ)',
    tierFilter: ['TIER_2'],
    types: ['SHUFFLE', 'STEAL', 'FAVOR', 'DRAW_TWO'],
  },
  {
    id: 'D',
    title: 'Tier 3 • สกิลสามัญ (30 ใบ)',
    tierFilter: ['TIER_3'],
    types: ['SKIP', 'STOP', 'REVERSE', 'MIRROR', 'BOTTOM_DRAW'],
  },
];

export const RulebookModal: React.FC<RulebookModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'QUICK' | 'CARDS' | 'MARKET'>('QUICK');
  const [groupFilter, setGroupFilter] = useState<string>('ALL');

  const visibleGroups =
    groupFilter === 'ALL'
      ? GROUPS
      : GROUPS.filter((g) => g.id === groupFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-[#140B07] border-2 border-[#D4AF37]/70 rounded-t-3xl sm:rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D4AF37]/35 bg-gradient-to-r from-[#2A130B] via-[#1B0C07] to-[#2A130B]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F5D76E] to-[#9B7014] flex items-center justify-center text-[#1A110B] shadow">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base sm:text-lg text-[#FFF0B3] leading-tight">
                คู่มือเล่นง่ายใน 30 วิ
              </h2>
              <p className="text-[11px] text-[#E8D5A8]/75">
                The Great Bankruptcy • การ์ดทั้งหมด 124 ใบ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#2A130B] hover:bg-[#3E1D11] border border-[#D4AF37]/40 text-[#F5D76E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Clean Navigation Tabs */}
        <div className="grid grid-cols-3 gap-2 px-4 py-3 border-b border-[#D4AF37]/25 bg-[#1C0E08]">
          <button
            type="button"
            onClick={() => setTab('QUICK')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'QUICK'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow'
                : 'bg-[#29140C] text-[#E8D5A8] hover:bg-[#381B10]'
            }`}
          >
            <Zap className="w-4 h-4" />
            เล่นยังไง?
          </button>
          <button
            type="button"
            onClick={() => setTab('CARDS')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'CARDS'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow'
                : 'bg-[#29140C] text-[#E8D5A8] hover:bg-[#381B10]'
            }`}
          >
            <Layers className="w-4 h-4" />
            การ์ด 17 แบบ
          </button>
          <button
            type="button"
            onClick={() => setTab('MARKET')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'MARKET'
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow'
                : 'bg-[#29140C] text-[#E8D5A8] hover:bg-[#381B10]'
            }`}
          >
            <Store className="w-4 h-4" />
            ตลาดมืด
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-4">
          {/* TAB 1: QUICK START 30-SECOND GUIDE */}
          {tab === 'QUICK' && (
            <div className="space-y-4">
              {/* 3 Big Visual Turn Steps */}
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

              {/* Action Window Cheat Sheet */}
              <div className="p-4 rounded-2xl bg-[#21100A] border border-[#D4AF37]/45 space-y-2">
                <h3 className="text-sm font-extrabold text-[#FFF0B3] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#F5D76E]" />
                  หน้าต่างขัดขวาง (Action Window 5 วินาที)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#F6EFE2]">
                  <div className="p-2.5 rounded-xl bg-black/35 border border-rose-500/35">
                    <strong className="text-rose-300">✋ กูว่าไม่เวิร์คว่ะ / ยัดซอง 5฿:</strong>
                    <p className="text-[#E8D5A8]/85 mt-0.5">
                      ยกเลิกการ์ดใบก่อนหน้า • ซ้อนขัดกันได้เรื่อยๆ (ขัดเป็นเลขคี่ = ยกเลิก, เลขคู่ = ออกผลต่อ!)
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/35 border border-sky-500/35">
                    <strong className="text-sky-300">🪞 กูไม่รับ (โยนต่อ):</strong>
                    <p className="text-[#E8D5A8]/85 mt-0.5">
                      ใช้ตอนคุณตกเป็นเป้าหมายโจมตี โยนผลไปใส่คนอื่นแทนได้! (ถ้า <em>กูไม่รับ</em> โดนขัด ผลจะเด้งกลับมาโดนคุณเอง!)
                    </p>
                  </div>
                </div>
              </div>

              {/* +2 Debt Do & Don't Cheat Sheet */}
              <div className="p-4 rounded-2xl bg-[#21100A] border border-red-500/45 space-y-2">
                <h3 className="text-sm font-extrabold text-red-300 flex items-center gap-2">
                  <Flame className="w-4 h-4" />
                  กฎโทษจั่วสะสม (+2 Debt)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-100 space-y-1">
                    <div className="font-extrabold text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> สิ่งที่ทำได้เมื่อโดน +2
                    </div>
                    <p>• ขัดด้วย <strong>กูว่าไม่เวิร์คว่ะ</strong> หรือโยนด้วย <strong>กูไม่รับ</strong> ตอน 5 วิ</p>
                    <p>• ลง <strong>โดน +2 กูไปดิ</strong> ทบเพิ่มเป็น +4 → +6 ส่งต่อได้!</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-100 space-y-1">
                    <div className="font-extrabold text-red-300 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> สิ่งที่ห้ามทำเมื่อโดน +2
                    </div>
                    <p>• ห้ามใช้ <strong>ข้าม / ย้อน / แอบจั่วใต้กอง</strong> หนีโทษ!</p>
                    <p>• จั่วโดนล้มละลายกลางโทษแล้วรอด → ยังต้องจั่วที่เหลือให้ครบ!</p>
                  </div>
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

          {/* TAB 2: SCANNABLE CARD ENCYCLOPEDIA WITH ART DECO ICONS */}
          {tab === 'CARDS' && (
            <div className="space-y-4">
              {/* Filter Pills */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'ALL', label: 'ทั้งหมด (17)' },
                  { id: 'A', label: 'วิกฤต & ทุน' },
                  { id: 'B', label: 'Tier 1 แรร์' },
                  { id: 'C', label: 'Tier 2 โหด' },
                  { id: 'D', label: 'Tier 3 สามัญ' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setGroupFilter(f.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      groupFilter === f.id
                        ? 'bg-[#D4AF37] text-[#1A110B] border-[#FFF0B3]'
                        : 'bg-[#26120A] text-[#E8D5A8] border-[#D4AF37]/35 hover:border-[#D4AF37]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {visibleGroups.map((group) => (
                <div key={group.id} className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#F5D76E]">
                    {group.title}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {group.types.map((t) => {
                      const def = CARD_DEFINITIONS[t];
                      const style = getCardVisualStyle(def.tier);
                      return (
                        <div
                          key={t}
                          className="p-3 rounded-2xl bg-[#21100A] border border-[#D4AF37]/35 flex items-center gap-3"
                        >
                          <div className="shrink-0">
                            <CardArt type={t} className="w-12 h-12" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-extrabold text-sm text-[#FFF0B3]">
                                {def.name}
                              </span>
                              <span
                                className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded ${style.accentBar}`}
                              >
                                {def.count} ใบ
                              </span>
                            </div>
                            <p className="text-xs text-[#F6EFE2]/90 mt-0.5 leading-snug">
                              {CARD_TLDR[t]}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: BLACK MARKET GUIDE */}
          {tab === 'MARKET' && (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-vintage-cream text-[#1A110B] border-2 border-[#C7A14A] text-xs leading-relaxed">
                <strong>กฎตลาดมืด (Exact Change Only):</strong> เหรียญทุนจะซ่อนอยู่ในมือ ต้องจ่ายให้ <strong>พอดีราคาเป๊ะ (ไม่มีเงินทอน!)</strong> — กดปุ่ม <strong>"ตลาดมืด"</strong> แล้วระบบจะจัดชุดเหรียญให้อัตโนมัติ กดซื้อได้ใน 1 แตะ!
              </div>

              <div className="space-y-2">
                {BLACK_MARKET_DEALS.map((deal) => (
                  <div
                    key={deal.id}
                    className="p-3.5 rounded-2xl bg-[#21100A] border border-[#D4AF37]/45 flex items-center gap-3"
                  >
                    <div
                      className="w-12 h-12 rounded-full shrink-0 flex items-center justify-center font-black text-base text-[#1A110B] border-2 border-[#FFF0B3] shadow"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, #FFF0B3 0%, #D4AF37 58%, #8C5D0E 100%)',
                      }}
                    >
                      {deal.cost}฿
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-sm text-[#FFF0B3]">
                          {deal.name}
                        </span>
                        {deal.zone === 'TYCOON' ? (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] inline-flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            โซนเจ้าสัว • ห้ามขัด!
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-950 text-sky-200 border border-sky-500/40">
                            โซนรายย่อย • ขัดได้
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#E8D5A8]/90 mt-1 leading-snug">
                        {deal.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
