import { Router } from "express";
import { asc } from "drizzle-orm";
import { db } from "../db/index.js";
import { trades } from "../db/schema.js";
import {
  buildPortfolioFromTrades,
  realizedPnlFromState,
} from "../services/portfolio.js";

export const pnlRouter = Router();

pnlRouter.get("/realized", async (_req, res) => {
  const rows = await db.select().from(trades).orderBy(asc(trades.tradeDate), asc(trades.id));
  const state = buildPortfolioFromTrades(rows);
  res.json(realizedPnlFromState(state));
});
