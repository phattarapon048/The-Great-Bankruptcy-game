import React, { useState } from 'react';
import { Crown, RotateCcw, Skull, Trophy, Users } from 'lucide-react';
import { ClientGameState } from '../../../shared/types';

interface WinnerScreenProps {
  state: ClientGameState;
  onPlayAgain: () => Promise<void>;
  onReturnLobby: () => Promise<void>;
}

export const WinnerScreen: React.FC<WinnerScreenProps> = ({
  state,
  onPlayAgain,
  onReturnLobby,
}) => {
  const [busy, setBusy] = useState(false);
  const me = state.players.find((p) => p.id === state.myId);
  const isHost = Boolean(me?.isHost);
  const isWinner = state.winnerId === state.myId;

  const ranked = [...state.players].sort((a, b) => {
    if (a.alive && !b.alive) return -1;
    if (!a.alive && b.alive) return 1;
    return (b.eliminatedAt ?? 0) - (a.eliminatedAt ?? 0);
  });

  return (
    <div className="min-h-screen bg-wallstreet-grid flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#101726]/95 border-2 border-amber-400/60 rounded-3xl shadow-2xl shadow-amber-500/20 overflow-hidden animate-slide-up">
        <div className="px-6 py-8 text-center bg-gradient-to-b from-amber-500/20 via-amber-500/5 to-transparent border-b border-slate-800">
          <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 shadow-xl shadow-amber-500/30">
            <Trophy className="w-11 h-11" />
          </div>
          <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-400">
            THE GREAT BANKRUPTCY
          </div>
          <h1 className="text-3xl font-extrabold text-white mt-1">
            ชัยชนะของผู้อยู่รอด!
          </h1>
          <p className="text-base text-amber-200 font-bold mt-2">
            👑 CEO {state.winnerName ?? 'ไม่ระบุ'} ครองตลาดแต่เพียงผู้เดียว!
          </p>
          {isWinner && (
            <span className="inline-block mt-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
              ยินดีด้วย! คุณคือเจ้าสัวผู้รอดชีวิตคนสุดท้าย
            </span>
          )}
        </div>

        {/* Ranking */}
        <div className="p-5 space-y-2.5">
          <div className="text-xs font-bold text-slate-400 mb-1">
            สรุปผลประกอบการ CEO ทั้งหมด
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto custom-scroll">
            {ranked.map((p, idx) => (
              <div
                key={p.id}
                className={[
                  'flex items-center justify-between px-4 py-2.5 rounded-xl border',
                  idx === 0
                    ? 'bg-amber-500/15 border-amber-400/50'
                    : 'bg-slate-900/70 border-slate-800',
                ].join(' ')}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-extrabold w-6 text-center text-amber-300">
                    #{idx + 1}
                  </span>
                  <span className="font-bold text-sm text-slate-100">{p.name}</span>
                </div>
                {p.alive ? (
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> ผู้ชนะ
                  </span>
                ) : (
                  <span className="text-xs text-rose-400 flex items-center gap-1">
                    <Skull className="w-3.5 h-3.5" /> ล้มละลาย
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Host Actions */}
        <div className="px-5 py-4 border-t border-slate-800 bg-slate-950/70">
          {isHost ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onReturnLobby();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2"
              >
                <Users className="w-4 h-4" />
                กลับห้องล็อบบี้
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onPlayAgain();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                เล่นอีกครั้งทันที!
              </button>
            </div>
          ) : (
            <div className="text-center text-xs text-slate-400 py-2">
              รอ Host กด "เล่นอีกครั้ง" หรือกลับห้องล็อบบี้...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
