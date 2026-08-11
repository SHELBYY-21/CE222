import type {
  BankAccount,
  Transaction,
  DeadMoney,
  Employee,
  Task,
  Notification,
  BalanceHistoryEntry,
} from '@/domain/models';

export interface Repository<T> {
  findAll(): T[];
  findById(id: string): T | undefined;
  findActive(): T[];
  create(input: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): T;
  update(id: string, data: Partial<T>): T | undefined;
  softDelete(id: string): void;
}

export type BankAccountRepository = Repository<BankAccount> & {
  toggleFavorite(id: string): void;
  getBalanceHistory(bankAccountId: string): BalanceHistoryEntry[];
  recordBalanceHistory(entry: Omit<BalanceHistoryEntry, 'id'>): BalanceHistoryEntry;
  createFromLegacy(input: Omit<import('@/lib/types').Bank, 'id' | 'createdAt' | 'updatedAt'> & { accountType?: BankAccount['accountType']; currency?: BankAccount['currency'] }): BankAccount;
  updateFromLegacy(id: string, input: Partial<Omit<import('@/lib/types').Bank, 'id' | 'createdAt' | 'updatedAt'>> & { accountType?: BankAccount['accountType']; currency?: BankAccount['currency'] }): BankAccount | undefined;
};

export type TransactionRepository = Repository<Transaction> & {
  findByBankAccount(bankAccountId: string): Transaction[];
  findByDateRange(from: string, to: string): Transaction[];
  findByType(type: Transaction['type']): Transaction[];
};

export type DeadMoneyRepository = Repository<DeadMoney> & {
  archive(id: string): void;
  findActive(): DeadMoney[];
};

export type TaskRepository = Repository<Task> & {
  findPending(): Task[];
};

export type NotificationRepository = Repository<Notification> & {
  markRead(id: string): void;
  markAllRead(): void;
};

export type EmployeeRepository = Repository<Employee>;
