import { Decimal } from '@/lib/decimal';
import type { Transaction } from '@/domain/models';
import type { TransactionRepository } from './interfaces';
import { getDataState, setDataState, uid, nowIso } from './zustand-bridge';
import type { Transaction as LegacyTransaction } from '@/lib/types';

function toLegacy(txn: Transaction): LegacyTransaction {
  return {
    id: txn.id,
    type: txn.type as LegacyTransaction['type'],
    category: txn.category,
    description: txn.description,
    amount: Decimal.toNumber(txn.amount),
    bankId: txn.bankAccountId,
    date: txn.date,
    notes: txn.notes,
    attachmentUrl: txn.attachmentUrl,
    createdAt: txn.createdAt,
  };
}

function getTransactions(): Transaction[] {
  const state = getDataState();
  return (state.domainTransactions ?? []).filter((t) => t.status !== 'deleted');
}

function syncLegacy(transactions: Transaction[]) {
  setDataState({ domainTransactions: transactions, transactions: transactions.map(toLegacy) });
}

export const transactionRepository: TransactionRepository = {
  findAll() {
    return getTransactions();
  },

  findActive() {
    return getTransactions().filter((t) => t.transactionStatus !== 'cancelled');
  },

  findById(id) {
    return getTransactions().find((t) => t.id === id);
  },

  findByBankAccount(bankAccountId) {
    return getTransactions().filter((t) => t.bankAccountId === bankAccountId);
  },

  findByDateRange(from, to) {
    const fromTime = new Date(from).getTime();
    const toTime = new Date(to).getTime();
    return getTransactions().filter((t) => {
      const d = new Date(t.date).getTime();
      return d >= fromTime && d <= toTime;
    });
  },

  findByType(type) {
    return getTransactions().filter((t) => t.type === type);
  },

  create(input) {
    const ts = nowIso();
    const txn: Transaction = {
      ...input,
      id: uid(),
      createdAt: ts,
      updatedAt: ts,
      status: input.status ?? 'active',
      tags: input.tags ?? [],
      transactionStatus: input.transactionStatus ?? 'completed',
      paymentMethod: input.paymentMethod ?? 'transfer',
      currency: input.currency ?? 'THB',
    };
    const all = [txn, ...getTransactions()];
    syncLegacy(all);
    return txn;
  },

  update(id, data) {
    const all = getTransactions();
    const idx = all.findIndex((t) => t.id === id);
    if (idx === -1) return undefined;
    all[idx] = { ...all[idx], ...data, updatedAt: nowIso() };
    syncLegacy(all);
    return all[idx];
  },

  softDelete(id) {
    this.update(id, { status: 'deleted', transactionStatus: 'cancelled' });
  },
};
