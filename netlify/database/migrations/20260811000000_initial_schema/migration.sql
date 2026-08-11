CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "username" text NOT NULL UNIQUE,
  "password_hash" text NOT NULL,
  "display_name" text,
  "status" text DEFAULT 'active' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "token_hash" text NOT NULL UNIQUE,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "sessions_user_id_idx" ON "sessions" ("user_id");

CREATE TABLE IF NOT EXISTS "bank_accounts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "bank_code" text NOT NULL,
  "bank_name" text NOT NULL,
  "account_name" text NOT NULL,
  "account_number" text NOT NULL,
  "account_type" text DEFAULT 'savings' NOT NULL,
  "currency" text DEFAULT 'THB' NOT NULL,
  "opening_balance_minor" bigint DEFAULT 0 NOT NULL,
  "current_balance_minor" bigint DEFAULT 0 NOT NULL,
  "available_balance_minor" bigint DEFAULT 0 NOT NULL,
  "pending_balance_minor" bigint DEFAULT 0 NOT NULL,
  "frozen_balance_minor" bigint DEFAULT 0 NOT NULL,
  "is_favorite" boolean DEFAULT false NOT NULL,
  "color_tag" text DEFAULT '#00D4FF' NOT NULL,
  "notes" text DEFAULT '' NOT NULL,
  "last_sync_at" timestamptz,
  "status" text DEFAULT 'active' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "bank_accounts_user_id_idx" ON "bank_accounts" ("user_id");

CREATE TABLE IF NOT EXISTS "transactions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "bank_account_id" uuid NOT NULL REFERENCES "bank_accounts"("id"),
  "to_bank_account_id" uuid REFERENCES "bank_accounts"("id"),
  "type" text NOT NULL,
  "category" text DEFAULT '' NOT NULL,
  "description" text NOT NULL,
  "amount_minor" bigint NOT NULL,
  "currency" text DEFAULT 'THB' NOT NULL,
  "exchange_rate_minor" bigint,
  "date" timestamptz NOT NULL,
  "tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "reference" text,
  "attachment_url" text,
  "payment_method" text DEFAULT 'transfer' NOT NULL,
  "notes" text,
  "transaction_status" text DEFAULT 'completed' NOT NULL,
  "status" text DEFAULT 'active' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "transactions_user_id_idx" ON "transactions" ("user_id");
CREATE INDEX IF NOT EXISTS "transactions_bank_account_id_idx" ON "transactions" ("bank_account_id");

CREATE TABLE IF NOT EXISTS "dead_money" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "platform" text NOT NULL,
  "email" text DEFAULT '' NOT NULL,
  "password_enc" text DEFAULT '' NOT NULL,
  "phone" text DEFAULT '' NOT NULL,
  "owner" text NOT NULL,
  "expected_amount_minor" bigint DEFAULT 0 NOT NULL,
  "currency" text DEFAULT 'THB' NOT NULL,
  "expected_release" timestamptz,
  "dead_money_status" text DEFAULT 'waiting_verification' NOT NULL,
  "notes" text DEFAULT '' NOT NULL,
  "is_archived" boolean DEFAULT false NOT NULL,
  "status" text DEFAULT 'active' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "dead_money_user_id_idx" ON "dead_money" ("user_id");

CREATE TABLE IF NOT EXISTS "tasks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "title" text NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "priority" text DEFAULT 'medium' NOT NULL,
  "task_status" text DEFAULT 'todo' NOT NULL,
  "due_date" timestamptz,
  "assignee" text,
  "status" text DEFAULT 'active' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "tasks_user_id_idx" ON "tasks" ("user_id");

CREATE TABLE IF NOT EXISTS "balance_history" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "bank_account_id" uuid NOT NULL REFERENCES "bank_accounts"("id") ON DELETE CASCADE,
  "balance_minor" bigint NOT NULL,
  "source" text DEFAULT 'manual' NOT NULL,
  "recorded_at" timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "balance_history_bank_account_id_idx" ON "balance_history" ("bank_account_id");
