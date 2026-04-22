import React, { useEffect, useMemo, useState } from "react";
import { Cpu, Settings2, Zap } from "lucide-react";
import { Button } from "../components/ui/button";
import InputPanel from "../components/cnc/InputPanel";
import ResultsPanel from "../components/cnc/ResultsPanel";
import AdminSettings from "../components/cnc/AdminSettings";
import {
  calculateQuote,
  loadSettings,
  saveSettings,
  MATERIALS,
  COMPLEXITY,
} from "../lib/cnc";
import { generateQuotePDF } from "../lib/pdf";
import { buildWhatsAppMessage } from "../lib/whatsapp";
import { toast } from "sonner";

export default function CNCDashboard() {
  const [customerName, setCustomerName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [length, setLength] = useState("100");
  const [width, setWidth] = useState("80");
  const [height, setHeight] = useState("40");
  const [materialKey, setMaterialKey] = useState("aluminum");
  const [complexityKey, setComplexityKey] = useState("moderate");
  const [settings, setSettings] = useState(() => loadSettings());
  const [adminOpen, setAdminOpen] = useState(false);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const result = useMemo(
    () =>
      calculateQuote({
        length,
        width,
        height,
        materialKey,
        complexityKey,
        settings,
      }),
    [length, width, height, materialKey, complexityKey, settings],
  );

  const isValid =
    Number(length) > 0 &&
    Number(width) > 0 &&
    Number(height) > 0 &&
    result.totalQuote > 0;

  const handleGeneratePDF = () => {
    if (!isValid) {
      toast.error("Geçersiz veri", {
        description: "Lütfen geçerli boyutlar ve ayarlar girin.",
      });
      return;
    }
    const id = generateQuotePDF({
      customerName,
      projectName,
      length,
      width,
      height,
      material: MATERIALS[materialKey],
      complexity: COMPLEXITY[complexityKey],
      result,
      settings,
    });
    toast.success("PDF teklif oluşturuldu", {
      description: `Dosya indirildi: ${id}.pdf`,
    });
  };

  const handleShareWhatsApp = () => {
    if (!isValid) {
      toast.error("Geçersiz veri", {
        description: "Paylaşmadan önce geçerli boyutlar girin.",
      });
      return;
    }
    const { url } = buildWhatsAppMessage({
      customerName,
      projectName,
      length,
      width,
      height,
      material: MATERIALS[materialKey],
      complexity: COMPLEXITY[complexityKey],
      result,
      settings,
    });
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("WhatsApp açılıyor", {
      description: "Teklif mesajı hazır; sohbeti seçip gönderebilirsiniz.",
    });
  };

  return (
    <div className="cnc-bg min-h-screen">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        {/* Header */}
        <header
          className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-6"
          data-testid="dashboard-header"
        >
          <div className="flex items-center gap-4">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-sky-500/5 ring-1 ring-sky-500/40">
              <Cpu className="h-6 w-6 text-sky-400 neon-text-sky" />
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-500 opacity-60" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-orange-500" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black uppercase tracking-tight text-slate-50 sm:text-3xl">
                  CNC Teklif Panosu
                </h1>
                <span className="hidden rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-sky-400 sm:inline">
                  v1.1
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
                Endüstriyel hassasiyette anlık fiyatlandırma motoru
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 sm:flex">
              <Zap className="h-3.5 w-3.5 text-sky-400" />
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
                Realtime
              </span>
            </div>
            <Button
              onClick={() => setAdminOpen(true)}
              variant="outline"
              className="h-11 border-slate-800 bg-slate-900/60 font-semibold text-slate-200 hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-400"
              data-testid="admin-settings-trigger"
            >
              <Settings2 className="mr-2 h-4 w-4" />
              Ayarlar
            </Button>
          </div>
        </header>

        {/* Main grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 lg:gap-8">
          <div className="md:col-span-7 lg:col-span-8">
            <InputPanel
              length={length}
              width={width}
              height={height}
              setLength={setLength}
              setWidth={setWidth}
              setHeight={setHeight}
              materialKey={materialKey}
              setMaterialKey={setMaterialKey}
              complexityKey={complexityKey}
              setComplexityKey={setComplexityKey}
              customerName={customerName}
              setCustomerName={setCustomerName}
              projectName={projectName}
              setProjectName={setProjectName}
            />

            {/* Info strip */}
            <div
              className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
              data-testid="info-strip"
            >
              <InfoTile
                label="Yoğunluk"
                value={`${MATERIALS[materialKey].density}`}
                unit="g/cm³"
              />
              <InfoTile
                label="İşlenebilirlik"
                value={`×${MATERIALS[materialKey].machinability}`}
                unit="katsayı"
              />
              <InfoTile
                label="Karmaşıklık"
                value={`×${COMPLEXITY[complexityKey].multiplier}`}
                unit={COMPLEXITY[complexityKey].label}
              />
              <InfoTile
                label="Temel Hız"
                value={`×${settings.baseSpeed}`}
                unit="makine"
              />
            </div>
          </div>

          <div className="md:col-span-5 lg:col-span-4">
            <ResultsPanel
              result={result}
              settings={settings}
              onGeneratePDF={handleGeneratePDF}
              onShareWhatsApp={handleShareWhatsApp}
              isValid={isValid}
            />
          </div>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-6 text-[11px] text-slate-500">
          <span className="font-mono uppercase tracking-widest">
            © CNC Teklif Panosu · Endüstriyel
          </span>
          <span className="font-mono">
            Hesaplamalar tahmini olup bilgilendirme amaçlıdır.
          </span>
        </footer>
      </div>

      <AdminSettings
        open={adminOpen}
        onOpenChange={setAdminOpen}
        settings={settings}
        onSave={setSettings}
      />
    </div>
  );
}

const InfoTile = ({ label, value, unit }) => (
  <div className="data-card rounded-lg p-3">
    <div className="label-tech text-[0.6rem]">{label}</div>
    <div className="mt-1 flex items-baseline gap-1.5">
      <span className="font-mono text-lg font-bold text-slate-100">
        {value}
      </span>
      <span className="font-mono text-[10px] text-slate-500">{unit}</span>
    </div>
  </div>
);
