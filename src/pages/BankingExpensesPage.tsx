import { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { expenseService } from '@/services';
import { money, formatDate } from '@/lib/format';
import { getBankByCode } from '@/lib/banks';
import { PageHeader, PageEmpty } from '@/components/patterns/PageState';
import { TrendingDown } from 'lucide-react';

export default function BankingExpensesPage() {
  const { transactions, banks } = useStore();

  const items = useMemo(() => expenseService.list(), [transactions]);

  const total = useMemo(
    () => items.reduce((s, t) => s + parseFloat(t.amount), 0),
    [items]
  );

  return (
    <div className="space-y-5">
      <PageHeader title="Expenses" subtitle={`รวมรายจ่าย: ฿${money(total)}`} />

      {items.length === 0 ? (
        <PageEmpty
          icon={TrendingDown}
          title="ไม่มีรายจ่าย"
          description="บันทึกรายการรายจ่ายในหน้า Transactions"
        />
      ) : (
        <div className="glass rounded-[24px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.06)]">
                  <th className="p-3 text-left text-[#8FA6C8] font-medium">รายละเอียด</th>
                  <th className="p-3 text-left text-[#8FA6C8] font-medium hidden sm:table-cell">หมวดหมู่</th>
                  <th className="p-3 text-left text-[#8FA6C8] font-medium hidden md:table-cell">บัญชี</th>
                  <th className="p-3 text-left text-[#8FA6C8] font-medium hidden lg:table-cell">วันที่</th>
                  <th className="p-3 text-right text-[#8FA6C8] font-medium">จำนวน</th>
                </tr>
              </thead>
              <tbody>
                {items.map((t) => {
                  const bank = banks.find((b) => b.id === t.bankAccountId);
                  const bankInfo = bank ? getBankByCode(bank.bankCode) : null;
                  return (
                    <tr key={t.id} className="border-b border-[rgba(255,255,255,0.04)]">
                      <td className="p-3 text-white font-medium">{t.description}</td>
                      <td className="p-3 text-[#8FA6C8] hidden sm:table-cell">{t.category || '—'}</td>
                      <td className="p-3 text-[#8FA6C8] hidden md:table-cell text-xs">{bankInfo?.name ?? '—'}</td>
                      <td className="p-3 text-[#8FA6C8] hidden lg:table-cell text-xs">{formatDate(t.date)}</td>
                      <td className="p-3 text-right font-mono font-semibold text-[#FF5C7A]">-฿{money(t.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
