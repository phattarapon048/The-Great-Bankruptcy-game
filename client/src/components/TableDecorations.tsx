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
          {/* 4 Art Deco Golden Sunburst Corners */}
          <svg
            viewBox="0 0 120 120"
            className="absolute top-3 left-3 w-20 h-20 sm:w-28 sm:h-28 opacity-45"
            fill="none"
          >
            <path d="M8 78 V18 Q8 8 18 8 H78" stroke="#D4AF37" strokeWidth="2" />
            <path d="M16 62 V22 Q16 16 22 16 H62" stroke="#F5D76E" strokeWidth="1" />
            <path d="M16 16 L46 46 M16 16 L58 28 M16 16 L28 58" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.65" />
            <polygon points="16,16 26,16 16,26" fill="#D4AF37" fillOpacity="0.5" />
          </svg>
          <svg
            viewBox="0 0 120 120"
            className="absolute top-3 right-3 w-20 h-20 sm:w-28 sm:h-28 opacity-45 -scale-x-100"
            fill="none"
          >
            <path d="M8 78 V18 Q8 8 18 8 H78" stroke="#D4AF37" strokeWidth="2" />
            <path d="M16 62 V22 Q16 16 22 16 H62" stroke="#F5D76E" strokeWidth="1" />
            <path d="M16 16 L46 46 M16 16 L58 28 M16 16 L28 58" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.65" />
            <polygon points="16,16 26,16 16,26" fill="#D4AF37" fillOpacity="0.5" />
          </svg>

          {/* Bottom-Left Stacked Gold Poker Chips Prop */}
          <svg
            viewBox="0 0 110 70"
            className="hidden sm:block absolute bottom-4 left-7 w-24 h-16 opacity-65 drop-shadow-lg"
            fill="none"
          >
            <ellipse cx="32" cy="52" rx="18" ry="7" fill="#8C5D0E" stroke="#FFF0B3" strokeWidth="1.2" />
            <ellipse cx="32" cy="46" rx="18" ry="7" fill="#D4AF37" stroke="#FFF0B3" strokeWidth="1.2" />
            <ellipse cx="32" cy="40" rx="18" ry="7" fill="#B47B14" stroke="#FFF0B3" strokeWidth="1.2" />
            <ellipse cx="32" cy="34" rx="18" ry="7" fill="#F5D76E" stroke="#6B4408" strokeWidth="1.4" strokeDasharray="4 3" />
            <ellipse cx="68" cy="55" rx="17" ry="6.5" fill="#1F2937" stroke="#D4AF37" strokeWidth="1.2" />
            <ellipse cx="68" cy="49" rx="17" ry="6.5" fill="#7F1D1D" stroke="#F5D76E" strokeWidth="1.3" strokeDasharray="4 3" />
          </svg>

          {/* Bottom-Right Golden Bullion & Pocket Watch Prop */}
          <svg
            viewBox="0 0 110 70"
            className="hidden sm:block absolute bottom-4 right-7 w-24 h-16 opacity-60 drop-shadow-lg"
            fill="none"
          >
            <polygon points="18,56 30,42 72,42 84,56" fill="#B47B14" stroke="#FFF0B3" strokeWidth="1.3" />
            <polygon points="28,44 37,33 65,33 74,44" fill="#F5D76E" stroke="#8C5D0E" strokeWidth="1.2" />
            <text x="51" y="42" textAnchor="middle" fill="#451A03" fontSize="6.5" fontWeight="900">999.9</text>
          </svg>

          {/* Engraved Gold Felt Watermark */}
          <div className="absolute bottom-2 inset-x-0 text-center text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.35em] text-[#D4AF37]/30 uppercase">
            THE GREAT BANKRUPTCY • WALL ST. 1929
          </div>
        </div>
      );

    case 'crimson_royale':
      return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
          {/* Embossed Gold Casino Card Suits (♠ ♥ ♦ ♣) in 4 Quadrants */}
          <div className="absolute top-8 left-12 sm:left-24 text-4xl sm:text-6xl text-[#F5C542]/[0.09] select-none font-serif">
            ♠
          </div>
          <div className="absolute top-8 right-12 sm:right-24 text-4xl sm:text-6xl text-[#F5C542]/[0.09] select-none font-serif">
            ♥
          </div>
          <div className="absolute bottom-10 left-14 sm:left-28 text-4xl sm:text-6xl text-[#F5C542]/[0.09] select-none font-serif">
            ♣
          </div>
          <div className="absolute bottom-10 right-14 sm:right-28 text-4xl sm:text-6xl text-[#F5C542]/[0.09] select-none font-serif">
            ♦
          </div>

          {/* Monte Carlo Red/Black/Gold Chip Stacks */}
          <svg
            viewBox="0 0 120 75"
            className="hidden sm:block absolute bottom-4 left-7 w-28 h-16 opacity-75 drop-shadow-xl"
            fill="none"
          >
            <ellipse cx="30" cy="58" rx="18" ry="7" fill="#111827" stroke="#F5C542" strokeWidth="1.3" />
            <ellipse cx="30" cy="51" rx="18" ry="7" fill="#991B1B" stroke="#FFF4C2" strokeWidth="1.3" />
            <ellipse cx="30" cy="44" rx="18" ry="7" fill="#111827" stroke="#F5C542" strokeWidth="1.3" />
            <ellipse cx="30" cy="37" rx="18" ry="7" fill="#DC2626" stroke="#FFF4C2" strokeWidth="1.5" strokeDasharray="5 3" />
            <ellipse cx="68" cy="60" rx="17" ry="6.5" fill="#92400E" stroke="#FFF4C2" strokeWidth="1.2" />
            <ellipse cx="68" cy="53" rx="17" ry="6.5" fill="#F5C542" stroke="#451A03" strokeWidth="1.4" strokeDasharray="4 3" />
          </svg>

          {/* Royal Gold Crest Corner Filigree */}
          <svg
            viewBox="0 0 120 120"
            className="absolute top-3 left-3 w-20 h-20 sm:w-28 sm:h-28 opacity-45"
            fill="none"
          >
            <path d="M10 72 Q10 10 72 10" stroke="#F5C542" strokeWidth="2.2" />
            <path d="M18 58 Q18 18 58 18" stroke="#FFE28A" strokeWidth="1" strokeDasharray="4 3" />
            <polygon points="24,24 31,17 38,24 31,31" fill="#F5C542" fillOpacity="0.65" />
          </svg>
          <svg
            viewBox="0 0 120 120"
            className="absolute top-3 right-3 w-20 h-20 sm:w-28 sm:h-28 opacity-45 -scale-x-100"
            fill="none"
          >
            <path d="M10 72 Q10 10 72 10" stroke="#F5C542" strokeWidth="2.2" />
            <path d="M18 58 Q18 18 58 18" stroke="#FFE28A" strokeWidth="1" strokeDasharray="4 3" />
            <polygon points="24,24 31,17 38,24 31,31" fill="#F5C542" fillOpacity="0.65" />
          </svg>

          <div className="absolute bottom-2 inset-x-0 text-center text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.35em] text-[#F5C542]/35 uppercase">
            ♠ ♥ CASINO ROYALE • HIGH STAKES VIP ♦ ♣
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
