import React, { useState } from 'react';
import {
  Check,
  Disc3,
  Mic,
  MicOff,
  Music,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AudioSettings, BGM_TRACKS, BgmTrackId, sound } from '../../sound';

interface AudioSettingsModalProps {
  onClose: () => void;
}

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  onClose,
}) => {
  const [settings, setSettings] = useState<AudioSettings>(() =>
    sound.getSettings()
  );

  const sync = () => setSettings(sound.getSettings());

  const handleBgmToggle = () => {
    sound.setBgmEnabled(!settings.bgmEnabled);
    sync();
  };

  const handleSfxToggle = () => {
    sound.setSfxEnabled(!settings.sfxEnabled);
    sync();
  };

  const handleBgmVol = (pct: number) => {
    sound.setBgmVolume(pct / 100);
    sync();
  };

  const handleSfxVol = (pct: number) => {
    sound.setSfxVolume(pct / 100);
    sync();
  };

  const handleVoiceToggle = () => {
    sound.setVoiceEnabled(!settings.voiceEnabled);
    sync();
  };

  const handleVoiceVol = (pct: number) => {
    sound.setVoiceVolume(pct / 100);
    sync();
  };

  const handleSelectTrack = (id: BgmTrackId) => {
    sound.setTrack(id);
    sync();
  };

  const bgmPct = Math.round(settings.bgmVolume * 100);
  const sfxPct = Math.round(settings.sfxVolume * 100);
  const voicePct = Math.round(settings.voiceVolume * 100);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] bg-[#140B07] border-2 border-[#D4AF37]/80 rounded-t-3xl sm:rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D4AF37]/35 bg-gradient-to-r from-[#2A130B] via-[#1B0C07] to-[#2A130B]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F5D76E] to-[#9B7014] flex items-center justify-center text-[#1A110B] shadow">
              <Disc3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-[#FFF0B3] leading-tight">
                ตั้งค่าเสียง & เพลงพื้นหลัง
              </h2>
              <p className="text-[11px] text-[#E8D5A8]/75">
                ปรับความดังแยกเพลง / เอฟเฟกต์ และเลือกเพลงประจำทั้ง 6 ธีม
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-5">
          {/* Volume Sliders */}
          <div className="space-y-3">
            {/* BGM Volume Control */}
            <div className="p-3.5 rounded-2xl bg-[#21100A] border border-[#D4AF37]/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-[#F5D76E]" />
                  <span className="text-sm font-extrabold text-[#FFF0B3]">
                    เพลงพื้นหลัง (BGM)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-extrabold text-[#F5D76E] w-10 text-right">
                    {settings.bgmEnabled ? `${bgmPct}%` : 'ปิด'}
                  </span>
                  <button
                    type="button"
                    onClick={handleBgmToggle}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                      settings.bgmEnabled
                        ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-200'
                        : 'bg-stone-900 border-stone-700 text-stone-400'
                    }`}
                  >
                    {settings.bgmEnabled ? 'เปิดอยู่' : 'ปิดเสียง'}
                  </button>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={settings.bgmEnabled ? bgmPct : 0}
                onChange={(e) => handleBgmVol(Number(e.target.value))}
                className="w-full accent-[#D4AF37] cursor-pointer h-2 rounded-lg"
              />
            </div>

            {/* SFX Volume Control */}
            <div className="p-3.5 rounded-2xl bg-[#21100A] border border-[#D4AF37]/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {settings.sfxEnabled ? (
                    <Volume2 className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-stone-500" />
                  )}
                  <span className="text-sm font-extrabold text-[#FFF0B3]">
                    เสียงเอฟเฟกต์ (SFX)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-extrabold text-[#F5D76E] w-10 text-right">
                    {settings.sfxEnabled ? `${sfxPct}%` : 'ปิด'}
                  </span>
                  <button
                    type="button"
                    onClick={handleSfxToggle}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                      settings.sfxEnabled
                        ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-200'
                        : 'bg-stone-900 border-stone-700 text-stone-400'
                    }`}
                  >
                    {settings.sfxEnabled ? 'เปิดอยู่' : 'ปิดเสียง'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.sfxEnabled ? sfxPct : 0}
                  onChange={(e) => handleSfxVol(Number(e.target.value))}
                  className="flex-1 accent-[#D4AF37] cursor-pointer h-2 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => sound.playBlackMarket()}
                  className="px-2.5 py-1 rounded-lg bg-[#34180D] hover:bg-[#492213] border border-[#D4AF37]/50 text-[11px] font-bold text-[#F5D76E] shrink-0"
                >
                  ทดสอบเสียง
                </button>
              </div>
            </div>

            {/* Thai Announcer Voiceover Control */}
            <div className="p-3.5 rounded-2xl bg-[#21100A] border border-[#D4AF37]/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {settings.voiceEnabled ? (
                    <Mic className="w-4 h-4 text-sky-300" />
                  ) : (
                    <MicOff className="w-4 h-4 text-stone-500" />
                  )}
                  <span className="text-sm font-extrabold text-[#FFF0B3]">
                    เสียงพากย์ไทย (Voiceover)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-extrabold text-[#F5D76E] w-10 text-right">
                    {settings.voiceEnabled ? `${voicePct}%` : 'ปิด'}
                  </span>
                  <button
                    type="button"
                    onClick={handleVoiceToggle}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                      settings.voiceEnabled
                        ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-200'
                        : 'bg-stone-900 border-stone-700 text-stone-400'
                    }`}
                  >
                    {settings.voiceEnabled ? 'เปิดอยู่' : 'ปิดเสียง'}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.voiceEnabled ? voicePct : 0}
                  onChange={(e) => handleVoiceVol(Number(e.target.value))}
                  className="flex-1 accent-[#D4AF37] cursor-pointer h-2 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    sound.speakThai('ยินดีต้อนรับสู่ห้องประชุมเจ้าสัวค่ะ ขอให้โชคดีนะคะ', {
                      force: true,
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#34180D] hover:bg-[#492213] border border-[#D4AF37]/50 text-[11px] font-bold text-[#F5D76E] shrink-0"
                >
                  ทดสอบพากย์
                </button>
              </div>
            </div>
          </div>

          {/* 4-Track Jukebox Selector */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#F5D76E] flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5" />
              เลือกเพลงบรรยากาศโต๊ะ VIP ({BGM_TRACKS.length} เพลง)
            </div>
            <div className="space-y-2">
              {BGM_TRACKS.map((track) => {
                const active =
                  settings.bgmEnabled && settings.trackId === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track.id)}
                    className={[
                      'w-full text-left p-3 rounded-2xl border transition-all flex items-center gap-3',
                      active
                        ? 'bg-vintage-cream text-[#1A110B] border-[#FFF0B3] ring-2 ring-[#D4AF37] shadow-lg'
                        : 'bg-[#21100A] text-[#F6EFE2] border-[#D4AF37]/30 hover:border-[#D4AF37]/75',
                    ].join(' ')}
                  >
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                        active
                          ? 'bg-[#241207] text-[#F5D76E]'
                          : 'bg-[#140905] border border-[#D4AF37]/30'
                      }`}
                    >
                      {track.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-extrabold text-sm leading-tight">
                          {track.name}
                        </span>
                        <span
                          className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full ${
                            active
                              ? 'bg-[#241207] text-[#F5D76E]'
                              : 'bg-black/40 text-[#E8D5A8]/80'
                          }`}
                        >
                          {track.themeLabel}
                        </span>
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 leading-snug ${
                          active ? 'text-[#3A2718]' : 'text-[#E8D5A8]/75'
                        }`}
                      >
                        {track.subtitle}
                      </div>
                    </div>
                    {active && (
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#D4AF37]/30 bg-[#180A06] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] text-[#1A110B] font-extrabold text-xs shadow"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  );
};
