import React, { useMemo, useState } from "react";
import {
  Cpu,
  Zap,
  Boxes,
  Building2,
  FileText,
  Trash2,
  RotateCcw,
  Settings2,
  BarChart3,
  Wallet,
  ChevronRight,
  ShieldCheck,
  ScrollText,
  Crown,
  Check,
} from "lucide-react";
import { useI18n } from "../../lib/i18n";
import { loadQuotes, deleteQuote, clearQuotes } from "../../lib/quoteHistory";
import LanguageSwitcher from "./LanguageSwitcher";
import CurrencySwitcher from "./CurrencySwitcher";

const MODULES = [
  { id: "cnc", Icon: Cpu, tint: "sky" },
  { id: "laser", Icon: Zap, tint: "orange" },
  { id: "print3d", Icon: Boxes, tint: "sky" },
  { id: "construction", Icon: Building2, tint: "orange" },
];

const MODULE_LABEL = {
  cnc: "module.cnc",
  laser: "module.laser",
  print3d: "module.print3d",
  construction: "module.construction",
};

function useMoney(currency, locale) {
  return (n) =>
    `${Number(n || 0).toLocaleString(locale || "tr-TR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })} ${currency || "₺"}`;
}

function Stat({ Icon, label, value, accent = "sky" }) {
  const ring = accent === "orange" ? "ring-orange-500/30" : "ring-sky-500/30";
  const col = accent === "orange" ? "text-orange-400" : "text-sky-400";
  return (
    <div className={`data-card rounded-xl p-4 ring-1 ${ring}`}>
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${col}`} />
        <span className="label-tech text-[0.6rem]">{label}</span>
      </div>
      <div className="mt-2 font-mono text-xl font-bold text-slate-50">{value}</div>
    </div>
  );
}

/* ─────────── HOME ─────────── */
export function HomeView({ currency, locale, onOpenModule }) {
  const { t } = useI18n();
  const quotes = useMemo(() => loadQuotes(), []);
  const money = useMoney(currency, locale);
  const totalRevenue = quotes.reduce(
    (s, q) => s + (q.totalOrderPrice || q.customerPrice || 0),
    0,
  );

  return (
    <div className="space-y-6" data-testid="view-home">
      <div className="glass-card rounded-2xl p-5">
        <h2 className="text-xl font-black text-slate-50">{t("m.home.hi")}</h2>
        <p className="mt-1 text-sm text-slate-400">{t("m.home.sub")}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat Icon={FileText} label={t("m.home.count")} value={quotes.length} accent="sky" />
        <Stat Icon={Wallet} label={t("m.home.revenue")} value={money(totalRevenue)} accent="orange" />
      </div>

      <div>
        <h3 className="label-tech mb-3 text-[0.65rem]">{t("m.home.quick")}</h3>
        <div className="grid grid-cols-2 gap-3">
          {MODULES.map(({ id, Icon, tint }) => {
            const col = tint === "orange" ? "text-orange-400" : "text-sky-400";
            const ring = tint === "orange" ? "ring-orange-500/30" : "ring-sky-500/30";
            return (
              <button
                key={id}
                onClick={() => onOpenModule(id)}
                data-testid={`home-module-${id}`}
                className={`glass-card flex items-center gap-3 rounded-xl p-4 text-left ring-1 ${ring} transition-transform active:scale-95`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-lg bg-white/5 ${col}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-slate-100">
                    {t(MODULE_LABEL[id])}
                  </span>
                  <span className="block truncate text-[11px] text-slate-500">
                    {t(`${MODULE_LABEL[id]}.sub`)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─────────── QUOTES ─────────── */
export function QuotesView({ currency, locale, onPick }) {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const quotes = useMemo(() => loadQuotes(), [tick]);
  const money = useMoney(currency, locale);

  const remove = (id) => {
    deleteQuote(id);
    setTick((x) => x + 1);
  };
  const clearAll = () => {
    clearQuotes();
    setTick((x) => x + 1);
  };

  return (
    <div className="space-y-4" data-testid="view-quotes">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-slate-50">{t("m.quotes.title")}</h2>
        {quotes.length > 0 && (
          <button
            onClick={clearAll}
            data-testid="quotes-clear"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:border-rose-500/50 hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t("m.quotes.clear")}
          </button>
        )}
      </div>

      {quotes.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
          {t("m.empty")}
        </div>
      ) : (
        <ul className="space-y-3">
          {quotes.map((q) => (
            <li
              key={q.id}
              className="glass-card rounded-xl p-4"
              data-testid="quote-item"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-sky-400">
                      {t(MODULE_LABEL[q.moduleId] || "module.cnc")}
                    </span>
                    <span className="truncate text-[11px] text-slate-500">
                      {new Date(q.createdAt).toLocaleDateString(locale || "tr-TR")}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-sm font-bold text-slate-100">
                    {q.customerName || q.projectName || "—"}
                  </div>
                  <div className="mt-0.5 font-mono text-base font-bold text-orange-400">
                    {money(q.totalOrderPrice || q.customerPrice)}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <button
                    onClick={() => onPick(q)}
                    data-testid="quote-restore"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-300 hover:bg-sky-500/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t("m.quotes.restore")}
                  </button>
                  <button
                    onClick={() => remove(q.id)}
                    data-testid="quote-delete"
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t("m.quotes.delete")}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ─────────── REPORTS ─────────── */
export function ReportsView({ currency, locale }) {
  const { t } = useI18n();
  const quotes = useMemo(() => loadQuotes(), []);
  const money = useMoney(currency, locale);

  const total = quotes.length;
  const revenue = quotes.reduce(
    (s, q) => s + (q.totalOrderPrice || q.customerPrice || 0),
    0,
  );
  const avg = total ? revenue / total : 0;

  const byModule = useMemo(() => {
    const acc = {};
    quotes.forEach((q) => {
      const m = q.moduleId || "cnc";
      acc[m] = (acc[m] || 0) + 1;
    });
    return acc;
  }, [quotes]);
  const maxCount = Math.max(1, ...Object.values(byModule));

  return (
    <div className="space-y-5" data-testid="view-reports">
      <h2 className="text-lg font-black text-slate-50">{t("m.reports.title")}</h2>

      {total === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
          {t("m.empty")}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stat Icon={FileText} label={t("m.reports.count")} value={total} accent="sky" />
            <Stat Icon={Wallet} label={t("m.reports.revenue")} value={money(revenue)} accent="orange" />
            <Stat Icon={BarChart3} label={t("m.reports.avg")} value={money(avg)} accent="sky" />
          </div>

          <div className="glass-card rounded-2xl p-5">
            <h3 className="label-tech mb-4 text-[0.65rem]">{t("m.reports.byModule")}</h3>
            <div className="space-y-3">
              {Object.entries(byModule).map(([m, c]) => (
                <div key={m}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-300">
                      {t(MODULE_LABEL[m] || "module.cnc")}
                    </span>
                    <span className="font-mono text-slate-400">{c}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-orange-500"
                      style={{ width: `${(c / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────── PROFILE ─────────── */
export function ProfileView({
  settings,
  onChangeCurrency,
  onOpenAdmin,
  isPremium = false,
  onTogglePremium = () => {},
  onOpenPaywall = () => {},
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-5" data-testid="view-profile">
      <h2 className="text-lg font-black text-slate-50">{t("m.profile.title")}</h2>

      {/* Subscription card */}
      <div
        className={`rounded-2xl p-5 ring-1 ${
          isPremium
            ? "bg-gradient-to-br from-orange-500/15 to-sky-500/10 ring-orange-500/40"
            : "glass-card ring-white/10"
        }`}
        data-testid="subscription-card"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown
              className={`h-5 w-5 ${isPremium ? "text-orange-400" : "text-slate-500"}`}
            />
            <span className="label-tech text-[0.65rem]">{t("m.sub.title")}</span>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest ${
              isPremium
                ? "bg-orange-500/20 text-orange-300"
                : "bg-slate-800 text-slate-400"
            }`}
            data-testid="subscription-status"
          >
            {isPremium ? t("m.sub.premium") : t("m.sub.free")}
          </span>
        </div>

        <ul className="mt-4 space-y-2">
          {[t("m.sub.perk1"), t("m.sub.perk2")].map((perk) => (
            <li key={perk} className="flex items-center gap-2 text-sm text-slate-300">
              <Check className="h-4 w-4 shrink-0 text-emerald-400" />
              {perk}
            </li>
          ))}
        </ul>

        <button
          onClick={isPremium ? onTogglePremium : onOpenPaywall}
          data-testid="subscription-toggle"
          className={`mt-4 w-full rounded-xl px-4 py-3 text-sm font-bold transition-transform active:scale-[0.98] ${
            isPremium
              ? "border border-slate-700 bg-slate-800/60 text-slate-300 hover:text-rose-300"
              : "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-[0_0_20px_rgba(249,115,22,0.35)]"
          }`}
        >
          {isPremium ? t("m.sub.cancel") : t("m.sub.go")}
        </button>

        <p className="mt-2 text-center text-[10px] text-slate-500">
          {isPremium ? t("m.sub.active") : t("m.sub.note")}
        </p>
      </div>

      <div className="glass-card rounded-2xl p-5">
        <h3 className="label-tech mb-4 text-[0.65rem]">{t("m.profile.prefs")}</h3>
        <div className="flex flex-wrap items-center gap-3">
          <LanguageSwitcher />
          <CurrencySwitcher value={settings.currency} onChange={onChangeCurrency} />
        </div>
      </div>

      <button
        onClick={onOpenAdmin}
        data-testid="profile-admin"
        className="glass-card flex w-full items-center justify-between rounded-2xl p-5 text-left transition-transform active:scale-[0.98]"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/15 text-orange-400">
            <Settings2 className="h-5 w-5" />
          </span>
          <span className="text-sm font-bold text-slate-100">{t("m.profile.admin")}</span>
        </span>
        <ChevronRight className="h-5 w-5 text-slate-500" />
      </button>

      <div className="glass-card rounded-2xl p-5">
        <h3 className="label-tech mb-3 text-[0.65rem]">{t("m.profile.devs")}</h3>
        <p className="text-sm font-bold text-slate-100">Murat Aköz &amp; Sevde Nur Korkmaz</p>
        <p className="mt-1 text-[11px] text-slate-500">
          Founder · Developer · UI/UX Designer
        </p>
      </div>

      <div className="glass-card rounded-2xl p-5">
        <h3 className="label-tech mb-3 text-[0.65rem]">{t("m.profile.legal")}</h3>
        <div className="space-y-2">
          <a
            href="/privacy.html"
            data-testid="profile-privacy"
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-sky-400"
          >
            <ShieldCheck className="h-4 w-4 text-sky-400" />
            {t("footer.privacy")}
          </a>
          <a
            href="/terms.html"
            data-testid="profile-terms"
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-sky-400"
          >
            <ScrollText className="h-4 w-4 text-sky-400" />
            {t("footer.terms")}
          </a>
        </div>
      </div>

      <div className="text-center text-[11px] text-slate-600">
        AtölyemCepte · v2.7
      </div>
    </div>
  );
}
