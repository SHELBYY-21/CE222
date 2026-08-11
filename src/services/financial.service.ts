import { Decimal } from '@/lib/decimal';
import { INCOME_TYPES, EXPENSE_TYPES } from '@/domain/models';
import type { BankAccount, Transaction as DomainTransaction, Currency } from '@/domain/models';
import { bankAccountRepository } from '@/repositories/bank-account.repository';
import { transactionRepository } from '@/repositories/transaction.repository';
import type { Bank } from '@/lib/types';

export const bankAccountService = {
  list(): BankAccount[] {
    return bankAccountRepository.findAll();
  },

  listActive(): BankAccount[] {
    return bankAccountRepository.findActive();
  },

  getById(id: string) {
    return bankAccountRepository.findById(id);
  },

  create(input: Omit<Bank, 'id' | 'createdAt' | 'updatedAt'> & { accountType?: BankAccount['accountType']; currency?: BankAccount['currency'] }): BankAccount {
    return bankAccountRepository.createFromLegacy(input);
  },

  update(id: string, input: Partial<Omit<Bank, 'id' | 'createdAt' | 'updatedAt'>> & { accountType?: BankAccount['accountType']; currency?: BankAccount['currency'] }) {
    return bankAccountRepository.updateFromLegacy(id, input);
  },

  delete(id: string) {
    bankAccountRepository.softDelete(id);
  },

  toggleFavorite(id: string) {
    bankAccountRepository.toggleFavorite(id);
  },

  getBalanceHistory(bankAccountId: string) {
    return bankAccountRepository.getBalanceHistory(bankAccountId);
  },

  getTotalBalance(currency: Currency = 'THB'): string {
    const accounts = this.listActive().filter((a) => a.currency === currency);
    return Decimal.sum(accounts.map((a) => a.currentBalance));
  },

  getAvailableBalance(currency: Currency = 'THB'): string {
    const accounts = this.listActive().filter((a) => a.currency === currency);
    return Decimal.sum(accounts.map((a) => a.availableBalance));
  },

  getActiveBankCount(): number {
    return this.listActive().length;
  },

  search(query: string, status?: BankAccount['status']): BankAccount[] {
    const q = query.toLowerCase().trim();
    return this.list()
      .filter((a) => {
        if (status && a.status !== status) return false;
        if (!q) return true;
        return (
          a.bankName.toLowerCase().includes(q) ||
          a.accountName.toLowerCase().includes(q) ||
          a.accountNumber.includes(q)
        );
      })
      .sort((a, b) => (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0));
  },
};

export type CreateTransactionInput = Omit<DomainTransaction, 'id' | 'createdAt' | 'updatedAt'>;

export const transactionService = {
  list() {
    return transactionRepository.findAll();
  },

  getById(id: string) {
    return transactionRepository.findById(id);
  },

  create(input: CreateTransactionInput) {
    const txn = transactionRepository.create({
      ...input,
      status: input.status ?? 'active',
    });
    if (txn.transactionStatus === 'completed') {
      this.applyBalanceEffect(txn, 'apply');
    }
    return txn;
  },

  update(id: string, data: Partial<DomainTransaction>) {
    const existing = transactionRepository.findById(id);
    if (!existing) return undefined;
    if (existing.transactionStatus === 'completed') {
      this.applyBalanceEffect(existing, 'revert');
    }
    const updated = transactionRepository.update(id, data);
    if (updated && updated.transactionStatus === 'completed') {
      this.applyBalanceEffect(updated, 'apply');
    }
    return updated;
  },

  delete(id: string) {
    const existing = transactionRepository.findById(id);
    if (existing?.transactionStatus === 'completed') {
      this.applyBalanceEffect(existing, 'revert');
    }
    transactionRepository.softDelete(id);
  },

  applyBalanceEffect(txn: DomainTransaction, mode: 'apply' | 'revert') {
    const account = bankAccountRepository.findById(txn.bankAccountId);
    if (!account) return;

    const sign = mode === 'apply' ? 1 : -1;
    let delta = '0.00';

    if (INCOME_TYPES.includes(txn.type)) {
      delta = Decimal.multiply(txn.amount, sign);
    } else if (EXPENSE_TYPES.includes(txn.type) || txn.type === 'transfer') {
      delta = Decimal.multiply(txn.amount, -sign);
    }

    const newBalance = Decimal.add(account.currentBalance, delta);
    const newAvailable = Decimal.add(account.availableBalance, delta);
    bankAccountRepository.update(account.id, {
      currentBalance: newBalance,
      availableBalance: newAvailable,
    });
  },

  search(filters: {
    query?: string;
    bankAccountId?: string;
    type?: DomainTransaction['type'];
    status?: DomainTransaction['transactionStatus'];
    category?: string;
    dateFrom?: string;
    dateTo?: string;
  }): DomainTransaction[] {
    let results = transactionRepository.findAll();

    if (filters.bankAccountId) {
      results = results.filter((t) => t.bankAccountId === filters.bankAccountId);
    }
    if (filters.type) {
      results = results.filter((t) => t.type === filters.type);
    }
    if (filters.status) {
      results = results.filter((t) => t.transactionStatus === filters.status);
    }
    if (filters.category) {
      results = results.filter((t) => t.category === filters.category);
    }
    if (filters.dateFrom && filters.dateTo) {
      results = transactionRepository.findByDateRange(filters.dateFrom, filters.dateTo);
    }
    if (filters.query) {
      const q = filters.query.toLowerCase();
      results = results.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.reference?.toLowerCase().includes(q)
      );
    }

    return results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getRecent(limit = 5) {
    return this.list()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  },
};

export const incomeService = {
  list() {
    return transactionRepository.findAll().filter((t) => INCOME_TYPES.includes(t.type));
  },
};

export const expenseService = {
  list() {
    return transactionRepository.findAll().filter((t) => EXPENSE_TYPES.includes(t.type));
  },
};
