import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Layers,
  ScrollText,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import { ClientGameState } from '../../../shared/types';
import { CARD_DEFINITIONS } from '../../../shared/cards';
import { CardView } from './CardView';

interface CenterTableProps {
  state: ClientGameState;
  serverTimeOffset: number;
  isMyTurn: boolean;
  canDrawNow: boolean;
  onDraw: () => void;
}

export const CenterTable: React.FC<CenterTableProps> = ({
  state,
  serverTimeOffset,
  isMyTurn,
  canDrawNow,
  onDraw,
}) => {
  const [logExpanded, setLogExpanded] = useState(false);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!state.turnExpiresAt || state.turnSubPhase === 'ACTION_WINDOW') {
      setTurnSecondsLeft(null);
      return;
    }
    const tick = () => {
      const approxNow = Date.now() + serverTimeOffset;
      const secs = Math.max(0, Math.ceil((state.turnExpiresAt! - approxNow) / 1000));
      setTurnSecondsLeft(secs);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [state.turnExpiresAt, state.turnSubPhase, serverTimeOffset]);

  const turnPlayer = state.players.find((p) => p.id === state.currentTurnPlayerId);

  const lastSkillName = state.lastPlayedSkill
    ? CARD_DEFINITIONS[state.lastPlayedSkill.cardType].name
    : null;
  const mimickedName =
    state.lastPlayedSkill?.cardType === 'MIMIC' &&
    state.lastPlayedSkill.effectiveType
      ? CARD_DEFINITIONS[state.lastPlayedSkill.effectiveType].name
      : null;

  let statusBannerText = turnPlayer
    ? isMyTurn
      ? '🎯 เทิร์นของคุณ! ลงสกิล ซื้อตลาดมืด หรือจั่วการ์ดเพื่อจบเทิร์น'
      : `⏳ เทิร์นของ ${turnPlayer.isBot ? '🤖 ' : 'CEO '}${turnPlayer.name}`
    : 'กำลังเตรียมเทิร์น...';

  if (state.turnSubPhase === 'RESOLVING_FAVOR' && state.pendingFavor) {
    statusBannerText = `🤝 รอ CEO ${state.pendingFavor.targetName} เลือกส่งการ์ดให้ CEO ${state.pendingFavor.requesterName}...`;
  } else if (state.turnSubPhase === 'RESOLVING_DEFUSE' && state.pendingDefuse) {
    statusBannerText = `💣 CEO ${state.pendingDefuse.playerName} จั่วโดนล้มละลาย! กำลังกู้วิกฤต...`;
  } else if (state.turnSubPhase === 'RESOLVING_REINSERT' && state.pendingReinsert) {
    statusBannerText = `🤫 CEO ${state.pendingReinsert.playerName} กำลังแอบเสียบการ์ดล้มละลายกลับกองจั่ว...`;
  } else if (state.turnSubPhase === 'RESOLVING_SEE_FUTURE') {
    statusBannerText = `👁️ CEO ${turnPlayer?.name ?? ''} กำลังแอบดูโผ 3 ใบบนสุดของกองจั่ว...`;
  }

  const recentLogs = [...state.logs].reverse();

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-3 py-2 gap-3 min-h-0">
      {/* Turn Banner, AFK Countdown & Pending +2 Debt Badge */}
      <div className="w-full max-w-2xl flex flex-wrap items-center justify-center gap-2">
        <div
          className={[
            'px-4 py-1.5 rounded-full border text-xs sm:text-sm font-bold text-center shadow',
            isMyTurn && state.turnSubPhase === 'ACTION'
              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
              : 'bg-slate-900/90 border-slate-700/80 text-slate-200',
          ].join(' ')}
        >
          {statusBannerText}
        </div>

        {turnSecondsLeft !== null && (
          <div
            className={[
              'px-3 py-1.5 rounded-full border text-xs font-extrabold font-mono flex items-center gap-1',
              turnSecondsLeft <= 10
                ? 'bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse'
                : 'bg-slate-900/90 border-slate-700 text-sky-300',
            ].join(' ')}
          >
            <Clock className="w-3.5 h-3.5" />
            {turnSecondsLeft}s
          </div>
        )}

        {state.pendingDraws > 0 && (
          <div className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-lg shadow-red-600/30 animate-pulse-urgent">
            <Flame className="w-4 h-4 fill-current" />
            โทษจั่วสะสม: +{state.pendingDraws} ใบ!
          </div>
        )}
      </div>

      {/* Center Cards: Draw Deck & Discard Pile */}
      <div className="flex items-center justify-center gap-5 sm:gap-10">
        {/* Draw Deck */}
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            disabled={!canDrawNow}
            onClick={onDraw}
            className={[
              'relative w-[124px] h-[174px] sm:w-[136px] sm:h-[190px] rounded-2xl p-[2px] bg-gradient-to-br transition-all select-none',
              canDrawNow
                ? 'from-amber-400 via-orange-500 to-red-500 hover:-translate-y-1.5 cursor-pointer shadow-xl shadow-amber-500/25'
                : 'from-slate-600 via-slate-700 to-slate-800 cursor-default opacity-85',
            ].join(' ')}
          >
            <div className="w-full h-full rounded-[14px] bg-[#0D1322] flex flex-col items-center justify-between p-3 relative overflow-hidden">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(245,158,11,0.18),transparent_65%)]" />
              <span className="relative z-10 text-[10px] font-bold uppercase tracking-wider text-amber-300/90">
                กองจั่ว (DECK)
              </span>

              <div className="relative z-10 flex flex-col items-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 mb-1">
                  <TrendingDown className="w-6 h-6" />
                </div>
                <span className="text-2xl font-extrabold text-white leading-none">
                  {state.drawDeckCount}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">ใบที่เหลือ</span>
              </div>

              <span
                className={`relative z-10 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  canDrawNow
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {canDrawNow
                  ? state.pendingDraws > 0
                    ? `แตะจั่ว (เหลือ ${state.pendingDraws})`
                    : 'แตะเพื่อจั่ว'
                  : 'รอรอบจั่ว'}
              </span>
            </div>
          </button>
          <span className="text-[11px] text-slate-400 font-medium">
            {state.mode === 'HARDCORE' ? '🔥 ฮาร์ดคอร์' : '🛡️ โหมดปกติ'}
          </span>
        </div>

        {/* Discard Pile */}
        <div className="flex flex-col items-center gap-1.5">
          {state.discardPileTop ? (
            <CardView card={state.discardPileTop} size="md" />
          ) : (
            <div className="w-[124px] h-[174px] sm:w-[136px] sm:h-[190px] rounded-2xl border-2 border-dashed border-slate-700/80 bg-slate-900/40 flex flex-col items-center justify-center p-3 text-center">
              <Layers className="w-7 h-7 text-slate-600 mb-1.5" />
              <span className="text-xs font-semibold text-slate-500">กองทิ้งว่าง</span>
              <span className="text-[10px] text-slate-600 mt-0.5">ยังไม่มีการ์ดถูกเล่น</span>
            </div>
          )}
          <div className="text-[11px] text-center max-w-[170px]">
            {lastSkillName ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/30 text-fuchsia-200 font-semibold truncate max-w-full">
                <Sparkles className="w-3 h-3 shrink-0 text-amber-300" />
                <span className="truncate">
                  สกิลล่าสุด: {lastSkillName}
                  {mimickedName ? ` (${mimickedName})` : ''}
                </span>
              </span>
            ) : (
              <span className="text-slate-500">สกิลล่าสุด: ยังไม่มี</span>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Live Action Log */}
      <div className="w-full max-w-2xl bg-[#101726]/90 border border-slate-800/90 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setLogExpanded((v) => !v)}
          className="w-full px-3.5 py-2 flex items-center justify-between text-xs hover:bg-slate-800/40 transition-colors"
        >
          <div className="flex items-center gap-2 min-w-0">
            <ScrollText className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-bold text-slate-300 shrink-0">Live Log:</span>
            <span className="text-slate-300 truncate">
              {recentLogs[0]?.text ?? 'เริ่มเกมแล้ว...'}
            </span>
          </div>
          {logExpanded ? (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
          )}
        </button>

        {logExpanded && (
          <div className="max-h-36 overflow-y-auto custom-scroll border-t border-slate-800 px-3.5 py-2 space-y-1.5 bg-slate-950/60">
            {recentLogs.map((entry) => {
              const toneClass =
                entry.tone === 'danger'
                  ? 'text-red-300'
                  : entry.tone === 'warning'
                    ? 'text-amber-300'
                    : entry.tone === 'success'
                      ? 'text-emerald-300'
                      : entry.tone === 'market'
                        ? 'text-fuchsia-300'
                        : entry.tone === 'action'
                          ? 'text-sky-200'
                          : 'text-slate-400';
              return (
                <div key={entry.id} className={`text-[11px] leading-snug ${toneClass}`}>
                  {entry.text}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
