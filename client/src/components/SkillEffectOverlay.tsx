import React from 'react';
import { SkillCardType } from '../../../shared/types';

export type SkillEffectKind =
  | SkillCardType
  | 'BM_4_STEAL'
  | 'BM_5_STOP';

export interface ActiveSkillEffect {
  key: string;
  kind: SkillEffectKind;
  actorName: string;
  targetName?: string;
}

interface SkillEffectOverlayProps {
  effect: ActiveSkillEffect | null;
}

/**
 * Dramatic, non-blocking center-table VFX overlay with bespoke animations
 * tailored to each of the 12 skill cards (+ Black Market steal/bribe).
 */
export const SkillEffectOverlay: React.FC<SkillEffectOverlayProps> = ({
  effect,
}) => {
  if (!effect) return null;

  const { key, kind, actorName, targetName } = effect;

  return (
    <div
      key={key}
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
    >
      {/* 1. STOP / BM_5_STOP — Heavy Rubber Stamp Slam */}
      {(kind === 'STOP' || kind === 'BM_5_STOP') && (
        <div className="relative flex items-center justify-center">
          <div className="absolute w-44 h-44 rounded-full border-4 border-rose-400/80 animate-fx-shockwave" />
          <div className="animate-fx-stamp px-6 py-3 rounded-2xl border-4 border-rose-300 bg-gradient-to-br from-rose-700/95 via-red-800/95 to-rose-950/95 shadow-[0_0_50px_rgba(244,63,94,0.85)] text-center">
            <div className="text-3xl sm:text-4xl font-black tracking-widest text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.65)]">
              {kind === 'BM_5_STOP' ? '💰 ยัดซองขัด!' : '🚫 NOPE!'}
            </div>
            <div className="text-xs font-extrabold text-rose-200 mt-0.5">
              {actorName} สั่งขัดขวาง!
            </div>
          </div>
        </div>
      )}

      {/* 2. MIRROR — Crystalline Reflect Shield Flash */}
      {kind === 'MIRROR' && (
        <div className="relative flex items-center justify-center">
          <div className="absolute w-48 h-48 rounded-full border-4 border-sky-300/80 animate-fx-shockwave" />
          <div className="animate-fx-mirror relative px-7 py-4 rounded-3xl border-2 border-white bg-gradient-to-br from-sky-400/90 via-cyan-500/85 to-indigo-700/90 shadow-[0_0_55px_rgba(56,189,248,0.9)] text-center">
            <div className="text-4xl mb-1 drop-shadow">🪞</div>
            <div className="text-2xl sm:text-3xl font-black text-white tracking-wide drop-shadow">
              สะท้อนกลับ!
            </div>
            <div className="text-xs font-extrabold text-sky-100 mt-0.5">
              {actorName}
              {targetName ? ` ➔ โยนใส่ ${targetName}` : ''}
            </div>
          </div>
        </div>
      )}

      {/* 3. DRAW_TWO — Explosive +2 Strike */}
      {kind === 'DRAW_TWO' && (
        <div className="relative flex items-center justify-center">
          <div className="absolute w-52 h-52 rounded-full border-[6px] border-orange-400/85 animate-fx-shockwave" />
          <div className="animate-fx-pop flex flex-col items-center">
            <div className="relative px-7 py-3 rounded-3xl bg-gradient-to-br from-red-600/95 via-orange-600/95 to-amber-500/95 border-2 border-amber-200 shadow-[0_0_55px_rgba(239,68,68,0.9)]">
              <div className="text-5xl sm:text-6xl font-black text-white tracking-tight drop-shadow-[0_4px_0_rgba(127,29,29,0.9)] flex items-center gap-1">
                <span>⚡</span>
                <span>+2</span>
              </div>
            </div>
            <div className="mt-2 px-3 py-1 rounded-full bg-red-950/90 border border-orange-400/70 text-xs font-extrabold text-amber-200 shadow-lg">
              {actorName} โจมตีจั่ว +2!
            </div>
          </div>
        </div>
      )}

      {/* 4. SKIP — High-Speed Swoosh Pass */}
      {kind === 'SKIP' && (
        <div className="animate-fx-swoosh relative px-7 py-3.5 rounded-2xl bg-gradient-to-r from-sky-600/95 via-blue-600/95 to-indigo-600/95 border-2 border-sky-200 shadow-[0_0_45px_rgba(56,189,248,0.8)] flex items-center gap-3">
          <span className="text-3xl sm:text-4xl">⏭️</span>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white tracking-wider">
              SKIP!
            </div>
            <div className="text-xs font-bold text-sky-100">
              {actorName} ข้ามเทิร์นทันที
            </div>
          </div>
        </div>
      )}

      {/* 5. REVERSE — Spinning Dual-Arrow Vortex */}
      {kind === 'REVERSE' && (
        <div className="relative flex flex-col items-center justify-center">
          <div className="absolute w-44 h-44 rounded-full border-4 border-indigo-400/75 animate-fx-shockwave" />
          <div className="animate-fx-spin-rev w-28 h-28 rounded-full bg-gradient-to-br from-indigo-500/95 via-purple-600/95 to-cyan-500/95 border-4 border-cyan-200 shadow-[0_0_50px_rgba(99,102,241,0.9)] flex items-center justify-center text-5xl">
            🔄
          </div>
          <div className="mt-3 px-4 py-1 rounded-full bg-indigo-950/90 border border-cyan-300/70 text-xs font-extrabold text-cyan-100 shadow-lg animate-fx-pop">
            {actorName} ย้อนทิศทางการเล่น!
          </div>
        </div>
      )}

      {/* 6. SHUFFLE — Orbiting Card Cyclone */}
      {kind === 'SHUFFLE' && (
        <div className="relative flex flex-col items-center justify-center animate-fx-pop">
          <div className="relative w-36 h-36 flex items-center justify-center">
            {[0, 72, 144, 216, 288].map((deg) => (
              <div
                key={deg}
                style={{ animationDelay: `${-(deg / 360) * 1.15}s` }}
                className="animate-fx-shuffle-orbit absolute w-10 h-14 rounded-lg bg-gradient-to-br from-amber-300 via-orange-500 to-red-700 border-2 border-amber-100 shadow-lg flex items-center justify-center text-xs font-black text-white"
              >
                ✦
              </div>
            ))}
            <div className="w-14 h-14 rounded-full bg-amber-950/90 border-2 border-amber-300 flex items-center justify-center text-2xl shadow-xl">
              🔀
            </div>
          </div>
          <div className="mt-1 px-4 py-1 rounded-full bg-amber-950/90 border border-amber-300/80 text-xs font-extrabold text-amber-200 shadow-lg">
            {actorName} สับกองจั่วใหม่!
          </div>
        </div>
      )}

      {/* 7. SEE_FUTURE — Mystical Radar Eye Scan */}
      {kind === 'SEE_FUTURE' && (
        <div className="animate-fx-pop relative flex flex-col items-center">
          <div className="relative w-32 h-32 rounded-full bg-purple-950/90 border-2 border-amber-300 shadow-[0_0_55px_rgba(168,85,247,0.85)] flex items-center justify-center overflow-hidden">
            <div
              className="animate-fx-radar absolute inset-0"
              style={{
                background:
                  'conic-gradient(from 0deg, rgba(251,191,36,0.55) 0deg, rgba(168,85,247,0.2) 70deg, transparent 110deg)',
              }}
            />
            <span className="relative z-10 text-5xl drop-shadow">👁️</span>
          </div>
          <div className="mt-2 px-4 py-1 rounded-full bg-purple-950/95 border border-amber-300/80 text-xs font-extrabold text-amber-200 shadow-lg">
            {actorName} แอบดู 3 ใบบนสุด!
          </div>
        </div>
      )}

      {/* 8. STEAL / BM_4_STEAL — Stealth Snatch Swipe */}
      {(kind === 'STEAL' || kind === 'BM_4_STEAL') && (
        <div className="animate-fx-claw relative px-6 py-3.5 rounded-2xl bg-gradient-to-br from-rose-700/95 via-red-800/95 to-stone-950/95 border-2 border-amber-300 shadow-[0_0_50px_rgba(225,29,72,0.85)] flex items-center gap-3">
          <span className="text-4xl">🦊</span>
          <div>
            <div className="text-xl sm:text-2xl font-black text-amber-200">
              {kind === 'BM_4_STEAL' ? '💰 ขโมยตลาดมืด!' : 'ฉกการ์ด 1 ใบ!'}
            </div>
            <div className="text-xs font-bold text-rose-100">
              {actorName}
              {targetName ? ` ➔ สุ่มหยิบจาก ${targetName}` : ''}
            </div>
          </div>
        </div>
      )}

      {/* 9. FAVOR — Golden Deal Handshake */}
      {kind === 'FAVOR' && (
        <div className="animate-fx-pop relative px-6 py-3.5 rounded-2xl bg-gradient-to-br from-amber-500/95 via-yellow-500/95 to-orange-600/95 border-2 border-white shadow-[0_0_50px_rgba(251,191,36,0.85)] flex items-center gap-3 text-slate-950">
          <span className="text-4xl">🤝</span>
          <div>
            <div className="text-xl sm:text-2xl font-black">ขอการ์ด 1 ใบ!</div>
            <div className="text-xs font-extrabold text-amber-950">
              {actorName}
              {targetName ? ` ➔ ขอจาก ${targetName}` : ''}
            </div>
          </div>
        </div>
      )}

      {/* 10. DISCARD_ALL — Fiery Board-Wipe Vortex */}
      {kind === 'DISCARD_ALL' && (
        <div className="relative flex flex-col items-center justify-center">
          <div className="absolute w-56 h-56 rounded-full border-4 border-rose-500/80 animate-fx-shockwave" />
          <div className="animate-fx-vortex px-7 py-4 rounded-3xl bg-gradient-to-br from-purple-700/95 via-rose-700/95 to-orange-600/95 border-2 border-amber-200 shadow-[0_0_60px_rgba(244,63,94,0.9)] text-center">
            <div className="text-4xl mb-1">🌪️</div>
            <div className="text-2xl sm:text-3xl font-black text-white">
              ล้างบางทั้งโต๊ะ!
            </div>
            <div className="text-xs font-bold text-amber-100 mt-0.5">
              {actorName} สั่งทิ้งการ์ดซ้ำทั้งโต๊ะ!
            </div>
          </div>
        </div>
      )}

      {/* 11. MIMIC — Holographic Double-Split Clone */}
      {kind === 'MIMIC' && (
        <div className="relative flex flex-col items-center justify-center animate-fx-pop">
          <div className="relative flex items-center justify-center">
            <div className="animate-fx-holo-l absolute w-24 h-32 rounded-2xl border-2 border-cyan-300 bg-cyan-500/35 backdrop-blur-sm" />
            <div className="animate-fx-holo-r absolute w-24 h-32 rounded-2xl border-2 border-fuchsia-300 bg-fuchsia-500/35 backdrop-blur-sm" />
            <div className="relative z-10 px-6 py-4 rounded-2xl bg-gradient-to-br from-violet-700/95 via-fuchsia-700/95 to-cyan-700/95 border-2 border-white shadow-[0_0_50px_rgba(192,38,211,0.9)] text-center">
              <div className="text-4xl mb-1">🎭</div>
              <div className="text-xl sm:text-2xl font-black text-white">
                ก๊อปปี้สกิล!
              </div>
              <div className="text-xs font-bold text-fuchsia-100 mt-0.5">
                {actorName} ลอกความสามารถล่าสุด!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 12. BOTTOM_DRAW — Emerald Slide Up From Under Deck */}
      {kind === 'BOTTOM_DRAW' && (
        <div className="animate-fx-rise relative px-6 py-3.5 rounded-2xl bg-gradient-to-br from-emerald-600/95 via-teal-600/95 to-emerald-900/95 border-2 border-emerald-200 shadow-[0_0_45px_rgba(16,185,129,0.85)] flex items-center gap-3">
          <span className="text-4xl">⬆️</span>
          <div>
            <div className="text-xl sm:text-2xl font-black text-white">
              จั่วใต้กอง!
            </div>
            <div className="text-xs font-bold text-emerald-100">
              {actorName} แอบหยิบใบล่างสุด
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
