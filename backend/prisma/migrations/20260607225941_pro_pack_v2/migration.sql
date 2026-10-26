-- AlterTable: Order recebe atribuição UTM (snapshot do canal de aquisição).
ALTER TABLE "orders"
  ADD COLUMN "utm_source"   TEXT,
  ADD COLUMN "utm_medium"   TEXT,
  ADD COLUMN "utm_campaign" TEXT,
  ADD COLUMN "utm_content"  TEXT,
  ADD COLUMN "utm_term"     TEXT;

-- CreateEnum: eventos de webhook de saída.
CREATE TYPE "OutboundWebhookEvent" AS ENUM (
  'order_created',
  'order_confirmed',
  'order_cancelled',
  'order_status_changed',
  'review_pending',
  'stock_low'
);

-- CreateTable: Newsletter
CREATE TABLE "newsletter_subscribers" (
    "id"              UUID NOT NULL,
    "email"           TEXT NOT NULL,
    "name"            TEXT,
    "source"          TEXT,
    "is_active"       BOOLEAN NOT NULL DEFAULT true,
    "subscribed_at"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unsubscribed_at" TIMESTAMP(3),

    CONSTRAINT "newsletter_subscribers_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "newsletter_subscribers_email_key" ON "newsletter_subscribers"("email");
CREATE INDEX "newsletter_subscribers_is_active_idx" ON "newsletter_subscribers"("is_active");

-- CreateTable: Outbound webhooks
CREATE TABLE "outbound_webhooks" (
    "id"         UUID NOT NULL,
    "label"      TEXT NOT NULL,
    "url"        TEXT NOT NULL,
    "event"      "OutboundWebhookEvent" NOT NULL,
    "secret"     TEXT NOT NULL,
    "is_active"  BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "outbound_webhooks_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "outbound_webhooks_event_is_active_idx" ON "outbound_webhooks"("event", "is_active");

-- CreateTable: Search queries (analytics)
CREATE TABLE "search_queries" (
    "id"           UUID NOT NULL,
    "term"         TEXT NOT NULL,
    "result_count" INTEGER NOT NULL,
    "created_at"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "search_queries_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "search_queries_created_at_idx" ON "search_queries"("created_at");
CREATE INDEX "search_queries_result_count_idx" ON "search_queries"("result_count");
