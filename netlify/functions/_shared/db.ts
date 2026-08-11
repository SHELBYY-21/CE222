import { drizzle } from 'drizzle-orm/netlify-db';
import { eq, and } from 'drizzle-orm';
import * as schema from '../../../db/schema.ts';
import { ApiError, getBearerToken, sha256Hex } from './utils.ts';

export const db = drizzle({ schema });

export async function requireSession(request: Request) {
  const token = getBearerToken(request);
  if (!token) throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');

  const tokenHash = sha256Hex(token);
  const now = new Date().toISOString();

  const rows = await db
    .select({
      userId: schema.sessions.userId,
      expiresAt: schema.sessions.expiresAt,
      username: schema.users.username,
      userStatus: schema.users.status,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(eq(schema.sessions.tokenHash, tokenHash))
    .limit(1);

  const row = rows[0];
  if (!row) throw new ApiError(401, 'Invalid or expired session', 'UNAUTHORIZED');
  if (row.expiresAt <= now) throw new ApiError(401, 'Session expired', 'UNAUTHORIZED');
  if (row.userStatus === 'deleted' || row.userStatus === 'inactive') {
    throw new ApiError(403, 'Account inactive', 'FORBIDDEN');
  }

  return { userId: row.userId, username: row.username };
}

export async function getBankAccountForUser(userId: string, bankAccountId: string) {
  const rows = await db
    .select()
    .from(schema.bankAccounts)
    .where(and(eq(schema.bankAccounts.id, bankAccountId), eq(schema.bankAccounts.userId, userId)))
    .limit(1);
  const account = rows[0];
  if (!account || account.status === 'deleted') {
    throw new ApiError(404, 'Bank account not found', 'NOT_FOUND');
  }
  return account;
}

export async function getTransactionForUser(userId: string, id: string) {
  const rows = await db
    .select()
    .from(schema.transactions)
    .where(and(eq(schema.transactions.id, id), eq(schema.transactions.userId, userId)))
    .limit(1);
  const row = rows[0];
  if (!row || row.status === 'deleted') throw new ApiError(404, 'Transaction not found', 'NOT_FOUND');
  return row;
}

export async function getDeadMoneyForUser(userId: string, id: string) {
  const rows = await db
    .select()
    .from(schema.deadMoney)
    .where(and(eq(schema.deadMoney.id, id), eq(schema.deadMoney.userId, userId)))
    .limit(1);
  const row = rows[0];
  if (!row || row.status === 'deleted') throw new ApiError(404, 'Dead money not found', 'NOT_FOUND');
  return row;
}

export async function getTaskForUser(userId: string, id: string) {
  const rows = await db
    .select()
    .from(schema.tasks)
    .where(and(eq(schema.tasks.id, id), eq(schema.tasks.userId, userId)))
    .limit(1);
  const row = rows[0];
  if (!row || row.status === 'deleted') throw new ApiError(404, 'Task not found', 'NOT_FOUND');
  return row;
}

export async function recordBalanceHistory(
  userId: string,
  bankAccountId: string,
  balanceMinor: bigint,
  source: string
) {
  await db.insert(schema.balanceHistory).values({
    userId,
    bankAccountId,
    balanceMinor,
    source,
    recordedAt: new Date().toISOString(),
  });
}

export async function applyBalanceChange(
  userId: string,
  bankAccountId: string,
  deltaMinor: bigint,
  source: string
) {
  const account = await getBankAccountForUser(userId, bankAccountId);
  const newCurrent = account.currentBalanceMinor + deltaMinor;
  const newAvailable = account.availableBalanceMinor + deltaMinor;
  const now = new Date().toISOString();

  await db
    .update(schema.bankAccounts)
    .set({
      currentBalanceMinor: newCurrent,
      availableBalanceMinor: newAvailable,
      updatedAt: now,
    })
    .where(eq(schema.bankAccounts.id, bankAccountId));

  await recordBalanceHistory(userId, bankAccountId, newCurrent, source);
}
