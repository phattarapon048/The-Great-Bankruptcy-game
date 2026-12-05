import React, { useId } from 'react';
import { TableThemeId, useTheme } from '../theme';

interface CardBackProps {
  size?: 'mini' | 'sm' | 'md';
  overrideThemeId?: TableThemeId;
  className?: string;
}

interface BackPalette {
  bgStyle: React.CSSProperties;
  borderHex: string;
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  dialFill: string;
  motto: string;
  ornament: 'deco' | 'diamond' | 'marble' | 'cyber' | 'sakura' | 'snowflake';
}

const BACK_PALETTES: Record<TableThemeId, BackPalette> = {
  wallstreet_vip: {
    bgStyle: {
      background: 'linear-gradient(160deg, #3c2012 0%, #261209 55%, #1a0c05 100%)',
    },
    borderHex: '#D4AF37',
    gradStart: '#FFF0B3',
    gradMid: '#D4AF37',
    gradEnd: '#9B7014',
    dialFill: '#180B05',
    motto: 'WALL ST • 1929',
    ornament: 'deco',
  },
  crimson_royale: {
    bgStyle: {
      background: 'linear-gradient(160deg, #68101E 0%, #3F0812 55%, #210308 100%)',
    },
    borderHex: '#F5C542',
    gradStart: '#FFF4C2',
    gradMid: '#F5C542',
    gradEnd: '#B37B12',
    dialFill: '#24050A',
    motto: 'CASINO ROYALE',
    ornament: 'diamond',
  },
  obsidian_marble: {
    bgStyle: {
      background:
        'linear-gradient(135deg, #222631 0%, #11131A 48%, #07080B 100%)',
    },
    borderHex: '#E5C158',
    gradStart: '#FFFFFF',
    gradMid: '#E5C158',
    gradEnd: '#967222',
    dialFill: '#0A0B0F',
    motto: 'TYCOON VAULT',
    ornament: 'marble',
  },
  cyberpunk_2099: {
    bgStyle: {
      background:
        'linear-gradient(160deg, #16103C 0%, #0A1538 55%, #050819 100%)',
    },
    borderHex: '#22D3EE',
    gradStart: '#A5F3FC',
    gradMid: '#22D3EE',
    gradEnd: '#C026D3',
    dialFill: '#060A1E',
    motto: 'EXCHANGE • 2099',
    ornament: 'cyber',
  },
  sakura_yakuza: {
    bgStyle: {
      background:
        'linear-gradient(160deg, #3B1228 0%, #210C2E 55%, #12071A 100%)',
    },
    borderHex: '#F472B6',
    gradStart: '#FCE7F3',
    gradMid: '#F472B6',
    gradEnd: '#D4AF37',
    dialFill: '#1B0A20',
    motto: 'TOKYO LOUNGE',
    ornament: 'sakura',
  },
  christmas_gala: {
    // White outer rim -> Green outer frame -> Red inner panel -> White borders/snowflakes -> Bright Yellow text & clock!
    bgStyle: {
      background:
        'linear-gradient(160deg, #B91C1C 0%, #991B1B 55%, #7F1D1D 100%)',
    },
    borderHex: '#15803D',
    gradStart: '#FEF08A',
    gradMid: '#FDE047',
    gradEnd: '#FACC15',
    dialFill: '#7F1D1D',
    motto: 'MERRY • CHRISTMAS',
    ornament: 'snowflake',
  },
};

/**
 * Themed Card Back supporting all 6 Table Themes while preserving the signature
 * "BUSINESS TIME" pocket-watch clock dial identity.
 */
export const CardBack: React.FC<CardBackProps> = ({
  size = 'md',
  overrideThemeId,
  className = '',
}) => {
  const { themeId: activeThemeId } = useTheme();
  const effectiveTheme = overrideThemeId ?? activeThemeId;
  const pal = BACK_PALETTES[effectiveTheme] ?? BACK_PALETTES.wallstreet_vip;
  const arcId = useId();

  if (size === 'mini') {
    const isXmas = effectiveTheme === 'christmas_gala';
    return (
      <div
        style={{
          ...pal.bgStyle,
          borderColor: isXmas ? '#FFFFFF' : pal.borderHex,
          boxShadow: isXmas ? 'inset 0 0 0 2px #15803D' : undefined,
        }}
        className={[
          'w-[18px] h-[25px] rounded-[3px] border-2 shadow-sm relative overflow-hidden flex items-center justify-center',
          className,
        ].join(' ')}
      >
        <div
          style={{ borderColor: isXmas ? '#FFFFFF' : pal.borderHex }}
          className="w-[12px] h-[19px] border opacity-85 rounded-[1px] flex items-center justify-center"
        >
          <div
            style={{ borderColor: pal.gradStart }}
            className="w-2 h-2 rounded-full border"
          />
        </div>
      </div>
    );
  }

  const isChristmas = effectiveTheme === 'christmas_gala';
  const isSakura = effectiveTheme === 'sakura_yakuza';
  const isCyber = effectiveTheme === 'cyberpunk_2099';
  const lineHex = isChristmas ? '#FFFFFF' : pal.borderHex;

  const sizeClass =
    size === 'sm'
      ? 'w-[96px] h-[138px] rounded-xl'
      : 'w-[126px] h-[182px] sm:w-[140px] sm:h-[200px] rounded-2xl';

  return (
    <div
      style={{
        ...pal.bgStyle,
        borderColor: isChristmas ? '#FFFFFF' : pal.borderHex,
        boxShadow: isChristmas
          ? 'inset 0 0 0 5px #15803D, 0 12px 24px rgba(0,0,0,0.65)'
          : isSakura
            ? 'inset 0 0 0 3px rgba(245, 215, 110, 0.42), 0 12px 24px rgba(0,0,0,0.65)'
            : isCyber
              ? 'inset 0 0 0 2px rgba(34, 211, 238, 0.45), 0 0 18px rgba(34, 211, 238, 0.28), 0 12px 24px rgba(0,0,0,0.7)'
              : undefined,
      }}
      className={[
        'relative select-none border-[3px] shadow-xl overflow-hidden',
        sizeClass,
        className,
      ].join(' ')}
    >
      <svg
        viewBox="0 0 140 200"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id={`gold_${arcId}`}
            x1="0"
            y1="0"
            x2="140"
            y2="200"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={pal.gradStart} />
            <stop offset="50%" stopColor={pal.gradMid} />
            <stop offset="100%" stopColor={pal.gradEnd} />
          </linearGradient>
          <path id={`textArcTop_${arcId}`} d="M 24 102 A 46 46 0 0 1 116 102" />
          <path id={`textArcBot_${arcId}`} d="M 112 108 A 42 42 0 0 1 28 108" />
          {isSakura && (
            <pattern
              id={`seigaiha_${arcId}`}
              width="24"
              height="14"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 14 A12 12 0 0 1 24 14 M4 14 A8 8 0 0 1 20 14 M8 14 A4 4 0 0 1 16 14"
                fill="none"
                stroke="#F9A8D4"
                strokeOpacity="0.16"
                strokeWidth="0.9"
              />
            </pattern>
          )}
          {isCyber && (
            <pattern
              id={`hex_${arcId}`}
              width="20"
              height="17.32"
              patternUnits="userSpaceOnUse"
            >
              <polygon
                points="10,0 20,5 20,12.32 10,17.32 0,12.32 0,5"
                fill="none"
                stroke="#22D3EE"
                strokeOpacity="0.14"
                strokeWidth="0.8"
              />
            </pattern>
          )}
        </defs>

        {/* Cyberpunk 2099 Bespoke Hex Mesh, 4-Corner PCB Circuitry & HUD Reticle */}
        {isCyber && (
          <g>
            {/* Digital Hex Mesh Backdrop */}
            <rect
              x="8"
              y="8"
              width="124"
              height="184"
              rx="8"
              fill={`url(#hex_${arcId})`}
            />
            {/* 4-Corner Neon PCB Circuit Traces + Chip Nodes */}
            <g stroke="#22D3EE" strokeOpacity="0.72" strokeWidth="1.3" strokeLinecap="round">
              <path d="M16 42 H28 L34 48 V60" />
              <circle cx="34" cy="60" r="2.2" fill="#22D3EE" />
              <path d="M124 158 H112 L106 152 V140" />
              <circle cx="106" cy="140" r="2.2" fill="#22D3EE" />
            </g>
            <g stroke="#E879F9" strokeOpacity="0.72" strokeWidth="1.3" strokeLinecap="round">
              <path d="M124 42 H112 L106 48 V60" />
              <circle cx="106" cy="60" r="2.2" fill="#E879F9" />
              <path d="M16 158 H28 L34 152 V140" />
              <circle cx="34" cy="140" r="2.2" fill="#E879F9" />
            </g>
            {/* Outer Holographic HUD Reticle Around Central Dial */}
            <circle
              cx="70"
              cy="100"
              r="37"
              stroke="#22D3EE"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="12 6 3 6"
            />
            <circle
              cx="70"
              cy="100"
              r="42"
              stroke="#E879F9"
              strokeOpacity="0.3"
              strokeWidth="0.9"
              strokeDasharray="4 14"
            />
            {/* Side HUD Micro Bars */}
            <g fill="#22D3EE" fillOpacity="0.65">
              <rect x="17" y="92" width="6" height="2" rx="1" />
              <rect x="17" y="98" width="9" height="2" rx="1" />
              <rect x="17" y="104" width="5" height="2" rx="1" />
            </g>
            <g fill="#E879F9" fillOpacity="0.65">
              <rect x="117" y="92" width="6" height="2" rx="1" />
              <rect x="114" y="98" width="9" height="2" rx="1" />
              <rect x="118" y="104" width="5" height="2" rx="1" />
            </g>
          </g>
        )}

        {/* Sakura Yakuza Bespoke Japanese Seigaiha Waves, Torii Silhouette & Blooming Branches */}
        {isSakura && (
          <g>
            {/* Traditional Japanese Seigaiha Wave Texture */}
            <rect
              x="8"
              y="8"
              width="124"
              height="184"
              rx="8"
              fill={`url(#seigaiha_${arcId})`}
            />
            {/* Subtle Golden Torii Gate Arch at Top */}
            <g opacity="0.28" stroke="#F5D76E" strokeWidth="1.6" strokeLinecap="round">
              <path d="M44 42 Q70 36 96 42" />
              <line x1="49" y1="47" x2="91" y2="47" />
              <line x1="56" y1="42" x2="54" y2="62" />
              <line x1="84" y1="42" x2="86" y2="62" />
            </g>
            {/* Top-Left & Bottom-Right Sakura Branches */}
            <path
              d="M12 54 Q30 42 46 30 M25 46 Q29 55 36 58"
              stroke="#F5D76E"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M128 146 Q110 158 94 170 M114 154 Q108 145 102 142"
              stroke="#F5D76E"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Drifting Sakura Petals */}
            {[
              { x: 26, y: 40, r: -25 },
              { x: 37, y: 57, r: 35 },
              { x: 112, y: 58, r: 20 },
              { x: 26, y: 144, r: -40 },
              { x: 112, y: 158, r: 28 },
              { x: 100, y: 142, r: -18 },
            ].map((p, i) => (
              <ellipse
                key={i}
                cx={p.x}
                cy={p.y}
                rx="4.2"
                ry="2.2"
                transform={`rotate(${p.r} ${p.x} ${p.y})`}
                fill="#F9A8D4"
                fillOpacity="0.82"
              />
            ))}
          </g>
        )}

        {/* Christmas White Outer Edge -> Green Frame -> Red Inner Panel -> Crisp White Lines */}
        {isChristmas && (
          <rect
            x="4"
            y="4"
            width="132"
            height="192"
            rx="10"
            fill="none"
            stroke="#15803D"
            strokeWidth="7"
          />
        )}

        {/* Outer Double Frame */}
        <rect
          x="8"
          y="8"
          width="124"
          height="184"
          rx="8"
          stroke={isChristmas ? '#FFFFFF' : `url(#gold_${arcId})`}
          strokeWidth="1.7"
        />
        <rect
          x="13"
          y="13"
          width="114"
          height="174"
          rx="5"
          stroke={lineHex}
          strokeOpacity={isChristmas ? '0.9' : '0.65'}
          strokeWidth="1.1"
        />

        {/* 4 Geometric Corner Ornaments */}
        <path d="M13 31 H25 V13 M13 23 H21 V13" stroke={lineHex} strokeWidth="1.3" />
        <path d="M127 31 H115 V13 M127 23 H119 V13" stroke={lineHex} strokeWidth="1.3" />
        <path d="M13 169 H25 V187 M13 177 H21 V187" stroke={lineHex} strokeWidth="1.3" />
        <path d="M127 169 H115 V187 M127 177 H119 V187" stroke={lineHex} strokeWidth="1.3" />

        {/* Theme-Specific Top & Bottom Emblems */}
        {pal.ornament === 'snowflake' ? (
          <>
            {/* Christmas Crisp White Snowflakes */}
            {[26, 174].map((cy) => (
              <g key={cy} stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round">
                <line x1="70" y1={cy - 9} x2="70" y2={cy + 9} />
                <line x1="61" y1={cy} x2="79" y2={cy} />
                <line x1="64" y1={cy - 6} x2="76" y2={cy + 6} />
                <line x1="76" y1={cy - 6} x2="64" y2={cy + 6} />
              </g>
            ))}
          </>
        ) : pal.ornament === 'sakura' ? (
          <>
            {/* Sakura Blossom 5-Petal Motifs */}
            {[26, 174].map((cy) => (
              <g key={cy} fill={pal.gradMid} fillOpacity="0.85">
                {[0, 72, 144, 216, 288].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  return (
                    <circle
                      key={deg}
                      cx={70 + Math.sin(rad) * 5.2}
                      cy={cy - Math.cos(rad) * 5.2}
                      r="3.2"
                    />
                  );
                })}
                <circle cx="70" cy={cy} r="2.2" fill="#FDE047" />
              </g>
            ))}
          </>
        ) : pal.ornament === 'cyber' ? (
          <>
            {/* Cyberpunk Circuit Traces */}
            <path d="M35 24 H58 L64 30 H76 L82 24 H105" stroke="#22D3EE" strokeWidth="1.4" />
            <path d="M35 176 H58 L64 170 H76 L82 176 H105" stroke="#E879F9" strokeWidth="1.4" />
            <circle cx="35" cy="24" r="2.5" fill="#22D3EE" />
            <circle cx="105" cy="24" r="2.5" fill="#22D3EE" />
            <circle cx="35" cy="176" r="2.5" fill="#E879F9" />
            <circle cx="105" cy="176" r="2.5" fill="#E879F9" />
          </>
        ) : (
          <>
            {/* Classic Art Deco / Royale / Obsidian Diamonds */}
            <path d="M70 16 V42 M70 158 V184" stroke={pal.borderHex} strokeOpacity="0.5" strokeWidth="1.2" />
            <polygon points="70,18 76,26 70,34 64,26" fill={pal.borderHex} fillOpacity="0.85" />
            <polygon points="70,166 76,174 70,182 64,174" fill={pal.borderHex} fillOpacity="0.85" />
          </>
        )}

        {/* Curved Metallic Text "BUSINESS TIME" */}
        <text
          fill={`url(#gold_${arcId})`}
          fontSize="10.2"
          fontWeight="800"
          letterSpacing="2.3"
          fontFamily="Kanit, Prompt, serif"
        >
          <textPath href={`#textArcTop_${arcId}`} startOffset="50%" textAnchor="middle">
            BUSINESS TIME
          </textPath>
        </text>

        <text
          fill={pal.gradStart}
          fillOpacity="0.82"
          fontSize="6.6"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="Kanit, Prompt, serif"
        >
          <textPath href={`#textArcBot_${arcId}`} startOffset="50%" textAnchor="middle">
            {pal.motto}
          </textPath>
        </text>

        {/* Central Pocket-Watch Clock Dial */}
        <circle
          cx="70"
          cy="100"
          r="30"
          fill={pal.dialFill}
          stroke={`url(#gold_${arcId})`}
          strokeWidth="2.2"
        />
        <circle
          cx="70"
          cy="100"
          r="25"
          stroke={isChristmas ? '#FDE047' : lineHex}
          strokeOpacity={isChristmas ? '0.88' : '0.5'}
          strokeWidth="1"
          strokeDasharray="2 3"
        />

        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const isQuarter = i % 3 === 0;
          const r1 = isQuarter ? 18.5 : 20.5;
          const r2 = 23.5;
          return (
            <line
              key={i}
              x1={70 + r1 * Math.sin(angle)}
              y1={100 - r1 * Math.cos(angle)}
              x2={70 + r2 * Math.sin(angle)}
              y2={100 - r2 * Math.cos(angle)}
              stroke={pal.gradStart}
              strokeWidth={isQuarter ? '2' : '1.1'}
              strokeLinecap="round"
            />
          );
        })}

        <line
          x1="70"
          y1="100"
          x2="58"
          y2="91"
          stroke={pal.gradStart}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <line
          x1="70"
          y1="100"
          x2="84"
          y2="87"
          stroke={pal.gradMid}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="70" cy="100" r="3" fill={pal.gradStart} stroke={pal.dialFill} strokeWidth="1" />
      </svg>
    </div>
  );
};
