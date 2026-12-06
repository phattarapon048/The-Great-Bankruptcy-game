import React, { useEffect, useState } from 'react';
import { Check, Clock, Sparkles, Users } from 'lucide-react';
import { CeoDraftPublicState } from '../../../../shared/types';
import { getAvatarById } from '../../../../shared/avatars';
import { sound } from '../../sound';

interface CeoDraftModalProps {
  draft: CeoDraftPublicState;
  serverTimeOffset: number;
  onPickAvatar: (avatarId: string) => Promise<void>;
}

/**
 * 15-Second 2-Choose-1 Unique CEO Draft Screen (for RANDOM mode with 2-5 players):
 * Every player receives 2 unique CEOs from the 10-character pool with zero overlap!
 */
export const CeoDraftModal: React.FC<CeoDraftModalProps> = ({
  draft,
  serverTimeOffset,
  onPickAvatar,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(15);
  const [pickingId, setPickingId] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => {
      const approxNow = Date.now() + serverTimeOffset;
      const rem = Math.max(0, Math.ceil((draft.expiresAt - approxNow) / 1000));
      setSecondsLeft(rem);
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [draft.expiresAt, serverTimeOffset]);

  const choices = draft.myChoices.map((id) => getAvatarById(id));
  const pickedId = draft.myPickedAvatarId;

  return (
    <div className="min-h-[100dvh] bg-poker-felt relative overflow-hidden flex items-center justify-center p-4">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_0%,rgba(245,215,110,0.18),transparent_65%),radial-gradient(circle_at_50%_50%,rgba(6,8,15,0.45),rgba(4,6,12,0.92))]" />

      <div className="relative z-10 w-full max-w-3xl bg-[#0B0F1A]/92 backdrop-blur-xl border-2 border-amber-400/70 rounded-3xl p-5 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.85)] space-y-5 animate-slide-up">
        {/* Top Draft Header + Countdown */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              CEO RANDOM DRAFT • สุ่ม 2 ตัว เลือก 1 ตัว (ไม่ซ้ำกันทั้งโต๊ะ!)
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
              {pickedId
                ? 'เลือก CEO เรียบร้อย! รอเพื่อนคนอื่นสักครู่...'
                : 'เลือก CEO ที่คุณจะใช้ลงศึกครั้งนี้!'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-2xl bg-slate-900/90 border border-white/15 text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-300" />
              เลือกแล้ว {draft.readyCount}/{draft.totalCount}
            </div>
            <div
              className={[
                'px-3.5 py-1.5 rounded-2xl border-2 font-mono font-black text-sm flex items-center gap-1.5 shadow-lg',
                secondsLeft <= 5
                  ? 'bg-red-950/90 border-red-400 text-red-200 animate-pulse'
                  : 'bg-amber-500/20 border-amber-300 text-amber-200',
              ].join(' ')}
            >
              <Clock className="w-4 h-4" />
              {secondsLeft}s
            </div>
          </div>
        </div>

        {/* 2 Large Character Choice Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {choices.map((av) => {
            const isPicked = pickedId === av.id;
            const isOtherPicked = Boolean(pickedId && !isPicked);
            const typeLabel =
              av.skillType === 'PASSIVE'
                ? 'สกิลติดตัว (Passive)'
                : av.skillType === 'ACTIVE'
                  ? `กดใช้ได้ ${av.skillMaxUses} ครั้ง (Active)`
                  : `ติดตัว + กดใช้ ${av.skillMaxUses} ครั้ง (Hybrid)`;

            return (
              <button
                key={av.id}
                type="button"
                disabled={Boolean(pickedId) || pickingId !== null}
                onClick={async () => {
                  setPickingId(av.id);
                  sound.playCardPlay();
                  try {
                    await onPickAvatar(av.id);
                  } finally {
                    setPickingId(null);
                  }
                }}
                className={[
                  'group relative rounded-3xl border-2 p-5 text-left transition-all duration-200 flex flex-col justify-between gap-4 overflow-hidden',
                  isPicked
                    ? 'bg-gradient-to-br from-amber-500/25 via-slate-900/95 to-emerald-950/70 border-amber-300 ring-4 ring-amber-400/40 scale-[1.02] shadow-[0_0_40px_rgba(251,191,36,0.4)]'
                    : isOtherPicked
                      ? 'bg-slate-950/60 border-white/10 opacity-40 grayscale cursor-default'
                      : 'bg-gradient-to-br from-slate-900/95 via-[#11182A] to-slate-950 border-white/20 hover:border-amber-300 hover:-translate-y-1.5 hover:shadow-[0_18px_45px_rgba(251,191,36,0.28)] cursor-pointer active:scale-[0.99]',
                ].join(' ')}
              >
                {/* Top Hero Row */}
                <div className="flex items-center gap-4">
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${av.gradient} flex items-center justify-center text-4xl sm:text-5xl shadow-xl border-2 border-white/75 shrink-0 transition-transform group-hover:scale-105`}
                  >
                    {av.emoji}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] font-black px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-amber-200">
                      {av.roleTag}
                    </span>
                    <div className="text-lg sm:text-xl font-black text-white mt-1 leading-tight">
                      {av.title}
                    </div>
                    <div className="text-[11px] font-bold text-slate-400 mt-0.5">
                      {typeLabel}
                    </div>
                  </div>
                </div>

                {/* Skill Description Box */}
                <div className="p-3.5 rounded-2xl bg-black/45 border border-amber-400/30 space-y-1">
                  <div className="text-xs sm:text-sm font-extrabold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    สกิลประจำตัว: {av.skillName}
                  </div>
                  <p className="text-xs text-slate-200/95 leading-relaxed">
                    {av.skillSummary}
                  </p>
                </div>

                {/* CTA Footer */}
                <div
                  className={[
                    'w-full py-2.5 rounded-2xl text-center font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all',
                    isPicked
                      ? 'bg-emerald-500 text-slate-950 shadow-lg'
                      : isOtherPicked
                        ? 'bg-slate-800 text-slate-500'
                        : 'bg-gradient-to-r from-[#D4AF37] via-[#FFF0B3] to-[#D4AF37] text-[#1A110B] group-hover:brightness-110 shadow-md',
                  ].join(' ')}
                >
                  {isPicked ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      เลือก CEO ตัวนี้แล้ว!
                    </>
                  ) : pickingId === av.id ? (
                    'กำลังยืนยัน...'
                  ) : (
                    `เลือกเล่น ${av.title}`
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-center text-[11px] text-slate-400">
          หากหมดเวลา 15 วินาที ระบบจะเลือก CEO ใบแรกให้โดยอัตโนมัติและแจกไพ่เริ่มเกมทันที
        </p>
      </div>
    </div>
  );
};
