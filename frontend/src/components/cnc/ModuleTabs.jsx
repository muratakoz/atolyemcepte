import React from "react";
import { Cpu, Zap, Box, HardHat, Lock } from "lucide-react";
import { useI18n } from "../../lib/i18n";

export const MODULES = [
  { id: "cnc", icon: Cpu, active: true },
  { id: "laser", icon: Zap, active: true },
  { id: "print3d", icon: Box, active: true },
  { id: "construction", icon: HardHat, active: true },
];

const PREMIUM_ONLY = [];

export default function ModuleTabs({ value, onChange, isPremium = false }) {
  const { t } = useI18n();
  return (
    <nav
      className="glass-card flex flex-wrap gap-1.5 rounded-2xl p-1.5"
      data-testid="module-tabs"
      aria-label="Module selector"
    >
      {MODULES.map((m) => {
        const Icon = m.icon;
        const isActive = value === m.id;
        const locked = !isPremium && PREMIUM_ONLY.includes(m.id);
        const disabled = !m.active;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => !disabled && onChange(m.id)}
            disabled={disabled}
            data-testid={`module-tab-${m.id}`}
            data-active={isActive}
            data-locked={locked}
            className={`group relative flex min-w-[140px] flex-1 items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-all ${
              isActive
                ? "bg-[#2F6BFF] shadow-[0_8px_20px_rgba(47,107,255,0.3)]"
                : disabled
                  ? "cursor-not-allowed opacity-40"
                  : "hover:bg-slate-800/40"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${
                isActive
                  ? "bg-white/20 ring-white/30 text-white"
                  : "bg-slate-900/70 ring-slate-800 text-slate-400 group-hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-bold tracking-tight ${
                  isActive ? "text-white" : "text-slate-200"
                }`}
              >
                {t(`module.${m.id}`)}
              </p>
              <p
                className={`font-mono text-[10px] uppercase tracking-widest ${
                  isActive ? "text-white/80" : "text-slate-500"
                }`}
              >
                {t(`module.${m.id}.sub`)}
              </p>
            </div>
            {isActive && (
              <span className="hidden" />
            )}
            {locked && (
              <span
                className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-950/80 ring-1 ring-orange-500/40"
                data-testid={`module-lock-${m.id}`}
                title="Premium"
              >
                <Lock className="h-3 w-3 text-orange-400" />
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
