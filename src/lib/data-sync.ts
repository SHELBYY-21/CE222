import { dataApi } from '@/lib/api-client';
import { useStore } from '@/lib/store';
import type { BankAccount, Transaction, DeadMoney, Task, BalanceHistoryEntry } from '@/domain/models';
import type { Bank, Transaction as LegacyTransaction, DeadMoney as LegacyDeadMoney, Task as LegacyTask } from '@/lib/types';
import { Decimal } from '@/lib/decimal';

function toLegacyBank(a: BankAccount): Bank {
  return {
    id: a.id,
    bankCode: a.bankCode,
    bankName: a.bankName,
    accountHolder: a.accountName,
    accountNumber: a.accountNumber,
    balance: Decimal.toNumber(a.currentBalance),
    status: a.status === 'frozen' ? 'frozen' : a.status === 'inactive' ? 'inactive' : 'active',
    colorTag: a.colorTag,
    notes: a.notes,
    isFavorite: a.isFavorite,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  };
}

function toLegacyTxn(t: Transaction): LegacyTransaction {
  return {
    id: t.id,
    type: t.type as LegacyTransaction['type'],
    category: t.category,
    description: t.description,
    amount: Decimal.toNumber(t.amount),
    bankId: t.bankAccountId,
    date: t.date,
    notes: t.notes,
    attachmentUrl: t.attachmentUrl,
    createdAt: t.createdAt,
  };
}

function toLegacyDeadMoney(d: DeadMoney): LegacyDeadMoney {
  return {
    id: d.id,
    platform: d.platform,
    email: d.email,
    password: d.password,
    phone: d.phone,
    owner: d.owner,
    expectedAmount: Decimal.toNumber(d.expectedAmount),
    expectedRelease: d.expectedRelease,
    status: d.deadMoneyStatus as LegacyDeadMoney['status'],
    notes: d.notes,
    isArchived: d.isArchived,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
  };
}

function toLegacyTask(t: Task): LegacyTask {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    priority: t.priority,
    status: t.taskStatus === 'cancelled' ? 'done' : t.taskStatus,
    dueDate: t.dueDate,
    assignee: t.assignee,
    createdAt: t.createdAt,
  };
}

export async function hydrateFromServer(): Promise<void> {
  const [banksRes, txnsRes, deadRes, tasksRes] = await Promise.all([
    dataApi<{ items: BankAccount[] }>({ collection: 'bank_accounts', action: 'list' }),
    dataApi<{ items: Transaction[] }>({ collection: 'transactions', action: 'list' }),
    dataApi<{ items: DeadMoney[] }>({ collection: 'dead_money', action: 'list' }),
    dataApi<{ items: Task[] }>({ collection: 'tasks', action: 'list' }),
  ]);

  const bankAccounts = banksRes.items;
  const domainTransactions = txnsRes.items;
  const domainDeadMonies = deadRes.items;
  const domainTasks = tasksRes.items;

  useStore.setState({
    bankAccounts,
    domainTransactions,
    domainDeadMonies,
    domainTasks,
    banks: bankAccounts.map(toLegacyBank),
    transactions: domainTransactions.map(toLegacyTxn),
    deadMonies: domainDeadMonies.map(toLegacyDeadMoney),
    tasks: domainTasks.map(toLegacyTask),
    balanceHistory: [] as BalanceHistoryEntry[],
  });
}

export async function migrateLocalStorageOnce(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const flag = localStorage.getItem('ce-empire-migrated-to-server');
  if (flag === '1') return false;

  const raw = localStorage.getItem('ce-empire-data');
  if (!raw) {
    localStorage.setItem('ce-empire-migrated-to-server', '1');
    return false;
  }

  try {
    const parsed = JSON.parse(raw) as {
      banks?: Bank[];
      transactions?: LegacyTransaction[];
      deadMonies?: LegacyDeadMoney[];
      tasks?: LegacyTask[];
    };

    for (const bank of parsed.banks ?? []) {
      await dataApi({
        collection: 'bank_accounts',
        action: 'create',
        data: {
          bankCode: bank.bankCode,
          bankName: bank.bankName,
          accountName: bank.accountHolder,
          accountNumber: bank.accountNumber,
          currentBalance: bank.balance,
          status: bank.status,
          colorTag: bank.colorTag,
          notes: bank.notes,
          isFavorite: bank.isFavorite,
        },
      });
    }

    for (const txn of parsed.transactions ?? []) {
      await dataApi({
        collection: 'transactions',
        action: 'create',
        data: {
          type: txn.type,
          category: txn.category,
          description: txn.description,
          amount: txn.amount,
          bankAccountId: txn.bankId,
          date: txn.date,
          notes: txn.notes,
          transactionStatus: 'completed',
        },
      });
    }

    for (const dm of parsed.deadMonies ?? []) {
      await dataApi({
        collection: 'dead_money',
        action: 'create',
        data: {
          platform: dm.platform,
          email: dm.email,
          password: dm.password,
          phone: dm.phone,
          owner: dm.owner,
          expectedAmount: dm.expectedAmount,
          expectedRelease: dm.expectedRelease,
          deadMoneyStatus: dm.status,
          notes: dm.notes,
          isArchived: dm.isArchived,
        },
      });
    }

    for (const task of parsed.tasks ?? []) {
      await dataApi({
        collection: 'tasks',
        action: 'create',
        data: {
          title: task.title,
          description: task.description,
          priority: task.priority,
          taskStatus: task.status,
          dueDate: task.dueDate,
          assignee: task.assignee,
        },
      });
    }

    localStorage.removeItem('ce-empire-data');
    localStorage.setItem('ce-empire-migrated-to-server', '1');
    return true;
  } catch (err) {
    console.error('[migration]', err);
    return false;
  }
}
