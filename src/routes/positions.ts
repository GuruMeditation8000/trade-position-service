import { Router } from "express";
import { asc } from "drizzle-orm";
import { db } from "../db/index.js";
import { trades } from "../db/schema.js";
import {
  buildPortfolioFromTrades,
  positionsFromState,
} from "../services/portfolio.js";

export const positionsRouter = Router();

positionsRouter.get("/", async (_req, res) => {
  const rows = await db.select().from(trades).orderBy(asc(trades.tradeDate), asc(trades.id));
  const state = buildPortfolioFromTrades(rows);
  res.json(positionsFromState(state));
});

positionsRouter.get("/:instrument", async (req, res) => {
  const instrument = req.params.instrument?.toUpperCase();
  if (!instrument) {
    res.status(400).json({ error: "Missing instrument" });
    return;
  }

  const rows = await db.select().from(trades).orderBy(asc(trades.tradeDate), asc(trades.id));
  const state = buildPortfolioFromTrades(rows);
  const all = positionsFromState(state);
  const pos = all.find((p) => p.instrument === instrument);

  if (!pos) {
    res.status(404).json({ error: "No open position for instrument" });
    return;
  }

  res.json(pos);
});
