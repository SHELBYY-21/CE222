#!/usr/bin/env node
/**
 * Authenticated CRUD smoke test against Netlify Functions + Database.
 * Usage: BASE_URL=http://localhost:8888 node scripts/smoke-test.mjs
 *        BASE_URL=https://ce-88-db.netlify.app node scripts/smoke-test.mjs
 */

const BASE = (process.env.BASE_URL ?? 'http://localhost:8888').replace(/\/$/, '');
const USER = process.env.SMOKE_USER ?? 'BOSS';
const PASS = process.env.SMOKE_PASS ?? process.env.BOSS_PASSWORD ?? '';

const results = [];

function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  const icon = ok ? '✓' : '✗';
  console.log(`${icon} ${name}${detail ? ` — ${detail}` : ''}`);
}

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function main() {
  console.log(`\nCE Empire OS — Smoke Test\nBase URL: ${BASE}\n`);

  // Health
  const health = await request('/api/health');
  record('Health check', health.status === 200 && health.data.ok, health.data.database ?? String(health.status));

  if (!PASS) {
    record('Auth login', false, 'Set SMOKE_PASS or BOSS_PASSWORD env var');
    summarize(false);
    process.exit(1);
  }

  const login = await request('/api/auth', {
    method: 'POST',
    body: { action: 'login', username: USER, password: PASS },
  });
  record('Auth login', login.status === 200 && login.data.token, login.data.error ?? String(login.status));
  if (!login.data.token) {
    summarize(false);
    process.exit(1);
  }
  const token = login.data.token;

  // Unauthorized access
  const unauth = await request('/api/data-api', {
    method: 'POST',
    body: { collection: 'bank_accounts', action: 'list' },
  });
  record('401 without token', unauth.status === 401, String(unauth.status));

  // BANKS CRUD
  const createBank = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'bank_accounts',
      action: 'create',
      data: {
        bankCode: 'KBANK',
        bankName: 'Smoke Test KBANK',
        accountName: 'Smoke Tester',
        accountNumber: '999-9-99999-9',
        currentBalance: '1000.00',
        status: 'active',
      },
    },
  });
  record('Bank create', createBank.status === 200 && createBank.data.item?.id, createBank.data.error);
  const bankId = createBank.data.item?.id;

  const listBanks = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'list' },
  });
  record('Bank list', listBanks.status === 200 && listBanks.data.items?.length > 0);

  const updateBank = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'bank_accounts',
      action: 'update',
      id: bankId,
      data: { accountName: 'Smoke Tester Updated', currentBalance: '1500.00' },
    },
  });
  record('Bank update', updateBank.status === 200, updateBank.data.item?.accountName);

  // TRANSACTIONS + balance integrity
  const createIncome = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'transactions',
      action: 'create',
      data: {
        type: 'income',
        description: 'Smoke income',
        amount: '250.00',
        bankAccountId: bankId,
        date: new Date().toISOString(),
        transactionStatus: 'completed',
      },
    },
  });
  record('Transaction create (income)', createIncome.status === 200, createIncome.data.error);

  const bankAfterIncome = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'get', id: bankId },
  });
  const balAfterIncome = bankAfterIncome.data.item?.currentBalance;
  record('Balance after income (+250)', balAfterIncome === '1750.00', `got ${balAfterIncome}`);

  const createPending = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'transactions',
      action: 'create',
      data: {
        type: 'expense',
        description: 'Pending expense',
        amount: '100.00',
        bankAccountId: bankId,
        date: new Date().toISOString(),
        transactionStatus: 'pending',
      },
    },
  });
  record('Pending transaction create', createPending.status === 200);

  const bankAfterPending = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'get', id: bankId },
  });
  record(
    'Pending does not affect balance',
    bankAfterPending.data.item?.currentBalance === '1750.00',
    bankAfterPending.data.item?.currentBalance
  );

  const txnId = createIncome.data.item?.id;
  const deleteTxn = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'transactions', action: 'soft_delete', id: txnId },
  });
  record('Transaction soft delete', deleteTxn.status === 200);

  const bankAfterDelete = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'get', id: bankId },
  });
  record(
    'Balance restored after delete',
    bankAfterDelete.data.item?.currentBalance === '1500.00',
    bankAfterDelete.data.item?.currentBalance
  );

  const createExpense = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'transactions',
      action: 'create',
      data: {
        type: 'expense',
        description: 'Smoke expense',
        amount: '200.00',
        bankAccountId: bankId,
        date: new Date().toISOString(),
        transactionStatus: 'completed',
      },
    },
  });
  record('Transaction create (expense)', createExpense.status === 200);

  const bankAfterExpense = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'get', id: bankId },
  });
  record(
    'Balance after expense (-200)',
    bankAfterExpense.data.item?.currentBalance === '1300.00',
    bankAfterExpense.data.item?.currentBalance
  );

  const createTransferDest = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'bank_accounts',
      action: 'create',
      data: {
        bankCode: 'SCB',
        bankName: 'Smoke Test SCB',
        accountName: 'Transfer Target',
        accountNumber: '111-1-11111-1',
        currentBalance: '500.00',
      },
    },
  });
  const destBankId = createTransferDest.data.item?.id;
  record('Transfer destination bank', createTransferDest.status === 200 && !!destBankId);

  const createTransfer = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'transactions',
      action: 'create',
      data: {
        type: 'transfer',
        description: 'Smoke transfer',
        amount: '100.00',
        bankAccountId: bankId,
        toBankAccountId: destBankId,
        date: new Date().toISOString(),
        transactionStatus: 'completed',
      },
    },
  });
  record('Transfer create', createTransfer.status === 200);

  const bankAfterTransfer = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'get', id: bankId },
  });
  const destAfterTransfer = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'get', id: destBankId },
  });
  record(
    'Transfer debits source (-100)',
    bankAfterTransfer.data.item?.currentBalance === '1200.00',
    bankAfterTransfer.data.item?.currentBalance
  );
  record(
    'Transfer credits destination (+100)',
    destAfterTransfer.data.item?.currentBalance === '600.00',
    destAfterTransfer.data.item?.currentBalance
  );

  const createCancelled = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'transactions',
      action: 'create',
      data: {
        type: 'expense',
        description: 'Cancelled expense',
        amount: '50.00',
        bankAccountId: bankId,
        date: new Date().toISOString(),
        transactionStatus: 'cancelled',
      },
    },
  });
  record('Cancelled transaction create', createCancelled.status === 200);

  const bankAfterCancelled = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'get', id: bankId },
  });
  record(
    'Cancelled does not affect balance',
    bankAfterCancelled.data.item?.currentBalance === '1200.00',
    bankAfterCancelled.data.item?.currentBalance
  );

  const rejectUserId = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'list', userId: '00000000-0000-0000-0000-000000000000' },
  });
  record('Reject client userId (400)', rejectUserId.status === 400, String(rejectUserId.status));

  // DEAD MONEY
  const createDM = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'dead_money',
      action: 'create',
      data: { platform: 'SmokePlatform', owner: 'Tester', expectedAmount: '500.00' },
    },
  });
  record('Dead money create', createDM.status === 200 && createDM.data.item?.id);
  const dmId = createDM.data.item?.id;

  const updateDM = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'dead_money',
      action: 'update',
      id: dmId,
      data: { deadMoneyStatus: 'released' },
    },
  });
  record('Dead money release', updateDM.status === 200, updateDM.data.item?.deadMoneyStatus);

  // TASKS
  const createTask = await request('/api/data-api', {
    method: 'POST',
    token,
    body: {
      collection: 'tasks',
      action: 'create',
      data: { title: 'Smoke task', taskStatus: 'todo', priority: 'high' },
    },
  });
  record('Task create', createTask.status === 200 && createTask.data.item?.id);
  const taskId = createTask.data.item?.id;

  const updateTask = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'tasks', action: 'update', id: taskId, data: { taskStatus: 'done' } },
  });
  record('Task status update', updateTask.status === 200, updateTask.data.item?.taskStatus);

  // Invalid collection → 400
  const badCollection = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'users', action: 'list' },
  });
  record('Collection allowlist (400)', badCollection.status === 400, String(badCollection.status));

  // Cleanup bank soft delete
  const deleteBank = await request('/api/data-api', {
    method: 'POST',
    token,
    body: { collection: 'bank_accounts', action: 'soft_delete', id: bankId },
  });
  record('Bank soft delete', deleteBank.status === 200);

  summarize(true);
}

function summarize(ran) {
  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n--- Summary: ${passed} passed, ${failed} failed ---\n`);
  if (failed > 0) process.exit(1);
  if (!ran) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
