import type { Config } from '@netlify/functions';
import { sql } from 'drizzle-orm';
import { db } from './_shared/db.ts';
import { errorResponse, jsonResponse } from './_shared/utils.ts';

export default async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return jsonResponse({}, 204);
  }

  try {
    await db.execute(sql`SELECT 1 AS ok`);
    return jsonResponse({
      ok: true,
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        database: 'disconnected',
        error: err instanceof Error ? err.message : 'Database unavailable',
      },
      503
    );
  }
};

export const config: Config = {
  path: '/api/health',
};
