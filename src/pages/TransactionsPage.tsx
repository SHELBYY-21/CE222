import { useState, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { transactionService } from '@/services';
import { money, formatDate } from '@/lib/format';
import { getBankByCode } from '@/lib/banks';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { PageHeader, PageEmpty } from '@/components/patterns/PageState';
import type { TransactionType, Transaction as LegacyTransaction } from '@/lib/types';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowLeftRight,
  X,
  ChevronDown,
  Filter,
} from 'lucide-react';

const TYPE_LABELS: Record<string, string> = {
  income: 'รายรับ',
  expense: 'รายจ่าย',
  transfer: 'โอน',
  investment: 'ลงทุน',
  salary: 'เงินเดือน',
  loan: 'เงินกู้',
  refund: 'คืนเงิน',
  recurring: 'รายการซ้ำ',
  commission: 'ค่าคอม',
};

const TYPE_COLORS: Record<string, string> = {
  income: '#2BEA9A',
  expense: '#FF5C7A',
  transfer: '#00D4FF',
  investment: '#7B6DFF',
  salary: '#2BEA9A',
  loan: '#FF5C7A',
  refund: '#2BEA9A',
  recurring: '#7B6DFF',
  commission: '#FFD36A',
};

const EMPTY_FORM: Omit<LegacyTransaction, 'id' | 'createdAt'> = {
  type: 'expense',
  category: '',
  description: '',
  amount: 0,
  bankId: '',
  date: new Date().toISOString().slice(0, 10),
  notes: '',
};

function TransactionModal({
  initial,
  banks,
  onSave,
  onClose,
}: {
  initial?: LegacyTransaction;
  banks: { id: string; bankCode: string; bankName: string }[];
  onSave: (data: Omit<LegacyTransaction, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState(initial ?? EMPTY_FORM);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.description || !form.bankId || form.amount <= 0) {
      toast.error('กรุณากรอกข้อมูลที่จำเป็น');
      return;
    }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={submit} className="glass rounded-[24px] p-6 w-full max-w-lg space-y-4 max-h-[90vh] overflow-y-auto animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{initial ? 'แก้ไขรายการ' : 'เพิ่มรายการ'}</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8]"><X size={16} /></button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">ประเภท</label>
            <div className="relative">
              <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as TransactionType }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
                {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">วันที่</label>
            <input type="date" value={form.date.slice(0, 10)} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">รายละเอียด *</label>
          <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" required />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">จำนวนเงิน (฿) *</label>
            <input type="number" value={form.amount || ''} onChange={(e) => setForm((f) => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" min="0" step="0.01" required />
          </div>
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">หมวดหมู่</label>
            <input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" placeholder="เช่น เงินเดือน" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">บัญชีธนาคาร *</label>
          <div className="relative">
            <select value={form.bankId} onChange={(e) => setForm((f) => ({ ...f, bankId: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" required>
              <option value="">เลือกบัญชี</option>
              {banks.map((b) => <option key={b.id} value={b.id}>{b.bankName}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">หมายเหตุ</label>
          <textarea value={form.notes ?? ''} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={2} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white resize-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-[#1E2730] text-[#8FA6C8] hover:text-white transition-colors">ยกเลิก</button>
          <button type="submit" className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#00D4FF] text-[#0F1419] hover:bg-[#00D4FF]/90 transition-colors">บันทึก</button>
        </div>
      </form>
    </div>
  );
}

export default function TransactionsPage() {
  const { banks, transactions, addTransaction, updateTransaction, deleteTransaction } = useStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [bankFilter, setBankFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<LegacyTransaction | undefined>();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    return transactionService.search({
      query: search,
      bankAccountId: bankFilter === 'all' ? undefined : bankFilter,
      type: typeFilter === 'all' ? undefined : (typeFilter as TransactionType),
    });
  }, [search, typeFilter, bankFilter, transactions]);

  const handleSave = (data: Omit<LegacyTransaction, 'id' | 'createdAt'>) => {
    if (editTarget) {
      updateTransaction(editTarget.id, data);
      toast.success('อัปเดตรายการแล้ว');
    } else {
      addTransaction(data);
      toast.success('เพิ่มรายการแล้ว');
    }
    setShowModal(false);
    setEditTarget(undefined);
  };

  const handleDelete = (id: string) => {
    if (confirm('ต้องการลบรายการนี้?')) {
      deleteTransaction(id);
      toast.success('ลบรายการแล้ว');
    }
  };

  const handleBulkDelete = () => {
    if (selected.size === 0) return;
    if (confirm(`ต้องการลบ ${selected.size} รายการ?`)) {
      selected.forEach((id) => deleteTransaction(id));
      setSelected(new Set());
      toast.success('ลบรายการแล้ว');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Transactions"
        subtitle={`${filtered.length} รายการ`}
        action={
          <button
            onClick={() => { setEditTarget(undefined); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00D4FF] text-[#0F1419] text-sm font-semibold hover:bg-[#00D4FF]/90 active:scale-95 transition-all"
          >
            <Plus size={16} /> เพิ่มรายการ
          </button>
        }
      />

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8FA6C8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหารายการ..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#1E2730] border border-[rgba(255,255,255,0.08)] text-sm text-white placeholder:text-[#8FA6C8]/60 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30"
          />
        </div>
        <div className="relative">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none pr-8 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
            <option value="all">ทุกประเภท</option>
            {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
        </div>
        <div className="relative">
          <select value={bankFilter} onChange={(e) => setBankFilter(e.target.value)} className="bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none pr-8 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
            <option value="all">ทุกบัญชี</option>
            {banks.map((b) => <option key={b.id} value={b.id}>{b.bankName}</option>)}
          </select>
        </div>
        {selected.size > 0 && (
          <button onClick={handleBulkDelete} className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[#FF5C7A]/10 text-[#FF5C7A] hover:bg-[#FF5C7A]/20 transition-colors">
            ลบ {selected.size} รายการ
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <PageEmpty
          icon={ArrowLeftRight}
          title="ไม่พบรายการ"
          description="เพิ่มรายการธุรกรรมแรกของคุณ"
          action={
            <button onClick={() => setShowModal(true)} className="text-xs text-[#00D4FF] hover:underline">+ เพิ่มรายการ</button>
          }
        />
      ) : (
        <div className="glass rounded-[24px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.06)]">
                  <th className="p-3 w-8"><input type="checkbox" onChange={(e) => setSelected(e.target.checked ? new Set(filtered.map((t) => t.id)) : new Set())} className="rounded" /></th>
                  <th className="p-3 text-left text-[#8FA6C8] font-medium">รายละเอียด</th>
                  <th className="p-3 text-left text-[#8FA6C8] font-medium hidden sm:table-cell">ประเภท</th>
                  <th className="p-3 text-left text-[#8FA6C8] font-medium hidden md:table-cell">บัญชี</th>
                  <th className="p-3 text-left text-[#8FA6C8] font-medium hidden lg:table-cell">วันที่</th>
                  <th className="p-3 text-right text-[#8FA6C8] font-medium">จำนวน</th>
                  <th className="p-3 w-20" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const bank = banks.find((b) => b.id === t.bankAccountId);
                  const bankInfo = bank ? getBankByCode(bank.bankCode) : null;
                  const color = TYPE_COLORS[t.type] ?? '#8FA6C8';
                  const isIncome = ['income', 'salary', 'commission', 'refund'].includes(t.type);
                  return (
                    <tr key={t.id} className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[#1E2730]/40 transition-colors">
                      <td className="p-3">
                        <input type="checkbox" checked={selected.has(t.id)} onChange={(e) => {
                          const next = new Set(selected);
                          if (e.target.checked) next.add(t.id); else next.delete(t.id);
                          setSelected(next);
                        }} className="rounded" />
                      </td>
                      <td className="p-3">
                        <p className="text-white font-medium truncate max-w-[200px]">{t.description}</p>
                        {t.category && <p className="text-[11px] text-[#8FA6C8]">{t.category}</p>}
                      </td>
                      <td className="p-3 hidden sm:table-cell">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: `${color}22`, color }}>
                          {TYPE_LABELS[t.type] ?? t.type}
                        </span>
                      </td>
                      <td className="p-3 hidden md:table-cell text-[#8FA6C8] text-xs">{bankInfo?.name ?? '—'}</td>
                      <td className="p-3 hidden lg:table-cell text-[#8FA6C8] text-xs">{formatDate(t.date)}</td>
                      <td className={cn('p-3 text-right font-mono font-semibold', isIncome ? 'text-[#2BEA9A]' : 'text-[#FF5C7A]')}>
                        {isIncome ? '+' : '-'}฿{money(t.amount)}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-1 justify-end">
                          <button onClick={() => { setEditTarget({ id: t.id, type: t.type as TransactionType, category: t.category, description: t.description, amount: parseFloat(t.amount), bankId: t.bankAccountId, date: t.date, notes: t.notes, attachmentUrl: t.attachmentUrl, createdAt: t.createdAt }); setShowModal(true); }} className="p-1.5 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8] hover:text-white"><Pencil size={13} /></button>
                          <button onClick={() => handleDelete(t.id)} className="p-1.5 rounded-lg hover:bg-[#FF5C7A]/10 text-[#8FA6C8] hover:text-[#FF5C7A]"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <TransactionModal
          initial={editTarget}
          banks={banks}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditTarget(undefined); }}
        />
      )}
    </div>
  );
}
