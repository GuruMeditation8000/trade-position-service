CREATE TYPE "public"."direction" AS ENUM('BUY', 'SELL');--> statement-breakpoint
CREATE TABLE "trades" (
	"id" text PRIMARY KEY NOT NULL,
	"instrument" text NOT NULL,
	"direction" "direction" NOT NULL,
	"quantity" integer NOT NULL,
	"price" numeric(18, 6) NOT NULL,
	"trade_date" date NOT NULL
);
