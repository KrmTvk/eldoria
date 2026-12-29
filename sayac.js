// ELDORIA 3.5.0: giriş ekranında yapılan paketlerin tahmini süre sayacı.
//   Süreler sayac.json'dan okunur; o dosya oyundan ayrı güncellenebilir. Okunamazsa sayaç hiç görünmez.
import { yontem, Text, Btn, Icon } from "./yenilikler.js";
import { el } from "./cuzdan.js";
const { E } = window.eldoria;
let P = null, sonra = null;
const oku = () => fetch("./sayac.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (Array.isArray(j?.paket)) (P = j.paket.slice(0, 20).map((p, i) => ({ no: i + 1, ad: String(p.ad ?? ""), yazi: String(p.yazi ?? ""), ikon: String(p.ikon ?? "kum").replace(/[^a-z0-9_]/g, ""), bitti: !!p.bitti, son: Date.parse(p.son ?? "") || 0 }))), sonra?.(); }).catch(() => {});
oku();
const iki = (n) => String(n).padStart(2, "0");
const kalan = (p) => { const s = Math.round((p.son - Date.now()) / 1000); return p.bitti ? "Oyunda" : !p.son ? "Sırada" : s <= 0 ? "Çok yakında" : `${s >= 3600 ? Math.floor(s / 3600) + ":" : ""}${iki(Math.floor((s % 3600) / 60))}:${iki(s % 60)}`; };
/** Kendi kendini yürüten süre yazısı; ekrandan kalkınca durur */
const sure = (p, c) => { const e = el("em", c, kalan(p)); if (!p.bitti && p.son) { const t = setInterval(() => { if (!e.isConnected && e.$g) return clearInterval(t); e.$g ||= e.isConnected; const y = kalan(p); if (e.textContent !== y) e.textContent = y; }, 1000); } return e; };
yontem(E.FrontScreens, "Start", function (eski) {
  eski();
  const kok = this.body.el, koy = () => {
    const p = P?.find((x) => !x.bitti), satir = kok.querySelector(":scope > .giris-satir");
    if (!p || !satir || this.page === "paket" || kok.querySelector(".giris-sayac")) return;
    const d = el("button", "giris-sayac", Icon("zaman_kumu", "gs-ikon").el, el("span", "", el("b", "", `${p.no}. paket: ${p.ad}`), el("small", "", "tahmini süre")), sure(p, ""));
    d.type = "button";
    d.addEventListener("click", () => this.Page("paket"));
    satir.after(d);
  };
  sonra = koy;
  koy();
});
yontem(E.FrontScreens, "Build", function (eski) {
  eski();
  if (this.page !== "paket") return;
  this.safe.EnableInClassList("haber-mode", true);
  this.logo.EnableInClassList("compact", true);
  this.body.Add(Text("Paketler", "section first"));
  for (const p of P ?? []) this.body.el.append(el("div", "gs-paket" + (p.bitti ? " bitti" : ""), Icon(p.ikon, "gs-ikon").el, el("div", "", el("b", "", `${p.no}. ${p.ad}`), el("small", "", p.yazi)), sure(p, "")));
  this.body.Add(Text("Süreler tahminidir. Paket erken ya da geç gelebilir.", "text muted"));
  this.body.Add(Btn("Geri", "btn", () => this.Page("start")));
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.giris-sayac { display: flex; align-items: center; gap: 9px; width: 100%; margin: 9px 0 0; padding: 6px 12px 6px 8px; text-align: left; color: #f4e6c8; border: 1px solid #6b4b2c; background: linear-gradient(90deg, #1c1310e6, #0f0b0de6); }
.giris-sayac:active { border-color: #e0ab52; }
.gs-ikon.gs-ikon { width: 34px; height: 34px; flex: 0 0 34px; margin: 0; }
.giris-sayac span { flex: 1; min-width: 0; } .giris-sayac b, .gs-paket b { display: block; font: 15.5px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; }
.giris-sayac small, .gs-paket small { font: 14px/1.2 'AlegreyaSans-Medium'; color: #bdae95; }
.giris-sayac em, .gs-paket em { flex: 0 0 auto; font: normal 18px/1 'AlegreyaSans-ExtraBold'; font-variant-numeric: tabular-nums; color: #ffcf6a; }
.gs-paket { display: flex; align-items: center; gap: 11px; padding: 9px 11px; margin: 0 0 7px; border: 1px solid #6b4b2c; background: linear-gradient(100deg, #3a2616bf, #120d0ed9); }
.gs-paket > div:not(.gs-ikon) { flex: 1 1 0; min-width: 0; } .gs-paket.bitti { border-color: #37482a; background: #0f0d0dd9; } .gs-paket.bitti em { font-size: 15px; color: #a8dc84; }
.landscape .giris-sayac { margin-top: 6px; padding: 3px 10px; }
` }));
