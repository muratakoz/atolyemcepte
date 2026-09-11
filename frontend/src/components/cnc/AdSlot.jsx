import React from "react";
import { Capacitor } from "@capacitor/core";
import AdBanner from "./AdBanner";
import AdMobBanner from "./AdMobBanner";

/**
 * AdSlot — picks the right ad renderer for the current runtime:
 *   • Native Android (Capacitor)  → real AdMob banner (AdMobBanner)
 *   • Web / PWA / preview          → the reserved placeholder slot (AdBanner)
 *
 * This keeps the web app 100% unchanged while the native build shows real ads.
 */
export default function AdSlot() {
  const isNative =
    typeof Capacitor?.isNativePlatform === "function" &&
    Capacitor.isNativePlatform();

  if (isNative) return <AdMobBanner />;
  return <AdBanner />;
}
