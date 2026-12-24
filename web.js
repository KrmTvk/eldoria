// Yalnızca GitHub Pages sürümünde: çevrimdışı çalışma ve ana ekrana ekleme.
import { yontem, Text } from "./yenilikler.js";
const { E } = window.eldoria;
E.GameSettings.OnlineAllowed = false; // çevrim içi mod ayrı bir sunucu ister

performance.setResourceTimingBufferSize?.(3000);
const uygulama = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
yontem(E.FrontScreens, "Start", function (eski) {
  eski();
  if (!uygulama) this.body.Add(Text(iphone ? "Tam ekran oynamak için: Paylaş, sonra Ana Ekrana Ekle." : "Tam ekran oynamak için tarayıcı menüsünden ana ekrana ekle.", "text muted"));
});
/* Ana ekrandaki iPhone uygulaması: gerçek boy html'in ölçüsüdür, innerHeight kısa kalabiliyor */
const kok = document.documentElement;
if (kok.classList.contains("ios-uygulama")) {
  /* Simge yeni ayarla eklendiyse sayfa saat şeridinin altından başlar (pay 0); süs yukarıdan kesilmesin */
  const pay = document.createElement("div");
  pay.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;height:env(safe-area-inset-top,0px)";
  document.body.append(pay);
  const olc = () => {
    if (globalThis.$ekran) return; // klavye açık
    kok.classList.toggle("opak", pay.getBoundingClientRect().height < 1);
    const h = Math.round(kok.getBoundingClientRect().height);
    globalThis.$boy = h > innerHeight && h - innerHeight < 90 ? h : null;
  };
  olc();
  for (const [o, ad] of [[window, "resize"], [window, "orientationchange"], [window, "pageshow"], [document, "visibilitychange"]]) o.addEventListener(ad, () => (olc(), setTimeout(olc, 350)));
  for (const t of [200, 800, 2000]) setTimeout(() => (olc(), window.dispatchEvent(new Event("resize"))), t);
}
const sw = "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost") ? navigator.serviceWorker : null;
sw?.register("sw.js").catch(() => {});
navigator.storage?.persist?.().catch(() => {});
/* Her şey indikten sonra eksik kalan dosyalar da önbelleğe alınır: oyun internetsiz de baştan sona çalışır */
window.addEventListener("eldoria-indi", async () => {
  const k = await sw?.ready.catch(() => null);
  if (!k?.active) return;
  const kok = new URL("./", document.baseURI).href, l = new Set([location.href.split("#")[0], kok, new URL("app.webmanifest", kok).href]);
  for (const e of performance.getEntriesByType("resource")) if (e.name.startsWith(kok) && !e.name.includes("sw.js")) l.add(e.name.split("#")[0]);
  const A = window.eldoria.$asama ?? {};
  for (const f in A.dam ?? {}) l.add(new URL("assets/" + f + "?v=" + A.dam[f], kok).href);
  for (const [f] of A.images ?? []) l.add(new URL("assets/" + f, kok).href);
  for (const f of A.ui ?? []) l.add(new URL("assets/" + f, kok).href);
  for (const q of Object.values(A.k ?? {})) for (const [f] of q.packs) l.add(new URL("assets/" + f, kok).href); // şenlikler internetsiz de açılsın
  sw.addEventListener("message", (o) => o.data?.t === "tamam" && (window.eldoria.cevrimdisi = true));
  k.active.postMessage({ t: "indir", l: [...l] });
});
