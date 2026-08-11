import type { Config } from '@netlify/functions';
import { eq, and, ne } from 'drizzle-orm';
import * as schema from '../../db/schema.ts';
import {
  applyBalanceChange,
  db,
  getBankAccountForUser,
  recordBalanceHistory,
  requireSession,
} from './_shared/db.ts';
import {
  ALLOWED_COLLECTIONS,
  ApiError,
  balanceDelta,
  errorResponse,
  fromMinor,
  jsonResponse,
  toMinor,
} from './_shared/utils.ts';

type Action = 'list' | 'get' | 'create' | 'update' | 'soft_delete';

function parseAction(request: Request, body: Record<string, unknown>): Action {
  const url = new URL(request.url);
  const fromQuery = url.searchParams.get('action');
  const fromBody = body.action;
  const action = String(fromBody ?? fromQuery ?? 'list') as Action;
  if (!['list', 'get', 'create', 'update', 'soft_delete'].includes(action)) {
    throw new ApiError(400, 'Invalid action', 'VALIDATION_ERROR');
  }
  return action;
}

function parseCollection(request: Request, body: Record<string, unknown>): string {
  const url = new URL(request.url);
  const collection = String(body.collection ?? url.searchParams.get('collection') ?? '').trim();
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    throw new ApiError(400, 'Collection not allowed', 'VALIDATION_ERROR');
  }
  return collection;
}

function mapBankAccount(row: typeof schema.bankAccounts.$inferSelect) {
  return {
    id: row.id,
    bankCode: row.bankCode,
    bankName: row.bankName,
    accountName: row.accountName,
    accountNumber: row.accountNumber,
    accountType: row.accountType,
    currency: row.currency,
    openingBalance: fromMinor(row.openingBalanceMinor),
    currentBalance: fromMinor(row.currentBalanceMinor),
    availableBalance: fromMinor(row.availableBalanceMinor),
    pendingBalance: fromMinor(row.pendingBalanceMinor),
    frozenBalance: fromMinor(row.frozenBalanceMinor),
    isFavorite: row.isFavorite,
    colorTag: row.colorTag,
    notes: row.notes,
    lastSyncAt: row.lastSyncAt ?? undefined,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapTransaction(row: typeof schema.transactions.$inferSelect) {
  return {
    id: row.id,
    type: row.type,
    category: row.category,
    description: row.description,
    amount: fromMinor(row.amountMinor),
    currency: row.currency,
    exchangeRate: row.exchangeRateMinor != null ? fromMinor(row.exchangeRateMinor) : undefined,
    bankAccountId: row.bankAccountId,
    toBankAccountId: row.toBankAccountId ?? undefined,
    date: row.date,
    tags: row.tags ?? [],
    reference: row.reference ?? undefined,
    attachmentUrl: row.attachmentUrl ?? undefined,
    paymentMethod: row.paymentMethod,
    notes: row.notes ?? undefined,
    transactionStatus: row.transactionStatus,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapDeadMoney(row: typeof schema.deadMoney.$inferSelect) {
  return {
    id: row.id,
    platform: row.platform,
    email: row.email,
    password: row.passwordEnc,
    phone: row.phone,
    owner: row.owner,
    expectedAmount: fromMinor(row.expectedAmountMinor),
    currency: row.currency,
    expectedRelease: row.expectedRelease ?? '',
    deadMoneyStatus: row.deadMoneyStatus,
    notes: row.notes,
    isArchived: row.isArchived,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapTask(row: typeof schema.tasks.$inferSelect) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    taskStatus: row.taskStatus,
    dueDate: row.dueDate ?? undefined,
    assignee: row.assignee ?? undefined,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function handleBankAccounts(userId: string, action: Action, body: Record<string, unknown>) {
  const now = new Date().toISOString();

  if (action === 'list') {
    const rows = await db
      .select()
      .from(schema.bankAccounts)
      .where(and(eq(schema.bankAccounts.userId, userId), ne(schema.bankAccounts.status, 'deleted')));
    return { items: rows.map(mapBankAccount) };
  }

  if (action === 'get') {
    const id = String(body.id ?? '');
    const account = await getBankAccountForUser(userId, id);
    return { item: mapBankAccount(account) };
  }

  if (action === 'create') {
    const data = body.data as Record<string, unknown>;
    if (!data?.bankCode || !data?.accountName || !data?.accountNumber) {
      throw new ApiError(400, 'Missing required bank account fields', 'VALIDATION_ERROR');
    }
    const balanceMinor = toMinor(String(data.currentBalance ?? data.balance ?? '0'));
    const frozen = data.status === 'frozen';
    const [row] = await db
      .insert(schema.bankAccounts)
      .values({
        userId,
        bankCode: String(data.bankCode),
        bankName: String(data.bankName ?? data.bankCode),
        accountName: String(data.accountName ?? data.accountHolder ?? ''),
        accountNumber: String(data.accountNumber),
        accountType: String(data.accountType ?? 'savings'),
        currency: String(data.currency ?? 'THB'),
        openingBalanceMinor: balanceMinor,
        currentBalanceMinor: balanceMinor,
        availableBalanceMinor: frozen ? 0n : balanceMinor,
        pendingBalanceMinor: 0n,
        frozenBalanceMinor: frozen ? balanceMinor : 0n,
        isFavorite: Boolean(data.isFavorite),
        colorTag: String(data.colorTag ?? '#00D4FF'),
        notes: String(data.notes ?? ''),
        status: String(data.status ?? 'active'),
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    await recordBalanceHistory(userId, row.id, balanceMinor, 'manual');
    return { item: mapBankAccount(row) };
  }

  if (action === 'update') {
    const id = String(body.id ?? '');
    const account = await getBankAccountForUser(userId, id);
    const data = body.data as Record<string, unknown>;
    const patch: Partial<typeof schema.bankAccounts.$inferInsert> = { updatedAt: now };

    if (data.bankCode != null) patch.bankCode = String(data.bankCode);
    if (data.bankName != null) patch.bankName = String(data.bankName);
    if (data.accountName != null || data.accountHolder != null) {
      patch.accountName = String(data.accountName ?? data.accountHolder);
    }
    if (data.accountNumber != null) patch.accountNumber = String(data.accountNumber);
    if (data.accountType != null) patch.accountType = String(data.accountType);
    if (data.currency != null) patch.currency = String(data.currency);
    if (data.isFavorite != null) patch.isFavorite = Boolean(data.isFavorite);
    if (data.colorTag != null) patch.colorTag = String(data.colorTag);
    if (data.notes != null) patch.notes = String(data.notes);
    if (data.status != null) patch.status = String(data.status);

    if (data.currentBalance != null || data.balance != null) {
      const balanceMinor = toMinor(String(data.currentBalance ?? data.balance));
      patch.currentBalanceMinor = balanceMinor;
      patch.availableBalanceMinor = data.status === 'frozen' ? 0n : balanceMinor;
      patch.frozenBalanceMinor = data.status === 'frozen' ? balanceMinor : 0n;
    }

    const [row] = await db.update(schema.bankAccounts).set(patch).where(eq(schema.bankAccounts.id, id)).returning();
    if (patch.currentBalanceMinor != null) {
      await recordBalanceHistory(userId, id, row.currentBalanceMinor, 'manual');
    }
    return { item: mapBankAccount(row) };
  }

  if (action === 'soft_delete') {
    const id = String(body.id ?? '');
    await getBankAccountForUser(userId, id);
    const [row] = await db
      .update(schema.bankAccounts)
      .set({ status: 'deleted', updatedAt: now })
      .where(eq(schema.bankAccounts.id, id))
      .returning();
    return { item: mapBankAccount(row) };
  }

  throw new ApiError(400, 'Unsupported action', 'VALIDATION_ERROR');
}

async function applyTransactionEffect(
  userId: string,
  txn: typeof schema.transactions.$inferSelect,
  mode: 'apply' | 'revert'
) {
  if (txn.transactionStatus !== 'completed' || txn.status === 'deleted') return;
  const delta = balanceDelta(txn.type, txn.amountMinor, mode);
  if (delta === 0n) return;
  await applyBalanceChange(userId, txn.bankAccountId, delta, 'transaction');
  if (txn.type === 'transfer' && txn.toBankAccountId) {
    await getBankAccountForUser(userId, txn.toBankAccountId);
    await applyBalanceChange(userId, txn.toBankAccountId, -delta, 'transaction');
  }
}

async function handleTransactions(userId: string, action: Action, body: Record<string, unknown>) {
  const now = new Date().toISOString();

  if (action === 'list') {
    const rows = await db
      .select()
      .from(schema.transactions)
      .where(and(eq(schema.transactions.userId, userId), ne(schema.transactions.status, 'deleted')));
    return { items: rows.map(mapTransaction) };
  }

  if (action === 'get') {
    const id = String(body.id ?? '');
    const rows = await db
      .select()
      .from(schema.transactions)
      .where(and(eq(schema.transactions.id, id), eq(schema.transactions.userId, userId)))
      .limit(1);
    if (!rows[0] || rows[0].status === 'deleted') throw new ApiError(404, 'Transaction not found', 'NOT_FOUND');
    return { item: mapTransaction(rows[0]) };
  }

  if (action === 'create') {
    const data = body.data as Record<string, unknown>;
    const bankAccountId = String(data.bankAccountId ?? data.bankId ?? '');
    await getBankAccountForUser(userId, bankAccountId);
    const amountMinor = toMinor(String(data.amount ?? '0'));
    if (amountMinor <= 0n) throw new ApiError(400, 'Amount must be positive', 'VALIDATION_ERROR');

    const [row] = await db
      .insert(schema.transactions)
      .values({
        userId,
        bankAccountId,
        toBankAccountId: data.toBankAccountId ? String(data.toBankAccountId) : null,
        type: String(data.type ?? 'expense'),
        category: String(data.category ?? ''),
        description: String(data.description ?? ''),
        amountMinor,
        currency: String(data.currency ?? 'THB'),
        date: String(data.date ?? now),
        tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
        reference: data.reference ? String(data.reference) : null,
        attachmentUrl: data.attachmentUrl ? String(data.attachmentUrl) : null,
        paymentMethod: String(data.paymentMethod ?? 'transfer'),
        notes: data.notes ? String(data.notes) : null,
        transactionStatus: String(data.transactionStatus ?? 'completed'),
        status: 'active',
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await applyTransactionEffect(userId, row, 'apply');
    return { item: mapTransaction(row) };
  }

  if (action === 'update') {
    const id = String(body.id ?? '');
    const existingRows = await db
      .select()
      .from(schema.transactions)
      .where(and(eq(schema.transactions.id, id), eq(schema.transactions.userId, userId)))
      .limit(1);
    const existing = existingRows[0];
    if (!existing || existing.status === 'deleted') throw new ApiError(404, 'Transaction not found', 'NOT_FOUND');

    await applyTransactionEffect(userId, existing, 'revert');

    const data = body.data as Record<string, unknown>;
    const patch: Partial<typeof schema.transactions.$inferInsert> = { updatedAt: now };
    if (data.type != null) patch.type = String(data.type);
    if (data.category != null) patch.category = String(data.category);
    if (data.description != null) patch.description = String(data.description);
    if (data.amount != null) patch.amountMinor = toMinor(String(data.amount));
    if (data.bankAccountId != null || data.bankId != null) {
      const bankId = String(data.bankAccountId ?? data.bankId);
      await getBankAccountForUser(userId, bankId);
      patch.bankAccountId = bankId;
    }
    if (data.date != null) patch.date = String(data.date);
    if (data.transactionStatus != null) patch.transactionStatus = String(data.transactionStatus);
    if (data.notes != null) patch.notes = String(data.notes);

    const [row] = await db.update(schema.transactions).set(patch).where(eq(schema.transactions.id, id)).returning();
    await applyTransactionEffect(userId, row, 'apply');
    return { item: mapTransaction(row) };
  }

  if (action === 'soft_delete') {
    const id = String(body.id ?? '');
    const existingRows = await db
      .select()
      .from(schema.transactions)
      .where(and(eq(schema.transactions.id, id), eq(schema.transactions.userId, userId)))
      .limit(1);
    const existing = existingRows[0];
    if (!existing || existing.status === 'deleted') throw new ApiError(404, 'Transaction not found', 'NOT_FOUND');

    await applyTransactionEffect(userId, existing, 'revert');
    const [row] = await db
      .update(schema.transactions)
      .set({ status: 'deleted', transactionStatus: 'cancelled', updatedAt: now })
      .where(eq(schema.transactions.id, id))
      .returning();
    return { item: mapTransaction(row) };
  }

  throw new ApiError(400, 'Unsupported action', 'VALIDATION_ERROR');
}

async function handleDeadMoney(userId: string, action: Action, body: Record<string, unknown>) {
  const now = new Date().toISOString();

  if (action === 'list') {
    const rows = await db
      .select()
      .from(schema.deadMoney)
      .where(and(eq(schema.deadMoney.userId, userId), ne(schema.deadMoney.status, 'deleted')));
    return { items: rows.map(mapDeadMoney) };
  }

  if (action === 'get') {
    const id = String(body.id ?? '');
    const rows = await db
      .select()
      .from(schema.deadMoney)
      .where(and(eq(schema.deadMoney.id, id), eq(schema.deadMoney.userId, userId)))
      .limit(1);
    if (!rows[0] || rows[0].status === 'deleted') throw new ApiError(404, 'Dead money not found', 'NOT_FOUND');
    return { item: mapDeadMoney(rows[0]) };
  }

  if (action === 'create') {
    const data = body.data as Record<string, unknown>;
    if (!data?.platform || !data?.owner) {
      throw new ApiError(400, 'Missing required dead money fields', 'VALIDATION_ERROR');
    }
    const [row] = await db
      .insert(schema.deadMoney)
      .values({
        userId,
        platform: String(data.platform),
        email: String(data.email ?? ''),
        passwordEnc: String(data.password ?? ''),
        phone: String(data.phone ?? ''),
        owner: String(data.owner),
        expectedAmountMinor: toMinor(String(data.expectedAmount ?? '0')),
        currency: String(data.currency ?? 'THB'),
        expectedRelease: data.expectedRelease ? String(data.expectedRelease) : null,
        deadMoneyStatus: String(data.deadMoneyStatus ?? data.status ?? 'waiting_verification'),
        notes: String(data.notes ?? ''),
        isArchived: Boolean(data.isArchived),
        status: 'active',
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return { item: mapDeadMoney(row) };
  }

  if (action === 'update') {
    const id = String(body.id ?? '');
    const rows = await db
      .select()
      .from(schema.deadMoney)
      .where(and(eq(schema.deadMoney.id, id), eq(schema.deadMoney.userId, userId)))
      .limit(1);
    if (!rows[0] || rows[0].status === 'deleted') throw new ApiError(404, 'Dead money not found', 'NOT_FOUND');

    const data = body.data as Record<string, unknown>;
    const patch: Partial<typeof schema.deadMoney.$inferInsert> = { updatedAt: now };
    if (data.platform != null) patch.platform = String(data.platform);
    if (data.owner != null) patch.owner = String(data.owner);
    if (data.expectedAmount != null) patch.expectedAmountMinor = toMinor(String(data.expectedAmount));
    if (data.deadMoneyStatus != null || data.status != null) {
      patch.deadMoneyStatus = String(data.deadMoneyStatus ?? data.status);
    }
    if (data.notes != null) patch.notes = String(data.notes);
    if (data.isArchived != null) patch.isArchived = Boolean(data.isArchived);
    if (data.deadMoneyStatus === 'released' || data.status === 'released') {
      patch.status = 'archived';
      patch.isArchived = true;
    }

    const [row] = await db.update(schema.deadMoney).set(patch).where(eq(schema.deadMoney.id, id)).returning();
    return { item: mapDeadMoney(row) };
  }

  if (action === 'soft_delete') {
    const id = String(body.id ?? '');
    const [row] = await db
      .update(schema.deadMoney)
      .set({ status: 'deleted', updatedAt: now })
      .where(and(eq(schema.deadMoney.id, id), eq(schema.deadMoney.userId, userId)))
      .returning();
    if (!row) throw new ApiError(404, 'Dead money not found', 'NOT_FOUND');
    return { item: mapDeadMoney(row) };
  }

  throw new ApiError(400, 'Unsupported action', 'VALIDATION_ERROR');
}

async function handleTasks(userId: string, action: Action, body: Record<string, unknown>) {
  const now = new Date().toISOString();

  if (action === 'list') {
    const rows = await db
      .select()
      .from(schema.tasks)
      .where(and(eq(schema.tasks.userId, userId), ne(schema.tasks.status, 'deleted')));
    return { items: rows.map(mapTask) };
  }

  if (action === 'get') {
    const id = String(body.id ?? '');
    const rows = await db
      .select()
      .from(schema.tasks)
      .where(and(eq(schema.tasks.id, id), eq(schema.tasks.userId, userId)))
      .limit(1);
    if (!rows[0] || rows[0].status === 'deleted') throw new ApiError(404, 'Task not found', 'NOT_FOUND');
    return { item: mapTask(rows[0]) };
  }

  if (action === 'create') {
    const data = body.data as Record<string, unknown>;
    if (!data?.title) throw new ApiError(400, 'Task title required', 'VALIDATION_ERROR');
    const [row] = await db
      .insert(schema.tasks)
      .values({
        userId,
        title: String(data.title),
        description: String(data.description ?? ''),
        priority: String(data.priority ?? 'medium'),
        taskStatus: String(data.taskStatus ?? data.status ?? 'todo'),
        dueDate: data.dueDate ? String(data.dueDate) : null,
        assignee: data.assignee ? String(data.assignee) : null,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return { item: mapTask(row) };
  }

  if (action === 'update') {
    const id = String(body.id ?? '');
    const data = body.data as Record<string, unknown>;
    const patch: Partial<typeof schema.tasks.$inferInsert> = { updatedAt: now };
    if (data.title != null) patch.title = String(data.title);
    if (data.description != null) patch.description = String(data.description);
    if (data.priority != null) patch.priority = String(data.priority);
    if (data.taskStatus != null || data.status != null) {
      patch.taskStatus = String(data.taskStatus ?? data.status);
    }
    if (data.dueDate != null) patch.dueDate = String(data.dueDate);
    if (data.assignee != null) patch.assignee = String(data.assignee);

    const [row] = await db
      .update(schema.tasks)
      .set(patch)
      .where(and(eq(schema.tasks.id, id), eq(schema.tasks.userId, userId)))
      .returning();
    if (!row) throw new ApiError(404, 'Task not found', 'NOT_FOUND');
    return { item: mapTask(row) };
  }

  if (action === 'soft_delete') {
    const id = String(body.id ?? '');
    const [row] = await db
      .update(schema.tasks)
      .set({ status: 'deleted', taskStatus: 'cancelled', updatedAt: now })
      .where(and(eq(schema.tasks.id, id), eq(schema.tasks.userId, userId)))
      .returning();
    if (!row) throw new ApiError(404, 'Task not found', 'NOT_FOUND');
    return { item: mapTask(row) };
  }

  throw new ApiError(400, 'Unsupported action', 'VALIDATION_ERROR');
}

async function handleBalanceHistory(userId: string, action: Action, body: Record<string, unknown>) {
  if (action === 'list') {
    const bankAccountId = body.bankAccountId ? String(body.bankAccountId) : null;
    const rows = bankAccountId
      ? await db
          .select()
          .from(schema.balanceHistory)
          .where(
            and(
              eq(schema.balanceHistory.userId, userId),
              eq(schema.balanceHistory.bankAccountId, bankAccountId)
            )
          )
      : await db
          .select()
          .from(schema.balanceHistory)
          .where(eq(schema.balanceHistory.userId, userId));

    return {
      items: rows.map((r) => ({
        id: r.id,
        bankAccountId: r.bankAccountId,
        balance: fromMinor(r.balanceMinor),
        source: r.source,
        recordedAt: r.recordedAt,
      })),
    };
  }
  throw new ApiError(400, 'Unsupported action for balance_history', 'VALIDATION_ERROR');
}

export default async (request: Request) => {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  };

  if (request.method === 'OPTIONS') {
    return jsonResponse({}, 204, cors);
  }

  try {
    const session = await requireSession(request);
    const body =
      request.method === 'GET'
        ? Object.fromEntries(new URL(request.url).searchParams.entries())
        : ((await request.json().catch(() => ({}))) as Record<string, unknown>);

    if ('userId' in body || 'user_id' in body) {
      throw new ApiError(400, 'Client-provided user identity is not accepted', 'VALIDATION_ERROR');
    }

    const collection = parseCollection(request, body);
    const action = parseAction(request, body);

    let result: unknown;
    switch (collection) {
      case 'bank_accounts':
        result = await handleBankAccounts(session.userId, action, body);
        break;
      case 'transactions':
        result = await handleTransactions(session.userId, action, body);
        break;
      case 'dead_money':
        result = await handleDeadMoney(session.userId, action, body);
        break;
      case 'tasks':
        result = await handleTasks(session.userId, action, body);
        break;
      case 'balance_history':
        result = await handleBalanceHistory(session.userId, action, body);
        break;
      default:
        throw new ApiError(400, 'Collection not allowed', 'VALIDATION_ERROR');
    }

    return jsonResponse(result, 200, cors);
  } catch (err) {
    return errorResponse(err);
  }
};

export const config: Config = {
  path: '/api/data-api',
};
