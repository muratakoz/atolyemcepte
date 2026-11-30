import React from "react";
import { Sun, Moon } from "lucide-react";
import { useI18n } from "../../lib/i18n";

/** Açık / koyu tema düğmesi (iki seçenekli hap). */
export default function ThemeToggle({ theme, onChange, className = "" }) {
  const { t } = useI18n();
  const btn = (val, Icon, label) => (
    <button
      type="button"
      onClick={() => onChange(val)}
      aria-label={label}
      aria-pressed={theme === val}
      className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
        theme === val ? "bg-[#2F6BFF] text-white" : "text-slate-500 hover:text-slate-200"
      }`}
      data-testid={`theme-${val}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
  return (
    <div
      className={`ac-card flex items-center gap-0.5 rounded-full p-1 ${className}`}
      style={{ borderRadius: 999 }}
    >
      {btn("light", Sun, t("theme.light", "Açık tema"))}
      {btn("dark", Moon, t("theme.dark", "Koyu tema"))}
    </div>
  );
}
