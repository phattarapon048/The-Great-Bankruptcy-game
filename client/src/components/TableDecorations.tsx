import React from 'react';
import { useTheme } from '../theme';

/**
 * Bespoke luxury tabletop decorations visible across ALL viewport sizes
 * (mobile & desktop), including:
 * - Wall Street VIP: Crystal whiskey, smoking cigar, brass watch, gold chips, dust motes
 * - Crimson Casino Royale: Baccarat gold arc, 3-color chips, red dice, 007 martini, DEALER puck
 * - Obsidian Marble: Kintsugi gold marble veins & 999.9 gold bullion bars
 * - Cyberpunk 2099: Pure Sci-Fi Tech (rotating holographic HUD rings + PCB circuits, ZERO stock lines!)
 * - Sakura Yakuza: Cherry blossom branches, drifting petals & golden Seigaiha waves
 * - Christmas VIP Gala: Flying Santa Claus & Reindeer sleigh, pine garlands, fairy lights & snow!
 */
export const TableDecorations: React.FC = () => {
  const { themeId } = useTheme();

  switch (themeId) {
    case 'wallstreet_vip':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_55%_90%_at_50%_0%,rgba(245,215,110,0.22),transparent_78%)]" />

          {/* 4 Ornate Art Deco Golden Sunburst Corners */}
          {[
            'top-2 left-2',
            'top-2 right-2 -scale-x-100',
            'bottom-2 left-2 -scale-y-100',
            'bottom-2 right-2 -scale-x-100 -scale-y-100',
          ].map((pos, idx) => (
            <svg
              key={idx}
              viewBox="0 0 130 130"
              className={`absolute ${pos} w-16 h-16 sm:w-32 sm:h-32 opacity-60`}
              fill="none"
            >
              <path d="M8 92 V20 Q8 8 20 8 H92" stroke="#D4AF37" strokeWidth="2.2" />
              <path d="M16 74 V24 Q16 16 24 16 H74" stroke="#F5D76E" strokeWidth="1.2" />
              <path d="M16 16 L54 54 M16 16 L68 32 M16 16 L32 68" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.65" />
              <polygon points="16,16 30,16 16,30" fill="#F5D76E" fillOpacity="0.6" />
              <circle cx="34" cy="34" r="2.2" fill="#FFF0B3" />
            </svg>
          ))}

          {/* Vintage 1929 Ticker Brass Plaques */}
          <div className="flex absolute top-3 left-8 sm:left-12 items-center gap-1 px-2 py-0.5 rounded-full bg-[#1C0E07]/90 border border-[#D4AF37]/65 text-[8.5px] sm:text-[9.5px] font-mono font-bold text-emerald-300 shadow">
            <span>▲ GOLD</span>
            <span className="text-[#FFF0B3]">+12.4%</span>
          </div>
          <div className="flex absolute top-3 right-8 sm:right-12 items-center gap-1 px-2 py-0.5 rounded-full bg-[#1C0E07]/90 border border-[#D4AF37]/65 text-[8.5px] sm:text-[9.5px] font-mono font-bold text-rose-300 shadow">
            <span>▼ BANK</span>
            <span className="text-rose-200">-99.0%</span>
          </div>

          {/* Floating Gold Dust Motes */}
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

          {/* Bottom-Left Prop (Visible on ALL screens): Crystal Whiskey Glass + Brass Ashtray & Cigar with Smoke */}
          <div className="block absolute bottom-2 left-3 sm:bottom-3 sm:left-6 w-28 h-16 sm:w-44 sm:h-24 opacity-95 drop-shadow-[0_10px_18px_rgba(0,0,0,0.8)]">
            <span
              style={{ left: '64%', bottom: '42%', animationDelay: '0s' }}
              className="animate-cigar-smoke absolute w-3.5 h-3.5 rounded-full bg-slate-200/40 blur-[3px]"
            />
            <span
              style={{ left: '67%', bottom: '45%', animationDelay: '2.4s' }}
              className="animate-cigar-smoke absolute w-4 h-4 rounded-full bg-slate-100/30 blur-[4px]"
            />
            <svg viewBox="0 0 170 100" className="w-full h-full" fill="none">
              <ellipse cx="42" cy="84" rx="22" ry="7" fill="#041510" fillOpacity="0.7" />
              <path d="M22 36 L26 80 Q42 87 58 80 L62 36 Z" fill="#1E293B" fillOpacity="0.4" stroke="#F8FAFC" strokeOpacity="0.75" strokeWidth="1.8" />
              <path d="M25 56 L27 78 Q42 84 57 78 L59 56 Z" fill="url(#whiskeyAmber)" />
              <ellipse cx="42" cy="56" rx="17" ry="4.5" fill="#F59E0B" fillOpacity="0.88" />
              <rect x="33" y="48" width="14" height="12" rx="2.5" transform="rotate(11 40 54)" fill="#F8FAFC" fillOpacity="0.65" stroke="#FFFFFF" strokeWidth="1.1" />
              <ellipse cx="42" cy="36" rx="20" ry="5" fill="none" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.6" />

              <ellipse cx="114" cy="79" rx="34" ry="12" fill="#6E460B" stroke="#FFF0B3" strokeWidth="1.8" />
              <ellipse cx="114" cy="77" rx="26" ry="8.5" fill="#2A1608" stroke="#D4AF37" strokeWidth="1.2" />
              <g transform="rotate(-16 112 72)">
                <rect x="86" y="67" width="46" height="9" rx="4" fill="#6D3418" stroke="#3B180A" strokeWidth="1.2" />
                <rect x="97" y="67" width="8" height="9" fill="#F5D76E" stroke="#FFF0B3" strokeWidth="0.9" />
                <ellipse cx="131" cy="71.5" rx="3.2" ry="4.2" fill="#CBD5E1" />
                <circle cx="129.5" cy="71.5" r="2.4" fill="#F97316" />
              </g>
              <defs>
                <linearGradient id="whiskeyAmber" x1="42" y1="54" x2="42" y2="84" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F59E0B" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#78350F" stopOpacity="0.98" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Bottom-Right Prop (Visible on ALL screens): Open Brass Pocket Watch + Gold Chips + Bullion */}
          <svg
            viewBox="0 0 175 100"
            className="block absolute bottom-2 right-3 sm:bottom-3 sm:right-6 w-28 h-16 sm:w-44 sm:h-24 opacity-95 drop-shadow-[0_10px_18px_rgba(0,0,0,0.8)]"
            fill="none"
          >
            <circle cx="42" cy="68" r="19" fill="#1F1006" stroke="#FFF0B3" strokeWidth="2.4" />
            <circle cx="42" cy="68" r="14.5" fill="#F6EFE2" stroke="#B47B14" strokeWidth="1" />
            <line x1="42" y1="68" x2="36" y2="62" stroke="#1A110B" strokeWidth="2" strokeLinecap="round" />
            <line x1="42" y1="68" x2="49" y2="60" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="42" cy="68" r="2" fill="#B47B14" />
            <rect x="39" y="45" width="6" height="4" rx="1" fill="#D4AF37" />
            <circle cx="42" cy="42" r="4" stroke="#F5D76E" strokeWidth="1.5" />

            {[78, 72, 66, 60, 54].map((cy, i) => (
              <ellipse
                key={cy}
                cx="96"
                cy={cy}
                rx="18"
                ry="6.5"
                fill={i % 2 === 0 ? '#B47B14' : '#F5D76E'}
                stroke="#FFF0B3"
                strokeWidth="1.2"
              />
            ))}
            <ellipse cx="96" cy="54" rx="13" ry="4.5" fill="#3B1E08" stroke="#F5D76E" strokeWidth="1" strokeDasharray="3 2" />

            <polygon points="116,84 127,68 162,68 170,84" fill="#B47B14" stroke="#FFF0B3" strokeWidth="1.4" />
            <polygon points="124,70 132,59 156,59 164,70" fill="#F5D76E" stroke="#78350F" strokeWidth="1.1" />
            <text x="144" y="67" textAnchor="middle" fill="#451A03" fontSize="6" fontWeight="900">999.9</text>
          </svg>

          <div className="absolute bottom-1.5 inset-x-0 text-center text-[9px] sm:text-[10.5px] font-bold tracking-[0.36em] text-[#F5D76E]/40 uppercase">
            ✦ THE GREAT BANKRUPTCY • WALL ST. 1929 ✦
          </div>
        </div>
      );

    case 'crimson_royale':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_58%_90%_at_50%_0%,rgba(255,215,120,0.24),rgba(220,38,38,0.14)_48%,transparent_80%)]" />

          {/* Curved Golden Casino Royale Betting Arc */}
          <svg
            viewBox="0 0 900 500"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full opacity-45"
            fill="none"
          >
            <defs>
              <path id="royaleArc" d="M 160 365 Q 450 455 740 365" />
            </defs>
            <path d="M 130 355 Q 450 465 770 355" stroke="#F5C542" strokeWidth="2.2" />
            <path d="M 145 348 Q 450 452 755 348" stroke="#FFE28A" strokeWidth="1.1" strokeDasharray="6 4" />
            <text
              fill="#FFE28A"
              fontSize="13.5"
              fontWeight="800"
              letterSpacing="5"
              fontFamily="Kanit, Prompt, serif"
            >
              <textPath href="#royaleArc" startOffset="50%" textAnchor="middle">
                HIGH STAKES VIP • BANKRUPTCY PAYS 2 TO 1
              </textPath>
            </text>
          </svg>

          {/* 4 Ornate Royal Gold Diamond Corners */}
          {[
            'top-2 left-2',
            'top-2 right-2 -scale-x-100',
            'bottom-2 left-2 -scale-y-100',
            'bottom-2 right-2 -scale-x-100 -scale-y-100',
          ].map((pos, idx) => (
            <svg
              key={idx}
              viewBox="0 0 120 120"
              className={`absolute ${pos} w-16 h-16 sm:w-28 sm:h-28 opacity-60`}
              fill="none"
            >
              <path d="M10 82 Q10 10 82 10" stroke="#F5C542" strokeWidth="2.4" />
              <path d="M18 64 Q18 18 64 18" stroke="#FFE28A" strokeWidth="1.2" strokeDasharray="4 3" />
              <polygon points="24,24 33,15 42,24 33,33" fill="#F5C542" fillOpacity="0.8" />
              <polygon points="29,24 33,20 37,24 33,28" fill="#FFF8DC" />
            </svg>
          ))}

          {/* Embossed Gold Casino Suits */}
          <div className="absolute top-10 left-10 sm:left-24 text-4xl sm:text-6xl text-[#F5C542]/[0.13] select-none font-serif">♠</div>
          <div className="absolute top-10 right-10 sm:right-24 text-4xl sm:text-6xl text-[#F5C542]/[0.13] select-none font-serif">♥</div>
          <div className="absolute bottom-14 left-12 sm:left-32 text-4xl sm:text-6xl text-[#F5C542]/[0.13] select-none font-serif">♣</div>
          <div className="absolute bottom-14 right-12 sm:right-32 text-4xl sm:text-6xl text-[#F5C542]/[0.13] select-none font-serif">♦</div>

          {/* Twinkling Diamond Glints */}
          {[
            { top: '16%', left: '26%', delay: '0s' },
            { top: '20%', right: '26%', delay: '1.1s' },
            { bottom: '28%', left: '18%', delay: '2.2s' },
            { bottom: '28%', right: '18%', delay: '0.7s' },
          ].map((g, i) => (
            <span
              key={i}
              style={{ ...g, animationDelay: g.delay }}
              className="animate-diamond-glint absolute text-[#FFE28A] text-sm select-none"
            >
              ✦
            </span>
          ))}

          {/* Bottom-Left Prop (Visible on ALL screens): 3-Color Monte Carlo Chip Stacks + Twin Red Casino Dice */}
          <svg
            viewBox="0 0 185 100"
            className="block absolute bottom-2 left-3 sm:bottom-3 sm:left-6 w-32 h-16 sm:w-44 sm:h-24 opacity-95 drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
            fill="none"
          >
            {[82, 75, 68, 61, 54].map((cy) => (
              <ellipse key={cy} cx="32" cy={cy} rx="18" ry="6.5" fill="#111827" stroke="#F5C542" strokeWidth="1.4" />
            ))}
            <ellipse cx="32" cy="54" rx="12" ry="4.2" fill="#1F2937" stroke="#FFE28A" strokeWidth="1" strokeDasharray="3 2" />
            {[85, 78, 71, 64].map((cy) => (
              <ellipse key={cy} cx="72" cy={cy} rx="18" ry="6.5" fill="#DC2626" stroke="#FFF4C2" strokeWidth="1.4" />
            ))}
            <ellipse cx="72" cy="64" rx="12" ry="4.2" fill="#7F1D1D" stroke="#F5C542" strokeWidth="1" strokeDasharray="3 2" />
            {[86, 79, 72].map((cy) => (
              <ellipse key={cy} cx="110" cy={cy} rx="16" ry="6" fill="#F5C542" stroke="#FFF8DC" strokeWidth="1.3" />
            ))}
            <g transform="translate(132, 56) rotate(-12)">
              <rect x="0" y="0" width="24" height="24" rx="4.5" fill="#EF4444" stroke="#FECACA" strokeWidth="1.5" />
              <circle cx="6.5" cy="6.5" r="2.2" fill="#FFFFFF" />
              <circle cx="17.5" cy="6.5" r="2.2" fill="#FFFFFF" />
              <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" />
              <circle cx="6.5" cy="17.5" r="2.2" fill="#FFFFFF" />
              <circle cx="17.5" cy="17.5" r="2.2" fill="#FFFFFF" />
            </g>
            <g transform="translate(154, 67) rotate(18)">
              <rect x="0" y="0" width="21" height="21" rx="4" fill="#B91C1C" stroke="#FECACA" strokeWidth="1.4" />
              <circle cx="6.5" cy="6.5" r="2" fill="#FFFFFF" />
              <circle cx="14.5" cy="14.5" r="2" fill="#FFFFFF" />
            </g>
          </svg>

          {/* Bottom-Right Prop (Visible on ALL screens): 007 Martini Glass + Golden DEALER Puck */}
          <svg
            viewBox="0 0 175 100"
            className="block absolute bottom-2 right-3 sm:bottom-3 sm:right-6 w-28 h-16 sm:w-44 sm:h-24 opacity-95 drop-shadow-[0_10px_18px_rgba(0,0,0,0.85)]"
            fill="none"
          >
            <ellipse cx="48" cy="76" rx="26" ry="11" fill="#8C5D0E" stroke="#FFF4C2" strokeWidth="1.8" />
            <ellipse cx="48" cy="72" rx="26" ry="11" fill="url(#dealerGold)" stroke="#FFF8DC" strokeWidth="1.6" />
            <text x="48" y="75.5" textAnchor="middle" fill="#2A1405" fontSize="9.5" fontWeight="900" letterSpacing="1">
              DEALER
            </text>
            <polygon points="104,24 156,24 130,57" fill="#E2E8F0" fillOpacity="0.26" stroke="#FFFFFF" strokeOpacity="0.82" strokeWidth="1.7" />
            <polygon points="111,33 149,33 130,55" fill="#FDE68A" fillOpacity="0.45" />
            <line x1="130" y1="57" x2="130" y2="83" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="2.2" />
            <ellipse cx="130" cy="84" rx="16" ry="4.5" fill="#FFFFFF" fillOpacity="0.5" stroke="#FFF8DC" strokeWidth="1.2" />
            <line x1="120" y1="45" x2="145" y2="16" stroke="#F5C542" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="132" cy="32" rx="6" ry="4.2" transform="rotate(-35 132 32)" fill="#65A30D" stroke="#BEF264" strokeWidth="1.1" />
            <circle cx="134" cy="30" r="1.5" fill="#DC2626" />
            <defs>
              <linearGradient id="dealerGold" x1="22" y1="62" x2="74" y2="82" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFF4C2" />
                <stop offset="0.5" stopColor="#F5C542" />
                <stop offset="1" stopColor="#B8860B" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute bottom-1.5 inset-x-0 text-center text-[9px] sm:text-[10.5px] font-bold tracking-[0.36em] text-[#F5C542]/45 uppercase">
            ♠ ♥ CASINO ROYALE • MONTE CARLO VIP ♦ ♣
          </div>
        </div>
      );

    case 'obsidian_marble':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          <svg
            viewBox="0 0 1000 560"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full opacity-45"
            fill="none"
          >
            <path
              d="M-20 110 C180 140 260 260 440 290 C640 320 760 190 1030 230"
              stroke="url(#kintsugi1)"
              strokeWidth="2.4"
            />
            <path
              d="M120 580 C280 430 390 420 560 350 C720 280 840 90 960 -20"
              stroke="url(#kintsugi1)"
              strokeWidth="1.7"
              strokeOpacity="0.8"
            />
            <path
              d="M-10 420 C190 380 340 480 510 470 C700 460 850 380 1020 430"
              stroke="#FFFFFF"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
            <defs>
              <linearGradient id="kintsugi1" x1="0" y1="0" x2="1000" y2="560" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E5C158" stopOpacity="0.25" />
                <stop offset="45%" stopColor="#FFF0B3" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#B8860B" stopOpacity="0.3" />
              </linearGradient>
            </defs>
          </svg>

          <svg
            viewBox="0 0 120 70"
            className="block absolute bottom-2 left-3 sm:bottom-4 sm:left-7 w-24 h-14 sm:w-32 sm:h-18 opacity-85"
            fill="none"
          >
            <polygon points="10,58 22,42 74,42 86,58" fill="#A67C1E" stroke="#FFF0B3" strokeWidth="1.4" />
            <polygon points="24,45 34,32 76,32 86,45" fill="#E5C158" stroke="#FFF8DC" strokeWidth="1.3" />
            <text x="55" y="42" textAnchor="middle" fill="#1F1606" fontSize="6.5" fontWeight="900">GOLD 999.9</text>
          </svg>
          <svg
            viewBox="0 0 120 70"
            className="block absolute bottom-2 right-3 sm:bottom-4 sm:right-7 w-24 h-14 sm:w-32 sm:h-18 opacity-85 -scale-x-100"
            fill="none"
          >
            <polygon points="10,58 22,42 74,42 86,58" fill="#A67C1E" stroke="#FFF0B3" strokeWidth="1.4" />
            <polygon points="24,45 34,32 76,32 86,45" fill="#E5C158" stroke="#FFF8DC" strokeWidth="1.3" />
          </svg>

          <div className="absolute bottom-1.5 inset-x-0 text-center text-[9px] sm:text-[10.5px] font-bold tracking-[0.4em] text-[#E5C158]/40 uppercase">
            🏛️ SOVEREIGN TYCOON BOARDROOM 🏛️
          </div>
        </div>
      );

    case 'cyberpunk_2099':
      // PURE SCI-FI TECHNOLOGY THEME (ZERO stock chart lines!)
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Animated Neon Hologram Scanline */}
          <div className="animate-cyber-scan absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-cyan-400/[0.11] to-transparent" />

          {/* Central Rotating Holographic Tech Core HUD Rings */}
          <div className="absolute inset-0 flex items-center justify-center opacity-35">
            <svg viewBox="0 0 420 420" className="w-[300px] h-[300px] sm:w-[440px] sm:h-[440px] animate-tech-spin" fill="none">
              <circle cx="210" cy="210" r="192" stroke="#22D3EE" strokeWidth="1.5" strokeDasharray="28 14 8 14" />
              <circle cx="210" cy="210" r="168" stroke="#E879F9" strokeWidth="1" strokeDasharray="6 10" />
              <path d="M210 10 V32 M210 388 V410 M10 210 H32 M388 210 H410" stroke="#22D3EE" strokeWidth="2.5" />
            </svg>
          </div>
          <div className="absolute inset-0 flex items-center justify-center opacity-30">
            <svg viewBox="0 0 340 340" className="w-[220px] h-[220px] sm:w-[320px] sm:h-[320px] animate-tech-spin-rev" fill="none">
              <circle cx="170" cy="170" r="145" stroke="#38BDF8" strokeWidth="1.4" strokeDasharray="40 20" />
              <polygon points="170,32 290,101 290,239 170,308 50,239 50,101" stroke="#E879F9" strokeWidth="1.2" strokeOpacity="0.7" />
            </svg>
          </div>

          {/* Glowing PCB Circuit Board Traces Radiating from All 4 Corners */}
          {[
            'top-2 left-2',
            'top-2 right-2 -scale-x-100',
            'bottom-2 left-2 -scale-y-100',
            'bottom-2 right-2 -scale-x-100 -scale-y-100',
          ].map((pos, idx) => (
            <svg
              key={idx}
              viewBox="0 0 180 120"
              className={`absolute ${pos} w-28 h-20 sm:w-44 sm:h-28 opacity-75`}
              fill="none"
            >
              <path d="M8 10 H72 L94 32 H152" stroke="#22D3EE" strokeWidth="2" />
              <path d="M8 28 H48 L72 52 H120" stroke="#E879F9" strokeWidth="1.5" />
              <path d="M18 10 V54 L42 78 H84" stroke="#38BDF8" strokeWidth="1.5" />
              <circle cx="152" cy="32" r="4" fill="#22D3EE" />
              <circle cx="120" cy="52" r="3.5" fill="#E879F9" />
              <circle cx="84" cy="78" r="3.5" fill="#67E8F9" />
              <rect x="6" y="6" width="10" height="10" rx="2" fill="#08132B" stroke="#22D3EE" strokeWidth="1.6" />
            </svg>
          ))}

          {/* Neon HUD Tech Telemetry Corners */}
          <div className="absolute top-3 left-5 text-[8.5px] sm:text-[9.5px] font-mono font-bold text-cyan-300/80 tracking-widest flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            CORE.ONLINE // CYBER-2099
          </div>
          <div className="absolute top-3 right-5 text-[8.5px] sm:text-[9.5px] font-mono font-bold text-fuchsia-300/80 tracking-widest">
            PROTOCOL: NEON_DECK
          </div>
          <div className="absolute bottom-3 left-5 text-[8.5px] font-mono text-cyan-300/65">
            NODE_LINK: ENCRYPTED
          </div>
          <div className="absolute bottom-3 right-5 text-[8.5px] font-mono text-fuchsia-300/65">
            QUANTUM_SHIELD: READY
          </div>

          <div className="absolute bottom-1.5 inset-x-0 text-center text-[9px] sm:text-[10px] font-mono font-bold tracking-[0.35em] text-cyan-300/45 uppercase">
            ⚡ CYBERNETIC VIP TERMINAL • 2099 ⚡
          </div>
        </div>
      );

    case 'sakura_yakuza':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          <svg
            viewBox="0 0 600 90"
            preserveAspectRatio="xMidYMax slice"
            className="absolute bottom-0 inset-x-0 w-full h-16 opacity-25"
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

          <svg
            viewBox="0 0 220 140"
            className="absolute -top-2 -left-2 w-36 sm:w-56 opacity-80"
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
                      fillOpacity="0.9"
                    />
                  );
                })}
                <circle cx="0" cy="0" r="3" fill="#FDE047" />
              </g>
            ))}
          </svg>

          <svg
            viewBox="0 0 220 140"
            className="absolute -top-2 -right-2 w-36 sm:w-56 opacity-75 -scale-x-100"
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
                      fillOpacity="0.9"
                    />
                  );
                })}
                <circle cx="0" cy="0" r="3" fill="#FDE047" />
              </g>
            ))}
          </svg>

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
              className="animate-petal-fall absolute -top-4 w-3 h-2 rounded-full bg-gradient-to-br from-pink-200 to-pink-400 opacity-75 shadow-sm"
            />
          ))}

          <div className="absolute bottom-1.5 inset-x-0 text-center text-[9px] sm:text-[10.5px] font-bold tracking-[0.35em] text-pink-200/40 uppercase">
            🌸 東京 VIP • SAKURA YAKUZA LOUNGE 🌸
          </div>
        </div>
      );

    case 'christmas_gala':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Twinkling Warm Gold & Ruby Fairy String Lights */}
          <div className="absolute top-1.5 inset-x-8 flex items-center justify-between opacity-90">
            {Array.from({ length: 15 }).map((_, i) => {
              const colors = [
                'bg-yellow-300 shadow-[0_0_10px_#FDE047]',
                'bg-red-400 shadow-[0_0_10px_#F87171]',
                'bg-white shadow-[0_0_10px_#FFFFFF]',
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

          {/* Glowing Winter Full Moon Backdrop */}
          <div className="absolute top-10 right-14 sm:right-28 w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[radial-gradient(circle,rgba(255,253,230,0.22)_0%,rgba(254,240,138,0.08)_50%,transparent_72%)]" />

          {/* Animated Santa Claus & Reindeer Sleigh Flying Across the Christmas Sky! */}
          <div className="animate-santa-fly absolute top-14 sm:top-16 left-0 w-52 sm:w-72 opacity-85 drop-shadow-[0_0_14px_rgba(254,240,138,0.45)]">
            <svg viewBox="0 0 280 85" className="w-full h-auto" fill="none">
              {/* Golden Magic Stardust Trail behind sleigh */}
              <path d="M5 56 Q34 50 58 55" stroke="#FEF08A" strokeWidth="2" strokeDasharray="3 5" strokeOpacity="0.7" />
              <circle cx="14" cy="48" r="2" fill="#FFFBEB" />
              <circle cx="28" cy="60" r="1.6" fill="#FDE047" />
              <circle cx="42" cy="46" r="1.8" fill="#FFFFFF" />

              {/* Santa's Crimson & Gold Sleigh */}
              <path d="M48 64 H110 Q120 64 123 55" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
              <path d="M58 64 V55 M96 64 V55" stroke="#FDE047" strokeWidth="2.4" />
              <path d="M52 55 C52 40 60 34 72 34 L82 42 H102 C110 42 115 36 118 32 C121 44 115 55 104 55 Z" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.6" />
              {/* Gift Sack inside Sleigh */}
              <circle cx="67" cy="36" r="9" fill="#92400E" stroke="#FDE047" strokeWidth="1.2" />
              <rect x="61" y="25" width="7" height="7" rx="1" fill="#16A34A" stroke="#FFFFFF" strokeWidth="0.9" />
              {/* Santa Claus Silhouette with Red Hat & White Beard */}
              <circle cx="88" cy="31" r="6" fill="#FED7AA" />
              <path d="M84 34 Q88 41 93 34" fill="#FFFFFF" />
              <path d="M81 28 C83 20 93 20 97 26 L94 29 H81 Z" fill="#DC2626" />
              <circle cx="97" cy="26" r="2.2" fill="#FFFFFF" />
              <path d="M79 44 C80 36 96 36 98 44 Z" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.2" />

              {/* Golden Reins connecting Sleigh to Reindeer */}
              <path d="M114 42 Q145 48 174 36" stroke="#FDE047" strokeWidth="1.4" />
              <path d="M114 45 Q172 52 228 34" stroke="#FDE047" strokeWidth="1.4" />

              {/* Reindeer #1 (Rear) */}
              <g transform="translate(154, 24)">
                <ellipse cx="22" cy="22" rx="13" ry="6.5" fill="#92400E" stroke="#FDE68A" strokeWidth="1" />
                <path d="M31 18 L39 9 L45 11 L37 22 Z" fill="#92400E" />
                {/* Antlers */}
                <path d="M39 9 L36 1 M39 7 L43 2 M41 9 L46 4" stroke="#FEF08A" strokeWidth="1.4" strokeLinecap="round" />
                {/* Running Legs */}
                <path d="M13 26 L6 37 M18 27 L15 38 M29 26 L36 36 M33 25 L43 32" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
              </g>

              {/* Reindeer #2 (Lead — Rudolph with Glowing Red Nose!) */}
              <g transform="translate(212, 18)">
                <ellipse cx="22" cy="22" rx="14" ry="7" fill="#A16207" stroke="#FEF08A" strokeWidth="1.1" />
                <path d="M32 18 L41 8 L48 11 L39 22 Z" fill="#A16207" />
                {/* Antlers */}
                <path d="M40 8 L37 0 M41 6 L45 1 M43 8 L49 3" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
                {/* Glowing Red Rudolph Nose! */}
                <circle cx="49" cy="11" r="3" fill="#EF4444" />
                <circle cx="49" cy="11" r="6" fill="#EF4444" fillOpacity="0.35" />
                {/* Running Legs */}
                <path d="M12 26 L4 37 M18 27 L14 39 M30 26 L38 36 M34 25 L45 31" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </svg>
          </div>

          {/* Evergreen Pine & Holly Berry Garlands (Top-Left & Top-Right) */}
          <svg
            viewBox="0 0 180 120"
            className="absolute -top-1 -left-1 w-28 sm:w-44 opacity-85"
            fill="none"
          >
            <path d="M0 16 Q65 10 135 45" stroke="#14532D" strokeWidth="14" strokeLinecap="round" />
            <path d="M10 24 Q60 18 125 48" stroke="#166534" strokeWidth="8" strokeLinecap="round" strokeDasharray="8 6" />
            <path d="M18 18 Q65 20 118 42" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="2.2" strokeDasharray="6 5" />
            <circle cx="38" cy="22" r="4.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="46" cy="27" r="4.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="42" cy="16" r="4" fill="#B91C1C" />
            <circle cx="96" cy="36" r="4.5" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1" />
          </svg>
          <svg
            viewBox="0 0 180 120"
            className="absolute -top-1 -right-1 w-28 sm:w-44 opacity-85 -scale-x-100"
            fill="none"
          >
            <path d="M0 16 Q65 10 135 45" stroke="#14532D" strokeWidth="14" strokeLinecap="round" />
            <path d="M10 24 Q60 18 125 48" stroke="#166534" strokeWidth="8" strokeLinecap="round" strokeDasharray="8 6" />
            <path d="M18 18 Q65 20 118 42" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="2.2" strokeDasharray="6 5" />
            <circle cx="38" cy="22" r="4.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="46" cy="27" r="4.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="42" cy="16" r="4" fill="#B91C1C" />
            <circle cx="96" cy="36" r="4.5" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1" />
          </svg>

          {/* Bottom-Left & Bottom-Right Wrapped Christmas Gifts */}
          <svg
            viewBox="0 0 110 75"
            className="block absolute bottom-2 left-3 sm:bottom-3 sm:left-6 w-20 h-14 sm:w-28 sm:h-20 opacity-90 drop-shadow-lg"
            fill="none"
          >
            <rect x="12" y="28" width="38" height="36" rx="4" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.5" />
            <rect x="28" y="28" width="6" height="36" fill="#FDE047" />
            <rect x="12" y="42" width="38" height="6" fill="#FDE047" />
            <path d="M31 28 C23 18 18 22 25 28 M31 28 C39 18 44 22 37 28" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />

            <rect x="56" y="38" width="32" height="26" rx="3.5" fill="#15803D" stroke="#FFFFFF" strokeWidth="1.4" />
            <rect x="69" y="38" width="6" height="26" fill="#EF4444" />
            <rect x="56" y="48" width="32" height="5" fill="#EF4444" />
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
              className={`animate-snow-fall absolute -top-5 text-white/75 select-none ${f.size}`}
            >
              ❄
            </span>
          ))}

          <div className="absolute bottom-1.5 inset-x-0 text-center text-[9px] sm:text-[10.5px] font-bold tracking-[0.35em] text-white/50 uppercase">
            🎄 MERRY BANKRUPTCY • CHRISTMAS VIP GALA ❄️
          </div>
        </div>
      );
  }
};
