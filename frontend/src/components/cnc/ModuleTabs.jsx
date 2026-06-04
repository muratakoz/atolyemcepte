import React from "react";
import { Cpu, Zap, Box, HardHat } from "lucide-react";

export const MODULES = [
  {
    id: "cnc",
    label: "CNC Talaşlı",
    sub: "Freze / Torna",
    icon: Cpu,
    active: true,
  },
  {
    id: "laser",
    label: "Lazer Kesim",
    sub: "Sac / Levha",
    icon: Zap,
    active: true,
  },
  {
    id: "print3d",
    label: "3D Baskı",
    sub: "FDM / SLA / Metal",
    icon: Box,
    active: true,
  },
  {
    id: "construction",
    label: "İnşaat",
    sub: "Kaba · İnce · MEP",
    icon: HardHat,
    active: true,
  },
];

export default function ModuleTabs({ value, onChange }) {
  return (
    <nav
      className="glass-card flex flex-wrap gap-1.5 rounded-2xl p-1.5"
      data-testid="module-tabs"
      aria-label="Modül seçimi"
    >
      {MODULES.map((m) => {
        const Icon = m.icon;
        const isActive = value === m.id;
        const disabled = !m.active;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => !disabled && onChange(m.id)}
            disabled={disabled}
            data-testid={`module-tab-${m.id}`}
            data-active={isActive}
            className={`group relative flex min-w-[140px] flex-1 items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-all ${
              isActive
                ? "bg-gradient-to-br from-orange-500/20 via-orange-500/10 to-transparent ring-1 ring-orange-500/40 shadow-[0_0_20px_rgba(249,115,22,0.18)]"
                : disabled
                  ? "cursor-not-allowed opacity-40"
                  : "hover:bg-slate-800/40"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${
                isActive
                  ? "bg-orange-500/20 ring-orange-500/50 text-orange-300"
                  : "bg-slate-900/70 ring-slate-800 text-slate-400 group-hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-bold tracking-tight ${
                  isActive ? "text-orange-200" : "text-slate-200"
                }`}
              >
                {m.label}
              </p>
              <p
                className={`font-mono text-[10px] uppercase tracking-widest ${
                  isActive ? "text-orange-400/80" : "text-slate-500"
                }`}
              >
                {m.sub}
              </p>
            </div>
            {isActive && (
              <span className="absolute inset-x-3 -bottom-px h-px bg-gradient-to-r from-transparent via-orange-400/60 to-transparent" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
