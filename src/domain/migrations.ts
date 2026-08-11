import { Decimal } from '@/lib/decimal';
import type { BankAccount, Transaction, DeadMoney, Employee, Task, Notification } from './models';
import type { Bank, Transaction as LegacyTransaction, DeadMoney as LegacyDeadMoney, Employee as LegacyEmployee, Task as LegacyTask, Notification as LegacyNotification } from '@/lib/types';

const SCHEMA_VERSION = 2;

export interface PersistedDataV2 {
  schemaVersion: number;
  bankAccounts: BankAccount[];
  transactions: Transaction[];
  deadMonies: DeadMoney[];
  employees: Employee[];
  tasks: Task[];
  notifications: Notification[];
  balanceHistory: Array<{ id: string; bankAccountId: string; balance: string; recordedAt: string; source: string }>;
  // legacy slices preserved
  accounts: unknown[];
  expenses: unknown[];
  agents: unknown[];
  usdtCalcs: unknown[];
  users: unknown[];
  settings: unknown;
}

function migrateBank(legacy: Bank): BankAccount {
  const balance = Decimal.fromNumber(legacy.balance);
  return {
    id: legacy.id,
    bankCode: legacy.bankCode,
    bankName: legacy.bankName,
    accountName: legacy.accountHolder,
    accountNumber: legacy.accountNumber,
    accountType: 'savings',
    currency: 'THB',
    openingBalance: balance,
    currentBalance: balance,
    availableBalance: legacy.status === 'frozen' ? '0.00' : balance,
    pendingBalance: '0.00',
    frozenBalance: legacy.status === 'frozen' ? balance : '0.00',
    isFavorite: legacy.isFavorite,
    colorTag: legacy.colorTag,
    notes: legacy.notes,
    status: legacy.status === 'frozen' ? 'frozen' : legacy.status === 'inactive' ? 'inactive' : 'active',
    createdAt: legacy.createdAt,
    updatedAt: legacy.updatedAt,
  };
}

function migrateTransaction(legacy: LegacyTransaction): Transaction {
  return {
    id: legacy.id,
    type: legacy.type,
    category: legacy.category,
    description: legacy.description,
    amount: Decimal.fromNumber(legacy.amount),
    currency: 'THB',
    bankAccountId: legacy.bankId,
    date: legacy.date,
    tags: [],
    attachmentUrl: legacy.attachmentUrl,
    paymentMethod: 'transfer',
    notes: legacy.notes,
    transactionStatus: 'completed',
    status: 'active',
    createdAt: legacy.createdAt,
    updatedAt: legacy.createdAt,
  };
}

function migrateDeadMoney(legacy: LegacyDeadMoney): DeadMoney {
  return {
    id: legacy.id,
    platform: legacy.platform,
    email: legacy.email,
    password: legacy.password,
    phone: legacy.phone,
    owner: legacy.owner,
    expectedAmount: Decimal.fromNumber(legacy.expectedAmount),
    currency: 'THB',
    expectedRelease: legacy.expectedRelease,
    deadMoneyStatus: legacy.status,
    notes: legacy.notes,
    isArchived: legacy.isArchived,
    status: legacy.isArchived ? 'archived' : 'active',
    createdAt: legacy.createdAt,
    updatedAt: legacy.updatedAt,
  };
}

function migrateEmployee(legacy: LegacyEmployee): Employee {
  return {
    id: legacy.id,
    name: legacy.name,
    role: legacy.role,
    department: legacy.department,
    phone: legacy.phone,
    email: legacy.email,
    salary: Decimal.fromNumber(legacy.salary),
    currency: 'THB',
    avatarInitials: legacy.avatarInitials,
    isOnline: legacy.isOnline,
    notes: legacy.notes,
    status: legacy.status === 'on_leave' ? 'inactive' : legacy.status,
    createdAt: legacy.createdAt,
    updatedAt: legacy.createdAt,
  };
}

function migrateTask(legacy: LegacyTask): Task {
  return {
    id: legacy.id,
    title: legacy.title,
    description: legacy.description,
    priority: legacy.priority,
    taskStatus: legacy.status,
    dueDate: legacy.dueDate,
    assignee: legacy.assignee,
    status: legacy.status === 'done' ? 'archived' : 'active',
    createdAt: legacy.createdAt,
    updatedAt: legacy.createdAt,
  };
}

function migrateNotification(legacy: LegacyNotification): Notification {
  return {
    id: legacy.id,
    title: legacy.title,
    message: legacy.message,
    notificationType: legacy.type,
    isRead: legacy.isRead,
    status: 'active',
    createdAt: legacy.createdAt,
    updatedAt: legacy.createdAt,
  };
}

export function migratePersistedData(raw: Record<string, unknown>): PersistedDataV2 {
  const version = (raw.schemaVersion as number) ?? 1;

  if (version >= SCHEMA_VERSION) {
    return raw as unknown as PersistedDataV2;
  }

  const legacyBanks = (raw.banks as Bank[]) ?? [];
  const legacyTxns = (raw.transactions as LegacyTransaction[]) ?? [];

  return {
    schemaVersion: SCHEMA_VERSION,
    bankAccounts: legacyBanks.map(migrateBank),
    transactions: legacyTxns.map(migrateTransaction),
    deadMonies: ((raw.deadMonies as LegacyDeadMoney[]) ?? []).map(migrateDeadMoney),
    employees: ((raw.employees as LegacyEmployee[]) ?? []).map(migrateEmployee),
    tasks: ((raw.tasks as LegacyTask[]) ?? []).map(migrateTask),
    notifications: ((raw.notifications as LegacyNotification[]) ?? []).map(migrateNotification),
    balanceHistory: legacyBanks.map((b) => ({
      id: `bh-${b.id}`,
      bankAccountId: b.id,
      balance: Decimal.fromNumber(b.balance),
      recordedAt: b.updatedAt,
      source: 'manual',
    })),
    accounts: (raw.accounts as unknown[]) ?? [],
    expenses: (raw.expenses as unknown[]) ?? [],
    agents: (raw.agents as unknown[]) ?? [],
    usdtCalcs: (raw.usdtCalcs as unknown[]) ?? [],
    users: (raw.users as unknown[]) ?? [],
    settings: raw.settings ?? {},
  };
}

export { SCHEMA_VERSION };
