import React, { useEffect, useState } from "react";
import { ILL, LOGO_SVG } from "../../lib/brand";

/**
 * Sırayla değişen animasyonlu illüstrasyonlar (Matruşka'daki değişen yüz gibi).
 * keys: ["cnc","cncz","laser","print","build"] içinden seçilenler.
 * "cncz" (torna yakın çekimi) kısa süre görünür.
 */
export function IllustrationCycle({ keys, className = "", onChange }) {
  const [i, setI] = useState(0);
  const list = keys && keys.length ? keys : ["cnc"];
  useEffect(() => {
    setI(0);
  }, [list.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (onChange) onChange(list[i]);
    if (list.length < 2) return undefined;
    const ms = list[i] === "cncz" ? 1500 : 2400;
    const id = setTimeout(() => setI((x) => (x + 1) % list.length), ms);
    return () => clearTimeout(id);
  }, [i, list.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`ill-stage ill-art ${className}`} aria-hidden="true">
      {list.map((k, idx) => (
        <div
          key={k}
          className={`ill-frame ${idx === i ? "on" : ""}`}
          dangerouslySetInnerHTML={{ __html: ILL[k] || "" }}
        />
      ))}
    </div>
  );
}

export function Logo({ size = 40, className = "" }) {
  return (
    <span
      className={`inline-block shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{
        __html: LOGO_SVG.replace("<svg ", `<svg width="${size}" height="${size}" `),
      }}
    />
  );
}

export function BrandName({ className = "" }) {
  return (
    <span className={className}>
      Atölyem<span style={{ color: "#2F6BFF" }}>Cepte</span>
    </span>
  );
}
