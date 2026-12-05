import React from 'react';
import { useTheme } from '../theme';

/**
 * Bespoke luxury tabletop decorations, corner filigree, engraved felt watermarks,
 * and subtle ambient animations unique to each of the 6 table themes.
 * Always pointer-events-none and layered behind seats/cards so gameplay stays crisp.
 */
export const TableDecorations: React.FC = () => {
  const { themeId } = useTheme();

  switch (themeId) {
    case 'wallstreet_vip':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Warm Overhead Chandelier Ambient Beam */}
          <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_55%_90%_at_50%_0%,rgba(245,215,110,0.22),transparent_78%)]" />

          {/* 4 Ornate Art Deco Golden Sunburst Corners */}
          {[
            'top-2.5 left-2.5',
            'top-2.5 right-2.5 -scale-x-100',
            'bottom-2.5 left-2.5 -scale-y-100',
            'bottom-2.5 right-2.5 -scale-x-100 -scale-y-100',
          ].map((pos, idx) => (
            <svg
              key={idx}
              viewBox="0 0 130 130"
              className={`absolute ${pos} w-20 h-20 sm:w-32 sm:h-32 opacity-55`}
              fill="none"
            >
              <path d="M8 92 V20 Q8 8 20 8 H92" stroke="#D4AF37" strokeWidth="2.2" />
              <path d="M16 74 V24 Q16 16 24 16 H74" stroke="#F5D76E" strokeWidth="1.2" />
              <path d="M16 16 L54 54 M16 16 L68 32 M16 16 L32 68 M16 16 L46 22 M16 16 L22 46" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.65" />
              <polygon points="16,16 30,16 16,30" fill="#F5D76E" fillOpacity="0.6" />
              <circle cx="34" cy="34" r="2.2" fill="#FFF0B3" />
            </svg>
          ))}

          {/* Vintage 1929 Stock Ticker Brass Plaques (Top-Left & Top-Right) */}
          <div className="hidden sm:flex absolute top-4 left-12 items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C0E07]/85 border border-[#D4AF37]/55 text-[9.5px] font-mono font-bold text-emerald-300 shadow">
            <span>▲ GOLD</span>
            <span className="text-[#FFF0B3]">+12.4%</span>
          </div>
          <div className="hidden sm:flex absolute top-4 right-12 items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C0E07]/85 border border-[#D4AF37]/55 text-[9.5px] font-mono font-bold text-rose-300 shadow">
            <span>▼ BANK</span>
            <span className="text-rose-200">-99.0%</span>
          </div>

          {/* Floating Gold Dust Motes in Chandelier Light */}
          {[
            { left: '22%', bottom: '18%', delay: '0s', dur: '8.5s' },
            { left: '44%', bottom: '28%', delay: '2.2s', dur: '10s' },
            { left: '66%', bottom: '22%', delay: '1.1s', dur: '9s' },
            { left: '78%', bottom: '32%', delay: '3.6s', dur: '11s' },
            { left: '34%', bottom: '12%', delay: '4.5s', dur: '9.5s' },
          ].map((m, idx) => (
            <span
              key={idx}
              style={{
                left: m.left,
                bottom: m.bottom,
                animationDelay: m.delay,
                animationDuration: m.dur,
              }}
              className="animate-gold-dust absolute w-1.5 h-1.5 rounded-full bg-[#FFF0B3] shadow-[0_0_8px_#F5D76E]"
            />
          ))}

          {/* Bottom-Left Prop: Crystal Whiskey Glass on the Rocks + Brass Ashtray & Cigar with Drifting Smoke */}
          <div className="hidden sm:block absolute bottom-3 left-6 w-40 h-24 opacity-85 drop-shadow-[0_10px_18px_rgba(0,0,0,0.75)]">
            {/* Gentle rising cigar smoke wisps */}
            <span
              style={{ left: '104px', bottom: '40px', animationDelay: '0s' }}
              className="animate-cigar-smoke absolute w-4 h-4 rounded-full bg-slate-200/35 blur-[3px]"
            />
            <span
              style={{ left: '108px', bottom: '42px', animationDelay: '2.4s' }}
              className="animate-cigar-smoke absolute w-5 h-5 rounded-full bg-slate-100/25 blur-[4px]"
            />
            <svg viewBox="0 0 170 100" className="w-full h-full" fill="none">
              {/* Crystal Whiskey Tumbler */}
              <ellipse cx="42" cy="84" rx="22" ry="7" fill="#041510" fillOpacity="0.65" />
              <path d="M22 36 L26 80 Q42 87 58 80 L62 36 Z" fill="#1E293B" fillOpacity="0.35" stroke="#E2E8F0" strokeOpacity="0.65" strokeWidth="1.6" />
              {/* Amber Whiskey Liquid */}
              <path d="M25 56 L27 78 Q42 84 57 78 L59 56 Z" fill="url(#whiskeyAmber)" />
              <ellipse cx="42" cy="56" rx="17" ry="4.5" fill="#F59E0B" fillOpacity="0.8" />
              {/* Ice Cube */}
              <rect x="33" y="48" width="14" height="12" rx="2.5" transform="rotate(11 40 54)" fill="#F8FAFC" fillOpacity="0.55" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1" />
              {/* Glass Rim */}
              <ellipse cx="42" cy="36" rx="20" ry="5" fill="none" stroke="#F8FAFC" strokeOpacity="0.7" strokeWidth="1.5" />

              {/* Brass Ashtray + Cuban Cigar */}
              <ellipse cx="114" cy="79" rx="34" ry="12" fill="#5A3908" stroke="#F5D76E" strokeWidth="1.8" />
              <ellipse cx="114" cy="77" rx="26" ry="8.5" fill="#2A1608" stroke="#D4AF37" strokeWidth="1.1" />
              {/* Cuban Cigar */}
              <g transform="rotate(-16 112 72)">
                <rect x="86" y="67" width="46" height="9" rx="4" fill="#5C2D16" stroke="#3B180A" strokeWidth="1.2" />
                {/* Gold Cigar Band */}
                <rect x="97" y="67" width="8" height="9" fill="#D4AF37" stroke="#FFF0B3" strokeWidth="0.8" />
                {/* Glowing Red Ember Tip */}
                <ellipse cx="131" cy="71.5" rx="3.2" ry="4.2" fill="#9CA3AF" />
                <circle cx="129.5" cy="71.5" r="2.2" fill="#F97316" />
              </g>
              <defs>
                <linearGradient id="whiskeyAmber" x1="42" y1="54" x2="42" y2="84" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#D97706" stopOpacity="0.92" />
                  <stop offset="1" stopColor="#78350F" stopOpacity="0.95" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Bottom-Right Prop: Tall Gold Poker Chip Stacks + Open Brass Pocket Watch + Gold Bullion */}
          <svg
            viewBox="0 0 175 100"
            className="hidden sm:block absolute bottom-3 right-6 w-40 h-24 opacity-85 drop-shadow-[0_10px_18px_rgba(0,0,0,0.75)]"
            fill="none"
          >
            {/* Open Brass Pocket Watch */}
            <circle cx="42" cy="68" r="19" fill="#1F1006" stroke="#F5D76E" strokeWidth="2.4" />
            <circle cx="42" cy="68" r="14.5" fill="#F6EFE2" stroke="#B47B14" strokeWidth="1" />
            <line x1="42" y1="68" x2="36" y2="62" stroke="#1A110B" strokeWidth="2" strokeLinecap="round" />
            <line x1="42" y1="68" x2="49" y2="60" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="42" cy="68" r="2" fill="#B47B14" />
            {/* Watch Crown & Chain */}
            <rect x="39" y="45" width="6" height="4" rx="1" fill="#D4AF37" />
            <circle cx="42" cy="42" r="4" stroke="#F5D76E" strokeWidth="1.5" />

            {/* Stacked Gold & Obsidian Chips */}
            {[78, 72, 66, 60, 54].map((cy, i) => (
              <ellipse
                key={cy}
                cx="96"
                cy={cy}
                rx="18"
                ry="6.5"
                fill={i % 2 === 0 ? '#B47B14' : '#D4AF37'}
                stroke="#FFF0B3"
                strokeWidth="1.2"
              />
            ))}
            <ellipse cx="96" cy="54" rx="13" ry="4.5" fill="#3B1E08" stroke="#F5D76E" strokeWidth="1" strokeDasharray="3 2" />

            {/* 999.9 Gold Bullion Bar */}
            <polygon points="116,84 127,68 162,68 170,84" fill="#9A670F" stroke="#FFF0B3" strokeWidth="1.3" />
            <polygon points="124,70 132,59 156,59 164,70" fill="#F5D76E" stroke="#78350F" strokeWidth="1.1" />
            <text x="144" y="67" textAnchor="middle" fill="#451A03" fontSize="6" fontWeight="900">999.9</text>
          </svg>

          {/* Engraved Luxury Gold Felt Watermark */}
          <div className="absolute bottom-2 inset-x-0 text-center text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.38em] text-[#F5D76E]/35 uppercase">
            ✦ THE GREAT BANKRUPTCY • WALL ST. 1929 ✦
          </div>
        </div>
      );

    case 'crimson_royale':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Ruby & Gold Chandelier Spotlight */}
          <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_58%_90%_at_50%_0%,rgba(255,215,120,0.22),rgba(220,38,38,0.12)_48%,transparent_80%)]" />

          {/* Curved Golden Casino Royale Baccarat / High Stakes Betting Arc */}
          <svg
            viewBox="0 0 900 500"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full opacity-35"
            fill="none"
          >
            <defs>
              <path id="royaleArc" d="M 160 365 Q 450 455 740 365" />
            </defs>
            <path d="M 130 355 Q 450 465 770 355" stroke="#F5C542" strokeWidth="2" />
            <path d="M 145 348 Q 450 452 755 348" stroke="#FFE28A" strokeWidth="1" strokeDasharray="6 4" />
            <text
              fill="#FFE28A"
              fontSize="13"
              fontWeight="800"
              letterSpacing="5"
              fontFamily="Kanit, Prompt, serif"
            >
              <textPath href="#royaleArc" startOffset="50%" textAnchor="middle">
                HIGH STAKES VIP • BANKRUPTCY PAYS 2 TO 1
              </textPath>
            </text>
          </svg>

          {/* Ornate Royal Gold Diamond Corners (4 Corners) */}
          {[
            'top-2.5 left-2.5',
            'top-2.5 right-2.5 -scale-x-100',
            'bottom-2.5 left-2.5 -scale-y-100',
            'bottom-2.5 right-2.5 -scale-x-100 -scale-y-100',
          ].map((pos, idx) => (
            <svg
              key={idx}
              viewBox="0 0 120 120"
              className={`absolute ${pos} w-20 h-20 sm:w-28 sm:h-28 opacity-55`}
              fill="none"
            >
              <path d="M10 82 Q10 10 82 10" stroke="#F5C542" strokeWidth="2.4" />
              <path d="M18 64 Q18 18 64 18" stroke="#FFE28A" strokeWidth="1.2" strokeDasharray="4 3" />
              <polygon points="24,24 33,15 42,24 33,33" fill="#F5C542" fillOpacity="0.75" />
              <polygon points="29,24 33,20 37,24 33,28" fill="#FFF8DC" />
            </svg>
          ))}

          {/* Embossed Gold Casino Suits (♠ ♥ ♦ ♣) */}
          <div className="absolute top-10 left-12 sm:left-24 text-4xl sm:text-6xl text-[#F5C542]/[0.11] select-none font-serif">
            ♠
          </div>
          <div className="absolute top-10 right-12 sm:right-24 text-4xl sm:text-6xl text-[#F5C542]/[0.11] select-none font-serif">
            ♥
          </div>
          <div className="absolute bottom-14 left-16 sm:left-32 text-4xl sm:text-6xl text-[#F5C542]/[0.11] select-none font-serif">
            ♣
          </div>
          <div className="absolute bottom-14 right-16 sm:right-32 text-4xl sm:text-6xl text-[#F5C542]/[0.11] select-none font-serif">
            ♦
          </div>

          {/* Twinkling Luxury Diamond Glints */}
          {[
            { top: '16%', left: '26%', delay: '0s' },
            { top: '20%', right: '26%', delay: '1.1s' },
            { bottom: '28%', left: '18%', delay: '2.2s' },
            { bottom: '28%', right: '18%', delay: '0.7s' },
          ].map((g, i) => (
            <span
              key={i}
              style={{ ...g, animationDelay: g.delay }}
              className="animate-diamond-glint absolute text-[#FFE28A] text-xs select-none"
            >
              ✦
            </span>
          ))}

          {/* Bottom-Left Prop: Tall 3-Color Monte Carlo Chip Stacks + Twin Translucent Red Casino Dice */}
          <svg
            viewBox="0 0 185 100"
            className="hidden sm:block absolute bottom-3 left-6 w-44 h-24 opacity-90 drop-shadow-[0_10px_18px_rgba(0,0,0,0.8)]"
            fill="none"
          >
            {/* Black & Gold 100 Stack */}
            {[82, 75, 68, 61, 54].map((cy) => (
              <ellipse key={cy} cx="32" cy={cy} rx="18" ry="6.5" fill="#111827" stroke="#F5C542" strokeWidth="1.4" />
            ))}
            <ellipse cx="32" cy="54" rx="12" ry="4.2" fill="#1F2937" stroke="#FFE28A" strokeWidth="1" strokeDasharray="3 2" />

            {/* Crimson 500 Stack */}
            {[85, 78, 71, 64].map((cy) => (
              <ellipse key={cy} cx="72" cy={cy} rx="18" ry="6.5" fill="#B91C1C" stroke="#FFF4C2" strokeWidth="1.4" />
            ))}
            <ellipse cx="72" cy="64" rx="12" ry="4.2" fill="#7F1D1D" stroke="#F5C542" strokeWidth="1" strokeDasharray="3 2" />

            {/* Gold 1000 Stack */}
            {[86, 79, 72].map((cy) => (
              <ellipse key={cy} cx="110" cy={cy} rx="16" ry="6" fill="#D4AF37" stroke="#FFF8DC" strokeWidth="1.3" />
            ))}

            {/* Twin Red Translucent Casino Dice */}
            <g transform="translate(132, 58) rotate(-12)">
              <rect x="0" y="0" width="22" height="22" rx="4" fill="#DC2626" fillOpacity="0.92" stroke="#FCA5A5" strokeWidth="1.4" />
              <circle cx="6" cy="6" r="2" fill="#FFF8DC" />
              <circle cx="16" cy="6" r="2" fill="#FFF8DC" />
              <circle cx="11" cy="11" r="2" fill="#FFF8DC" />
              <circle cx="6" cy="16" r="2" fill="#FFF8DC" />
              <circle cx="16" cy="16" r="2" fill="#FFF8DC" />
            </g>
            <g transform="translate(154, 67) rotate(18)">
              <rect x="0" y="0" width="20" height="20" rx="4" fill="#991B1B" fillOpacity="0.95" stroke="#FCA5A5" strokeWidth="1.3" />
              <circle cx="6" cy="6" r="1.8" fill="#FFF8DC" />
              <circle cx="14" cy="14" r="1.8" fill="#FFF8DC" />
            </g>
          </svg>

          {/* Bottom-Right Prop: 007 Martini Glass with Olive + Golden "DEALER" Puck */}
          <svg
            viewBox="0 0 175 100"
            className="hidden sm:block absolute bottom-3 right-6 w-40 h-24 opacity-90 drop-shadow-[0_10px_18px_rgba(0,0,0,0.8)]"
            fill="none"
          >
            {/* Golden DEALER Puck */}
            <ellipse cx="48" cy="76" rx="26" ry="11" fill="#8C5D0E" stroke="#FFF4C2" strokeWidth="1.8" />
            <ellipse cx="48" cy="72" rx="26" ry="11" fill="url(#dealerGold)" stroke="#FFF8DC" strokeWidth="1.5" />
            <text x="48" y="75.5" textAnchor="middle" fill="#2A1405" fontSize="9.5" fontWeight="900" letterSpacing="1">
              DEALER
            </text>

            {/* 007 Martini Glass */}
            <polygon points="104,26 154,26 129,57" fill="#E2E8F0" fillOpacity="0.22" stroke="#F8FAFC" strokeOpacity="0.75" strokeWidth="1.6" />
            <polygon points="111,34 147,34 129,55" fill="#FDE68A" fillOpacity="0.35" />
            <line x1="129" y1="57" x2="129" y2="83" stroke="#F8FAFC" strokeOpacity="0.75" strokeWidth="2.2" />
            <ellipse cx="129" cy="84" rx="16" ry="4.5" fill="#F8FAFC" fillOpacity="0.45" stroke="#FFF8DC" strokeWidth="1.2" />
            {/* Olive on Gold Cocktail Pick */}
            <line x1="120" y1="45" x2="144" y2="18" stroke="#F5C542" strokeWidth="1.6" strokeLinecap="round" />
            <ellipse cx="131" cy="33" rx="5.5" ry="4" transform="rotate(-35 131 33)" fill="#65A30D" stroke="#BEF264" strokeWidth="1" />
            <circle cx="133" cy="31" r="1.4" fill="#DC2626" />
            <defs>
              <linearGradient id="dealerGold" x1="22" y1="62" x2="74" y2="82" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFF4C2" />
                <stop offset="0.5" stopColor="#F5C542" />
                <stop offset="1" stopColor="#B8860B" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute bottom-2 inset-x-0 text-center text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.36em] text-[#F5C542]/40 uppercase">
            ♠ ♥ CASINO ROYALE • MONTE CARLO VIP ♦ ♣
          </div>
        </div>
      );

    case 'obsidian_marble':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Sweeping Kintsugi Golden Marble Veins */}
          <svg
            viewBox="0 0 1000 560"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full opacity-35"
            fill="none"
          >
            <path
              d="M-20 110 C180 140 260 260 440 290 C640 320 760 190 1030 230"
              stroke="url(#kintsugi1)"
              strokeWidth="2.2"
            />
            <path
              d="M120 580 C280 430 390 420 560 350 C720 280 840 90 960 -20"
              stroke="url(#kintsugi1)"
              strokeWidth="1.5"
              strokeOpacity="0.7"
            />
            <path
              d="M-10 420 C190 380 340 480 510 470 C700 460 850 380 1020 430"
              stroke="#FFFFFF"
              strokeOpacity="0.14"
              strokeWidth="1.2"
            />
            <defs>
              <linearGradient id="kintsugi1" x1="0" y1="0" x2="1000" y2="560" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E5C158" stopOpacity="0.2" />
                <stop offset="45%" stopColor="#FFF0B3" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#B8860B" stopOpacity="0.25" />
              </linearGradient>
            </defs>
          </svg>

          {/* Stacked 999.9 Gold Bullion Bars on Lower Corners */}
          <svg
            viewBox="0 0 120 70"
            className="hidden sm:block absolute bottom-4 left-7 w-28 h-16 opacity-65"
            fill="none"
          >
            <polygon points="10,58 22,42 74,42 86,58" fill="#A67C1E" stroke="#FFF0B3" strokeWidth="1.3" />
            <polygon points="24,45 34,32 76,32 86,45" fill="#E5C158" stroke="#FFF8DC" strokeWidth="1.2" />
            <text x="55" y="42" textAnchor="middle" fill="#1F1606" fontSize="6.5" fontWeight="900">GOLD 999.9</text>
          </svg>
          <svg
            viewBox="0 0 120 70"
            className="hidden sm:block absolute bottom-4 right-7 w-28 h-16 opacity-65 -scale-x-100"
            fill="none"
          >
            <polygon points="10,58 22,42 74,42 86,58" fill="#A67C1E" stroke="#FFF0B3" strokeWidth="1.3" />
            <polygon points="24,45 34,32 76,32 86,45" fill="#E5C158" stroke="#FFF8DC" strokeWidth="1.2" />
          </svg>

          <div className="absolute bottom-2 inset-x-0 text-center text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.4em] text-[#E5C158]/35 uppercase">
            🏛️ SOVEREIGN TYCOON BOARDROOM 🏛️
          </div>
        </div>
      );

    case 'cyberpunk_2099':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Animated Neon Hologram Scanline */}
          <div className="animate-cyber-scan absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-cyan-400/[0.08] to-transparent" />

          {/* Background Holographic Candlestick Chart */}
          <svg
            viewBox="0 0 800 320"
            preserveAspectRatio="none"
            className="absolute inset-x-8 bottom-8 h-36 sm:h-48 w-[calc(100%-64px)] opacity-25"
            fill="none"
          >
            <path
              d="M0 240 L65 210 L130 230 L210 150 L280 175 L360 110 L440 165 L520 95 L600 140 L690 70 L760 125 L800 90"
              stroke="#22D3EE"
              strokeWidth="2.5"
            />
            <path
              d="M0 265 L90 245 L170 260 L260 205 L350 220 L430 185 L540 215 L640 160 L740 190 L800 155"
              stroke="#E879F9"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />
          </svg>

          {/* 4 Neon HUD Corner Brackets + Telemetry Readouts */}
          <div className="absolute top-3 left-5 text-[9px] font-mono font-bold text-cyan-300/65 tracking-widest border-l-2 border-t-2 border-cyan-400/70 pl-2 pt-1">
            SYS.ONLINE // NYSE-2099
          </div>
          <div className="absolute top-3 right-5 text-[9px] font-mono font-bold text-fuchsia-300/65 tracking-widest border-r-2 border-t-2 border-fuchsia-400/70 pr-2 pt-1">
            RISK.INDEX: 99.8%
          </div>
          <div className="hidden sm:block absolute bottom-3 left-6 text-[9px] font-mono text-cyan-300/50 border-l-2 border-b-2 border-cyan-400/60 pl-2 pb-1">
            GRID.LINK: ENCRYPTED
          </div>
          <div className="hidden sm:block absolute bottom-3 right-6 text-[9px] font-mono text-fuchsia-300/50 border-r-2 border-b-2 border-fuchsia-400/60 pr-2 pb-1">
            DECK.HASH: 0x124F
          </div>

          <div className="absolute bottom-2 inset-x-0 text-center text-[9.5px] font-mono font-bold tracking-[0.35em] text-cyan-300/35 uppercase">
            ⚡ NEO-WALL STREET EXCHANGE 2099 ⚡
          </div>
        </div>
      );

    case 'sakura_yakuza':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Subtle Golden Seigaiha (Japanese Wave) Arc Along Bottom */}
          <svg
            viewBox="0 0 600 90"
            preserveAspectRatio="xMidYMax slice"
            className="absolute bottom-0 inset-x-0 w-full h-16 opacity-20"
            fill="none"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <g key={i} transform={`translate(${i * 54 - 10}, 65)`} stroke="#F9A8D4" strokeWidth="1.2">
                <circle cx="27" cy="25" r="24" />
                <circle cx="27" cy="25" r="16" stroke="#D4AF37" />
                <circle cx="27" cy="25" r="8" />
              </g>
            ))}
          </svg>

          {/* Cherry Blossom Branch Top-Left */}
          <svg
            viewBox="0 0 220 140"
            className="absolute -top-2 -left-2 w-40 sm:w-56 opacity-70"
            fill="none"
          >
            <path d="M-10 25 Q60 22 115 58 Q155 82 200 72" stroke="#4A1D2C" strokeWidth="5" strokeLinecap="round" />
            <path d="M70 36 Q100 18 145 20" stroke="#4A1D2C" strokeWidth="3" strokeLinecap="round" />
            {[
              [42, 26, 1],
              [92, 42, 0.9],
              [136, 22, 0.8],
              [155, 72, 1.05],
              [192, 70, 0.75],
            ].map(([cx, cy, s], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy}) scale(${s})`}>
                {[0, 72, 144, 216, 288].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  return (
                    <ellipse
                      key={deg}
                      cx={Math.sin(rad) * 7}
                      cy={-Math.cos(rad) * 7}
                      rx="4.2"
                      ry="6.5"
                      transform={`rotate(${deg} ${Math.sin(rad) * 7} ${-Math.cos(rad) * 7})`}
                      fill="#F9A8D4"
                      fillOpacity="0.88"
                    />
                  );
                })}
                <circle cx="0" cy="0" r="3" fill="#FDE047" />
              </g>
            ))}
          </svg>

          {/* Cherry Blossom Branch Top-Right */}
          <svg
            viewBox="0 0 220 140"
            className="absolute -top-2 -right-2 w-40 sm:w-56 opacity-65 -scale-x-100"
            fill="none"
          >
            <path d="M-10 25 Q60 22 115 58 Q155 82 200 72" stroke="#4A1D2C" strokeWidth="5" strokeLinecap="round" />
            {[
              [48, 28, 0.95],
              [102, 48, 0.85],
              [162, 74, 0.9],
            ].map(([cx, cy, s], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy}) scale(${s})`}>
                {[0, 72, 144, 216, 288].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  return (
                    <ellipse
                      key={deg}
                      cx={Math.sin(rad) * 7}
                      cy={-Math.cos(rad) * 7}
                      rx="4.2"
                      ry="6.5"
                      transform={`rotate(${deg} ${Math.sin(rad) * 7} ${-Math.cos(rad) * 7})`}
                      fill="#F472B6"
                      fillOpacity="0.85"
                    />
                  );
                })}
                <circle cx="0" cy="0" r="3" fill="#FDE047" />
              </g>
            ))}
          </svg>

          {/* Gently Drifting Animated Sakura Petals */}
          {[
            { left: '12%', delay: '0s', dur: '11s' },
            { left: '34%', delay: '2.5s', dur: '13s' },
            { left: '62%', delay: '1.2s', dur: '10s' },
            { left: '84%', delay: '4s', dur: '12s' },
            { left: '48%', delay: '5.5s', dur: '14s' },
          ].map((p, idx) => (
            <span
              key={idx}
              style={{
                left: p.left,
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
              className="animate-petal-fall absolute -top-4 w-3 h-2 rounded-full bg-gradient-to-br from-pink-200 to-pink-400 opacity-70 shadow-sm"
            />
          ))}

          <div className="absolute bottom-2 inset-x-0 text-center text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.35em] text-pink-200/35 uppercase">
            🌸 東京 VIP • SAKURA YAKUZA LOUNGE 🌸
          </div>
        </div>
      );

    case 'christmas_gala':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Twinkling Warm Gold & Ruby Fairy String Lights Across Upper Rim */}
          <div className="absolute top-1.5 inset-x-8 flex items-center justify-between opacity-85">
            {Array.from({ length: 15 }).map((_, i) => {
              const colors = [
                'bg-yellow-300 shadow-[0_0_10px_#FDE047]',
                'bg-red-400 shadow-[0_0_10px_#F87171]',
                'bg-amber-200 shadow-[0_0_10px_#FEF08A]',
                'bg-emerald-300 shadow-[0_0_10px_#6EE7B7]',
              ];
              return (
                <span
                  key={i}
                  style={{ animationDelay: `${(i % 4) * 0.45}s` }}
                  className={`w-2 h-2 rounded-full animate-twinkle ${colors[i % colors.length]}`}
                />
              );
            })}
          </div>

          {/* Evergreen Pine & Holly Berry Garland Top-Left */}
          <svg
            viewBox="0 0 180 120"
            className="absolute -top-1 -left-1 w-32 sm:w-44 opacity-80"
            fill="none"
          >
            <path d="M0 16 Q65 10 135 45" stroke="#14532D" strokeWidth="14" strokeLinecap="round" />
            <path d="M10 24 Q60 18 125 48" stroke="#166534" strokeWidth="8" strokeLinecap="round" strokeDasharray="8 6" />
            <path d="M18 18 Q65 20 118 42" stroke="#D4AF37" strokeWidth="2.5" strokeDasharray="6 5" />
            {/* Holly Berries */}
            <circle cx="38" cy="22" r="4.5" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1" />
            <circle cx="46" cy="27" r="4.5" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1" />
            <circle cx="42" cy="16" r="4" fill="#B91C1C" />
            <circle cx="96" cy="36" r="4.5" fill="#FDE047" stroke="#FFFBEB" strokeWidth="1" />
          </svg>

          {/* Evergreen Pine & Holly Berry Garland Top-Right */}
          <svg
            viewBox="0 0 180 120"
            className="absolute -top-1 -right-1 w-32 sm:w-44 opacity-80 -scale-x-100"
            fill="none"
          >
            <path d="M0 16 Q65 10 135 45" stroke="#14532D" strokeWidth="14" strokeLinecap="round" />
            <path d="M10 24 Q60 18 125 48" stroke="#166534" strokeWidth="8" strokeLinecap="round" strokeDasharray="8 6" />
            <path d="M18 18 Q65 20 118 42" stroke="#D4AF37" strokeWidth="2.5" strokeDasharray="6 5" />
            <circle cx="38" cy="22" r="4.5" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1" />
            <circle cx="46" cy="27" r="4.5" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1" />
            <circle cx="96" cy="36" r="4.5" fill="#FDE047" stroke="#FFFBEB" strokeWidth="1" />
          </svg>

          {/* Gently Falling Delicate Snowflakes */}
          {[
            { left: '8%', delay: '0s', dur: '10s', size: 'text-sm' },
            { left: '22%', delay: '2s', dur: '13s', size: 'text-xs' },
            { left: '38%', delay: '4.5s', dur: '11s', size: 'text-sm' },
            { left: '56%', delay: '1s', dur: '14s', size: 'text-xs' },
            { left: '74%', delay: '3.2s', dur: '10.5s', size: 'text-sm' },
            { left: '90%', delay: '5s', dur: '12.5s', size: 'text-xs' },
          ].map((f, idx) => (
            <span
              key={idx}
              style={{
                left: f.left,
                animationDelay: f.delay,
                animationDuration: f.dur,
              }}
              className={`animate-snow-fall absolute -top-5 text-white/60 select-none ${f.size}`}
            >
              ❄
            </span>
          ))}

          <div className="absolute bottom-2 inset-x-0 text-center text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.35em] text-yellow-200/40 uppercase">
            🎄 MERRY BANKRUPTCY • CHRISTMAS VIP GALA ❄️
          </div>
        </div>
      );
  }
};
