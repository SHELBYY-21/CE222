import { Crown, ArrowRight, Shield, Zap, Globe } from 'lucide-react';
import { CommandCenterBackground } from './CommandCenterBackground';

interface LandingScreenProps {
  onEnter: () => void;
}

export function LandingScreen({ onEnter }: LandingScreenProps) {
  return (
    <div className="ce-empire relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-5 font-sans">
      <CommandCenterBackground />

      {/* Overlay gradient */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(212,175,55,0.06)_0%,transparent_70%)]" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {/* Logo mark */}
        <div className="ce-anim-crown mb-4">
          <Crown className="size-14 ce-gold-text drop-shadow-[0_0_18px_rgba(212,175,55,0.5)]" />
        </div>

        {/* Wordmark */}
        <div className="ce-anim-logo">
          <h1 className="text-5xl font-black tracking-tight">
            <span className="ce-chrome-text">CE</span>
            <span className="ml-3 text-2xl font-light tracking-[0.5em] ce-gold-text align-middle">
              EMPIRE
            </span>
          </h1>
          <p className="mt-1.5 text-[11px] tracking-[0.45em] text-white/35 uppercase">
            Financial Command Center
          </p>
        </div>

        <div className="my-7 ce-divider w-full ce-rise-1" />

        {/* Stats row */}
        <div className="ce-rise-2 grid grid-cols-3 gap-3 w-full mb-7">
          {[
            { icon: Shield, label: 'Secure', val: '256-bit' },
            { icon: Zap, label: 'Real-time', val: 'Live' },
            { icon: Globe, label: 'Thai Banks', val: '21+' },
          ].map(({ icon: Icon, label, val }) => (
            <div key={label} className="ce-panel rounded-2xl px-2 py-3 flex flex-col items-center gap-1">
              <Icon className="size-4 ce-gold-text opacity-70" />
              <p className="text-[10px] text-white/40">{label}</p>
              <p className="text-xs font-bold ce-chrome-text">{val}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={onEnter}
          className="ce-cta ce-rise-3 ce-sheen w-full rounded-2xl py-4 flex items-center justify-center gap-3"
        >
          <span className="text-sm font-semibold tracking-wide ce-chrome-text">
            เข้าสู่ศูนย์บัญชาการ
          </span>
          <ArrowRight className="size-4 ce-gold-text" />
        </button>

        <p className="ce-rise-4 mt-5 text-[11px] text-white/25 tracking-wider">
          BUILD &nbsp;•&nbsp; GROW &nbsp;•&nbsp; EMPOWER
        </p>
      </div>
    </div>
  );
}
