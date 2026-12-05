import React, { useState } from 'react';
import { Crown, Landmark, Skull } from 'lucide-react';
import { PendingDefuseState } from '../../../../shared/types';

interface DefuseModalProps {
  defuse: PendingDefuseState;
  onDefuse: (shield: 'BAILOUT' | 'TYCOON_SHIELD') => Promise<void>;
}

export const DefuseModal: React.FC<DefuseModalProps> = ({ defuse, onDefuse }) => {
  const [submitting, setSubmitting] = useState(false);

  const handleChoice = async (shield: 'BAILOUT' | 'TYCOON_SHIELD') => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onDefuse(shield);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-950/85 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-[#111827] border-2 border-red-500/70 rounded-3xl shadow-2xl shadow-red-600/30 overflow-hidden animate-slide-up">
        <div className="px-6 py-6 text-center bg-gradient-to-b from-red-500/20 to-transparent border-b border-red-500/20">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-red-500/20 border border-red-400/50 flex items-center justify-center text-red-400 animate-pulse-urgent">
            <Skull className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-red-300">
            วิกฤตล้มละลาย!
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            คุณจั่วโดนการ์ด <span className="font-bold text-red-300">"ล้มละลาย"</span>!
            เลือกแหล่งทุนฉุกเฉินเพื่อกู้บริษัทของคุณทันที
          </p>
        </div>

        <div className="p-5 space-y-3">
          {defuse.hasBailoutCard && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleChoice('BAILOUT')}
              className="w-full p-4 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 flex items-center gap-4 text-left transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-emerald-200 text-base">
                  ใช้การ์ด "กองทุน" จากในมือ
                </div>
                <div className="text-xs text-slate-400">
                  ทิ้งการ์ดกองทุน 1 ใบ (ไม่สามารถถูกขัดขวางได้) แล้วแอบเสียบการ์ดล้มละลายกลับเข้ากอง
                </div>
              </div>
            </button>
          )}

          {defuse.hasTycoonShield && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleChoice('TYCOON_SHIELD')}
              className="w-full p-4 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 flex items-center gap-4 text-left transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-amber-200 text-base">
                  ทุบ "กองทุนเจ้าสัว 10 เหรียญ"
                </div>
                <div className="text-xs text-slate-400">
                  ใช้โล่ 10 เหรียญบนโปรไฟล์เพื่อกันล้มละลาย เก็บการ์ด "กองทุน" ในมือไว้ใช้รอบหน้าได้!
                </div>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
