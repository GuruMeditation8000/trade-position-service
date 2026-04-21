/** Static mark-to-market prices for unrealized P&L. */
export const MARKET_PRICES: Record<string, number> = {
  AAPL: 196.5,
  MSFT: 425.0,
  NOVO: 110.0,
  SAND: 26.0,
  INVE: 235.0,
};

export function marketPrice(instrument: string): number | undefined {
  return MARKET_PRICES[instrument];
}
