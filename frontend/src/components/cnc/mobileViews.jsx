import React, { useEffect, useMemo, useState } from "react";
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
  MessageCircle,
  BookOpen,
} from "lucide-react";
import { useI18n } from "../../lib/i18n";
import { IllustrationCycle } from "./Illustration";
import { ALL_ILL, ILL_TAG, workshopName, loadWorkshop } from "../../lib/brand";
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
const TAG_KEY = {
  CNC: "welcome.tag.cnc",
  "Lazer Kesim": "welcome.tag.laser",
  "3D Baskı": "welcome.tag.print3d",
  İnşaat: "welcome.tag.construction",
};
const MOD_STYLE = {
  cnc: { c1: "#2F6BFF", c2: "#7FB2FF" },
  laser: { c1: "#22B8E8", c2: "#BFF1FF" },
  print3d: { c1: "#5B5BF0", c2: "#C9C2FF" },
  construction: { c1: "#2C4C86", c2: "#A9C4E8" },
};

export function HomeView({ currency, locale, onOpenModule, onOpenTab }) {
  const { t } = useI18n();
  const quotes = useMemo(() => loadQuotes(), []);
  const money = useMoney(currency, locale);
  const totalRevenue = quotes.reduce(
    (s, q) => s + (q.totalOrderPrice || q.customerPrice || 0),
    0,
  );
  const [firm, setFirm] = useState(() => workshopName());
  const [tag, setTag] = useState("CNC");
  useEffect(() => {
    const on = () => setFirm(workshopName());
    window.addEventListener("atolyemcepte-workshop", on);
    return () => window.removeEventListener("atolyemcepte-workshop", on);
  }, []);

  return (
    <div className="space-y-4" data-testid="view-home">
      {/* Karşılama: firma adı + sırayla değişen illüstrasyonlar */}
      <div
        className="ac-card relative h-[250px] overflow-hidden p-5 sm:h-[280px]"
        data-testid="home-hero"
      >
        <div className="ac-hero-glow" />
        <div className="relative z-[1] flex h-full flex-col">
          {firm ? (
            <>
              <p className="ac-sub text-[15px] font-medium">{t("home.welcome", "Atölyenize hoş geldiniz")}</p>
              <h2 className="mt-1 max-w-[60%] text-[28px] font-semibold leading-tight tracking-tight text-slate-50">
                {firm}
              </h2>
            </>
          ) : (
            <h2 className="text-[28px] font-semibold leading-tight tracking-tight text-slate-50">
              {t("home.welcome1", "Atölyenize")}
              <br />
              <span style={{ color: "#2F6BFF" }}>{t("home.welcome2", "hoş geldiniz")}</span>
            </h2>
          )}
          <div className="flex-1" />
          <span className="w-fit rounded-full bg-[#2F6BFF] px-3 py-1 text-[11px] font-semibold text-white">
            {t(TAG_KEY[tag] || "welcome.tag.cnc", tag)}
          </span>
        </div>
        <div className="pointer-events-none absolute bottom-3 right-3 h-[168px] w-[200px] sm:h-[200px] sm:w-[240px]">
          <IllustrationCycle
            keys={ALL_ILL}
            onChange={(k) => setTag(ILL_TAG[k])}
            className="h-full w-full"
          />
        </div>
      </div>

      <h3 className="px-1 pt-2 text-sm font-semibold text-slate-50">{t("m.home.quick")}</h3>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {MODULES.map(({ id, Icon }) => {
          const st = MOD_STYLE[id] || MOD_STYLE.cnc;
          return (
            <button
              key={id}
              onClick={() => onOpenModule(id)}
              data-testid={`home-module-${id}`}
              className="ac-card relative flex min-h-[112px] flex-col justify-between gap-3 overflow-hidden p-3 text-left transition-transform active:scale-[0.97]"
            >
              <span
                className="ac-blob"
                style={{ background: `radial-gradient(circle, ${st.c2}, ${st.c1} 60%)` }}
              />
              <span
                className="relative flex h-9 w-9 items-center justify-center rounded-xl text-white"
                style={{ background: st.c1 }}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="relative block min-w-0">
                <span className="block truncate text-sm font-semibold text-slate-50">
                  {t(MODULE_LABEL[id])}
                </span>
                <span className="ac-sub block truncate text-[11.5px]">
                  {t(`${MODULE_LABEL[id]}.sub`)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Atölye rehberi */}
      <button
        type="button"
        onClick={() => onOpenTab && onOpenTab("guide")}
        className="ac-card relative flex w-full items-center gap-3 overflow-hidden px-3.5 py-3 text-left transition-transform active:scale-[0.98]"
        data-testid="home-guide"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: "#2F6BFF" }}>
          <BookOpen className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-slate-50">{t("guide.title", "Atölye rehberi")}</span>
          <span className="ac-sub block truncate text-[11.5px]">
            {t("guide.home.sub", "Devir/ilerleme, diş tablosu, malzemeler, toleranslar")}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {/* Özet: modül kartlarının altında */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onOpenTab && onOpenTab("quotes")}
          className="ac-card flex items-center gap-3 px-3.5 py-3 text-left"
          data-testid="home-stat-count"
        >
          <span className="ac-card2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-300">
            <FileText className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0">
            <span className="block text-lg font-semibold tabular-nums text-slate-50">{quotes.length}</span>
            <span className="ac-sub block truncate text-[11px]">{t("m.home.count")}</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => onOpenTab && onOpenTab("reports")}
          className="ac-card flex items-center gap-3 px-3.5 py-3 text-left"
          data-testid="home-stat-revenue"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent2-500/15 text-accent2-500">
            <Wallet className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-lg font-semibold tabular-nums text-slate-50">{money(totalRevenue)}</span>
            <span className="ac-sub block truncate text-[11px]">{t("m.home.revenue")}</span>
          </span>
        </button>
      </div>
    </div>
  );
}

/* ─────────── QUOTES ─────────── */
export function QuotesView({ currency, locale, onPick, onPdf, onWhatsApp }) {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);
  const [open, setOpen] = useState(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const quotes = useMemo(() => loadQuotes(), [tick]);
  const money = useMoney(currency, locale);
  const remove = (id) => {
    if (!window.confirm(t("quotes.delete.sure", "Bu teklif silinsin mi?"))) return;
    deleteQuote(id);
    setTick((x) => x + 1);
  };
  const clearAll = () => {
    if (!window.confirm(t("quotes.clear.sure", "Tüm kayıtlı teklifler silinsin mi?"))) return;
    clearQuotes();
    setTick((x) => x + 1);
  };
  const btn =
    "inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-transform active:scale-95";
  return (
    <div className="space-y-3" data-testid="view-quotes">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-50">{t("m.quotes.title")}</h2>
        {quotes.length > 0 && (
          <button
            onClick={clearAll}
            data-testid="quotes-clear"
            className={`${btn} ac-card ac-sub`}
            style={{ borderRadius: 999 }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t("m.quotes.clear")}
          </button>
        )}
      </div>
      {quotes.length === 0 ? (
        <div className="ac-card p-8 text-center">
          <p className="text-base font-semibold text-slate-50">{t("quotes.none", "Henüz kayıtlı teklif yok")}</p>
          <p className="ac-sub mt-1 text-sm">{t("m.empty")}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {quotes.map((q) => {
            const isOpen = open === q.id;
            const d = new Date(q.createdAt);
            const total = q.totalOrderPrice || q.customerPrice || 0;
            const rows = [
              [t("quotes.row.module", "Modül"), t(MODULE_LABEL[q.moduleId] || "module.cnc")],
              [t("quotes.row.customer", "Müşteri"), q.customerName || "—"],
              [t("quotes.row.project", "Proje / Parça"), q.projectName || "—"],
              [t("quotes.row.material", "Malzeme"), q.materialLabel || q.pdfPayload?.material?.label || "—"],
              [t("quotes.row.qty", "Adet"), q.quantity || 1],
              [t("quotes.row.unit", "Birim fiyat"), money(q.customerPrice)],
              [t("quotes.row.total", "Toplam"), money(total)],
              [t("quotes.row.date", "Tarih"), `${d.toLocaleDateString(locale || "tr-TR")} ${d.toLocaleTimeString(locale || "tr-TR", { hour: "2-digit", minute: "2-digit" })}`],
            ];
            return (
              <li key={q.id} className="ac-card overflow-hidden" data-testid="quote-item">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : q.id)}
                  className="flex w-full items-start gap-3 p-4 text-left"
                  aria-expanded={isOpen}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#2F6BFF]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#2F6BFF]">
                        {t(MODULE_LABEL[q.moduleId] || "module.cnc")}
                      </span>
                      <span className="ac-sub truncate text-[11px]">
                        {d.toLocaleDateString(locale || "tr-TR")}
                      </span>
                    </div>
                    <div className="mt-1.5 truncate text-[15px] font-semibold text-slate-50">
                      {q.customerName || q.projectName || "—"}
                    </div>
                    {q.customerName && q.projectName && (
                      <div className="ac-sub truncate text-xs">{q.projectName}</div>
                    )}
                    <div className="mt-1 text-lg font-semibold tabular-nums text-accent2-500">
                      {money(total)}
                    </div>
                  </div>
                  <ChevronRight
                    className={`mt-1 h-5 w-5 shrink-0 text-slate-500 transition-transform ${isOpen ? "rotate-90" : ""}`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 pb-4" data-testid="quote-detail">
                    <div className="ac-inp rounded-2xl px-3 py-1">
                      {rows.map(([k, v]) => (
                        <div
                          key={k}
                          className="ac-line flex justify-between gap-3 border-b border-dashed py-2 text-[13px] last:border-0"
                        >
                          <span className="ac-sub">{k}</span>
                          <span className="truncate text-right font-semibold text-slate-50">{v}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {q.pdfPayload ? (
                        <>
                          <button
                            onClick={() => onPdf && onPdf(q)}
                            className={`${btn} bg-[#2F6BFF] text-white`}
                            data-testid="quote-pdf"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            {t("quotes.pdf", "PDF aç / paylaş")}
                          </button>
                          <button
                            onClick={() => onWhatsApp && onWhatsApp(q)}
                            className={`${btn} bg-[#25D366] text-white`}
                            data-testid="quote-whatsapp"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </button>
                        </>
                      ) : (
                        <p className="ac-sub col-span-2 text-[11.5px]">
                          {t("quotes.legacy", "Bu teklif eski sürümde kaydedildi. PDF için “Hesaplamaya yükle” deyip PDF Oluştur’a basın.")}
                        </p>
                      )}
                      <button
                        onClick={() => onPick(q)}
                        className={`${btn} ac-card text-slate-200`}
                        style={{ borderRadius: 999 }}
                        data-testid="quote-restore"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        {t("quotes.restore", "Hesaplamaya yükle")}
                      </button>
                      <button
                        onClick={() => remove(q.id)}
                        className={`${btn} ac-card text-red-500`}
                        style={{ borderRadius: 999 }}
                        data-testid="quote-delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("m.quotes.delete")}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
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
  onEditWorkshop = () => {},
  settings,
  onChangeCurrency,
  onOpenAdmin,
  isPremium = false,
  showSubscription = true,
  onTogglePremium = () => {},
  onOpenPaywall = () => {},
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-5" data-testid="view-profile">
      <h2 className="text-lg font-black text-slate-50">{t("m.profile.title")}</h2>

      {/* Atölye / firma bilgisi */}
      <div className="ac-card flex items-center gap-3 p-4" data-testid="profile-workshop">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2F6BFF] text-white">
          <Building2 className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="ac-sub block text-[11.5px]">{t("profile.workshop", "Atölye / Firma")}</span>
          <span className="block truncate text-base font-semibold text-slate-50">
            {workshopName() || t("profile.noName", "Firma adı girilmedi")}
          </span>
        </span>
        <button
          type="button"
          onClick={onEditWorkshop}
          className="ac-inp ac-line rounded-full border px-3 py-1.5 text-xs font-semibold text-slate-200"
          data-testid="profile-workshop-edit"
        >
          {t("proj.edit", "Düzenle")}
        </button>
      </div>

      {/* Teklif bilgileri: müşteri PDF'inin altında görünür */}
      <div className="ac-card p-4" data-testid="profile-quote-info">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-slate-50">{t("profile.quoteInfo", "Teklif bilgileri")}</h3>
          <button
            type="button"
            onClick={onEditWorkshop}
            className="ac-inp ac-line rounded-full border px-3 py-1.5 text-xs font-semibold text-slate-200"
          >
            {t("proj.edit", "Düzenle")}
          </button>
        </div>
        {(() => {
          const w = loadWorkshop() || {};
          return [
            [t("welcome.phone", "Telefon"), w.phone],
            [t("welcome.email", "E-posta"), w.email],
            [t("profile.address", "Adres"), w.address],
            [t("welcome.delivery", "Teslim süresi"), w.delivery],
            [t("profile.validity", "Teklif geçerliliği"), `${w.validityDays || 15} ${t("welcome.days", "gün")}`],
          ].map(([k, v]) => (
            <div key={k} className="ac-line flex justify-between gap-3 border-b border-dashed py-2 text-[13px] last:border-0">
              <span className="ac-sub">{k}</span>
              <span className={`max-w-[60%] truncate text-right ${v ? "font-semibold text-slate-50" : "ac-sub"}`}>
                {v || t("profile.notSet", "Girilmedi")}
              </span>
            </div>
          ));
        })()}
        <p className="ac-sub mt-1 text-[11px]">{t("welcome.moreSub", "Müşteriye giden PDF tekliflerin altında görünür.")}</p>
      </div>

      {/* Subscription card (sadece abonelik açıkken) */}
      {showSubscription && (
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
      )}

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
