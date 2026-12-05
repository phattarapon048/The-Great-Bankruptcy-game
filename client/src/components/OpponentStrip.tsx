import React from 'react';
import { Bot, Crown, Shield, UserX, WifiOff } from 'lucide-react';
import { PublicPlayer } from '../../../shared/types';
import { getAvatarById } from '../../../shared/avatars';
import { CardBack } from './CardBack';

export interface SeatedOpponent {
  player: PublicPlayer;
  /** Horizontal percentage (0-100) around oval poker table */
  left: number;
  /** Vertical percentage (0-100) around oval poker table */
  top: number;
  /** Direction vector for flying card animations */
  side: 'left' | 'top' | 'right';
}

const SEAT_LAYOUTS: Record<number, Array<[number, number]>> = {
  1: [[50, 12]],
  2: [
    [22, 16],
    [78, 16],
  ],
  3: [
    [11, 46],
    [50, 11],
    [89, 46],
  ],
  4: [
    [10, 52],
    [27, 13],
    [73, 13],
    [90, 52],
  ],
  5: [
    [10, 56],
    [19, 17],
    [50, 10],
    [81, 17],
    [90, 56],
  ],
  6: [
    [10, 62],
    [13, 25],
    [36, 10],
    [64, 10],
    [87, 25],
    [90, 62],
  ],
  7: [
    [10, 64],
    [11, 30],
    [29, 11],
    [50, 9],
    [71, 11],
    [89, 30],
    [90, 64],
  ],
  8: [
    [10, 66],
    [10, 35],
    [23, 13],
    [41, 9],
    [59, 9],
    [77, 13],
    [90, 35],
    [90, 66],
  ],
  9: [
    [10, 68],
    [10, 39],
    [18, 16],
    [34, 9],
    [50, 8],
    [66, 9],
    [82, 16],
    [90, 39],
    [90, 68],
  ],
};

/**
 * Orders opponents clockwise starting from the player sitting at bottom (6 o'clock)
 * and assigns balanced oval poker table seat coordinates.
 */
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
      // Sweep from 195 deg (lower-left) over 270 deg (top) to 345 deg (lower-right)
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
 * Renders opponents physically seated around the oval VIP Poker Table rim
 * (Left, Top-Left, Top, Top-Right, Right) facing the center emerald felt.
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
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center select-none"
          >
            {/* Seat Pod */}
            <div className="relative flex flex-col items-center">
              {/* Avatar Medallion + Turn Gold Halo */}
              <div className="relative">
                <div
                  className={[
                    `rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center shadow-xl border-2 transition-all`,
                    crowded
                      ? 'w-9 h-9 sm:w-11 sm:h-11 text-base sm:text-xl'
                      : 'w-11 h-11 sm:w-13 sm:h-13 text-xl sm:text-2xl',
                    isTurn
                      ? 'border-[#FFF0B3] scale-110 animate-gold-halo'
                      : !p.alive
                        ? 'border-red-900 grayscale opacity-60'
                        : 'border-[#D4AF37]/80',
                  ].join(' ')}
                >
                  {av.emoji}
                </div>

                {/* Host Crown */}
                {p.isHost && (
                  <span
                    title="Host"
                    className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-[#241208] border border-[#D4AF37] flex items-center justify-center shadow"
                  >
                    <Crown className="w-2.5 h-2.5 text-[#F5D76E]" />
                  </span>
                )}

                {/* Bot Badge */}
                {p.isBot && (
                  <span
                    title="AI CEO"
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-violet-950 border border-violet-400 flex items-center justify-center shadow"
                  >
                    <Bot className="w-2.5 h-2.5 text-violet-200" />
                  </span>
                )}

                {/* 10฿ Tycoon Shield Golden Poker Chip */}
                {p.alive && p.hasTycoonShield && (
                  <span
                    title="กองทุนเจ้าสัว 10 เหรียญ (โล่กันล้มละลาย)"
                    className="absolute -bottom-1 -right-2 inline-flex items-center gap-0.5 text-[8.5px] font-black px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] border border-[#FFF0B3] shadow-md"
                  >
                    <Shield className="w-2.5 h-2.5 fill-current" />
                    10฿
                  </span>
                )}

                {/* Disconnect Icon */}
                {!p.connected && !p.isBot && p.alive && (
                  <span
                    title="หลุดการเชื่อมต่อ"
                    className="absolute -bottom-1 -left-1 w-4 h-4 rounded-full bg-rose-950 border border-rose-400 flex items-center justify-center text-rose-300"
                  >
                    <WifiOff className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>

              {/* Nameplate Pill */}
              <div
                className={[
                  '-mt-1.5 px-2 py-0.5 rounded-full border text-center shadow-lg backdrop-blur-sm relative z-10',
                  crowded ? 'max-w-[78px] sm:max-w-[106px]' : 'max-w-[96px] sm:max-w-[122px]',
                  isTurn
                    ? 'bg-[#381A0C]/95 border-[#F5D76E] text-[#FFF0B3]'
                    : !p.alive
                      ? 'bg-[#170907]/90 border-red-900/70 text-stone-500'
                      : 'bg-[#1A0D07]/90 border-[#D4AF37]/55 text-[#F6EFE2]',
                ].join(' ')}
              >
                <div
                  className={`text-[10px] sm:text-[11px] font-bold truncate leading-tight ${
                    !p.alive ? 'line-through' : ''
                  }`}
                >
                  {p.name}
                </div>
              </div>

              {/* Miniature Fanned Card Backs Under Nameplate */}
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
                  <span className="text-[9.5px] font-extrabold text-[#F5D76E] bg-[#160B06]/90 px-1.5 py-0.5 rounded border border-[#D4AF37]/45 leading-none shadow">
                    {p.handCount}
                  </span>
                </div>
              ) : (
                <div className="-mt-6 z-20 -rotate-12 border-2 border-red-500 bg-red-950/95 px-2 py-0.5 rounded text-[9.5px] font-black tracking-wider text-red-200 shadow-lg">
                  ล้มละลาย
                </div>
              )}

              {/* Host Force Eliminate button if player disconnected mid-game */}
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
