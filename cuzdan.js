// ELDORIA 2.3.0: dört para birimi ve krallık puanı.
//   Altın              normal alışveriş ve NPC hizmetleri
//   Krallık Madalyası  PvP ve krallık ödülleri (kayıtta: honor)
//   Kadim Kristal      ileri seviye geliştirme (eşya: kadim_toz)
//   Lonca Puanı        lonca faaliyetleri ve ödüller (Ek.l.p)
//   Krallık puanı harcanmaz: rütbeyi (Ek.h, toplam) ve haftalık krallık sıralamasını (Ek.kr) belirler.
//   Kayıt: Ek.kr = { h: hafta, p: bu haftaki puan, o: ödülü alınan hafta, g: [geçen hafta, puan], s: [hafta, dükkândan alınan adetler...] }
import { yontem, sar, Box, Text, Btn, Icon, KOMUT, TOZ, tam, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi } from "./yasam.js";
const { E } = window.eldoria;
export const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
export const gunNo = () => Math.floor((simdi() + 10800) / 86400);
/** Haftalar pazartesi başlar */
export const haftaNo = () => Math.floor((gunNo() + 3) / 7);
/** Haftanın bitmesine kaç saniye var */
export const haftaKalan = () => ((haftaNo() + 1) * 7 - 3) * 86400 - 10800 - simdi();
/** Uzun süre: iki günden çoksa gün, değilse saat ve dakika */
export const uzunSure = (n) => (n >= 172800 ? `${Math.floor(n / 86400)} gün` : n >= 3600 ? `${Math.floor(n / 3600)} sa ${Math.floor((n % 3600) / 60)} dk` : `${Math.max(1, Math.ceil(n / 60))} dk`);
export const sayi = (n) => Math.round(n ?? 0).toLocaleString("tr-TR");
export const kar = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/* ================================================================ Kayıt */
const bos = () => ({ h: haftaNo(), p: 0, o: 0, g: [0, 0], s: [0] });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).kr;
    if (o) c.Ek.kr = { h: tam(o.h, 0, 1e5), p: tam(o.p, 0, 1e7), o: tam(o.o, 0, 1e5), g: [tam(o.g?.[0], 0, 1e5), tam(o.g?.[1], 0, 1e7)], s: (Array.isArray(o.s) ? o.s : [0]).slice(0, 24).map((n) => tam(n, 0, 1e5)) };
  } catch {}
  return c;
});
/** Bu haftanın kaydı; hafta döndüyse geçen haftanınki rafa kalkar */
export const kr = (c) => {
  const k = (c.Ek.kr ??= bos()), h = haftaNo();
  if (k.h !== h) (k.g = [k.h, k.p]), (k.h = h), (k.p = 0);
  if (k.s[0] !== h) k.s = [h];
  return k;
};
export const krallikPuani = (c) => c.Ek.h ?? c.Honor ?? 0;
yontem(E.World, "GainHonor", function (eski, p, n, y) {
  eski(p, n, y);
  if (n > 0) kr(p.C).p += Math.round(n);
});

/* ================================================================ Para birimleri */
const git = (k) => (P) => P.Go(k);
export const PARALAR = [
  { id: "altin", ad: "Altın", ikon: "coin", renk: "#ffd778", al: (c) => c.Gold, yazi: "Normal alışveriş ve NPC hizmetleri", nereden: "Avlar, görevler, sandıklar", dugme: ["Pazar", git("pazar")] },
  { id: "madalya", ad: "Krallık Madalyası", ikon: "madalya", renk: "#ffb380", al: (c) => c.Honor, yazi: "PvP ve krallık ödülleri", nereden: "Kanlı Sınır, bölge hâkimiyeti, kale savaşı, arena", dugme: ["Dükkân", git("madalya")] },
  { id: "kristal", ad: "Kadim Kristal", ikon: "kadim_kristal", renk: "#c9a2ff", al: (c) => c.CountOf(TOZ), yazi: "İleri seviye geliştirme: +6'dan sonrası", nereden: "Elitler, bosslar, zindanlar", dugme: ["Zindanlar", git("zindan")] },
  { id: "lonca", ad: "Lonca Puanı", ikon: "lonca_puani", renk: "#8fe39a", al: (c) => c.Ek.l?.p ?? 0, yazi: "Lonca faaliyetleri ve ödüller", nereden: "Lonca görevleri, bağış, lonca ve kale savaşı", dugme: ["Lonca", (P) => (P.Close(), oyun().Menu("lonca"))] },
];
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const u = window.eldoria.assets.urls;
  for (const [k, y] of [["madalya", "kupa"], ["lonca_puani", "guild"], ["coin", "chest"], ["sinir", "sword"], ["hakimiyet", "guild"], ["ocak", "ors"]]) u["UI/Icons/" + k] ??= u["UI/Icons/" + y];
};
/** Pencerenin üstüne küçük para satırı; dokununca cüzdan açılır */
E.Panels.prototype.ParaSatiri = function (idler = ["altin", "madalya", "kristal", "lonca"], basa = false) {
  const c = this.s.Self, d = el("button", "para-satir");
  d.type = "button";
  for (const p of PARALAR) if (idler.includes(p.id)) { const x = el("span", "", Icon(p.ikon, "para-ikon").el, el("b", "", sayi(p.al(c)))); x.style.setProperty("--renk", p.renk); d.append(x); }
  d.addEventListener("click", () => (this.Clicked?.(), this.Go("cuzdan")));
  basa ? this.body.el.prepend(d) : this.body.el.append(d);
  return d;
};
yontem(E.Panels, "Bag", function (eski) {
  eski();
  if (!(this.bagSlot >= 0) && !(this.equipSlot >= 0)) this.ParaSatiri(undefined, true);
});
PENCERE.cuzdan = function () {
  const c = this.s.Self, k = kr(c);
  this.title.text = "Cüzdan";
  this.note.text = "";
  for (const p of PARALAR) {
    const d = el("div", "para-kart", Icon(p.ikon, "para-resim").el, el("div", "para-govde", el("b", "", p.ad), el("strong", "", sayi(p.al(c))), el("span", "", p.yazi), el("em", "", p.nereden)));
    d.style.setProperty("--renk", p.renk);
    if (p.id !== "lonca" || c.Level >= 7) d.append(Btn(p.dugme[0], "btn small", () => p.dugme[1](this)).el);
    this.body.el.append(d);
  }
  this.body.Add(Text("Krallık puanı", "section"));
  this.body.Add(E.Panels.Stat("Toplam", sayi(krallikPuani(c)), "up"));
  this.body.Add(E.Panels.Stat("Bu hafta", sayi(k.p), ""));
  this.body.Add(Text("Kazandığın her madalya aynı kadar krallık puanı da getirir. Madalyayı harcarsın, puan sende kalır; rütben ve krallık sıralaman ondan gelir.", "text muted"));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Sıralama", "btn", () => ((this.$snSekme = 2), this.Go("sinir"))));
};

/* ================================================================ Madalya dükkânı */
/* [eşya, adet, madalya, haftalık sınır, en düşük seviye] */
const MAL = [
  [TOZ, 5, 140, 4, 1], ["dark_ore", 15, 60, 6, 1], ["boar_hide", 15, 45, 6, 1], ["efsun_tasi", 1, 90, 5, 9], ["beceri_kitabi", 2, 120, 3, 9], ["health_potion", 20, 30, 10, 1], ["efsane_parcasi", 1, 420, 3, 70],
];
KOMUT.mdl = function (p, k) {
  const m = MAL[k.N], c = p.C, r = kr(c);
  if (!m || c.Level < m[4]) return;
  if ((r.s[k.N + 1] ?? 0) >= m[3]) return this.Fail(p, "Bu haftalık hakkın doldu.");
  if (c.Honor < m[2]) return this.Fail(p, "Madalyan yetmiyor.");
  const d = this.Data.Item(m[0]);
  if (!c.CanAdd(d, m[1])) return this.Fail(p, "Çantanda yer aç.");
  c.Honor -= m[2];
  while (r.s.length < k.N + 2) r.s.push(0);
  r.s[k.N + 1]++;
  this.Ver(p, m[0], m[1]);
  p.Touch();
};
/** Kostüm modülü kendi madalyalı kostümlerini buraya ekler: [kostüm no, madalya] */
export const MADALYA_KOSTUM = [];
PENCERE.madalya = function () {
  const c = this.s.Self, D = this.s.Data, r = kr(c);
  this.title.text = "Madalya dükkânı";
  this.note.text = `${sayi(c.Honor)} madalya`;
  this.body.Add(Text("Malzemeler her pazartesi yenilenir. Madalya Kanlı Sınır'dan, bölge hâkimiyetinden, kale savaşından ve arenadan gelir.", "text muted"));
  MAL.forEach((m, i) => {
    const d = D.Item(m[0]), kalan = m[3] - (r.s[i + 1] ?? 0), kapali = c.Level < m[4];
    const b = Btn(kalan > 0 ? sayi(m[2]) : "Bitti", "btn small" + (kalan > 0 && c.Honor >= m[2] && !kapali ? " primary" : ""), () => this.s.Request("mdl", 0, i, ""));
    b.SetEnabled(kalan > 0 && c.Honor >= m[2] && !kapali);
    this.body.Add(this.Row(d, `${d.Name} ×${m[1]}`, kapali ? `${m[4]}. seviyede açılır` : `Bu hafta ${kalan} kez`, b));
  });
  window.eldoria.$madalyaKostum?.(this);
  this.foot.Add(Btn("Cüzdan", "btn", () => this.Go("cuzdan")));
  this.foot.Add(Btn("Kanatlar", "btn", () => (this.Go("char"), this.$karSekme?.("guc"))));
};
MENU_EK.push(["coin", "Cüzdan", "cuzdan"]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.seg { display: flex; flex-direction: row; }
.para-satir { display: flex; align-items: center; justify-content: space-between; gap: 4px; width: 100%; flex: 0 0 auto; margin: 0 0 7px; padding: 5px 9px; border: 0; background: linear-gradient(180deg, #1c1418, #120d10); box-shadow: inset 0 0 0 1px #5a4129; cursor: pointer; }
.para-satir span { display: flex; align-items: center; gap: 4px; min-width: 0; }
.para-satir b { font: 13px/1 'AlegreyaSans-ExtraBold'; color: var(--renk); text-shadow: 0 1px 2px #000; }
.para-ikon { width: 19px; height: 19px; flex: 0 0 19px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }
.para-kart { display: flex; align-items: center; gap: 10px; padding: 9px 10px; margin: 0 0 7px; background: linear-gradient(90deg, color-mix(in srgb, var(--renk) 12%, #150f12), #150f12 60%); box-shadow: inset 0 0 0 1px #4a3524; }
.para-resim { width: 46px; height: 46px; flex: 0 0 46px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }
.para-govde { flex: 1; min-width: 0; }
.para-govde b { display: block; font: 14px/1.2 'AlegreyaSans-ExtraBold'; color: #ecdcbd; }
.para-govde strong { display: block; font: 20px/1.2 'AlegreyaSans-ExtraBold'; color: var(--renk); text-shadow: 0 1px 2px #000; }
.para-govde span { display: block; font-size: 13px; line-height: 1.25; color: #cbb99c; }
.para-govde em { display: block; font-size: 12px; line-height: 1.25; font-style: normal; color: #93816b; }` }));
