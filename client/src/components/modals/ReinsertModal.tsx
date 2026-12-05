import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Dices,
  Layers,
  ShieldAlert,
  Skull,
} from 'lucide-react';
import { PendingReinsertState } from '../../../../shared/types';
import { useTheme } from '../../theme';
import { sound } from '../../sound';

interface ReinsertModalProps {
  reinsert: PendingReinsertState;
  onReinsert: (position: number | 'RANDOM') => Promise<void>;
}

/**
 * Interactive 3D Vertical Deck-Stack Insertion Modal:
 * Drag or slide vertically from Bottom -> Top to physically slip the Bankruptcy card
 * into the deck as the card stack splits open in real time, with exact slot numbers
 * and all classic quick-preset / random options preserved.
 */
export const ReinsertModal: React.FC<ReinsertModalProps> = ({
  reinsert,
  onReinsert,
}) => {
  const { theme } = useTheme();
  const maxIdx = Math.max(0, reinsert.deckSize); // 0 = Top, maxIdx = Bottom
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [inputText, setInputText] = useState<string>('1');
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState<'stack' | 'gauge' | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const gaugeRef = useRef<HTMLDivElement | null>(null);
  const lastIdxRef = useRef<number>(0);

  const updateIndex = (nextRaw: number) => {
    const clamped = Math.max(0, Math.min(maxIdx, Math.round(nextRaw)));
    if (clamped !== lastIdxRef.current) {
      lastIdxRef.current = clamped;
      sound.playTick(false);
    }
    setSelectedIndex(clamped);
    setInputText(String(clamped + 1));
  };

  const indexFromRect = (
    el: HTMLDivElement | null,
    clientY: number,
    pad: number
  ) => {
    if (!el || maxIdx === 0) {
      updateIndex(0);
      return;
    }
    const rect = el.getBoundingClientRect();
    const usableH = Math.max(1, rect.height - pad * 2);
    const ratio = Math.max(
      0,
      Math.min(1, (clientY - (rect.top + pad)) / usableH)
    );
    updateIndex(ratio * maxIdx);
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    source: 'stack' | 'gauge'
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(source);
    indexFromRect(
      source === 'gauge' ? gaugeRef.current : trackRef.current,
      e.clientY,
      source === 'gauge' ? 8 : 16
    );
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    indexFromRect(
      dragging === 'gauge' ? gaugeRef.current : trackRef.current,
      e.clientY,
      dragging === 'gauge' ? 8 : 16
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(null);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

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
    { label: 'ใบบนสุด (#1)', idx: 0 },
    { label: 'ใบที่ 2', idx: Math.min(1, maxIdx) },
    { label: 'ใบที่ 3', idx: Math.min(2, maxIdx) },
    { label: `ใต้สุด (#${maxIdx + 1})`, idx: maxIdx },
  ];

  // Visual 3D stack representation (up to 16 crisp card layers that physically split!)
  const visualCardCount = Math.min(16, Math.max(4, reinsert.deckSize));
  const ratio = maxIdx === 0 ? 0 : selectedIndex / maxIdx; // 0 = Top, 1 = Bottom
  const cardsAbove = Math.round(ratio * visualCardCount);
  const cardsBelow = visualCardCount - cardsAbove;

  const positionHint =
    selectedIndex === 0
      ? '🔥 บนสุด! คนถัดไปจั่วโดนเต็มๆ'
      : selectedIndex === maxIdx
        ? '🛡️ ใต้สุดของกองจั่ว'
        : selectedIndex <= 2
          ? `⚠️ ใกล้บนสุด (อีก ${selectedIndex} ใบถึงจะโดน)`
          : '🤫 ซ่อนเนียนๆ กลางกองจั่ว';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4">
      <div className="w-full max-w-lg bg-[#0D1322] border-2 border-amber-400/55 rounded-3xl shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 bg-gradient-to-r from-red-600/20 via-amber-500/10 to-slate-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-400/50 flex items-center justify-center text-red-300 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-extrabold text-sm sm:text-base text-amber-200 leading-tight truncate">
                แอบเสียบ "ล้มละลาย" กลับกองจั่ว
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                ลากขึ้น-ลงเพื่อยัดเข้ากองไพ่ (กองตอนนี้มี {reinsert.deckSize} ใบ)
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-1.5">
            <label className="text-[10.5px] font-bold text-slate-400">
              ใบที่:
            </label>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={maxIdx + 1}
              value={inputText}
              onChange={(e) => {
                const raw = e.target.value;
                setInputText(raw);
                const parsed = parseInt(raw, 10);
                if (!Number.isNaN(parsed)) {
                  const clamped = Math.max(0, Math.min(maxIdx, parsed - 1));
                  lastIdxRef.current = clamped;
                  setSelectedIndex(clamped);
                }
              }}
              onBlur={() => setInputText(String(selectedIndex + 1))}
              className="w-14 px-2 py-1 rounded-xl bg-slate-950 border border-amber-400/60 focus:border-amber-300 outline-none text-center font-mono font-black text-base text-amber-300"
              title={`พิมพ์เลข 1 ถึง ${maxIdx + 1}`}
            />
            <span className="text-xs text-slate-400 font-bold font-mono">
              /{maxIdx + 1}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto custom-scroll">
          {/* Interactive Vertical 3D Deck Stack + Vertical Slider */}
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
              <span className="text-[11px] font-bold text-amber-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                ลากขึ้น-ลงบนกองไพ่เพื่อยัดการ์ด
              </span>
              <span className="text-[11px] font-bold text-rose-300">
                {positionHint}
              </span>
            </div>

            <div className="flex items-stretch gap-3 sm:gap-4">
              {/* Interactive Vertical Card-Stack Surface (Drag Anywhere Up/Down!) */}
              <div
                ref={trackRef}
                onPointerDown={(e) => handlePointerDown(e, 'stack')}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ touchAction: 'none' }}
                className={[
                  'relative flex-1 min-h-[215px] rounded-2xl bg-gradient-to-b from-slate-900/90 via-[#0C1524] to-slate-950/95 border px-3 py-4 flex flex-col items-center justify-between select-none transition-colors',
                  dragging === 'stack'
                    ? 'border-amber-400 cursor-grabbing shadow-[inset_0_0_28px_rgba(251,191,36,0.14)]'
                    : 'border-slate-700/80 cursor-grab hover:border-amber-400/60',
                ].join(' ')}
              >
                {/* Top Label */}
                <div className="w-full flex items-center justify-between text-[10px] font-bold text-rose-300/90 px-1">
                  <span>▲ บนสุด (ใบที่ #1)</span>
                  <span className="text-slate-500">จั่วก่อน</span>
                </div>

                {/* 3D Splitting Deck Stack */}
                <div className="relative w-full max-w-[235px] flex flex-col items-center justify-center my-2">
                  {/* Cards ABOVE Insertion Point */}
                  <div className="w-[150px] sm:w-[168px] flex flex-col items-center transition-all duration-150">
                    {Array.from({ length: cardsAbove }).map((_, i) => (
                      <div
                        key={`top_${i}`}
                        style={{
                          background: theme.feltSwatch,
                          borderColor: `${theme.borderAccent}95`,
                          marginTop: i === 0 ? 0 : -5,
                        }}
                        className="w-full h-[11px] rounded-md border shadow-[0_2px_4px_rgba(0,0,0,0.65)] transition-all duration-150"
                      />
                    ))}
                  </div>

                  {/* Glowing Bankruptcy Card Slipping Into the Split Gap! */}
                  <div className="relative z-20 my-2.5 w-full flex items-center justify-center">
                    <div
                      className={[
                        'w-[166px] sm:w-[186px] py-2 px-3 rounded-xl bg-gradient-to-r from-red-700 via-rose-600 to-red-700 border-2 border-amber-200 shadow-[0_0_24px_rgba(239,68,68,0.85)] flex items-center justify-between gap-2 translate-x-3 transition-transform duration-150',
                        dragging ? 'scale-105' : '',
                      ].join(' ')}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Skull className="w-4 h-4 text-amber-200 shrink-0" />
                        <span className="text-xs font-black text-white truncate">
                          ล้มละลาย
                        </span>
                      </div>
                      <span className="text-[11px] font-black font-mono px-1.5 py-0.5 rounded-md bg-black/45 text-amber-200 border border-amber-300/60 shrink-0">
                        #{selectedIndex + 1}
                      </span>
                    </div>
                  </div>

                  {/* Cards BELOW Insertion Point */}
                  <div className="w-[150px] sm:w-[168px] flex flex-col items-center transition-all duration-150">
                    {Array.from({ length: cardsBelow }).map((_, i) => (
                      <div
                        key={`bot_${i}`}
                        style={{
                          background: theme.feltSwatch,
                          borderColor: `${theme.borderAccent}80`,
                          marginTop: i === 0 ? 0 : -5,
                        }}
                        className="w-full h-[11px] rounded-md border shadow-[0_2px_4px_rgba(0,0,0,0.65)] opacity-90 transition-all duration-150"
                      />
                    ))}
                  </div>
                </div>

                {/* Bottom Label */}
                <div className="w-full flex items-center justify-between text-[10px] font-bold text-emerald-300/90 px-1">
                  <span>▼ ใต้สุด (ใบที่ #{maxIdx + 1})</span>
                  <span className="text-slate-500">จั่วทีหลัง</span>
                </div>
              </div>

              {/* Right Side: Vertical Rail Indicator + Fine +/- 1 Stepper */}
              <div className="w-12 sm:w-14 flex flex-col items-center justify-between gap-2 py-1">
                <button
                  type="button"
                  disabled={selectedIndex <= 0}
                  onClick={() => updateIndex(selectedIndex - 1)}
                  className="w-10 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-35 border border-slate-700 text-amber-300 flex items-center justify-center active:scale-95"
                  title="เลื่อนขึ้น 1 ใบ (ใกล้บนสุด)"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>

                {/* Interactive Vertical Position Gauge Track (Tap or Drag Directly on Bar!) */}
                <div
                  ref={gaugeRef}
                  onPointerDown={(e) => handlePointerDown(e, 'gauge')}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ touchAction: 'none' }}
                  title="แตะหรือลากขึ้น-ลงบนหลอดเพื่อเลือกตำแหน่ง"
                  className="relative flex-1 w-11 flex items-center justify-center cursor-pointer select-none my-1"
                >
                  <div className="relative h-full w-3.5 rounded-full bg-slate-900 border border-slate-600 overflow-hidden shadow-inner">
                    <div
                      style={{ height: `${Math.max(6, ratio * 100)}%` }}
                      className="w-full bg-gradient-to-b from-rose-500 via-amber-400 to-emerald-400 transition-all duration-75"
                    />
                  </div>
                  <div
                    style={{ top: `calc(${ratio * 100}% - 10px)` }}
                    className={[
                      'pointer-events-none absolute left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-2 border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.85)] transition-transform',
                      dragging === 'gauge' ? 'scale-125' : '',
                    ].join(' ')}
                  />
                </div>

                <button
                  type="button"
                  disabled={selectedIndex >= maxIdx}
                  onClick={() => updateIndex(selectedIndex + 1)}
                  className="w-10 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-35 border border-slate-700 text-emerald-300 flex items-center justify-center active:scale-95"
                  title="เลื่อนลง 1 ใบ (ใกล้ใต้สุด)"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Presets (Preserved!) */}
          <div>
            <div className="text-[11px] font-bold text-slate-400 mb-1.5">
              เลือกตำแหน่งด่วน:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {quickPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => updateIndex(preset.idx)}
                  className={[
                    'px-2.5 py-2 rounded-xl border text-[11px] font-bold transition-all',
                    selectedIndex === preset.idx
                      ? 'bg-red-500/20 border-red-400 text-red-200 ring-1 ring-red-400/40'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600',
                  ].join(' ')}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons (Preserved!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void submitPosition('RANDOM')}
              className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Dices className="w-4 h-4 text-fuchsia-400" />
              สุ่มตำแหน่ง (Random)
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void submitPosition(selectedIndex)}
              className="py-3 px-4 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-red-500/25 transition-all active:scale-95"
            >
              {submitting
                ? 'กำลังเสียบกลับกอง...'
                : `💣 ยืนยันเสียบใบที่ #${selectedIndex + 1}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
