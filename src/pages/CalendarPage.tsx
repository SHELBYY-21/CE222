import { useState } from 'react';
import { useStore } from '@/lib/store';
import { formatDate } from '@/lib/format';
import { toast } from 'sonner';
import { PageHeader, PageEmpty } from '@/components/patterns/PageState';
import type { CalendarEvent } from '@/lib/types';
import { Plus, CalendarDays, X } from 'lucide-react';

export default function CalendarPage() {
  const { calendarEvents, addCalendarEvent, deleteCalendarEvent } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [type, setType] = useState<CalendarEvent['type']>('reminder');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    addCalendarEvent({ title, date, type, notes: '' });
    toast.success('เพิ่มกิจกรรมแล้ว');
    setTitle('');
    setShowForm(false);
  };

  const sorted = [...calendarEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-5">
      <PageHeader title="Calendar" subtitle={`${calendarEvents.length} กิจกรรม`} action={
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00D4FF] text-[#0F1419] text-sm font-semibold"><Plus size={16} /> เพิ่ม</button>
      } />

      {showForm && (
        <form onSubmit={handleAdd} className="glass rounded-[24px] p-5 flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-[150px]"><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="ชื่อกิจกรรม" className="w-full bg-[#1E2730] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" required /></div>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="bg-[#1E2730] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30" />
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#00D4FF] text-[#0F1419] text-sm font-semibold">บันทึก</button>
          <button type="button" onClick={() => setShowForm(false)} className="p-2.5 rounded-xl bg-[#1E2730] text-[#8FA6C8]"><X size={16} /></button>
        </form>
      )}

      {sorted.length === 0 ? (
        <PageEmpty icon={CalendarDays} title="ไม่มีกิจกรรม" description="เพิ่มกิจกรรมในปฏิทิน" />
      ) : (
        <div className="space-y-2">
          {sorted.map((ev) => (
            <div key={ev.id} className="glass rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#00D4FF]/10 flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] text-[#8FA6C8]">{new Date(ev.date).toLocaleDateString('th-TH', { month: 'short' })}</span>
                <span className="text-sm font-bold text-[#00D4FF]">{new Date(ev.date).getDate()}</span>
              </div>
              <div className="flex-1"><p className="text-sm font-medium text-white">{ev.title}</p><p className="text-[11px] text-[#8FA6C8]">{ev.type} · {formatDate(ev.date)}</p></div>
              <button onClick={() => { deleteCalendarEvent(ev.id); toast.success('ลบแล้ว'); }} className="text-[#8FA6C8] hover:text-[#FF5C7A] text-xs">ลบ</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
