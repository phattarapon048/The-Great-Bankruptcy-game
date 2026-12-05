import React from 'react';
import { CardType } from '../../../shared/types';

interface CardArtProps {
  type: CardType;
  className?: string;
  /** When true (card tapped/selected in hand), center emblem plays a smooth looping animation! */
  animated?: boolean;
}

/**
 * Vintage 1920s Art Deco Wall Street vector medallions for all 17 card types,
 * with bespoke smooth looping animations when selected in the player's hand.
 */
export const CardArt: React.FC<CardArtProps> = ({
  type,
  className = 'w-14 h-14',
  animated = false,
}) => {
  switch (type) {
    case 'BANKRUPTCY':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <polygon points="40,4 74,22 74,58 40,76 6,58 6,22" fill="#3B090C" stroke="#EF4444" strokeWidth="2.4" />
          <polygon points="40,10 68,25 68,55 40,70 12,55 12,25" stroke="#D4AF37" strokeOpacity="0.6" strokeWidth="1" />
          <g className={animated ? 'svg-anim-origin animate-pulse' : ''}>
            <path d="M16 28 L30 35 L41 24 L53 49 L64 58" stroke="#F87171" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M56 58 H64 V50" stroke="#F87171" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g className={animated ? 'svg-anim-origin animate-art-skull' : ''}>
            <circle cx="40" cy="40" r="13" fill="#1F0406" stroke="#F5D76E" strokeWidth="1.8" />
            <circle cx="35.5" cy="38" r="2.2" fill="#FCA5A5" />
            <circle cx="44.5" cy="38" r="2.2" fill="#FCA5A5" />
            <path d="M34.5 45.5 H45.5 M37.5 45.5 V49 M40 45.5 V49 M42.5 45.5 V49" stroke="#FECDD3" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'BAILOUT':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <g className={animated ? 'svg-anim-origin animate-art-float' : ''}>
            <path d="M40 6 L68 18 V41 C68 57 56 68 40 74 C24 68 12 57 12 41 V18 L40 6 Z" fill="#082E24" stroke="#D4AF37" strokeWidth="2.5" />
            <path d="M40 13 L62 22 V41 C62 53 52 62 40 67 C28 62 18 53 18 41 V22 L40 13 Z" stroke="#34D399" strokeOpacity="0.8" strokeWidth="1.3" />
            <path d="M26 32 L40 22 L54 32 Z" fill="#D4AF37" />
            <path d="M27 35 H53 M30 35 V51 M40 35 V51 M50 35 V51 M25 53 H55" stroke="#F6EFE2" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'COIN_1':
    case 'COIN_2':
    case 'COIN_3': {
      const val = type === 'COIN_1' ? '1' : type === 'COIN_2' ? '2' : '3';
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <g className={animated ? 'svg-anim-origin animate-art-coin' : ''}>
            <circle cx="40" cy="40" r="33" fill="url(#decoCoin)" stroke="#FFF0B3" strokeWidth="2.4" />
            <circle cx="40" cy="40" r="27" stroke="#6B4408" strokeWidth="2" strokeDasharray="5 3" />
            <circle cx="40" cy="40" r="21" fill="#2A1708" stroke="#F5D76E" strokeWidth="1.5" />
            <text
              x="40"
              y="48"
              textAnchor="middle"
              fill="#F5D76E"
              fontSize="24"
              fontWeight="900"
              fontFamily="Kanit, Prompt, sans-serif"
            >
              ฿{val}
            </text>
          </g>
          <defs>
            <radialGradient id="decoCoin" cx="35%" cy="28%" r="72%">
              <stop stopColor="#FFF0B3" />
              <stop offset="0.5" stopColor="#D4AF37" />
              <stop offset="1" stopColor="#8C5D0E" />
            </radialGradient>
          </defs>
        </svg>
      );
    }

    case 'SEE_FUTURE':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <polygon points="40,5 75,40 40,75 5,40" fill="#230E38" stroke="#D4AF37" strokeWidth="2.2" />
          <path d="M15 40 C24 25 56 25 65 40 C56 55 24 55 15 40 Z" fill="#3B0764" stroke="#F5D76E" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-eye' : ''}>
            <circle cx="40" cy="40" r="9.5" fill="#A855F7" stroke="#FFF0B3" strokeWidth="1.8" />
            <circle cx="40" cy="40" r="4" fill="#FFF0B3" />
          </g>
          <path
            d="M40 14 V20 M40 60 V66 M22 22 L26 26 M58 22 L54 26"
            stroke="#D4AF37"
            strokeWidth="1.6"
            strokeLinecap="round"
            className={animated ? 'animate-pulse' : ''}
          />
        </svg>
      );

    case 'DISCARD_ALL':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#280D36" stroke="#D4AF37" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-shred' : ''}>
            <rect x="20" y="16" width="40" height="23" rx="4" fill="#F6EFE2" stroke="#D4AF37" strokeWidth="1.8" />
            <path d="M26 23 H54 M26 30 H46" stroke="#3B0764" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <rect x="16" y="40" width="48" height="8" rx="2.5" fill="#D4AF37" />
          <path
            d="M24 51 V64 M32 51 V61 M40 51 V65 M48 51 V60 M56 51 V64"
            stroke="#E879F9"
            strokeWidth="3"
            strokeLinecap="round"
            className={animated ? 'svg-anim-origin animate-art-shred' : ''}
          />
        </svg>
      );

    case 'MIMIC':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#210E36" stroke="#D4AF37" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-mimic-a' : ''}>
            <rect x="17" y="17" width="30" height="38" rx="5" fill="#3B0764" stroke="#C084FC" strokeWidth="2" />
          </g>
          <g className={animated ? 'svg-anim-origin animate-art-mimic-b' : ''}>
            <rect x="33" y="25" width="30" height="38" rx="5" fill="#581C87" stroke="#F5D76E" strokeWidth="2.2" />
            <path d="M40 37 H56 M40 44 H56 M40 51 H50" stroke="#FFF0B3" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'SHUFFLE':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#2F1308" stroke="#FB923C" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-shuffle-a' : ''}>
            <path d="M18 28 H30 L48 52 H62" stroke="#F5D76E" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M56 46 L63 52 L56 58" stroke="#FFF0B3" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g className={animated ? 'svg-anim-origin animate-art-shuffle-b' : ''}>
            <path d="M18 52 H30 L48 28 H62" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M56 22 L63 28 L56 34" stroke="#FFF0B3" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'STEAL':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#2E0E13" stroke="#FB7185" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-sneak' : ''}>
            <ellipse cx="40" cy="35" rx="24" ry="6.5" fill="#7F1D1D" stroke="#F5D76E" strokeWidth="1.8" />
            <path d="M24 33 L30 17 H50 L56 33" fill="#991B1B" stroke="#F5D76E" strokeWidth="1.8" />
            <path d="M27 29 H53" stroke="#D4AF37" strokeWidth="2.2" />
            <rect x="25" y="43" width="12" height="7" rx="3" fill="#0F172A" stroke="#F5D76E" strokeWidth="1.8" />
            <rect x="43" y="43" width="12" height="7" rx="3" fill="#0F172A" stroke="#F5D76E" strokeWidth="1.8" />
            <path d="M37 46 H43 M30 59 Q40 54 50 59" stroke="#FDBA74" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'FAVOR':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#2C1308" stroke="#F97316" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-tilt' : ''}>
            <rect x="18" y="20" width="44" height="28" rx="4" fill="#F6EFE2" stroke="#D4AF37" strokeWidth="2" />
            <path d="M19 22 L40 37 L61 22" stroke="#B45309" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="40" cy="37" r="5" fill="#DC2626" stroke="#F5D76E" strokeWidth="1.4" />
          </g>
          <path d="M23 59 C30 51 50 51 57 59" stroke="#F5D76E" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'DRAW_TWO':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <polygon points="40,6 73,24 73,56 40,74 7,56 7,24" fill="#350A0A" stroke="#F97316" strokeWidth="2.4" />
          <polygon points="40,12 67,27 67,53 40,68 13,53 13,27" stroke="#D4AF37" strokeOpacity="0.65" strokeWidth="1.2" />
          <g className={animated ? 'svg-anim-origin animate-art-plus2' : ''}>
            <text
              x="40"
              y="50"
              textAnchor="middle"
              fill="#FFF0B3"
              fontSize="28"
              fontWeight="900"
              fontFamily="Kanit, Prompt, sans-serif"
            >
              +2
            </text>
          </g>
        </svg>
      );

    case 'SKIP':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#0B1F3A" stroke="#38BDF8" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-sway' : ''}>
            <path d="M17 37 C17 19 63 19 63 37 Z" fill="#1D4ED8" stroke="#F5D76E" strokeWidth="2.2" />
            <path d="M24 37 L40 57 M40 37 V57 M56 37 L40 57" stroke="#BAE6FD" strokeWidth="1.8" />
            <rect x="32" y="56" width="16" height="10" rx="2.5" fill="#D4AF37" stroke="#FFF0B3" strokeWidth="1.4" />
          </g>
        </svg>
      );

    case 'STOP':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#0D1E38" stroke="#38BDF8" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-veto' : ''}>
            <circle cx="40" cy="40" r="23" fill="#7F1D1D" stroke="#F5D76E" strokeWidth="2.6" />
            <path d="M24 24 L56 56" stroke="#F6EFE2" strokeWidth="4.2" strokeLinecap="round" />
            <text
              x="40"
              y="44"
              textAnchor="middle"
              fill="#FFF0B3"
              fontSize="12.5"
              fontWeight="900"
              fontFamily="Kanit, Prompt, sans-serif"
            >
              VETO
            </text>
          </g>
        </svg>
      );

    case 'REVERSE':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#0A2338" stroke="#38BDF8" strokeWidth="2.2" />
          <g className={animated ? 'svg-anim-origin animate-art-spin' : ''}>
            <path d="M22 36 A18 18 0 0 1 56 30" stroke="#F5D76E" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M51 22 L58 31 L48 33" stroke="#F5D76E" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M58 44 A18 18 0 0 1 24 50" stroke="#38BDF8" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M29 58 L22 49 L32 47" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case 'MIRROR':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#0B203B" stroke="#38BDF8" strokeWidth="2.2" />
          <rect
            x="35"
            y="15"
            width="10"
            height="50"
            rx="5"
            fill="#E0F2FE"
            stroke="#D4AF37"
            strokeWidth="2"
            className={animated ? 'animate-pulse' : ''}
          />
          <path
            d="M16 26 L34 40 L16 54"
            stroke="#FB7185"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={animated ? 'svg-anim-origin animate-art-reflect-l' : ''}
          />
          <path
            d="M64 26 L46 40 L64 54"
            stroke="#34D399"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={animated ? 'svg-anim-origin animate-art-reflect-r' : ''}
          />
        </svg>
      );

    case 'BOTTOM_DRAW':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none">
          <rect x="8" y="8" width="64" height="64" rx="12" fill="#0B2135" stroke="#38BDF8" strokeWidth="2.2" />
          <rect x="22" y="17" width="36" height="10" rx="2.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.6" />
          <rect x="22" y="30" width="36" height="10" rx="2.5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.6" />
          <g className={animated ? 'svg-anim-origin animate-art-bottom' : ''}>
            <rect x="26" y="45" width="38" height="12" rx="2.5" fill="#0E7490" stroke="#F5D76E" strokeWidth="2.2" />
            <path d="M15 51 H25 M19 47 L14 51 L19 55" stroke="#FFF0B3" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );
  }
};
