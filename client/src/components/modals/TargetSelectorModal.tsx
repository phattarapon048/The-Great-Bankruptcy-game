import React from 'react';
import { Crosshair, Shield, User, X } from 'lucide-react';
import { PublicPlayer } from '../../../../shared/types';

interface TargetSelectorModalProps {
  title: string;
  subtitle: string;
  players: PublicPlayer[];
  myId: string;
  highlightPlayerId?: string;
  onSelect: (targetId: string) => void;
  onClose: () => void;
}

export const TargetSelectorModal: React.FC<TargetSelectorModalProps> = ({
  title,
  subtitle,
  players,
  myId,
  highlightPlayerId,
  onSelect,
  onClose,
}) => {
  const targets = players.filter((p) => p.alive && p.id !== myId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#111827] border border-amber-500/35 rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-amber-500/10">
          <div className="flex items-center gap-2.5">
            <Crosshair className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-bold text-slate-100 text-base">{title}</h3>
              <p className="text-xs text-slate-400">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5 max-h-[65vh] overflow-y-auto custom-scroll">
          {targets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              className={[
                'w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left',
                highlightPlayerId === p.id
                  ? 'bg-rose-500/15 border-rose-400/60 hover:bg-rose-500/25'
                  : 'bg-slate-900/80 border-slate-800 hover:border-amber-400/60 hover:bg-slate-800/90',
              ].join(' ')}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-300 font-bold">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
                    {p.name}
                    {highlightPlayerId === p.id && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-300 border border-rose-400/30">
                        คนโจมตี!
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                    <span>ถือการ์ด {p.handCount} ใบ</span>
                    {p.hasTycoonShield && (
                      <span className="text-amber-300 inline-flex items-center gap-0.5">
                        <Shield className="w-3 h-3" /> โล่ 10฿
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-amber-300 bg-amber-500/15 px-3 py-1.5 rounded-xl border border-amber-400/30">
                เลือก
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
