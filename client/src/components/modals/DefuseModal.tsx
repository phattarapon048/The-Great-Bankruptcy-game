import React, { useState } from 'react';
import { Crown, Landmark, ShieldAlert, Skull } from 'lucide-react';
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
 * Non-blocking Dramatic Damage Vignette Overlay when drawing Bankruptcy!
 * - No full-screen blocking modal box!
 * - Screen edges flash crimson damage vignette with cracked-glass corners.
 * - If player has Tycoon Shield 10฿: forces using the blinking golden 10฿ Shield card first!
 * - Otherwise: player's own "กองทุน" card in hand pops up & blinks emerald (just like STOP/MIRROR!).
 */
export const DefuseModal: React.FC<DefuseModalProps> = ({
  defuse,
  onDefuse,
}) => {
  const [submitting, setSubmitting] = useState(false);

  const handleTycoonDefuse = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onDefuse('TYCOON_SHIELD');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Full-Screen Non-Blocking Crimson Damage Vignette & Cracked Corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 animate-damage-vignette"
      >
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="w-full h-full opacity-55"
          fill="none"
        >
          {/* Dramatic Red Shatter Cracks at 4 Screen Corners */}
          <path
            d="M0 0 L125 88 L88 155 M125 88 L215 72 M0 115 L78 140"
            stroke="#FCA5A5"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />
          <path
            d="M1000 0 L875 92 L912 162 M875 92 L790 68 M1000 120 L918 145"
            stroke="#FCA5A5"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />
          <path
            d="M0 1000 L118 912 L84 845 M118 912 L205 930"
            stroke="#F87171"
            strokeWidth="2.2"
            strokeOpacity="0.55"
          />
          <path
            d="M1000 1000 L882 910 L916 844 M882 910 L795 932"
            stroke="#F87171"
            strokeWidth="2.2"
            strokeOpacity="0.55"
          />
        </svg>
      </div>

      {/* Top Non-Blocking Damage Hit Alert + Floating Bankruptcy Bomb */}
      <div className="pointer-events-none fixed inset-x-0 top-14 sm:top-16 z-40 px-3 flex flex-col items-center gap-2.5">
        <div className="px-4 py-2 rounded-2xl bg-red-950/92 backdrop-blur-md border-2 border-red-400 shadow-[0_0_35px_rgba(239,68,68,0.8)] flex items-center gap-2.5 animate-slide-up">
          <Skull className="w-5 h-5 text-red-300 animate-bounce shrink-0" />
          <div className="text-left">
            <div className="text-xs sm:text-sm font-black text-red-100 leading-tight">
              💥 โดนการ์ดล้มละลาย!
            </div>
            <div className="text-[11px] font-bold text-amber-200 leading-tight">
              {defuse.hasTycoonShield
                ? '👑 บังคับใช้ "โล่เจ้าสัว 10฿" ป้องกันก่อน — กดที่โล่ด้านล่างเลย!'
                : '🛡️ แตะการ์ด "กองทุน" ที่กระพริบในมือเพื่อป้องกันทันที!'}
            </div>
          </div>
        </div>

        {/* Mini Floating Bankruptcy Card Impact Visual */}
        <div className="hidden sm:block scale-90 rotate-[-3deg] opacity-95 drop-shadow-[0_12px_28px_rgba(239,68,68,0.75)]">
          <CardView card={BANKRUPTCY_SHOWCASE_CARD} size="sm" selected />
        </div>
      </div>

      {/* Forced Blinking Golden 10฿ Tycoon Shield Card (Appears Above Hand When Player Has 10฿ Shield!) */}
      {defuse.hasTycoonShield && (
        <div className="fixed inset-x-0 bottom-[215px] sm:bottom-[245px] z-50 px-4 flex justify-center pointer-events-none">
          <div className="pointer-events-auto relative flex flex-col items-center">
            <div className="mb-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#1A110B] text-[11px] font-black border border-white shadow-[0_0_20px_rgba(251,191,36,0.95)] animate-bounce whitespace-nowrap">
              👑 บังคับใช้โล่ 10฿ ก่อน! กดเพื่อป้องกัน
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleTycoonDefuse()}
              className="group relative w-[138px] h-[186px] p-[3px] rounded-2xl bg-gradient-to-br from-[#FFF7D6] via-[#F5D76E] to-[#9B7014] animate-interrupt-gold transition-transform hover:scale-105 active:scale-95 text-left"
            >
              <div className="w-full h-full rounded-[13px] bg-gradient-to-b from-[#3E240B] via-[#261406] to-[#140A03] border border-[#FFF0B3]/80 p-2.5 flex flex-col items-center justify-between text-center">
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] uppercase tracking-wider">
                  โล่เจ้าสัว 10฿
                </span>

                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E] border-2 border-white flex items-center justify-center text-[#1A110B] shadow-[0_0_24px_rgba(251,191,36,0.7)] animate-art-float">
                  <Crown className="w-8 h-8" />
                </div>

                <div>
                  <div className="text-xs font-black text-[#FFF0B3] leading-tight">
                    {submitting ? 'กำลังป้องกัน...' : 'กองทุนเจ้าสัว'}
                  </div>
                  <div className="text-[9.5px] font-bold text-amber-200/85 mt-0.5">
                    กดทุบโล่กู้ชีพ!
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export interface TornDefenseEffect {
  key: string;
  shieldUsed: 'BAILOUT' | 'TYCOON_SHIELD';
  playerName: string;
}

/**
 * Dramatic Card-Ripping-in-Half Animation played whenever a Bailout Card or
 * 10-Coin Tycoon Shield sacrifices itself to save a player from Bankruptcy!
 */
export const DefenseTearOverlay: React.FC<{ effect: TornDefenseEffect | null }> = ({
  effect,
}) => {
  if (!effect) return null;

  const isTycoon = effect.shieldUsed === 'TYCOON_SHIELD';
  const cardBg = isTycoon
    ? 'from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E]'
    : 'from-emerald-300 via-emerald-500 to-teal-800';
  const innerBg = isTycoon
    ? 'from-[#3E240B] via-[#261406] to-[#140A03]'
    : 'from-[#063B2B] via-[#05291E] to-[#031812]';
  const title = isTycoon ? 'โล่เจ้าสัว 10฿' : 'การ์ดกองทุน';

  const cardFace = (
    <div
      className={`w-[138px] h-[192px] p-[3px] rounded-2xl bg-gradient-to-br ${cardBg} shadow-2xl`}
    >
      <div
        className={`w-full h-full rounded-[13px] bg-gradient-to-b ${innerBg} border border-white/70 p-3 flex flex-col items-center justify-between text-center`}
      >
        <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-white/15 border border-white/40 text-white uppercase">
          ป้องกันล้มละลาย
        </span>
        <div className="w-16 h-16 rounded-full bg-white/15 border-2 border-white/80 flex items-center justify-center text-white shadow-lg">
          {isTycoon ? (
            <Crown className="w-9 h-9 text-amber-300" />
          ) : (
            <Landmark className="w-9 h-9 text-emerald-300" />
          )}
        </div>
        <div className="text-sm font-black text-white">{title}</div>
      </div>
    </div>
  );

  return (
    <div
      key={effect.key}
      className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Expanding Impact Ring */}
      <div
        className={`absolute w-52 h-52 rounded-full border-4 animate-fx-shockwave ${
          isTycoon ? 'border-amber-300/85' : 'border-emerald-300/85'
        }`}
      />

      {/* Jagged Ripping Two Halves */}
      <div className="relative w-[138px] h-[192px]">
        {/* Left Torn Half */}
        <div
          style={{
            clipPath:
              'polygon(0 0, 54% 0, 46% 18%, 56% 35%, 44% 54%, 55% 73%, 46% 100%, 0 100%)',
          }}
          className="absolute inset-0 animate-defense-tear-left"
        >
          {cardFace}
        </div>

        {/* Right Torn Half */}
        <div
          style={{
            clipPath:
              'polygon(54% 0, 100% 0, 100% 100%, 46% 100%, 55% 73%, 44% 54%, 56% 35%, 46% 18%)',
          }}
          className="absolute inset-0 animate-defense-tear-right"
        >
          {cardFace}
        </div>

        {/* Bright Jagged Tear Flash Line Down the Center */}
        <svg
          viewBox="0 0 138 192"
          className="absolute inset-0 w-full h-full animate-defense-rip-slash"
          fill="none"
        >
          <path
            d="M74 0 L63 35 L77 67 L61 104 L76 140 L63 192"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M74 0 L63 35 L77 67 L61 104 L76 140 L63 192"
            stroke={isTycoon ? '#FDE047' : '#34D399'}
            strokeWidth="9"
            strokeOpacity="0.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Caption Pill */}
      <div className="mt-4 px-4 py-1.5 rounded-full bg-slate-950/92 border border-amber-300/80 text-xs sm:text-sm font-black text-amber-200 shadow-2xl flex items-center gap-1.5 animate-fx-pop">
        <ShieldAlert className="w-4 h-4 text-emerald-400" />
        {title} ฉีกขาด! {effect.playerName} รอดตายหวุดหวิด!
      </div>
    </div>
  );
};
