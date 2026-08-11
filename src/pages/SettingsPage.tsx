import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/patterns/PageState';
import { Settings, Volume2, Bell } from 'lucide-react';

export default function SettingsPage() {
  const { settings, updateSettings } = useStore();

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" subtitle="การตั้งค่าระบบ" />

      <div className="glass rounded-[24px] p-5 space-y-5">
        <div className="flex items-center gap-3">
          <Settings size={18} className="text-[#00D4FF]" />
          <h3 className="text-sm font-semibold text-white">ทั่วไป</h3>
        </div>

        <div className="flex items-center justify-between py-3 border-b border-[rgba(255,255,255,0.06)]">
          <div className="flex items-center gap-3">
            <Volume2 size={16} className="text-[#8FA6C8]" />
            <div>
              <p className="text-sm text-white">เสียงแจ้งเตือน</p>
              <p className="text-[11px] text-[#8FA6C8]">เปิด/ปิดเสียงเมื่อมีรายการใหม่</p>
            </div>
          </div>
          <button
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`w-11 h-6 rounded-full transition-colors relative ${settings.soundEnabled ? 'bg-[#00D4FF]' : 'bg-[#1E2730]'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${settings.soundEnabled ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <Bell size={16} className="text-[#8FA6C8]" />
            <div>
              <p className="text-sm text-white">เกณฑ์แจ้งเตือน</p>
              <p className="text-[11px] text-[#8FA6C8]">จำนวนรายการก่อนแจ้งเตือน</p>
            </div>
          </div>
          <input
            type="number"
            value={settings.notificationThreshold}
            onChange={(e) => updateSettings({ notificationThreshold: parseInt(e.target.value) || 5 })}
            className="w-16 bg-[#1E2730] rounded-xl px-3 py-2 text-sm font-mono text-white text-center focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/30"
            min="1"
            max="100"
          />
        </div>
      </div>

      <div className="glass rounded-[24px] p-5">
        <p className="text-xs text-[#8FA6C8]">CE Empire OS · Data Architecture v2</p>
        <p className="text-[10px] text-[#8FA6C8]/50 mt-1">ข้อมูลจัดเก็บใน LocalStorage · พร้อมย้ายไป Supabase/PostgreSQL</p>
      </div>
    </div>
  );
}
