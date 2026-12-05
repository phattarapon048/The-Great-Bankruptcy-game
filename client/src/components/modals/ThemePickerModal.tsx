import React from 'react';
import { Check, Lock, Palette, X } from 'lucide-react';
import { TABLE_THEMES, TableThemeId, useTheme } from '../../theme';
import { CardBack } from '../CardBack';

interface ThemePickerModalProps {
  canEdit: boolean;
  onSelectTheme: (themeId: TableThemeId) => Promise<void>;
  onClose: () => void;
}

export const ThemePickerModal: React.FC<ThemePickerModalProps> = ({
  canEdit,
  onSelectTheme,
  onClose,
}) => {
  const { themeId } = useTheme();

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-[#140B07] border-2 border-[#D4AF37]/80 rounded-t-3xl sm:rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D4AF37]/35 bg-gradient-to-r from-[#2A130B] via-[#1B0C07] to-[#2A130B]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F5D76E] to-[#9B7014] flex items-center justify-center text-[#1A110B] shadow">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base sm:text-lg text-[#FFF0B3] leading-tight">
                เปลี่ยนธีมโต๊ะ + ของตกแต่ง & เพลงประจำธีม ({TABLE_THEMES.length} ธีม)
              </h2>
              <p className="text-[11px] text-[#E8D5A8]/75">
                {canEdit
                  ? 'หัวห้องเปลี่ยนธีมแล้วทุกคนในห้องจะเห็นโต๊ะ การ์ด ของตกแต่ง และฟังเพลงเดียวกันทันที!'
                  : '🔒 เฉพาะหัวห้อง (Host) เท่านั้นที่เปลี่ยนธีมห้องได้ (คุณกำลังดูธีมปัจจุบันของห้อง)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#2A130B] hover:bg-[#3E1D11] border border-[#D4AF37]/40 text-[#F5D76E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 6-Theme Visual Gallery Grid */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TABLE_THEMES.map((t) => {
              const active = themeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={!canEdit}
                  onClick={() => {
                    if (canEdit) void onSelectTheme(t.id);
                  }}
                  className={[
                    'text-left rounded-2xl border-2 p-3 transition-all flex items-center gap-3.5 relative overflow-hidden group',
                    active
                      ? 'bg-[#26140A] border-[#FFF0B3] ring-2 ring-[#D4AF37] shadow-xl'
                      : canEdit
                        ? 'bg-[#1A0E09] border-[#4B2B1B] hover:border-[#D4AF37]/80 cursor-pointer'
                        : 'bg-[#1A0E09]/70 border-[#3A2216] opacity-70 cursor-not-allowed',
                  ].join(' ')}
                >
                  {/* Mini Live Table + CardBack Swatch Preview */}
                  <div
                    style={{
                      backgroundColor: t.railSwatch,
                      borderColor: t.accentSwatch,
                    }}
                    className="w-24 h-24 rounded-2xl border-2 p-1.5 shrink-0 flex items-center justify-center shadow-inner relative"
                  >
                    <div
                      style={{
                        background: t.feltSwatch,
                        borderColor: t.accentSwatch,
                      }}
                      className="w-full h-full rounded-xl border flex items-center justify-center relative overflow-hidden"
                    >
                      <div className="scale-[0.52] origin-center">
                        <CardBack size="sm" overrideThemeId={t.id} />
                      </div>
                    </div>
                  </div>

                  {/* Theme Name & Description */}
                  <div className="min-w-0 flex-1 pr-5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base leading-none">{t.emoji}</span>
                      <span className="font-extrabold text-sm text-[#FFF0B3] leading-tight">
                        {t.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#E8D5A8]/80 mt-1 leading-snug">
                      {t.subtitle}
                    </p>
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 border border-[#D4AF37]/30 text-[10px] font-bold text-[#F5D76E]">
                      {t.trackLabel}
                    </div>
                  </div>

                  {active && (
                    <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-emerald-500 border border-white text-white flex items-center justify-center shadow">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#D4AF37]/30 bg-[#180A06] flex items-center justify-between gap-2">
          {!canEdit ? (
            <span className="text-[11px] text-amber-300/80 font-semibold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              รอหัวห้องเปลี่ยนธีม
            </span>
          ) : (
            <span className="text-[11px] text-emerald-300/85 font-semibold">
              ✨ ซิงก์ธีมตรงกันทั้งห้อง
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] text-[#1A110B] font-extrabold text-xs shadow"
          >
            {canEdit ? 'เสร็จสิ้น' : 'ปิด'}
          </button>
        </div>
      </div>
    </div>
  );
};
