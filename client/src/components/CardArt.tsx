import React from 'react';
import { CardType } from '../../../shared/types';

interface CardArtProps {
  type: CardType;
  className?: string;
}

/**
 * Custom Satirical Wall Street vector art for all 17 card types.
 */
export const CardArt: React.FC<CardArtProps> = ({ type, className = 'w-14 h-14' }) => {
  switch (type) {
    case 'BANKRUPTCY':
      // Crashing red stock chart + exploding skull briefcase
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="url(#bankBg)" stroke="#F43F5E" strokeWidth="2" />
          <path d="M14 26 L30 34 L42 22 L54 48 L66 60" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M58 60 H66 V52" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="40" cy="40" r="15" fill="#450A0A" stroke="#FCA5A5" strokeWidth="2" />
          <circle cx="35" cy="38" r="2.5" fill="#FECDD3" />
          <circle cx="45" cy="38" r="2.5" fill="#FECDD3" />
          <path d="M34 46 H46" stroke="#FECDD3" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M37 46 V50 M40 46 V50 M43 46 V50" stroke="#FECDD3" strokeWidth="1.8" />
          <defs>
            <linearGradient id="bankBg" x1="6" y1="6" x2="74" y2="74" gradientUnits="userSpaceOnUse">
              <stop stopColor="#450A0A" />
              <stop offset="1" stopColor="#180814" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'BAILOUT':
      // Golden Bank Vault Shield
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#062822" stroke="#34D399" strokeWidth="2" />
          <path d="M40 14 L60 22 V40 C60 53 51 62 40 67 C29 62 20 53 20 40 V22 L40 14 Z" fill="#064E3B" stroke="#FBBF24" strokeWidth="2.5" />
          <path d="M29 33 H51 M32 33 V48 M40 33 V48 M48 33 V48 M28 49 H52" stroke="#6EE7B7" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M29 31 L40 23 L51 31" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'COIN_1':
    case 'COIN_2':
    case 'COIN_3': {
      const val = type === 'COIN_1' ? '1' : type === 'COIN_2' ? '2' : '3';
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <circle cx="40" cy="40" r="32" fill="url(#coinGrad)" stroke="#FEF08A" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="24" stroke="#92400E" strokeWidth="2" strokeDasharray="4 3" />
          <text
            x="40"
            y="49"
            textAnchor="middle"
            fill="#451A03"
            fontSize="28"
            fontWeight="900"
            fontFamily="Prompt, sans-serif"
          >
            ฿{val}
          </text>
          <defs>
            <radialGradient id="coinGrad" cx="35%" cy="30%" r="70%">
              <stop stopColor="#FDE047" />
              <stop offset="0.6" stopColor="#F59E0B" />
              <stop offset="1" stopColor="#B45309" />
            </radialGradient>
          </defs>
        </svg>
      );
    }

    case 'SEE_FUTURE':
      // All-seeing insider eye over candlestick bars
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#1E1033" stroke="#E879F9" strokeWidth="2" />
          <path d="M14 40 C22 24 58 24 66 40 C58 56 22 56 14 40 Z" fill="#3B0764" stroke="#FBBF24" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="10" fill="#A855F7" stroke="#FDE047" strokeWidth="2" />
          <circle cx="40" cy="40" r="4" fill="#FEF08A" />
          <path d="M22 60 V54 M32 60 V50 M48 60 V52 M58 60 V48" stroke="#E879F9" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'DISCARD_ALL':
      // Corporate shredder / boardroom veto nuke
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#2A0F2E" stroke="#FBBF24" strokeWidth="2" />
          <rect x="20" y="18" width="40" height="24" rx="5" fill="#581C87" stroke="#FDE047" strokeWidth="2" />
          <path d="M26 26 H54 M26 33 H46" stroke="#F5D0FE" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="16" y="42" width="48" height="8" rx="3" fill="#F59E0B" />
          <path d="M24 52 V64 M32 52 V61 M40 52 V65 M48 52 V60 M56 52 V64" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'MIMIC':
      // Twin corporate masks / copycat blueprints
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#1F1235" stroke="#FBBF24" strokeWidth="2" />
          <rect x="18" y="18" width="30" height="36" rx="6" fill="#3B0764" stroke="#C084FC" strokeWidth="2.2" />
          <rect x="32" y="26" width="30" height="36" rx="6" fill="#581C87" stroke="#FBBF24" strokeWidth="2.5" />
          <path d="M40 38 H54 M40 45 H54 M40 52 H49" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'SHUFFLE':
      // Swirling deck shuffle arrows
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#2A120A" stroke="#FB923C" strokeWidth="2" />
          <path d="M18 28 H30 L48 52 H62" stroke="#FDBA74" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 52 H30 L48 28 H62" stroke="#F43F5E" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M56 22 L63 28 L56 34 M56 46 L63 52 L56 58" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'STEAL':
      // Corporate spy wiretap / hooded hand snagging card
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#280D15" stroke="#FB7185" strokeWidth="2" />
          <ellipse cx="40" cy="34" rx="22" ry="7" fill="#7F1D1D" stroke="#FDBA74" strokeWidth="2" />
          <path d="M26 32 L31 18 H49 L54 32" fill="#991B1B" stroke="#FDBA74" strokeWidth="2" />
          <rect x="27" y="42" width="11" height="6" rx="3" fill="#0F172A" stroke="#FDE047" strokeWidth="2" />
          <rect x="42" y="42" width="11" height="6" rx="3" fill="#0F172A" stroke="#FDE047" strokeWidth="2" />
          <path d="M38 45 H42 M30 58 Q40 53 50 58" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'FAVOR':
      // Begging handshake / golden envelope transfer
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#291409" stroke="#F97316" strokeWidth="2" />
          <rect x="20" y="20" width="40" height="26" rx="5" fill="#7C2D12" stroke="#FDBA74" strokeWidth="2.2" />
          <path d="M21 22 L40 36 L59 22" stroke="#FDE047" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 58 C30 50 50 50 56 58" stroke="#FB923C" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="40" cy="57" r="4" fill="#FDE047" />
        </svg>
      );

    case 'DRAW_TWO':
      // Blazing +2 debt bombs
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#2D0A0A" stroke="#EF4444" strokeWidth="2" />
          <path d="M40 12 C52 24 62 34 58 50 C55 62 46 67 40 67 C32 67 22 59 22 46 C22 34 32 25 40 12 Z" fill="#991B1B" stroke="#FB923C" strokeWidth="2.2" />
          <text
            x="40"
            y="52"
            textAnchor="middle"
            fill="#FEF08A"
            fontSize="26"
            fontWeight="900"
            fontFamily="Prompt, sans-serif"
          >
            +2
          </text>
        </svg>
      );

    case 'SKIP':
      // Golden Parachute escape
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#0B1D33" stroke="#38BDF8" strokeWidth="2" />
          <path d="M18 36 C18 20 62 20 62 36 Z" fill="#0284C7" stroke="#FDE047" strokeWidth="2.2" />
          <path d="M24 36 L40 56 M40 36 V56 M56 36 L40 56" stroke="#BAE6FD" strokeWidth="2" />
          <rect x="33" y="55" width="14" height="10" rx="3" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
        </svg>
      );

    case 'STOP':
      // Giant Executive NOPE / VETO stop sign
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#0E1D34" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="40" cy="40" r="23" fill="#7F1D1D" stroke="#FB7185" strokeWidth="3.5" />
          <path d="M24 24 L56 56" stroke="#FECDD3" strokeWidth="4.5" strokeLinecap="round" />
          <text
            x="40"
            y="44"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="900"
            fontFamily="Prompt, sans-serif"
          >
            NOPE
          </text>
        </svg>
      );

    case 'REVERSE':
      // Circular boardroom U-turn arrows
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#08242E" stroke="#34D399" strokeWidth="2" />
          <path d="M22 36 A18 18 0 0 1 56 30" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
          <path d="M51 22 L58 31 L48 33" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M58 44 A18 18 0 0 1 24 50" stroke="#34D399" strokeWidth="4" strokeLinecap="round" />
          <path d="M29 58 L22 49 L32 47" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'MIRROR':
      // Reflective shield bouncing attack laser
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#0A1E36" stroke="#38BDF8" strokeWidth="2" />
          <rect x="35" y="16" width="10" height="48" rx="5" fill="#7DD3FC" stroke="#E0F2FE" strokeWidth="2" />
          <path d="M16 26 L34 40 L16 54" stroke="#FB7185" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M64 26 L46 40 L64 54" stroke="#34D399" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'BOTTOM_DRAW':
      // Under-the-table stealth hand pulling bottom card
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="6" y="6" width="68" height="68" rx="14" fill="#09212D" stroke="#2DD4BF" strokeWidth="2" />
          <rect x="22" y="18" width="36" height="10" rx="3" fill="#1E293B" stroke="#64748B" strokeWidth="1.8" />
          <rect x="22" y="30" width="36" height="10" rx="3" fill="#1E293B" stroke="#64748B" strokeWidth="1.8" />
          <rect x="26" y="44" width="38" height="12" rx="3" fill="#0D9488" stroke="#FDE047" strokeWidth="2.2" />
          <path d="M16 50 H26 M20 46 L15 50 L20 54" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};
