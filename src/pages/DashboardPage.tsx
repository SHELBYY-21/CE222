import { useStore } from '@/lib/store';
import { useCountUp } from '@/hooks/useCountUp';
import { money, formatDate } from '@/lib/format';
import { getBankByCode } from '@/lib/banks';
import { cn } from '@/lib/utils';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock,
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ArrowRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useMemo } from 'react';
import type { TransactionType } from '@/lib/types';

const TYPE_COLORS: Record<TransactionType, string> = {
  income: '#2BEA9A',
  expense: '#FF5C7A',
  transfer: '#00D4FF',
  investment: '#7B6DFF',
  salary: '#2BEA9A',
  commission: '#FFD36A',
  refund: '#2BEA9A',
};

function MetricCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string;
  value: number;
  icon: typeof TrendingUp;
  color: string;
  sub?: string;
}) {
  const displayed = useCountUp(value, 1000);
  return (
    <div
      className="glass rounded-[24px] p-5 flex flex-col gap-2"
      style={{ boxShadow: `0 0 20px ${color}18, inset 0 1px 0 ${color}18` }}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#8FA6C8] font-medium uppercase tracking-wide">{label}</p>
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ background: `${color}18` }}
        >
          <Icon size={16} style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-bold font-mono text-white">
        ฿{money(displayed)}
      </p>
      {sub && <p className="text-[11px] text-[#8FA6C8]">{sub}</p>}
    </div>
  );
}

function QuickAction({ label, icon: Icon, onClick, color }: { label: string; icon: typeof Plus; onClick: () => void; color: string }) {
  return (
    <button
      onClick={onClick}
      className="glass rounded-2xl p-4 flex flex-col items-center gap-2 hover:scale-[1.03] active:scale-95 transition-transform border border-transparent hover:border-[#00D4FF]/20"
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <span className="text-[11px] text-[#8FA6C8] font-medium">{label}</span>
    </button>
  );
}

export default function DashboardPage() {
  const { transactions, banks, setPage, addTransaction, addBank } = useStore();

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyTxns = useMemo(() =>
    transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }),
    [transactions, currentMonth, currentYear]
  );

  const totalIncome = useMemo(() =>
    monthlyTxns
      .filter((t) => ['income', 'salary', 'commission', 'refund'].includes(t.type))
      .reduce((s, t) => s + t.amount, 0),
    [monthlyTxns]
  );

  const totalExpenses = useMemo(() =>
    monthlyTxns
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0),
    [monthlyTxns]
  );

  const totalBalance = useMemo(() =>
    banks.reduce((s, b) => s + b.balance, 0),
    [banks]
  );

  const profit = totalIncome - totalExpenses;

  const pending = useMemo(() =>
    transactions
      .filter((t) => {
        const d = new Date(t.date);
        return d > now;
      })
      .reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  // Build chart data (last 6 months)
  const chartData = useMemo(() => {
    const months: { name: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const mn = d.getMonth();
      const yr = d.getFullYear();
      const txns = transactions.filter((t) => {
        const td = new Date(t.date);
        return td.getMonth() === mn && td.getFullYear() === yr;
      });
      months.push({
        name: d.toLocaleDateString('th-TH', { month: 'short' }),
        income: txns.filter((t) => ['income', 'salary', 'commission', 'refund'].includes(t.type)).reduce((s, t) => s + t.amount, 0),
        expense: txns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      });
    }
    return months;
  }, [transactions, currentMonth, currentYear]);

  const recentTxns = useMemo(() => [...transactions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5), [transactions]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">
            Dashboard
          </h2>
          <p className="text-sm text-[#8FA6C8]">
            {now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={() => setPage('transactions')}
          className="flex items-center gap-1.5 text-xs text-[#00D4FF] hover:text-white transition-colors font-medium"
        >
          ดูทั้งหมด <ArrowRight size={14} />
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard label="ยอดคงเหลือรวม" value={totalBalance} icon={Landmark} color="#00D4FF" sub={`${banks.length} บัญชี`} />
        <MetricCard label="รายรับเดือนนี้" value={totalIncome} icon={TrendingUp} color="#2BEA9A" sub="เดือนปัจจุบัน" />
        <MetricCard label="รายจ่ายเดือนนี้" value={totalExpenses} icon={TrendingDown} color="#FF5C7A" sub="เดือนปัจจุบัน" />
        <MetricCard label="กำไรสุทธิ" value={profit} icon={DollarSign} color={profit >= 0 ? '#FFD36A' : '#FF5C7A'} sub="Income − Expense" />
      </div>

      {/* Cash Flow Chart */}
      <div className="glass rounded-[24px] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Cash Flow (6 เดือนล่าสุด)</h3>
          <div className="flex items-center gap-3 text-xs text-[#8FA6C8]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#2BEA9A]" />รายรับ</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#FF5C7A]" />รายจ่าย</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2BEA9A" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#2BEA9A" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF5C7A" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#FF5C7A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="name" tick={{ fill: '#8FA6C8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8FA6C8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `฿${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: '#1A1F26', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, fontSize: 12 }}
              labelStyle={{ color: '#fff' }}
              formatter={(v: number) => [`฿${money(v)}`, '']}
            />
            <Area type="monotone" dataKey="income" stroke="#2BEA9A" strokeWidth={2} fill="url(#incomeGrad)" />
            <Area type="monotone" dataKey="expense" stroke="#FF5C7A" strokeWidth={2} fill="url(#expenseGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Transactions */}
        <div className="glass rounded-[24px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">รายการล่าสุด</h3>
            <button
              onClick={() => setPage('transactions')}
              className="text-xs text-[#00D4FF] hover:text-white transition-colors flex items-center gap-1"
            >
              ดูทั้งหมด <ArrowRight size={12} />
            </button>
          </div>
          {recentTxns.length === 0 ? (
            <div className="text-center py-8 text-[#8FA6C8] text-sm">
              <Clock size={32} className="mx-auto mb-2 opacity-30" />
              ยังไม่มีรายการ
            </div>
          ) : (
            <div className="space-y-2">
              {recentTxns.map((t) => {
                const isIncome = ['income', 'salary', 'commission', 'refund'].includes(t.type);
                const color = TYPE_COLORS[t.type] ?? '#8FA6C8';
                const bank = banks.find((b) => b.id === t.bankId);
                const bankInfo = bank ? getBankByCode(bank.bankCode) : null;
                return (
                  <div key={t.id} className="flex items-center gap-3 py-2 border-b border-[rgba(255,255,255,0.05)] last:border-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${color}18` }}
                    >
                      {isIncome
                        ? <ArrowUpRight size={16} style={{ color }} />
                        : <ArrowDownRight size={16} style={{ color }} />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate">{t.description}</p>
                      <p className="text-[11px] text-[#8FA6C8]">
                        {bankInfo?.name ?? 'ไม่ระบุ'} · {formatDate(t.date)}
                      </p>
                    </div>
                    <p className={cn('text-sm font-mono font-semibold shrink-0', isIncome ? 'text-[#2BEA9A]' : 'text-[#FF5C7A]')}>
                      {isIncome ? '+' : '-'}฿{money(t.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions + Bank summary */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <div className="glass rounded-[24px] p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-4 gap-2">
              <QuickAction label="เพิ่มธนาคาร" icon={Landmark} color="#00D4FF" onClick={() => setPage('banks')} />
              <QuickAction label="โอนเงิน" icon={ArrowRight} color="#7B6DFF" onClick={() => setPage('transactions')} />
              <QuickAction label="รายรับ" icon={TrendingUp} color="#2BEA9A" onClick={() => setPage('income')} />
              <QuickAction label="รายจ่าย" icon={TrendingDown} color="#FF5C7A" onClick={() => setPage('banking-expenses')} />
            </div>
          </div>

          {/* Top Banks */}
          <div className="glass rounded-[24px] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">บัญชีธนาคาร</h3>
              <button onClick={() => setPage('banks')} className="text-xs text-[#00D4FF] hover:text-white transition-colors flex items-center gap-1">
                ทั้งหมด <ArrowRight size={12} />
              </button>
            </div>
            {banks.length === 0 ? (
              <div className="text-center py-6 text-[#8FA6C8] text-sm">
                <Landmark size={28} className="mx-auto mb-2 opacity-30" />
                ยังไม่มีบัญชีธนาคาร
              </div>
            ) : (
              <div className="space-y-2">
                {banks.slice(0, 4).map((bank) => {
                  const info = getBankByCode(bank.bankCode);
                  return (
                    <div key={bank.id} className="flex items-center gap-3">
                      {info?.icon ? (
                        <img src={info.icon} alt={info.nameEN} className="w-7 h-7 rounded-lg object-contain bg-white/10 p-0.5" crossOrigin="anonymous" />
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-[#1E2730] flex items-center justify-center">
                          <Landmark size={13} className="text-[#8FA6C8]" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white font-medium truncate">{bank.bankName}</p>
                        <p className="text-[10px] text-[#8FA6C8]">{bank.accountHolder}</p>
                      </div>
                      <p className="text-xs font-mono text-[#00D4FF] font-semibold">฿{money(bank.balance)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
