import type { Config } from '@netlify/functions';
import { eq, and, ne } from 'drizzle-orm';
import * as schema from '../../db/schema.ts';
import { db } from './_shared/db.ts';
import { ApiError, errorResponse, generateSessionToken, hashToken, jsonResponse, sha256Hex } from './_shared/utils.ts';

async function ensureBootstrapUser() {
  const username = (process.env.BOSS_USERNAME ?? 'BOSS').trim();
  const passwordHash = process.env.BOSS_PASSWORD_HASH?.trim();
  if (!passwordHash) return;

  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.username, username))
    .limit(1);
  if (existing[0]) return;

  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    username,
    passwordHash,
    displayName: 'BOSS Admin',
    status: 'active',
    createdAt: now,
    updatedAt: now,
  });
}

export default async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return jsonResponse({}, 204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED' }, 405);
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      throw new ApiError(400, 'Invalid JSON body', 'VALIDATION_ERROR');
    }

    const action = String((body as { action?: string }).action ?? 'login');

    if (action === 'logout') {
      const auth = request.headers.get('authorization');
      if (auth?.startsWith('Bearer ')) {
        const tokenHash = hashToken(auth.slice(7).trim());
        await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, tokenHash));
      }
      return jsonResponse({ ok: true });
    }

    if (action === 'me') {
      const auth = request.headers.get('authorization');
      if (!auth?.startsWith('Bearer ')) throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');
      const tokenHash = hashToken(auth.slice(7).trim());
      const rows = await db
        .select({ username: schema.users.username, userId: schema.users.id })
        .from(schema.sessions)
        .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
        .where(eq(schema.sessions.tokenHash, tokenHash))
        .limit(1);
      if (!rows[0]) throw new ApiError(401, 'Invalid session', 'UNAUTHORIZED');
      return jsonResponse({ username: rows[0].username, userId: rows[0].userId });
    }

    const username = String((body as { username?: string }).username ?? '').trim();
    const password = String((body as { password?: string }).password ?? '');

    if (!username || !password) {
      throw new ApiError(400, 'Username and password required', 'VALIDATION_ERROR');
    }

    await ensureBootstrapUser();

    const passwordHash = sha256Hex(password);
    const users = await db
      .select()
      .from(schema.users)
      .where(and(eq(schema.users.username, username), ne(schema.users.status, 'deleted')))
      .limit(1);

    let user = users[0];
    if (!user || user.passwordHash !== passwordHash) {
      throw new ApiError(401, 'Invalid credentials', 'UNAUTHORIZED');
    }

    const token = generateSessionToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();

    await db.insert(schema.sessions).values({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    return jsonResponse({
      token,
      expiresAt,
      user: { id: user.id, username: user.username, displayName: user.displayName },
    });
  } catch (err) {
    return errorResponse(err);
  }
};

export const config: Config = {
  path: '/api/auth',
};
