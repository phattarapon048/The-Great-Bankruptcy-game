import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  Coins,
  Crown,
  Lock,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  BlackMarketDealType,
  Card,
  PublicPlayer,
} from '../../../../shared/types';
import {
  BLACK_MARKET_DEALS,
  getCoinValue,
  isCoinCard,
} from '../../../../shared/cards';
import { findExactCoinSubset } from '../../../../shared/coins';

interface BlackMarketModalProps {
  hand: Card[];
  players: PublicPlayer[];
  myId: string;
  isMyTurn: boolean;
  isActionWindow: boolean;
  hasTycoonShield: boolean;
  onClose: () => void;
  onConfirmDeal: (
    dealType: BlackMarketDealType,
    coinCardIds: string[],
    targetId?: string
  ) => Promise<void>;
}

/**
 * 1920s Underground Leather & Brass Briefcase lined with plush Velvet,
 * featuring embossed Gold Poker Chips and Exact-Change validation.
 */
export const BlackMarketModal: React.FC<BlackMarketModalProps> = ({
  hand,
  players,
  myId,
  isMyTurn,
  isActionWindow,
  hasTycoonShield,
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

  const [selectedDeal, setSelectedDeal] = useState<BlackMarketDealType>(
    isActionWindow ? 'BM_5_STOP' : 'BM_4_STEAL'
  );
  const [selectedCoinIds, setSelectedCoinIds] = useState<string[]>([]);
  const [targetId, setTargetId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const activeDeal = BLACK_MARKET_DEALS.find((d) => d.id === selectedDeal)!;

  const selectedSum = useMemo(() => {
    const idSet = new Set(selectedCoinIds);
    return coinCards
      .filter((c) => idSet.has(c.id))
      .reduce((acc, c) => acc + getCoinValue(c), 0);
  }, [coinCards, selectedCoinIds]);

  const aliveOpponents = useMemo(
    () => players.filter((p) => p.alive && p.id !== myId),
    [players, myId]
  );

  const exactSubset = useMemo(
    () => findExactCoinSubset(hand, activeDeal.cost),
    [hand, activeDeal.cost]
  );

  const toggleCoin = (cardId: string) => {
    setSelectedCoinIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const handleAutoPick = () => {
    if (exactSubset) {
      setSelectedCoinIds(exactSubset);
    }
  };

  const canUseDealNow = (
    dealId: BlackMarketDealType
  ): { ok: boolean; reason?: string } => {
    if (dealId === 'BM_5_STOP') {
      if (!isActionWindow) {
        return { ok: false, reason: 'ใช้ได้เฉพาะช่วง Action Window' };
      }
      return { ok: true };
    }
    if (!isMyTurn || isActionWindow) {
      return { ok: false, reason: 'ซื้อได้เฉพาะในเทิร์นตัวเองช่วง Action' };
    }
    if (dealId === 'BM_10_SHIELD' && hasTycoonShield) {
      return { ok: false, reason: 'มีกองทุนเจ้าสัวอยู่แล้ว' };
    }
    return { ok: true };
  };

  const timing = canUseDealNow(selectedDeal);
  const exactMatch = selectedSum === activeDeal.cost;
  const targetReady = !activeDeal.needsTarget || Boolean(targetId);
  const canConfirm = timing.ok && exactMatch && targetReady && !submitting;

  const handleConfirm = async () => {
    if (!canConfirm) return;
    setSubmitting(true);
    try {
      await onConfirmDeal(
        selectedDeal,
        selectedCoinIds,
        activeDeal.needsTarget ? targetId : undefined
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const retailDeals = BLACK_MARKET_DEALS.filter((d) => d.zone === 'RETAIL');
  const tycoonDeals = BLACK_MARKET_DEALS.filter((d) => d.zone === 'TYCOON');

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-2xl max-h-[93vh] relative flex flex-col animate-slide-up">
        {/* Leather Briefcase Top Handle & Brass Clasps (desktop decorative lid) */}
        <div className="hidden sm:flex items-end justify-center gap-16 px-10 -mb-1 relative z-10">
          <div className="w-10 h-4 rounded-t-md bg-gradient-to-b from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E] border border-[#FFF0B3]/70 shadow" />
          <div className="w-32 h-5 rounded-t-2xl border-4 border-b-0 border-[#4A1F12] bg-[#1D0B06] shadow-inner" />
          <div className="w-10 h-4 rounded-t-md bg-gradient-to-b from-[#FFF0B3] via-[#D4AF37] to-[#8C5D0E] border border-[#FFF0B3]/70 shadow" />
        </div>

        {/* Briefcase Outer Mahogany Leather Frame + Velvet Interior */}
        <div className="w-full max-h-[90vh] bg-velvet-briefcase border-[3px] border-[#5A2917] ring-2 ring-[#D4AF37]/80 rounded-t-3xl sm:rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden relative">
          {/* Gold stitched inner velvet frame */}
          <div className="pointer-events-none absolute inset-1.5 rounded-[20px] border border-dashed border-[#D4AF37]/25" />

          {/* Header Lid */}
          <div className="relative z-10 flex items-center justify-between px-5 py-4 border-b border-[#D4AF37]/40 bg-gradient-to-r from-[#2E120B] via-[#1C0A0E] to-[#2E120B]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F5D76E] to-[#9B7014] border border-[#FFF0B3] flex items-center justify-center text-[#1A110B] shadow-lg">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#FFF0B3] leading-tight tracking-wide">
                  กระเป๋าตลาดมืด (Black Market Briefcase)
                </h2>
                <p className="text-xs text-[#E8D5A8]/85">
                  วางชิปทองให้<span className="text-[#F5D76E] font-bold">พอดีเป๊ะ (ไม่มีเงินทอน!)</span> • ชิปในมือรวม {totalCoinsInHand} ฿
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

          {/* Velvet Interior Deals & Chips */}
          <div className="relative z-10 flex-1 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-5">
            {/* Zone 1: Retail Dossiers */}
            <div>
              <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFF0B3] bg-[#0F2C4C] border border-sky-400/50 px-2.5 py-0.5 rounded-full">
                  โซนรายย่อย (≤ 5 เหรียญ)
                </span>
                <span className="text-[11px] text-[#E8D5A8]/75">
                  เปิด Action Window (ขัดขวางได้เหมือนสกิล)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {retailDeals.map((deal) => {
                  const isSelected = selectedDeal === deal.id;
                  const affordable = findExactCoinSubset(hand, deal.cost) !== null;
                  const status = canUseDealNow(deal.id);
                  return (
                    <button
                      key={deal.id}
                      type="button"
                      onClick={() => {
                        setSelectedDeal(deal.id);
                        setSelectedCoinIds([]);
                      }}
                      className={[
                        'text-left p-3.5 rounded-2xl border transition-all relative overflow-hidden',
                        isSelected
                          ? 'bg-vintage-cream text-[#1A110B] border-[#F5D76E] ring-2 ring-[#D4AF37]/70 shadow-xl'
                          : 'bg-[#1D0D11]/90 text-[#F6EFE2] border-[#D4AF37]/30 hover:border-[#D4AF37]/70',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-extrabold text-sm">{deal.name}</span>
                        <span
                          className={[
                            'text-xs font-black px-2 py-0.5 rounded-full border shrink-0',
                            affordable
                              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] border-[#FFF0B3]'
                              : 'bg-black/40 text-stone-400 border-stone-600',
                          ].join(' ')}
                        >
                          {deal.cost} ฿
                        </span>
                      </div>
                      <p
                        className={`text-[11px] leading-relaxed ${
                          isSelected ? 'text-[#3A2718]' : 'text-[#E8D5A8]/75'
                        }`}
                      >
                        {deal.description}
                      </p>
                      {!status.ok && (
                        <div
                          className={`mt-1.5 text-[10px] font-bold flex items-center gap-1 ${
                            isSelected ? 'text-red-700' : 'text-amber-300'
                          }`}
                        >
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {status.reason}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Zone 2: Tycoon Confidential Dossiers */}
            <div>
              <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1A110B] bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow">
                  <Crown className="w-3.5 h-3.5" />
                  โซนเจ้าสัว (&gt; 5 เหรียญ)
                </span>
                <span className="text-[11px] text-[#F5D76E] font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  ห้ามขัดขวาง! ออกผลทันที
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {tycoonDeals.map((deal) => {
                  const isSelected = selectedDeal === deal.id;
                  const affordable = findExactCoinSubset(hand, deal.cost) !== null;
                  const status = canUseDealNow(deal.id);
                  return (
                    <button
                      key={deal.id}
                      type="button"
                      onClick={() => {
                        setSelectedDeal(deal.id);
                        setSelectedCoinIds([]);
                      }}
                      className={[
                        'text-left p-3 rounded-2xl border transition-all',
                        isSelected
                          ? 'bg-vintage-cream text-[#1A110B] border-[#F5D76E] ring-2 ring-[#D4AF37]/75 shadow-xl'
                          : 'bg-[#1D0D11]/90 text-[#FFF0B3] border-[#D4AF37]/35 hover:border-[#D4AF37]/75',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-extrabold text-sm leading-tight">
                          {deal.name}
                        </span>
                        <span
                          className={[
                            'text-xs font-black px-2 py-0.5 rounded-full border shrink-0',
                            affordable
                              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] text-[#1A110B] border-[#FFF0B3]'
                              : 'bg-black/40 text-stone-400 border-stone-600',
                          ].join(' ')}
                        >
                          {deal.cost} ฿
                        </span>
                      </div>
                      <p
                        className={`text-[11px] leading-relaxed ${
                          isSelected ? 'text-[#3A2718]' : 'text-[#E8D5A8]/75'
                        }`}
                      >
                        {deal.description}
                      </p>
                      {!status.ok && (
                        <div
                          className={`mt-1.5 text-[10px] font-bold flex items-center gap-1 ${
                            isSelected ? 'text-red-700' : 'text-rose-300'
                          }`}
                        >
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {status.reason}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Selector if BM_4_STEAL */}
            {activeDeal.needsTarget && (
              <div className="bg-[#12070A]/90 border border-[#D4AF37]/35 rounded-2xl p-3.5">
                <div className="text-xs font-bold text-[#F5D76E] mb-2">
                  เลือก CEO เป้าหมายที่จะส่งนักสืบไปฉกการ์ด:
                </div>
                <div className="flex flex-wrap gap-2">
                  {aliveOpponents.map((opp) => {
                    const chosen = targetId === opp.id;
                    return (
                      <button
                        key={opp.id}
                        type="button"
                        onClick={() => setTargetId(opp.id)}
                        className={[
                          'px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-2',
                          chosen
                            ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D76E] border-[#FFF0B3] text-[#1A110B] shadow'
                            : 'bg-[#220E12] border-[#D4AF37]/30 text-[#F6EFE2] hover:border-[#D4AF37]',
                        ].join(' ')}
                      >
                        <span>{opp.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded ${
                            chosen
                              ? 'bg-black/20 text-[#1A110B]'
                              : 'bg-black/45 text-[#E8D5A8]'
                          }`}
                        >
                          {opp.handCount} ใบ
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Velvet Gold Poker Chip Tray (Exact Change Only!) */}
            <div className="bg-[#12070A]/95 border border-[#D4AF37]/50 rounded-2xl p-4 shadow-inner">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-[#F5D76E]" />
                  <span className="text-sm font-extrabold text-[#FFF0B3]">
                    วางชิปเหรียญทองให้ครบพอดี {activeDeal.cost} เหรียญ
                  </span>
                </div>
                <div>
                  {exactSubset ? (
                    <button
                      type="button"
                      onClick={handleAutoPick}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-[#D4AF37]/20 hover:bg-[#D4AF37]/35 border border-[#D4AF37]/70 text-[#FFF0B3] flex items-center gap-1.5 shadow"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-[#F5D76E]" />
                      จัดเหรียญอัตโนมัติ
                    </button>
                  ) : (
                    <span className="text-xs text-rose-300 font-bold">
                      ชิปในมือจัดให้พอดี {activeDeal.cost} ฿ ไม่ได้
                    </span>
                  )}
                </div>
              </div>

              {coinCards.length === 0 ? (
                <div className="text-center py-4 text-xs text-[#E8D5A8]/55">
                  คุณไม่มีชิปเหรียญทุนในมือเลย
                </div>
              ) : (
                <div className="flex flex-wrap gap-3 justify-center sm:justify-start py-1">
                  {coinCards.map((c) => {
                    const isPicked = selectedCoinIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCoin(c.id)}
                        className={[
                          'relative w-16 h-16 rounded-full transition-all duration-200 flex items-center justify-center select-none',
                          isPicked
                            ? '-translate-y-1.5 scale-105 ring-2 ring-[#FFF0B3] shadow-[0_10px_22px_rgba(212,175,55,0.55)]'
                            : 'opacity-85 hover:opacity-100 hover:-translate-y-0.5 shadow-lg',
                        ].join(' ')}
                        style={{
                          background:
                            'radial-gradient(circle at 35% 30%, #FFF0B3 0%, #D4AF37 52%, #8C5D0E 100%)',
                        }}
                      >
                        {/* Casino Chip Dashed Rim */}
                        <span className="absolute inset-1 rounded-full border-2 border-dashed border-[#4A2B05]/80 pointer-events-none" />
                        {/* Inner Dark Medallion */}
                        <span className="w-10 h-10 rounded-full bg-[#241207] border border-[#F5D76E] flex flex-col items-center justify-center leading-none">
                          <span className="text-[8px] font-bold text-[#D4AF37] uppercase">
                            CHIP
                          </span>
                          <span className="text-sm font-black text-[#FFF0B3]">
                            ฿{c.coinValue}
                          </span>
                        </span>
                        {isPicked && (
                          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#FFF0B3] flex items-center justify-center text-white shadow">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Live Sum Indicator */}
              <div className="mt-3 pt-3 border-t border-[#D4AF37]/25 flex items-center justify-between text-xs">
                <span className="text-[#E8D5A8]/80 font-semibold">
                  ยอดชิปที่วางในกระเป๋า:
                </span>
                <span
                  className={[
                    'font-extrabold text-sm px-3 py-0.5 rounded-lg border',
                    exactMatch
                      ? 'bg-emerald-950/90 text-emerald-300 border-emerald-400/60'
                      : selectedSum > activeDeal.cost
                        ? 'bg-red-950/90 text-red-300 border-red-400/60'
                        : 'bg-[#261108] text-[#F5D76E] border-[#D4AF37]/50',
                  ].join(' ')}
                >
                  {selectedSum} / {activeDeal.cost} ฿
                  {exactMatch
                    ? ' ✓ พอดีเป๊ะ!'
                    : selectedSum > activeDeal.cost
                      ? ' (เกิน! ไม่มีเงินทอน)'
                      : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Brass Footer CTA */}
          <div className="relative z-10 px-5 py-4 border-t border-[#D4AF37]/40 bg-[#18080B]/95 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#2A110B] hover:bg-[#3B180E] border border-[#D4AF37]/35 text-[#E8D5A8] text-sm font-bold"
            >
              ปิดกระเป๋า
            </button>
            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirm}
              className={[
                'px-5 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-2 transition-all border',
                canConfirm
                  ? 'bg-gradient-to-r from-[#D4AF37] via-[#F5D76E] to-[#D4AF37] hover:brightness-110 text-[#1A110B] border-[#FFF0B3] shadow-lg shadow-[#D4AF37]/30'
                  : 'bg-[#23100E] text-stone-500 border-stone-800 cursor-not-allowed',
              ].join(' ')}
            >
              <Sparkles className="w-4 h-4" />
              {submitting
                ? 'กำลังปิดดีล...'
                : `ปิดดีล "${activeDeal.name}" (${activeDeal.cost} ฿)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
