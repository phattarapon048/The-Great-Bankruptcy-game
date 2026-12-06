import React from 'react';
import { AlertTriangle, Bot, Crown, Shield, Target, UserX, WifiOff, X, Zap } from 'lucide-react';
import { ActionWindowPublicState, PublicPlayer } from '../../../shared/types';
import { getAvatarById } from '../../../shared/avatars';
import { useTheme } from '../theme';
import { CardBack } from './CardBack';
import { WinStreakAura, WinStreakBadge } from './WinStreakFlame';

export interface SeatedOpponent {
  player: PublicPlayer;
  left: number;
  top: number;
  side: 'left' | 'top' | 'right';
}

const SEAT_LAYOUTS: Record<number, Array<[number, number]>> = {
  1: [[50, 14]],
  2: [
    [22, 18],
    [78, 18],
  ],
  3: [
    [11, 46],
    [50, 13],
    [89, 46],
  ],
  4: [
    [10, 52],
    [27, 15],
    [73, 15],
    [90, 52],
  ],
  5: [
    [10, 56],
    [19, 18],
    [50, 12],
    [81, 18],
    [90, 56],
  ],
  6: [
    [10, 62],
    [13, 26],
    [36, 12],
    [64, 12],
    [87, 26],
    [90, 62],
  ],
  7: [
    [10, 64],
    [11, 30],
    [29, 13],
    [50, 11],
    [71, 13],
    [89, 30],
    [90, 64],
  ],
  8: [
    [10, 66],
    [10, 35],
    [23, 14],
    [41, 11],
    [59, 11],
    [77, 14],
    [90, 35],
    [90, 66],
  ],
  9: [
    [10, 68],
    [10, 39],
    [18, 17],
    [34, 11],
    [50, 10],
    [66, 11],
    [82, 17],
    [90, 39],
    [90, 68],
  ],
};

export function getOrderedOpponentsWithSeats(
  players: PublicPlayer[],
  myId: string
): SeatedOpponent[] {
  const myIdx = players.findIndex((p) => p.id === myId);
  const ordered: PublicPlayer[] = [];
  if (myIdx === -1) {
    ordered.push(...players);
  } else {
    for (let step = 1; step < players.length; step++) {
      ordered.push(players[(myIdx + step) % players.length]);
    }
  }

  const count = ordered.length;
  const coords =
    SEAT_LAYOUTS[count] ??
    ordered.map((_, idx) => {
      const t = count === 1 ? 0.5 : idx / (count - 1);
      const angle = ((195 + t * 150) * Math.PI) / 180;
      const x = 50 + 40 * Math.cos(angle);
      const y = 52 + 41 * Math.sin(angle);
      return [x, y] as [number, number];
    });

  return ordered.map((player, idx) => {
    const [left, top] = coords[idx];
    const side: 'left' | 'top' | 'right' =
      left < 30 ? 'left' : left > 70 ? 'right' : 'top';
    return { player, left, top, side };
  });
}

export interface DirectTargetMode {
  title: string;
  subtitle: string;
  highlightAttackerId?: string;
  onSelectTarget: (targetId: string) => void;
  onCancel: () => void;
}

interface OpponentStripProps {
  players: PublicPlayer[];
  myId: string;
  currentTurnPlayerId: string | null;
  direction: 1 | -1;
  amIHost: boolean;
  actionWindow?: ActionWindowPublicState | null;
  targetMode?: DirectTargetMode | null;
  onInspectPlayer?: (player: PublicPlayer) => void;
  onEliminateDisconnected: (targetId: string) => void;
}

/**
 * Oval Poker Table Seats with unmistakable active-turn spotlight,
 * subtle slow-pulsing character-to-character turn direction arrows,
 * live Attack Laser Beam from attacker -> victim, direct click-on-character
 * skill targeting, and escalating Win-Streak fire auras!
 */
export const OpponentStrip: React.FC<OpponentStripProps> = ({
  players,
  myId,
  currentTurnPlayerId,
  direction,
  amIHost,
  actionWindow,
  targetMode,
  onInspectPlayer,
  onEliminateDisconnected,
}) => {
  const { theme } = useTheme();
  const seats = getOrderedOpponentsWithSeats(players, myId);
  const crowded = seats.length >= 6;

  // Build ordered alive player nodes (including ourselves at bottom center 50%, 95%)
  const mePlayer = players.find((p) => p.id === myId);
  const aliveNodes: Array<{ id: string; x: number; y: number }> = [];
  if (mePlayer?.alive) {
    aliveNodes.push({ id: mePlayer.id, x: 500, y: 950 });
  }
  for (const s of seats) {
    if (s.player.alive) {
      aliveNodes.push({
        id: s.player.id,
        x: s.left * 10,
        y: s.top * 10,
      });
    }
  }

  // Exact turn-order directed edges between alive characters
  const orderedTurnNodes =
    direction === 1
      ? aliveNodes
      : aliveNodes.length > 1
        ? [aliveNodes[0], ...aliveNodes.slice(1).reverse()]
        : aliveNodes;

  const arrowColor = direction === 1 ? theme.borderAccent : '#38BDF8';

  const turnArrows =
    orderedTurnNodes.length >= 2
      ? orderedTurnNodes.map((from, idx) => {
          const to = orderedTurnNodes[(idx + 1) % orderedTurnNodes.length];

          // True Smooth Elliptical Ring Arc around table center (500, 535)
          const cx0 = 500;
          const cy0 = 535;
          const rx0 = 405;
          const ry0 = 415;

          const nx1 = (from.x - cx0) / rx0;
          const ny1 = (from.y - cy0) / ry0;
          const nx2 = (to.x - cx0) / rx0;
          const ny2 = (to.y - cy0) / ry0;

          const theta1 = Math.atan2(ny1, nx1);
          const theta2 = Math.atan2(ny2, nx2);
          const r1 = Math.max(0.84, Math.min(1.06, Math.hypot(nx1, ny1)));
          const r2 = Math.max(0.84, Math.min(1.06, Math.hypot(nx2, ny2)));

          // In screen coords (Y down), CW = increasing angle, CCW = decreasing angle
          const TWO_PI = Math.PI * 2;
          let deltaTheta = 0;
          if (direction === 1) {
            deltaTheta = (((theta2 - theta1) % TWO_PI) + TWO_PI) % TWO_PI;
            if (deltaTheta < 0.05) deltaTheta = TWO_PI;
          } else {
            const ccw = (((theta1 - theta2) % TWO_PI) + TWO_PI) % TWO_PI;
            deltaTheta = -(ccw < 0.05 ? TWO_PI : ccw);
          }

          const sign = deltaTheta >= 0 ? 1 : -1;
          const absSpan = Math.abs(deltaTheta);
          // Trim angle symmetrically so arc starts & ends neatly outside avatar pods
          const padAngle = Math.min(0.24, absSpan * 0.22);
          const aStart = theta1 + sign * padAngle;
          const aEnd = theta1 + deltaTheta - sign * padAngle;

          const steps = 18;
          const pts: Array<{ x: number; y: number }> = [];
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const a = aStart + (aEnd - aStart) * t;
            // Blend radius smoothly toward an outer rounded ring (0.98) at midpoint
            const linearR = r1 + (r2 - r1) * t;
            const arcLift = Math.sin(t * Math.PI);
            const r = linearR * (1 - arcLift * 0.45) + 0.98 * (arcLift * 0.45);
            pts.push({
              x: cx0 + rx0 * r * Math.cos(a),
              y: cy0 + ry0 * r * Math.sin(a),
            });
          }

          const pathD = pts
            .map(
              (p, i) =>
                `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
            )
            .join(' ');

          // Exact tangent at arc end for crisp aligned arrowhead
          const prevPt = pts[pts.length - 2];
          const endPt = pts[pts.length - 1];
          const tdx = endPt.x - prevPt.x;
          const tdy = endPt.y - prevPt.y;
          const tLen = Math.hypot(tdx, tdy) || 1;
          const tux = tdx / tLen;
          const tuy = tdy / tLen;
          const px = -tuy;
          const py = tux;

          const headLen = 22;
          const headWing = 11;
          const tipX = endPt.x;
          const tipY = endPt.y;
          const leftWingX = endPt.x - tux * headLen + px * headWing;
          const leftWingY = endPt.y - tuy * headLen + py * headWing;
          const rightWingX = endPt.x - tux * headLen - px * headWing;
          const rightWingY = endPt.y - tuy * headLen - py * headWing;

          const isActiveEdge = from.id === currentTurnPlayerId;

          return {
            key: `${from.id}_${to.id}_${direction}`,
            pathD,
            headPoints: `${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftWingX.toFixed(1)},${leftWingY.toFixed(1)} ${rightWingX.toFixed(1)},${rightWingY.toFixed(1)}`,
            isActiveEdge,
            delaySec: idx * 0.75,
          };
        })
      : [];

  // Live Attack Laser Beam during Action Window (Attacker -> Effective Target!)
  const activeAttackTargetId =
    actionWindow &&
    !actionWindow.isCurrentlyCanceled &&
    actionWindow.currentEffectiveTargetId
      ? actionWindow.currentEffectiveTargetId
      : null;

  const isMeUnderAttack = Boolean(
    activeAttackTargetId && activeAttackTargetId === myId && !targetMode
  );

  let attackBeam: {
    pathD: string;
    headPoints: string;
    isMe: boolean;
  } | null = null;

  if (actionWindow && activeAttackTargetId && !targetMode) {
    // Source is either the latest MIRROR actor or the original stack[0] attacker
    let sourceId = actionWindow.stack[0]?.actorId ?? null;
    for (let i = actionWindow.stack.length - 1; i >= 1; i--) {
      if (actionWindow.stack[i].kind === 'MIRROR') {
        sourceId = actionWindow.stack[i].actorId;
        break;
      }
    }

    const getCoord = (pid: string | null): { x: number; y: number } | null => {
      if (!pid) return null;
      if (pid === myId) return { x: 500, y: 950 };
      const found = seats.find((s) => s.player.id === pid);
      return found ? { x: found.left * 10, y: found.top * 10 } : null;
    };

    const src = getCoord(sourceId);
    const dst = getCoord(activeAttackTargetId);
    if (src && dst && sourceId !== activeAttackTargetId) {
      const dx = dst.x - src.x;
      const dy = dst.y - src.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const x1 = src.x + ux * 68;
      const y1 = src.y + uy * 68;
      const x2 = dst.x - ux * 78;
      const y2 = dst.y - uy * 78;

      // Slight energetic curve
      const mx = (x1 + x2) / 2 - uy * 48;
      const my = (y1 + y2) / 2 + ux * 48;

      const tdx = x2 - mx;
      const tdy = y2 - my;
      const tLen = Math.hypot(tdx, tdy) || 1;
      const tux = tdx / tLen;
      const tuy = tdy / tLen;
      const px = -tuy;
      const py = tux;
      const hLen = 28;
      const hWing = 14;

      attackBeam = {
        pathD: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        headPoints: `${x2.toFixed(1)},${y2.toFixed(1)} ${(x2 - tux * hLen + px * hWing).toFixed(1)},${(y2 - tuy * hLen + py * hWing).toFixed(1)} ${(x2 - tux * hLen - px * hWing).toFixed(1)},${(y2 - tuy * hLen - py * hWing).toFixed(1)}`,
        isMe: activeAttackTargetId === myId,
      };
    }
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      {/* Pulsing Crimson Screen Alert When YOU Are the Current Skill Target! */}
      {isMeUnderAttack && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-30 animate-targeted-me-edge"
          />
          <div className="pointer-events-none fixed inset-x-0 bottom-[210px] sm:bottom-[238px] z-40 px-3 flex justify-center">
            <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-red-700 via-rose-600 to-red-700 border-2 border-amber-200 text-white text-xs sm:text-sm font-black shadow-[0_0_28px_rgba(239,68,68,0.95)] flex items-center gap-1.5 animate-bounce">
              <AlertTriangle className="w-4 h-4 text-amber-200 shrink-0" />
              <span>🚨 คุณกำลังโดนเล็ง! รีบกดขัดหรือสะท้อนกลับ!</span>
            </div>
          </div>
        </>
      )}

      {/* Glowing Live Attack Laser Beam (Attacker -> Target) */}
      {attackBeam && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full z-30 overflow-visible"
          fill="none"
        >
          {/* Outer red-orange glow */}
          <path
            d={attackBeam.pathD}
            stroke={attackBeam.isMe ? '#EF4444' : '#FB923C'}
            strokeOpacity="0.45"
            strokeWidth="12"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {/* Animated energy dash stream */}
          <path
            d={attackBeam.pathD}
            stroke={attackBeam.isMe ? '#FEF08A' : '#FDE047'}
            strokeWidth="4"
            strokeDasharray="12 10"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="animate-attack-beam"
          />
          <polygon
            points={attackBeam.headPoints}
            fill={attackBeam.isMe ? '#EF4444' : '#F97316'}
            stroke="#FEF08A"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {/* Subtle Slowly Pulsing Character-to-Character Turn Arrows */}
      {turnArrows.length > 0 && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
          fill="none"
        >
          {turnArrows.map((arrow) => (
            <g
              key={arrow.key}
              style={{ animationDelay: `${arrow.delaySec}s` }}
              className={
                arrow.isActiveEdge
                  ? 'animate-char-arrow-active'
                  : 'animate-char-arrow-soft'
              }
            >
              <path
                d={arrow.pathD}
                stroke={arrowColor}
                strokeWidth={arrow.isActiveEdge ? 4.2 : 2.8}
                strokeLinecap="round"
                strokeDasharray={arrow.isActiveEdge ? '12 9' : '8 10'}
                vectorEffect="non-scaling-stroke"
              />
              <polygon
                points={arrow.headPoints}
                fill={arrowColor}
              />
            </g>
          ))}
        </svg>
      )}
      {/* Floating Direct-Target Banner (Non-blocking — lets player tap characters directly!) */}
      {targetMode && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[210px] sm:bottom-[235px] z-50 px-3 flex justify-center">
          <div className="pointer-events-auto px-4 py-2 rounded-2xl bg-[#0A182E]/95 backdrop-blur-md border-2 border-sky-400 shadow-[0_0_32px_rgba(56,189,248,0.65)] flex items-center gap-3 animate-slide-up max-w-md">
            <Target className="w-5 h-5 text-amber-300 animate-pulse shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-sky-100 leading-tight">
                {targetMode.title} — จิ้มที่ตัวละครบนโต๊ะเลย!
              </div>
              <div className="text-[10.5px] text-sky-200/80 leading-tight">
                {targetMode.subtitle}
              </div>
            </div>
            <button
              type="button"
              onClick={targetMode.onCancel}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold flex items-center gap-1 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      {seats.map(({ player: p, left, top }) => {
        const isTurn = p.id === currentTurnPlayerId && p.alive;
        const isTargetable = Boolean(targetMode && p.alive);
        const isUnderAttack =
          !targetMode && activeAttackTargetId === p.id && p.alive;
        const isAttackerBounce =
          isTargetable && targetMode?.highlightAttackerId === p.id;
        const av = getAvatarById(p.avatarId);
        const miniFanCount = Math.min(4, Math.max(0, p.handCount));

        return (
          <div
            key={p.id}
            style={{
              left: `${left}%`,
              top: `${top}%`,
            }}
            onClick={() => {
              if (isTargetable && targetMode) {
                targetMode.onSelectTarget(p.id);
              } else if (!targetMode && onInspectPlayer) {
                onInspectPlayer(p);
              }
            }}
            title={
              isTargetable
                ? `เลือก ${p.name} เป็นเป้าหมาย`
                : `แตะเพื่อดูสกิลของ ${p.name} (${av.title})`
            }
            className={[
              'pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center select-none transition-all duration-300',
              isTargetable
                ? 'z-50 scale-110 sm:scale-115 cursor-pointer hover:scale-125 active:scale-105'
                : targetMode
                  ? 'z-10 opacity-30 pointer-events-none'
                  : isTurn
                    ? 'z-30 scale-110 cursor-pointer hover:scale-115'
                    : p.alive
                      ? 'z-20 opacity-90 cursor-pointer hover:scale-108 hover:opacity-100'
                      : 'z-10 opacity-60 cursor-pointer hover:opacity-85',
            ].join(' ')}
          >
            {/* Golden Spotlight Glow Behind Active Turn Seat */}
            {isTurn && !targetMode && (
              <div className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.45)_0%,rgba(212,175,55,0.16)_50%,transparent_75%)] blur-sm" />
            )}

            {/* Bouncing Direct-Target OR Under-Attack Crosshair Badge */}
            {isTargetable ? (
              <div
                className={[
                  'mb-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black border border-white flex items-center gap-1 animate-bounce whitespace-nowrap relative z-40 shadow-lg',
                  isAttackerBounce
                    ? 'bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-400 text-slate-950 shadow-sky-400/80'
                    : 'bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 text-slate-950 shadow-amber-400/80',
                ].join(' ')}
              >
                <Target className="w-3 h-3" />
                {isAttackerBounce ? '↩️ ย้อนศร!' : 'กดเลือกเป้า!'}
              </div>
            ) : isUnderAttack ? (
              <div className="mb-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-500 text-white text-[10px] sm:text-[11px] font-black border border-amber-200 flex items-center gap-1 animate-bounce whitespace-nowrap relative z-40 shadow-[0_0_18px_rgba(239,68,68,0.95)]">
                <Target className="w-3 h-3" />
                🎯 โดนเล็ง!
              </div>
            ) : (
              isTurn && (
                <div className="mb-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-[#1A110B] text-[9.5px] sm:text-[10.5px] font-black shadow-[0_0_16px_rgba(251,191,36,0.9)] border border-white flex items-center gap-0.5 animate-bounce whitespace-nowrap relative z-30">
                  <Zap className="w-2.5 h-2.5 fill-current" />
                  กำลังเล่น!
                </div>
              )
            )}

            {/* Seat Pod */}
            <div className="relative flex flex-col items-center">
              <div className="relative">
                {/* Escalating Win-Streak Fire Aura! */}
                {p.winStreak > 0 && <WinStreakAura winStreak={p.winStreak} />}

                {/* Red Crosshair Target-Lock Ring When Under Attack */}
                {isUnderAttack && (
                  <span className="pointer-events-none absolute -inset-2 rounded-full border-[3px] border-dashed border-rose-400 animate-streak-ring-spin shadow-[0_0_24px_rgba(239,68,68,0.95)]" />
                )}

                {/* Rotating / Pulsing Outer Turn Ring */}
                {isTurn && !isTargetable && !isUnderAttack && (
                  <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-amber-300 animate-ping opacity-60" />
                )}

                <div
                  className={[
                    `rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center shadow-xl border-2 transition-all relative z-10`,
                    crowded
                      ? 'w-8 h-8 sm:w-11 sm:h-11 text-sm sm:text-xl'
                      : 'w-9 h-9 sm:w-14 sm:h-14 text-lg sm:text-2xl',
                    isTargetable
                      ? 'border-white animate-target-beacon'
                      : isUnderAttack
                        ? 'border-amber-200 ring-4 ring-rose-500 shadow-[0_0_24px_rgba(239,68,68,0.95)]'
                        : isTurn
                          ? 'border-white ring-4 ring-amber-400/80 animate-gold-halo'
                          : !p.alive
                            ? 'border-red-900 grayscale'
                            : 'border-[#D4AF37]/65',
                  ].join(' ')}
                >
                  {av.emoji}
                </div>

                {/* Escalating Win-Streak Fire Badge */}
                {p.winStreak > 0 && (
                  <WinStreakBadge
                    winStreak={p.winStreak}
                    className="absolute -bottom-1 -left-2 z-30"
                  />
                )}

                {p.isHost && (
                  <span
                    title="Host"
                    className="absolute -top-1 -left-1 z-20 w-4 h-4 rounded-full bg-[#241208] border border-[#D4AF37] flex items-center justify-center shadow"
                  >
                    <Crown className="w-2.5 h-2.5 text-[#F5D76E]" />
                  </span>
                )}

                {p.isBot && (
                  <span
                    title="AI CEO"
                    className="absolute -top-1 -right-1 z-20 w-4 h-4 rounded-full bg-violet-950 border border-violet-400 flex items-center justify-center shadow"
                  >
                    <Bot className="w-2.5 h-2.5 text-violet-200" />
                  </span>
                )}

                {p.alive && p.hasTycoonShield && (
                  <span
                    title="กองทุนเจ้าสัว 10 เหรียญ (โล่กันล้มละลาย)"
                    className="absolute -bottom-1 -right-2 z-20 inline-flex items-center gap-0.5 text-[8.5px] font-black px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] border border-[#FFF0B3] shadow-md"
                  >
                    <Shield className="w-2.5 h-2.5 fill-current" />
                    10฿
                  </span>
                )}

                {!p.connected && !p.isBot && p.alive && (
                  <span
                    title="หลุดการเชื่อมต่อ"
                    className="absolute -bottom-1 -left-1 z-20 w-4 h-4 rounded-full bg-rose-950 border border-rose-400 flex items-center justify-center text-rose-300"
                  >
                    <WifiOff className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>

              {/* Nameplate Pill */}
              <div
                className={[
                  '-mt-1.5 px-2 sm:px-2.5 py-0.5 rounded-full border text-center shadow-lg backdrop-blur-sm relative z-20',
                  crowded ? 'max-w-[70px] sm:max-w-[112px]' : 'max-w-[84px] sm:max-w-[132px]',
                  isTurn
                    ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-white text-[#1A110B] shadow-amber-500/50'
                    : !p.alive
                      ? 'bg-[#170907]/90 border-red-900/70 text-stone-500'
                      : 'bg-[#1A0D07]/90 border-[#D4AF37]/50 text-[#F6EFE2]',
                ].join(' ')}
              >
                <div
                  className={`text-[9.5px] sm:text-[11px] font-extrabold truncate leading-tight ${
                    !p.alive ? 'line-through' : ''
                  }`}
                >
                  {p.name}
                </div>
              </div>

              {/* Miniature Fanned Card Backs */}
              {p.alive ? (
                <div className="flex items-center gap-1 mt-0.5">
                  {miniFanCount > 0 && (
                    <div className="flex items-center -space-x-2.5">
                      {Array.from({ length: miniFanCount }).map((_, idx) => {
                        const rot = (idx - (miniFanCount - 1) / 2) * 9;
                        return (
                          <div
                            key={idx}
                            style={{ transform: `rotate(${rot}deg)` }}
                            className="origin-bottom"
                          >
                            <CardBack size="mini" />
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <span
                    className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded border leading-none shadow ${
                      isTurn
                        ? 'bg-amber-400 text-[#1A110B] border-white'
                        : 'bg-[#160B06]/90 text-[#F5D76E] border-[#D4AF37]/45'
                    }`}
                  >
                    {p.handCount}
                  </span>
                  {p.visibleCoinsTotal !== undefined && (
                    <span
                      title={`🦅 สายตาเหยี่ยว: เห็นยอดเหรียญรวม ${p.visibleCoinsTotal}฿`}
                      className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-200 border border-amber-300/75 leading-none shadow"
                    >
                      💰{p.visibleCoinsTotal}฿
                    </span>
                  )}
                </div>
              ) : (
                <div className="-mt-6 z-20 -rotate-12 border-2 border-red-500 bg-red-950/95 px-2 py-0.5 rounded text-[9.5px] font-black tracking-wider text-red-200 shadow-lg">
                  ล้มละลาย
                </div>
              )}

              {amIHost && p.alive && !p.connected && !p.isBot && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEliminateDisconnected(p.id);
                  }}
                  className="mt-1 px-1.5 py-0.5 rounded-md bg-rose-700/90 hover:bg-rose-600 border border-rose-300 text-[9px] font-bold text-white flex items-center gap-0.5 shadow"
                >
                  <UserX className="w-2.5 h-2.5" />
                  ตัดสิทธิ์
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
