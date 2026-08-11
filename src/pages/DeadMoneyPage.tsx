import { useState, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { deadMoneyService } from '@/services';
import { money, formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { PageHeader, PageEmpty } from '@/components/patterns/PageState';
import type { DeadMoney, DeadMoneyStatus } from '@/lib/types';
import { Plus, Search, Pencil, Trash2, Ghost, X, ChevronDown, Archive } from 'lucide-react';

const STATUS_LABELS: Record<DeadMoneyStatus, string> = {
  waiting_verification: 'รอตรวจสอบ',
  waiting_unlock: 'รอปลดล็อก',
  waiting_update: 'รออัปเดต',
};

const STATUS_COLORS: Record<DeadMoneyStatus, string> = {
  waiting_verification: '#FFD36A',
  waiting_unlock: '#00D4FF',
  waiting_update: '#FF5C7A',
};

const EMPTY: Omit<DeadMoney, 'id' | 'createdAt' | 'updatedAt'> = {
  platform: '',
  email: '',
  password: '',
  phone: '',
  owner: '',
  expectedAmount: 0,
  expectedRelease: '',
  status: 'waiting_verification',
  notes: '',
  isArchived: false,
};

function DeadMoneyModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: DeadMoney;
  onSave: (data: Omit<DeadMoney, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState(initial ? { ...initial } : { ...EMPTY });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.platform || !form.owner) {
      toast.error('กรุณากรอกข้อมูลที่จำเป็น');
      return;
    }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={submit} className="glass rounded-[24px] p-6 w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{initial ? 'แก้ไข Dead Money' : 'เพิ่ม Dead Money'}</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8]"><X size={16} /></button>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">แพลตฟอร์ม *</label>
          <input value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" required />
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">เจ้าของ *</label>
          <input value={form.owner} onChange={(e) => setForm((f) => ({ ...f, owner: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" required />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">จำนวนเงิน (฿)</label>
            <input type="number" value={form.expectedAmount || ''} onChange={(e) => setForm((f) => ({ ...f, expectedAmount: parseFloat(e.target.value) || 0 }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" min="0" step="0.01" />
          </div>
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">สถานะ</label>
            <div className="relative">
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as DeadMoneyStatus }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">วันที่คาดว่าจะได้รับ</label>
          <input type="date" value={form.expectedRelease?.slice(0, 10) ?? ''} onChange={(e) => setForm((f) => ({ ...f, expectedRelease: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
        </div>

        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">หมายเหตุ</label>
          <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={2} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white resize-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-[#1E2730] text-[#8FA6C8] hover:text-white transition-colors">ยกเลิก</button>
          <button type="submit" className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#00D4FF] text-[#0F1419] hover:bg-[#00D4FF]/90 transition-colors">บันทึก</button>
        </div>
      </form>
    </div>
  );
}

export default function DeadMoneyPage() {
  const { deadMonies, addDeadMoney, updateDeadMoney, deleteDeadMoney, archiveDeadMoney } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<DeadMoney | undefined>();

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return deadMonies.filter((d) => {
      if (d.isArchived) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (!q) return true;
      return d.platform.toLowerCase().includes(q) || d.owner.toLowerCase().includes(q) || d.email.toLowerCase().includes(q);
    });
  }, [search, statusFilter, deadMonies]);

  const totalExpected = useMemo(() => deadMoneyService.getTotalExpected(), [deadMonies]);

  const handleSave = (data: Omit<DeadMoney, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editTarget) {
      updateDeadMoney(editTarget.id, data);
      toast.success('อัปเดตแล้ว');
    } else {
      addDeadMoney(data);
      toast.success('เพิ่ม Dead Money แล้ว');
    }
    setShowModal(false);
    setEditTarget(undefined);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dead Money"
        subtitle={`รวมค้าง: ฿${money(totalExpected)}`}
        action={
          <button onClick={() => { setEditTarget(undefined); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00D4FF] text-[#0F1419] text-sm font-semibold hover:bg-[#00D4FF]/90 active:scale-95 transition-all">
            <Plus size={16} /> เพิ่ม
          </button>
        }
      />

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8FA6C8]" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหา..." className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#1E2730] border border-[rgba(255,255,255,0.08)] text-sm text-white placeholder:text-[#8FA6C8]/60 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
        </div>
        {(['all', 'waiting_verification', 'waiting_unlock', 'waiting_update'] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={cn('px-3 py-2 rounded-xl text-xs font-medium transition-colors', statusFilter === s ? 'bg-[#00D4FF] text-[#0F1419]' : 'bg-[#1E2730] text-[#8FA6C8] hover:text-white')}>
            {s === 'all' ? 'ทั้งหมด' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <PageEmpty icon={Ghost} title="ไม่มี Dead Money" description="เพิ่มรายการเงินที่ค้างอยู่" action={<button onClick={() => setShowModal(true)} className="text-xs text-[#00D4FF] hover:underline">+ เพิ่มรายการ</button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((dm) => {
            const color = STATUS_COLORS[dm.status];
            return (
              <div key={dm.id} className="glass rounded-[24px] p-5 space-y-3" style={{ boxShadow: `0 0 18px ${color}12` }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">{dm.platform}</p>
                    <p className="text-[11px] text-[#8FA6C8]">{dm.owner}</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: `${color}22`, color }}>
                    {STATUS_LABELS[dm.status]}
                  </span>
                </div>
                <p className="text-2xl font-bold font-mono text-[#FFD36A]">฿{money(dm.expectedAmount)}</p>
                {dm.expectedRelease && <p className="text-[11px] text-[#8FA6C8]">คาดว่าได้รับ: {formatDate(dm.expectedRelease)}</p>}
                {dm.notes && <p className="text-xs text-[#8FA6C8]/70 truncate">{dm.notes}</p>}
                <div className="flex gap-2 pt-1">
                  <button onClick={() => { setEditTarget(dm); setShowModal(true); }} className="flex-1 py-2 rounded-xl text-xs font-medium bg-[#1E2730] text-[#8FA6C8] hover:text-white flex items-center justify-center gap-1"><Pencil size={12} /> แก้ไข</button>
                  <button onClick={() => { archiveDeadMoney(dm.id); toast.success('เก็บถาวรแล้ว'); }} className="py-2 px-3 rounded-xl text-xs font-medium bg-[#1E2730] text-[#8FA6C8] hover:text-[#FFD36A]"><Archive size={12} /></button>
                  <button onClick={() => { if (confirm('ลบรายการ?')) { deleteDeadMoney(dm.id); toast.success('ลบแล้ว'); } }} className="py-2 px-3 rounded-xl text-xs font-medium bg-[#1E2730] text-[#8FA6C8] hover:text-[#FF5C7A]"><Trash2 size={12} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && <DeadMoneyModal initial={editTarget} onSave={handleSave} onClose={() => { setShowModal(false); setEditTarget(undefined); }} />}
    </div>
  );
}
