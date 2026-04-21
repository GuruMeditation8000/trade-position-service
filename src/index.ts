import "dotenv/config";
import express from "express";
import { tradesRouter } from "./routes/trades.js";
import { positionsRouter } from "./routes/positions.js";
import { pnlRouter } from "./routes/pnl.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/trades", tradesRouter);
app.use("/positions", positionsRouter);
app.use("/pnl", pnlRouter);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`Listening on http://0.0.0.0:${port}`);
});
