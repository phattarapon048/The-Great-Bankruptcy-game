import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Sliders,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  AutoDeckStyle,
  CardType,
  DeckCardCounts,
  DeckConfigMode,
  GameMode,
  RoomSettings,
} from '../../../../shared/types';
import {
  AUTO_DECK_STYLES,
  CARD_DEFINITIONS,
  computeAutoScaledDeckCounts,
  getStandardDeckCounts,
  resolveEffectiveDeckCounts,
  validateDeckCounts,
} from '../../../../shared/cards';

interface DeckCustomizerModalProps {
  playerCount: number;
  gameMode: GameMode;
  settings: RoomSettings;
  isHost: boolean;
  onSave: (partial: Partial<RoomSettings>) => Promise<void>;
  onClose: () => void;
}

const CARD_GROUPS: { title: string; accent: string; types: CardType[] }[] = [
  {
    title: '🚨 วิกฤต & กองทุนป้องกัน',
    accent: 'text-rose-300',
    types: ['BANKRUPTCY', 'BAILOUT'],
  },
  {
    title: '💰 เหรียญทุน (ใช้ในตลาดมืด)',
    accent: 'text-amber-300',
    types: ['COIN_1', 'COIN_2', 'COIN_3'],
  },
  {
    title: '👑 สกิลหายาก (Tier 1)',
    accent: 'text-purple-300',
    types: ['SEE_FUTURE', 'DISCARD_ALL', 'MIMIC'],
  },
  {
    title: '🔥 สกิลจู่โจม & ป่วน (Tier 2)',
    accent: 'text-orange-300',
    types: ['DRAW_TWO', 'STEAL', 'FAVOR', 'SHUFFLE'],
  },
  {
    title: '⚡ สกิลพื้นฐาน & สวนกลับ (Tier 3)',
    accent: 'text-sky-300',
    types: ['STOP', 'MIRROR', 'SKIP', 'REVERSE', 'BOTTOM_DRAW'],
  },
];

export const DeckCustomizerModal: React.FC<DeckCustomizerModalProps> = ({
  playerCount,
  gameMode,
  settings,
  isHost,
  onSave,
  onClose,
}) => {
  const effectivePlayers = Math.max(2, Math.min(10, playerCount));
  const [deckMode, setDeckMode] = useState<DeckConfigMode>(
    settings.deckMode ?? 'STANDARD'
  );
  const [autoStyle, setAutoStyle] = useState<AutoDeckStyle>(
    settings.autoDeckStyle ?? 'BALANCED'
  );
  const [customCounts, setCustomCounts] = useState<DeckCardCounts>(() =>
    resolveEffectiveDeckCounts(effectivePlayers, gameMode, {
      ...settings,
      deckMode: settings.customDeckCounts ? 'CUSTOM' : 'STANDARD',
    })
  );
  const [saving, setSaving] = useState(false);

  // Sync if non-host views while host updates settings live
  useEffect(() => {
    if (!isHost) {
      setDeckMode(settings.deckMode ?? 'STANDARD');
      setAutoStyle(settings.autoDeckStyle ?? 'BALANCED');
      if (settings.customDeckCounts) {
        setCustomCounts(
          resolveEffectiveDeckCounts(effectivePlayers, gameMode, settings)
        );
      }
    }
  }, [isHost, settings, effectivePlayers, gameMode]);

  const displayedCounts: DeckCardCounts = useMemo(() => {
    if (deckMode === 'STANDARD') {
      const std = getStandardDeckCounts();
      return {
        ...std,
        BANKRUPTCY: gameMode === 'HARDCORE' ? 9 : Math.max(1, effectivePlayers - 1),
      };
    }
    if (deckMode === 'AUTO') {
      return computeAutoScaledDeckCounts(effectivePlayers, gameMode, autoStyle);
    }
    return customCounts;
  }, [deckMode, autoStyle, customCounts, effectivePlayers, gameMode]);

  const validation = useMemo(
    () => validateDeckCounts(displayedCounts, effectivePlayers),
    [displayedCounts, effectivePlayers]
  );

  const adjustCard = (type: CardType, delta: number) => {
    if (!isHost) return;
    setDeckMode('CUSTOM');
    setCustomCounts((prev) => {
      const base = deckMode === 'CUSTOM' ? prev : displayedCounts;
      const nextVal = Math.max(0, Math.min(30, (base[type] ?? 0) + delta));
      return { ...base, [type]: nextVal };
    });
  };

  const applyPresetToCustom = (counts: DeckCardCounts) => {
    if (!isHost) return;
    setCustomCounts({ ...counts });
    setDeckMode('CUSTOM');
  };

  const handleSave = async () => {
    if (!isHost || !validation.valid) return;
    setSaving(true);
    try {
      await onSave({
        deckMode,
        autoDeckStyle: autoStyle,
        customDeckCounts: deckMode === 'CUSTOM' ? customCounts : settings.customDeckCounts,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="w-full max-w-2xl bg-[#0D1322] border-2 border-amber-400/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#1A1328] via-[#121A30] to-[#1A1328] border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-amber-100 leading-tight">
                ปรับแต่งกองการ์ด (Deck Customizer)
              </h2>
              <p className="text-[11px] text-slate-400">
                คำนวณสำหรับ {effectivePlayers} CEO • โหมด{' '}
                {gameMode === 'HARDCORE' ? 'ฮาร์ดคอร์' : 'ปกติ'}
                {!isHost ? ' (โหมดดูอย่างเดียว — รอ Host ตั้งค่า)' : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto custom-scroll space-y-4 flex-1">
          {/* 3 Main Deck Modes */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={!isHost}
              onClick={() => setDeckMode('STANDARD')}
              className={[
                'p-2.5 rounded-2xl border text-left transition-all',
                deckMode === 'STANDARD'
                  ? 'bg-emerald-500/15 border-emerald-400 ring-1 ring-emerald-400/40'
                  : 'bg-slate-900/70 border-slate-800 opacity-75',
                isHost ? 'hover:border-slate-600 cursor-pointer' : 'cursor-default',
              ].join(' ')}
            >
              <div className="text-xs sm:text-sm font-extrabold text-emerald-300">
                📦 มาตรฐาน
              </div>
              <div className="text-[10.5px] text-slate-400 mt-0.5">
                กองแท้ 124 ใบ
              </div>
            </button>

            <button
              type="button"
              disabled={!isHost}
              onClick={() => setDeckMode('AUTO')}
              className={[
                'p-2.5 rounded-2xl border text-left transition-all',
                deckMode === 'AUTO'
                  ? 'bg-amber-500/15 border-amber-400 ring-1 ring-amber-400/40'
                  : 'bg-slate-900/70 border-slate-800 opacity-75',
                isHost ? 'hover:border-slate-600 cursor-pointer' : 'cursor-default',
              ].join(' ')}
            >
              <div className="text-xs sm:text-sm font-extrabold text-amber-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                อัตโนมัติ
              </div>
              <div className="text-[10.5px] text-slate-400 mt-0.5">
                คำนวณตาม {effectivePlayers} คน
              </div>
            </button>

            <button
              type="button"
              disabled={!isHost}
              onClick={() => {
                if (deckMode !== 'CUSTOM') {
                  setCustomCounts({ ...displayedCounts });
                }
                setDeckMode('CUSTOM');
              }}
              className={[
                'p-2.5 rounded-2xl border text-left transition-all',
                deckMode === 'CUSTOM'
                  ? 'bg-sky-500/15 border-sky-400 ring-1 ring-sky-400/40'
                  : 'bg-slate-900/70 border-slate-800 opacity-75',
                isHost ? 'hover:border-slate-600 cursor-pointer' : 'cursor-default',
              ].join(' ')}
            >
              <div className="text-xs sm:text-sm font-extrabold text-sky-300">
                🛠️ ปรับเอง
              </div>
              <div className="text-[10.5px] text-slate-400 mt-0.5">
                เพิ่ม-ลดทุกใบ
              </div>
            </button>
          </div>

          {/* 4 Auto-Scale Sub-Modes */}
          {deckMode === 'AUTO' && (
            <div className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-400/35 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5" />
                  เลือกสไตล์การคำนวณอัตโนมัติ (ปรับตาม {effectivePlayers} CEO)
                </div>
                {isHost && (
                  <button
                    type="button"
                    onClick={() => applyPresetToCustom(displayedCounts)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200"
                  >
                    🛠️ ปรับแก้ต่อจากโหมดนี้
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AUTO_DECK_STYLES.map((st) => {
                  const selected = autoStyle === st.id;
                  const previewTotal = Object.values(
                    computeAutoScaledDeckCounts(effectivePlayers, gameMode, st.id)
                  ).reduce((a, b) => a + b, 0);

                  return (
                    <button
                      key={st.id}
                      type="button"
                      disabled={!isHost}
                      onClick={() => setAutoStyle(st.id)}
                      className={[
                        'p-3 rounded-2xl border text-left transition-all',
                        selected
                          ? 'bg-amber-500/20 border-amber-300 ring-1 ring-amber-300/50'
                          : 'bg-slate-900/80 border-slate-800 hover:border-slate-600',
                        !isHost ? 'cursor-default' : 'cursor-pointer',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-extrabold text-amber-100">
                          {st.emoji} {st.name}
                        </span>
                        <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-slate-950/80 border border-amber-400/40 text-amber-300">
                          {previewTotal} ใบ
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300/85 mt-1 leading-snug">
                        {st.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Custom Quick Fill Shortcuts */}
          {deckMode === 'CUSTOM' && isHost && (
            <div className="p-3 rounded-2xl bg-sky-500/5 border border-sky-400/30 flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-sky-200">
                ⚡ ดึงค่าตั้งต้นเร็ว ({effectivePlayers} คน):
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {AUTO_DECK_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      applyPresetToCustom(
                        computeAutoScaledDeckCounts(
                          effectivePlayers,
                          gameMode,
                          st.id
                        )
                      )
                    }
                    className="text-[10.5px] font-bold px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200"
                  >
                    {st.emoji} {st.name.split(' ')[0]}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => applyPresetToCustom(getStandardDeckCounts())}
                  className="text-[10.5px] font-bold px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  124 ใบ
                </button>
              </div>
            </div>
          )}

          {/* Per-Card Breakdown & +/- Controls */}
          <div className="space-y-3">
            {CARD_GROUPS.map((group) => (
              <div
                key={group.title}
                className="p-3 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-2"
              >
                <div className={`text-xs font-extrabold ${group.accent}`}>
                  {group.title}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.types.map((type) => {
                    const def = CARD_DEFINITIONS[type];
                    const qty = displayedCounts[type] ?? 0;
                    const stdQty = def.count;
                    const editable = isHost;

                    return (
                      <div
                        key={type}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800/90"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-100 truncate">
                            {def.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            ปกติ {stdQty} ใบ
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {editable && (
                            <button
                              type="button"
                              onClick={() => adjustCard(type, -1)}
                              disabled={qty <= 0}
                              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-500/30 disabled:opacity-30 border border-slate-700 text-slate-200 flex items-center justify-center"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <span
                            className={[
                              'min-w-[30px] text-center font-mono font-extrabold text-sm',
                              qty === 0
                                ? 'text-slate-500'
                                : qty !== stdQty
                                  ? 'text-amber-300'
                                  : 'text-white',
                            ].join(' ')}
                          >
                            {qty}
                          </span>

                          {editable && (
                            <button
                              type="button"
                              onClick={() => adjustCard(type, 1)}
                              disabled={qty >= 30}
                              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-emerald-500/30 disabled:opacity-30 border border-slate-700 text-slate-200 flex items-center justify-center"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer: Live Totals + Validation + Save */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-950/95 border-t border-slate-800 space-y-2.5">
          {!validation.valid && validation.error && (
            <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-400/50 text-rose-200 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{validation.error}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700 text-amber-200 font-bold">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                รวม {validation.totalCards} ใบ
              </span>
              <span className="text-slate-400 text-[11px]">
                แจกเริ่ม {effectivePlayers * 5} ใบ • เหลือจั่ว{' '}
                <strong className="text-emerald-300">
                  {Math.max(0, validation.drawDeckAfterDeal)}
                </strong>{' '}
                ใบ
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
              >
                {isHost ? 'ยกเลิก' : 'ปิด'}
              </button>

              {isHost && (
                <button
                  type="button"
                  disabled={!validation.valid || saving}
                  onClick={() => void handleSave()}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 disabled:opacity-40 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-lg"
                >
                  <Check className="w-4 h-4" />
                  {saving ? 'กำลังบันทึก...' : 'บันทึกกองการ์ด'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
