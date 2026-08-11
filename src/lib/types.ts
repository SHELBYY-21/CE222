// ─── Original USDT Arbitrage types ────────────────────────────────────────────

export interface BankAccount {
  id: string;
  bankCode: string;
  accountNo: string;
  firstName: string;
  lastName: string;
  linkedPhone: string;
  pin: string;
  paidAmount: number;
  dueAmount: number;
  virtual1?: VirtualCard;
  virtual2?: VirtualCard;
  walletAccounts?: string[];
  thumbImage?: string;
  cardImage?: string;
  isDormant?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VirtualCard {
  number: string;
  expire: string;
  cvc: string;
}

export interface Expense {
  id: string;
  accountId?: string;
  agentId?: string;
  description: string;
  amount: number;
  type: 'paid' | 'pending';
  category?: string;
  note?: string;
  slipImage?: string;
  createdAt: string;
}

export interface Agent {
  id: string;
  name: string;
  createdAt: string;
}

export interface UsdtCalc {
  id: string;
  thb: number;
  usd: number;
  sellRate: number;
  costPerUsd: number;
  sellTotal: number;
  profit: number;
  profitPercent: number;
  createdAt: string;
}

export interface AppUser {
  id: string;
  username: string;
  /** SHA-256 hex digest of the password — never store plaintext. */
  passwordHash: string;
  aka: string;
  tel: string;
  createdAt: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  telegramBotToken: string;
  telegramChatId: string;
  notificationThreshold: number;
  theme: 'dark' | 'light';
}

// ─── CE Empire Banking OS types ────────────────────────────────────────────────

/** Bank/account for the Banking OS */
export interface Bank {
  id: string;
  bankCode: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  balance: number;
  status: 'active' | 'inactive' | 'frozen';
  colorTag: string;
  notes: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType =
  | 'income'
  | 'expense'
  | 'transfer'
  | 'investment'
  | 'salary'
  | 'loan'
  | 'commission'
  | 'refund'
  | 'recurring';

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  description: string;
  amount: number;
  bankId: string;
  date: string;
  notes?: string;
  attachmentUrl?: string;
  createdAt: string;
}

export type DeadMoneyStatus =
  | 'waiting_verification'
  | 'waiting_unlock'
  | 'waiting_update';

export interface DeadMoney {
  id: string;
  platform: string;
  email: string;
  password: string;
  phone: string;
  owner: string;
  expectedAmount: number;
  expectedRelease: string;
  status: DeadMoneyStatus;
  notes: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  phone: string;
  email: string;
  salary: number;
  status: 'active' | 'inactive' | 'on_leave';
  avatarInitials: string;
  isOnline: boolean;
  notes: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'payment' | 'income' | 'meeting' | 'deadline' | 'reminder';
  amount?: number;
  notes: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in_progress' | 'done';
  dueDate?: string;
  assignee?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
}

export type PageId =
  // Original pages
  | 'dashboard'
  | 'accounts'
  | 'expenses'
  | 'agents'
  | 'status'
  | 'proof'
  | 'usdt-calc'
  | 'bulk-calc'
  | 'settings'
  | 'risk-analysis'
  // CE Empire Banking OS pages
  | 'banks'
  | 'transactions'
  | 'income'
  | 'banking-expenses'
  | 'employees'
  | 'dead-money'
  | 'reports'
  | 'calendar'
  | 'notifications'
  | 'tasks';
