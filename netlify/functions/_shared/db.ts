import { drizzle } from 'drizzle-orm/netlify-db';
import { eq, and, ne, sql } from 'drizzle-orm';
import * as schema from '../../../db/schema.ts';
import { ApiError, hashToken } from './utils.ts';

export const db = drizzle({ schema });

export async function requireSession(request: Request) {
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');
  }
  const token = auth.slice(7).trim();
  if (!token) throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');

  const tokenHash = hashToken(token);
  const now = new Date().toISOString();

  const rows = await db
    .select({
      sessionId: schema.sessions.id,
      userId: schema.sessions.userId,
      username: schema.users.username,
      userStatus: schema.users.status,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.tokenHash, tokenHash)))
    .limit(1);

  const row = rows[0];
  if (!row) throw new ApiError(401, 'Invalid or expired session', 'UNAUTHORIZED');

  const session = await db
    .select()
    .from(schema.sessions)
    .where(eq(schema.sessions.id, row.sessionId))
    .limit(1);

  if (!session[0] || session[0].expiresAt <= now) {
    throw new ApiError(401, 'Session expired', 'UNAUTHORIZED');
  }

  if (row.userStatus === 'deleted' || row.userStatus === 'inactive') {
    throw new ApiError(403, 'Account inactive', 'FORBIDDEN');
  }

  return { userId: row.userId, username: row.username, token };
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
