import { Card } from './types';
import { getCoinValue, isCoinCard } from './cards';

/**
 * Finds an exact-change subset of coin cards summing to `targetAmount`.
 * Prefers using larger denomination coins first (fewest cards).
 * Returns the array of selected coin card IDs, or null if exact change is impossible.
 */
export function findExactCoinSubset(hand: Card[], targetAmount: number): string[] | null {
  if (targetAmount <= 0) return [];
  const coins = hand
    .filter((c) => isCoinCard(c.type) && getCoinValue(c) > 0)
    .sort((a, b) => getCoinValue(b) - getCoinValue(a));

  const n = coins.length;
  // Backtracking with memoization over (index, remaining) -> best subset or null
  const memo = new Map<string, string[] | null>();

  function dfs(idx: number, remaining: number): string[] | null {
    if (remaining === 0) return [];
    if (remaining < 0 || idx >= n) return null;

    const key = `${idx}:${remaining}`;
    if (memo.has(key)) return memo.get(key)!;

    const val = getCoinValue(coins[idx]);
    // Try taking current coin first (since sorted descending, finds fewer-card solution first)
    let best: string[] | null = null;
    if (val <= remaining) {
      const take = dfs(idx + 1, remaining - val);
      if (take !== null) {
        best = [coins[idx].id, ...take];
      }
    }
    const skip = dfs(idx + 1, remaining);
    if (skip !== null) {
      if (best === null || skip.length < best.length) {
        best = skip;
      }
    }

    memo.set(key, best);
    return best;
  }

  return dfs(0, targetAmount);
}

export function canPayExactCoins(hand: Card[], targetAmount: number): boolean {
  return findExactCoinSubset(hand, targetAmount) !== null;
}

export function sumCoinCards(cards: Card[]): number {
  return cards.reduce((acc, card) => acc + getCoinValue(card), 0);
}

export function formatCoinSelectionSummary(hand: Card[], coinIds: string[]): string {
  const map = new Map(hand.map((c) => [c.id, c]));
  const values = coinIds
    .map((id) => map.get(id)?.coinValue ?? 0)
    .filter((v) => v > 0)
    .sort((a, b) => b - a);
  return values.join('+');
}
