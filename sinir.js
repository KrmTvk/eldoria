// ELDORIA 2.3.0: Kanlı Sınır Savaşı. Günün dört savaş görevi, krallık puanı, haftalık krallık sıralaması ve ödülleri.
//   Sıralamadaki öteki oyuncular yapay zekâdır; puanları hafta boyunca birikir.
//   Kayıt: Ek.sn = { g: gün, a: [ilerleme x4], o: [alındı x4, sandık], t: biten savaş görevi, y: [alınan taş, yenilen asker, kazanılan tur], e: en iyi hafta sırası }
import { yontem, sar, olay, Text, Btn, Icon, KOMUT, TOZ, tam, oyun, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, sureYaz } from "./yasam.js";
import { kadro, hal } from "./oyuncular.js";
import { KRALLIK } from "./krallik.js";
import { SINIR_SV } from "./savas.js";
import { sandikNo } from "./tur.js";
import { el, sayi, kar, gunNo, haftaNo, haftaKalan, kr, krallikPuani } from "./cuzdan.js";
const { E } = window.eldoria;
const W = E.World.prototype;
const TARAF = ["", "ice", "shadow"];

/* ================================================================ Savaş görevleri */
/* [ölçü, ad, kaç, madalya, malzeme] */
const HAVUZ = [
  ["asker", "Düşman askeri yen", 12, 45, ["dark_ore", 6]],
  ["tas", "Savaş taşı ele geçir", 2, 55, [TOZ, 1]],
  ["komutan", "Düşman yüzbaşısını yen", 2, 60, [TOZ, 2]],
  ["yaratik", "Sınırın yaratıklarını avla", 25, 35, ["boar_hide", 8]],
  ["nobet", "Krallığının savaş taşında nöbet tut (sn)", 90, 40, ["dark_ore", 5]],
  ["avci", "Kan Avcısı'nı yen", 1, 60, ["efsun_tasi", 1]],
  ["asker", "Düşman askeri yen", 25, 70, [TOZ, 2]],
  ["tas", "Savaş taşı ele geçir", 4, 80, ["efsun_tasi", 1]],
  ["yaratik", "Sınırın yaratıklarını avla", 45, 55, ["beceri_kitabi", 1]],
];
/** Günün dört görevi: birbirinden farklı işler */
const gorevler = (g = gunNo()) => {
  const l = [], sira = HAVUZ.map((h, i) => [kar(g * 101 + i * 13), h]).sort((a, b) => a[0] - b[0]);
  for (const [, h] of sira) if (l.length < 4 && !l.some((x) => x[0] === h[0])) l.push(h);
  return l;
};
const bos = () => ({ g: gunNo(), a: [0, 0, 0, 0], o: [0, 0, 0, 0, 0], t: 0, y: [0, 0, 0], e: 0 });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).sn, d = (a, n, t) => Array.from({ length: n }, (_, i) => tam(a?.[i], 0, t));
    if (o) c.Ek.sn = { g: tam(o.g, 0, 1e6), a: d(o.a, 4, 1e4), o: d(o.o, 5, 1), t: tam(o.t, 0, 1e6), y: d(o.y, 3, 1e6), e: tam(o.e, 0, 99) };
  } catch {}
  return c;
});
export const sinirDurum = (c) => {
  const s = (c.Ek.sn ??= bos()), g = gunNo();
  if (s.g !== g) (s.g = g), (s.a = [0, 0, 0, 0]), (s.o = [0, 0, 0, 0, 0]);
  return s;
};
W.SinirIlerle = function (p, tip, n = 1) {
  if (p.C.Level < SINIR_SV) return;
  const s = sinirDurum(p.C);
  gorevler().forEach((h, i) => {
    if (h[0] !== tip || s.a[i] >= h[2]) return;
    s.a[i] = Math.min(h[2], s.a[i] + n);
    if (s.a[i] >= h[2]) this.Toast(p, `Savaş görevi tamam: ${h[1]}`, 1), p.Touch();
    else if (tip !== "nobet" || s.a[i] % 10 === 0) p.Touch();
  });
};
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef) {
  eski(p, tip, hedef);
  if (tip === "soldier") (sinirDurum(p.C).y[1]++), this.SinirIlerle(p, "asker");
  else if (tip === "capture") (sinirDurum(p.C).y[0]++), this.SinirIlerle(p, "tas");
  else if (tip === "kill") {
    if (/_captain$/.test(hedef)) this.SinirIlerle(p, "komutan");
    else if (hedef === "ks_avci") this.SinirIlerle(p, "avci");
    if (/^ks_/.test(hedef)) this.SinirIlerle(p, "yaratik");
  }
});
/* Nöbet: krallığının elindeki taşın yanında geçen her saniye */
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 20 !== 11 || p.Dead || p.C.Level < SINIR_SV || p.Pos.X ** 2 + p.Pos.Z ** 2 > 14400) return;
  for (const t of this.stones.a) if (t.Owner === p.Side && E.Vec2.Distance(p.Pos, t.Place.Pos) < 8.5) return this.SinirIlerle(p, "nobet");
});
yontem(E.World, "EndRound", function (eski) {
  const once = [...this.players.Values].map((p) => [p, p.C.WarWins]);
  eski();
  for (const [p, n] of once) if (p.C.WarWins > n) sinirDurum(p.C).y[2]++;
});
/** N 0-3: görevin ödülü, 4: günün savaş sandığı */
KOMUT.sng = function (p, k) {
  const c = p.C, s = sinirDurum(c), l = gorevler(), h = l[k.N];
  if (k.N === 4) {
    if (s.o[4] || !s.o[0] || !s.o[1] || !s.o[2] || !s.o[3]) return;
    s.o[4] = 1;
    this.Odullendir(p, { altin: Math.round(400 + c.Level * 60), xp: Math.round(xpTaban(c.Level) * 0.05), seref: 120, esya: [["boss_sandigi_" + (sandikNo(c.Level) + 1), 1], [TOZ, 4]] });
    this.LoncaKazan?.(p, 60);
    return p.Touch();
  }
  if (!h || s.o[k.N] || s.a[k.N] < h[2]) return;
  s.o[k.N] = 1;
  s.t++;
  this.Odullendir(p, { altin: Math.round(120 + c.Level * 18), xp: Math.round(xpTaban(c.Level) * 0.02), seref: h[3], esya: [h[4]] });
  this.LoncaKazan?.(p, 20);
  p.Touch();
};

/* ================================================================ Haftalık krallık sıralaması */
/** Yapay zekâ oyuncunun o haftaki puanı. t: haftanın ne kadarı geçti (0-1) */
const yzPuan = (o, hafta, t) => {
  const s = hal(o).sv, hedef = 260 + Math.pow(s, 1.12) * (14 + 42 * kar(o.no * 71 + hafta * 7));
  return Math.round(hedef * Math.pow(t, 0.9 + 0.35 * kar(o.no * 19 + hafta)));
};
const gecen = () => 1 - haftaKalan() / (7 * 86400);
/** Sıralama listesi. f: yalnız bu krallık; hafta geçmişse sonuç kesindir */
export const krallikListe = (veri, c, { f = 0, hafta = haftaNo(), puan } = {}) => {
  const t = hafta < haftaNo() ? 1 : gecen(), l = kadro(veri).filter((o) => !f || o.f === f).map((o) => ({ ad: o.ad, sinif: o.sinif, kadin: o.kadin, f: o.f, sv: hal(o).sv, n: yzPuan(o, hafta, t) }));
  l.push({ ben: true, ad: c.Name, sinif: c.Class, kadin: !!c.Ek.c, f: c.Faction.Index, sv: c.Level, n: puan ?? kr(c).p });
  return l.sort((a, b) => b.n - a.n);
};
/** İki krallığın haftalık toplamı: [Valtheria, Drakonia] */
export const krallikToplam = (veri, c, hafta = haftaNo(), puan) => {
  const l = krallikListe(veri, c, { hafta, puan });
  /* Halkın geri kalanı da savaşır: iki krallık her hafta birbirine yakın başlar */
  const halk = (f) => Math.round((52000 + 26000 * kar(hafta * 23 + f * 5)) * (hafta < haftaNo() ? 1 : gecen()));
  return [1, 2].map((f) => l.reduce((n, x) => n + (x.f === f ? x.n : 0), 0) + halk(f));
};
/** Geçen haftanın üstün krallığı: bu hafta %4 deneyim ve altın alır */
export const ustun = (() => { let k = "", v = 0; return (veri, c) => { const h = haftaNo() - 1, a = h + "|" + c.Name; if (a !== k) { const [x, y] = krallikToplam(veri, c, h, kr(c).g[0] === h ? kr(c).g[1] : 0); (k = a), (v = x >= y ? 1 : 2); } return v; }; })();
yontem(E.World, "GainXp", function (eski, p, n) { eski(p, ustun(this.Data, p.C) === p.Side ? Math.round(n * 1.04) : n); });
/* [en alt sıra, madalya, kristal, ek] */
const HAFTALIK = [[1, 800, 20, ["efsun_tasi", 5]], [3, 520, 14, ["efsun_tasi", 3]], [10, 320, 9, ["efsun_tasi", 2]], [20, 190, 5, ["beceri_kitabi", 2]], [99, 90, 2, ["beceri_kitabi", 1]]];
const haftaSonuc = (veri, c) => {
  const k = kr(c), h = haftaNo() - 1;
  if (k.g[0] !== h || !k.g[1] || k.o === h) return null;
  const sira = krallikListe(veri, c, { f: c.Faction.Index, hafta: h, puan: k.g[1] }).findIndex((x) => x.ben) + 1;
  return { sira, puan: k.g[1], odul: HAFTALIK.find((x) => sira <= x[0]) };
};
KOMUT.snh = function (p) {
  const c = p.C, r = haftaSonuc(this.Data, c), s = sinirDurum(c);
  if (!r) return;
  kr(c).o = haftaNo() - 1;
  s.e = s.e ? Math.min(s.e, r.sira) : r.sira;
  this.Odullendir(p, { altin: 0, xp: 0, seref: r.odul[1], esya: [[TOZ, r.odul[2]], r.odul[3]] });
  this.Toast(p, `Geçen hafta krallığında ${r.sira}. oldun`, 1);
  p.Touch();
};

/* ================================================================ Pencere */
const SEKME = ["Savaş", "Görevler", "Sıralama", "Ödüller"];
const sekmeler = (P, l, no, sec) => { const d = el("div", "seg"); l.forEach((ad, i) => d.append(Btn(ad, "seg-btn" + (i === no ? " on" : ""), () => sec(i)).el)); P.body.el.append(d); };
export { sekmeler };
const satirlar = {
  0(P) {
    const c = P.s.Self, B = P.body.el;
    if (c.Level < SINIR_SV) P.body.Add(Text(`Kanlı Sınır ${SINIR_SV}. seviyeye göre. Daha önce gidersen geri dönmek zor olur.`, "text gold"));
    else P.body.Add(Text("İki krallığın kahramanları ortadaki üç savaş taşı için çarpışır. Taşı alan krallık her saniye puan toplar.", "text"));
    P.WarLines();
    P.body.Add(Text("Krallık üstünlüğü", "section"));
    const u = ustun(P.s.Data, c), biz = u === c.Faction.Index;
    B.append(el("div", "sn-ustun " + TARAF[u], el("i", "sc-arma " + TARAF[u]), el("div", "", el("b", "", KRALLIK[TARAF[u]].ad), el("span", "", biz ? "Geçen haftayı sizin krallığınız kazandı: deneyimin +%4" : "Geçen haftayı onlar kazandı, bu hafta sıra sizde"))));
    P.foot.Add(Btn("Hâkimiyet", "btn", () => P.Go("hakimiyet")));
    P.foot.Add(Btn("Cepheye git", "btn primary", () => oyun().$sinirGit()));
  },
  1(P) {
    const c = P.s.Self, s = sinirDurum(c), B = P.body.el, l = gorevler();
    P.body.Add(Text(c.Level < SINIR_SV ? `Savaş görevleri ${SINIR_SV}. seviyede başlar.` : "Her gün dört görev. Dördünü de bitiren günün savaş sandığını açar.", "text muted"));
    l.forEach((h, i) => {
      const t = s.a[i] >= h[2], d = P.s.Data.Item(h[4][0]), k = el("div", "sn-gorev" + (s.o[i] ? " bitti" : t ? " hazir" : ""), Icon({ asker: "sword", tas: "stone", komutan: "patron", yaratik: "fang", nobet: "shield", avci: "patron" }[h[0]], "sn-ikon").el);
      const dolu = el("u");
      dolu.style.width = (s.a[i] / h[2]) * 100 + "%";
      k.append(el("div", "sn-govde", el("b", "", h[1]), el("i", "bas-cubuk", dolu), el("span", "", `${s.a[i]}/${h[2]} · ${h[3]} madalya, ${h[4][1]} ${d.Name}`)));
      k.append(s.o[i] ? el("em", "", "Alındı") : t ? Btn("Al", "btn small primary", () => P.s.Request("sng", 0, i, "")).el : el("em", "", ""));
      B.append(k);
    });
    const hepsi = s.o.slice(0, 4).every(Boolean), b = Btn(s.o[4] ? "Açıldı" : "Aç", "btn small" + (hepsi && !s.o[4] ? " primary" : ""), () => P.s.Request("sng", 0, 4, ""));
    b.SetEnabled(hepsi && !s.o[4]);
    B.append(el("div", "sn-gorev sandik", Icon("chest", "sn-ikon").el, el("div", "sn-govde", el("b", "", "Günün savaş sandığı"), el("span", "", "120 madalya, 4 Kadim Kristal, seviyenin Boss Sandığı")), b.el));
    P.body.Add(E.Panels.Stat("Bitirdiğin savaş görevi", sayi(s.t), ""));
    P.foot.Add(Btn("Cepheye git", "btn primary", () => oyun().$sinirGit()));
  },
  2(P) {
    const c = P.s.Self, B = P.body.el, f = c.Faction.Index, tum = !!P.$snTum, k = kr(c), r = haftaSonuc(P.s.Data, c);
    if (r) B.append(el("div", "sn-gorev hazir", Icon("kupa", "sn-ikon").el, el("div", "sn-govde", el("b", "", `Geçen hafta ${r.sira}. oldun`), el("span", "", `${r.odul[1]} madalya, ${r.odul[2]} Kadim Kristal ve malzeme`)), Btn("Al", "btn small primary", () => P.s.Request("snh", 0, 0, "")).el));
    const [a, b] = krallikToplam(P.s.Data, c), cu = el("div", "sv-cubuk", el("u"));
    cu.firstChild.style.width = Math.round((a / Math.max(1, a + b)) * 100) + "%";
    B.append(el("div", "sv-skor", ...[["ice", a], ["shadow", b]].map(([t, n]) => el("div", "sv-yan " + t, el("i", "sc-arma " + t), el("b", "", KRALLIK[t].ad), el("span", "", sayi(n) + " puan"))), cu));
    const sg = el("div", "seg");
    [["Krallığım", false], ["İki krallık", true]].forEach(([ad, v]) => sg.append(Btn(ad, "seg-btn" + (tum === v ? " on" : ""), () => ((P.$snTum = v), P.Rebuild())).el));
    B.append(sg);
    const l = krallikListe(P.s.Data, c, { f: tum ? 0 : f }), yer = l.findIndex((x) => x.ben);
    P.note.text = `${yer + 1}. sıradasın`;
    const satir = (x, i) => B.append(el("div", "sira" + (x.ben ? " ben" : "") + (i < 3 ? " ilk" + i : ""), el("em", "", i + 1), Icon(window.eldoria.yuz(x.sinif.Id, x.kadin), "sira-ikon f" + x.f).el, el("div", "sira-ad", el("b", "", x.ad), el("span", "", `Sv ${x.sv} ${x.sinif.Name}`)), el("strong", "", sayi(x.n))));
    l.slice(0, 10).forEach(satir);
    if (yer >= 10) { B.append(el("div", "text muted", "· · ·")); for (let i = Math.max(10, yer - 1); i <= Math.min(l.length - 1, yer + 1); i++) satir(l[i], i); }
    P.body.Add(Text(`Hafta ${sureYaz(Math.round(haftaKalan()))} sonra biter. Öteki oyuncular yapay zekâdır. Bu haftaki puanın: ${sayi(k.p)}`, "text muted"));
    P.foot.Add(Btn("Cüzdan", "btn", () => P.Go("cuzdan")));
  },
  3(P) {
    const c = P.s.Self, s = sinirDurum(c), B = P.body.el;
    P.body.Add(Text("Haftalık sıralama ödülleri", "section first"));
    HAFTALIK.forEach((h, i) => P.body.Add(E.Panels.Stat(i === 0 ? "1. sıra" : i === 4 ? "21. ve sonrası" : `${HAFTALIK[i - 1][0] + 1}–${h[0]}. sıra`, `${h[1]} madalya, ${h[2]} kristal, ${h[3][1]} ${P.s.Data.Item(h[3][0]).Name}`, "")));
    P.body.Add(Text("Unvanlar", "section"));
    for (const [ad, ne, n, t] of [["Taş Fatihi", "30 savaş taşı al", s.y[0], 30], ["Sınır Gazisi", "300 düşman askeri yen", s.y[1], 300], ["Savaş Kurdu", "40 savaş görevi bitir", s.t, 40]]) P.body.Add(E.Panels.Stat(`${ad}: ${ne}`, n >= t ? "Kazandın" : `${sayi(n)}/${t}`, n >= t ? "up" : ""));
    P.body.Add(E.Panels.Stat("Sınırın Adı: haftayı ilk 10'da bitir", s.e && s.e <= 10 ? "Kazandın" : s.e ? `En iyin ${s.e}.` : "Bekliyor", s.e && s.e <= 10 ? "up" : ""));
    P.body.Add(E.Panels.Stat("Krallık Şampiyonu: haftayı birinci bitir", s.e === 1 ? "Kazandın" : "Bekliyor", s.e === 1 ? "up" : ""));
    P.body.Add(Text("Unvanları Başarımlar'dan takarsın. Kan Sancağı ve Sınır Beyi kostümleri madalya dükkânında.", "text muted"));
    P.foot.Add(Btn("Madalya dükkânı", "btn primary", () => P.Go("madalya")));
  },
};
PENCERE.sinir = function () {
  const no = (this.$snSekme ??= 0);
  this.title.text = "Kanlı Sınır";
  this.note.text = `${sayi(this.s.Self.Honor)} madalya`;
  sekmeler(this, SEKME, no, (i) => ((this.$snSekme = i), (this.body.scrollOffset = window.eldoria.U.Vector2.zero.$c()), this.Rebuild()));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  satirlar[no](this);
};
const hazir = (c, s) => {
  if (c.Level < SINIR_SV) return false;
  const d = sinirDurum(c);
  return gorevler().some((h, i) => d.a[i] >= h[2] && !d.o[i]) || (d.o.slice(0, 4).every(Boolean) && !d.o[4]) || !!(s && haftaSonuc(s.Data, c));
};
MENU_EK.push(["sinir", "Kanlı Sınır", "sinir", hazir]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.sn-ustun { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: #171115; box-shadow: inset 0 0 0 1px #4a3524; }
.sn-ustun .sc-arma { width: 40px; height: 46px; flex: 0 0 40px; }
.sn-ustun b { display: block; font: 16px/1.2 'Cinzel-Bold', serif; color: #ffe3ab; }
.sn-ustun > div { flex: 1; min-width: 0; }
.sn-ustun span { display: block; font-size: 13px; line-height: 1.3; color: #cbb99c; white-space: normal; }
.sn-gorev { display: flex; align-items: center; gap: 9px; padding: 7px 9px; margin: 0 0 6px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; }
.sn-gorev.hazir { box-shadow: inset 0 0 0 1px #c08a3c; background: linear-gradient(90deg, #2a1c10, #171115); }
.sn-gorev.bitti { opacity: .62; }
.sn-ikon { width: 38px; height: 38px; flex: 0 0 38px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }
.sn-govde { flex: 1; min-width: 0; }
.sn-govde b { display: block; font: 14px/1.25 'AlegreyaSans-ExtraBold'; color: #f0dfbe; }
.sn-govde span { display: block; font-size: 12.5px; line-height: 1.3; color: #b9a78c; }
.sn-govde .bas-cubuk { display: block; margin: 3px 0; }
.sn-govde .bas-cubuk u { display: block; height: 100%; background: linear-gradient(90deg, #9c5a24, #f0b45a); }
.sn-gorev em { font-style: normal; font-size: 12px; color: #a08c70; }` }));
