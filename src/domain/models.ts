// ─── CE Empire OS Domain Models ───────────────────────────────────────────────

export type Currency = 'THB' | 'USD' | 'USDT';

export type EntityStatus = 'active' | 'inactive' | 'frozen' | 'deleted' | 'archived';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: EntityStatus;
}

export interface User extends BaseEntity {
  username: string;
  passwordHash: string;
  displayName: string;
  phone: string;
  email?: string;
}

export type BankAccountType = 'savings' | 'checking' | 'business' | 'investment' | 'usdt';

/** Bank institution reference (catalog-backed) */
export interface BankInstitution {
  bankCode: string;
  name: string;
}

/** Bank account — primary financial account entity */
export interface BankAccount extends BaseEntity {
  bankCode: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  accountType: BankAccountType;
  currency: Currency;
  openingBalance: string;
  currentBalance: string;
  availableBalance: string;
  pendingBalance: string;
  frozenBalance: string;
  isFavorite: boolean;
  colorTag: string;
  notes: string;
  lastSyncAt?: string;
}

export type TransactionType =
  | 'income'
  | 'expense'
  | 'transfer'
  | 'investment'
  | 'salary'
  | 'loan'
  | 'refund'
  | 'recurring'
  | 'commission';

export type TransactionStatus = 'pending' | 'completed' | 'cancelled' | 'failed';

export type PaymentMethod = 'transfer' | 'cash' | 'card' | 'promptpay' | 'usdt' | 'other';

export interface Transaction extends BaseEntity {
  type: TransactionType;
  category: string;
  description: string;
  amount: string;
  currency: Currency;
  exchangeRate?: string;
  bankAccountId: string;
  toBankAccountId?: string;
  date: string;
  tags: string[];
  reference?: string;
  attachmentUrl?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdBy?: string;
  approvedBy?: string;
  transactionStatus: TransactionStatus;
}

export interface Income extends Omit<Transaction, 'type'> {
  type: 'income' | 'salary' | 'commission' | 'refund';
}

export interface Expense extends Omit<Transaction, 'type'> {
  type: 'expense';
}

export type DeadMoneyStatus =
  | 'waiting_verification'
  | 'waiting_unlock'
  | 'waiting_update'
  | 'released'
  | 'cancelled';

export interface DeadMoney extends BaseEntity {
  platform: string;
  email: string;
  password: string;
  phone: string;
  owner: string;
  expectedAmount: string;
  currency: Currency;
  expectedRelease: string;
  deadMoneyStatus: DeadMoneyStatus;
  notes: string;
  isArchived: boolean;
}

export interface Employee extends BaseEntity {
  name: string;
  role: string;
  department: string;
  phone: string;
  email: string;
  salary: string;
  currency: Currency;
  avatarInitials: string;
  isOnline: boolean;
  notes: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'cancelled';

export interface Task extends BaseEntity {
  title: string;
  description: string;
  priority: TaskPriority;
  taskStatus: TaskStatus;
  dueDate?: string;
  assignee?: string;
}

export interface Automation extends BaseEntity {
  name: string;
  trigger: string;
  action: string;
  isEnabled: boolean;
  lastRunAt?: string;
}

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification extends BaseEntity {
  title: string;
  message: string;
  notificationType: NotificationType;
  isRead: boolean;
}

export type ReportType = 'financial' | 'cashflow' | 'profit_loss' | 'bank_summary' | 'custom';

export interface Report extends BaseEntity {
  title: string;
  reportType: ReportType;
  dateFrom: string;
  dateTo: string;
  data: Record<string, unknown>;
}

export type AuditAction = 'create' | 'update' | 'delete' | 'login' | 'export';

export interface AuditLog extends BaseEntity {
  entityType: string;
  entityId: string;
  action: AuditAction;
  actorId?: string;
  details: string;
}

export interface BalanceHistoryEntry {
  id: string;
  bankAccountId: string;
  balance: string;
  recordedAt: string;
  source: 'manual' | 'transaction' | 'sync';
}

export const INCOME_TYPES: TransactionType[] = ['income', 'salary', 'commission', 'refund'];
export const EXPENSE_TYPES: TransactionType[] = ['expense', 'loan'];
