// ELDORIA 3.6.0: grup arama. Seviyene uygun açık gruplar listelenir; birine katılınca üyeleri yanına gelir. İlan verirsen boş yerlerin birer birer dolar.
import { yontem, olay, Text, Btn, Icon, KOMUT, oyun } from "./yenilikler.js";
import { PENCERE, simdi, sureYaz } from "./yasam.js";
import { kadro, hal } from "./oyuncular.js";
import { uyelik, adaylar } from "./grup.js";
import { ER } from "./er.js";
import { ZINDAN, SIRALI, ZORLUK, haftalikBitti } from "./zindan.js";
import { AKIN } from "./akin.js";
import { DIYARLAR } from "./diyar.js";
import { cevrimici, engelli, profilAc } from "./arkadas.js";
import { el, kar } from "./cuzdan.js";
const { E } = window.eldoria;
const SURE = 600, YER = 4;
const TUR = [["hepsi", "Hepsi"], ["zindan", "Zindan"], ["akin", "Akın"], ["av", "Av"]];
const SOZ = ["Acele yok, düzgün bitirelim.", "Yeni gelene de anlatırız.", "Hızlı geçeriz.", "İksirin yanında olsun.", "Birkaç tur döneriz."];
const devir = () => Math.floor(simdi() / SURE);
/** Açık gruplar: on dakikada bir yenilenir. { no, tur, ikon, ad, alt, uye, ac } */
export const gruplar = (veri, c) => {
  const t = devir(), L = c.Level, K = kadro(veri).filter((o) => o.f === c.Faction.Index && !engelli(c, o.no)).sort((a, b) => cevrimici(b) - cevrimici(a) || Math.abs(hal(a).sv - L) - Math.abs(hal(b).sv - L)).slice(0, 20).sort((a, b) => kar(a.no * 71 + t * 13) - kar(b.no * 71 + t * 13)), is = [];
  const zn = SIRALI.filter(([z]) => L >= z.sv[0] - 1 && L <= z.sv[1] + 10).slice(-3);
  for (const [z, i] of zn) { const zor = Math.floor(kar(t * 3 + i * 17) * 3); is.push({ tur: "zindan", ikon: z.ikon, ad: z.ad, alt: ZORLUK[zor], ac: ["zindan", i, zor] }); }
  if (L >= ZINDAN[0].sv[0] && haftalikBitti(c) < 3) is.push({ tur: "zindan", ikon: ZINDAN[0].ikon, ad: ZINDAN[0].ad, alt: "haftalık", ac: ["zindan", 0, 0] });
  AKIN.forEach((A) => L >= A.sv && is.push({ tur: "akin", ikon: "meclis_nisani", ad: A.ad, alt: "on kişilik akın", ac: ["akin"] }));
  for (const d of DIYARLAR.filter((d) => (!d.k || d.k === c.Faction.Index) && L >= d.sv[0] && L <= d.sv[1] + 6).slice(-2)) is.push({ tur: "av", ikon: "fang", ad: d.ad, alt: "birlikte av", ac: ["av", d.id] });
  let q = 0;
  return is.map((x, no) => {
    const n = Math.min(YER, 2 + Math.floor(kar(t * 7 + no * 5) * 3)), uye = [];
    /* Her grupta önce bir ön saf bulunur */
    const on = K.findIndex((o, i) => i >= q && ER[o.sinif.Id].on);
    if (on >= 0) uye.push(...K.splice(on, 1));
    while (uye.length < n && q < K.length) uye.push(K[q++]);
    return { ...x, no, uye, soz: SOZ[Math.floor(kar(t * 11 + no * 3) * SOZ.length)] };
  }).filter((x) => x.uye.length > 1);
};
/** Id: devir, N: grup sırası */
KOMUT.gar = function (p, k) {
  const c = p.C;
  if (c.Level < 3) return this.Fail(p, "Grup 3. seviyede açılır.");
  if (k.Id !== devir()) return this.Fail(p, "Bu grup dağıldı, liste yenilendi.");
  const g = gruplar(this.Data, c).find((x) => x.no === k.N);
  if (!g) return this.Fail(p, "Bu grup artık dolu.");
  c.Ek.gr = g.uye.map((o) => o.no).slice(0, YER);
  p.$ilan = null;
  c.Ek.gr.forEach((no, i) => ((p.$grupAt ??= {})[no] = this.Time + 0.8 + i * 0.6));
  p.RefreshStats();
  p.Touch();
  this.Toast(p, `${g.uye[0].ad} seni gruba aldı`, 1);
};
/** N 1: ilan ver, 0: ilanı kaldır */
KOMUT.gil = function (p, k) {
  if (!k.N) return void ((p.$ilan = null), this.Toast(p, "İlanın kaldırıldı", 1), p.Touch());
  if (p.C.Level < 3) return this.Fail(p, "Grup 3. seviyede açılır.");
  if (uyelik(p.C).length >= YER) return this.Fail(p, "Grubun zaten dolu.");
  p.$ilan = { at: this.Time + this.rng.Range(3, 7) };
  this.Toast(p, "İlanın yayında, birazdan gelirler", 1);
  p.Touch();
};
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (!p.$ilan || this.Time < p.$ilan.at) return;
  const l = uyelik(p.C);
  if (l.length >= YER) return void (p.$ilan = null);
  const S = this.Data.Classes.a, a = adaylar(this.Data, p.C).filter((o) => !engelli(p.C, o.no)), K = kadro(this.Data), var_ = (f) => l.some((no) => f(K[no].sinif.Id));
  const o = (!var_((x) => ER[x].on) && a.find((x) => ER[x.sinif.Id].on)) || (!var_((x) => ER[x].tur === "sifa") && a.find((x) => ER[x.sinif.Id].tur === "sifa")) || a[0];
  if (!o) return void (p.$ilan = null);
  p.C.Ek.gr = [...l, o.no];
  (p.$grupAt ??= {})[o.no] = this.Time + 0.8;
  p.$ilan = p.C.Ek.gr.length < YER ? { at: this.Time + this.rng.Range(4, 10) } : null;
  p.RefreshStats();
  p.Touch();
  this.Toast(p, `${o.ad} ilanına geldi`, 1);
});
const git = (P, a) => {
  if (a[0] === "zindan") (P.$zi = a[1]), (P.$zz = a[2]), P.Go("zindan1");
  else if (a[0] === "akin") P.Go("akin");
  else { const i = DIYARLAR.findIndex((d) => d.id === a[1]); P.Close(); P.s.Request("gec", 0, i + 1, "g"); }
};
PENCERE.grupara = function () {
  const s = this.s, c = s.Self, B = this.body.el, tur = (this.$gaT ??= "hepsi"), p = s.World?.FindPlayer?.(s.PlayerId ?? 0), ilan = !!p?.$ilan;
  this.title.text = "Grup arama";
  this.note.text = `${sureYaz(SURE - (simdi() % SURE))} sonra yenilenir`;
  this.foot.Add(Btn("Grubum", "btn", () => this.Go("grup")));
  if (c.Level < 3) return void this.body.Add(Text("Grup 3. seviyede açılır.", "text"));
  const cub = el("div", "ln-sekme");
  for (const [id, ad] of TUR) { const b = el("button", id === tur ? "on" : "", ad); b.type = "button"; b.addEventListener("click", () => ((this.$gaT = id), this.Clicked?.(), this.Rebuild())); cub.append(b); }
  B.append(cub);
  const l = gruplar(s.Data, c).filter((g) => tur === "hepsi" || g.tur === tur), benim = uyelik(c);
  for (const g of l) {
    const ic = g.uye.every((o) => benim.includes(o.no)), b = Btn(ic ? "Grubunda" : "Katıl", "btn small" + (ic ? "" : " primary"), () => { if (!ic) s.Request("gar", devir(), g.no, ""), setTimeout(() => oyun().Panels === this && git(this, g.ac), 250); });
    const yuzler = el("div", "ga-yuzler", ...g.uye.map((o) => { const y = Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "ga-yuz").el; y.addEventListener("click", (e) => (e.stopPropagation(), profilAc(o.no))); return y; }), ...Array.from({ length: YER + 1 - g.uye.length }, () => el("i", "ga-bos")));
    B.append(el("div", "ga-grup", Icon(g.ikon, "ga-ikon").el, el("div", "ga-govde", el("b", "", g.ad), el("span", "", `${g.alt} · ${g.uye[0].ad} kuruyor, Sv ${hal(g.uye[0]).sv}`), yuzler, el("em", "", g.soz)), b.el));
  }
  if (!l.length) this.body.Add(Text("Bu türde açık grup yok. İlan ver, birkaç dakikada dolar.", "text muted"));
  this.body.Add(Text("Gruptakiler yapay zekâ oyunculardır ve senin seviyene uyum sağlar. Katılınca şimdiki grubunun yerini alırlar.", "text muted"));
  this.foot.Add(ilan ? Btn("İlanı kaldır", "btn", () => s.Request("gil", 0, 0, "")) : Btn("İlan ver", "btn primary", () => s.Request("gil", 0, 1, "")));
};
/* Grup penceresinden buraya geçilir */
const eskiGrup = PENCERE.grup;
PENCERE.grup = function () { eskiGrup.call(this); if (this.s.Self.Level >= 3) this.foot.Add(Btn("Grup ara", "btn", () => this.Go("grupara"))); };
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ga-grup { display: flex; align-items: center; gap: 10px; padding: 9px 9px; margin: 0 0 7px; border: 1px solid #4c3823; background: linear-gradient(90deg, #241914d9, #120d0ed9); }
.ga-ikon.ga-ikon { width: 46px; height: 46px; flex: 0 0 46px; margin: 0; } .ga-govde { flex: 1; min-width: 0; } .ga-govde b { display: block; font: 17px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; } .ga-govde > span { display: block; font: 14px/1.25 'AlegreyaSans-Medium'; color: #bdae95; } .ga-govde em { display: block; font: normal 14px/1.25 'AlegreyaSans-Medium'; color: #a08f78; }
.ga-yuzler { display: flex; gap: 5px; margin: 5px 0 3px; } .ga-yuz.ga-yuz, .ga-bos { width: 30px; height: 30px; flex: 0 0 30px; margin: 0; border-radius: 50%; box-shadow: 0 0 0 1px #7a5a34; background-size: cover; } .ga-bos { box-shadow: none; border: 1px dashed #6b5a45; }
` }));
