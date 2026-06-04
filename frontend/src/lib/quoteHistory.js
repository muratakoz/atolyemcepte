// Persisted saved quotes in localStorage (separate key from settings).
const KEY = "cnc_dashboard_quotes_v1";

export function loadQuotes() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveQuote(snapshot) {
  const list = loadQuotes();
  const entry = {
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    ...snapshot,
  };
  list.unshift(entry); // newest first
  // keep last 100
  const trimmed = list.slice(0, 100);
  localStorage.setItem(KEY, JSON.stringify(trimmed));
  return entry;
}

export function deleteQuote(id) {
  const list = loadQuotes().filter((q) => q.id !== id);
  localStorage.setItem(KEY, JSON.stringify(list));
  return list;
}

export function clearQuotes() {
  localStorage.removeItem(KEY);
}
