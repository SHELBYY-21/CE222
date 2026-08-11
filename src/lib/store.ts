import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  BankAccount as LegacyBankAccount,
  Expense,
  Agent,
  PageId,
  UsdtCalc,
  AppSettings,
  AppUser,
  Bank,
  Transaction as LegacyTransaction,
  DeadMoney as LegacyDeadMoney,
  Employee as LegacyEmployee,
  CalendarEvent,
  Task as LegacyTask,
  Notification as LegacyNotification,
} from './types';
import type { Transaction as DomainTransaction } from '@/domain/models';
import type {
  BankAccount,
  DeadMoney,
  Employee,
  Task,
  Notification,
  BalanceHistoryEntry,
} from '@/domain/models';
import { SCHEMA_VERSION } from '@/domain/migrations';
import {
  bankAccountRepository,
  deadMoneyRepository,
  taskRepository,
  notificationRepository,
  employeeRepository,
} from '@/repositories';
import { transactionService } from '@/services';
import { useRemoteData, getAuthToken, AUTH_FLAG_KEY } from '@/lib/api-client';
import * as remote from '@/lib/remote-actions';

export type AuthStage = 'landing' | 'login' | 'app';

interface AppState {
  schemaVersion: number;
  currentPage: PageId;
  setPage: (page: PageId) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  grokOpen: boolean;
  setGrokOpen: (open: boolean) => void;

  authStage: AuthStage;
  setAuthStage: (stage: AuthStage) => void;
  logout: () => void;

  // Domain entities (source of truth)
  bankAccounts: BankAccount[];
  domainTransactions: DomainTransaction[];
  domainDeadMonies: DeadMoney[];
  domainEmployees: Employee[];
  domainTasks: Task[];
  domainNotifications: Notification[];
  balanceHistory: BalanceHistoryEntry[];

  // Legacy compatibility mirrors (synced by repositories)
  accounts: LegacyBankAccount[];
  expenses: Expense[];
  agents: Agent[];
  usdtCalcs: UsdtCalc[];
  users: AppUser[];
  settings: AppSettings;
  banks: Bank[];
  transactions: LegacyTransaction[];
  deadMonies: LegacyDeadMoney[];
  employees: LegacyEmployee[];
  calendarEvents: CalendarEvent[];
  tasks: LegacyTask[];
  notifications: LegacyNotification[];

  // Bank account actions
  addBank: (bank: Omit<Bank, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateBank: (id: string, data: Partial<Bank>) => void;
  deleteBank: (id: string) => void;
  toggleFavoriteBank: (id: string) => void;

  // Transaction actions
  addTransaction: (t: Omit<LegacyTransaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, data: Partial<LegacyTransaction>) => void;
  deleteTransaction: (id: string) => void;

  // Dead money actions
  addDeadMoney: (dm: Omit<LegacyDeadMoney, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDeadMoney: (id: string, data: Partial<LegacyDeadMoney>) => void;
  deleteDeadMoney: (id: string) => void;
  archiveDeadMoney: (id: string) => void;

  // Employee actions
  addEmployee: (emp: Omit<LegacyEmployee, 'id' | 'createdAt'>) => void;
  updateEmployee: (id: string, data: Partial<LegacyEmployee>) => void;
  deleteEmployee: (id: string) => void;

  // Calendar actions
  addCalendarEvent: (ev: Omit<CalendarEvent, 'id' | 'createdAt'>) => void;
  updateCalendarEvent: (id: string, data: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (id: string) => void;

  // Task actions
  addTask: (task: Omit<LegacyTask, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, data: Partial<LegacyTask>) => void;
  deleteTask: (id: string) => void;

  // Notification actions
  addNotification: (n: Omit<LegacyNotification, 'id' | 'createdAt'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;

  // Legacy USDT actions
  addAccount: (account: Omit<LegacyBankAccount, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAccount: (id: string, data: Partial<LegacyBankAccount>) => void;
  deleteAccount: (id: string) => void;
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, data: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  addAgent: (name: string) => void;
  deleteAgent: (id: string) => void;
  addUsdtCalc: (calc: Omit<UsdtCalc, 'id' | 'createdAt'>) => void;
  deleteUsdtCalc: (id: string) => void;
  clearUsdtCalcs: () => void;
  addUser: (user: Omit<AppUser, 'id' | 'createdAt'>) => void;
  deleteUser: (id: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      schemaVersion: SCHEMA_VERSION,
      currentPage: 'dashboard',
      setPage: (page) => set({ currentPage: page }),
      searchQuery: '',
      setSearchQuery: (q) => set({ searchQuery: q }),
      grokOpen: false,
      setGrokOpen: (open) => set({ grokOpen: open }),

      authStage:
        typeof window !== 'undefined' && getAuthToken()
          ? 'app'
          : 'landing',
      setAuthStage: (stage) => {
        if (stage === 'app' && typeof window !== 'undefined') {
          sessionStorage.setItem(AUTH_FLAG_KEY, '1');
        }
        set({ authStage: stage });
      },
      logout: () => {
        if (typeof window !== 'undefined') {
          import('@/lib/api-client').then(({ logoutRemote, useRemoteData: remote }) => {
            if (remote()) logoutRemote().catch(() => undefined);
          });
          sessionStorage.removeItem(AUTH_FLAG_KEY);
        }
        set({ authStage: 'login', grokOpen: false });
      },

      bankAccounts: [],
      domainTransactions: [],
      domainDeadMonies: [],
      domainEmployees: [],
      domainTasks: [],
      domainNotifications: [],
      balanceHistory: [],

      accounts: [],
      expenses: [],
      agents: [],
      usdtCalcs: [],
      users: [],
      settings: {
        soundEnabled: true,
        telegramBotToken: '',
        telegramChatId: '',
        notificationThreshold: 5,
        theme: 'dark',
      },
      banks: [],
      transactions: [],
      deadMonies: [],
      employees: [],
      calendarEvents: [],
      tasks: [],
      notifications: [],

      addBank: (bank) => {
        if (useRemoteData()) {
          void remote.remoteMutation('Bank create', {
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
          return;
        }
        bankAccountRepository.createFromLegacy(bank);
      },
      updateBank: (id, data) => {
        if (useRemoteData()) {
          void remote.remoteMutation('Bank update', {
            collection: 'bank_accounts',
            action: 'update',
            id,
            data: {
              ...data,
              ...(data.accountHolder != null ? { accountName: data.accountHolder } : {}),
              ...(data.balance != null ? { currentBalance: data.balance } : {}),
            },
          });
          return;
        }
        bankAccountRepository.updateFromLegacy(id, data);
      },
      deleteBank: (id) => {
        if (useRemoteData()) {
          void remote.remoteMutation('Bank delete', {
            collection: 'bank_accounts',
            action: 'soft_delete',
            id,
          });
          return;
        }
        bankAccountRepository.softDelete(id);
      },
      toggleFavoriteBank: (id) => {
        if (useRemoteData()) {
          const bank = bankAccountRepository.findById(id);
          void remote.remoteMutation('Bank update', {
            collection: 'bank_accounts',
            action: 'update',
            id,
            data: { isFavorite: !(bank?.isFavorite ?? false) },
          });
          return;
        }
        bankAccountRepository.toggleFavorite(id);
      },

      addTransaction: (t) => {
        const payload = {
          type: t.type,
          category: t.category,
          description: t.description,
          amount: t.amount,
          currency: 'THB' as const,
          bankAccountId: t.bankId,
          date: t.date,
          notes: t.notes,
          attachmentUrl: t.attachmentUrl,
          transactionStatus: 'completed' as const,
        };
        if (useRemoteData()) {
          void remote.remoteMutation('Transaction create', {
            collection: 'transactions',
            action: 'create',
            data: payload,
          });
          return;
        }
        transactionService.create({
          ...payload,
          amount: String(t.amount),
          tags: [],
          paymentMethod: 'transfer',
          status: 'active',
        });
      },
      updateTransaction: (id, data) => {
        const patch: Partial<DomainTransaction> = {};
        if (data.type) patch.type = data.type;
        if (data.category) patch.category = data.category;
        if (data.description) patch.description = data.description;
        if (data.amount !== undefined) patch.amount = String(data.amount);
        if (data.bankId) patch.bankAccountId = data.bankId;
        if (data.date) patch.date = data.date;
        if (data.notes !== undefined) patch.notes = data.notes;
        if (data.attachmentUrl !== undefined) patch.attachmentUrl = data.attachmentUrl;
        if (useRemoteData()) {
          void remote.remoteMutation('Transaction update', {
            collection: 'transactions',
            action: 'update',
            id,
            data: patch,
          });
          return;
        }
        transactionService.update(id, patch);
      },
      deleteTransaction: (id) => {
        if (useRemoteData()) {
          void remote.remoteMutation('Transaction delete', {
            collection: 'transactions',
            action: 'soft_delete',
            id,
          });
          return;
        }
        transactionService.delete(id);
      },

      addDeadMoney: (dm) => {
        const payload = {
          platform: dm.platform,
          email: dm.email,
          password: dm.password,
          phone: dm.phone,
          owner: dm.owner,
          expectedAmount: dm.expectedAmount,
          expectedRelease: dm.expectedRelease,
          deadMoneyStatus: dm.status,
          notes: dm.notes,
          isArchived: dm.isArchived ?? false,
        };
        if (useRemoteData()) {
          void remote.remoteMutation('Dead money create', {
            collection: 'dead_money',
            action: 'create',
            data: payload,
          });
          return;
        }
        deadMoneyRepository.create({
          ...payload,
          expectedAmount: String(dm.expectedAmount),
          currency: 'THB',
          status: 'active',
        });
      },
      updateDeadMoney: (id, data) => {
        const patch: Partial<DeadMoney> = {};
        if (data.platform) patch.platform = data.platform;
        if (data.email) patch.email = data.email;
        if (data.password) patch.password = data.password;
        if (data.phone) patch.phone = data.phone;
        if (data.owner) patch.owner = data.owner;
        if (data.expectedAmount !== undefined) patch.expectedAmount = String(data.expectedAmount);
        if (data.expectedRelease) patch.expectedRelease = data.expectedRelease;
        if (data.status) patch.deadMoneyStatus = data.status;
        if (data.notes !== undefined) patch.notes = data.notes;
        if (useRemoteData()) {
          void remote.remoteMutation('Dead money update', {
            collection: 'dead_money',
            action: 'update',
            id,
            data: patch,
          });
          return;
        }
        deadMoneyRepository.update(id, patch);
      },
      deleteDeadMoney: (id) => {
        if (useRemoteData()) {
          void remote.remoteMutation('Dead money delete', {
            collection: 'dead_money',
            action: 'soft_delete',
            id,
          });
          return;
        }
        deadMoneyRepository.softDelete(id);
      },
      archiveDeadMoney: (id) => {
        if (useRemoteData()) {
          void remote.remoteMutation('Dead money archive', {
            collection: 'dead_money',
            action: 'update',
            id,
            data: { isArchived: true, deadMoneyStatus: 'released' },
          });
          return;
        }
        deadMoneyRepository.archive(id);
      },

      addEmployee: (emp) => {
        employeeRepository.create({
          name: emp.name,
          role: emp.role,
          department: emp.department,
          phone: emp.phone,
          email: emp.email,
          salary: String(emp.salary),
          currency: 'THB',
          avatarInitials: emp.avatarInitials,
          isOnline: emp.isOnline,
          notes: emp.notes,
          status: emp.status === 'on_leave' ? 'inactive' : emp.status,
        });
      },
      updateEmployee: (id, data) => {
        const patch: Partial<Employee> = {};
        if (data.name) patch.name = data.name;
        if (data.role) patch.role = data.role;
        if (data.department) patch.department = data.department;
        if (data.phone) patch.phone = data.phone;
        if (data.email) patch.email = data.email;
        if (data.salary !== undefined) patch.salary = String(data.salary);
        if (data.avatarInitials) patch.avatarInitials = data.avatarInitials;
        if (data.isOnline !== undefined) patch.isOnline = data.isOnline;
        if (data.notes !== undefined) patch.notes = data.notes;
        if (data.status) patch.status = data.status === 'on_leave' ? 'inactive' : data.status;
        employeeRepository.update(id, patch);
      },
      deleteEmployee: (id) => { employeeRepository.softDelete(id); },

      addCalendarEvent: (ev) =>
        set((state) => ({
          calendarEvents: [...state.calendarEvents, { ...ev, id: uid(), createdAt: new Date().toISOString() }],
        })),
      updateCalendarEvent: (id, data) =>
        set((state) => ({
          calendarEvents: state.calendarEvents.map((e) => (e.id === id ? { ...e, ...data } : e)),
        })),
      deleteCalendarEvent: (id) =>
        set((state) => ({ calendarEvents: state.calendarEvents.filter((e) => e.id !== id) })),

      addTask: (task) => {
        const payload = {
          title: task.title,
          description: task.description,
          priority: task.priority,
          taskStatus: task.status,
          dueDate: task.dueDate,
          assignee: task.assignee,
        };
        if (useRemoteData()) {
          void remote.remoteMutation('Task create', {
            collection: 'tasks',
            action: 'create',
            data: payload,
          });
          return;
        }
        taskRepository.create({ ...payload, status: 'active' });
      },
      updateTask: (id, data) => {
        const patch: Partial<Task> = {};
        if (data.title) patch.title = data.title;
        if (data.description !== undefined) patch.description = data.description;
        if (data.priority) patch.priority = data.priority;
        if (data.status) patch.taskStatus = data.status;
        if (data.dueDate !== undefined) patch.dueDate = data.dueDate;
        if (data.assignee !== undefined) patch.assignee = data.assignee;
        if (useRemoteData()) {
          void remote.remoteMutation('Task update', {
            collection: 'tasks',
            action: 'update',
            id,
            data: patch,
          });
          return;
        }
        taskRepository.update(id, patch);
      },
      deleteTask: (id) => {
        if (useRemoteData()) {
          void remote.remoteMutation('Task delete', {
            collection: 'tasks',
            action: 'soft_delete',
            id,
          });
          return;
        }
        taskRepository.softDelete(id);
      },

      addNotification: (n) => {
        notificationRepository.create({
          title: n.title,
          message: n.message,
          notificationType: n.type,
          isRead: false,
          status: 'active',
        });
      },
      markNotificationRead: (id) => { notificationRepository.markRead(id); },
      markAllNotificationsRead: () => { notificationRepository.markAllRead(); },
      deleteNotification: (id) => { notificationRepository.softDelete(id); },

      addAccount: (account) =>
        set((state) => ({
          accounts: [...state.accounts, { ...account, id: uid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }],
        })),
      updateAccount: (id, data) =>
        set((state) => ({
          accounts: state.accounts.map((a) => (a.id === id ? { ...a, ...data, updatedAt: new Date().toISOString() } : a)),
        })),
      deleteAccount: (id) =>
        set((state) => ({ accounts: state.accounts.filter((a) => a.id !== id) })),

      addExpense: (expense) =>
        set((state) => ({
          expenses: [...state.expenses, { ...expense, id: uid(), createdAt: new Date().toISOString() }],
        })),
      updateExpense: (id, data) =>
        set((state) => ({
          expenses: state.expenses.map((e) => (e.id === id ? { ...e, ...data } : e)),
        })),
      deleteExpense: (id) =>
        set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) })),

      addAgent: (name) =>
        set((state) => ({
          agents: [...state.agents, { id: uid(), name, createdAt: new Date().toISOString() }],
        })),
      deleteAgent: (id) =>
        set((state) => ({ agents: state.agents.filter((a) => a.id !== id) })),

      addUsdtCalc: (calc) =>
        set((state) => ({
          usdtCalcs: [{ ...calc, id: uid(), createdAt: new Date().toISOString() }, ...state.usdtCalcs].slice(0, 100),
        })),
      deleteUsdtCalc: (id) =>
        set((state) => ({ usdtCalcs: state.usdtCalcs.filter((c) => c.id !== id) })),
      clearUsdtCalcs: () => set({ usdtCalcs: [] }),

      addUser: (user) =>
        set((state) => ({
          users: [...state.users, { ...user, id: uid(), createdAt: new Date().toISOString() }],
        })),
      deleteUser: (id) =>
        set((state) => ({ users: state.users.filter((u) => u.id !== id) })),

      updateSettings: (newSettings) =>
        set((state) => ({ settings: { ...state.settings, ...newSettings } })),
    }),
    {
      name: 'ce-empire-data',
      version: SCHEMA_VERSION,
      migrate: (persisted) => persisted as AppState,
      partialize: (state) => {
        const base = {
          schemaVersion: state.schemaVersion,
          users: state.users,
          settings: state.settings,
          calendarEvents: state.calendarEvents,
          notifications: state.notifications,
        };
        // Remote mode: server is source of truth for financial entities.
        // Local mode: persist financial entities for offline/dev continuity.
        if (!useRemoteData()) {
          return {
            ...base,
            bankAccounts: state.bankAccounts,
            domainTransactions: state.domainTransactions,
            domainDeadMonies: state.domainDeadMonies,
            domainTasks: state.domainTasks,
            balanceHistory: state.balanceHistory,
            banks: state.banks,
            transactions: state.transactions,
            deadMonies: state.deadMonies,
            tasks: state.tasks,
          };
        }
        return base;
      },
    }
  )
);
