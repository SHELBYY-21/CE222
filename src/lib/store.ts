import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  BankAccount,
  Expense,
  Agent,
  PageId,
  UsdtCalc,
  AppSettings,
  AppUser,
  Bank,
  Transaction,
  DeadMoney,
  Employee,
  CalendarEvent,
  Task,
  Notification,
} from './types';

export type AuthStage = 'landing' | 'login' | 'app';
const AUTH_KEY = 'ce-empire-auth';

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface AppState {
  currentPage: PageId;
  setPage: (page: PageId) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  grokOpen: boolean;
  setGrokOpen: (open: boolean) => void;

  // Auth
  authStage: AuthStage;
  setAuthStage: (stage: AuthStage) => void;
  logout: () => void;

  // ─── Original USDT Arbitrage data ──────────────────────────────────
  accounts: BankAccount[];
  addAccount: (account: Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAccount: (id: string, data: Partial<BankAccount>) => void;
  deleteAccount: (id: string) => void;

  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, data: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;

  agents: Agent[];
  addAgent: (name: string) => void;
  deleteAgent: (id: string) => void;

  usdtCalcs: UsdtCalc[];
  addUsdtCalc: (calc: Omit<UsdtCalc, 'id' | 'createdAt'>) => void;
  deleteUsdtCalc: (id: string) => void;
  clearUsdtCalcs: () => void;

  users: AppUser[];
  addUser: (user: Omit<AppUser, 'id' | 'createdAt'>) => void;
  deleteUser: (id: string) => void;

  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;

  // ─── CE Empire Banking OS data ──────────────────────────────────────
  banks: Bank[];
  addBank: (bank: Omit<Bank, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateBank: (id: string, data: Partial<Bank>) => void;
  deleteBank: (id: string) => void;
  toggleFavoriteBank: (id: string) => void;

  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, data: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  deadMonies: DeadMoney[];
  addDeadMoney: (dm: Omit<DeadMoney, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDeadMoney: (id: string, data: Partial<DeadMoney>) => void;
  deleteDeadMoney: (id: string) => void;
  archiveDeadMoney: (id: string) => void;

  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id' | 'createdAt'>) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  calendarEvents: CalendarEvent[];
  addCalendarEvent: (ev: Omit<CalendarEvent, 'id' | 'createdAt'>) => void;
  updateCalendarEvent: (id: string, data: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (id: string) => void;

  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, data: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'createdAt'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      currentPage: 'dashboard',
      setPage: (page) => set({ currentPage: page }),
      searchQuery: '',
      setSearchQuery: (q) => set({ searchQuery: q }),
      grokOpen: false,
      setGrokOpen: (open) => set({ grokOpen: open }),

      authStage:
        typeof window !== 'undefined' && sessionStorage.getItem(AUTH_KEY) === '1'
          ? 'app'
          : 'landing',
      setAuthStage: (stage) => set({ authStage: stage }),
      logout: () => {
        if (typeof window !== 'undefined') sessionStorage.removeItem(AUTH_KEY);
        set({ authStage: 'login', grokOpen: false });
      },

      // ─── Original USDT Arbitrage ──────────────────────────────────────
      accounts: [],
      addAccount: (account) =>
        set((state) => ({
          accounts: [...state.accounts, { ...account, id: uid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }],
        })),
      updateAccount: (id, data) =>
        set((state) => ({
          accounts: state.accounts.map((a) => a.id === id ? { ...a, ...data, updatedAt: new Date().toISOString() } : a),
        })),
      deleteAccount: (id) =>
        set((state) => ({ accounts: state.accounts.filter((a) => a.id !== id) })),

      expenses: [],
      addExpense: (expense) =>
        set((state) => ({
          expenses: [...state.expenses, { ...expense, id: uid(), createdAt: new Date().toISOString() }],
        })),
      updateExpense: (id, data) =>
        set((state) => ({
          expenses: state.expenses.map((e) => e.id === id ? { ...e, ...data } : e),
        })),
      deleteExpense: (id) =>
        set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) })),

      agents: [],
      addAgent: (name) =>
        set((state) => ({
          agents: [...state.agents, { id: uid(), name, createdAt: new Date().toISOString() }],
        })),
      deleteAgent: (id) =>
        set((state) => ({ agents: state.agents.filter((a) => a.id !== id) })),

      usdtCalcs: [],
      addUsdtCalc: (calc) =>
        set((state) => ({
          usdtCalcs: [{ ...calc, id: uid(), createdAt: new Date().toISOString() }, ...state.usdtCalcs].slice(0, 100),
        })),
      deleteUsdtCalc: (id) =>
        set((state) => ({ usdtCalcs: state.usdtCalcs.filter((c) => c.id !== id) })),
      clearUsdtCalcs: () => set({ usdtCalcs: [] }),

      users: [],
      addUser: (user) =>
        set((state) => ({
          users: [...state.users, { ...user, id: uid(), createdAt: new Date().toISOString() }],
        })),
      deleteUser: (id) =>
        set((state) => ({ users: state.users.filter((u) => u.id !== id) })),

      settings: {
        soundEnabled: true,
        telegramBotToken: '',
        telegramChatId: '',
        notificationThreshold: 5,
        theme: 'dark',
      },
      updateSettings: (newSettings) =>
        set((state) => ({ settings: { ...state.settings, ...newSettings } })),

      // ─── CE Empire Banking OS ──────────────────────────────────────────
      banks: [],
      addBank: (bank) =>
        set((state) => ({
          banks: [...state.banks, { ...bank, id: uid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }],
        })),
      updateBank: (id, data) =>
        set((state) => ({
          banks: state.banks.map((b) => b.id === id ? { ...b, ...data, updatedAt: new Date().toISOString() } : b),
        })),
      deleteBank: (id) =>
        set((state) => ({ banks: state.banks.filter((b) => b.id !== id) })),
      toggleFavoriteBank: (id) =>
        set((state) => ({
          banks: state.banks.map((b) => b.id === id ? { ...b, isFavorite: !b.isFavorite } : b),
        })),

      transactions: [],
      addTransaction: (t) =>
        set((state) => ({
          transactions: [{ ...t, id: uid(), createdAt: new Date().toISOString() }, ...state.transactions],
        })),
      updateTransaction: (id, data) =>
        set((state) => ({
          transactions: state.transactions.map((t) => t.id === id ? { ...t, ...data } : t),
        })),
      deleteTransaction: (id) =>
        set((state) => ({ transactions: state.transactions.filter((t) => t.id !== id) })),

      deadMonies: [],
      addDeadMoney: (dm) =>
        set((state) => ({
          deadMonies: [...state.deadMonies, { ...dm, id: uid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }],
        })),
      updateDeadMoney: (id, data) =>
        set((state) => ({
          deadMonies: state.deadMonies.map((d) => d.id === id ? { ...d, ...data, updatedAt: new Date().toISOString() } : d),
        })),
      deleteDeadMoney: (id) =>
        set((state) => ({ deadMonies: state.deadMonies.filter((d) => d.id !== id) })),
      archiveDeadMoney: (id) =>
        set((state) => ({
          deadMonies: state.deadMonies.map((d) => d.id === id ? { ...d, isArchived: true } : d),
        })),

      employees: [],
      addEmployee: (emp) =>
        set((state) => ({
          employees: [...state.employees, { ...emp, id: uid(), createdAt: new Date().toISOString() }],
        })),
      updateEmployee: (id, data) =>
        set((state) => ({
          employees: state.employees.map((e) => e.id === id ? { ...e, ...data } : e),
        })),
      deleteEmployee: (id) =>
        set((state) => ({ employees: state.employees.filter((e) => e.id !== id) })),

      calendarEvents: [],
      addCalendarEvent: (ev) =>
        set((state) => ({
          calendarEvents: [...state.calendarEvents, { ...ev, id: uid(), createdAt: new Date().toISOString() }],
        })),
      updateCalendarEvent: (id, data) =>
        set((state) => ({
          calendarEvents: state.calendarEvents.map((e) => e.id === id ? { ...e, ...data } : e),
        })),
      deleteCalendarEvent: (id) =>
        set((state) => ({ calendarEvents: state.calendarEvents.filter((e) => e.id !== id) })),

      tasks: [],
      addTask: (task) =>
        set((state) => ({
          tasks: [...state.tasks, { ...task, id: uid(), createdAt: new Date().toISOString() }],
        })),
      updateTask: (id, data) =>
        set((state) => ({
          tasks: state.tasks.map((t) => t.id === id ? { ...t, ...data } : t),
        })),
      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      notifications: [],
      addNotification: (n) =>
        set((state) => ({
          notifications: [{ ...n, id: uid(), createdAt: new Date().toISOString() }, ...state.notifications],
        })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) => n.id === id ? { ...n, isRead: true } : n),
        })),
      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        })),
      deleteNotification: (id) =>
        set((state) => ({ notifications: state.notifications.filter((n) => n.id !== id) })),
    }),
    {
      name: 'ce-empire-data',
      partialize: (state) => ({
        accounts: state.accounts,
        expenses: state.expenses,
        agents: state.agents,
        usdtCalcs: state.usdtCalcs,
        users: state.users,
        settings: state.settings,
        banks: state.banks,
        transactions: state.transactions,
        deadMonies: state.deadMonies,
        employees: state.employees,
        calendarEvents: state.calendarEvents,
        tasks: state.tasks,
        notifications: state.notifications,
      }),
    }
  )
);
