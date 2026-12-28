// ELDORIA 1.19.0: iki aşamalı açılış. Giriş ekranı yarı boyda dosyayla açılır; yaratıklar dünyaya girmeden, diyar ve gemiler arka planda iner.
import { yontem, oyun as gun0 } from "./yenilikler.js";
import { diyar } from "./diyar.js";
const { E, R, assets, gun } = window.eldoria;
const M = { b: false, c: false, son: false, oran: { b: 0, c: 0 }, hata: 0 };
window.eldoria.yuklenen = M;
/** Dosya adresi. Yayında her dosyanın içerik damgası vardır (tools/web.py): değişmeyen dosya yeniden inmez */
export const yol = (f) => {
  const d = window.eldoria.$asama?.dam?.[f];
  return "assets/" + f + (d ? "?v=" + d : "");
};
window.eldoria.yol = yol;
const uyu = (ms) => new Promise((ok) => setTimeout(ok, ms));
/** İnternet giderse vazgeçmez, aralığı açarak yeniden dener */
const al = async (f, ilerle) => {
  for (let k = 0; ; k++) {
    let n = 0;
    try {
      const r = await fetch("assets/" + f);
      if (!r.ok) throw new Error(f + " " + r.status);
      if (!ilerle || !r.body?.getReader) return new Uint8Array(await r.arrayBuffer());
      const o = r.body.getReader(), l = [];
      for (;;) {
        const { done, value } = await o.read();
        if (done) break;
        l.push(value);
        n += value.length;
        ilerle(value.length);
      }
      const b = new Uint8Array(n);
      let i = 0;
      for (const x of l) b.set(x, i), (i += x.length);
      M.hata = 0;
      return b;
    } catch (e) {
      ilerle?.(-n);
      M.hata++;
      await uyu(Math.min(15000, 800 * (k + 1)));
    }
  }
};
const paket = async (f, ilerle) => {
  const d = atob(JSON.parse(new TextDecoder().decode(await al(f, ilerle)))), b = new Uint8Array(d.length);
  for (let i = 0; i < d.length; i++) b[i] = d.charCodeAt(i);
  return gun(b);
};
const asama = async (ad, yavas) => {
  const A = window.eldoria.$asama?.[ad];
  if (!A || M[ad]) return void (M[ad] = true);
  const hepsi = A.packs.reduce((t, x) => t + x[1], 0);
  let n = 0;
  for (let p = 0; p < A.packs.length; p++) {
    const b = await paket(A.packs[p][0], (k) => ((n += k), (M.oran[ad] = Math.max(0, Math.min(1, n / hepsi)))));
    for (const [model, [i, bas, boy]] of A.models) {
      if (i !== p) continue;
      await window.eldoria.modelKoy(model, b.buffer.slice(b.byteOffset + bas, b.byteOffset + bas + boy));
      if (yavas) await uyu(0); // çizim takılmasın
    }
    if (R.field) R.field.stale = true;
    /* Seçim ekranında ya da girişte beklenen kahraman indiyse yerine gelsin */
    const o = gun0?.();
    if (o && !o.Session) {
      o.previewKey = "";
      if (o.$sahne?.eksik) o.$sahne.yenile = true;
    }
  }
  M.oran[ad] = 1;
  M[ad] = true;
};
let is = null;
const hepsi = (yavas) => (is ??= (async () => {
  await asama("b", yavas);
  /* Yaratıkların dokusu, ilk göründüklerinde hazır olsun */
  for (const f of window.eldoria.dokuGetir?.(true) ?? []) f(), yavas && (await uyu(45));
  await asama("c", yavas);
})());
window.eldoria.hepsiniGetir = () => hepsi(false);
/* Kalan dokular: ihtiyaç duyulunca zaten iner, önceden inmişse gecikmeden görünür */
const dokular = async () => {
  const l = window.eldoria.$asama?.images ?? [];
  for (const [f] of l) {
    try {
      await (await fetch("assets/" + f, { priority: "low" })).arrayBuffer();
    } catch {
      await uyu(4000);
    }
    await uyu(30);
  }
  M.son = true;
  window.dispatchEvent(new Event("eldoria-indi"));
};
const basla = () => {
  if (!document.body.classList.contains("ready")) return void setTimeout(basla, 250);
  hepsi(true).then(dokular);
};
if (location.hash !== "#test") setTimeout(basla, 300);

/* ---------- Gereken parça inmediyse dünya bekler ---------- */
const gerek = (o) => {
  const s = o.Session;
  if (!s?.InWorld || (M.b && M.c)) return null;
  return !M.b ? "b" : diyar(s.SelfPos) ? "c" : null;
};
let perde = null;
const goster = (ad) => {
  if (!ad) {
    if (perde) perde.remove(), (perde = null);
    return;
  }
  if (!perde) {
    perde = document.createElement("div");
    perde.className = "iniyor";
    perde.innerHTML = '<p></p><div class="iniyor-yol"><i></i></div><small></small>';
    document.body.append(perde);
  }
  const k = Math.round(M.oran[ad] * 100);
  perde.querySelector("p").textContent = ad === "b" ? "Dünya uyanıyor" : "Yol açılıyor";
  perde.querySelector("i").style.width = k + "%";
  perde.querySelector("small").textContent = M.hata > 1 ? "Bağlantı bekleniyor" : `%${k}`;
};
yontem(E.GameRoot, "Update", function (eski) {
  const g = gerek(this);
  goster(g);
  if (g) return;
  eski();
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.iniyor{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(circle at 50% 42%,#1c1116,#070508 72%)}
.iniyor p{margin:0;font:22px/28px 'Cinzel-Bold',serif;color:#e8c98c}
.iniyor-yol{width:min(62vw,300px);height:8px;border-radius:4px;background:#0a0707;box-shadow:0 0 0 1px #000,0 0 0 2px #6b4b2c;overflow:hidden}
.iniyor-yol i{display:block;height:100%;width:0;background:linear-gradient(#ffd777,#a8691a)}
.iniyor small{font:15px/18px 'AlegreyaSans-Medium',sans-serif;color:#cdbfa4}` }));
void assets;
