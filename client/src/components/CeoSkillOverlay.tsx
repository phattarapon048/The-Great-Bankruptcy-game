import React, { useEffect, useState } from 'react';
import { Eye, Sparkles, X } from 'lucide-react';
import { CeoSkillBanner, PrivateCeoPeek } from '../../../shared/types';
import { getAvatarById } from '../../../shared/avatars';
import { CardView } from './CardView';

interface CeoSkillOverlayProps {
  banner: CeoSkillBanner | null;
  privatePeek: PrivateCeoPeek | null;
  serverTimeOffset: number;
  onDismissPeek: () => void;
}

/**
 * 1. Signature Esports/Anime Cut-In Banner whenever ANY CEO unleashes a skill.
 * 2. Private Secret Peek Panel for Eagle (Top 1 Card) & Alien (Opponent's Entire Hand).
 */
export const CeoSkillOverlay: React.FC<CeoSkillOverlayProps> = ({
  banner,
  privatePeek,
  serverTimeOffset,
  onDismissPeek,
}) => {
  const [peekRemainingMs, setPeekRemainingMs] = useState<number>(0);

  useEffect(() => {
    if (!privatePeek) {
      setPeekRemainingMs(0);
      return;
    }
    const update = () => {
      const approxNow = Date.now() + serverTimeOffset;
      const rem = Math.max(0, privatePeek.expiresAt - approxNow);
      setPeekRemainingMs(rem);
      if (rem <= 0) {
        onDismissPeek();
      }
    };
    update();
    const id = setInterval(update, 100);
    return () => clearInterval(id);
  }, [privatePeek, serverTimeOffset, onDismissPeek]);

  const bannerAvatar = banner ? getAvatarById(banner.avatarId) : null;
  const peekSec = (peekRemainingMs / 1000).toFixed(1);
  const peekPct = Math.min(100, Math.max(0, (peekRemainingMs / 6500) * 100));

  return (
    <>
      {/* 1. Signature Diagonal Cut-In Ultimate Banner (Non-blocking!) */}
      {banner && bannerAvatar && (
        <div
          key={banner.id}
          className="pointer-events-none fixed inset-x-0 top-[30%] sm:top-[28%] z-[48] flex justify-center px-3 overflow-hidden"
        >
          <div className="animate-ceo-cutin relative w-full max-w-xl">
            <div
              className={`relative rounded-2xl p-[2.5px] bg-gradient-to-r ${bannerAvatar.gradient} shadow-[0_18px_60px_rgba(0,0,0,0.85)]`}
            >
              <div className="relative rounded-[14px] bg-[#090D18]/94 backdrop-blur-md px-4 sm:px-6 py-3 sm:py-3.5 flex items-center gap-3.5 sm:gap-4 overflow-hidden">
                {/* Diagonal Accent Stripe */}
                <div
                  className={`pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-gradient-to-br ${bannerAvatar.gradient} opacity-25 blur-2xl`}
                />

                {/* Giant CEO Avatar Emblem */}
                <div
                  className={`relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${bannerAvatar.gradient} flex items-center justify-center text-3xl sm:text-4xl border-2 border-white shadow-[0_0_25px_rgba(255,255,255,0.45)] shrink-0`}
                >
                  {bannerAvatar.emoji}
                </div>

                {/* Cut-In Text */}
                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    CEO SKILL ACTIVATED!
                  </div>
                  <div className="text-base sm:text-xl font-black text-white leading-tight truncate drop-shadow">
                    {banner.actorName} — {banner.skillName}
                  </div>
                  <div className="text-xs sm:text-[13px] font-semibold text-amber-100/90 leading-snug mt-0.5 line-clamp-2">
                    {banner.detail}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Private Secret Peek Panel (Eagle Top Card / Alien Opponent Hand Scan) */}
      {privatePeek && peekRemainingMs > 0 && (
        <div className="fixed inset-x-0 top-16 sm:top-20 z-[52] px-3 flex justify-center pointer-events-none">
          <div className="pointer-events-auto w-full max-w-2xl bg-[#07131D]/96 backdrop-blur-xl border-2 border-emerald-400/80 rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.9)] overflow-hidden animate-slide-up">
            {/* Live Countdown Bar */}
            <div className="h-1.5 w-full bg-slate-900">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-lime-300 to-amber-300 transition-[width] duration-100"
                style={{ width: `${peekPct}%` }}
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-emerald-500/30">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center text-emerald-300 shrink-0">
                  <Eye className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black text-emerald-200 truncate">
                    {privatePeek.title}
                  </div>
                  <div className="text-[10.5px] text-slate-300/85">
                    ข้อมูลลับเฉพาะคุณเท่านั้น! (ปิดอัตโนมัติใน {peekSec} วิ)
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissPeek}
                className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 shrink-0"
                title="ปิดหน้าต่าง"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4">
              {privatePeek.cards.length === 0 ? (
                <div className="py-6 text-center text-sm font-bold text-slate-400">
                  ไม่มีการ์ดอยู่ในมือนี้เลย!
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap max-h-[45vh] overflow-y-auto custom-scroll py-1">
                  {privatePeek.cards.map((card) => (
                    <div key={card.id} className="pointer-events-none">
                      <CardView
                        card={card}
                        size={privatePeek.kind === 'EAGLE_TOP' ? 'md' : 'sm'}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
