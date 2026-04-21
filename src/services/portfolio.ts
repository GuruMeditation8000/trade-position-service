import type { TradeRow } from "../db/schema.js";
import { marketPrice } from "../lib/marketPrices.js";

export type TradeInput = {
  id: string;
  instrument: string;
  direction: "BUY" | "SELL";
  quantity: number;
  price: number;
  tradeDate: string;
};

type InstrumentState = {
  quantity: number;
  averageCost: number;
  realizedPnl: number;
};

function toNumber(value: string | number): number {
  return typeof value === "number" ? value : Number(value);
}

/**
 * Weighted average cost for open lots; on full close, next BUY resets basis.
 * Realized P&L on SELL uses average cost at time of sale.
 */
export function buildPortfolioFromTrades(
  trades: Pick<
    TradeRow,
    "id" | "instrument" | "direction" | "quantity" | "price" | "tradeDate"
  >[]
): Map<string, InstrumentState> {
  const sorted = [...trades].sort((a, b) => {
    const da = String(a.tradeDate);
    const db = String(b.tradeDate);
    if (da !== db) return da.localeCompare(db);
    return a.id.localeCompare(b.id);
  });

  const byInstrument = new Map<string, InstrumentState>();

  for (const t of sorted) {
    const inst = t.instrument;
    let state = byInstrument.get(inst);
    if (!state) {
      state = { quantity: 0, averageCost: 0, realizedPnl: 0 };
      byInstrument.set(inst, state);
    }

    const qty = t.quantity;
    const price = toNumber(t.price as unknown as string);

    if (t.direction === "BUY") {
      if (state.quantity <= 0) {
        state.quantity = qty;
        state.averageCost = price;
      } else {
        const totalCost = state.quantity * state.averageCost + qty * price;
        state.quantity += qty;
        state.averageCost = state.quantity > 0 ? totalCost / state.quantity : 0;
      }
    } else {
      const sellQty = Math.min(qty, state.quantity);
      if (sellQty > 0) {
        state.realizedPnl += (price - state.averageCost) * sellQty;
        state.quantity -= sellQty;
      }
      if (state.quantity <= 0) {
        state.quantity = 0;
        state.averageCost = 0;
      }
    }
  }

  return byInstrument;
}

export type PositionView = {
  instrument: string;
  quantity: number;
  averageCost: number;
  marketValue: number;
  unrealizedPnl: number;
};

export function positionsFromState(
  state: Map<string, InstrumentState>
): PositionView[] {
  const out: PositionView[] = [];
  for (const [instrument, s] of state) {
    if (s.quantity <= 0) continue;
    const px = marketPrice(instrument) ?? s.averageCost;
    const marketValue = round2(s.quantity * px);
    const costBasis = round2(s.quantity * s.averageCost);
    const unrealizedPnl = round2(marketValue - costBasis);
    out.push({
      instrument,
      quantity: s.quantity,
      averageCost: round4(s.averageCost),
      marketValue,
      unrealizedPnl,
    });
  }
  out.sort((a, b) => a.instrument.localeCompare(b.instrument));
  return out;
}

export type RealizedPnlRow = { instrument: string; realizedPnl: number };

export function realizedPnlFromState(
  state: Map<string, InstrumentState>
): RealizedPnlRow[] {
  const out: RealizedPnlRow[] = [];
  for (const [instrument, s] of state) {
    if (s.realizedPnl === 0) continue;
    out.push({ instrument, realizedPnl: round2(s.realizedPnl) });
  }
  out.sort((a, b) => a.instrument.localeCompare(b.instrument));
  return out;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}
