import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";
import { Save, RotateCcw, Wrench, Coins, Gauge, TrendingUp } from "lucide-react";
import {
  MATERIALS,
  MATERIAL_CATEGORIES,
  materialsByCategory,
  DEFAULT_SETTINGS,
} from "../../lib/cnc";
import { toast } from "sonner";

export default function AdminSettings({ open, onOpenChange, settings, onSave }) {
  const [local, setLocal] = useState(settings);

  useEffect(() => {
    if (open) setLocal(settings);
  }, [open, settings]);

  const updatePrice = (key, value) => {
    setLocal((s) => ({
      ...s,
      prices: { ...s.prices, [key]: Number(value) || 0 },
    }));
  };

  const handleSave = () => {
    onSave(local);
    toast.success("Ayarlar kaydedildi", {
      description: "Yeni fiyatlar anlık hesaplamaya uygulandı.",
    });
    onOpenChange(false);
  };

  const handleReset = () => {
    setLocal({ ...DEFAULT_SETTINGS });
    toast.info("Varsayılan değerler yüklendi", {
      description: "Kaydetmek için 'Kaydet' butonuna basın.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl border-slate-800 bg-slate-950/95 backdrop-blur-xl"
        data-testid="admin-settings-dialog"
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10 ring-1 ring-orange-500/30">
              <Wrench className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-50">
                Yönetici Ayarları
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Malzeme fiyatları ve makine parametrelerini güncelleyin. Değerler
                tarayıcınızda yerel olarak saklanır.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[65vh] space-y-6 overflow-y-auto px-1 py-3">
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Coins className="h-4 w-4 text-sky-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Malzeme Fiyatları
              </h3>
              <span className="ml-auto label-tech text-[0.6rem]">
                ₺ / kg
              </span>
            </div>

            <div className="space-y-4">
              {Object.entries(materialsByCategory()).map(([cat, keys]) =>
                keys.length === 0 ? null : (
                  <div key={cat}>
                    <div className="mb-2 flex items-center gap-2">
                      <span className="h-px flex-1 bg-slate-800" />
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-sky-400/80">
                        {MATERIAL_CATEGORIES[cat]}
                      </span>
                      <span className="h-px flex-1 bg-slate-800" />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {keys.map((k) => {
                        const m = MATERIALS[k];
                        return (
                          <div
                            key={k}
                            className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/60 p-3"
                          >
                            <div className="flex-1 min-w-0">
                              <Label
                                htmlFor={`price-${k}`}
                                className="text-xs font-semibold text-slate-200"
                              >
                                {m.label}
                              </Label>
                              <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                                ρ {m.density} · μ {m.machinability}
                              </p>
                            </div>
                            <div className="relative w-28 shrink-0">
                              <Input
                                id={`price-${k}`}
                                type="number"
                                min="0"
                                step="0.01"
                                value={local.prices[k]}
                                onChange={(e) => updatePrice(k, e.target.value)}
                                className="h-10 border-slate-800 bg-slate-950 pr-10 text-right font-mono font-semibold text-slate-100 focus-visible:ring-sky-500/40"
                                data-testid={`price-input-${k}`}
                              />
                              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                                ₺
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ),
              )}
            </div>
          </section>

          <Separator className="bg-slate-800" />

          <section>
            <div className="mb-3 flex items-center gap-2">
              <Gauge className="h-4 w-4 text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Makine Parametreleri
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                <Label
                  htmlFor="hourly-rate"
                  className="text-xs font-semibold text-slate-200"
                >
                  Saatlik Makine Ücreti
                </Label>
                <p className="mt-0.5 mb-3 font-mono text-[10px] text-slate-500">
                  Toplam saatlik işletme maliyeti
                </p>
                <div className="relative">
                  <Input
                    id="hourly-rate"
                    type="number"
                    min="0"
                    step="1"
                    value={local.machineHourlyRate}
                    onChange={(e) =>
                      setLocal((s) => ({
                        ...s,
                        machineHourlyRate: Number(e.target.value) || 0,
                      }))
                    }
                    className="h-11 border-slate-800 bg-slate-950 pr-14 font-mono text-lg font-bold text-slate-100 focus-visible:ring-sky-500/40"
                    data-testid="hourly-rate-input"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                    ₺/sa
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                <Label
                  htmlFor="base-speed"
                  className="text-xs font-semibold text-slate-200"
                >
                  Temel İşleme Hızı
                </Label>
                <p className="mt-0.5 mb-3 font-mono text-[10px] text-slate-500">
                  Makineye özel ayar katsayısı (1.0 = standart)
                </p>
                <div className="relative">
                  <Input
                    id="base-speed"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={local.baseSpeed}
                    onChange={(e) =>
                      setLocal((s) => ({
                        ...s,
                        baseSpeed: Number(e.target.value) || 0.1,
                      }))
                    }
                    className="h-11 border-slate-800 bg-slate-950 pr-14 font-mono text-lg font-bold text-slate-100 focus-visible:ring-sky-500/40"
                    data-testid="base-speed-input"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                    ×
                  </span>
                </div>
              </div>
            </div>
          </section>

          <Separator className="bg-slate-800" />

          <section>
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-orange-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Ticari Ayarlar
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-4">
                <Label
                  htmlFor="profit-margin"
                  className="text-xs font-semibold text-slate-200"
                >
                  Kâr Marjı
                </Label>
                <p className="mt-0.5 mb-3 font-mono text-[10px] text-slate-500">
                  Maliyet üzerine eklenecek yüzde
                </p>
                <div className="relative">
                  <Input
                    id="profit-margin"
                    type="number"
                    min="0"
                    step="1"
                    value={local.profitMarginPct}
                    onChange={(e) =>
                      setLocal((s) => ({
                        ...s,
                        profitMarginPct: Number(e.target.value) || 0,
                      }))
                    }
                    className="h-11 border-slate-800 bg-slate-950 pr-14 font-mono text-lg font-bold text-orange-300 focus-visible:ring-orange-500/40"
                    data-testid="profit-margin-input"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                    %
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                <Label
                  htmlFor="scrap-pct"
                  className="text-xs font-semibold text-slate-200"
                >
                  Hurda / Fire Payı
                </Label>
                <p className="mt-0.5 mb-3 font-mono text-[10px] text-slate-500">
                  Malzeme maliyetine eklenecek yüzde
                </p>
                <div className="relative">
                  <Input
                    id="scrap-pct"
                    type="number"
                    min="0"
                    step="1"
                    value={local.scrapPct}
                    onChange={(e) =>
                      setLocal((s) => ({
                        ...s,
                        scrapPct: Number(e.target.value) || 0,
                      }))
                    }
                    className="h-11 border-slate-800 bg-slate-950 pr-14 font-mono text-lg font-bold text-slate-100 focus-visible:ring-sky-500/40"
                    data-testid="scrap-pct-input"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-500">
                    %
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <DialogFooter className="gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={handleReset}
            className="border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-slate-100"
            data-testid="reset-defaults-btn"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Varsayılan
          </Button>
          <Button
            onClick={handleSave}
            className="bg-orange-500 font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_15px_rgba(249,115,22,0.4)] hover:bg-orange-400"
            data-testid="save-settings-btn"
          >
            <Save className="mr-2 h-4 w-4" />
            Kaydet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
