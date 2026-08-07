import React, { useEffect, useState, useCallback } from "react";
import { Download, Share, X, Smartphone } from "lucide-react";
import { useI18n } from "../../lib/i18n";

const DISMISS_KEY = "atolyemcepte_install_dismissed_v1";
const DISMISS_DAYS = 7;

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    // iOS Safari
    window.navigator?.standalone === true
  );
}

function isIOS() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const iOSDevice = /iPad|iPhone|iPod/.test(ua);
  // iPadOS 13+ reports as Mac; detect touch
  const iPadOS =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return iOSDevice || iPadOS;
}

function recentlyDismissed() {
  try {
    const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (!ts) return false;
    return Date.now() - ts < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const { t } = useI18n();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [iosMode, setIosMode] = useState(false);

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return;

    // Android / Chrome / Edge: capture the install prompt
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIosMode(false);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    // iOS Safari has no beforeinstallprompt — show manual instructions.
    let iosTimer;
    if (isIOS()) {
      iosTimer = setTimeout(() => {
        if (!isStandalone()) {
          setIosMode(true);
          setVisible(true);
        }
      }, 1500);
    }

    const onInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
      try {
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
      } catch {
        /* noop */
      }
    };
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      if (iosTimer) clearTimeout(iosTimer);
    };
  }, []);

  const dismiss = useCallback(() => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* noop */
    }
  }, []);

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch {
      /* noop */
    }
    setDeferredPrompt(null);
    setVisible(false);
  }, [deferredPrompt]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom)+12px)]"
      data-testid="install-prompt"
    >
      <div className="pointer-events-auto w-full max-w-md overflow-hidden rounded-2xl border border-sky-500/30 bg-slate-900/95 shadow-[0_0_40px_rgba(2,132,199,0.25)] backdrop-blur-xl">
        <div className="flex items-start gap-3 p-4">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/25 to-orange-500/10 ring-1 ring-sky-500/40">
            <Smartphone className="h-5 w-5 text-sky-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-slate-50">
              {t("install.title")}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
              {iosMode ? t("install.ios") : t("install.desc")}
            </p>

            {!iosMode && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={handleInstall}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-all hover:bg-sky-400 active:scale-95"
                  data-testid="install-button"
                >
                  <Download className="h-4 w-4" />
                  {t("install.button")}
                </button>
                <button
                  onClick={dismiss}
                  className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-400 transition-colors hover:text-slate-200"
                  data-testid="install-later"
                >
                  {t("install.later")}
                </button>
              </div>
            )}

            {iosMode && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1.5 text-[11px] font-medium text-sky-300">
                <Share className="h-3.5 w-3.5" />
                {t("install.button")}
              </div>
            )}
          </div>
          <button
            onClick={dismiss}
            className="-mr-1 -mt-1 shrink-0 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-300"
            aria-label="close"
            data-testid="install-close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
