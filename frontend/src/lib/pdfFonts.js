// Unicode font loader for jsPDF — embeds Roboto Regular which covers
// Latin (incl. Turkish ç, ğ, ı, İ, ö, ş, ü) + Cyrillic (Russian).
// Loaded ONCE on first PDF generation, then cached in module scope.
// Source: https://cdn.jsdelivr.net/npm/@fontsource/roboto/files/roboto-all-400-normal.woff -- TTF needed for jsPDF
// We use a small base64-encoded TTF subset that ships pre-rendered with Roboto.
// To avoid bundling a huge font, we fetch at runtime from jsdelivr and cache.

const ROBOTO_TTF_URL =
  "https://cdn.jsdelivr.net/gh/googlefonts/roboto@v2.138/src/hinted/Roboto-Regular.ttf";
const ROBOTO_BOLD_URL =
  "https://cdn.jsdelivr.net/gh/googlefonts/roboto@v2.138/src/hinted/Roboto-Bold.ttf";

let cachedRegular = null;
let cachedBold = null;
let loadPromise = null;

async function fetchAsBase64(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Font fetch failed: ${res.status}`);
  const buf = await res.arrayBuffer();
  // Convert to base64 via chunked btoa (large files would overflow direct)
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function ensureRobotoFont() {
  if (cachedRegular && cachedBold) return { cachedRegular, cachedBold };
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    try {
      const [reg, bold] = await Promise.all([
        fetchAsBase64(ROBOTO_TTF_URL),
        fetchAsBase64(ROBOTO_BOLD_URL),
      ]);
      cachedRegular = reg;
      cachedBold = bold;
      return { cachedRegular, cachedBold };
    } catch (e) {
      console.warn(
        "Roboto Unicode font yüklenemedi, helvetica fallback kullanılacak",
        e,
      );
      cachedRegular = null;
      cachedBold = null;
      throw e;
    }
  })();
  return loadPromise;
}

export function installRobotoFont(doc, fonts) {
  if (!fonts?.cachedRegular || !fonts?.cachedBold) return false;
  doc.addFileToVFS("Roboto-Regular.ttf", fonts.cachedRegular);
  doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
  doc.addFileToVFS("Roboto-Bold.ttf", fonts.cachedBold);
  doc.addFont("Roboto-Bold.ttf", "Roboto", "bold");
  doc.setFont("Roboto", "normal");
  return true;
}
