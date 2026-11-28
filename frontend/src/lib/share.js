// PDF paylaşma / indirme yardımcıları.
// Android (Play Store uygulaması ve Chrome): sistem paylaşım menüsü açılır,
// kullanıcı WhatsApp, e-posta, Drive vb. seçip PDF'i dosya olarak gönderebilir.
// Paylaşım desteklenmiyorsa PDF indirilir.

export function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function canShareFiles() {
  try {
    if (typeof navigator === "undefined" || !navigator.canShare) return false;
    const f = new File([new Blob(["x"], { type: "application/pdf" })], "t.pdf", {
      type: "application/pdf",
    });
    return navigator.canShare({ files: [f] });
  } catch {
    return false;
  }
}

/** PDF'i paylaşım menüsüyle gönderir; olmazsa indirir. "shared" | "downloaded" | "cancelled" döner. */
export async function sharePdf({ blob, fileName, title, text }) {
  if (canShareFiles()) {
    try {
      const file = new File([blob], fileName, { type: "application/pdf" });
      await navigator.share({ files: [file], title: title || fileName, text: text || "" });
      return "shared";
    } catch (e) {
      if (e && e.name === "AbortError") return "cancelled";
    }
  }
  downloadBlob(blob, fileName);
  return "downloaded";
}
