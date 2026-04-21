# Trade position service

Small TypeScript service on Express that stores equity trades in PostgreSQL (Drizzle ORM), then derives **open positions** (quantity, average cost, mark-to-market value, unrealized P&L) and **realized P&L** from the full trade history.

Unrealized P&L uses the static prices in `src/lib/marketPrices.ts` (no live market data).

## Prerequisites

- Docker and Docker Compose
- Node.js 22+ (for local runs without rebuilding the app image)

## Quick start (Docker Compose)

From the project root:

1. **Start Postgres and the API**

   ```bash
   docker compose up --build
   ```

   The API listens on `http://localhost:3000`. On container start, migrations run automatically when `RUN_MIGRATIONS_ON_START=true` (set in `docker-compose.yml`).

2. **Load seed trades (T001–T020)**

   In another terminal:

   ```bash
   docker compose exec app node dist/db/seed.js
   ```

3. **Try the API** (see `requests.http` for copy-paste examples).

To stop:

```bash
docker compose down
```

To remove the database volume as well:

```bash
docker compose down -v
```

## Local development (Node + Docker only for Postgres)

1. **Start only the database**

   ```bash
   docker compose up db -d
   ```

2. **Configure environment**

   ```bash
   copy .env.example .env
   ```

   The default `DATABASE_URL` in `.env.example` matches the compose Postgres port on `localhost`.

3. **Install dependencies**

   ```bash
   npm install
   ```

4. **Run migrations**

   ```bash
   npm run db:migrate
   ```

5. **Seed trades**

   ```bash
   npm run db:seed
   ```

6. **Start the API**

   ```bash
   npm run dev
   ```

   Or build and run production output:

   ```bash
   npm run build
   npm start
   ```

## Schema, migrations, and seeds

| Area | Location |
|------|-----------|
| Drizzle schema | `src/db/schema.ts` |
| Generated SQL migrations | `drizzle/` |
| Generate new migration after schema edits | `npm run db:generate` |
| Apply migrations | `npm run db:migrate` |
| Seed data definition | `src/db/seedData.ts` |
| Run seed | `npm run db:seed` |

## API

### `POST /trades`

Ingest a trade (same shape as seed rows). `instrument` is normalized to uppercase. Duplicate `id` returns **409**.

Example:

```bash
curl -s -X POST http://localhost:3000/trades ^
  -H "Content-Type: application/json" ^
  -d "{\"id\":\"T021\",\"instrument\":\"AAPL\",\"direction\":\"BUY\",\"quantity\":10,\"price\":180,\"tradeDate\":\"2024-03-25\"}"
```

On Unix shells, use single quotes around the JSON or escape quotes as needed.

### `GET /positions`

All open positions with quantity greater than zero, sorted by instrument.

```bash
curl -s http://localhost:3000/positions
```

### `GET /positions/:instrument`

Single open position (case-insensitive ticker), or **404** if flat.

```bash
curl -s http://localhost:3000/positions/AAPL
```

### `GET /pnl/realized`

Per-instrument realized P&L (non-zero only), sorted by instrument.

```bash
curl -s http://localhost:3000/pnl/realized
```

### `GET /health`

Liveness probe.

```bash
curl -s http://localhost:3000/health
```

## Position and P&L logic

- Trades are replayed in chronological order (`trade_date`, then `id`).
- **Average cost** is a running weighted average on buys; full closes reset the basis on the next buy.
- **Realized P&L** on sells uses the average cost immediately before the sale: \((\text{sell price} - \text{average cost}) \times \text{quantity sold}\).
- Sells never increase short exposure; volume sold is capped at the current long position.

## Drizzle Studio (optional)

With `DATABASE_URL` set:

```bash
npm run db:studio
```
