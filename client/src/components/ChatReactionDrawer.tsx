import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Smile, X } from 'lucide-react';
import { ChatMessage, TableReaction } from '../../../shared/types';
import { getAvatarById, QUICK_TAUNTS } from '../../../shared/avatars';

interface FloatingReactionsOverlayProps {
  reactions: TableReaction[];
}

export const FloatingReactionsOverlay: React.FC<FloatingReactionsOverlayProps> = ({
  reactions,
}) => {
  if (reactions.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-56 sm:bottom-60 z-40 pointer-events-none flex flex-col items-center gap-2 px-4">
      {reactions.map((rx) => {
        const avatar = getAvatarById(rx.avatarId);
        return (
          <div
            key={rx.id}
            className="animate-float-reaction flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#111827]/95 border border-amber-400/50 shadow-2xl shadow-amber-500/20 backdrop-blur-md"
          >
            <span
              className={`w-7 h-7 rounded-full bg-gradient-to-br ${avatar.gradient} flex items-center justify-center text-sm shadow`}
            >
              {avatar.emoji}
            </span>
            <span className="text-xs font-bold text-amber-200">{rx.playerName}:</span>
            <span className="text-lg leading-none">{rx.emoji}</span>
            {rx.phrase && (
              <span className="text-xs sm:text-sm font-extrabold text-white">
                "{rx.phrase}"
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

interface ChatReactionDrawerProps {
  messages: ChatMessage[];
  myId: string;
  onSendChat: (text: string) => Promise<void>;
  onSendReaction: (emoji: string, phrase?: string) => Promise<void>;
  onClose: () => void;
}

export const ChatReactionDrawer: React.FC<ChatReactionDrawerProps> = ({
  messages,
  myId,
  onSendChat,
  onSendReaction,
  onClose,
}) => {
  const [text, setText] = useState('');
  const [cooldown, setCooldown] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const triggerTaunt = async (emoji: string, phrase?: string) => {
    if (cooldown) return;
    setCooldown(true);
    try {
      await onSendReaction(emoji, phrase);
    } finally {
      setTimeout(() => setCooldown(false), 900);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-end bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:w-[380px] h-[78vh] sm:h-[85vh] sm:mr-4 bg-[#0F1624] border border-slate-700/90 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-amber-400" />
            <h3 className="font-bold text-sm text-slate-100">
              แชตโต๊ะประชุม & ปั่นประสาท
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Taunts Strip */}
        <div className="p-3 border-b border-slate-800 bg-slate-900/60">
          <div className="text-[11px] font-bold text-amber-300 mb-2 flex items-center gap-1">
            <Smile className="w-3.5 h-3.5" />
            ส่งวลีปั่นลอยขึ้นหน้าจอ (Quick Taunts):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TAUNTS.map((t) => (
              <button
                key={t.id}
                type="button"
                disabled={cooldown}
                onClick={() => void triggerTaunt(t.emoji, t.phrase)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-400/50 text-xs text-slate-100 font-semibold transition-all disabled:opacity-50"
              >
                {t.emoji} {t.phrase}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-2.5">
          {messages.length === 0 ? (
            <div className="text-center text-xs text-slate-500 py-10">
              ยังไม่มีข้อความ — พิมพ์ปั่นเพื่อนหรือกดวลีด้านบนได้เลย!
            </div>
          ) : (
            messages.map((m) => {
              const isMe = m.playerId === myId;
              const av = getAvatarById(m.avatarId);
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-2 ${isMe ? 'flex-row-reverse' : ''}`}
                >
                  <span
                    className={`w-7 h-7 rounded-full bg-gradient-to-br ${av.gradient} flex items-center justify-center text-xs shrink-0 shadow`}
                  >
                    {av.emoji}
                  </span>
                  <div
                    className={[
                      'max-w-[78%] px-3 py-2 rounded-2xl text-xs leading-relaxed',
                      isMe
                        ? 'bg-amber-500/20 border border-amber-400/40 text-amber-100 rounded-tr-sm'
                        : 'bg-slate-800/90 border border-slate-700 text-slate-200 rounded-tl-sm',
                    ].join(' ')}
                  >
                    <div className="text-[10px] font-bold text-slate-400 mb-0.5">
                      {m.playerName}
                    </div>
                    <div className="break-words">{m.text}</div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Chat Input */}
        <form
          className="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const trimmed = text.trim();
            if (!trimmed) return;
            setText('');
            await onSendChat(trimmed);
          }}
        >
          <input
            type="text"
            maxLength={140}
            placeholder="พิมพ์ข้อความถึงโต๊ะประชุม..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-400 outline-none text-xs text-slate-100"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
