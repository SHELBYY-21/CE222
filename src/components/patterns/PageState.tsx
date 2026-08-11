import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';
import type { LucideIcon } from 'lucide-react';

export function PageLoading({ label = 'กำลังโหลด...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <Spinner className="text-[#00D4FF]" />
      <p className="text-sm text-[#8FA6C8]">{label}</p>
    </div>
  );
}

export function PageEmpty({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="glass rounded-[24px] p-12 text-center">
      <Icon size={40} className="mx-auto mb-3 text-[#8FA6C8]/30" />
      <p className="text-white text-sm font-medium">{title}</p>
      {description && <p className="text-[#8FA6C8] text-xs mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="glass rounded-[24px] p-8 text-center border border-[#FF5C7A]/20">
      <p className="text-[#FF5C7A] text-sm font-medium">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 rounded-xl text-xs font-medium bg-[#FF5C7A]/10 text-[#FF5C7A] hover:bg-[#FF5C7A]/20 transition-colors"
        >
          ลองอีกครั้ง
        </button>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h2 className="text-xl font-bold text-white">{title}</h2>
        {subtitle && <p className="text-sm text-[#8FA6C8]">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
  prefix = '฿',
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  color: string;
  sub?: string;
  prefix?: string;
}) {
  return (
    <div
      className="glass rounded-[24px] p-5 flex flex-col gap-2"
      style={{ boxShadow: `0 0 20px ${color}18, inset 0 1px 0 ${color}18` }}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#8FA6C8] font-medium uppercase tracking-wide">{label}</p>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon size={16} style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-bold font-mono text-white">
        {prefix}{new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}
      </p>
      {sub && <p className="text-[11px] text-[#8FA6C8]">{sub}</p>}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        'w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#1E2730] border border-[rgba(255,255,255,0.08)] text-sm text-white placeholder:text-[#8FA6C8]/60 focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30',
        className
      )}
    />
  );
}
