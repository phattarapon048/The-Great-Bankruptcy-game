import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react';
import {
  ActionWindowPublicState,
  Card,
  PublicPlayer,
} from '../../../shared/types';
import { findExactCoinSubset } from '../../../shared/coins';
import { getAvatarById } from '../../../shared/avatars';
import { sound } from '../sound';

interface ActionWindowOverlayProps {
  actionWindow: ActionWindowPublicState;
  serverTimeOffset: number;
  myId: string;
  myAlive: boolean;
  myHand: Card[];
  players: PublicPlayer[];
  blackMarketDiscount?: number;
  bribeExtraDiscount?: number;
  onPass: () => Promise<void>;
}

/**
 * Sleek, non-blocking Action Window Status Strip with instant visual
 * Attacker Avatar -> Target Avatar matchup badge so you know in 0.1s
 * whether YOU or someone else is being targeted!
 */
export const ActionWindowOverlay: React.FC<ActionWindowOverlayProps> = ({
  actionWindow,
  serverTimeOffset,
  myId,
  myAlive,
  myHand,
  players,
  blackMarketDiscount = 0,
  bribeExtraDiscount = 0,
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

  const actorPlayer = players.find((p) => p.id === topItem.actorId);
  const targetPlayer = actionWindow.currentEffectiveTargetId
    ? players.find((p) => p.id === actionWindow.currentEffectiveTargetId)
    : undefined;
  const actorAv = actorPlayer ? getAvatarById(actorPlayer.avatarId) : null;
  const targetAv = targetPlayer ? getAvatarById(targetPlayer.avatarId) : null;

  const isMeTarget =
    !actionWindow.isCurrentlyCanceled &&
    actionWindow.currentEffectiveTargetId === myId;

  const hasStop = useMemo(
    () => myHand.some((c) => c.type === 'STOP'),
    [myHand]
  );
  const hasMirror = useMemo(
    () => myHand.some((c) => c.type === 'MIRROR'),
    [myHand]
  );
  const hasExact5Coins = useMemo(
    () =>
      Boolean(
        findExactCoinSubset(
          myHand,
          Math.max(1, 5 - blackMarketDiscount - bribeExtraDiscount)
        )
      ),
    [myHand, blackMarketDiscount, bribeExtraDiscount]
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

  const pct = Math.min(
    100,
    Math.max(0, (remainingMs / actionWindow.durationMs) * 100)
  );
  const secondsDisplay = (remainingMs / 1000).toFixed(1);

  return (
    <div className="fixed inset-x-0 top-[52px] sm:top-14 z-40 px-3 flex justify-center pointer-events-none">
      <div
        className={[
          'pointer-events-auto w-full max-w-xl bg-[#0D1322]/94 backdrop-blur-md border-2 rounded-2xl shadow-2xl overflow-hidden animate-slide-up transition-colors',
          isMeTarget
            ? 'border-rose-400 shadow-[0_0_28px_rgba(239,68,68,0.55)]'
            : canAnyInterrupt
              ? 'border-amber-300 shadow-amber-500/30'
              : 'border-slate-600/80 shadow-black/50',
        ].join(' ')}
      >
        <div className="h-1.5 w-full bg-slate-900 overflow-hidden">
          <div
            className={[
              'h-full transition-[width] duration-75',
              isMeTarget || pct < 30
                ? 'bg-gradient-to-r from-red-500 to-rose-400'
                : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300',
            ].join(' ')}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="px-3 py-2 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {/* Visual Attacker Avatar -> Target Avatar Matchup */}
            {actorAv && targetAv && !actionWindow.isCurrentlyCanceled ? (
              <div className="flex items-center gap-1 shrink-0 px-1.5 py-1 rounded-xl bg-black/45 border border-white/15">
                <span
                  className={`w-6 h-6 rounded-full bg-gradient-to-br ${actorAv.gradient} flex items-center justify-center text-xs border border-white/60`}
                  title={actorPlayer?.name}
                >
                  {actorAv.emoji}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span
                  className={`w-6 h-6 rounded-full bg-gradient-to-br ${targetAv.gradient} flex items-center justify-center text-xs border-2 ${
                    isMeTarget
                      ? 'border-rose-400 ring-2 ring-rose-500/70 animate-pulse'
                      : 'border-amber-300'
                  }`}
                  title={targetPlayer?.name}
                >
                  {targetAv.emoji}
                </span>
              </div>
            ) : (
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
            )}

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
                ) : isMeTarget ? (
                  <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-black animate-pulse">
                    🎯 คุณกำลังโดน!
                  </span>
                ) : actionWindow.currentEffectiveTargetName ? (
                  <span className="text-orange-300 font-bold">
                    🎯 เป้าหมาย: {actionWindow.currentEffectiveTargetName}
                  </span>
                ) : (
                  <span className="text-emerald-300 font-semibold">
                    กำลังจะออกผล
                  </span>
                )}

                {canAnyInterrupt && (
                  <span className="inline-flex items-center gap-1 text-amber-300 font-extrabold animate-pulse">
                    <Sparkles className="w-3 h-3" />
                    แตะการ์ดกระพริบในมือ!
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
  );
};
