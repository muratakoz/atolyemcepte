import React, { useState } from "react";
import { Cpu, Zap, Boxes, Building2 } from "lucide-react";
import { IllustrationCycle, Logo, BrandName } from "./Illustration";
import ThemeToggle from "./ThemeToggle";
import { ALL_ILL, ILL_TAG, loadWorkshop, saveWorkshop } from "../../lib/brand";
import { LANGUAGES, useI18n } from "../../lib/i18n";

const JOBS = [
  { id: "cnc", label: "CNC Talaşlı", key: "welcome.job.cnc", Icon: Cpu, color: "#2F6BFF" },
  { id: "laser", label: "Lazer Kesim", key: "welcome.job.laser", Icon: Zap, color: "#22B8E8" },
  { id: "print3d", label: "3D Baskı", key: "welcome.job.print3d", Icon: Boxes, color: "#5B5BF0" },
  { id: "construction", label: "İnşaat", key: "welcome.job.construction", Icon: Building2, color: "#2C4C86" },
];
const TAGS = [
  ["CNC", "welcome.tag.cnc"],
  ["Lazer Kesim", "welcome.tag.laser"],
  ["3D Baskı", "welcome.tag.print3d"],
  ["İnşaat", "welcome.tag.construction"],
];

/**
 * İlk açılış: animasyonlu karşılama → "Atölyenizi tanıyalım" (firma adı + iş kolları).
 * mode="edit" ile Profil'den sadece tanışma formu açılır.
 */
export default function Welcome({ theme, onThemeChange, onDone, mode = "first" }) {
  const { t, lang, setLang } = useI18n();
  const prev = loadWorkshop() || {};
  const [step, setStep] = useState(mode === "edit" ? 1 : 0);
  const [closing, setClosing] = useState(false);
  const [tag, setTag] = useState("CNC");
  const [name, setName] = useState(prev.name || "");
  const [jobs, setJobs] = useState(prev.jobs || ["cnc"]);
  const [phone, setPhone] = useState(prev.phone || "");
  const [email, setEmail] = useState(prev.email || "");
  const [address, setAddress] = useState(prev.address || "");
  const [validityDays, setValidityDays] = useState(prev.validityDays || 15);
  const [delivery, setDelivery] = useState(prev.delivery || "");
  const [moreOpen, setMoreOpen] = useState(mode === "edit");

  const finish = (save) => {
    if (save)
      saveWorkshop({
        name: name.trim(),
        jobs,
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        validityDays: Math.max(1, Number(validityDays) || 15),
        delivery: delivery.trim(),
      });
    else if (!loadWorkshop()) saveWorkshop({ name: "", jobs });
    setClosing(true);
    setTimeout(() => onDone && onDone(save ? name.trim() : ""), 420);
  };
  const toggleJob = (id) =>
    setJobs((j) => (j.includes(id) ? j.filter((x) => x !== id) : [...j, id]));

  return (
    <div className={`ac-splash ${closing ? "out" : ""}`} data-testid="welcome-screen">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-6 pb-10 pt-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1" role="radiogroup" aria-label={t("welcome.language", "Dil")} data-testid="welcome-lang">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                role="radio"
                aria-checked={lang === l.code}
                aria-label={l.label}
                onClick={() => setLang(l.code)}
                className={`h-9 min-w-[42px] rounded-full px-2.5 text-xs font-bold uppercase transition-colors ${
                  lang === l.code ? "bg-[#2F6BFF] text-white" : "ac-card ac-sub"
                }`}
                style={{ borderRadius: 999 }}
                data-testid={`welcome-lang-${l.code}`}
              >
                {l.code}
              </button>
            ))}
          </div>
          <ThemeToggle theme={theme} onChange={onThemeChange} />
        </div>

        {step === 0 ? (
          <>
            <div className="mt-6 flex flex-col items-center gap-2">
              <Logo size={68} />
              <BrandName className="text-[21px] font-bold tracking-tight" />
            </div>
            <div className="relative mx-auto mt-4 h-[230px] w-full max-w-[300px]">
              <div className="ac-hero-glow" style={{ left: "50%", top: -40, right: "auto", transform: "translateX(-50%)" }} />
              <IllustrationCycle
                keys={ALL_ILL}
                className="h-full w-full"
                onChange={(k) => setTag(ILL_TAG[k])}
              />
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {TAGS.map(([tg, k]) => (
                <span
                  key={tg}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    tg === tag ? "bg-[#2F6BFF] text-white" : "ac-card ac-sub"
                  }`}
                  style={{ borderRadius: 999 }}
                >
                  {t(k, tg)}
                </span>
              ))}
            </div>
            <div className="mt-8 text-center">
              <h1 className="text-[32px] font-medium leading-tight tracking-tight">
                {t("welcome.hero1", "Cepteki atölyen,")}
                <br />
                <span style={{ color: "#2F6BFF" }}>{t("welcome.hero2", "teklifin hazır.")}</span>
              </h1>
              <p className="ac-sub mt-3 text-[15px] leading-relaxed">
                {t("welcome.sub1", "Ölçüyü gir, maliyeti gör,")}
                <br />
                {t("welcome.sub2", "teklifini saniyeler içinde gönder.")}
              </p>
            </div>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => setStep(1)}
              className="mt-10 h-14 w-full rounded-full bg-slate-50 text-base font-semibold text-slate-950"
              data-testid="welcome-start"
            >
              {t("welcome.start", "Başlayalım")}
            </button>
          </>
        ) : (
          <>
            <div className="mt-4 flex justify-center">
              <Logo size={56} />
            </div>
            <h2 className="mt-4 text-center text-[30px] font-medium leading-tight tracking-tight">
              {t("welcome.meet1", "Atölyenizi")}
              <br />
              <span style={{ color: "#2F6BFF" }}>{t("welcome.meet2", "tanıyalım")}</span>
            </h2>
            <p className="ac-sub mt-3 text-center text-sm leading-relaxed">
              {t("welcome.meetSub", "Size bu adla hitap edeceğiz. Tekliflerinizde ve PDF’lerinizde de bu bilgi görünecek.")}
            </p>

            <label className="ac-sub mb-2 ml-1 mt-6 block text-xs font-semibold" htmlFor="workshop-name">
              {t("welcome.nameLabel", "Atölye / Firma adı")}
            </label>
            <div className="ac-card rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-[#2F6BFF]/40">
              <input
                id="workshop-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("welcome.namePh", "Örn. Aköz Makine")}
                maxLength={60}
                autoComplete="organization"
                className="w-full bg-transparent text-lg font-semibold outline-none placeholder:font-medium placeholder:text-slate-500"
                data-testid="workshop-name-input"
              />
            </div>

            <p className="ac-sub mb-2 ml-1 mt-6 text-xs font-semibold">
              {t("welcome.jobsLabel", "Hangi işleri yapıyorsunuz? (birden fazla seçebilirsiniz)")}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {JOBS.map(({ id, label, key, Icon, color }) => {
                const on = jobs.includes(id);
                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => toggleJob(id)}
                    aria-pressed={on}
                    className={`ac-card flex items-center gap-2.5 rounded-2xl p-3 text-left text-[13.5px] font-semibold transition-shadow ${
                      on ? "ring-2 ring-[#2F6BFF]" : ""
                    }`}
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ background: color }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1 leading-tight" style={{ hyphens: "auto", overflowWrap: "anywhere" }}>{t(key, label)}</span>
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                      style={on ? { background: "#2F6BFF", color: "#fff" } : { border: "1.5px solid var(--app-line)" }}
                    >
                      {on ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className="mt-6 flex w-full items-center justify-between px-1 text-left text-xs font-semibold"
              aria-expanded={moreOpen}
            >
              <span className="ac-sub">{t("welcome.more", "Teklif bilgileri (isteğe bağlı)")}</span>
              <span style={{ color: "#2F6BFF" }}>{moreOpen ? t("welcome.hide", "Gizle") : t("welcome.add", "Ekle")}</span>
            </button>
            {moreOpen && (
              <div className="mt-2 space-y-2" data-testid="workshop-more">
                <p className="ac-sub px-1 text-[11.5px] leading-snug">
                  {t("welcome.moreSub", "Müşteriye giden PDF tekliflerin altında görünür.")}
                </p>
                {[
                  [t("welcome.phone", "Telefon"), phone, setPhone, "tel", t("welcome.phonePh", "0 5xx xxx xx xx")],
                  [t("welcome.email", "E-posta"), email, setEmail, "email", t("welcome.emailPh", "ornek@firma.com")],
                  [t("welcome.address", "Adres / Şehir"), address, setAddress, "text", t("welcome.addressPh", "Örn. İkitelli OSB, İstanbul")],
                  [t("welcome.delivery", "Teslim süresi"), delivery, setDelivery, "text", t("welcome.deliveryPh", "Örn. Sipariş onayından itibaren 7 iş günü")],
                ].map(([label, val, set, type, ph]) => (
                  <div key={label} className="ac-card rounded-2xl px-4 py-2.5">
                    <span className="ac-sub block text-[11px] font-medium">{label}</span>
                    <input
                      type={type}
                      value={val}
                      onChange={(e) => set(e.target.value)}
                      placeholder={ph}
                      className="w-full bg-transparent text-[15px] font-semibold outline-none placeholder:font-normal placeholder:text-slate-500"
                    />
                  </div>
                ))}
                <div className="ac-card flex items-center justify-between rounded-2xl px-4 py-2.5">
                  <span className="ac-sub text-[12px] font-medium">{t("welcome.validity", "Teklif geçerlilik süresi")}</span>
                  <span className="flex items-center gap-1">
                    <input
                      type="number"
                      min="1"
                      max="365"
                      inputMode="numeric"
                      value={validityDays}
                      onChange={(e) => setValidityDays(e.target.value)}
                      className="w-14 bg-transparent text-right text-[15px] font-semibold outline-none"
                    />
                    <span className="ac-sub text-sm">{t("welcome.days", "gün")}</span>
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => finish(true)}
              className="mt-8 h-14 w-full rounded-full bg-[#2F6BFF] text-base font-semibold text-white shadow-[0_10px_24px_rgba(47,107,255,0.35)]"
              data-testid="welcome-save"
            >
              {mode === "edit" ? t("welcome.save", "Kaydet") : t("welcome.start", "Başlayalım")}
            </button>
            <button
              type="button"
              onClick={() => finish(false)}
              className="ac-sub mt-3 text-sm font-semibold"
            >
              {mode === "edit" ? t("welcome.cancel", "Vazgeç") : t("welcome.skip", "Şimdilik geç")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
