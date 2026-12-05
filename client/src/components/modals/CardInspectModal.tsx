import React from 'react';
import { AlertTriangle, Play, X } from 'lucide-react';
import { Card } from '../../../../shared/types';
import { CardView } from '../CardView';

interface CardInspectModalProps {
  card: Card;
  canPlay: boolean;
  disabledReason?: string;
  extraHint?: string;
  onPlay: () => void;
  onClose: () => void;
}

export const CardInspectModal: React.FC<CardInspectModalProps> = ({
  card,
  canPlay,
  disabledReason,
  extraHint,
  onPlay,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-[#101726] border border-slate-700/90 rounded-3xl p-5 shadow-2xl flex flex-col items-center gap-4 animate-slide-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
        >
          <X className="w-4 h-4" />
        </button>

        <CardView card={card} size="lg" />

        {extraHint && (
          <div className="w-full px-3.5 py-2.5 rounded-xl bg-fuchsia-500/15 border border-fuchsia-400/35 text-xs text-fuchsia-200 text-center">
            {extraHint}
          </div>
        )}

        {disabledReason && !canPlay && (
          <div className="w-full px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{disabledReason}</span>
          </div>
        )}

        <div className="w-full flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm"
          >
            ปิด
          </button>
          {canPlay && (
            <button
              type="button"
              onClick={onPlay}
              className="flex-[1.6] py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25"
            >
              <Play className="w-4 h-4 fill-current" />
              ลงการ์ดใบนี้
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
