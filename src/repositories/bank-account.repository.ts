import { Decimal } from '@/lib/decimal';
import type { BankAccount, BalanceHistoryEntry } from '@/domain/models';
import type { BankAccountRepository } from './interfaces';
import { getDataState, setDataState, uid, nowIso } from './zustand-bridge';
import type { Bank } from '@/lib/types';

function toLegacyBank(account: BankAccount): Bank {
  return {
    id: account.id,
    bankCode: account.bankCode,
    bankName: account.bankName,
    accountHolder: account.accountName,
    accountNumber: account.accountNumber,
    balance: Decimal.toNumber(account.currentBalance),
    status: account.status === 'frozen' ? 'frozen' : account.status === 'inactive' ? 'inactive' : 'active',
    colorTag: account.colorTag,
    notes: account.notes,
    isFavorite: account.isFavorite,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}

function fromLegacyInput(input: Omit<Bank, 'id' | 'createdAt' | 'updatedAt'> & { accountType?: BankAccount['accountType']; currency?: BankAccount['currency'] }): Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt'> {
  const balance = Decimal.fromNumber(input.balance);
  return {
    bankCode: input.bankCode,
    bankName: input.bankName,
    accountName: input.accountHolder,
    accountNumber: input.accountNumber,
    accountType: input.accountType ?? 'savings',
    currency: input.currency ?? 'THB',
    openingBalance: balance,
    currentBalance: balance,
    availableBalance: input.status === 'frozen' ? '0.00' : balance,
    pendingBalance: '0.00',
    frozenBalance: input.status === 'frozen' ? balance : '0.00',
    isFavorite: input.isFavorite,
    colorTag: input.colorTag,
    notes: input.notes,
    status: input.status === 'frozen' ? 'frozen' : input.status === 'inactive' ? 'inactive' : 'active',
  };
}

function getAccounts(): BankAccount[] {
  const state = getDataState();
  return (state.bankAccounts ?? []).filter((a) => a.status !== 'deleted');
}

function syncLegacyBanks(accounts: BankAccount[]) {
  setDataState({ bankAccounts: accounts, banks: accounts.map(toLegacyBank) });
}

export const bankAccountRepository: BankAccountRepository = {
  findAll() {
    return getAccounts();
  },

  findActive() {
    return getAccounts().filter((a) => a.status === 'active');
  },

  findById(id: string) {
    return getAccounts().find((a) => a.id === id);
  },

  create(input) {
    const ts = nowIso();
    const account: BankAccount = {
      ...input,
      id: uid(),
      createdAt: ts,
      updatedAt: ts,
      status: input.status ?? 'active',
    };
    const accounts = [...getAccounts(), account];
    syncLegacyBanks(accounts);
    this.recordBalanceHistory({
      bankAccountId: account.id,
      balance: account.currentBalance,
      recordedAt: ts,
      source: 'manual',
    });
    return account;
  },

  update(id, data) {
    const accounts = getAccounts();
    const idx = accounts.findIndex((a) => a.id === id);
    if (idx === -1) return undefined;
    const updated: BankAccount = {
      ...accounts[idx],
      ...data,
      updatedAt: nowIso(),
    };
    accounts[idx] = updated;
    syncLegacyBanks(accounts);
    if (data.currentBalance !== undefined) {
      this.recordBalanceHistory({
        bankAccountId: id,
        balance: updated.currentBalance,
        recordedAt: updated.updatedAt,
        source: 'manual',
      });
    }
    return updated;
  },

  softDelete(id) {
    this.update(id, { status: 'deleted' });
  },

  toggleFavorite(id) {
    const account = this.findById(id);
    if (account) this.update(id, { isFavorite: !account.isFavorite });
  },

  getBalanceHistory(bankAccountId) {
    const state = getDataState();
    return (state.balanceHistory ?? []).filter((h) => h.bankAccountId === bankAccountId);
  },

  recordBalanceHistory(entry) {
    const history: BalanceHistoryEntry = { ...entry, id: uid() };
    const state = getDataState();
    setDataState({ balanceHistory: [...(state.balanceHistory ?? []), history] });
    return history;
  },

  /** Bridge: accept legacy Bank input from existing UI */
  createFromLegacy(input: Omit<Bank, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.create(fromLegacyInput(input));
  },

  updateFromLegacy(id: string, input: Partial<Omit<Bank, 'id' | 'createdAt' | 'updatedAt'>> & { accountType?: BankAccount['accountType']; currency?: BankAccount['currency'] }) {
    const patch: Partial<BankAccount> = {};
    if (input.bankCode !== undefined) patch.bankCode = input.bankCode;
    if (input.bankName !== undefined) patch.bankName = input.bankName;
    if (input.accountHolder !== undefined) patch.accountName = input.accountHolder;
    if (input.accountNumber !== undefined) patch.accountNumber = input.accountNumber;
    if (input.accountType !== undefined) patch.accountType = input.accountType;
    if (input.currency !== undefined) patch.currency = input.currency;
    if (input.balance !== undefined) {
      const bal = Decimal.fromNumber(input.balance);
      patch.currentBalance = bal;
      patch.availableBalance = input.status === 'frozen' ? '0.00' : bal;
      patch.frozenBalance = input.status === 'frozen' ? bal : '0.00';
    }
    if (input.status !== undefined) {
      patch.status = input.status === 'frozen' ? 'frozen' : input.status === 'inactive' ? 'inactive' : 'active';
    }
    if (input.colorTag !== undefined) patch.colorTag = input.colorTag;
    if (input.notes !== undefined) patch.notes = input.notes;
    if (input.isFavorite !== undefined) patch.isFavorite = input.isFavorite;
    return this.update(id, patch);
  },
};
