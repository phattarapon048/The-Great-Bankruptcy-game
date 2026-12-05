import React from 'react';
import { Bot, Crown, Shield, UserX, WifiOff, Zap } from 'lucide-react';
import { PublicPlayer } from '../../../shared/types';
import { getAvatarById } from '../../../shared/avatars';
import { CardBack } from './CardBack';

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

interface OpponentStripProps {
  players: PublicPlayer[];
  myId: string;
  currentTurnPlayerId: string | null;
  amIHost: boolean;
  onEliminateDisconnected: (targetId: string) => void;
}

/**
 * Oval Poker Table Seats with unmistakable active-turn spotlight,
 * bouncing "ตานี้!" pointer pill, and dimmed inactive seats for instant readability.
 */
export const OpponentStrip: React.FC<OpponentStripProps> = ({
  players,
  myId,
  currentTurnPlayerId,
  amIHost,
  onEliminateDisconnected,
}) => {
  const seats = getOrderedOpponentsWithSeats(players, myId);
  const crowded = seats.length >= 6;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      {seats.map(({ player: p, left, top }) => {
        const isTurn = p.id === currentTurnPlayerId && p.alive;
        const av = getAvatarById(p.avatarId);
        const miniFanCount = Math.min(4, Math.max(0, p.handCount));

        return (
          <div
            key={p.id}
            style={{
              left: `${left}%`,
              top: `${top}%`,
            }}
            className={[
              'pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center select-none transition-all duration-300',
              isTurn ? 'z-30 scale-110' : p.alive ? 'z-20 opacity-80' : 'z-10 opacity-65',
            ].join(' ')}
          >
            {/* Golden Spotlight Glow Behind Active Turn Seat */}
            {isTurn && (
              <div className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.45)_0%,rgba(212,175,55,0.16)_50%,transparent_75%)] blur-sm" />
            )}

            {/* Bouncing "⚡ ตานี้!" Pointer Badge Directly Above Active Opponent */}
            {isTurn && (
              <div className="mb-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-[#1A110B] text-[9.5px] sm:text-[10.5px] font-black shadow-[0_0_16px_rgba(251,191,36,0.9)] border border-white flex items-center gap-0.5 animate-bounce whitespace-nowrap relative z-30">
                <Zap className="w-2.5 h-2.5 fill-current" />
                กำลังเล่น!
              </div>
            )}

            {/* Seat Pod */}
            <div className="relative flex flex-col items-center">
              <div className="relative">
                {/* Rotating / Pulsing Outer Turn Ring */}
                {isTurn && (
                  <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-amber-300 animate-ping opacity-60" />
                )}

                <div
                  className={[
                    `rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center shadow-xl border-2 transition-all relative z-10`,
                    crowded
                      ? 'w-8 h-8 sm:w-11 sm:h-11 text-sm sm:text-xl'
                      : 'w-9 h-9 sm:w-14 sm:h-14 text-lg sm:text-2xl',
                    isTurn
                      ? 'border-white ring-4 ring-amber-400/80 animate-gold-halo'
                      : !p.alive
                        ? 'border-red-900 grayscale'
                        : 'border-[#D4AF37]/65',
                  ].join(' ')}
                >
                  {av.emoji}
                </div>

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
                </div>
              ) : (
                <div className="-mt-6 z-20 -rotate-12 border-2 border-red-500 bg-red-950/95 px-2 py-0.5 rounded text-[9.5px] font-black tracking-wider text-red-200 shadow-lg">
                  ล้มละลาย
                </div>
              )}

              {amIHost && p.alive && !p.connected && !p.isBot && (
                <button
                  type="button"
                  onClick={() => onEliminateDisconnected(p.id)}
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
