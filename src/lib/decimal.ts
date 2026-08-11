/**
 * Safe decimal arithmetic for financial values.
 * Uses integer minor units internally to avoid floating-point errors.
 */

const SCALE = 100; // 2 decimal places

function toMinor(value: string | number): bigint {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 0n;
    return BigInt(Math.round(value * SCALE));
  }
  const cleaned = String(value).replace(/,/g, '').trim();
  if (!cleaned || cleaned === '-') return 0n;
  const negative = cleaned.startsWith('-');
  const abs = negative ? cleaned.slice(1) : cleaned;
  const [whole = '0', frac = ''] = abs.split('.');
  const paddedFrac = (frac + '00').slice(0, 2);
  const minor = BigInt(whole || '0') * BigInt(SCALE) + BigInt(paddedFrac || '0');
  return negative ? -minor : minor;
}

function fromMinor(minor: bigint): string {
  const negative = minor < 0n;
  const abs = negative ? -minor : minor;
  const whole = abs / BigInt(SCALE);
  const frac = (abs % BigInt(SCALE)).toString().padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${frac}`;
}

function fromMinorNumber(minor: bigint): number {
  return Number(fromMinor(minor));
}

export const Decimal = {
  zero: '0.00',

  add(a: string | number, b: string | number): string {
    return fromMinor(toMinor(a) + toMinor(b));
  },

  subtract(a: string | number, b: string | number): string {
    return fromMinor(toMinor(a) - toMinor(b));
  },

  multiply(a: string | number, b: string | number): string {
    const aMinor = toMinor(a);
    const bMinor = toMinor(b);
    const result = (aMinor * bMinor) / BigInt(SCALE);
    return fromMinor(result);
  },

  sum(values: Array<string | number>): string {
    return fromMinor(values.reduce<bigint>((acc, v) => acc + toMinor(v), 0n));
  },

  compare(a: string | number, b: string | number): number {
    const diff = toMinor(a) - toMinor(b);
    if (diff < 0n) return -1;
    if (diff > 0n) return 1;
    return 0;
  },

  isPositive(value: string | number): boolean {
    return toMinor(value) > 0n;
  },

  isZero(value: string | number): boolean {
    return toMinor(value) === 0n;
  },

  toNumber(value: string | number): number {
    return fromMinorNumber(toMinor(value));
  },

  toFixed(value: string | number): string {
    return fromMinor(toMinor(value));
  },

  /** USDT profit: (sellRate - buyRate) × usdtAmount */
  usdtProfit(sellRate: string | number, buyRate: string | number, usdtAmount: string | number): string {
    const spread = toMinor(sellRate) - toMinor(buyRate);
    const amount = toMinor(usdtAmount);
    const profit = (spread * amount) / BigInt(SCALE);
    return fromMinor(profit);
  },

  fromNumber(n: number): string {
    return fromMinor(toMinor(n));
  },

  divide(a: string | number, b: string | number): string {
    const bMinor = toMinor(b);
    if (bMinor === 0n) return '0.00';
    const result = (toMinor(a) * BigInt(SCALE)) / bMinor;
    return fromMinor(result);
  },
};
