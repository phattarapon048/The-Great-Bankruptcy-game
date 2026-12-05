import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Crown,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { Card, PendingDefuseState } from '../../../../shared/types';
import { CARD_DEFINITIONS } from '../../../../shared/cards';
import { CardView } from '../CardView';

interface DefuseModalProps {
  defuse: PendingDefuseState;
  onDefuse: (shield: 'BAILOUT' | 'TYCOON_SHIELD') => Promise<void>;
}

const BANKRUPTCY_SHOWCASE_CARD: Card = {
  id: 'defuse_crisis_card',
  ...CARD_DEFINITIONS.BANKRUPTCY,
};

/**
 * Dramatic VIP Crisis Rescue Modal when a player draws a Bankruptcy Bomb!
 */
export const DefuseModal: React.FC<DefuseModalProps> = ({
  defuse,
  onDefuse,
}) => {
  const [submitting, setSubmitting] = useState<'BAILOUT' | 'TYCOON_SHIELD' | null>(
    null
  );

  const handleChoice = async (shield: 'BAILOUT' | 'TYCOON_SHIELD') => {
    if (submitting) return;
    setSubmitting(shield);
    try {
      await onDefuse(shield);
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[radial-gradient(circle_at_50%_40%,rgba(185,28,28,0.68),rgba(10,4,6,0.94))] backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#12070A]/96 border-2 border-red-400/80 rounded-3xl shadow-[0_0_70px_rgba(239,68,68,0.55)] overflow-hidden animate-slide-up">
        {/* Top Emergency Hazard Strip */}
        <div
          className="h-2 w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, #EF4444 0px, #EF4444 12px, #FDE047 12px, #FDE047 24px)',
          }}
        />

        {/* Hero Crisis Stage with Actual Animated Bankruptcy Card */}
        <div className="relative px-5 pt-5 pb-5 text-center bg-[radial-gradient(ellipse_80%_75%_at_50%_15%,rgba(239,68,68,0.28),transparent_72%)] border-b border-red-500/25">
          {/* Alert Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/30 border border-red-400/70 text-red-200 text-[11px] font-black tracking-wider uppercase mb-3 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            EMERGENCY • จั่วโดนล้มละลาย!
          </div>

          {/* Live Bankruptcy Card Showcase */}
          <div className="relative flex items-center justify-center my-1.5 pointer-events-none select-none">
            <div className="absolute w-32 h-32 rounded-full bg-red-500/35 blur-2xl animate-pulse" />
            <div className="relative rotate-[-2deg] scale-95 sm:scale-100 drop-shadow-[0_14px_28px_rgba(239,68,68,0.6)]">
              <CardView card={BANKRUPTCY_SHOWCASE_CARD} size="sm" selected />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-200 via-amber-200 to-rose-300 mt-2">
            วิกฤตล้มละลาย!
          </h2>
          <p className="text-xs sm:text-sm text-rose-100/85 mt-1 max-w-xs mx-auto leading-snug">
            รีบเลือกแหล่งทุนฉุกเฉินเพื่อ <strong className="text-amber-300">กู้ชีพบริษัท</strong> แล้วแอบเสียบการ์ดนี้กลับเข้ากองจั่ว!
          </p>
        </div>

        {/* Rescue Options */}
        <div className="p-4 sm:p-5 space-y-3 bg-gradient-to-b from-[#14080C] to-[#0B0507]">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300/80 flex items-center gap-1.5 px-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            เลือกวิธีเอาตัวรอด
          </div>

          {defuse.hasBailoutCard && (
            <button
              type="button"
              disabled={submitting !== null}
              onClick={() => void handleChoice('BAILOUT')}
              className="group w-full p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-950/90 via-emerald-900/55 to-emerald-950/90 hover:brightness-115 active:scale-[0.99] disabled:opacity-50 border-2 border-emerald-400/70 shadow-[0_8px_24px_rgba(16,185,129,0.28)] flex items-center gap-3.5 text-left transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-700 border border-emerald-200 flex items-center justify-center text-slate-950 shrink-0 shadow-lg group-hover:scale-105 transition-transform">
                <Landmark className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-black text-emerald-100 text-sm sm:text-base flex items-center gap-1.5">
                  <span>ใช้การ์ด "กองทุน"</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/50 text-emerald-200">
                    ห้ามขัดขวาง
                  </span>
                </div>
                <div className="text-[11px] text-emerald-100/75 mt-0.5 leading-snug">
                  {submitting === 'BAILOUT'
                    ? 'กำลังอนุมัติกองทุนฉุกเฉิน...'
                    : 'ใช้การ์ดกองทุนในมือ 1 ใบ แล้วเลือกตำแหน่งแอบเสียบกลับกอง'}
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-emerald-300 shrink-0 group-hover:translate-x-1 transition-transform" />
            </button>
          )}

          {defuse.hasTycoonShield && (
            <button
              type="button"
              disabled={submitting !== null}
              onClick={() => void handleChoice('TYCOON_SHIELD')}
              className="group w-full p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-950/90 via-amber-800/45 to-amber-950/90 hover:brightness-115 active:scale-[0.99] disabled:opacity-50 border-2 border-amber-300/80 shadow-[0_8px_24px_rgba(245,158,11,0.3)] flex items-center gap-3.5 text-left transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E] border border-[#FFF7D6] flex items-center justify-center text-[#1A110B] shrink-0 shadow-lg group-hover:scale-105 transition-transform">
                <Crown className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-black text-[#FFF0B3] text-sm sm:text-base flex items-center gap-1.5">
                  <span>ทุบ "กองทุนเจ้าสัว 10฿"</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/50 text-amber-200">
                    VIP โล่ทอง
                  </span>
                </div>
                <div className="text-[11px] text-amber-100/75 mt-0.5 leading-snug">
                  {submitting === 'TYCOON_SHIELD'
                    ? 'กำลังทุบกองทุนเจ้าสัว...'
                    : 'ใช้โล่ 10 เหรียญกู้วิกฤต เก็บการ์ด "กองทุน" ในมือไว้ใช้รอบหน้าได้!'}
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-amber-300 shrink-0 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
