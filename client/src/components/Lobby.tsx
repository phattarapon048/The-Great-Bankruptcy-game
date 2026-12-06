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
  Newspaper,
  Palette,
  Pencil,
  Play,
  Shield,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  UserPlus,
  Users,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { Card, ClientGameState, GameMode, RoomSettings } from '../../../shared/types';
import {
  AUTO_DECK_STYLES,
  CARD_DEFINITIONS,
  resolveEffectiveDeckCounts,
  validateDeckCounts,
} from '../../../shared/cards';
import { CEO_AVATARS, getAvatarById } from '../../../shared/avatars';
import { useTheme } from '../theme';
import { CardBack } from './CardBack';
import { CardView } from './CardView';
import { WinStreakAura, WinStreakBadge } from './WinStreakFlame';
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

const SHOWCASE_BANKRUPTCY: Card = {
  id: 'showcase_bankruptcy',
  ...CARD_DEFINITIONS.BANKRUPTCY,
};

const SHOWCASE_STOP: Card = {
  id: 'showcase_stop',
  ...CARD_DEFINITIONS.STOP,
};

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
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(CEO_AVATARS[0].id);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [tab, setTab] = useState<'CREATE' | 'JOIN'>('CREATE');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showDeckCustomizer, setShowDeckCustomizer] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const handleCopyCode = () => {
    if (!gameState) return;
    navigator.clipboard?.writeText(gameState.roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // =========================================================================
  // 1. VIP BOARDROOM WAITING ROOM (Inside Lobby)
  // =========================================================================
  if (gameState && gameState.phase === 'LOBBY') {
    const me = gameState.players.find((p) => p.id === gameState.myId);
    const isHost = Boolean(me?.isHost);
    const readyCount = gameState.players.filter((p) => p.connected || p.isBot).length;
    const effectivePlayers = Math.max(2, Math.min(10, readyCount));
    const canStart = isHost && readyCount >= 2 && readyCount <= 10;
    const deckMode = gameState.settings.deckMode ?? 'STANDARD';
    const autoStyle = gameState.settings.autoDeckStyle ?? 'BALANCED';
    const ceoSkillMode = gameState.settings.ceoSkillMode ?? 'OFF';
    const marketEventMode =
      gameState.settings.marketEventMode ??
      (gameState.settings.enableMarketEvents === false ? 'OFF' : 'STANDARD');
    const marketEventRounds = gameState.settings.marketEventIntervalRounds ?? 2;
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
      <div className="min-h-[100dvh] bg-poker-felt relative overflow-x-hidden flex flex-col">
        {/* Atmospheric Dark Luxury Vignette & Overhead Chandelier Glow */}
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_0%,rgba(245,215,110,0.14),transparent_65%),radial-gradient(circle_at_50%_50%,rgba(6,8,15,0.42),rgba(4,6,12,0.88))]" />

        <div className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-3 sm:px-5 py-4 sm:py-6 flex flex-col gap-4 justify-center">
          {/* Top Room Command Header */}
          <div
            style={{ borderColor: `${theme.borderAccent}80` }}
            className="bg-[#0B0F1A]/90 backdrop-blur-xl border-2 rounded-3xl px-4 sm:px-6 py-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] flex items-center justify-between gap-3 flex-wrap"
          >
            <div className="flex items-center gap-3.5">
              <div
                style={{ borderColor: `${theme.borderAccent}90` }}
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500/25 via-amber-900/30 to-slate-950 border flex items-center justify-center text-amber-300 shadow-inner shrink-0"
              >
                <Crown className="w-5 h-5" />
              </div>

              <div>
                <div className="text-[10.5px] uppercase tracking-[0.2em] text-amber-300/85 font-bold">
                  VIP BOARDROOM • ห้องประชุมผู้บริหาร
                </div>
                <div className="flex items-center gap-2.5 mt-0.5 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-black tracking-[0.22em] text-white drop-shadow">
                    {gameState.roomCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center gap-1 transition-all active:scale-95"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        คัดลอกแล้ว
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        คัดลอกรหัส
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <button
                type="button"
                onClick={onOpenThemePicker}
                style={{ borderColor: `${theme.borderAccent}70` }}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all"
                title="เปลี่ยนธีมโต๊ะ & การ์ด"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>{theme.emoji}</span>
                <span className="hidden sm:inline">ธีม</span>
              </button>
              <button
                type="button"
                onClick={onOpenAudioSettings}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all"
                title="ตั้งค่าระดับเสียง & เพลง"
              >
                <Music className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">เสียง</span>
              </button>
              <button
                type="button"
                onClick={onOpenRulebook}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all"
                title="คู่มือการ์ด & กติกา"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">คู่มือ</span>
              </button>
              <button
                type="button"
                onClick={() => void onLeaveRoom()}
                className="p-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 transition-all"
                title="ออกจากห้อง"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2-Column Boardroom Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* LEFT COLUMN: Players & Avatar */}
            <div className="lg:col-span-6 bg-[#0B0F1A]/88 backdrop-blur-xl border border-white/12 rounded-3xl p-4 sm:p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
                    <Users className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-white leading-tight">
                      รายชื่อ CEO บนโต๊ะ ({gameState.players.length}/10)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      ล้มละลายในกอง:{' '}
                      <strong className="text-rose-300">{bankruptcyCount} ใบ</strong> •
                      การ์ดรวม{' '}
                      <strong className="text-amber-300">
                        {deckStats.totalCards} ใบ
                      </strong>
                    </div>
                  </div>
                </div>

                {isHost && gameState.players.length < 10 && (
                  <button
                    type="button"
                    onClick={() => void onAddBot()}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600/35 to-fuchsia-600/30 hover:brightness-125 border border-violet-400/60 text-violet-100 text-xs font-extrabold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    + เพิ่มบอท AI
                  </button>
                )}
              </div>

              {/* Seated Player Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto custom-scroll pr-1">
                {gameState.players.map((p) => {
                  const av = getAvatarById(p.avatarId);
                  return (
                    <div
                      key={p.id}
                      className={[
                        'flex items-center justify-between px-3 py-2.5 rounded-2xl border transition-all',
                        p.id === gameState.myId
                          ? 'bg-gradient-to-r from-amber-500/18 to-amber-500/5 border-amber-400/55 shadow-md'
                          : p.isBot
                            ? 'bg-violet-950/35 border-violet-400/30'
                            : 'bg-slate-900/75 border-white/10',
                      ].join(' ')}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative shrink-0">
                          {p.winStreak > 0 && (
                            <WinStreakAura winStreak={p.winStreak} size="sm" />
                          )}
                          <span
                            className={`relative z-10 w-9 h-9 rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center text-lg shadow-md border border-white/30`}
                          >
                            {av.emoji}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-sm text-slate-100 truncate">
                              {p.name}
                            </span>
                            {p.winStreak > 0 && (
                              <WinStreakBadge winStreak={p.winStreak} />
                            )}
                            {p.id === gameState.myId && (
                              <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 shrink-0">
                                คุณ
                              </span>
                            )}
                          </div>
                          <div className="text-[10.5px] text-slate-400 truncate">
                            {ceoSkillMode === 'PICK'
                              ? `${av.title} • ${av.skillName}`
                              : ceoSkillMode === 'RANDOM'
                                ? `${p.isBot ? 'AI CEO' : av.title} • 🎲 สุ่มตอนเริ่ม`
                                : p.isBot
                                  ? 'AI CEO อัจฉริยะ'
                                  : av.title}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {p.id === gameState.myId && (
                          <button
                            type="button"
                            onClick={() => setShowAvatarPicker(true)}
                            className="p-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 transition-all active:scale-95"
                            title="แก้ไขตัวละคร CEO ของคุณ"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {p.isHost && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-300 font-bold flex items-center gap-0.5">
                            <Crown className="w-2.5 h-2.5" /> Host
                          </span>
                        )}
                        {p.isBot && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-400/45 text-violet-200 font-bold">
                            AI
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
                            className="p-1 rounded-lg hover:bg-rose-500/20 text-slate-500 hover:text-rose-300"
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

            {/* RIGHT COLUMN: Match Rules, Deck Customizer & Timers */}
            <div className="lg:col-span-6 bg-[#0B0F1A]/88 backdrop-blur-xl border border-white/12 rounded-3xl p-4 sm:p-5 shadow-2xl space-y-4">
              {/* 1. Game Mode Toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-200 uppercase tracking-wider">
                    1. โหมดความเดือดของตลาด
                  </span>
                  {!isHost && (
                    <span className="text-[11px] text-slate-400">(รอ Host ตั้งค่า)</span>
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
                        : 'bg-slate-900/70 border-white/10 opacity-70',
                      isHost ? 'cursor-pointer hover:border-white/30' : 'cursor-default',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-sm text-emerald-300">
                      <Shield className="w-4 h-4" />
                      โหมดปกติ
                    </div>
                    <div className="text-[11px] text-slate-300/80 mt-0.5">
                      ล้มละลาย {Math.max(1, readyCount - 1)} ใบ (N - 1)
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={!isHost}
                    onClick={() => void onSetMode('HARDCORE')}
                    className={[
                      'p-3 rounded-2xl border text-left transition-all',
                      gameState.mode === 'HARDCORE'
                        ? 'bg-rose-500/15 border-rose-400 ring-1 ring-rose-400/40'
                        : 'bg-slate-900/70 border-white/10 opacity-70',
                      isHost ? 'cursor-pointer hover:border-white/30' : 'cursor-default',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-sm text-rose-300">
                      <Flame className="w-4 h-4" />
                      โหมดฮาร์ดคอร์
                    </div>
                    <div className="text-[11px] text-slate-300/80 mt-0.5">
                      จัดเต็มล้มละลายโหดสุด!
                    </div>
                  </button>
                </div>
              </div>

              {/* 2. Deck Customizer & Auto-Scale Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-900/85 to-slate-950/90 border border-amber-400/35 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-400" />
                    2. กองการ์ด ({deckStats.totalCards} ใบ)
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDeckCustomizer(true)}
                    className="px-2.5 py-1 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/60 text-amber-100 text-[11px] font-extrabold flex items-center gap-1 transition-all"
                  >
                    <Sparkles className="w-3 h-3" />
                    {isHost ? 'ปรับการ์ด / โหมดอัตโนมัติ' : 'ดูรายการการ์ด'}
                  </button>
                </div>

                {isHost ? (
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => void onSetSettings({ deckMode: 'STANDARD' })}
                      className={[
                        'py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all',
                        deckMode === 'STANDARD'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-950/70 border-white/10 text-slate-400 hover:border-white/25',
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
                          : 'bg-slate-950/70 border-white/10 text-slate-400 hover:border-white/25',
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
                          : 'bg-slate-950/70 border-white/10 text-slate-400 hover:border-white/25',
                      ].join(' ')}
                    >
                      🛠️ ปรับเอง
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-amber-100/90 font-semibold">
                    {deckMode === 'STANDARD'
                      ? '📦 ชุดมาตรฐาน 124 ใบ'
                      : deckMode === 'AUTO'
                        ? `⚡ อัตโนมัติ: ${autoStyleInfo?.emoji ?? ''} ${autoStyleInfo?.name ?? 'สมดุล'}`
                        : '🛠️ ชุดการ์ดปรับแต่งพิเศษ'}
                  </div>
                )}

                {deckMode === 'AUTO' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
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
                            : 'bg-slate-950/70 border-white/10 text-slate-400',
                          isHost ? 'hover:border-white/30' : 'cursor-default',
                        ].join(' ')}
                      >
                        {st.emoji} {st.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. CEO Skills, Breaking Market Events & Timers */}
              <div className="p-3.5 rounded-2xl bg-slate-900/75 border border-white/10 space-y-3">
                {/* 3A. CEO Character Skills Mode */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      🎭 สกิลประจำตัว CEO (10 ตัวละคร)
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAvatarPicker(true)}
                      className="text-[10.5px] font-bold text-amber-300 hover:text-amber-100 underline decoration-dotted"
                    >
                      ดูสกิลทั้ง 10 ตัว
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'OFF', label: 'ปิดไว้', sub: 'คลาสสิก' },
                        { id: 'PICK', label: '🎭 เลือกเอง', sub: 'เลือกตัวเลย' },
                        {
                          id: 'RANDOM',
                          label: '🎲 สุ่มตัว',
                          sub: readyCount <= 5 ? 'สุ่ม 2 เลือก 1' : 'สุ่ม 1 ไม่ซ้ำ',
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!isHost}
                        onClick={() =>
                          void onSetSettings({ ceoSkillMode: opt.id })
                        }
                        className={[
                          'py-1.5 px-2 rounded-xl border text-center transition-all',
                          ceoSkillMode === opt.id
                            ? opt.id === 'OFF'
                              ? 'bg-slate-800 border-slate-400 text-slate-100'
                              : opt.id === 'PICK'
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                : 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200'
                            : 'bg-slate-950/70 border-white/10 text-slate-400',
                          isHost
                            ? 'hover:border-white/30 cursor-pointer'
                            : 'cursor-default',
                        ].join(' ')}
                      >
                        <div className="text-[11px] font-extrabold leading-tight">
                          {opt.label}
                        </div>
                        <div className="text-[9.5px] opacity-80 leading-tight mt-0.5">
                          {opt.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                  {ceoSkillMode !== 'OFF' && (
                    <div className="text-[10.5px] text-amber-200/85 bg-amber-500/10 border border-amber-400/25 rounded-xl px-2.5 py-1.5 leading-snug">
                      {ceoSkillMode === 'PICK'
                        ? '✨ กดปุ่ม ✏️ ข้างชื่อคุณเพื่อเปลี่ยนตัวละคร CEO — ทุกตัวมีสกิลเฉพาะตัวสมดุล!'
                        : readyCount <= 5
                          ? '🎲 โหมดสุ่ม (≤5 คน): ตอนกดเริ่มเกม ทุกคนจะได้สุ่ม 2 CEO ไม่ซ้ำกัน แล้วเลือกเล่น 1 ตัวใน 15 วินาที!'
                          : '🎲 โหมดสุ่ม (6-10 คน): ตอนกดเริ่มเกม ทุกคนจะได้สุ่มรับ 1 CEO ไม่ซ้ำกันทันที!'}
                    </div>
                  )}
                </div>

                {/* 3B. Breaking Market Events (4 Modes + Full-Round Counting!) */}
                <div className="pt-2.5 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-xs font-extrabold text-rose-200 flex items-center gap-1.5">
                      <Newspaper className="w-3.5 h-3.5 text-rose-400" />
                      📰 ข่าวด่วนเศรษฐกิจ (นับเป็นรอบโต๊ะ • ปะข่าวไว้ 1 รอบเต็ม)
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: 'OFF', label: 'ปิดไว้', sub: 'ไม่มีข่าว' },
                        { id: 'STANDARD', label: '📺 มาตรฐาน', sub: 'ทุก 2 รอบ' },
                        {
                          id: 'CUSTOM',
                          label: '⚙️ ตั้งเอง',
                          sub: `ทุก ${marketEventRounds} รอบ`,
                        },
                        { id: 'SURPRISE', label: '🎲 เซอร์ไพรส์', sub: 'สุ่มเทิร์น!' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!isHost}
                        onClick={() =>
                          void onSetSettings({
                            marketEventMode: opt.id,
                            enableMarketEvents: opt.id !== 'OFF',
                          })
                        }
                        className={[
                          'py-1.5 px-2 rounded-xl border text-center transition-all',
                          marketEventMode === opt.id
                            ? opt.id === 'OFF'
                              ? 'bg-slate-800 border-slate-400 text-slate-100'
                              : opt.id === 'SURPRISE'
                                ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200'
                                : 'bg-rose-500/20 border-rose-400 text-rose-200'
                            : 'bg-slate-950/70 border-white/10 text-slate-400',
                          isHost
                            ? 'hover:border-white/30 cursor-pointer'
                            : 'cursor-default',
                        ].join(' ')}
                      >
                        <div className="text-[11px] font-extrabold leading-tight">
                          {opt.label}
                        </div>
                        <div className="text-[9.5px] opacity-80 leading-tight mt-0.5">
                          {opt.sub}
                        </div>
                      </button>
                    ))}
                  </div>

                  {marketEventMode === 'CUSTOM' && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10.5px] font-bold text-slate-300 shrink-0">
                        ออกข่าวทุก:
                      </span>
                      {([1, 2, 3, 4, 5] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          disabled={!isHost}
                          onClick={() =>
                            void onSetSettings({
                              marketEventMode: 'CUSTOM',
                              marketEventIntervalRounds: r,
                            })
                          }
                          className={[
                            'px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-all',
                            marketEventRounds === r
                              ? 'bg-rose-500/30 border-rose-300 text-rose-100'
                              : 'bg-slate-950/70 border-white/10 text-slate-400',
                            isHost
                              ? 'hover:border-white/30 cursor-pointer'
                              : 'cursor-default',
                          ].join(' ')}
                        >
                          {r} รอบ
                        </button>
                      ))}
                    </div>
                  )}

                  {marketEventMode !== 'OFF' && (
                    <div className="text-[10.5px] text-rose-200/85 bg-rose-500/10 border border-rose-400/25 rounded-xl px-2.5 py-1.5 leading-snug">
                      {marketEventMode === 'STANDARD'
                        ? '📺 มาตรฐาน: ข่าวด่วนออกทุก 2 รอบโต๊ะ (วนครบทุกคนที่รอดชีวิต = 1 รอบ) และปะข่าวมีผลครบ 1 รอบเต็ม!'
                        : marketEventMode === 'CUSTOM'
                          ? `⚙️ ตั้งเอง: ข่าวด่วนออกทุก ${marketEventRounds} รอบโต๊ะ และปะข่าวมีผลครบ 1 รอบเต็มเพื่อให้โดนทุกคนเท่ากัน!`
                          : '🎲 สุ่มเซอร์ไพรส์: เกมจะสุ่มเทิร์นมั่วๆ มาออกข่าวแบบไม่บอกล่วงหน้า! เมื่อออกแล้วจะมีผลและปะข่าวไว้ครบ 1 รอบโต๊ะเต็ม!'}
                    </div>
                  )}
                </div>

                <div className="pt-2.5 border-t border-white/10 space-y-2.5">
                  <div className="text-xs font-extrabold text-slate-200 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
                    3. ตั้งค่าเวลาในห้อง
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] text-slate-400 mb-1.5 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-300" />
                      เวลาขัดขวาง (Action Window)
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
                              : 'bg-slate-950/70 border-white/10 text-slate-400',
                            isHost ? 'hover:border-white/25' : 'cursor-default',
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
                      จับเวลาเทิร์น (กัน AFK)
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
                              : 'bg-slate-950/70 border-white/10 text-slate-400',
                            isHost ? 'hover:border-white/25' : 'cursor-default',
                          ].join(' ')}
                        >
                          {sec === 0 ? 'ปิด' : `${sec} วิ`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Compact Centered Launch Action Dock */}
          <div className="flex justify-center pt-1">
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
                  'w-full max-w-md py-3 px-6 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98]',
                  canStart
                    ? 'bg-gradient-to-r from-[#D4AF37] via-[#FFF0B3] to-[#D4AF37] hover:brightness-110 text-[#1A110B] shadow-[0_10px_28px_rgba(212,175,55,0.45)] border border-[#FFF7D6]'
                    : 'bg-slate-900/90 border border-slate-700 text-slate-500 cursor-not-allowed',
                ].join(' ')}
              >
                <Play className="w-4 h-4 fill-current" />
                {readyCount < 2
                  ? 'รอ CEO อย่างน้อย 2 คน (กด + เพิ่มบอท AI ได้เลย)'
                  : busy
                    ? `กำลังสับและแจกไพ่ ${deckStats.totalCards} ใบ...`
                    : `เริ่มเกมเลย! (${readyCount} CEO • ${deckStats.totalCards} ใบ)`}
              </button>
            ) : (
              <div className="w-full max-w-md py-3 px-5 rounded-2xl bg-[#0B0F1A]/90 backdrop-blur border border-amber-400/30 text-center text-xs sm:text-sm font-bold text-amber-200/90">
                ⏳ รอ Host กดเริ่มเกม... เตรียมแผนหักหลังให้พร้อม!
              </div>
            )}
          </div>
        </div>

        {/* Popup Modal: Edit My CEO Avatar & Browse All 10 CEO Skills */}
        {showAvatarPicker && (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
            onClick={() => setShowAvatarPicker(false)}
          >
            <div
              className="w-full max-w-2xl bg-[#0D1322] border-2 border-amber-400/65 rounded-3xl p-4 sm:p-5 shadow-2xl space-y-3.5 animate-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-amber-100 flex items-center gap-1.5">
                    <Pencil className="w-4 h-4 text-amber-300" />
                    เลือกตัวละคร CEO & สกิลประจำตัว (10 ตัว)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {ceoSkillMode === 'PICK'
                      ? 'โหมดเลือกเองเปิดอยู่! แตะเลือก CEO เพื่อใช้สกิลของตัวนี้ในเกม'
                      : ceoSkillMode === 'RANDOM'
                        ? 'โหมดสุ่มเปิดอยู่ — อ่านสกิลทั้ง 10 ตัวไว้เตรียมพร้อมตอนสุ่มได้เลย!'
                        : 'แตะเพื่อเปลี่ยนตัวละครของคุณ (เปิด "สกิลประจำตัว CEO" ในห้องรอเพื่อใช้ความสามารถ)'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAvatarPicker(false)}
                  className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[65vh] overflow-y-auto custom-scroll pr-1">
                {CEO_AVATARS.map((av) => {
                  const chosen = me?.avatarId === av.id;
                  const typeLabel =
                    av.skillType === 'PASSIVE'
                      ? 'ติดตัว'
                      : av.skillType === 'ACTIVE'
                        ? `กดใช้ ${av.skillMaxUses}×`
                        : `ผสม ${av.skillMaxUses}×`;
                  const typeColor =
                    av.skillType === 'PASSIVE'
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45'
                      : av.skillType === 'ACTIVE'
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/45'
                        : 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45';
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={async () => {
                        await onSetAvatar(av.id);
                        setShowAvatarPicker(false);
                      }}
                      className={[
                        'flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all',
                        chosen
                          ? 'bg-amber-500/18 border-amber-300 ring-1 ring-amber-300/50'
                          : 'bg-slate-900/80 border-white/10 hover:border-amber-400/50',
                      ].join(' ')}
                    >
                      <span
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${av.gradient} flex items-center justify-center text-2xl shrink-0 shadow border border-white/30`}
                      >
                        {av.emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold text-white truncate">
                            {av.title}
                          </span>
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md border shrink-0 ${typeColor}`}
                          >
                            {typeLabel}
                          </span>
                        </div>
                        <div className="text-[11px] font-bold text-amber-300 mt-0.5">
                          ✦ {av.skillName}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
                            ({av.roleTag})
                          </span>
                        </div>
                        <p className="text-[10.5px] text-slate-300/90 leading-snug mt-0.5">
                          {av.skillSummary}
                        </p>
                        {chosen && (
                          <div className="text-[10px] font-bold text-emerald-300 mt-1">
                            ✓ กำลังใช้อยู่
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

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

  // =========================================================================
  // 2. PREMIUM VIP LANDING SCREEN (Create or Join Room)
  // =========================================================================
  const chosenAvatarObj = getAvatarById(selectedAvatar);

  return (
    <div className="min-h-[100dvh] bg-poker-felt relative overflow-x-hidden flex flex-col">
      {/* Luxury Layered Spotlight + Vignette + Subtle Art Deco Grid */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(245,215,110,0.18),transparent_65%),radial-gradient(circle_at_50%_55%,rgba(8,10,18,0.35),rgba(4,5,10,0.9))]" />
      <div
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(212,175,55,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,175,55,0.08) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Top Glass Utility Bar */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-4 pt-4 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[11px] font-bold text-slate-200">
          <span
            className={`w-2 h-2 rounded-full ${
              connected
                ? 'bg-emerald-400 shadow-[0_0_8px_#34D399]'
                : 'bg-rose-500 animate-pulse'
            }`}
          />
          <span>{connected ? 'เซิร์ฟเวอร์ออนไลน์พร้อมลุย' : 'กำลังเชื่อมต่อเซิร์ฟเวอร์...'}</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenAudioSettings}
            className="px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <Music className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">เสียง / เพลง</span>
          </button>

          <button
            type="button"
            onClick={onOpenRulebook}
            className="px-3 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 backdrop-blur-md border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>คู่มือ</span>
          </button>
        </div>
      </header>

      {/* Main Split Hero Container */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:py-8 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* LEFT: Luxury Brand + Live 3D Fanned Card Showcase */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5">
            <div className="space-y-2.5">
              <div
                style={{ borderColor: `${theme.borderAccent}70` }}
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/45 backdrop-blur border text-amber-200 text-[11px] font-extrabold tracking-wider uppercase shadow"
              >
                <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                VIP CORPORATE CARD GAME • 2–10 CEOs
              </div>

              <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.08] text-gold-metallic drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
                The Great
                <br />
                Bankruptcy
              </h1>

              <p className="text-base sm:text-lg font-extrabold text-[#FFF4D2]">
                ชัยชนะของผู้อยู่รอด
              </p>

              <p className="text-xs sm:text-sm text-slate-200/80 max-w-md leading-relaxed">
                เกมการ์ดหักหลังสายปั่นในห้องประชุมเจ้าสัว — ชิงทุน ยัดซองตลาดมืด
                ขัดขวาง สะท้อนกลับ อย่าให้บริษัทของคุณจั่วโดนล้มละลาย!
              </p>
            </div>

            {/* Live 3D Fanned Card Showcase (Responds to Active Theme!) */}
            <div className="relative flex items-center justify-center py-3 sm:py-4 select-none">
              {/* Warm Backlight Halo */}
              <div className="pointer-events-none absolute w-56 h-36 rounded-full bg-amber-400/20 blur-2xl" />

              <div className="relative flex items-center justify-center">
                <div className="-rotate-12 translate-x-5 translate-y-2 opacity-95 transition-transform duration-300 hover:-rotate-[15deg] hover:-translate-y-1 pointer-events-none">
                  <CardView card={SHOWCASE_BANKRUPTCY} size="sm" />
                </div>

                <div className="relative z-10 scale-105 transition-transform duration-300 hover:-translate-y-2 drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]">
                  <CardBack size="sm" />
                </div>

                <div className="rotate-12 -translate-x-5 translate-y-2 opacity-95 transition-transform duration-300 hover:rotate-[15deg] hover:-translate-y-1 pointer-events-none">
                  <CardView card={SHOWCASE_STOP} size="sm" />
                </div>
              </div>
            </div>

            {/* Highlight Feature Chips */}
            <div className="grid grid-cols-3 gap-2 w-full max-w-md">
              <div className="px-2.5 py-2 rounded-2xl bg-black/40 backdrop-blur border border-white/10 text-center">
                <div className="text-base">🃏</div>
                <div className="text-[11px] font-extrabold text-amber-200 mt-0.5">
                  124 การ์ด
                </div>
                <div className="text-[9.5px] text-slate-400">ปรับเอง/ออโต้ได้</div>
              </div>
              <div className="px-2.5 py-2 rounded-2xl bg-black/40 backdrop-blur border border-white/10 text-center">
                <div className="text-base">🤖</div>
                <div className="text-[11px] font-extrabold text-violet-200 mt-0.5">
                  บอท AI CEO
                </div>
                <div className="text-[9.5px] text-slate-400">เล่นคนเดียวได้</div>
              </div>
              <div className="px-2.5 py-2 rounded-2xl bg-black/40 backdrop-blur border border-white/10 text-center">
                <div className="text-base">🎨</div>
                <div className="text-[11px] font-extrabold text-emerald-200 mt-0.5">
                  6 ธีม + เพลง
                </div>
                <div className="text-[9.5px] text-slate-400">เปลี่ยนสดได้ทันที</div>
              </div>
            </div>
          </div>

          {/* RIGHT: VIP Entry Panel (Create / Join Room) */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div
              style={{ borderColor: `${theme.borderAccent}85` }}
              className="w-full max-w-md bg-[#0B0F1A]/90 backdrop-blur-xl border-2 rounded-3xl p-5 sm:p-6 shadow-[0_24px_65px_rgba(0,0,0,0.75)] relative overflow-hidden space-y-5"
            >
              {/* Subtle Art Deco Corner Accents */}
              <span
                style={{ borderColor: theme.borderAccent }}
                className="pointer-events-none absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 opacity-75"
              />
              <span
                style={{ borderColor: theme.borderAccent }}
                className="pointer-events-none absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 opacity-75"
              />
              <span
                style={{ borderColor: theme.borderAccent }}
                className="pointer-events-none absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 opacity-75"
              />
              <span
                style={{ borderColor: theme.borderAccent }}
                className="pointer-events-none absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 opacity-75"
              />

              {/* Segmented Tabs */}
              <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-black/55 border border-white/10">
                <button
                  type="button"
                  onClick={() => setTab('CREATE')}
                  className={[
                    'py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-1.5',
                    tab === 'CREATE'
                      ? 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] text-[#1A110B] shadow-lg'
                      : 'text-slate-400 hover:text-white',
                  ].join(' ')}
                >
                  <Crown className="w-4 h-4" />
                  สร้างห้องใหม่
                </button>
                <button
                  type="button"
                  onClick={() => setTab('JOIN')}
                  className={[
                    'py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-1.5',
                    tab === 'JOIN'
                      ? 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] text-[#1A110B] shadow-lg'
                      : 'text-slate-400 hover:text-white',
                  ].join(' ')}
                >
                  <UserPlus className="w-4 h-4" />
                  เข้าร่วมห้อง
                </button>
              </div>

              {/* Live CEO Identity Card Preview */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-white/[0.06] via-amber-500/[0.08] to-white/[0.04] border border-amber-400/30 flex items-center gap-3.5">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${chosenAvatarObj.gradient} flex items-center justify-center text-3xl shadow-xl border-2 border-white/80 shrink-0`}
                >
                  {chosenAvatarObj.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase tracking-widest text-amber-300/80 font-bold">
                    บัตรประจำตัวผู้บริหาร
                  </div>
                  <div className="text-base font-black text-white truncate">
                    {name.trim() || 'ชื่อ CEO ของคุณ...'}
                  </div>
                  <div className="text-[11px] text-amber-200/90 font-semibold truncate">
                    {chosenAvatarObj.title} • {chosenAvatarObj.skillName}
                  </div>
                  <div className="text-[10px] text-slate-300/80 line-clamp-1 mt-0.5">
                    {chosenAvatarObj.skillSummary}
                  </div>
                </div>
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
                {/* Avatar Picker */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-2">
                    เลือกตัวละคร CEO
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {CEO_AVATARS.map((av) => {
                      const chosen = selectedAvatar === av.id;
                      return (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => setSelectedAvatar(av.id)}
                          title={av.title}
                          className={[
                            'h-11 rounded-2xl bg-gradient-to-br flex items-center justify-center text-xl transition-all',
                            av.gradient,
                            chosen
                              ? 'ring-2 ring-white scale-105 shadow-[0_0_16px_rgba(251,191,36,0.6)]'
                              : 'opacity-55 hover:opacity-95 hover:scale-105',
                          ].join(' ')}
                        >
                          {av.emoji}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* CEO Name Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    ชื่อ CEO ของคุณ
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    required
                    placeholder="เช่น เจ้าสัวบิ๊ก, CEO สายปั่น..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-black/55 border border-white/15 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25 outline-none text-white placeholder:text-slate-500 text-sm font-semibold transition-all"
                  />
                </div>

                {/* Room Code Input (JOIN Tab) */}
                {tab === 'JOIN' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      รหัสห้อง 4 หลัก
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      placeholder="เช่น BKK9"
                      value={roomCodeInput}
                      onChange={(e) =>
                        setRoomCodeInput(e.target.value.toUpperCase())
                      }
                      className="w-full px-4 py-3 rounded-2xl bg-black/55 border border-amber-400/40 focus:border-amber-300 focus:ring-2 focus:ring-amber-400/25 outline-none text-amber-300 font-black tracking-[0.3em] uppercase text-center text-xl"
                    />
                  </div>
                )}

                {/* Primary Submit CTA */}
                <button
                  type="submit"
                  disabled={
                    busy ||
                    !connected ||
                    !name.trim() ||
                    (tab === 'JOIN' && roomCodeInput.trim().length !== 4)
                  }
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#FFF0B3] to-[#D4AF37] hover:brightness-110 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed text-[#1A110B] font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(212,175,55,0.4)] border border-[#FFF7D6] transition-all"
                >
                  {tab === 'CREATE' ? (
                    <>
                      <Crown className="w-4 h-4" />
                      {busy ? 'กำลังเปิดห้อง...' : 'เปิดห้องประชุมเลย!'}
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      {busy ? 'กำลังเข้าร่วม...' : 'เข้าร่วมห้องประชุม'}
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
