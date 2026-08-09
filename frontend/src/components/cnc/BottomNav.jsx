import React from "react";
import { Home, Calculator, FileText, BarChart3, User } from "lucide-react";
import { useI18n } from "../../lib/i18n";
import AdBanner from "./AdBanner";

const ITEMS = [
  { key: "home", Icon: Home, label: "m.nav.home" },
  { key: "calc", Icon: Calculator, label: "m.nav.calc" },
  { key: "quotes", Icon: FileText, label: "m.nav.quotes" },
  { key: "reports", Icon: BarChart3, label: "m.nav.reports" },
  { key: "profile", Icon: User, label: "m.nav.profile" },
];

export default function BottomNav({ activeTab, onChange, showAd = false }) {
  const { t } = useI18n();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 flex flex-col"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      data-testid="bottom-nav"
    >
      {showAd && <AdBanner />}
      <div className="flex justify-center">
        <ul className="flex w-full max-w-lg items-stretch justify-between border-t border-white/10 bg-slate-950/90 px-2 backdrop-blur-xl lg:mb-4 lg:rounded-2xl lg:border lg:shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
        {ITEMS.map(({ key, Icon, label }) => {
          const active = activeTab === key;
          return (
            <li key={key} className="flex-1">
              <button
                onClick={() => onChange(key)}
                aria-label={t(label)}
                aria-current={active ? "page" : undefined}
                data-testid={`nav-${key}`}
                className="group relative flex w-full flex-col items-center justify-center py-2.5"
              >
                <span
                  className={`absolute top-0 h-0.5 w-8 rounded-full transition-all ${
                    active ? "bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.7)]" : "bg-transparent"
                  }`}
                />
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                    active
                      ? "bg-orange-500/15 text-orange-400"
                      : "text-slate-500 group-hover:text-slate-300"
                  }`}
                >
                  <Icon
                    className={`h-6 w-6 ${active ? "neon-text-orange" : ""}`}
                    strokeWidth={active ? 2.4 : 2}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      </div>
    </nav>
  );
}
