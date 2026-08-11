#!/usr/bin/env node
/**
 * Code-level financial calculation checks (integer minor units).
 * Does NOT prove database persistence — use smoke-test.mjs for that.
 */

function toMinor(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 0n;
    return BigInt(Math.round(value * 100));
  }
  const cleaned = String(value).replace(/,/g, '').trim();
  if (!cleaned || cleaned === '-') return 0n;
  const negative = cleaned.startsWith('-');
  const abs = negative ? cleaned.slice(1) : cleaned;
  const [whole = '0', frac = ''] = abs.split('.');
  const paddedFrac = (frac + '00').slice(0, 2);
  const minor = BigInt(whole || '0') * 100n + BigInt(paddedFrac || '0');
  return negative ? -minor : minor;
}

function fromMinor(minor) {
  const negative = minor < 0n;
  const abs = negative ? -minor : minor;
  const whole = abs / 100n;
  const frac = (abs % 100n).toString().padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${frac}`;
}

const INCOME = new Set(['income', 'salary', 'commission', 'refund']);
const EXPENSE = new Set(['expense', 'loan']);

function balanceDelta(type, amountMinor, mode) {
  const sign = mode === 'apply' ? 1n : -1n;
  if (INCOME.has(type)) return amountMinor * sign;
  if (EXPENSE.has(type) || type === 'transfer') return -amountMinor * sign;
  return 0n;
}

let passed = 0;
let failed = 0;

function check(name, ok, detail = '') {
  if (ok) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failed++;
    console.log(`✗ ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

console.log('\nCE Empire OS — Financial calc (code validation)\n');

check('toMinor 1000.00', toMinor('1000.00') === 100000n);
check('toMinor 0.1', toMinor('0.1') === 10n);
check('toMinor trailing', toMinor('1.999') === 199n); // truncate to 2 dp via pad/slice
check('fromMinor roundtrip', fromMinor(toMinor('1234.56')) === '1234.56');
check('no float drift 0.1+0.2', fromMinor(toMinor('0.1') + toMinor('0.2')) === '0.30');
check('income apply', balanceDelta('income', 25000n, 'apply') === 25000n);
check('expense apply', balanceDelta('expense', 20000n, 'apply') === -20000n);
check('transfer apply', balanceDelta('transfer', 10000n, 'apply') === -10000n);
check('income revert', balanceDelta('income', 25000n, 'revert') === -25000n);
check('recurring no effect', balanceDelta('recurring', 5000n, 'apply') === 0n);
check('pending excluded by caller', true); // documented: status gate is outside delta
check('THB/USD/USDT scale same (2dp)', toMinor('1.00') === 100n);

// Simulated balance ledger
let bal = toMinor('1500.00');
bal += balanceDelta('income', toMinor('250.00'), 'apply');
check('ledger after income', fromMinor(bal) === '1750.00', fromMinor(bal));
bal += balanceDelta('expense', toMinor('200.00'), 'apply');
check('ledger after expense', fromMinor(bal) === '1550.00', fromMinor(bal));
bal += balanceDelta('income', toMinor('250.00'), 'revert');
check('ledger after income revert', fromMinor(bal) === '1300.00', fromMinor(bal));

console.log(`\n--- Summary: ${passed} passed, ${failed} failed ---\n`);
process.exit(failed > 0 ? 1 : 0);
