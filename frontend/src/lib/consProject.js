// İnşaat keşif listesi (çok kalemli proje) — tarayıcıda saklanır
const KEY = "atolyemcepte_cons_project_v1";

export const DEFAULT_PROJECT = {
  items: [],
  contingencyPct: 5,
  payment: { advance: 30, progress: 40, final: 30 },
  durationNote: "",
};

export function loadProject(settings) {
  const base = {
    ...DEFAULT_PROJECT,
    contingencyPct: Number(settings?.construction?.contingencyPct ?? DEFAULT_PROJECT.contingencyPct),
    payment: { ...DEFAULT_PROJECT.payment, ...(settings?.construction?.payment || {}) },
  };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return base;
    const p = JSON.parse(raw);
    return {
      ...base,
      ...p,
      items: Array.isArray(p.items) ? p.items : [],
      payment: { ...base.payment, ...(p.payment || {}) },
    };
  } catch {
    return base;
  }
}

export function saveProject(project) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(project));
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
}

export const newItemId = () =>
  `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Kalemin kısa ölçü özeti: ilk iki sayısal alan (ör. "6 m × 8 m" veya "80 m²")
export function itemSummary(sub, values) {
  if (!sub) return "";
  const nums = sub.inputs.filter((f) => f.type === "number" && f.suffix && !/₺/.test(f.suffix));
  const parts = nums.slice(0, 3).map((f) => `${String(values?.[f.key] ?? f.default).replace(".", ",")} ${f.suffix}`);
  return parts.join(" · ");
}
