import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Timer,
  X,
  Zap,
} from 'lucide-react';
import {
  ActionWindowPublicState,
  Card,
  PublicPlayer,
} from '../../../shared/types';
import { findExactCoinSubset } from '../../../shared/coins';
import { sound } from '../sound';

interface ActionWindowOverlayProps {
  actionWindow: ActionWindowPublicState;
  serverTimeOffset: number;
  myId: string;
  myAlive: boolean;
  myHand: Card[];
  players: PublicPlayer[];
  pickingMirrorCard: Card | null;
  onCancelMirrorPick: () => void;
  onPlayMirror: (mirrorCardId: string, newTargetId: string) => Promise<void>;
  onPass: () => Promise<void>;
}

/**
 * Sleek, non-blocking Action Window Status Strip!
 * Playable interrupt cards (ขัดขวาง!, สะท้อนกลับ, กระเป๋าทุน 5฿) pop up and blink
 * directly in the player's hand instead of covering the poker table with a modal.
 */
export const ActionWindowOverlay: React.FC<ActionWindowOverlayProps> = ({
  actionWindow,
  serverTimeOffset,
  myId,
  myAlive,
  myHand,
  players,
  pickingMirrorCard,
  onCancelMirrorPick,
  onPlayMirror,
  onPass,
}) => {
  const [remainingMs, setRemainingMs] = useState<number>(actionWindow.durationMs);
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

  const topItem = actionWindow.stack[actionWindow.stack.length - 1];
  const isTopActor = topItem.actorId === myId;
  const hasPassed = actionWindow.passedPlayerIds.includes(myId);

  const hasStop = useMemo(
    () => myHand.some((c) => c.type === 'STOP'),
    [myHand]
  );
  const hasMirror = useMemo(
    () => myHand.some((c) => c.type === 'MIRROR'),
    [myHand]
  );
  const hasExact5Coins = useMemo(
    () => Boolean(findExactCoinSubset(myHand, 5)),
    [myHand]
  );

  const canStop = myAlive && !isTopActor && hasStop;
  const canBribeStop = myAlive && !isTopActor && hasExact5Coins;
  const canMirror =
    myAlive &&
    hasMirror &&
    !actionWindow.isCurrentlyCanceled &&
    actionWindow.isMirrorable &&
    actionWindow.currentEffectiveTargetId === myId;
  const canAnyInterrupt = canStop || canMirror || canBribeStop;

  const mirrorTargets = useMemo(
    () => players.filter((p) => p.alive && p.id !== myId),
    [players, myId]
  );

  const pct = Math.min(
    100,
    Math.max(0, (remainingMs / actionWindow.durationMs) * 100)
  );
  const secondsDisplay = (remainingMs / 1000).toFixed(1);

  return (
    <>
      {/* Sleek Top Non-Blocking Status Bar */}
      <div className="fixed inset-x-0 top-[52px] sm:top-14 z-40 px-3 flex justify-center pointer-events-none">
        <div
          className={[
            'pointer-events-auto w-full max-w-xl bg-[#0D1322]/92 backdrop-blur-md border rounded-2xl shadow-2xl overflow-hidden animate-slide-up transition-colors',
            canAnyInterrupt
              ? 'border-amber-300 shadow-amber-500/30'
              : 'border-slate-600/80 shadow-black/50',
          ].join(' ')}
        >
          {/* Countdown Progress Bar */}
          <div className="h-1.5 w-full bg-slate-900 overflow-hidden">
            <div
              className={[
                'h-full transition-[width] duration-75',
                pct < 30
                  ? 'bg-gradient-to-r from-red-500 to-rose-400'
                  : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300',
              ].join(' ')}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="px-3 py-2 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                className={[
                  'w-7 h-7 rounded-xl border flex items-center justify-center shrink-0',
                  canAnyInterrupt
                    ? 'bg-amber-500/25 border-amber-300 text-amber-200 animate-pulse'
                    : 'bg-slate-800/80 border-slate-600 text-slate-300',
                ].join(' ')}
              >
                <Zap className="w-4 h-4" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {actionWindow.stack.length > 1 && (
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-rose-500/25 border border-rose-400/50 text-rose-200 shrink-0">
                      ซ้อน #{actionWindow.stack.length}
                    </span>
                  )}
                  <span className="text-xs font-extrabold text-amber-100 truncate">
                    {topItem.label}
                  </span>
                </div>

                <div className="text-[10.5px] leading-tight mt-0.5 flex items-center gap-1.5 flex-wrap">
                  {actionWindow.isCurrentlyCanceled ? (
                    <span className="text-rose-300 font-bold">
                      🚫 กำลังจะถูกยกเลิก!
                    </span>
                  ) : actionWindow.currentEffectiveTargetName ? (
                    <span className="text-emerald-300 font-semibold">
                      เป้า: {actionWindow.currentEffectiveTargetName}
                    </span>
                  ) : (
                    <span className="text-emerald-300 font-semibold">
                      กำลังจะออกผล
                    </span>
                  )}

                  {canAnyInterrupt && (
                    <span className="inline-flex items-center gap-1 text-amber-300 font-extrabold animate-pulse">
                      <Sparkles className="w-3 h-3" />
                      แตะการ์ดที่กระพริบในมือเพื่อแทรก!
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-slate-900 border border-slate-700 font-mono font-extrabold text-xs text-amber-300">
                <Timer className="w-3 h-3" />
                {secondsDisplay}s
              </div>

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
                  'px-2.5 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1 border transition-all whitespace-nowrap',
                  myAlive && !isTopActor && !hasPassed
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-500'
                    : 'bg-slate-900/60 text-slate-500 border-slate-800 cursor-default',
                ].join(' ')}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                {isTopActor
                  ? 'รอคนอื่น'
                  : hasPassed
                    ? 'ผ่านแล้ว'
                    : 'ผ่าน (ไม่ขัด)'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Mirror Target Chooser Bar (appears ONLY after player taps glowing Mirror card) */}
      {pickingMirrorCard && canMirror && (
        <div className="fixed inset-x-0 bottom-[225px] sm:bottom-[245px] z-50 px-3 flex justify-center pointer-events-none">
          <div className="pointer-events-auto w-full max-w-md bg-[#0A182E]/96 backdrop-blur-md border-2 border-sky-400 rounded-2xl p-3 shadow-[0_12px_36px_rgba(14,165,233,0.45)] animate-slide-up space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-200">
                <ShieldCheck className="w-4 h-4 text-sky-300" />
                สะท้อนกลับ! เลือก CEO ที่จะโยนผลไปใส่แทน:
              </div>
              <button
                type="button"
                onClick={onCancelMirrorPick}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                title="ยกเลิก"
              >
                <X className="w-3.5 h-3.5" />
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
                      await onPlayMirror(pickingMirrorCard.id, t.id);
                    } finally {
                      setBusy(false);
                      onCancelMirrorPick();
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 hover:brightness-110 text-slate-950 font-extrabold text-xs shadow-md transition-transform active:scale-95"
                >
                  โยนให้ {t.name}
                  {t.id === actionWindow.stack[0].actorId ? ' (ย้อนศร!)' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
