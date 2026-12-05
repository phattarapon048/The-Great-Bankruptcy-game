import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Coins,
  ShieldCheck,
  Timer,
  Zap,
} from 'lucide-react';
import {
  ActionWindowPublicState,
  Card,
  PublicPlayer,
} from '../../../shared/types';
import {
  findExactCoinSubset,
  formatCoinSelectionSummary,
} from '../../../shared/coins';
import { sound } from '../sound';

interface ActionWindowOverlayProps {
  actionWindow: ActionWindowPublicState;
  serverTimeOffset: number;
  myId: string;
  myAlive: boolean;
  myHand: Card[];
  players: PublicPlayer[];
  onPlayStop: (stopCardId: string) => Promise<void>;
  onPlayBribeStop: (coinCardIds: string[]) => Promise<void>;
  onPlayMirror: (mirrorCardId: string, newTargetId: string) => Promise<void>;
  onPass: () => Promise<void>;
}

export const ActionWindowOverlay: React.FC<ActionWindowOverlayProps> = ({
  actionWindow,
  serverTimeOffset,
  myId,
  myAlive,
  myHand,
  players,
  onPlayStop,
  onPlayBribeStop,
  onPlayMirror,
  onPass,
}) => {
  const [remainingMs, setRemainingMs] = useState<number>(actionWindow.durationMs);
  const [pickingMirrorTarget, setPickingMirrorTarget] = useState(false);
  const [busy, setBusy] = useState(false);
  const lastTickSecRef = useRef<number>(-1);

  useEffect(() => {
    lastTickSecRef.current = -1;
    const update = () => {
      const approxServerNow = Date.now() + serverTimeOffset;
      const rem = Math.max(0, actionWindow.expiresAt - approxServerNow);
      setRemainingMs(rem);

      const ceilSec = Math.ceil(rem / 1000);
      if (ceilSec > 0 && ceilSec <= 3 && ceilSec !== lastTickSecRef.current) {
        lastTickSecRef.current = ceilSec;
        sound.playTick(ceilSec === 1);
      }
    };
    update();
    const interval = setInterval(update, 50);
    return () => clearInterval(interval);
  }, [actionWindow.expiresAt, serverTimeOffset]);

  useEffect(() => {
    setPickingMirrorTarget(false);
  }, [actionWindow.stack.length]);

  const topItem = actionWindow.stack[actionWindow.stack.length - 1];
  const isTopActor = topItem.actorId === myId;
  const hasPassed = actionWindow.passedPlayerIds.includes(myId);

  const stopCard = useMemo(
    () => myHand.find((c) => c.type === 'STOP') ?? null,
    [myHand]
  );
  const mirrorCard = useMemo(
    () => myHand.find((c) => c.type === 'MIRROR') ?? null,
    [myHand]
  );
  const exact5Coins = useMemo(() => findExactCoinSubset(myHand, 5), [myHand]);
  const coin5Summary = useMemo(
    () => (exact5Coins ? formatCoinSelectionSummary(myHand, exact5Coins) : ''),
    [myHand, exact5Coins]
  );

  const canStop = myAlive && !isTopActor && Boolean(stopCard) && !busy;
  const canBribeStop = myAlive && !isTopActor && Boolean(exact5Coins) && !busy;
  const canMirror =
    myAlive &&
    Boolean(mirrorCard) &&
    !actionWindow.isCurrentlyCanceled &&
    actionWindow.isMirrorable &&
    actionWindow.currentEffectiveTargetId === myId &&
    !busy;

  const mirrorTargets = useMemo(
    () => players.filter((p) => p.alive && p.id !== myId),
    [players, myId]
  );

  const pct = Math.min(100, Math.max(0, (remainingMs / actionWindow.durationMs) * 100));
  const secondsDisplay = (remainingMs / 1000).toFixed(1);

  return (
    <div className="fixed inset-x-0 top-14 sm:top-16 z-40 px-3 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-lg bg-[#0E1525]/95 backdrop-blur-md border-2 border-amber-400/70 rounded-3xl shadow-2xl shadow-amber-500/25 overflow-hidden animate-slide-up">
        <div className="h-2 w-full bg-slate-900 overflow-hidden">
          <div
            className={[
              'h-full transition-[width] duration-75',
              pct < 30
                ? 'bg-gradient-to-r from-red-500 to-rose-400'
                : 'bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-300',
            ].join(' ')}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 animate-pulse">
                <Zap className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  ACTION WINDOW — ขัดขวางได้!
                </div>
                <div className="text-[11px] text-slate-400">
                  {actionWindow.isCurrentlyCanceled ? (
                    <span className="text-rose-300 font-semibold">
                      สถานะปัจจุบัน: กำลังจะถูกยกเลิก!
                    </span>
                  ) : actionWindow.currentEffectiveTargetName ? (
                    <span className="text-emerald-300 font-semibold">
                      เป้าหมายปัจจุบัน: CEO {actionWindow.currentEffectiveTargetName}
                    </span>
                  ) : (
                    <span className="text-emerald-300 font-semibold">
                      สถานะปัจจุบัน: กำลังจะออกผล
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700 font-mono font-extrabold text-sm text-amber-300">
              <Timer className="w-3.5 h-3.5" />
              {secondsDisplay}s
            </div>
          </div>

          <div className="space-y-1.5 max-h-32 overflow-y-auto custom-scroll bg-slate-950/70 border border-slate-800 rounded-2xl p-2.5">
            {actionWindow.stack.map((item, idx) => (
              <div
                key={item.id}
                className={[
                  'text-xs px-2.5 py-1.5 rounded-xl flex items-center gap-2',
                  idx === actionWindow.stack.length - 1
                    ? 'bg-amber-500/15 border border-amber-400/35 text-amber-100 font-semibold'
                    : 'bg-slate-900/70 text-slate-300',
                ].join(' ')}
              >
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                  #{idx + 1}
                </span>
                <span className="leading-snug">{item.label}</span>
              </div>
            ))}
          </div>

          {pickingMirrorTarget && canMirror && mirrorCard ? (
            <div className="bg-sky-500/10 border border-sky-400/40 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-200">
                  🪞 เลือก CEO ที่จะโยนผลไปใส่แทน:
                </span>
                <button
                  type="button"
                  onClick={() => setPickingMirrorTarget(false)}
                  className="text-[11px] text-slate-400 hover:text-slate-200"
                >
                  ยกเลิก
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mirrorTargets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await onPlayMirror(mirrorCard.id, t.id);
                      } finally {
                        setBusy(false);
                        setPickingMirrorTarget(false);
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow"
                  >
                    โยนให้ {t.name}
                    {t.id === actionWindow.stack[0].actorId ? ' (ย้อนศร!)' : ''}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!canStop}
                onClick={async () => {
                  if (!stopCard) return;
                  setBusy(true);
                  try {
                    await onPlayStop(stopCard.id);
                  } finally {
                    setBusy(false);
                  }
                }}
                className={[
                  'py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all',
                  canStop
                    ? 'bg-rose-500 hover:bg-rose-400 text-white border-rose-300 shadow-lg shadow-rose-500/25'
                    : 'bg-slate-900/70 text-slate-500 border-slate-800 cursor-not-allowed',
                ].join(' ')}
              >
                <Ban className="w-4 h-4 shrink-0" />
                กูว่าไม่เวิร์คว่ะ
              </button>

              <button
                type="button"
                disabled={!canBribeStop}
                onClick={async () => {
                  if (!exact5Coins) return;
                  setBusy(true);
                  try {
                    await onPlayBribeStop(exact5Coins);
                  } finally {
                    setBusy(false);
                  }
                }}
                className={[
                  'py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all',
                  canBribeStop
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/25'
                    : 'bg-slate-900/70 text-slate-500 border-slate-800 cursor-not-allowed',
                ].join(' ')}
              >
                <Coins className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  จ่าย 5฿ ยัดซอง{canBribeStop && coin5Summary ? ` (${coin5Summary})` : ''}
                </span>
              </button>

              <button
                type="button"
                disabled={!canMirror}
                onClick={() => setPickingMirrorTarget(true)}
                className={[
                  'py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all',
                  canMirror
                    ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 border-sky-300 shadow-lg shadow-sky-500/25 animate-pulse-urgent'
                    : 'bg-slate-900/70 text-slate-500 border-slate-800 cursor-not-allowed',
                ].join(' ')}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                กูไม่รับ (โยนต่อ!)
              </button>

              <button
                type="button"
                disabled={!myAlive || isTopActor || hasPassed || busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onPass();
                  } finally {
                    setBusy(false);
                  }
                }}
                className={[
                  'py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all',
                  myAlive && !isTopActor && !hasPassed
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                    : 'bg-slate-900/50 text-slate-500 border-slate-800 cursor-default',
                ].join(' ')}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {isTopActor
                  ? 'รอคนอื่นตัดสินใจ...'
                  : hasPassed
                    ? 'ผ่านแล้ว ✓'
                    : 'ผ่าน / ไม่ขัด'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
