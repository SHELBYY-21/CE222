import { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { useCountUp } from '@/hooks/useCountUp';
import { money, formatDate } from '@/lib/format';
import { Decimal } from '@/lib/decimal';
import { getBankByCode } from '@/lib/banks';
import { dashboardService } from '@/services';
import { transactionService } from '@/services';
import { cn } from '@/lib/utils';
import { MetricCard, PageEmpty } from '@/components/patterns/PageState';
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
  Ghost,
  CheckSquare,
  Sparkles,
  Activity,
  Wallet,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { TransactionType } from '@/lib/types';

const TYPE_COLORS: Record<string, string> = {
  income: '#2BEA9A',
  expense: '#FF5C7A',
  transfer: '#00D4FF',
  investment: '#7B6DFF',
  salary: '#2BEA9A',
  commission: '#FFD36A',
  refund: '#2BEA9A',
  loan: '#FF5C7A',
  recurring: '#7B6DFF',
};

function AnimatedMetric({
  label,
  value,
  icon,
  color,
  sub,
  prefix = '฿',
}: {
  label: string;
  value: number;
  icon: typeof TrendingUp;
  color: string;
  sub?: string;
  prefix?: string;
}) {
  const displayed = useCountUp(value, 1000);
  return <MetricCard label={label} value={displayed} icon={icon} color={color} sub={sub} prefix={prefix} />;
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
  const { banks, setPage } = useStore();
  const now = new Date();

  const metrics = useMemo(() => dashboardService.getMetrics(now), [banks]);
  const chartData = useMemo(() => dashboardService.getCashFlow(6, now), [banks]);
  const health = useMemo(() => dashboardService.getFinancialHealth(now), [banks]);
  const insights = useMemo(() => dashboardService.getIntelligenceInsights(now), [banks]);
  const recentTxns = useMemo(() => transactionService.getRecent(5), [banks]);

  const profitNum = Decimal.toNumber(metrics.profit);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Dashboard</h2>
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

      {!metrics.hasData ? (
        <PageEmpty
          icon={Landmark}
          title="ยังไม่มีข้อมูลทางการเงิน"
          description="เพิ่มบัญชีธนาคารและบันทึกรายการเพื่อเริ่มต้นใช้งาน Dashboard"
          action={
            <button
              onClick={() => setPage('banks')}
              className="text-xs text-[#00D4FF] hover:underline"
            >
              + เพิ่มบัญชีธนาคารแรก
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <AnimatedMetric
              label="ยอดคงเหลือรวม"
              value={Decimal.toNumber(metrics.totalBalance)}
              icon={Landmark}
              color="#00D4FF"
              sub={`${metrics.activeBanks} บัญชี`}
            />
            <AnimatedMetric
              label="ยอดใช้ได้"
              value={Decimal.toNumber(metrics.availableBalance)}
              icon={Wallet}
              color="#7B6DFF"
              sub="Available Balance"
            />
            <AnimatedMetric
              label="รายรับเดือนนี้"
              value={Decimal.toNumber(metrics.monthlyIncome)}
              icon={TrendingUp}
              color="#2BEA9A"
              sub="เดือนปัจจุบัน"
            />
            <AnimatedMetric
              label="รายจ่ายเดือนนี้"
              value={Decimal.toNumber(metrics.monthlyExpenses)}
              icon={TrendingDown}
              color="#FF5C7A"
              sub="เดือนปัจจุบัน"
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <AnimatedMetric
              label="กำไรสุทธิ"
              value={profitNum}
              icon={DollarSign}
              color={profitNum >= 0 ? '#FFD36A' : '#FF5C7A'}
              sub="Income − Expense"
            />
            <AnimatedMetric
              label="Dead Money"
              value={Decimal.toNumber(metrics.deadMoneyTotal)}
              icon={Ghost}
              color="#FFD36A"
              sub="เงินค้าง"
            />
            <AnimatedMetric
              label="งานค้าง"
              value={metrics.pendingTasks}
              icon={CheckSquare}
              color="#00D4FF"
              sub="Pending Tasks"
              prefix=""
            />
            <AnimatedMetric
              label="ธนาคาร Active"
              value={metrics.activeBanks}
              icon={Activity}
              color="#2BEA9A"
              sub="Active Banks"
              prefix=""
            />
          </div>
        </>
      )}

      {/* Cash Flow */}
      <div className="glass rounded-[24px] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">Cash Flow (6 เดือนล่าสุด)</h3>
          <div className="flex items-center gap-3 text-xs text-[#8FA6C8]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#2BEA9A]" />รายรับ</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#FF5C7A]" />รายจ่าย</span>
          </div>
        </div>
        {chartData.every((d) => d.income === 0 && d.expense === 0) ? (
          <div className="text-center py-8 text-[#8FA6C8] text-sm">ยังไม่มีข้อมูล Cash Flow</div>
        ) : (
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
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Financial Health */}
        <div className="glass rounded-[24px] p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Financial Health</h3>
          {!health.hasData ? (
            <p className="text-sm text-[#8FA6C8] text-center py-6">ไม่มีข้อมูลเพียงพอ</p>
          ) : (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-4xl font-bold font-mono text-[#00D4FF]">{health.score}</p>
                <p className="text-sm text-[#8FA6C8] mt-1">{health.label}</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8FA6C8]">อัตราการออม</span>
                  <span className="text-[#2BEA9A] font-mono">{health.savingsRate}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#8FA6C8]">สัดส่วนรายจ่าย</span>
                  <span className="text-[#FF5C7A] font-mono">{health.expenseRatio}%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CE Intelligence */}
        <div className="glass rounded-[24px] p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={16} className="text-[#FFD36A]" />
            <h3 className="text-sm font-semibold text-white">CE Intelligence</h3>
          </div>
          <div className="space-y-2">
            {insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-[#1E2730]/60">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00D4FF] mt-1.5 shrink-0" />
                <p className="text-sm text-[#8FA6C8]">{insight}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass rounded-[24px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white">รายการล่าสุด</h3>
            <button onClick={() => setPage('transactions')} className="text-xs text-[#00D4FF] hover:text-white transition-colors flex items-center gap-1">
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
                const bank = banks.find((b) => b.id === t.bankAccountId);
                const bankInfo = bank ? getBankByCode(bank.bankCode) : null;
                return (
                  <div key={t.id} className="flex items-center gap-3 py-2 border-b border-[rgba(255,255,255,0.05)] last:border-0">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}18` }}>
                      {isIncome ? <ArrowUpRight size={16} style={{ color }} /> : <ArrowDownRight size={16} style={{ color }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate">{t.description}</p>
                      <p className="text-[11px] text-[#8FA6C8]">{bankInfo?.name ?? 'ไม่ระบุ'} · {formatDate(t.date)}</p>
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

        <div className="space-y-4">
          <div className="glass rounded-[24px] p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-4 gap-2">
              <QuickAction label="เพิ่มธนาคาร" icon={Landmark} color="#00D4FF" onClick={() => setPage('banks')} />
              <QuickAction label="โอนเงิน" icon={ArrowRight} color="#7B6DFF" onClick={() => setPage('transactions')} />
              <QuickAction label="รายรับ" icon={TrendingUp} color="#2BEA9A" onClick={() => setPage('income')} />
              <QuickAction label="รายจ่าย" icon={TrendingDown} color="#FF5C7A" onClick={() => setPage('banking-expenses')} />
            </div>
          </div>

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
