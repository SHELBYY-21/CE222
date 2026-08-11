import type { Config } from '@netlify/functions';
import { eq, and, ne } from 'drizzle-orm';
import * as schema from '../../db/schema.ts';
import { db, requireSession } from './_shared/db.ts';
import {
  ApiError,
  CORS_HEADERS,
  errorResponse,
  generateSessionToken,
  getBearerToken,
  jsonResponse,
  sha256Hex,
} from './_shared/utils.ts';

async function ensureBootstrapUser() {
  const username = (process.env.BOSS_USERNAME ?? 'BOSS').trim();
  const fromHash = process.env.BOSS_PASSWORD_HASH?.trim();
  const fromPassword = process.env.BOSS_PASSWORD?.trim();
  const passwordHash = fromHash || (fromPassword ? sha256Hex(fromPassword) : '');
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
    return jsonResponse({}, 204, CORS_HEADERS);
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
      const token = getBearerToken(request);
      if (token) {
        await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, sha256Hex(token)));
      }
      return jsonResponse({ ok: true }, 200, CORS_HEADERS);
    }

    if (action === 'me') {
      const session = await requireSession(request);
      return jsonResponse(
        { username: session.username, userId: session.userId },
        200,
        CORS_HEADERS
      );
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

    const user = users[0];
    if (!user || user.passwordHash !== passwordHash) {
      throw new ApiError(401, 'Invalid credentials', 'UNAUTHORIZED');
    }

    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();

    await db.insert(schema.sessions).values({
      userId: user.id,
      tokenHash: sha256Hex(token),
      expiresAt,
    });

    return jsonResponse(
      {
        token,
        expiresAt,
        user: { id: user.id, username: user.username, displayName: user.displayName },
      },
      200,
      CORS_HEADERS
    );
  } catch (err) {
    return errorResponse(err);
  }
};

export const config: Config = {
  path: '/api/auth',
};
