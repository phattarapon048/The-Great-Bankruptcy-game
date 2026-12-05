import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Crown,
  Flame,
  LogOut,
  Play,
  Shield,
  Skull,
  TrendingDown,
  UserPlus,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { ClientGameState, GameMode } from '../../../shared/types';

interface LobbyProps {
  gameState: ClientGameState | null;
  connected: boolean;
  onCreateRoom: (name: string) => Promise<void>;
  onJoinRoom: (roomCode: string, name: string) => Promise<void>;
  onSetMode: (mode: GameMode) => Promise<void>;
  onStartGame: () => Promise<void>;
  onKickPlayer: (targetId: string) => Promise<void>;
  onLeaveRoom: () => Promise<void>;
  onOpenRulebook: () => void;
}

export const Lobby: React.FC<LobbyProps> = ({
  gameState,
  connected,
  onCreateRoom,
  onJoinRoom,
  onSetMode,
  onStartGame,
  onKickPlayer,
  onLeaveRoom,
  onOpenRulebook,
}) => {
  const [name, setName] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [tab, setTab] = useState<'CREATE' | 'JOIN'>('CREATE');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    if (!gameState) return;
    navigator.clipboard?.writeText(gameState.roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Waiting Room View (Inside Lobby)
  if (gameState && gameState.phase === 'LOBBY') {
    const me = gameState.players.find((p) => p.id === gameState.myId);
    const isHost = Boolean(me?.isHost);
    const connectedCount = gameState.players.filter((p) => p.connected).length;
    const canStart = isHost && connectedCount >= 2 && connectedCount <= 10;
    const bankruptcyCount =
      gameState.mode === 'HARDCORE' ? 9 : Math.max(1, connectedCount - 1);

    return (
      <div className="min-h-screen bg-wallstreet-grid flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-xl bg-[#101726]/95 border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden">
          {/* Top Bar */}
          <div className="px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-amber-400 font-bold">
                ห้องประชุมผู้บริหาร (Lobby)
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-2xl font-extrabold tracking-[0.2em] text-white">
                  {gameState.roomCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 text-xs font-semibold flex items-center gap-1"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> คัดลอกแล้ว
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> คัดลอกรหัส
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenRulebook}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                title="คู่มือการ์ด"
              >
                <BookOpen className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onLeaveRoom}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-700"
                title="ออกจากห้อง"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Game Mode Toggle */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">
                  โหมดความเดือดของตลาด
                </span>
                {!isHost && (
                  <span className="text-[11px] text-slate-500">
                    (รอ Host ตั้งค่า)
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!isHost}
                  onClick={() => onSetMode('NORMAL')}
                  className={[
                    'p-3 rounded-2xl border text-left transition-all',
                    gameState.mode === 'NORMAL'
                      ? 'bg-emerald-500/15 border-emerald-400 ring-1 ring-emerald-400/40'
                      : 'bg-slate-900/70 border-slate-800 opacity-70',
                    isHost ? 'cursor-pointer hover:border-slate-600' : 'cursor-default',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-1.5 font-bold text-sm text-emerald-300">
                    <Shield className="w-4 h-4" />
                    โหมดปกติ
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    ใส่การ์ดล้มละลาย N - 1 ใบ ({Math.max(1, connectedCount - 1)} ใบ)
                  </div>
                </button>

                <button
                  type="button"
                  disabled={!isHost}
                  onClick={() => onSetMode('HARDCORE')}
                  className={[
                    'p-3 rounded-2xl border text-left transition-all',
                    gameState.mode === 'HARDCORE'
                      ? 'bg-red-500/15 border-red-400 ring-1 ring-red-400/40'
                      : 'bg-slate-900/70 border-slate-800 opacity-70',
                    isHost ? 'cursor-pointer hover:border-slate-600' : 'cursor-default',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-1.5 font-bold text-sm text-red-300">
                    <Flame className="w-4 h-4" />
                    โหมดฮาร์ดคอร์
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    จัดเต็มการ์ดล้มละลายครบทั้ง 9 ใบ!
                  </div>
                </button>
              </div>
            </div>

            {/* Players List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-amber-400" />
                  รายชื่อ CEO ในห้อง ({gameState.players.length} / 10)
                </span>
                <span className="text-[11px] text-slate-400">
                  ล้มละลายในกอง: <strong className="text-red-300">{bankruptcyCount} ใบ</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto custom-scroll pr-1">
                {gameState.players.map((p, idx) => (
                  <div
                    key={p.id}
                    className={[
                      'flex items-center justify-between px-3.5 py-2.5 rounded-xl border',
                      p.id === gameState.myId
                        ? 'bg-amber-500/10 border-amber-500/40'
                        : 'bg-slate-900/80 border-slate-800',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-400 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-sm text-slate-100 truncate">
                        {p.name}
                      </span>
                      {p.id === gameState.myId && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 shrink-0">
                          คุณ
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {p.isHost && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold flex items-center gap-1">
                          <Crown className="w-3 h-3" /> Host
                        </span>
                      )}
                      {!p.connected && (
                        <span className="text-rose-400" title="ขาดการเชื่อมต่อ">
                          <WifiOff className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {isHost && p.id !== gameState.myId && (
                        <button
                          type="button"
                          onClick={() => onKickPlayer(p.id)}
                          className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400"
                          title="เชิญออกจากห้อง"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Start Button */}
            {isHost ? (
              <button
                type="button"
                disabled={!canStart || busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onStartGame();
                  } finally {
                    setBusy(false);
                  }
                }}
                className={[
                  'w-full py-3.5 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 transition-all',
                  canStart
                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:brightness-110 text-slate-950 shadow-xl shadow-amber-500/25'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed',
                ].join(' ')}
              >
                <Play className="w-5 h-5 fill-current" />
                {connectedCount < 2
                  ? 'รอ CEO อย่างน้อย 2 คนเพื่อเริ่มเกม...'
                  : busy
                    ? 'กำลังแจกไพ่ 124 ใบ...'
                    : `เริ่มเกมเลย! (${connectedCount} CEO)`}
              </button>
            ) : (
              <div className="w-full py-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-center text-sm text-slate-400">
                รอ Host กดเริ่มเกม... เตรียมแผนหักหลังให้พร้อม!
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Landing Screen (Create or Join Room)
  return (
    <div className="min-h-screen bg-wallstreet-grid flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Hero Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
            SATIRICAL CORPORATE WARFARE • 2–10 PLAYERS
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent">
            The Great Bankruptcy
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-300">
            ชัยชนะของผู้อยู่รอด — หักหลัง ชิงทุน อย่าให้บริษัทล้ม!
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#101726]/95 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950/70 border border-slate-800">
            <button
              type="button"
              onClick={() => setTab('CREATE')}
              className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                tab === 'CREATE'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              สร้างห้องใหม่
            </button>
            <button
              type="button"
              onClick={() => setTab('JOIN')}
              className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                tab === 'JOIN'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              เข้าร่วมห้อง
            </button>
          </div>

          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy || !connected) return;
              setBusy(true);
              try {
                if (tab === 'CREATE') {
                  await onCreateRoom(name);
                } else {
                  await onJoinRoom(roomCodeInput, name);
                }
              } finally {
                setBusy(false);
              }
            }}
          >
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                ชื่อ CEO ของคุณ
              </label>
              <input
                type="text"
                maxLength={20}
                required
                placeholder="เช่น เจ้าสัวบิ๊ก, CEO สายปั่น..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-slate-100 text-sm"
              />
            </div>

            {tab === 'JOIN' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  รหัสห้อง 4 หลัก
                </label>
                <input
                  type="text"
                  maxLength={4}
                  required
                  placeholder="เช่น BKK9"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none text-amber-300 font-extrabold tracking-[0.25em] uppercase text-center text-lg"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={busy || !connected || !name.trim() || (tab === 'JOIN' && roomCodeInput.trim().length !== 4)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              {tab === 'CREATE' ? (
                <>
                  <Crown className="w-4 h-4" />
                  {busy ? 'กำลังเปิดห้อง...' : 'สร้างห้องประชุม (เป็น Host)'}
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  {busy ? 'กำลังเข้าร่วม...' : 'เข้าร่วมห้องประชุม'}
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span
                className={`w-2 h-2 rounded-full ${
                  connected ? 'bg-emerald-400' : 'bg-rose-500 animate-pulse'
                }`}
              />
              {connected ? 'เซิร์ฟเวอร์พร้อมลุย' : 'กำลังเชื่อมต่อเซิร์ฟเวอร์...'}
            </span>
            <button
              type="button"
              onClick={onOpenRulebook}
              className="text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              อ่านคู่มือการ์ด 124 ใบ
            </button>
          </div>
        </div>

        {/* Footer badges */}
        <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <Skull className="w-3.5 h-3.5 text-red-400/70" /> 124 การ์ดแท้
          </span>
          <span>•</span>
          <span>ตลาดมืดห้ามทอน</span>
          <span>•</span>
          <span>Action Window 5 วิ</span>
        </div>
      </div>
    </div>
  );
};
