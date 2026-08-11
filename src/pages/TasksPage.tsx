import { useState, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { taskService } from '@/services';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { PageHeader, PageEmpty } from '@/components/patterns/PageState';
import type { Task } from '@/lib/types';
import { Plus, Search, Pencil, Trash2, CheckSquare, X, ChevronDown } from 'lucide-react';

const PRIORITY_COLORS = { low: '#8FA6C8', medium: '#00D4FF', high: '#FFD36A', urgent: '#FF5C7A' };
const STATUS_LABELS = { todo: 'รอดำเนินการ', in_progress: 'กำลังทำ', done: 'เสร็จแล้ว' };

const EMPTY: Omit<Task, 'id' | 'createdAt'> = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
};

function TaskModal({ initial, onSave, onClose }: { initial?: Task; onSave: (data: Omit<Task, 'id' | 'createdAt'>) => void; onClose: () => void }) {
  const [form, setForm] = useState(initial ?? EMPTY);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) { toast.error('กรุณากรอกชื่องาน'); return; }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={submit} className="glass rounded-[24px] p-6 w-full max-w-md space-y-4 animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">{initial ? 'แก้ไขงาน' : 'เพิ่มงาน'}</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8]"><X size={16} /></button>
        </div>
        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">ชื่องาน *</label>
          <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" required />
        </div>
        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">รายละเอียด</label>
          <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white resize-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">ความสำคัญ</label>
            <div className="relative">
              <select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as Task['priority'] }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
                <option value="low">ต่ำ</option><option value="medium">ปานกลาง</option><option value="high">สูง</option><option value="urgent">ด่วน</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#8FA6C8] mb-1.5">สถานะ</label>
            <div className="relative">
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as Task['status'] }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30">
                <option value="todo">รอดำเนินการ</option><option value="in_progress">กำลังทำ</option><option value="done">เสร็จแล้ว</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8FA6C8] pointer-events-none" />
            </div>
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#8FA6C8] mb-1.5">กำหนดส่ง</label>
          <input type="date" value={form.dueDate?.slice(0, 10) ?? ''} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} className="w-full bg-[#1E2730] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-[#1E2730] text-[#8FA6C8] hover:text-white transition-colors">ยกเลิก</button>
          <button type="submit" className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#00D4FF] text-[#0F1419] hover:bg-[#00D4FF]/90 transition-colors">บันทึก</button>
        </div>
      </form>
    </div>
  );
}

export default function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Task | undefined>();

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    });
  }, [search, statusFilter, tasks]);

  const pendingCount = useMemo(() => tasks.filter((t) => t.status === 'todo' || t.status === 'in_progress').length, [tasks]);

  const handleSave = (data: Omit<Task, 'id' | 'createdAt'>) => {
    if (editTarget) { updateTask(editTarget.id, data); toast.success('อัปเดตงานแล้ว'); }
    else { addTask(data); toast.success('เพิ่มงานแล้ว'); }
    setShowModal(false);
    setEditTarget(undefined);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Tasks" subtitle={`${pendingCount} งานค้าง`} action={
        <button onClick={() => { setEditTarget(undefined); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00D4FF] text-[#0F1419] text-sm font-semibold hover:bg-[#00D4FF]/90 active:scale-95 transition-all">
          <Plus size={16} /> เพิ่มงาน
        </button>
      } />

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8FA6C8]" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหางาน..." className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#1E2730] border border-[rgba(255,255,255,0.08)] text-sm text-white placeholder:text-[#8FA6C8]/60 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
        </div>
        {(['all', 'todo', 'in_progress', 'done'] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={cn('px-3 py-2 rounded-xl text-xs font-medium transition-colors', statusFilter === s ? 'bg-[#00D4FF] text-[#0F1419]' : 'bg-[#1E2730] text-[#8FA6C8] hover:text-white')}>
            {s === 'all' ? 'ทั้งหมด' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <PageEmpty icon={CheckSquare} title="ไม่มีงาน" description="เพิ่มงานแรกของคุณ" action={<button onClick={() => setShowModal(true)} className="text-xs text-[#00D4FF] hover:underline">+ เพิ่มงาน</button>} />
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => {
            const pColor = PRIORITY_COLORS[task.priority];
            return (
              <div key={task.id} className="glass rounded-2xl p-4 flex items-center gap-4 hover:bg-[#1E2730]/40 transition-colors">
                <button onClick={() => updateTask(task.id, { status: task.status === 'done' ? 'todo' : 'done' })} className={cn('w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors', task.status === 'done' ? 'bg-[#2BEA9A] border-[#2BEA9A]' : 'border-[#8FA6C8]/40 hover:border-[#00D4FF]')}>
                  {task.status === 'done' && <CheckSquare size={12} className="text-[#0F1419]" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm font-medium', task.status === 'done' ? 'text-[#8FA6C8] line-through' : 'text-white')}>{task.title}</p>
                  {task.description && <p className="text-[11px] text-[#8FA6C8] truncate">{task.description}</p>}
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0" style={{ background: `${pColor}22`, color: pColor }}>{task.priority}</span>
                {task.dueDate && <span className="text-[10px] text-[#8FA6C8] shrink-0 hidden sm:block">{formatDate(task.dueDate)}</span>}
                <button onClick={() => { setEditTarget(task); setShowModal(true); }} className="p-1.5 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8] hover:text-white shrink-0"><Pencil size={13} /></button>
                <button onClick={() => { if (confirm('ลบงาน?')) { deleteTask(task.id); toast.success('ลบแล้ว'); } }} className="p-1.5 rounded-lg hover:bg-[#FF5C7A]/10 text-[#8FA6C8] hover:text-[#FF5C7A] shrink-0"><Trash2 size={13} /></button>
              </div>
            );
          })}
        </div>
      )}

      {showModal && <TaskModal initial={editTarget} onSave={handleSave} onClose={() => { setShowModal(false); setEditTarget(undefined); }} />}
    </div>
  );
}
