import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  bigint,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name'),
  status: text('status').notNull().default('active'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
});

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (t) => [index('sessions_user_id_idx').on(t.userId)]
);

export const bankAccounts = pgTable(
  'bank_accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    bankCode: text('bank_code').notNull(),
    bankName: text('bank_name').notNull(),
    accountName: text('account_name').notNull(),
    accountNumber: text('account_number').notNull(),
    accountType: text('account_type').notNull().default('savings'),
    currency: text('currency').notNull().default('THB'),
    openingBalanceMinor: bigint('opening_balance_minor', { mode: 'bigint' }).notNull().default(0n),
    currentBalanceMinor: bigint('current_balance_minor', { mode: 'bigint' }).notNull().default(0n),
    availableBalanceMinor: bigint('available_balance_minor', { mode: 'bigint' }).notNull().default(0n),
    pendingBalanceMinor: bigint('pending_balance_minor', { mode: 'bigint' }).notNull().default(0n),
    frozenBalanceMinor: bigint('frozen_balance_minor', { mode: 'bigint' }).notNull().default(0n),
    isFavorite: boolean('is_favorite').notNull().default(false),
    colorTag: text('color_tag').notNull().default('#00D4FF'),
    notes: text('notes').notNull().default(''),
    lastSyncAt: timestamp('last_sync_at', { withTimezone: true, mode: 'string' }),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (t) => [index('bank_accounts_user_id_idx').on(t.userId)]
);

export const transactions = pgTable(
  'transactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    bankAccountId: uuid('bank_account_id')
      .notNull()
      .references(() => bankAccounts.id),
    toBankAccountId: uuid('to_bank_account_id').references(() => bankAccounts.id),
    type: text('type').notNull(),
    category: text('category').notNull().default(''),
    description: text('description').notNull(),
    amountMinor: bigint('amount_minor', { mode: 'bigint' }).notNull(),
    currency: text('currency').notNull().default('THB'),
    exchangeRateMinor: bigint('exchange_rate_minor', { mode: 'bigint' }),
    date: timestamp('date', { withTimezone: true, mode: 'string' }).notNull(),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    reference: text('reference'),
    attachmentUrl: text('attachment_url'),
    paymentMethod: text('payment_method').notNull().default('transfer'),
    notes: text('notes'),
    transactionStatus: text('transaction_status').notNull().default('completed'),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (t) => [
    index('transactions_user_id_idx').on(t.userId),
    index('transactions_bank_account_id_idx').on(t.bankAccountId),
  ]
);

export const deadMoney = pgTable(
  'dead_money',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    platform: text('platform').notNull(),
    email: text('email').notNull().default(''),
    passwordEnc: text('password_enc').notNull().default(''),
    phone: text('phone').notNull().default(''),
    owner: text('owner').notNull(),
    expectedAmountMinor: bigint('expected_amount_minor', { mode: 'bigint' }).notNull().default(0n),
    currency: text('currency').notNull().default('THB'),
    expectedRelease: timestamp('expected_release', { withTimezone: true, mode: 'string' }),
    deadMoneyStatus: text('dead_money_status').notNull().default('waiting_verification'),
    notes: text('notes').notNull().default(''),
    isArchived: boolean('is_archived').notNull().default(false),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (t) => [index('dead_money_user_id_idx').on(t.userId)]
);

export const tasks = pgTable(
  'tasks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    priority: text('priority').notNull().default('medium'),
    taskStatus: text('task_status').notNull().default('todo'),
    dueDate: timestamp('due_date', { withTimezone: true, mode: 'string' }),
    assignee: text('assignee'),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (t) => [index('tasks_user_id_idx').on(t.userId)]
);

export const balanceHistory = pgTable(
  'balance_history',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    bankAccountId: uuid('bank_account_id')
      .notNull()
      .references(() => bankAccounts.id, { onDelete: 'cascade' }),
    balanceMinor: bigint('balance_minor', { mode: 'bigint' }).notNull(),
    source: text('source').notNull().default('manual'),
    recordedAt: timestamp('recorded_at', { withTimezone: true, mode: 'string' }).notNull().defaultNow(),
  },
  (t) => [index('balance_history_bank_account_id_idx').on(t.bankAccountId)]
);
