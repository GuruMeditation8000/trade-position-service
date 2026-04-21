import { Router } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import { trades } from "../db/schema.js";

const tradeBodySchema = z.object({
  id: z.string().min(1),
  instrument: z.string().min(1),
  direction: z.enum(["BUY", "SELL"]),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
  tradeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const tradesRouter = Router();

tradesRouter.post("/", async (req, res) => {
  const parsed = tradeBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const t = {
    ...parsed.data,
    instrument: parsed.data.instrument.toUpperCase(),
  };

  const existing = await db
    .select({ id: trades.id })
    .from(trades)
    .where(eq(trades.id, t.id))
    .limit(1);

  if (existing.length > 0) {
    res.status(409).json({ error: `Trade id ${t.id} already exists` });
    return;
  }

  await db.insert(trades).values({
    id: t.id,
    instrument: t.instrument,
    direction: t.direction,
    quantity: t.quantity,
    price: String(t.price),
    tradeDate: t.tradeDate,
  });

  res.status(201).json({
    id: t.id,
    instrument: t.instrument,
    direction: t.direction,
    quantity: t.quantity,
    price: t.price,
    tradeDate: t.tradeDate,
  });
});
