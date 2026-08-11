import { useMemo } from 'react';
import { reportService } from '@/services';
import { money } from '@/lib/format';
import { PageHeader } from '@/components/patterns/PageState';
import { BarChart3 } from 'lucide-react';

export default function ReportsPage() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const monthEnd = now.toISOString();

  const financial = useMemo(() => reportService.generateFinancialSummary(monthStart, monthEnd), []);
  const bankSummary = useMemo(() => reportService.generateBankSummary(), []);
  const deadMoney = useMemo(() => reportService.generateDeadMoneySummary(), []);

  return (
    <div className="space-y-5">
      <PageHeader title="Reports" subtitle="รายงานจากข้อมูลจริงในระบบ" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="glass rounded-[24px] p-5 space-y-3">
          <div className="flex items-center gap-2"><BarChart3 size={16} className="text-[#00D4FF]" /><h3 className="text-sm font-semibold text-white">รายงานการเงิน (เดือนนี้)</h3></div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-[#8FA6C8]">รายรับ</span><span className="font-mono text-[#2BEA9A]">฿{money(financial.totalIncome)}</span></div>
            <div className="flex justify-between"><span className="text-[#8FA6C8]">รายจ่าย</span><span className="font-mono text-[#FF5C7A]">฿{money(financial.totalExpenses)}</span></div>
            <div className="flex justify-between border-t border-[rgba(255,255,255,0.06)] pt-2"><span className="text-white font-medium">กำไรสุทธิ</span><span className="font-mono font-bold text-[#FFD36A]">฿{money(financial.netProfit)}</span></div>
            <p className="text-[10px] text-[#8FA6C8]">{financial.transactionCount} รายการ</p>
          </div>
        </div>

        <div className="glass rounded-[24px] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">สรุปบัญชีธนาคาร</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-[#8FA6C8]">ยอดรวม</span><span className="font-mono text-[#00D4FF]">฿{money(bankSummary.totalBalance)}</span></div>
            <div className="flex justify-between"><span className="text-[#8FA6C8]">ยอดใช้ได้</span><span className="font-mono text-white">฿{money(bankSummary.availableBalance)}</span></div>
            <div className="flex justify-between"><span className="text-[#8FA6C8]">จำนวนบัญชี</span><span className="text-white">{bankSummary.accountCount}</span></div>
          </div>
        </div>

        <div className="glass rounded-[24px] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">Dead Money</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-[#8FA6C8]">ยอดค้างรวม</span><span className="font-mono text-[#FFD36A]">฿{money(deadMoney.totalExpected)}</span></div>
            <div className="flex justify-between"><span className="text-[#8FA6C8]">จำนวนรายการ</span><span className="text-white">{deadMoney.itemCount}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
