import { useState, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { bankAccountService } from '@/services';
import { BANKS, getBankByCode } from '@/lib/banks';
import { money, maskAccountNo, formatDate } from '@/lib/format';
import { Decimal } from '@/lib/decimal';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Bank } from '@/lib/types';
import type { BankAccountType, Currency } from '@/domain/models';
import {
  Plus,
  Search,
  Star,
  Copy,
  Pencil,
  Trash2,
  ArrowLeftRight,
  Landmark,
  X,
  ChevronDown,
} from 'lucide-react';

// ─── Status helpers ────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  active: '#2BEA9A',
  inactive: '#8FA6C8',
  frozen: '#FF5C7A',
};
const STATUS_LABELS = { active: 'Active', inactive: 'Inactive', frozen: 'Frozen' };

// ─── Bank Card ─────────────────────────────────────────────────────────────────
function BankCard({ bank, onEdit, onDelete, onFavorite, onDetail }: { bank: Bank; onEdit: (b: Bank) => void; onDelete: (id: string) => void; onFavorite: (id: string) => void; onDetail: (id: string) => void }) {
  const info = getBankByCode(bank.bankCode);
  const statusColor = STATUS_COLORS[bank.status];
  const account = bankAccountService.getById(bank.id);

  const copyAccount = () => {
    navigator.clipboard.writeText(bank.accountNumber).then(() => toast.success('คัดลอกเลขบัญชีแล้ว'));
  };

  return (
    <div
      className="glass rounded-[24px] p-5 flex flex-col gap-4 hover:scale-[1.01] transition-transform"
      style={{ boxShadow: `0 0 18px ${statusColor}12, inset 0 1px 0 ${statusColor}12` }}
    >
      {/* Top row */}
      <div className="flex items-center gap-3">
        {info?.icon ? (
          <img src={info.icon} alt={info.nameEN} className="w-10 h-10 rounded-xl object-contain bg-white/10 p-1" crossOrigin="anonymous" />
        ) : (
          <div className="w-10 h-10 rounded-xl bg-[#1E2730] flex items-center justify-center">
            <Landmark size={18} className="text-[#8FA6C8]" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{bank.bankName}</p>
          <p className="text-[11px] text-[#8FA6C8] truncate">{bank.accountHolder}</p>
        </div>
        <div className="flex items-center gap-1">
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{ background: `${statusColor}22`, color: statusColor }}
          >
            {STATUS_LABELS[bank.status]}
          </span>
          <button
            onClick={() => onFavorite(bank.id)}
            className={cn('p-1.5 rounded-lg transition-colors', bank.isFavorite ? 'text-[#FFD36A]' : 'text-[#8FA6C8] hover:text-[#FFD36A]')}
            aria-label="Favorite"
          >
            <Star size={14} fill={bank.isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Account number */}
      <div className="flex items-center justify-between bg-[#1E2730] rounded-xl px-4 py-2.5">
        <p className="text-sm font-mono text-white">{maskAccountNo(bank.accountNumber)}</p>
        <button
          onClick={copyAccount}
          className="p-1.5 rounded-lg hover:bg-[#00D4FF]/10 text-[#8FA6C8] hover:text-[#00D4FF] transition-colors"
          aria-label="Copy account"
        >
          <Copy size={13} />
        </button>
      </div>

      {/* Balance */}
      <div>
        <p className="text-[11px] text-[#8FA6C8] mb-0.5">ยอดคงเหลือ</p>
        <p className="text-2xl font-bold font-mono text-white">฿{money(bank.balance)}</p>
        {account && (
          <div className="flex gap-3 mt-1 text-[10px] text-[#8FA6C8]">
            <span>ใช้ได้: ฿{money(account.availableBalance)}</span>
            {Decimal.isPositive(account.pendingBalance) && <span>รอ: ฿{money(account.pendingBalance)}</span>}
          </div>
        )}
      </div>

      {/* Color tag */}
      {bank.colorTag && (
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: bank.colorTag }}
          />
          <span className="text-[11px] text-[#8FA6C8]">{bank.notes || 'ไม่มีหมายเหตุ'}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={copyAccount}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium text-[#8FA6C8] hover:text-[#00D4FF] bg-[#1E2730] hover:bg-[#00D4FF]/10 transition-colors"
        >
          <Copy size={13} /> คัดลอก
        </button>
        <button
          onClick={() => onDetail(bank.id)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium text-[#8FA6C8] hover:text-[#7B6DFF] bg-[#1E2730] hover:bg-[#7B6DFF]/10 transition-colors"
        >
          ประวัติ
        </button>
        <button
          onClick={() => onEdit(bank)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium text-[#8FA6C8] hover:text-white bg-[#1E2730] hover:bg-[#1E2730] transition-colors"
        >
          <Pencil size={13} /> แก้ไข
        </button>
        <button
          onClick={() => onDelete(bank.id)}
          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#8FA6C8] hover:text-[#FF5C7A] bg-[#1E2730] hover:bg-[#FF5C7A]/10 transition-colors"
        >
          <Trash2 size={13} />
        </button>
      </div>

      <p className="text-[10px] text-[#8FA6C8]/50">สร้าง {formatDate(bank.createdAt)}</p>
    </div>
  );
}

// ─── Form Modal ────────────────────────────────────────────────────────────────
type BankFormData = Omit<Bank, 'id' | 'createdAt' | 'updatedAt'> & {
  accountType?: BankAccountType;
  currency?: Currency;
};

const EMPTY: BankFormData = {
  bankCode: 'KBANK',
  bankName: '',
  accountHolder: '',
  accountNumber: '',
  balance: 0,
  status: 'active',
  colorTag: '#00D4FF',
  notes: '',
  isFavorite: false,
  accountType: 'savings',
  currency: 'THB',
};

function BankModal({ initial, onSave, onClose }: { initial?: Bank; onSave: (data: BankFormData) => void; onClose: () => void }) {
  const account = initial ? bankAccountService.getById(initial.id) : undefined;
  const [form, setForm] = useState<BankFormData>(
    initial
      ? {
          bankCode: initial.bankCode,
          bankName: initial.bankName,
          accountHolder: initial.accountHolder,
          accountNumber: initial.accountNumber,
          balance: initial.balance,
          status: initial.status,
          colorTag: initial.colorTag,
          notes: initial.notes,
          isFavorite: initial.isFavorite,
          accountType: account?.accountType ?? 'savings',
          currency: account?.currency ?? 'THB',
        }
      : { ...EMPTY }
  );

  const handleBankChange = (code: string) => {
    const info = getBankByCode(code);
    setForm((f) => ({ ...f, bankCode: code, bankName: info?.fullname ?? code }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.bankCode || !form.accountHolder || !form.accountNumber) {
      toast.error('กรุณากรอกข้อมูลที่จำเป็น');
      return;
    }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <form
        onSubmit={submit}
        className="glass rounded-[24px] p-6 w-full max-w-md space-y-4 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{initial ? 'แก้ไขบัญชี' : 'เพิ่มบัญชีธนาคาร'}</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8]"><X size={16} /></button>
        </div>

        {/* Bank picker */}
        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">ธนาคาร</label>
          <div className="relative">
            <select
              value={form.bankCode}
              onChange={(e) => handleBankChange(e.target.value)}
              className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30"
            >
              {BANKS.map((b) => <option key={b.code} value={b.code}>{b.fullname}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">ชื่อเจ้าของบัญชี *</label>
          <input value={form.accountHolder} onChange={(e) => setForm((f) => ({ ...f, accountHolder: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30 placeholder:text-[#8FA6C8]/50" placeholder="ชื่อ นามสกุล" required />
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">เลขบัญชี *</label>
          <input value={form.accountNumber} onChange={(e) => setForm((f) => ({ ...f, accountNumber: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30 placeholder:text-[#8FA6C8]/50" placeholder="xxx-x-xxxxx-x" required />
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">ประเภทบัญชี</label>
          <div className="relative">
            <select value={form.accountType ?? 'savings'} onChange={(e) => setForm((f) => ({ ...f, accountType: e.target.value as BankAccountType }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
              <option value="savings">ออมทรัพย์</option>
              <option value="checking">กระแสรายวัน</option>
              <option value="business">ธุรกิจ</option>
              <option value="investment">ลงทุน</option>
              <option value="usdt">USDT</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">สกุลเงิน</label>
          <div className="relative">
            <select value={form.currency ?? 'THB'} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as Currency }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
              <option value="THB">THB (บาท)</option>
              <option value="USD">USD (ดอลลาร์)</option>
              <option value="USDT">USDT</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">ยอดคงเหลือ (฿)</label>
          <input type="number" value={form.balance} onChange={(e) => setForm((f) => ({ ...f, balance: parseFloat(e.target.value) || 0 }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" min="0" step="0.01" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">สถานะ</label>
            <div className="relative">
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as Bank['status'] }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="frozen">Frozen</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">Color Tag</label>
            <input type="color" value={form.colorTag} onChange={(e) => setForm((f) => ({ ...f, colorTag: e.target.value }))} className="w-full h-10 bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl cursor-pointer" />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">หมายเหตุ</label>
          <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={2} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white resize-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30 placeholder:text-[#8FA6C8]/50" placeholder="หมายเหตุเพิ่มเติม" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-[#1E2730] text-[#8FA6C8] hover:text-white transition-colors">ยกเลิก</button>
          <button type="submit" className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#00D4FF] text-[#0F1419] hover:bg-[#00D4FF]/90 transition-colors">บันทึก</button>
        </div>
      </form>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function BanksPage() {
  const { banks, toggleFavoriteBank } = useStore();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | Bank['status']>('all');
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Bank | undefined>();
  const [detailId, setDetailId] = useState<string | null>(null);

  const totalBalance = useMemo(() => Decimal.toNumber(bankAccountService.getTotalBalance()), [banks]);

  const filtered = useMemo(() => {
    const status = filterStatus === 'all' ? undefined : (filterStatus === 'active' ? 'active' : filterStatus === 'inactive' ? 'inactive' : 'frozen');
    return bankAccountService.search(search, status).map((a) => ({
      id: a.id,
      bankCode: a.bankCode,
      bankName: a.bankName,
      accountHolder: a.accountName,
      accountNumber: a.accountNumber,
      balance: Decimal.toNumber(a.currentBalance),
      status: (a.status === 'frozen' ? 'frozen' : a.status === 'inactive' ? 'inactive' : 'active') as Bank['status'],
      colorTag: a.colorTag,
      notes: a.notes,
      isFavorite: a.isFavorite,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    }));
  }, [banks, search, filterStatus]);

  const handleSave = (data: BankFormData) => {
    if (editTarget) {
      bankAccountService.update(editTarget.id, data);
      toast.success('อัปเดตบัญชีแล้ว');
    } else {
      bankAccountService.create(data);
      toast.success('เพิ่มบัญชีธนาคารแล้ว');
    }
    setShowModal(false);
    setEditTarget(undefined);
  };

  const handleDelete = (id: string) => {
    if (confirm('ต้องการลบบัญชีนี้? (Soft delete)')) {
      bankAccountService.delete(id);
      toast.success('ลบบัญชีแล้ว');
    }
  };

  const detailAccount = detailId ? bankAccountService.getById(detailId) : null;
  const balanceHistory = detailId ? bankAccountService.getBalanceHistory(detailId) : [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Bank Accounts</h2>
          <p className="text-sm text-[#8FA6C8]">รวมยอด: <span className="text-[#00D4FF] font-mono font-semibold">฿{money(totalBalance)}</span></p>
        </div>
        <button
          onClick={() => { setEditTarget(undefined); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00D4FF] text-[#0F1419] text-sm font-semibold hover:bg-[#00D4FF]/90 active:scale-95 transition-all"
        >
          <Plus size={16} /> เพิ่มบัญชี
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8FA6C8]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาธนาคาร, ชื่อ, เลขบัญชี..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#1E2730] border border-[rgba(255,255,255,0.08)] text-sm text-white placeholder:text-[#8FA6C8]/60 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'inactive', 'frozen'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                'px-3 py-2 rounded-xl text-xs font-medium transition-colors',
                filterStatus === s ? 'bg-[#00D4FF] text-[#0F1419]' : 'bg-[#1E2730] text-[#8FA6C8] hover:text-white'
              )}
            >
              {s === 'all' ? 'ทั้งหมด' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'ทั้งหมด', val: banks.length, color: '#00D4FF' },
          { label: 'Active', val: banks.filter((b) => b.status === 'active').length, color: '#2BEA9A' },
          { label: 'Frozen', val: banks.filter((b) => b.status === 'frozen').length, color: '#FF5C7A' },
        ].map((s) => (
          <div key={s.label} className="glass rounded-2xl p-3 text-center">
            <p className="text-xl font-bold font-mono" style={{ color: s.color }}>{s.val}</p>
            <p className="text-[11px] text-[#8FA6C8]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="glass rounded-[24px] p-12 text-center">
          <Landmark size={40} className="mx-auto mb-3 text-[#8FA6C8]/30" />
          <p className="text-[#8FA6C8] text-sm">ไม่พบบัญชีธนาคาร</p>
          <button onClick={() => setShowModal(true)} className="mt-4 text-xs text-[#00D4FF] hover:underline">+ เพิ่มบัญชีแรก</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((bank) => (
            <BankCard
              key={bank.id}
              bank={bank}
              onEdit={(b) => { setEditTarget(b); setShowModal(true); }}
              onDelete={handleDelete}
              onFavorite={toggleFavoriteBank}
              onDetail={setDetailId}
            />
          ))}
        </div>
      )}

      {showModal && (
        <BankModal
          initial={editTarget}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditTarget(undefined); }}
        />
      )}

      {detailAccount && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setDetailId(null)}>
          <div className="glass rounded-[24px] p-6 w-full max-w-md space-y-4 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">รายละเอียดบัญชี</h3>
              <button onClick={() => setDetailId(null)} className="p-2 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8]"><X size={16} /></button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[#8FA6C8]">ธนาคาร</span><span className="text-white">{detailAccount.bankName}</span></div>
              <div className="flex justify-between"><span className="text-[#8FA6C8]">ชื่อบัญชี</span><span className="text-white">{detailAccount.accountName}</span></div>
              <div className="flex justify-between"><span className="text-[#8FA6C8]">เลขบัญชี</span><span className="font-mono text-white">{maskAccountNo(detailAccount.accountNumber)}</span></div>
              <div className="flex justify-between"><span className="text-[#8FA6C8]">ประเภท</span><span className="text-white">{detailAccount.accountType}</span></div>
              <div className="flex justify-between"><span className="text-[#8FA6C8]">สกุลเงิน</span><span className="text-white">{detailAccount.currency}</span></div>
              <div className="flex justify-between"><span className="text-[#8FA6C8]">ยอดคงเหลือ</span><span className="font-mono text-[#00D4FF]">฿{money(detailAccount.currentBalance)}</span></div>
              <div className="flex justify-between"><span className="text-[#8FA6C8]">ยอดใช้ได้</span><span className="font-mono text-white">฿{money(detailAccount.availableBalance)}</span></div>
            </div>
            <div>
              <h4 className="text-xs text-[#8FA6C8] mb-2 uppercase tracking-wide">Balance History</h4>
              {balanceHistory.length === 0 ? (
                <p className="text-xs text-[#8FA6C8]/60 text-center py-4">ยังไม่มีประวัติ</p>
              ) : (
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {balanceHistory.slice().reverse().map((h) => (
                    <div key={h.id} className="flex justify-between text-xs py-1.5 border-b border-[rgba(255,255,255,0.04)]">
                      <span className="text-[#8FA6C8]">{formatDate(h.recordedAt)}</span>
                      <span className="font-mono text-white">฿{money(h.balance)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
