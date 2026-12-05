import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Crown,
  Layers,
  Shield,
  Skull,
  UserX,
  WifiOff,
} from 'lucide-react';
import { PublicPlayer } from '../../../shared/types';
import { getAvatarById } from '../../../shared/avatars';

interface OpponentStripProps {
  players: PublicPlayer[];
  myId: string;
  currentTurnPlayerId: string | null;
  direction: 1 | -1;
  amIHost: boolean;
  onEliminateDisconnected: (targetId: string) => void;
}

export const OpponentStrip: React.FC<OpponentStripProps> = ({
  players,
  myId,
  currentTurnPlayerId,
  direction,
  amIHost,
  onEliminateDisconnected,
}) => {
  return (
    <div className="w-full px-3 pt-2 pb-1">
      <div className="flex items-center justify-between mb-1.5 px-1">
        <span className="text-[11px] font-semibold text-slate-400">
          โต๊ะประชุม CEO ({players.filter((p) => p.alive).length}/{players.length} รอดชีวิต)
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800/90 border border-slate-700 text-amber-300">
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

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {players.map((p) => {
          const isTurn = p.id === currentTurnPlayerId && p.alive;
          const isMe = p.id === myId;
          const av = getAvatarById(p.avatarId);

          return (
            <div
              key={p.id}
              className={[
                'relative shrink-0 min-w-[132px] sm:min-w-[148px] px-2.5 py-2 rounded-2xl border transition-all',
                !p.alive
                  ? 'bg-slate-950/60 border-slate-800/70 opacity-50 grayscale'
                  : isTurn
                    ? 'bg-amber-500/15 border-amber-400 shadow-md shadow-amber-500/20'
                    : isMe
                      ? 'bg-sky-500/10 border-sky-500/40'
                      : 'bg-[#121A2B]/90 border-slate-800',
              ].join(' ')}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center text-base shrink-0 shadow`}
                >
                  {p.alive ? av.emoji : '💀'}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    {p.isHost && (
                      <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                    )}
                    {p.isBot && (
                      <Bot className="w-3 h-3 text-violet-400 shrink-0" />
                    )}
                    <span
                      className={`text-xs font-bold truncate ${
                        !p.alive
                          ? 'line-through text-slate-500'
                          : isTurn
                            ? 'text-amber-200'
                            : 'text-slate-100'
                      }`}
                    >
                      {p.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1 mt-0.5">
                    {p.alive ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-300">
                        <Layers className="w-3 h-3 text-slate-400" />
                        {p.handCount} ใบ
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-400">
                        <Skull className="w-2.5 h-2.5" />
                        ล้มละลาย
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      {p.alive && p.hasTycoonShield && (
                        <span
                          title="กองทุนเจ้าสัว 10 เหรียญ (โล่กันล้มละลาย)"
                          className="inline-flex items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-amber-500/25 border border-amber-400/50 text-amber-300"
                        >
                          <Shield className="w-2.5 h-2.5" />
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

              {isTurn && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
                </span>
              )}

              {amIHost && p.alive && !p.connected && !p.isBot && !isMe && (
                <button
                  type="button"
                  onClick={() => onEliminateDisconnected(p.id)}
                  className="mt-1.5 w-full py-0.5 px-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-[10px] font-bold text-rose-200 flex items-center justify-center gap-1"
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
