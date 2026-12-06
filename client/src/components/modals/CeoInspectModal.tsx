import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Coins,
  Crown,
  Layers,
  Shield,
  Sparkles,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { PublicPlayer } from '../../../../shared/types';
import { getAvatarById } from '../../../../shared/avatars';
import { sound } from '../../sound';
import { WinStreakBadge } from '../WinStreakFlame';

interface CeoInspectModalProps {
  player: PublicPlayer;
  isMe: boolean;
  ceoSkillsActive: boolean;
  onClose: () => void;
}

/**
 * Tap-to-Inspect CEO Skill Popup:
 * Click/tap your own avatar OR any opponent's avatar on the table to see their
 * full CEO skill description, live remaining uses, and listen to Thai voiceover.
 */
export const CeoInspectModal: React.FC<CeoInspectModalProps> = ({
  player,
  isMe,
  ceoSkillsActive,
  onClose,
}) => {
  const av = getAvatarById(player.avatarId);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      sound.stopVoice();
    };
  }, []);

  const typeLabel =
    av.skillType === 'PASSIVE'
      ? av.skillMaxUses > 0
        ? `สกิลติดตัว (${av.skillMaxUses} ครั้ง/เกม)`
        : 'สกิลติดตัว (Passive)'
      : av.skillType === 'ACTIVE'
        ? `สกิลกดใช้ (${av.skillMaxUses} ครั้ง/เกม)`
        : `สกิลผสม (ติดตัว + กดใช้ ${av.skillMaxUses} ครั้ง)`;

  const typeBadgeClass =
    av.skillType === 'PASSIVE'
      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/55'
      : av.skillType === 'ACTIVE'
        ? 'bg-amber-500/20 text-amber-200 border-amber-400/55'
        : 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/55';

  const handleSpeak = () => {
    if (speaking) {
      sound.stopVoice();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    sound.speakThai(
      `${av.title} สกิลประจำตัว ${av.skillName} ${av.skillSummary}`,
      {
        force: true,
        rate: 1.0,
        onEnd: () => setSpeaking(false),
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={() => {
        sound.stopVoice();
        onClose();
      }}
    >
      <div
        className="w-full max-w-md bg-[#0C1222]/96 border-2 border-amber-400/75 rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.9)] overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Ribbon */}
        <div className={`h-2 w-full bg-gradient-to-r ${av.gradient}`} />

        <div className="p-5 space-y-4">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${av.gradient} flex items-center justify-center text-4xl border-2 border-white/80 shadow-xl shrink-0`}
              >
                {av.emoji}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-base sm:text-lg font-black text-white truncate">
                    {player.name}
                  </span>
                  {isMe && (
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950">
                      คุณ
                    </span>
                  )}
                  {player.isHost && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 inline-flex items-center gap-0.5">
                      <Crown className="w-2.5 h-2.5" /> Host
                    </span>
                  )}
                  {player.isBot && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-violet-500/20 border border-violet-400/50 text-violet-200 inline-flex items-center gap-0.5">
                      <Bot className="w-2.5 h-2.5" /> AI
                    </span>
                  )}
                  {player.winStreak > 0 && (
                    <WinStreakBadge winStreak={player.winStreak} />
                  )}
                </div>

                <div className="text-xs font-bold text-amber-200/90 mt-0.5">
                  {av.title}{' '}
                  <span className="text-slate-400 font-semibold">
                    • {av.roleTag}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-slate-900 border border-white/15 text-slate-200">
                    <Layers className="w-3 h-3 text-amber-300" />
                    {player.handCount} ใบ
                  </span>
                  {player.hasTycoonShield && (
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                      <Shield className="w-3 h-3 fill-current" />
                      โล่ 10฿
                    </span>
                  )}
                  {player.visibleCoinsTotal !== undefined && (
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-200">
                      <Coins className="w-3 h-3" />
                      {player.visibleCoinsTotal}฿
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.stopVoice();
                onClose();
              }}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 shrink-0"
              title="ปิด"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Skill Details Box */}
          <div className="p-4 rounded-2xl bg-black/45 border border-amber-400/35 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-sm font-black text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 shrink-0" />
                สกิล: {av.skillName}
              </div>
              <span
                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${typeBadgeClass}`}
              >
                {typeLabel}
              </span>
            </div>

            <p className="text-xs sm:text-[13px] text-slate-100/95 leading-relaxed">
              {av.skillSummary}
            </p>

            {/* Live Skill Status Strip */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
              {!ceoSkillsActive ? (
                <span className="text-[11px] font-bold text-slate-400">
                  ⚪ โหมดสกิล CEO ปิดอยู่ในห้องนี้
                </span>
              ) : !player.alive ? (
                <span className="text-[11px] font-bold text-rose-400">
                  💀 ล้มละลายแล้ว (สกิลไม่ทำงาน)
                </span>
              ) : av.skillType === 'PASSIVE' && av.skillMaxUses === 0 ? (
                <span className="text-[11px] font-extrabold text-emerald-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  ทำงานติดตัวตลอดเกม
                </span>
              ) : player.ceoSkillUsesLeft > 0 ? (
                <span className="text-[11px] font-extrabold text-amber-300 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  พร้อมใช้งาน (เหลือ {player.ceoSkillUsesLeft} ครั้ง)
                </span>
              ) : (
                <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ใช้สกิลกดใช้ครบแล้ว
                </span>
              )}

              <button
                type="button"
                onClick={handleSpeak}
                className={[
                  'px-2.5 py-1 rounded-xl border text-[11px] font-bold flex items-center gap-1 transition-all',
                  speaking
                    ? 'bg-amber-400 border-white text-slate-950 animate-pulse'
                    : 'bg-slate-900 hover:bg-amber-500/20 border-amber-400/50 text-amber-200',
                ].join(' ')}
              >
                <Volume2 className="w-3.5 h-3.5" />
                {speaking ? 'กำลังอ่าน...' : 'ฟังเสียง'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
