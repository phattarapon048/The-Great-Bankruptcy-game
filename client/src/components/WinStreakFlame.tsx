import React from 'react';

interface WinStreakAuraProps {
  winStreak: number;
  size?: 'sm' | 'md';
}

/**
 * Escalating visual fire aura behind a winning player's avatar!
 * Tier 1 (1 win): Subtle warm ember glow
 * Tier 2 (2 wins): Bright flickering orange-gold ring
 * Tier 3 (3 wins): Blazing golden-crimson inferno + rising ember sparks
 * Tier 4 (4 wins): Electric blue-gold plasma fire vortex + spinning ring + sparks
 * Tier 5+ (5+ wins): God-tier cosmic purple-gold-crimson double-vortex inferno!
 */
export const WinStreakAura: React.FC<WinStreakAuraProps> = ({
  winStreak,
  size = 'md',
}) => {
  if (!winStreak || winStreak < 1) return null;

  const pad = size === 'sm' ? '-inset-1.5' : '-inset-2.5';

  // Tier 1: Simple subtle warm fire aura
  if (winStreak === 1) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute ${pad} rounded-full bg-[radial-gradient(circle,rgba(251,146,60,0.48)_0%,rgba(234,88,12,0.18)_60%,transparent_80%)] animate-streak-flicker`}
      />
    );
  }

  // Tier 2: Brighter orange-amber flickering flame ring
  if (winStreak === 2) {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute ${pad}`}>
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.65)_0%,rgba(239,68,68,0.35)_58%,transparent_80%)] blur-[2px] animate-streak-flicker" />
        <div className="absolute inset-0.5 rounded-full border-2 border-orange-400/80 shadow-[0_0_16px_rgba(249,115,22,0.85)]" />
      </div>
    );
  }

  // Tier 3: Golden-crimson inferno + rising sparks
  if (winStreak === 3) {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute ${pad}`}>
        <div className="absolute -inset-1 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.75)_0%,rgba(249,115,22,0.55)_45%,rgba(220,38,38,0.28)_72%,transparent_86%)] blur-[3px] animate-streak-flicker" />
        <div className="absolute inset-0 rounded-full border-2 border-dashed border-amber-300 animate-streak-ring-spin shadow-[0_0_20px_rgba(251,146,60,0.95)]" />
        {[15, 50, 82].map((leftPct, i) => (
          <span
            key={i}
            style={{ left: `${leftPct}%`, animationDelay: `${i * 0.45}s` }}
            className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_8px_#F97316] animate-streak-ember"
          />
        ))}
      </div>
    );
  }

  // Tier 4: Electric Blue-Gold Plasma Vortex Inferno
  if (winStreak === 4) {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute ${pad}`}>
        <div className="absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.82)_0%,rgba(37,99,235,0.52)_46%,rgba(251,191,36,0.28)_72%,transparent_88%)] blur-[3px] animate-streak-flicker" />
        <div className="absolute -inset-0.5 rounded-full border-2 border-dashed border-cyan-300 animate-streak-ring-spin shadow-[0_0_24px_rgba(56,189,248,0.95)]" />
        {[12, 38, 65, 88].map((leftPct, i) => (
          <span
            key={i}
            style={{ left: `${leftPct}%`, animationDelay: `${i * 0.35}s` }}
            className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-cyan-200 shadow-[0_0_10px_#38BDF8] animate-streak-ember"
          />
        ))}
      </div>
    );
  }

  // Tier 5+: Legendary Royal Violet-Gold-Crimson Cosmic Inferno!
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute ${pad}`}>
      <div className="absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.88)_0%,rgba(217,70,239,0.65)_42%,rgba(239,68,68,0.38)_70%,transparent_88%)] blur-[4px] animate-streak-flicker" />
      <div className="absolute -inset-1 rounded-full border-2 border-dashed border-fuchsia-300 animate-streak-ring-spin shadow-[0_0_28px_rgba(217,70,239,0.95)]" />
      <div
        style={{ animationDirection: 'reverse', animationDuration: '3.4s' }}
        className="absolute inset-0 rounded-full border-2 border-dotted border-amber-300 animate-streak-ring-spin"
      />
      {[10, 30, 50, 70, 90].map((leftPct, i) => (
        <span
          key={i}
          style={{ left: `${leftPct}%`, animationDelay: `${i * 0.28}s` }}
          className={`absolute bottom-0.5 w-2 h-2 rounded-full animate-streak-ember ${
            i % 2 === 0
              ? 'bg-amber-200 shadow-[0_0_10px_#FDE047]'
              : 'bg-fuchsia-300 shadow-[0_0_10px_#E879F9]'
          }`}
        />
      ))}
    </div>
  );
};

/**
 * Compact Win-Streak Fire Badge:
 * - 1 win: just "🔥"
 * - 2+ wins: shows escalating tier icon + streak number! (e.g. "🔥 2", "🔥 3", "⚡🔥 4", "👑🔥 5")
 */
export const WinStreakBadge: React.FC<{ winStreak: number; className?: string }> = ({
  winStreak,
  className = '',
}) => {
  if (!winStreak || winStreak < 1) return null;

  const style =
    winStreak >= 5
      ? 'bg-gradient-to-r from-fuchsia-600 via-amber-400 to-rose-600 text-slate-950 border-white shadow-[0_0_16px_rgba(217,70,239,0.95)]'
      : winStreak === 4
        ? 'bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 text-slate-950 border-white shadow-[0_0_14px_rgba(56,189,248,0.9)]'
        : winStreak === 3
          ? 'bg-gradient-to-r from-amber-500 via-orange-400 to-red-500 text-white border-amber-200 shadow-[0_0_12px_rgba(249,115,22,0.85)]'
          : winStreak === 2
            ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white border-amber-200 shadow-[0_0_10px_rgba(249,115,22,0.7)]'
            : 'bg-orange-950/90 text-orange-300 border-orange-400/70 shadow';

  const label =
    winStreak >= 5
      ? `👑🔥 ${winStreak}`
      : winStreak === 4
        ? `⚡🔥 ${winStreak}`
        : winStreak >= 2
          ? `🔥 ${winStreak}`
          : '🔥';

  return (
    <span
      title={
        winStreak >= 2
          ? `ชนะติดต่อกัน ${winStreak} สมัย!`
          : 'แชมป์รอบล่าสุด!'
      }
      className={[
        'inline-flex items-center justify-center px-1.5 py-0.5 rounded-full border text-[9.5px] font-black leading-none whitespace-nowrap',
        style,
        winStreak >= 2 ? 'animate-streak-flicker' : '',
        className,
      ].join(' ')}
    >
      {label}
    </span>
  );
};
