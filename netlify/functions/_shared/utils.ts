import { createHash, randomBytes } from 'node:crypto';

export const SCALE = 100n;

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

export function toMinor(value: string | number): bigint {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 0n;
    return BigInt(Math.round(value * Number(SCALE)));
  }
  const cleaned = String(value).replace(/,/g, '').trim();
  if (!cleaned || cleaned === '-') return 0n;
  const negative = cleaned.startsWith('-');
  const abs = negative ? cleaned.slice(1) : cleaned;
  const [whole = '0', frac = ''] = abs.split('.');
  const paddedFrac = (frac + '00').slice(0, 2);
  const minor = BigInt(whole || '0') * SCALE + BigInt(paddedFrac || '0');
  return negative ? -minor : minor;
}

export function fromMinor(minor: bigint): string {
  const negative = minor < 0n;
  const abs = negative ? -minor : minor;
  const whole = abs / SCALE;
  const frac = (abs % SCALE).toString().padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${frac}`;
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

export function generateSessionToken(): string {
  return randomBytes(32).toString('hex');
}

export function getBearerToken(request: Request): string | null {
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

/** Keep in sync with src/domain/models.ts INCOME_TYPES / EXPENSE_TYPES */
export const INCOME_TYPES = new Set(['income', 'salary', 'commission', 'refund']);
export const EXPENSE_TYPES = new Set(['expense', 'loan']);

export function balanceDelta(type: string, amountMinor: bigint, mode: 'apply' | 'revert'): bigint {
  const sign = mode === 'apply' ? 1n : -1n;
  if (INCOME_TYPES.has(type)) return amountMinor * sign;
  if (EXPENSE_TYPES.has(type) || type === 'transfer') return -amountMinor * sign;
  return 0n;
}

export const ALLOWED_COLLECTIONS = new Set([
  'bank_accounts',
  'transactions',
  'dead_money',
  'tasks',
  'balance_history',
]);

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function jsonResponse(body: unknown, statusCode = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });
}

export function errorResponse(err: unknown) {
  if (err instanceof ApiError) {
    return jsonResponse({ error: err.message, code: err.code ?? 'API_ERROR' }, err.statusCode);
  }
  console.error('[api-error]', err);
  return jsonResponse({ error: 'Internal Server Error', code: 'INTERNAL_ERROR' }, 500);
}
