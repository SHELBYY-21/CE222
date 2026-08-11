import { useState, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { PageHeader, PageEmpty } from '@/components/patterns/PageState';
import type { Employee } from '@/lib/types';
import { Plus, Search, Pencil, Trash2, Users, X, ChevronDown } from 'lucide-react';

const EMPTY: Omit<Employee, 'id' | 'createdAt'> = {
  name: '', role: '', department: '', phone: '', email: '',
  salary: 0, status: 'active', avatarInitials: '', isOnline: false, notes: '',
};

function EmployeeModal({ initial, onSave, onClose }: { initial?: Employee; onSave: (d: Omit<Employee, 'id' | 'createdAt'>) => void; onClose: () => void }) {
  const [form, setForm] = useState(initial ?? { ...EMPTY, avatarInitials: '' });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) { toast.error('กรุณากรอกชื่อ'); return; }
    const initials = form.avatarInitials || form.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    onSave({ ...form, avatarInitials: initials });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={submit} className="glass rounded-[24px] p-6 w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{initial ? 'แก้ไขพนักงาน' : 'เพิ่มพนักงาน'}</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8]"><X size={16} /></button>
        </div>
        <div><label className="block text-xs text-[#8FA6C8] mb-1.5">ชื่อ *</label><input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" required /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-xs text-[#8FA6C8] mb-1.5">ตำแหน่ง</label><input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" /></div>
          <div><label className="block text-xs text-[#8FA6C8] mb-1.5">แผนก</label><input value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="block text-xs text-[#8FA6C8] mb-1.5">เงินเดือน (฿)</label><input type="number" value={form.salary || ''} onChange={(e) => setForm((f) => ({ ...f, salary: parseFloat(e.target.value) || 0 }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" min="0" /></div>
          <div><label className="block text-xs text-[#8FA6C8] mb-1.5">สถานะ</label><div className="relative"><select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as Employee['status'] }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30"><option value="active">Active</option><option value="inactive">Inactive</option><option value="on_leave">On Leave</option></select><ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" /></div></div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-[#1E2730] text-[#8FA6C8]">ยกเลิก</button>
          <button type="submit" className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#00D4FF] text-[#0F1419]">บันทึก</button>
        </div>
      </form>
    </div>
  );
}

export default function EmployeesPage() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useStore();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Employee | undefined>();

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return employees.filter((e) => !q || e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q));
  }, [employees, search]);

  return (
    <div className="space-y-5">
      <PageHeader title="Employees" subtitle={`${employees.length} คน`} action={
        <button onClick={() => { setEditTarget(undefined); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00D4FF] text-[#0F1419] text-sm font-semibold"><Plus size={16} /> เพิ่ม</button>
      } />
      <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8FA6C8]" /><input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหา..." className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#1E2730] border border-[rgba(255,255,255,0.08)] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" /></div>

      {filtered.length === 0 ? (
        <PageEmpty icon={Users} title="ไม่มีพนักงาน" action={<button onClick={() => setShowModal(true)} className="text-xs text-[#00D4FF] hover:underline">+ เพิ่มพนักงาน</button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((emp) => (
            <div key={emp.id} className="glass rounded-[24px] p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00D4FF]/15 flex items-center justify-center text-sm font-bold text-[#00D4FF]">{emp.avatarInitials || emp.name[0]}</div>
                <div><p className="text-sm font-semibold text-white">{emp.name}</p><p className="text-[11px] text-[#8FA6C8]">{emp.role} · {emp.department}</p></div>
              </div>
              <p className="text-lg font-mono font-bold text-white">฿{money(emp.salary)}<span className="text-[11px] text-[#8FA6C8] font-normal"> /เดือน</span></p>
              <div className="flex gap-2">
                <button onClick={() => { setEditTarget(emp); setShowModal(true); }} className="flex-1 py-2 rounded-xl text-xs bg-[#1E2730] text-[#8FA6C8] hover:text-white flex items-center justify-center gap-1"><Pencil size={12} /> แก้ไข</button>
                <button onClick={() => { if (confirm('ลบ?')) { deleteEmployee(emp.id); toast.success('ลบแล้ว'); } }} className="py-2 px-3 rounded-xl text-xs bg-[#1E2730] text-[#8FA6C8] hover:text-[#FF5C7A]"><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      {showModal && <EmployeeModal initial={editTarget} onSave={(d) => { if (editTarget) { updateEmployee(editTarget.id, d); toast.success('อัปเดตแล้ว'); } else { addEmployee(d); toast.success('เพิ่มแล้ว'); } setShowModal(false); setEditTarget(undefined); }} onClose={() => { setShowModal(false); setEditTarget(undefined); }} />}
    </div>
  );
}
