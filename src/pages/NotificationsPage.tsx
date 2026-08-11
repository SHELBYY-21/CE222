import { useStore } from '@/lib/store';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { PageHeader, PageEmpty } from '@/components/patterns/PageState';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';

const TYPE_COLORS = { info: '#00D4FF', success: '#2BEA9A', warning: '#FFD36A', error: '#FF5C7A' };

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, deleteNotification } = useStore();
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        subtitle={`${unread} ยังไม่อ่าน`}
        action={
          unread > 0 ? (
            <button onClick={markAllNotificationsRead} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E2730] text-[#8FA6C8] text-sm hover:text-white transition-colors">
              <CheckCheck size={16} /> อ่านทั้งหมด
            </button>
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <PageEmpty icon={Bell} title="ไม่มีการแจ้งเตือน" description="การแจ้งเตือนจะปรากฏที่นี่" />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const color = TYPE_COLORS[n.type];
            return (
              <div key={n.id} className={cn('glass rounded-2xl p-4 flex items-start gap-3', !n.isRead && 'border border-[#00D4FF]/20')}>
                <div className="w-2 h-2 rounded-full mt-2 shrink-0" style={{ background: color }} />
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm font-medium', n.isRead ? 'text-[#8FA6C8]' : 'text-white')}>{n.title}</p>
                  <p className="text-xs text-[#8FA6C8]/70 mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-[#8FA6C8]/50 mt-1">{formatDateTime(n.createdAt)}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  {!n.isRead && <button onClick={() => markNotificationRead(n.id)} className="p-1.5 rounded-lg hover:bg-[#1E2730] text-[#8FA6C8] hover:text-[#00D4FF]"><CheckCheck size={13} /></button>}
                  <button onClick={() => deleteNotification(n.id)} className="p-1.5 rounded-lg hover:bg-[#FF5C7A]/10 text-[#8FA6C8] hover:text-[#FF5C7A]"><Trash2 size={13} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
