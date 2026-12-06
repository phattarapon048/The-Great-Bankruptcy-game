import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  Coins,
  Crown,
  Lock,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  BlackMarketDealType,
  Card,
  PublicPlayer,
} from '../../../../shared/types';
import {
  BLACK_MARKET_DEALS,
  BlackMarketDealDef,
  getCoinValue,
  isCoinCard,
} from '../../../../shared/cards';
import {
  findExactCoinSubset,
  formatCoinSelectionSummary,
} from '../../../../shared/coins';
import { getAvatarById } from '../../../../shared/avatars';

interface BlackMarketModalProps {
  hand: Card[];
  players: PublicPlayer[];
  myId: string;
  isMyTurn: boolean;
  isActionWindow: boolean;
  hasTycoonShield: boolean;
  discount?: number;
  dealExtraDiscounts?: Partial<Record<BlackMarketDealType, number>>;
  onClose: () => void;
  onConfirmDeal: (
    dealType: BlackMarketDealType,
    coinCardIds: string[],
    targetId?: string
  ) => Promise<void>;
}

/**
 * Effortless 1-Tap Velvet Briefcase Black Market:
 * Automatically computes exact-change Gold Chips for every deal so players
 * can buy in 1 tap (or 2 taps with inline target selection), while still
 * allowing optional manual coin customization.
 */
export const BlackMarketModal: React.FC<BlackMarketModalProps> = ({
  hand,
  players,
  myId,
  isMyTurn,
  isActionWindow,
  hasTycoonShield,
  discount = 0,
  dealExtraDiscounts,
  onClose,
  onConfirmDeal,
}) => {
  const coinCards = useMemo(
    () =>
      hand
        .filter((c) => isCoinCard(c.type))
        .sort((a, b) => getCoinValue(b) - getCoinValue(a)),
    [hand]
  );

  const totalCoinsInHand = useMemo(
    () => coinCards.reduce((sum, c) => sum + getCoinValue(c), 0),
    [coinCards]
  );

  const aliveOpponents = useMemo(
    () => players.filter((p) => p.alive && p.id !== myId),
    [players, myId]
  );

  // Expanded deal for picking target (BM_4_STEAL) or customizing coins
  const [expandedDealId, setExpandedDealId] = useState<BlackMarketDealType | null>(
    null
  );
  const [customCoinDealId, setCustomCoinDealId] =
    useState<BlackMarketDealType | null>(null);
  const [customCoinIds, setCustomCoinIds] = useState<string[]>([]);
  const [submittingId, setSubmittingId] = useState<BlackMarketDealType | null>(
    null
  );

  // Context-aware deal ordering: put usable deals right at the top!
  const orderedDeals = useMemo(() => {
    if (isActionWindow) {
      return [
        ...BLACK_MARKET_DEALS.filter((d) => d.id === 'BM_5_STOP'),
        ...BLACK_MARKET_DEALS.filter((d) => d.id !== 'BM_5_STOP'),
      ];
    }
    return [
      ...BLACK_MARKET_DEALS.filter((d) => d.id !== 'BM_5_STOP'),
      ...BLACK_MARKET_DEALS.filter((d) => d.id === 'BM_5_STOP'),
    ];
  }, [isActionWindow]);

  const checkTiming = (
    deal: BlackMarketDealDef
  ): { ok: boolean; reason?: string } => {
    if (deal.id === 'BM_5_STOP') {
      if (!isActionWindow) {
        return { ok: false, reason: 'ใช้ได้เฉพาะตอนขัดขวาง (Action Window)' };
      }
      return { ok: true };
    }
    if (!isMyTurn || isActionWindow) {
      return { ok: false, reason: 'ซื้อได้เฉพาะในตาของคุณ' };
    }
    if (deal.id === 'BM_10_SHIELD' && hasTycoonShield) {
      return { ok: false, reason: 'คุณเปิดโล่เจ้าสัวอยู่แล้ว' };
    }
    return { ok: true };
  };

  const executePurchase = async (
    dealId: BlackMarketDealType,
    coinIds: string[],
    targetId?: string
  ) => {
    if (submittingId) return;
    setSubmittingId(dealId);
    try {
      await onConfirmDeal(dealId, coinIds, targetId);
      onClose();
    } finally {
      setSubmittingId(null);
    }
  };

  const openCustomCoins = (deal: BlackMarketDealDef, autoIds: string[]) => {
    if (customCoinDealId === deal.id) {
      setCustomCoinDealId(null);
      return;
    }
    setCustomCoinDealId(deal.id);
    setCustomCoinIds(autoIds);
  };

  const toggleCustomCoin = (cardId: string) => {
    setCustomCoinIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const customSum = useMemo(() => {
    const idSet = new Set(customCoinIds);
    return coinCards
      .filter((c) => idSet.has(c.id))
      .reduce((acc, c) => acc + getCoinValue(c), 0);
  }, [coinCards, customCoinIds]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] bg-velvet-briefcase border-[3px] border-[#5A2917] ring-2 ring-[#D4AF37]/80 rounded-t-3xl sm:rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden animate-slide-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#D4AF37]/40 bg-gradient-to-r from-[#2E120B] via-[#1C0A0E] to-[#2E120B]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F5D76E] to-[#9B7014] border border-[#FFF0B3] flex items-center justify-center text-[#1A110B] shadow">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#FFF0B3] leading-tight">
                ตลาดมืด (Black Market)
              </h2>
              <p className="text-[11px] text-[#E8D5A8]/85">
                {discount > 0
                  ? `📈 ตลาดกระทิง! ลดราคาทุกรายการ ${discount}฿ ชั่วคราว!`
                  : 'กดซื้อได้ทันที — ระบบจัดเหรียญให้พอดีเป๊ะอัตโนมัติ!'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#2A110B] hover:bg-[#3F1910] border border-[#D4AF37]/40 text-[#F5D76E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sticky My Gold Chips Summary Bar */}
        <div className="px-4 sm:px-5 py-2.5 bg-[#12070A]/95 border-b border-[#D4AF37]/30 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F5D76E]">
            <Coins className="w-4 h-4" />
            เหรียญในมือคุณ ({totalCoinsInHand} ฿):
          </div>
          {coinCards.length === 0 ? (
            <span className="text-xs text-stone-500">ยังไม่มีเหรียญในมือ</span>
          ) : (
            <div className="flex items-center gap-1.5 flex-wrap">
              {coinCards.map((c) => (
                <span
                  key={c.id}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black text-[#1A110B] border border-[#FFF0B3] shadow"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 30%, #FFF0B3 0%, #D4AF37 60%, #8C5D0E 100%)',
                  }}
                >
                  {c.coinValue}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Clean 1-Tap Vertical Deals List */}
        <div className="flex-1 overflow-y-auto custom-scroll p-3.5 sm:p-4 space-y-2.5">
          {orderedDeals.map((deal) => {
            const extraDisc = dealExtraDiscounts?.[deal.id] ?? 0;
            const totalDisc = discount + extraDisc;
            const effectiveCost = Math.max(1, deal.cost - totalDisc);
            const autoCoins = findExactCoinSubset(hand, effectiveCost);
            const timing = checkTiming(deal);
            const canBuy = Boolean(autoCoins) && timing.ok;
            const isTargetExpanded = expandedDealId === deal.id;
            const isCustomizing = customCoinDealId === deal.id;
            const activeCoinIds = isCustomizing ? customCoinIds : autoCoins ?? [];
            const activeCoinsValid = isCustomizing
              ? customSum === effectiveCost
              : Boolean(autoCoins);
            const coinSummary =
              activeCoinIds.length > 0
                ? formatCoinSelectionSummary(hand, activeCoinIds)
                : '';

            return (
              <div
                key={deal.id}
                className={[
                  'rounded-2xl border p-3 sm:p-3.5 transition-all',
                  canBuy
                    ? 'bg-[#220F13]/95 border-[#D4AF37]/75 shadow-lg'
                    : 'bg-[#14090B]/75 border-[#47251D]/60 opacity-65',
                ].join(' ')}
              >
                <div className="flex items-center gap-3">
                  {/* Large Gold Chip Price Badge */}
                  <div
                    className={[
                      'w-12 h-12 sm:w-14 sm:h-14 rounded-full shrink-0 flex flex-col items-center justify-center border-2 leading-none shadow-md',
                      canBuy
                        ? 'border-[#FFF0B3] text-[#1A110B]'
                        : 'border-stone-600 text-stone-400 bg-stone-900',
                    ].join(' ')}
                    style={
                      canBuy
                        ? {
                            background:
                              'radial-gradient(circle at 35% 30%, #FFF0B3 0%, #D4AF37 58%, #8C5D0E 100%)',
                          }
                        : undefined
                    }
                  >
                    {totalDisc > 0 && (
                      <span className="text-[9.5px] font-bold line-through opacity-70">
                        {deal.cost}฿
                      </span>
                    )}
                    <span className="text-base sm:text-lg font-black">
                      {effectiveCost}฿
                    </span>
                  </div>

                  {/* Deal Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-extrabold text-sm text-[#FFF0B3]">
                        {deal.name}
                      </span>
                      {deal.zone === 'TYCOON' ? (
                        <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] inline-flex items-center gap-0.5">
                          <Crown className="w-2.5 h-2.5" />
                          ห้ามขัด!
                        </span>
                      ) : (
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-sky-950/90 border border-sky-500/50 text-sky-200">
                          ขัดได้
                        </span>
                      )}
                      {extraDisc > 0 && (
                        <span className="text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-200">
                          ✨ สกิล CEO -{extraDisc}฿
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#E8D5A8]/85 leading-snug mt-0.5">
                      {deal.description}
                    </p>

                    {!canBuy && (
                      <div className="mt-1 text-[10.5px] font-bold text-rose-300 flex items-center gap-1">
                        <Lock className="w-3 h-3 shrink-0" />
                        {!timing.ok
                          ? timing.reason
                          : `เหรียญจัดให้พอดี ${effectiveCost}฿ ไม่ได้ (ห้ามทอน)`}
                      </div>
                    )}
                  </div>

                  {/* Right Side: Instant 1-Tap Buy CTA */}
                  {canBuy && (
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={!activeCoinsValid || submittingId !== null}
                        onClick={() => {
                          if (deal.needsTarget) {
                            setExpandedDealId(isTargetExpanded ? null : deal.id);
                          } else {
                            void executePurchase(deal.id, activeCoinIds);
                          }
                        }}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] hover:brightness-110 disabled:opacity-40 text-[#1A110B] font-black text-xs flex items-center gap-1 shadow-md border border-[#FFF0B3] whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {submittingId === deal.id
                          ? 'กำลังซื้อ...'
                          : deal.needsTarget
                            ? isTargetExpanded
                              ? 'พับกลับ'
                              : 'เลือกเป้าหมาย'
                            : 'ซื้อเลย!'}
                      </button>

                      {/* Small Chip Summary + Optional Customize Trigger */}
                      <button
                        type="button"
                        onClick={() => openCustomCoins(deal, autoCoins!)}
                        className="text-[10px] text-[#F5D76E]/85 hover:text-[#FFF0B3] underline decoration-dotted flex items-center gap-1"
                      >
                        <SlidersHorizontal className="w-2.5 h-2.5" />
                        ใช้เหรียญ ({coinSummary})
                      </button>
                    </div>
                  )}
                </div>

                {/* Optional Manual Coin Customization Row */}
                {canBuy && isCustomizing && (
                  <div className="mt-3 pt-2.5 border-t border-[#D4AF37]/25 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#E8D5A8] font-semibold">
                        เลือกเหรียญเองให้ครบพอดี {effectiveCost}฿:
                      </span>
                      <span
                        className={`font-extrabold px-2 py-0.5 rounded ${
                          customSum === effectiveCost
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                            : 'bg-red-950 text-red-300 border border-red-500/50'
                        }`}
                      >
                        {customSum} / {effectiveCost}฿
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {coinCards.map((c) => {
                        const picked = customCoinIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleCustomCoin(c.id)}
                            className={[
                              'relative w-11 h-11 rounded-full font-black text-xs flex items-center justify-center transition-all border-2',
                              picked
                                ? 'scale-105 border-[#FFF0B3] text-[#1A110B] shadow-md'
                                : 'border-[#8C5D0E] text-[#E8D5A8] bg-[#1A0D07] opacity-70',
                            ].join(' ')}
                            style={
                              picked
                                ? {
                                    background:
                                      'radial-gradient(circle at 35% 30%, #FFF0B3 0%, #D4AF37 60%, #8C5D0E 100%)',
                                  }
                                : undefined
                            }
                          >
                            ฿{c.coinValue}
                            {picked && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border border-white flex items-center justify-center text-white">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Inline 1-Tap Target Picker for BM_4_STEAL */}
                {canBuy && deal.needsTarget && isTargetExpanded && (
                  <div className="mt-3 pt-2.5 border-t border-[#D4AF37]/30 space-y-2">
                    <div className="text-xs font-bold text-[#F5D76E] flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5" />
                      แตะชื่อเพื่อนเพื่อส่งนักสืบไปฉกการ์ดทันที (จ่าย {coinSummary}):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {aliveOpponents.map((opp) => {
                        const av = getAvatarById(opp.avatarId);
                        return (
                          <button
                            key={opp.id}
                            type="button"
                            disabled={!activeCoinsValid || submittingId !== null}
                            onClick={() =>
                              void executePurchase(deal.id, activeCoinIds, opp.id)
                            }
                            className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#3A190E] to-[#261009] hover:from-[#D4AF37] hover:to-[#F5D76E] hover:text-[#1A110B] border border-[#D4AF37]/70 text-[#FFF0B3] text-xs font-bold flex items-center gap-2 transition-all shadow disabled:opacity-40"
                          >
                            <span>{av.emoji}</span>
                            <span>{opp.name}</span>
                            <span className="text-[10px] opacity-80">
                              ({opp.handCount} ใบ)
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
