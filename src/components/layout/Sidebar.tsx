import {
  LayoutDashboard,
  Landmark,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Users,
  Ghost,
  BarChart3,
  CalendarDays,
  Bell,
  CheckSquare,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { PageId } from '@/lib/types';

const NAV_ITEMS: { id: PageId; label: string; icon: typeof LayoutDashboard; group?: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  { id: 'banks', label: 'Banks', icon: Landmark, group: 'finance' },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight, group: 'finance' },
  { id: 'income', label: 'Income', icon: TrendingUp, group: 'finance' },
  { id: 'banking-expenses', label: 'Expenses', icon: TrendingDown, group: 'finance' },
  { id: 'employees', label: 'Employees', icon: Users, group: 'ops' },
  { id: 'dead-money', label: 'Dead Money', icon: Ghost, group: 'ops' },
  { id: 'reports', label: 'Reports', icon: BarChart3, group: 'ops' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, group: 'tools' },
  { id: 'notifications', label: 'Notifications', icon: Bell, group: 'tools' },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, group: 'tools' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'system' },
];

const GROUP_LABELS: Record<string, string> = {
  main: '',
  finance: 'FINANCE',
  ops: 'OPERATIONS',
  tools: 'TOOLS',
  system: 'SYSTEM',
};

export function Sidebar() {
  const { currentPage, setPage, setGrokOpen } = useStore();
  const notifications = useStore((s) => s.notifications);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const groups = ['main', 'finance', 'ops', 'tools', 'system'];

  return (
    <aside className="hidden lg:flex flex-col w-[220px] shrink-0 h-[calc(100vh-72px)] sticky top-[72px] py-4 pr-2 overflow-y-auto">
      <nav className="flex flex-col gap-0.5">
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((i) => i.group === group);
          const label = GROUP_LABELS[group];
          return (
            <div key={group}>
              {label && (
                <p className="px-4 pt-4 pb-1.5 text-[10px] font-semibold tracking-widest text-[#A0A0A0]/60 uppercase select-none">
                  {label}
                </p>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                const hasNotif = item.id === 'notifications' && unreadCount > 0;
                return (
                  <button
                    key={item.id}
                    onClick={() => setPage(item.id)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left w-full relative',
                      active
                        ? 'bg-[#1E2730] text-white border border-[#00D4FF]/20 shadow-[0_0_10px_rgba(0,212,255,0.08)]'
                        : 'text-[#A0A0A0] hover:text-white hover:bg-[#1E2730]/50 border border-transparent'
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={17} className={active ? 'text-[#00D4FF]' : ''} />
                    <span className="flex-1">{item.label}</span>
                    {hasNotif && (
                      <span className="min-w-[18px] h-[18px] rounded-full bg-[#00D4FF] text-[#0F1419] text-[10px] font-bold flex items-center justify-center px-1">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="mt-auto pt-4">
        <button
          onClick={() => setGrokOpen(true)}
          className="w-full flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#00D4FF]/10 to-[#0099CC]/10 border border-[#00D4FF]/20 hover:border-[#00D4FF]/40 transition-all group"
        >
          <Sparkles size={16} className="text-[#00D4FF]" />
          <span className="text-xs font-semibold text-[#00D4FF]">Grok AI</span>
        </button>
      </div>
    </aside>
  );
}
