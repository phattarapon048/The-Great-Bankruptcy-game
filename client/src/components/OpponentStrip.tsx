import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Crown,
  Shield,
  UserX,
  WifiOff,
} from 'lucide-react';
import { PublicPlayer } from '../../../shared/types';
import { getAvatarById } from '../../../shared/avatars';
import { CardBack } from './CardBack';

interface OpponentStripProps {
  players: PublicPlayer[];
  myId: string;
  currentTurnPlayerId: string | null;
  direction: 1 | -1;
  amIHost: boolean;
  onEliminateDisconnected: (targetId: string) => void;
}

/**
 * Seats arranged around the VIP Poker Table rim:
 * CEO avatar with pulsing metallic gold turn halo, miniature fanned card backs,
 * 10฿ Tycoon Shield badge, and dramatic red "ล้มละลาย" rubber stamp when eliminated.
 */
export const OpponentStrip: React.FC<OpponentStripProps> = ({
  players,
  myId,
  currentTurnPlayerId,
  direction,
  amIHost,
  onEliminateDisconnected,
}) => {
  return (
    <div className="w-full px-2.5 sm:px-4 pt-2 pb-1 relative z-20">
      {/* Top Rim Status Bar */}
      <div className="max-w-5xl mx-auto flex items-center justify-between mb-1.5 px-1">
        <span className="text-[11px] font-semibold text-[#E8D5A8]/85 drop-shadow">
          โต๊ะ VIP ({players.filter((p) => p.alive).length}/{players.length} CEO รอดชีวิต)
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#231008]/90 border border-[#D4AF37]/50 text-[#F5D76E] shadow">
          ทิศทาง:
          {direction === 1 ? (
            <>
              ตามเข็ม <ArrowRight className="w-3 h-3" />
            </>
          ) : (
            <>
              <ArrowLeft className="w-3 h-3" /> ทวนเข็ม
            </>
          )}
        </span>
      </div>

      {/* Seats Row (scrollable on small phones, arched/centered wrap on larger screens) */}
      <div className="max-w-6xl mx-auto flex sm:flex-wrap sm:justify-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar pb-1.5 pt-1 px-0.5">
        {players.map((p) => {
          const isTurn = p.id === currentTurnPlayerId && p.alive;
          const isMe = p.id === myId;
          const av = getAvatarById(p.avatarId);
          const miniFanCount = Math.min(5, Math.max(0, p.handCount));

          return (
            <div
              key={p.id}
              className={[
                'relative shrink-0 min-w-[138px] sm:min-w-[152px] px-2.5 py-2 rounded-2xl border transition-all backdrop-blur-sm',
                !p.alive
                  ? 'bg-[#120806]/85 border-red-900/60 opacity-75'
                  : isTurn
                    ? 'bg-gradient-to-b from-[#3A1C0E]/95 to-[#1F0D07]/95 border-[#F5D76E] animate-gold-halo'
                    : isMe
                      ? 'bg-[#1D120C]/90 border-[#D4AF37]/65 shadow-md'
                      : 'bg-[#170C08]/85 border-[#6E4427]/65 shadow-md',
              ].join(' ')}
            >
              {/* Dramatic Red Rubber Stamp "ล้มละลาย" when Eliminated */}
              {!p.alive && (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-2xl bg-black/30">
                  <div className="-rotate-12 border-2 border-red-500/90 bg-red-950/90 px-2.5 py-0.5 rounded text-[11px] font-black tracking-widest text-red-300 shadow-lg uppercase">
                    ล้มละลาย
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                {/* CEO Avatar Medallion */}
                <div className="relative shrink-0">
                  <span
                    className={[
                      `w-9 h-9 rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center text-base shadow-md border-2`,
                      isTurn
                        ? 'border-[#FFF0B3]'
                        : !p.alive
                          ? 'border-red-800 grayscale'
                          : 'border-[#D4AF37]/75',
                    ].join(' ')}
                  >
                    {av.emoji}
                  </span>
                  {p.isHost && (
                    <span
                      title="Host"
                      className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-[#241208] border border-[#D4AF37] flex items-center justify-center"
                    >
                      <Crown className="w-2.5 h-2.5 text-[#F5D76E]" />
                    </span>
                  )}
                </div>

                {/* Info + Miniature Fanned Card Backs */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    {p.isBot && (
                      <Bot className="w-3 h-3 text-violet-300 shrink-0" />
                    )}
                    <span
                      className={`text-xs font-bold truncate ${
                        !p.alive
                          ? 'line-through text-stone-500'
                          : isTurn
                            ? 'text-[#FFF0B3]'
                            : 'text-[#F6EFE2]'
                      }`}
                    >
                      {p.name}
                    </span>
                    {isMe && (
                      <span className="text-[9px] px-1 rounded bg-[#D4AF37]/25 border border-[#D4AF37]/50 text-[#FFF0B3] font-bold shrink-0">
                        คุณ
                      </span>
                    )}
                  </div>

                  {/* Miniature Fanned Card Backs + Count + 10฿ Shield */}
                  <div className="flex items-center justify-between gap-1.5 mt-1">
                    {p.alive ? (
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center h-[26px] pl-0.5">
                          {miniFanCount === 0 ? (
                            <span className="text-[10px] text-stone-400">0 ใบ</span>
                          ) : (
                            <div className="flex items-center -space-x-2.5">
                              {Array.from({ length: miniFanCount }).map((_, idx) => {
                                const rot = (idx - (miniFanCount - 1) / 2) * 8;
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
                        </div>
                        <span className="text-[10px] font-extrabold text-[#F5D76E] bg-black/45 px-1.5 py-0.5 rounded border border-[#D4AF37]/30 leading-none">
                          {p.handCount}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-red-400 font-bold">
                        ตกรอบแล้ว
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      {p.alive && p.hasTycoonShield && (
                        <span
                          title="กองทุนเจ้าสัว 10 เหรียญ (โล่กันล้มละลาย)"
                          className="inline-flex items-center gap-0.5 text-[9px] font-black px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] shadow"
                        >
                          <Shield className="w-2.5 h-2.5 fill-current" />
                          10฿
                        </span>
                      )}
                      {!p.connected && !p.isBot && p.alive && (
                        <span className="text-rose-400" title="หลุดการเชื่อมต่อ">
                          <WifiOff className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Host Force Eliminate button if player disconnected mid-game */}
              {amIHost && p.alive && !p.connected && !p.isBot && !isMe && (
                <button
                  type="button"
                  onClick={() => onEliminateDisconnected(p.id)}
                  className="mt-1.5 w-full py-0.5 px-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/40 border border-rose-500/50 text-[10px] font-bold text-rose-200 flex items-center justify-center gap-1"
                >
                  <UserX className="w-2.5 h-2.5" />
                  ตัดสิทธิ์ (หลุด)
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
