// ELDORIA 3.6.0: lonca ittifakı. Loncan aynı krallıktan iki loncayla anlaşabilir.
//   Her ittifak sana küçük bir güç, loncaya haftalık ortak hedefler ve Kırık Taht savaşında bir savaşçı desteği getirir. Öteki loncalar yapay zekâdır.
//   Kayıt: Ek.it = { a: [[lonca no, zaman]], g: [lonca no, zaman] | null, h: [hafta, av, zindan, savaş, ödül bitleri], b: bozma zamanı }
import { yontem, sar, olay, tam, TOZ, Text, Btn, Icon, KOMUT } from "./yenilikler.js";
import { simdi, sureYaz } from "./yasam.js";
import { SEKME, BOLUM, loncalar, amblem } from "./lonca.js";
import { el, sayi, kar, haftaNo, haftaKalan, uzunSure } from "./cuzdan.js";
import { dinle } from "./sayim.js";
const { U, E } = window.eldoria;
const EN = 2, UCRET = 20000, GUC = { Xp: 2, Altin: 3 };
/* [tür, ad, ikon, haftanın toplamı, senin payın] */
export const HEDEF = [["kill", "Ortak av", "fang", 6000, 400], ["zindan", "Ortak zindan", "c_arachna", 90, 5], ["savas", "Ortak savaş", "sword", 240, 12]];
const bos = () => ({ a: [], g: null, h: [haftaNo(), 0, 0, 0, 0], b: 0 });
const oku = (c) => c.Ek.it ?? bos();
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).it;
    if (o) c.Ek.it = { a: (Array.isArray(o.a) ? o.a : []).slice(0, EN).map((x) => [tam(x?.[0], 1, 5), tam(x?.[1], 0, 4e9)]), g: Array.isArray(o.g) ? [tam(o.g[0], 1, 5), tam(o.g[1], 0, 4e9)] : null, h: [0, 1, 2, 3, 4].map((i) => tam(o.h?.[i], 0, 1e7)), b: tam(o.b, 0, 4e9) };
  } catch {}
  return c;
});
const hafta = (t) => { if (t.h[0] !== haftaNo()) t.h = [haftaNo(), 0, 0, 0, 0]; return t.h; };
/** İttifakın geçerli olduğu loncalar; loncan yoksa boş */
export const ittifak = (c) => (c.Ek.l ? oku(c).a : []);
(window.eldoria.$ekGuc ??= []).push((c) => { const n = ittifak(c).length; return n ? { Xp: GUC.Xp * n, Altin: GUC.Altin * n } : null; });
/** Taht savaşında yanına gelen ek savaşçılar */
window.eldoria.$ittifakDost = (c) => ittifak(c).length;
/** Müttefiklerin hafta boyunca biriken payı */
const pay = (c, i) => { const n = ittifak(c).length, t = 1 - haftaKalan() / 604800; return n ? Math.round(HEDEF[i][3] * Math.min(0.97, (0.34 + 0.24 * n) * Math.pow(t, 0.9) * (1.15 + 0.25 * kar(haftaNo() * 7 + i)))) : 0; };
KOMUT.itf = function (p, k) {
  const c = p.C, l = c.Ek.l, is = k.S;
  if (!l) return;
  const t = (c.Ek.it ??= bos()), x = loncalar(this.Data, c.Faction.Index).find((q) => q.no === k.N);
  if (is === "odul") {
    const h = hafta(t), i = k.N, H = HEDEF[i];
    if (!H || h[4] & (1 << i) || h[i + 1] < H[4] || pay(c, i) + h[i + 1] < H[3]) return;
    h[4] |= 1 << i;
    const L = c.Level;
    this.Odullendir(p, { altin: 600 + L * 90, xp: 0, seref: 80, esya: [[TOZ, 4], ["efsun_tasi", 2]] });
    this.LoncaKazan?.(p, 160);
    return p.Touch();
  }
  if (l.r > 1) return this.Fail(p, "İttifakı lonca lideri ya da komutan yönetir.");
  if (!x || (l.t && x.no === l.t)) return;
  const var_ = t.a.findIndex((q) => q[0] === x.no);
  if (is === "boz") {
    if (var_ < 0) return;
    t.a.splice(var_, 1);
    t.b = Math.floor(simdi()) + 43200;
    this.Toast(p, `${x.ad} ile ittifak bitti`, 0);
  } else if (is === "teklif") {
    if (var_ >= 0 || t.g) return;
    if (t.a.length >= EN) return this.Fail(p, `En çok ${EN} loncayla ittifak kurulur.`);
    if (simdi() < t.b) return this.Fail(p, `Yeni teklif için ${sureYaz(t.b - simdi())} bekle.`);
    if (l.v < 2) return this.Fail(p, "İttifak için loncan 2. seviye olmalı.");
    if (c.Gold < UCRET) return this.Fail(p, "Altının yetmiyor.");
    c.Gold -= UCRET;
    t.g = [x.no, Math.floor(simdi()) + 25 + Math.floor(Math.random() * 50)];
    this.Toast(p, `${x.ad} loncasına elçi gönderildi`, 1);
  } else return;
  p.RefreshStats();
  p.Touch();
};
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  const t = p.C.Ek.it;
  if (this.Tick % 20 !== 13 || !t?.g || simdi() < t.g[1]) return;
  const c = p.C, x = loncalar(this.Data, c.Faction.Index).find((q) => q.no === t.g[0]);
  t.g = null;
  if (!c.Ek.l || !x) return p.Touch();
  /* Büyük loncalar küçüğü kapıda bekletir; seviyen yaklaştıkça şans artar */
  if (Math.random() < Math.min(0.96, 0.62 + (c.Ek.l.v - x.sv) * 0.09)) t.a.push([x.no, Math.floor(simdi())]), this.Emit(olay({ T: "itf", S: x.ad, N: 1, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  else (c.Gold += UCRET), this.Emit(olay({ T: "itf", S: x.ad, N: 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  p.RefreshStats();
  p.Touch();
});
dinle((w, p, tur, hedef, n) => { const i = HEDEF.findIndex((x) => x[0] === tur); if (i >= 0 && ittifak(p.C).length) hafta(p.C.Ek.it)[i + 1] += n; });
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "itf");
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "itf") return eski(o);
  if (!o.N) return void this.hud.Toast(`${o.S} teklifini geri çevirdi, altının iade edildi`, false);
  this.hud.Banner("İttifak kuruldu", `${o.S} artık yanınızda`, 3.4);
  this.sound.Play("levelup", 0.8, 0, 0.95);
});
SEKME.push("İttifak");
BOLUM.push(function ittifakBolum(P, c, l) {
  const B = P.body.el, t = oku(c), D = P.s.Data, f = c.Faction.Index, L = loncalar(D, f).filter((x) => !(l.t && x.no === l.t)), yetki = l.r <= 1;
  P.note.text = `${t.a.length}/${EN} ittifak`;
  P.body.Add(Text(`Aynı krallıktan en çok ${EN} loncayla anlaşılır. Her biri: deneyim +%${GUC.Xp}, altın +%${GUC.Altin}, Kırık Taht savaşında bir savaşçı.`, "text"));
  const satir = (x, alt, b) => { const d = el("div", "ln-satir", amblem(x.e), el("div", "ln-govde", el("b", "", x.ad), el("span", "", alt))); if (b) d.append(b.el ?? b); B.append(d); };
  if (t.a.length || t.g) P.body.Add(Text("Müttefiklerin", "section"));
  for (const [no, z] of t.a) { const x = L.find((q) => q.no === no); if (!x) continue; const em = P.$itB === no; satir(x, `${x.sv}. seviye · ${Math.max(1, Math.ceil((simdi() - z) / 86400))}. gün`, yetki ? Btn(em ? "Emin misin?" : "Boz", "btn small" + (em ? " danger" : ""), () => { if (!em) return (P.$itB = no), P.Rebuild(); P.$itB = null; P.s.Request("itf", 0, no, "boz"); }) : null); }
  if (t.g) { const x = L.find((q) => q.no === t.g[0]); if (x) satir(x, "Elçin yolda, cevap bekleniyor", null); }
  if (t.a.length) {
    P.body.Add(Text("Haftanın ortak hedefleri", "section"));
    const h = t.h[0] === haftaNo() ? t.h : [0, 0, 0, 0, 0];
    HEDEF.forEach(([, ad, ikon, top, ben], i) => {
      const o = pay(c, i), b = h[i + 1], al = h[4] & (1 << i), hazir = !al && b >= ben && o + b >= top, a1 = el("u"), a2 = el("u", "ben");
      a1.style.width = Math.min(100, (o / top) * 100) + "%"; a2.style.width = Math.min(100 - Math.min(100, (o / top) * 100), (b / top) * 100) + "%";
      B.append(el("div", "sn-gorev" + (al ? " bitti" : hazir ? " hazir" : ""), Icon(ikon, "sn-ikon").el, el("div", "sn-govde", el("b", "", ad), el("i", "bas-cubuk ikili", a1, a2), el("span", "", `${sayi(Math.min(top, o + b))}/${sayi(top)} · senin payın ${sayi(b)}/${ben}`)), ...(al ? [el("span", "text muted", "Alındı")] : hazir ? [Btn("Al", "btn small primary", () => P.s.Request("itf", 0, i, "odul")).el] : [])));
    });
    P.body.Add(Text(`Ödül: lonca deneyimi, altın ve Kadim Kristal. ${uzunSure(haftaKalan())} sonra yenilenir.`, "text muted"));
  }
  if (t.a.length < EN && !t.g) {
    P.body.Add(Text("Teklif gönder", "section"));
    for (const x of L.filter((x) => !t.a.some((q) => q[0] === x.no)).sort((a, b) => b.pr - a.pr)) { const b = Btn("Teklif et", "btn small primary", () => P.s.Request("itf", 0, x.no, "teklif")); b.SetEnabled(yetki && c.Gold >= UCRET && l.v >= 2 && simdi() >= t.b); satir(x, `${x.sv}. seviye · ${x.uye.length} üye · prestij ${sayi(x.pr)}`, b); }
    P.body.Add(Text(l.v < 2 ? "İttifak için loncan 2. seviye olmalı." : !yetki ? "Teklifi lonca lideri ya da komutan gönderir." : `Elçi masrafı ${sayi(UCRET)} altın. Kabul etmezlerse geri verilir.`, "text muted"));
  }
});
