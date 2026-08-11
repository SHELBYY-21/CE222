import { Decimal } from '@/lib/decimal';
import { INCOME_TYPES, EXPENSE_TYPES } from '@/domain/models';
import { transactionService } from './financial.service';
import { bankAccountService } from './financial.service';
import { deadMoneyService } from './dead-money.service';

export const reportService = {
  generateFinancialSummary(dateFrom: string, dateTo: string) {
    const txns = transactionService.search({ dateFrom, dateTo, status: 'completed' });
    const income = Decimal.sum(txns.filter((t) => INCOME_TYPES.includes(t.type)).map((t) => t.amount));
    const expenses = Decimal.sum(txns.filter((t) => EXPENSE_TYPES.includes(t.type)).map((t) => t.amount));

    return {
      dateFrom,
      dateTo,
      totalIncome: income,
      totalExpenses: expenses,
      netProfit: Decimal.subtract(income, expenses),
      transactionCount: txns.length,
      generatedAt: new Date().toISOString(),
    };
  },

  generateBankSummary() {
    const accounts = bankAccountService.listActive();
    return {
      totalBalance: bankAccountService.getTotalBalance(),
      availableBalance: bankAccountService.getAvailableBalance(),
      accountCount: accounts.length,
      accounts: accounts.map((a) => ({
        id: a.id,
        bankName: a.bankName,
        accountName: a.accountName,
        balance: a.currentBalance,
        currency: a.currency,
      })),
      generatedAt: new Date().toISOString(),
    };
  },

  generateDeadMoneySummary() {
    const items = deadMoneyService.list();
    return {
      totalExpected: deadMoneyService.getTotalExpected(),
      itemCount: items.length,
      byStatus: {
        waiting_verification: items.filter((i) => i.deadMoneyStatus === 'waiting_verification').length,
        waiting_unlock: items.filter((i) => i.deadMoneyStatus === 'waiting_unlock').length,
        waiting_update: items.filter((i) => i.deadMoneyStatus === 'waiting_update').length,
      },
      generatedAt: new Date().toISOString(),
    };
  },
};

export const usdtService = {
  calculateProfit(sellRate: number, buyRate: number, usdtAmount: number) {
    const profit = Decimal.usdtProfit(sellRate, buyRate, usdtAmount);
    const sellTotal = Decimal.multiply(sellRate, usdtAmount);
    const costTotal = Decimal.multiply(buyRate, usdtAmount);
    const profitNum = Decimal.toNumber(profit);
    const costNum = Decimal.toNumber(costTotal);

    return {
      thb: Decimal.toNumber(sellTotal),
      usd: usdtAmount,
      sellRate,
      costPerUsd: buyRate,
      sellTotal: Decimal.toNumber(sellTotal),
      profit: profitNum,
      profitPercent: costNum > 0 ? (profitNum / costNum) * 100 : 0,
    };
  },
};
