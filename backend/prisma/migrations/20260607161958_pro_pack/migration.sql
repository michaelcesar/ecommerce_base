-- AlterTable: User ganha verificação de e-mail e 2FA.
ALTER TABLE "users"
  ADD COLUMN "email_verified_at"    TIMESTAMP(3),
  ADD COLUMN "two_factor_secret"    TEXT,
  ADD COLUMN "two_factor_enabled"   BOOLEAN NOT NULL DEFAULT false;

-- CreateTable: linha do tempo de rastreio.
CREATE TABLE "order_tracking_events" (
    "id"          UUID NOT NULL,
    "order_id"    UUID NOT NULL,
    "status"      TEXT NOT NULL,
    "description" TEXT,
    "location"    TEXT,
    "is_primary"  BOOLEAN NOT NULL DEFAULT false,
    "author_id"   UUID,
    "occurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_tracking_events_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "order_tracking_events_order_id_idx"    ON "order_tracking_events"("order_id");
CREATE INDEX "order_tracking_events_occurred_at_idx" ON "order_tracking_events"("occurred_at");

ALTER TABLE "order_tracking_events" ADD CONSTRAINT "ote_order_fkey"
  FOREIGN KEY ("order_id")  REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "order_tracking_events" ADD CONSTRAINT "ote_author_fkey"
  FOREIGN KEY ("author_id") REFERENCES "users"("id")  ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: endereços do cliente.
CREATE TABLE "addresses" (
    "id"           UUID NOT NULL,
    "customer_id"  UUID NOT NULL,
    "label"        TEXT,
    "recipient"    TEXT NOT NULL,
    "zip"          TEXT NOT NULL,
    "street"       TEXT NOT NULL,
    "number"       TEXT NOT NULL,
    "complement"   TEXT,
    "neighborhood" TEXT NOT NULL,
    "city"         TEXT NOT NULL,
    "state"        TEXT NOT NULL,
    "is_default"   BOOLEAN NOT NULL DEFAULT false,
    "created_at"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"   TIMESTAMP(3) NOT NULL,

    CONSTRAINT "addresses_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "addresses_customer_id_idx" ON "addresses"("customer_id");
ALTER TABLE "addresses" ADD CONSTRAINT "addresses_customer_id_fkey"
  FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: recuperação de senha por e-mail.
CREATE TABLE "password_reset_tokens" (
    "id"          UUID NOT NULL,
    "user_id"     UUID NOT NULL,
    "token_hash"  TEXT NOT NULL,
    "expires_at"  TIMESTAMP(3) NOT NULL,
    "consumed_at" TIMESTAMP(3),
    "created_at"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "password_reset_tokens_user_id_idx" ON "password_reset_tokens"("user_id");
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "prt_user_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: páginas institucionais.
CREATE TABLE "pages" (
    "id"           UUID NOT NULL,
    "slug"         TEXT NOT NULL,
    "title"        TEXT NOT NULL,
    "content"      TEXT NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "position"     INTEGER NOT NULL DEFAULT 0,
    "created_at"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"   TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pages_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "pages_slug_key" ON "pages"("slug");

-- CreateTable: FAQ.
CREATE TABLE "faq_items" (
    "id"         UUID NOT NULL,
    "question"   TEXT NOT NULL,
    "answer"     TEXT NOT NULL,
    "category"   TEXT,
    "position"   INTEGER NOT NULL DEFAULT 0,
    "is_active"  BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faq_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable: audit log.
CREATE TABLE "audit_logs" (
    "id"         UUID NOT NULL,
    "author_id"  UUID,
    "action"     TEXT NOT NULL,
    "entity"     TEXT,
    "entity_id"  TEXT,
    "data"       JSONB,
    "ip"         TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "audit_logs_author_id_idx"   ON "audit_logs"("author_id");
CREATE INDEX "audit_logs_entity_entity_id_idx" ON "audit_logs"("entity", "entity_id");
CREATE INDEX "audit_logs_created_at_idx"  ON "audit_logs"("created_at");

ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_author_id_fkey"
  FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
