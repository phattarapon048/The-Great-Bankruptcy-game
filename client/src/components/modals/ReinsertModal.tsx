import React, { useState } from 'react';
import { Dices, Layers, ShieldAlert } from 'lucide-react';
import { PendingReinsertState } from '../../../../shared/types';

interface ReinsertModalProps {
  reinsert: PendingReinsertState;
  onReinsert: (position: number | 'RANDOM') => Promise<void>;
}

export const ReinsertModal: React.FC<ReinsertModalProps> = ({
  reinsert,
  onReinsert,
}) => {
  const maxIdx = reinsert.deckSize; // 0 = Top, maxIdx = Bottom
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  const submitPosition = async (pos: number | 'RANDOM') => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onReinsert(pos);
    } finally {
      setSubmitting(false);
    }
  };

  const quickPresets = [
    { label: 'ใบบนสุด (ใบที่ 1)', idx: 0 },
    { label: 'ใบที่ 2', idx: Math.min(1, maxIdx) },
    { label: 'ใบที่ 3', idx: Math.min(2, maxIdx) },
    { label: `ใต้สุด (ใบที่ ${maxIdx + 1})`, idx: maxIdx },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-[#111827] border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-red-500/15 via-amber-500/10 to-slate-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-400/40 flex items-center justify-center text-red-300">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-amber-200">
              แอบเสียบ "ล้มละลาย" กลับกองจั่ว
            </h3>
            <p className="text-xs text-slate-400">
              ไม่มีใครรู้ตำแหน่งที่คุณเลือก! (กองจั่วตอนนี้มี {reinsert.deckSize} ใบ)
            </p>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Quick Presets */}
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-2">
              เลือกตำแหน่งด่วน:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quickPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSelectedIndex(preset.idx)}
                  className={[
                    'px-3 py-2.5 rounded-xl border text-xs font-bold transition-all',
                    selectedIndex === preset.idx
                      ? 'bg-red-500/20 border-red-400 text-red-200'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600',
                  ].join(' ')}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Exact Slider & Number Picker */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-400" />
                วางไว้เป็นใบที่ (นับจากด้านบน):
              </span>
              <span className="text-base font-extrabold text-amber-300 bg-amber-500/15 border border-amber-400/30 px-3 py-0.5 rounded-lg">
                #{selectedIndex + 1} / {maxIdx + 1}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={maxIdx}
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>บนสุด (#1)</span>
              <span>กลางกอง</span>
              <span>ใต้สุด (#{maxIdx + 1})</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitPosition('RANDOM')}
              className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2"
            >
              <Dices className="w-4 h-4 text-fuchsia-400" />
              สุ่มตำแหน่ง (Random)
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitPosition(selectedIndex)}
              className="py-3 px-4 rounded-xl bg-gradient-to-r from-red-500 to-amber-500 hover:from-red-400 hover:to-amber-400 text-slate-950 font-extrabold text-sm shadow-lg"
            >
              {submitting ? 'กำลังเสียบ...' : `ยืนยันตำแหน่ง #${selectedIndex + 1}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
