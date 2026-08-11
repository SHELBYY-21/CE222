import { Decimal } from './decimal';

export function money(amount: number | string): string {
  const n = typeof amount === 'string' ? Decimal.toNumber(amount) : amount;
  return new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function maskAccountNo(no: string): string {
  if (!no || no.length < 4) return no;
  return '•••' + no.slice(-4);
}

export function formatNumber(n: number, decimals = 4): string {
  return Number(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatSmart(n: number): string {
  return Number(n).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  });
}

export function currencySymbol(currency: 'THB' | 'USD' | 'USDT'): string {
  if (currency === 'USD' || currency === 'USDT') return '$';
  return '฿';
}
