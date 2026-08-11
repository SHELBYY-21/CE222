import { Decimal } from '@/lib/decimal';
import { INCOME_TYPES, EXPENSE_TYPES } from '@/domain/models';
import { bankAccountService } from './financial.service';
import { transactionService } from './financial.service';
import { deadMoneyRepository } from '@/repositories/dead-money.repository';
import { taskRepository } from '@/repositories/task.repository';

export interface DashboardMetrics {
  totalBalance: string;
  availableBalance: string;
  monthlyIncome: string;
  monthlyExpenses: string;
  profit: string;
  deadMoneyTotal: string;
  activeBanks: number;
  pendingTasks: number;
  hasData: boolean;
}

export interface CashFlowPoint {
  name: string;
  income: number;
  expense: number;
}

export interface FinancialHealth {
  score: number;
  label: string;
  savingsRate: number;
  expenseRatio: number;
  hasData: boolean;
}

function getMonthRange(year: number, month: number) {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0, 23, 59, 59);
  return { start, end };
}

export const dashboardService = {
  getMetrics(referenceDate = new Date()): DashboardMetrics {
    const month = referenceDate.getMonth();
    const year = referenceDate.getFullYear();
    const { start, end } = getMonthRange(year, month);

    const transactions = transactionService.list().filter((t) => {
      const d = new Date(t.date);
      return d >= start && d <= end && t.transactionStatus === 'completed';
    });

    const monthlyIncome = Decimal.sum(
      transactions.filter((t) => INCOME_TYPES.includes(t.type)).map((t) => t.amount)
    );
    const monthlyExpenses = Decimal.sum(
      transactions.filter((t) => EXPENSE_TYPES.includes(t.type)).map((t) => t.amount)
    );

    const deadMoneyItems = deadMoneyRepository.findActive();
    const deadMoneyTotal = Decimal.sum(deadMoneyItems.map((d) => d.expectedAmount));

    const totalBalance = bankAccountService.getTotalBalance();
    const availableBalance = bankAccountService.getAvailableBalance();
    const activeBanks = bankAccountService.getActiveBankCount();
    const pendingTasks = taskRepository.findPending().length;

    const hasData =
      bankAccountService.list().length > 0 ||
      transactionService.list().length > 0 ||
      deadMoneyItems.length > 0;

    return {
      totalBalance,
      availableBalance,
      monthlyIncome,
      monthlyExpenses,
      profit: Decimal.subtract(monthlyIncome, monthlyExpenses),
      deadMoneyTotal,
      activeBanks,
      pendingTasks,
      hasData,
    };
  },

  getCashFlow(months = 6, referenceDate = new Date()): CashFlowPoint[] {
    const points: CashFlowPoint[] = [];
    const month = referenceDate.getMonth();
    const year = referenceDate.getFullYear();

    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(year, month - i, 1);
      const mn = d.getMonth();
      const yr = d.getFullYear();
      const { start, end } = getMonthRange(yr, mn);

      const txns = transactionService.list().filter((t) => {
        const td = new Date(t.date);
        return td >= start && td <= end && t.transactionStatus === 'completed';
      });

      points.push({
        name: d.toLocaleDateString('th-TH', { month: 'short' }),
        income: Decimal.toNumber(
          Decimal.sum(txns.filter((t) => INCOME_TYPES.includes(t.type)).map((t) => t.amount))
        ),
        expense: Decimal.toNumber(
          Decimal.sum(txns.filter((t) => EXPENSE_TYPES.includes(t.type)).map((t) => t.amount))
        ),
      });
    }

    return points;
  },

  getFinancialHealth(referenceDate = new Date()): FinancialHealth {
    const metrics = this.getMetrics(referenceDate);
    const income = Decimal.toNumber(metrics.monthlyIncome);
    const expenses = Decimal.toNumber(metrics.monthlyExpenses);

    if (income === 0 && expenses === 0) {
      return { score: 0, label: 'ไม่มีข้อมูล', savingsRate: 0, expenseRatio: 0, hasData: false };
    }

    const profit = income - expenses;
    const savingsRate = income > 0 ? (profit / income) * 100 : 0;
    const expenseRatio = income > 0 ? (expenses / income) * 100 : 100;

    let score = 50;
    if (savingsRate >= 30) score = 90;
    else if (savingsRate >= 15) score = 75;
    else if (savingsRate >= 0) score = 60;
    else score = 35;

    const label =
      score >= 80 ? 'ดีเยี่ยม' : score >= 60 ? 'ปานกลาง' : score >= 40 ? 'ต้องปรับปรุง' : 'วิกฤต';

    return {
      score,
      label,
      savingsRate: Math.round(savingsRate * 10) / 10,
      expenseRatio: Math.round(expenseRatio * 10) / 10,
      hasData: true,
    };
  },

  getIntelligenceInsights(referenceDate = new Date()): string[] {
    const metrics = this.getMetrics(referenceDate);
    const health = this.getFinancialHealth(referenceDate);
    const insights: string[] = [];

    if (!metrics.hasData) {
      return ['เริ่มต้นด้วยการเพิ่มบัญชีธนาคารและบันทึกรายการเพื่อรับ CE Intelligence'];
    }

    if (Decimal.compare(metrics.profit, '0') < 0) {
      insights.push(`รายจ่ายเกินรายรับ ฿${Decimal.toFixed(Decimal.subtract(metrics.monthlyExpenses, metrics.monthlyIncome))} ในเดือนนี้`);
    } else if (Decimal.isPositive(metrics.profit)) {
      insights.push(`กำไรสุทธิเดือนนี้ ฿${Decimal.toFixed(metrics.profit)} — อัตราการออม ${health.savingsRate}%`);
    }

    if (metrics.pendingTasks > 0) {
      insights.push(`มี ${metrics.pendingTasks} งานที่รอดำเนินการ`);
    }

    if (Decimal.isPositive(metrics.deadMoneyTotal)) {
      insights.push(`Dead Money ค้างอยู่ ฿${Decimal.toFixed(metrics.deadMoneyTotal)}`);
    }

    if (metrics.activeBanks === 0) {
      insights.push('ยังไม่มีบัญชีธนาคารที่ใช้งาน — เพิ่มบัญชีเพื่อติดตามยอดเงิน');
    }

    return insights;
  },
};
