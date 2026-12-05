import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  Clock,
  Copy,
  Crown,
  Flame,
  Layers,
  LogOut,
  Music,
  Palette,
  Play,
  Shield,
  Skull,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  UserPlus,
  Users,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { ClientGameState, GameMode, RoomSettings } from '../../../shared/types';
import {
  AUTO_DECK_STYLES,
  resolveEffectiveDeckCounts,
  validateDeckCounts,
} from '../../../shared/cards';
import { CEO_AVATARS, getAvatarById } from '../../../shared/avatars';
import { DeckCustomizerModal } from './modals/DeckCustomizerModal';

interface LobbyProps {
  gameState: ClientGameState | null;
  connected: boolean;
  onCreateRoom: (name: string, avatarId: string) => Promise<void>;
  onJoinRoom: (roomCode: string, name: string, avatarId: string) => Promise<void>;
  onSetMode: (mode: GameMode) => Promise<void>;
  onSetSettings: (settings: Partial<RoomSettings>) => Promise<void>;
  onSetAvatar: (avatarId: string) => Promise<void>;
  onAddBot: () => Promise<void>;
  onStartGame: () => Promise<void>;
  onKickPlayer: (targetId: string) => Promise<void>;
  onLeaveRoom: () => Promise<void>;
  onOpenRulebook: () => void;
  onOpenAudioSettings: () => void;
  onOpenThemePicker: () => void;
}

export const Lobby: React.FC<LobbyProps> = ({
  gameState,
  connected,
  onCreateRoom,
  onJoinRoom,
  onSetMode,
  onSetSettings,
  onSetAvatar,
  onAddBot,
  onStartGame,
  onKickPlayer,
  onLeaveRoom,
  onOpenRulebook,
  onOpenAudioSettings,
  onOpenThemePicker,
}) => {
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(CEO_AVATARS[0].id);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [tab, setTab] = useState<'CREATE' | 'JOIN'>('CREATE');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showDeckCustomizer, setShowDeckCustomizer] = useState(false);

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
    const readyCount = gameState.players.filter((p) => p.connected || p.isBot).length;
    const effectivePlayers = Math.max(2, Math.min(10, readyCount));
    const canStart = isHost && readyCount >= 2 && readyCount <= 10;
    const deckMode = gameState.settings.deckMode ?? 'STANDARD';
    const autoStyle = gameState.settings.autoDeckStyle ?? 'BALANCED';
    const effectiveDeckCounts = resolveEffectiveDeckCounts(
      effectivePlayers,
      gameState.mode,
      gameState.settings
    );
    const deckStats = validateDeckCounts(effectiveDeckCounts, effectivePlayers);
    const bankruptcyCount =
      deckMode === 'STANDARD'
        ? gameState.mode === 'HARDCORE'
          ? 9
          : Math.max(1, readyCount - 1)
        : effectiveDeckCounts.BANKRUPTCY;
    const autoStyleInfo = AUTO_DECK_STYLES.find((s) => s.id === autoStyle);

    return (
      <div className="min-h-screen bg-wallstreet-grid flex flex-col items-center justify-center p-3 sm:p-4">
        <div className="w-full max-w-2xl bg-[#101726]/95 border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden">
          {/* Top Bar */}
          <div className="px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-amber-400 font-bold">
                ห้องประชุมผู้บริหาร (Lobby V2.0)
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
                onClick={onOpenThemePicker}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                title="เปลี่ยนธีมโต๊ะ"
              >
                <Palette className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenAudioSettings}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                title="ตั้งค่าเสียง & เลือกเพลง"
              >
                <Music className="w-4 h-4" />
              </button>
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

          <div className="p-5 space-y-5 max-h-[82vh] overflow-y-auto custom-scroll">
            {/* Game Mode Toggle */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">
                  โหมดความเดือดของตลาด
                </span>
                {!isHost && (
                  <span className="text-[11px] text-slate-500">(รอ Host ตั้งค่า)</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!isHost}
                  onClick={() => void onSetMode('NORMAL')}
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
                    ล้มละลาย N - 1 ใบ ({Math.max(1, readyCount - 1)} ใบ)
                  </div>
                </button>

                <button
                  type="button"
                  disabled={!isHost}
                  onClick={() => void onSetMode('HARDCORE')}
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
                    จัดเต็มล้มละลายครบทั้ง 9 ใบ!
                  </div>
                </button>
              </div>
            </div>

            {/* Custom Room Settings (Timers) */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
                ตั้งค่าเวลาในห้อง
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-[11px] text-slate-400 mb-1.5 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-300" />
                    เวลา Action Window (ขัดขวาง)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([3, 5, 8] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        disabled={!isHost}
                        onClick={() => void onSetSettings({ actionWindowSec: sec })}
                        className={[
                          'py-1.5 rounded-xl text-xs font-bold border transition-all',
                          gameState.settings.actionWindowSec === sec
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400',
                          isHost ? 'hover:border-slate-600' : 'cursor-default',
                        ].join(' ')}
                      >
                        {sec} วิ
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400 mb-1.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-sky-300" />
                    จับเวลาเทิร์น (กันคน AFK)
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {([0, 30, 45, 60] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        disabled={!isHost}
                        onClick={() => void onSetSettings({ turnTimeoutSec: sec })}
                        className={[
                          'py-1.5 rounded-xl text-xs font-bold border transition-all',
                          gameState.settings.turnTimeoutSec === sec
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400',
                          isHost ? 'hover:border-slate-600' : 'cursor-default',
                        ].join(' ')}
                      >
                        {sec === 0 ? 'ปิด' : `${sec} วิ`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Deck Customizer & Auto-Scale by Player Count Card */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-amber-500/35 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-amber-400" />
                  ตั้งค่ากองการ์ด
                  <span className="text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200">
                    {deckMode === 'STANDARD'
                      ? '📦 มาตรฐาน 124 ใบ'
                      : deckMode === 'AUTO'
                        ? `⚡ อัตโนมัติ: ${autoStyleInfo?.emoji ?? ''} ${autoStyleInfo?.name ?? 'สมดุล'} (${deckStats.totalCards} ใบ)`
                        : `🛠️ ปรับเอง (${deckStats.totalCards} ใบ)`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDeckCustomizer(true)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-200 text-xs font-extrabold flex items-center gap-1.5 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isHost ? 'ปรับจำนวนการ์ด / โหมดอัตโนมัติ' : 'ดูรายการการ์ดในกอง'}
                </button>
              </div>

              {/* Quick 1-Click Mode Switcher for Host */}
              {isHost && (
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => void onSetSettings({ deckMode: 'STANDARD' })}
                    className={[
                      'py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all',
                      deckMode === 'STANDARD'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600',
                    ].join(' ')}
                  >
                    📦 124 ใบเดิม
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void onSetSettings({
                        deckMode: 'AUTO',
                        autoDeckStyle: autoStyle,
                      })
                    }
                    className={[
                      'py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all',
                      deckMode === 'AUTO'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600',
                    ].join(' ')}
                  >
                    ⚡ อัตโนมัติ ({effectivePlayers} คน)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeckCustomizer(true)}
                    className={[
                      'py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all',
                      deckMode === 'CUSTOM'
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600',
                    ].join(' ')}
                  >
                    🛠️ ปรับเองทุกใบ
                  </button>
                </div>
              )}

              {/* Quick 4 Auto Sub-Mode Pills when AUTO is active */}
              {deckMode === 'AUTO' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5">
                  {AUTO_DECK_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      disabled={!isHost}
                      onClick={() =>
                        void onSetSettings({
                          deckMode: 'AUTO',
                          autoDeckStyle: st.id,
                        })
                      }
                      className={[
                        'py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all truncate',
                        autoStyle === st.id
                          ? 'bg-amber-400/25 border-amber-300 text-amber-100'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400',
                        isHost ? 'hover:border-slate-600' : 'cursor-default',
                      ].join(' ')}
                    >
                      {st.emoji} {st.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Avatar Changer */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300">
                เลือก Avatar CEO ของคุณ:
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                {CEO_AVATARS.map((av) => {
                  const chosen = me?.avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => void onSetAvatar(av.id)}
                      title={av.title}
                      className={[
                        'shrink-0 flex flex-col items-center gap-1 px-2.5 py-2 rounded-2xl border transition-all',
                        chosen
                          ? 'bg-amber-500/20 border-amber-400 ring-1 ring-amber-400/50 scale-105'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-600',
                      ].join(' ')}
                    >
                      <span
                        className={`w-9 h-9 rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center text-lg shadow`}
                      >
                        {av.emoji}
                      </span>
                      <span className="text-[10px] text-slate-300 font-medium whitespace-nowrap">
                        {av.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Players List + Add Bot Button */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-amber-400" />
                  รายชื่อ CEO ในห้อง ({gameState.players.length} / 10)
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    ล้มละลาย: <strong className="text-red-300">{bankruptcyCount} ใบ</strong>
                  </span>
                  {isHost && gameState.players.length < 10 && (
                    <button
                      type="button"
                      onClick={() => void onAddBot()}
                      className="px-2.5 py-1 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/50 text-violet-200 text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      + เพิ่มบอท AI
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto custom-scroll pr-1">
                {gameState.players.map((p) => {
                  const av = getAvatarById(p.avatarId);
                  return (
                    <div
                      key={p.id}
                      className={[
                        'flex items-center justify-between px-3 py-2.5 rounded-xl border',
                        p.id === gameState.myId
                          ? 'bg-amber-500/10 border-amber-500/40'
                          : p.isBot
                            ? 'bg-violet-950/30 border-violet-500/30'
                            : 'bg-slate-900/80 border-slate-800',
                      ].join(' ')}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center text-base shrink-0 shadow`}
                        >
                          {av.emoji}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-sm text-slate-100 truncate">
                              {p.name}
                            </span>
                            {p.id === gameState.myId && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 shrink-0">
                                คุณ
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {p.isBot ? 'AI CEO อัจฉริยะ' : av.title}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {p.isHost && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold flex items-center gap-1">
                            <Crown className="w-3 h-3" /> Host
                          </span>
                        )}
                        {p.isBot && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/40 text-violet-200 font-bold flex items-center gap-1">
                            <Bot className="w-3 h-3" /> AI
                          </span>
                        )}
                        {!p.connected && !p.isBot && (
                          <span className="text-rose-400" title="ขาดการเชื่อมต่อ">
                            <WifiOff className="w-3.5 h-3.5" />
                          </span>
                        )}
                        {isHost && p.id !== gameState.myId && (
                          <button
                            type="button"
                            onClick={() => void onKickPlayer(p.id)}
                            className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-400"
                            title="นำออกจากห้อง"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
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
                {readyCount < 2
                  ? 'รอ CEO อย่างน้อย 2 คน (หรือกด + เพิ่มบอท AI เพื่อเล่นได้เลย!)'
                  : busy
                    ? `กำลังแจกไพ่ ${deckStats.totalCards} ใบ...`
                    : `เริ่มเกมเลย! (${readyCount} CEO • ${deckStats.totalCards} ใบ)`}
              </button>
            ) : (
              <div className="w-full py-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-center text-sm text-slate-400">
                รอ Host กดเริ่มเกม... เตรียมแผนหักหลังให้พร้อม!
              </div>
            )}
          </div>
        </div>

        {/* Deck Customizer Modal */}
        {showDeckCustomizer && (
          <DeckCustomizerModal
            playerCount={readyCount}
            gameMode={gameState.mode}
            settings={gameState.settings}
            isHost={isHost}
            onSave={onSetSettings}
            onClose={() => setShowDeckCustomizer(false)}
          />
        )}
      </div>
    );
  }

  // Landing Screen (Create or Join Room)
  return (
    <div className="min-h-screen bg-wallstreet-grid flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        {/* Hero Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
            V2.0 • AI BOTS • SOUND FX • MVP AWARDS
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent">
            The Great Bankruptcy
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-300">
            ชัยชนะของผู้อยู่รอด — หักหลัง ชิงทุน อย่าให้บริษัทล้ม!
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#101726]/95 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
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
                  await onCreateRoom(name, selectedAvatar);
                } else {
                  await onJoinRoom(roomCodeInput, name, selectedAvatar);
                }
              } finally {
                setBusy(false);
              }
            }}
          >
            {/* Avatar selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                เลือกตัวละคร CEO ({getAvatarById(selectedAvatar).title})
              </label>
              <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                {CEO_AVATARS.map((av) => {
                  const chosen = selectedAvatar === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setSelectedAvatar(av.id)}
                      title={av.title}
                      className={[
                        'shrink-0 w-11 h-11 rounded-2xl bg-gradient-to-br flex items-center justify-center text-xl transition-all',
                        av.gradient,
                        chosen
                          ? 'ring-2 ring-white scale-110 shadow-lg'
                          : 'opacity-55 hover:opacity-90',
                      ].join(' ')}
                    >
                      {av.emoji}
                    </button>
                  );
                })}
              </div>
            </div>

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
              disabled={
                busy ||
                !connected ||
                !name.trim() ||
                (tab === 'JOIN' && roomCodeInput.trim().length !== 4)
              }
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
            >
              {tab === 'CREATE' ? (
                <>
                  <Crown className="w-4 h-4" />
                  {busy ? 'กำลังเปิดห้อง...' : 'สร้างห้องประชุม (เล่นกับเพื่อนหรือบอท AI)'}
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
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenThemePicker}
                className="text-slate-300 hover:text-amber-300 font-semibold flex items-center gap-1"
              >
                <Palette className="w-3.5 h-3.5 text-amber-400" />
                ธีม
              </button>
              <button
                type="button"
                onClick={onOpenAudioSettings}
                className="text-slate-300 hover:text-amber-300 font-semibold flex items-center gap-1"
              >
                <Music className="w-3.5 h-3.5 text-amber-400" />
                เสียง
              </button>
              <button
                type="button"
                onClick={onOpenRulebook}
                className="text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" />
                คู่มือ
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500 flex-wrap">
          <span className="flex items-center gap-1">
            <Skull className="w-3.5 h-3.5 text-red-400/70" /> 124 การ์ดแท้
          </span>
          <span>•</span>
          <span>บอท AI CEO</span>
          <span>•</span>
          <span>ตลาดมืดห้ามทอน</span>
        </div>
      </div>
    </div>
  );
};
