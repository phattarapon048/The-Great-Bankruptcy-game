import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Coins,
  Crown,
  Lock,
  Sparkles,
  Store,
  Wand2,
  X,
} from 'lucide-react';
import {
  BlackMarketDealType,
  Card,
  PublicPlayer,
} from '../../../../shared/types';
import { BLACK_MARKET_DEALS, getCoinValue, isCoinCard } from '../../../../shared/cards';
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

  const canUseDealNow = (dealId: BlackMarketDealType): { ok: boolean; reason?: string } => {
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-2xl max-h-[92vh] bg-[#0F1624] border border-amber-500/30 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-amber-500/10 via-slate-900 to-purple-500/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-amber-200 leading-tight">
                ตลาดมืด (Black Market)
              </h2>
              <p className="text-xs text-slate-400">
                จ่ายเหรียญให้<span className="text-amber-300 font-semibold">พอดีเป๊ะ (ไม่มีเงินทอน!)</span> • เหรียญในมือรวม {totalCoinsInHand} เหรียญ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-5">
          {/* Zone 1: Retail */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300 bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 rounded-full">
                โซนรายย่อย (≤ 5 เหรียญ)
              </span>
              <span className="text-[11px] text-slate-400">
                เปิด Action Window 5 วิ (ถูกขัดขวางได้)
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
                      'text-left p-3 rounded-2xl border transition-all',
                      isSelected
                        ? 'bg-sky-500/15 border-sky-400 ring-1 ring-sky-400/50'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-sm text-slate-100">{deal.name}</span>
                      <span
                        className={[
                          'text-xs font-extrabold px-2 py-0.5 rounded-full border shrink-0',
                          affordable
                            ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                            : 'bg-slate-800 text-slate-500 border-slate-700',
                        ].join(' ')}
                      >
                        {deal.cost} เหรียญ
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {deal.description}
                    </p>
                    {!status.ok && (
                      <div className="mt-1.5 text-[10px] text-amber-400/90 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {status.reason}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zone 2: Tycoon */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 border border-amber-400/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Crown className="w-3.5 h-3.5" />
                โซนเจ้าสัว (&gt; 5 เหรียญ)
              </span>
              <span className="text-[11px] text-amber-300/90 font-medium flex items-center gap-1">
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
                        ? 'bg-amber-500/15 border-amber-400 ring-1 ring-amber-400/50'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-sm text-amber-100 leading-tight">
                        {deal.name}
                      </span>
                      <span
                        className={[
                          'text-xs font-extrabold px-2 py-0.5 rounded-full border shrink-0',
                          affordable
                            ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                            : 'bg-slate-800 text-slate-500 border-slate-700',
                        ].join(' ')}
                      >
                        {deal.cost} ฿
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {deal.description}
                    </p>
                    {!status.ok && (
                      <div className="mt-1.5 text-[10px] text-rose-400 flex items-center gap-1">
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
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5">
              <div className="text-xs font-semibold text-slate-300 mb-2">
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
                        'px-3 py-2 rounded-xl border text-xs font-semibold transition-all flex items-center gap-2',
                        chosen
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:border-slate-500',
                      ].join(' ')}
                    >
                      <span>{opp.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/60 text-slate-400">
                        {opp.handCount} ใบ
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Exact-Change Coin Picker */}
          <div className="bg-slate-900/90 border border-amber-500/25 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold text-slate-100">
                  เลือกเหรียญให้ครบพอดี {activeDeal.cost} เหรียญ
                </span>
              </div>
              <div className="flex items-center gap-2">
                {exactSubset ? (
                  <button
                    type="button"
                    onClick={handleAutoPick}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 flex items-center gap-1"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    จัดเหรียญอัตโนมัติ
                  </button>
                ) : (
                  <span className="text-xs text-rose-400 font-medium">
                    เหรียญในมือจัดให้พอดี {activeDeal.cost} ไม่ได้
                  </span>
                )}
              </div>
            </div>

            {coinCards.length === 0 ? (
              <div className="text-center py-4 text-xs text-slate-500">
                คุณไม่มีการ์ดเหรียญทุนในมือเลย
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {coinCards.map((c) => {
                  const isPicked = selectedCoinIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCoin(c.id)}
                      className={[
                        'relative px-3.5 py-2.5 rounded-xl border font-bold text-sm transition-all flex items-center gap-2',
                        isPicked
                          ? 'bg-amber-500/25 border-amber-400 text-amber-200 ring-2 ring-amber-400/40 -translate-y-0.5'
                          : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-amber-500/40',
                      ].join(' ')}
                    >
                      <span className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 text-xs font-extrabold">
                        {c.coinValue}
                      </span>
                      <span>เหรียญ {c.coinValue}</span>
                      {isPicked && <Check className="w-3.5 h-3.5 text-amber-300" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Live Sum Indicator */}
            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">ยอดเหรียญที่เลือก:</span>
              <span
                className={[
                  'font-extrabold text-sm px-2.5 py-0.5 rounded-lg border',
                  exactMatch
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                    : selectedSum > activeDeal.cost
                      ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                      : 'bg-slate-800 text-amber-300 border-slate-700',
                ].join(' ')}
              >
                {selectedSum} / {activeDeal.cost} เหรียญ
                {exactMatch
                  ? ' ✓ พอดีเป๊ะ!'
                  : selectedSum > activeDeal.cost
                    ? ' (เกิน! ไม่มีเงินทอน)'
                    : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={handleConfirm}
            className={[
              'px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all',
              canConfirm
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed',
            ].join(' ')}
          >
            <Sparkles className="w-4 h-4" />
            {submitting ? 'กำลังดำเนินการ...' : `ยืนยันดีล "${activeDeal.name}" (${activeDeal.cost} ฿)`}
          </button>
        </div>
      </div>
    </div>
  );
};
