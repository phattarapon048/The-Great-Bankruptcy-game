import React, { useState } from 'react';
import { HandHeart, Send } from 'lucide-react';
import { Card, PendingFavorState } from '../../../../shared/types';
import { CardView } from '../CardView';

interface FavorGiveModalProps {
  favor: PendingFavorState;
  myHand: Card[];
  onGiveCard: (cardId: string) => Promise<void>;
}

export const FavorGiveModal: React.FC<FavorGiveModalProps> = ({
  favor,
  myHand,
  onGiveCard,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedId || submitting) return;
    setSubmitting(true);
    try {
      await onGiveCard(selectedId);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl bg-[#111827] border border-orange-500/40 rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="px-5 py-4 border-b border-slate-800 bg-orange-500/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-400/40 flex items-center justify-center text-orange-300">
            <HandHeart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-orange-200">
              ช่วยพี่หน่อยน้อง!
            </h3>
            <p className="text-xs text-slate-300">
              CEO <span className="font-bold text-amber-300">{favor.requesterName}</span> ขอการ์ดจากคุณ 1 ใบ — เลือกการ์ดในมือที่อยากส่งให้เขา
            </p>
          </div>
        </div>

        <div className="p-5 overflow-x-auto custom-scroll">
          <div className="flex gap-3 min-w-max py-2">
            {myHand.map((card) => (
              <CardView
                key={card.id}
                card={card}
                size="md"
                selected={selectedId === card.id}
                onClick={() => setSelectedId(card.id)}
              />
            ))}
          </div>
        </div>

        <div className="px-5 py-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            {selectedId ? 'เลือกแล้ว 1 ใบ พร้อมส่งมอบ' : 'แตะเลือกการ์ด 1 ใบจากมือคุณ'}
          </span>
          <button
            type="button"
            disabled={!selectedId || submitting}
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-sm flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'กำลังส่ง...' : 'ยืนยันส่งการ์ด'}
          </button>
        </div>
      </div>
    </div>
  );
};
