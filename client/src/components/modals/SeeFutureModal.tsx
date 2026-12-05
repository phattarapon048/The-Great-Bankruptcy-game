import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye } from 'lucide-react';
import { Card, PendingSeeFutureState } from '../../../../shared/types';
import { CardView } from '../CardView';

interface SeeFutureModalProps {
  seeFuture: PendingSeeFutureState;
  onConfirm: (orderedCardIds?: string[]) => Promise<void>;
}

export const SeeFutureModal: React.FC<SeeFutureModalProps> = ({
  seeFuture,
  onConfirm,
}) => {
  const [cards, setCards] = useState<Card[]>(seeFuture.cards);
  const [submitting, setSubmitting] = useState(false);

  const swap = (idxA: number, idxB: number) => {
    if (idxB < 0 || idxB >= cards.length) return;
    setCards((prev) => {
      const next = [...prev];
      const tmp = next[idxA];
      next[idxA] = next[idxB];
      next[idxB] = tmp;
      return next;
    });
  };

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm(seeFuture.canReorder ? cards.map((c) => c.id) : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  const labels = ['ใบบนสุด (จั่วก่อน!)', 'ใบที่ 2', 'ใบที่ 3'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl bg-[#101726] border border-fuchsia-500/40 rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-fuchsia-500/15 via-amber-500/10 to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 flex items-center justify-center text-amber-300">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-amber-200">
                {seeFuture.sourceLabel}
              </h3>
              <p className="text-xs text-slate-300">
                {seeFuture.canReorder
                  ? 'แอบดูการ์ดใบบนสุดของกองจั่ว และกดลูกศรสลับลำดับใหม่ได้ตามใจชอบ!'
                  : 'แอบดูการ์ดใบบนสุดของกองจั่ว (ดีล 7 เหรียญ — ดูอย่างเดียว ห้ามเรียงใหม่)'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 overflow-x-auto custom-scroll">
          <div className="flex items-start justify-center gap-3 sm:gap-5 min-w-max mx-auto">
            {cards.map((card, idx) => (
              <div key={card.id} className="flex flex-col items-center gap-2">
                <span
                  className={[
                    'text-[11px] font-bold px-2.5 py-0.5 rounded-full border',
                    idx === 0
                      ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                      : 'bg-slate-800 text-slate-300 border-slate-700',
                  ].join(' ')}
                >
                  {labels[idx] ?? `ใบที่ ${idx + 1}`}
                </span>

                <CardView card={card} size="md" />

                {seeFuture.canReorder && cards.length > 1 && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => swap(idx, idx - 1)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-400/50 text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="เลื่อนขึ้นด้านบน"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === cards.length - 1}
                      onClick={() => swap(idx, idx + 1)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-400/50 text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed"
                      title="เลื่อนลงด้านล่าง"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="px-5 py-4 border-t border-slate-800 bg-slate-950/70 flex justify-end">
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirm}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-500 hover:from-amber-400 hover:to-fuchsia-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg"
          >
            <Check className="w-4 h-4" />
            {submitting
              ? 'กำลังบันทึก...'
              : seeFuture.canReorder
                ? 'ยืนยันลำดับและวางกลับกอง'
                : 'รับทราบ & ปิด'}
          </button>
        </div>
      </div>
    </div>
  );
};
