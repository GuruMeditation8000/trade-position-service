import {
  date,
  numeric,
  pgEnum,
  pgTable,
  text,
  integer,
} from "drizzle-orm/pg-core";

export const directionEnum = pgEnum("direction", ["BUY", "SELL"]);

export const trades = pgTable("trades", {
  id: text("id").primaryKey(),
  instrument: text("instrument").notNull(),
  direction: directionEnum("direction").notNull(),
  quantity: integer("quantity").notNull(),
  price: numeric("price", { precision: 18, scale: 6 }).notNull(),
  tradeDate: date("trade_date", { mode: "string" }).notNull(),
});

export type TradeRow = typeof trades.$inferSelect;
export type NewTradeRow = typeof trades.$inferInsert;
