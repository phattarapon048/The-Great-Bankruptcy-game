import React, { useState } from 'react';
import { BookOpen, Crown, Flame, Layers, Store, X } from 'lucide-react';
import { BLACK_MARKET_DEALS, CARD_DEFINITIONS } from '../../../../shared/cards';
import { CardType } from '../../../../shared/types';
import { CardTypeIcon, getCardVisualStyle } from '../CardView';

interface RulebookModalProps {
  onClose: () => void;
}

const GROUPS: { title: string; badge: string; types: CardType[] }[] = [
  {
    title: 'กลุ่ม A: วิกฤต & ทุนการเงิน (65 ใบ)',
    badge: 'Crisis & Capital',
    types: ['BANKRUPTCY', 'BAILOUT', 'COIN_1', 'COIN_2', 'COIN_3'],
  },
  {
    title: 'กลุ่ม B: Tier 1 — สกิลระดับแรร์ (9 ใบ)',
    badge: 'Gold / Amethyst',
    types: ['SEE_FUTURE', 'DISCARD_ALL', 'MIMIC'],
  },
  {
    title: 'กลุ่ม C: Tier 2 — สกิลระดับโหด (20 ใบ)',
    badge: 'Crimson / Orange',
    types: ['SHUFFLE', 'STEAL', 'FAVOR', 'DRAW_TWO'],
  },
  {
    title: 'กลุ่ม D: Tier 3 — สกิลสามัญประจำโต๊ะ (30 ใบ)',
    badge: 'Royal Blue / Emerald',
    types: ['SKIP', 'STOP', 'REVERSE', 'MIRROR', 'BOTTOM_DRAW'],
  },
];

export const RulebookModal: React.FC<RulebookModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'CARDS' | 'MARKET' | 'RULES'>('CARDS');

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-3xl max-h-[90vh] bg-[#0F1624] border border-slate-700/80 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-lg text-slate-100">
              คู่มือเกม & สารานุกรมการ์ด (124 ใบ)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-5 pt-3 pb-2 border-b border-slate-800/80 bg-slate-900/40">
          <button
            type="button"
            onClick={() => setTab('CARDS')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              tab === 'CARDS'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            การ์ดทั้งหมด (124 ใบ)
          </button>
          <button
            type="button"
            onClick={() => setTab('MARKET')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              tab === 'MARKET'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            ตลาดมืด (Exact Change)
          </button>
          <button
            type="button"
            onClick={() => setTab('RULES')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              tab === 'RULES'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            กติกาสำคัญ & สแต็ก
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5">
          {tab === 'CARDS' &&
            GROUPS.map((group) => (
              <div key={group.title} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-amber-300">{group.title}</h3>
                  <span className="text-[11px] text-slate-500">{group.badge}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {group.types.map((t) => {
                    const def = CARD_DEFINITIONS[t];
                    const style = getCardVisualStyle(def.tier);
                    return (
                      <div
                        key={t}
                        className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3"
                      >
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${style.iconBg}`}
                        >
                          <CardTypeIcon type={t} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-slate-100">
                              {def.name}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                              x{def.count}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            {def.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

          {tab === 'MARKET' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
                <strong>กฎเหล็กตลาดมืด (Exact Change Only):</strong> เหรียญทุนจะเก็บซ่อนอยู่ในมือรวมกับการ์ดสกิล ต้องเลือกเหรียญรวมกันให้ <strong>พอดีราคาเป๊ะ</strong> เท่านั้น ไม่มีเงินทอน!
              </div>
              <div className="space-y-2.5">
                {BLACK_MARKET_DEALS.map((deal) => (
                  <div
                    key={deal.id}
                    className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-100">{deal.name}</span>
                        {deal.zone === 'TYCOON' ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 inline-flex items-center gap-1">
                            <Crown className="w-3 h-3" /> โซนเจ้าสัว • ห้ามขัด!
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30">
                            โซนรายย่อย • ขัดได้
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{deal.description}</p>
                    </div>
                    <span className="text-sm font-extrabold text-amber-300 bg-amber-500/15 border border-amber-400/30 px-3 py-1 rounded-xl shrink-0">
                      {deal.cost} ฿
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'RULES' && (
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                <h4 className="font-bold text-amber-300 text-sm">1. โครงสร้างเทิร์น</h4>
                <p>
                  • <strong>Phase 1 (Action):</strong> ลงการ์ดสกิลหรือซื้อดีลตลาดมืดกี่ใบก็ได้ (หรือไม่ลงเลยก็ได้)
                  <br />• <strong>Phase 2 (Draw):</strong> จั่วการ์ด 1 ใบจากใบบนสุดของกองเพื่อจบเทิร์น (เว้นแต่ใช้การ์ดข้าม/ย้อน/+2/จั่วใต้กอง)
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                <h4 className="font-bold text-amber-300 text-sm">2. Action Window 5 วินาที & การซ้อนสแต็ก</h4>
                <p>
                  • ทุกครั้งที่ลงสกิลหรือดีลรายย่อย (≤5 เหรียญ) จะเปิดหน้าต่างขัดขวาง 5 วินาที
                  <br />• กด <strong>กูว่าไม่เวิร์คว่ะ</strong> หรือ <strong>ยัดซอง 5 เหรียญ</strong> เพื่อยกเลิกการ์ดบนสุด (ขัดซ้อนกันเป็นเลขคี่ = ยกเลิก, เลขคู่ = ออกผล!)
                  <br />• กด <strong>กูไม่รับ</strong> เมื่อเป็นเป้าหมายโจมตี เพื่อโยนผลใส่ใครก็ได้ (โยนต่อเป็นทอดๆ ได้ ถ้า <em>กูไม่รับ</em> ถูกขัดขวาง ผลจะเด้งกลับมาโดนคนกดกูไม่รับเอง!)
                  <br />• <strong>กูว่าแผนนี้ไม่เวิร์คหรอกเพื่อน</strong> เป็นสกิลหมู่ (AoE) ห้ามใช้กูไม่รับ (ขัดได้อย่างเดียว)
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                <h4 className="font-bold text-rose-300 text-sm">3. กฎโทษจั่วสะสม (+2 Debt)</h4>
                <p>
                  • เมื่อโดน <strong>โดน +2 กูไปดิ</strong> จะห้ามใช้ <em>ใครจะอยู่ก็อยู่ กูไม่อยู่</em>, <em>กูให้อีกรอบ</em> หรือ <em>แอบดีลใต้โต๊ะ</em> หนีโทษ!
                  <br />• ทางรอด: ลง <strong>กูว่าไม่เวิร์คว่ะ</strong> / <strong>กูไม่รับ</strong> ในช่วง 5 วิ หรือทบด้วย <strong>โดน +2 กูไปดิ</strong> เพิ่มในเทิร์นตัวเอง (2 → 4 → 6...)
                  <br />• หากจั่วโดน <em>ล้มละลาย</em> กลางโทษและใช้กองทุนรอดมาได้ ยังต้องจั่วส่วนที่เหลือให้ครบ!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
