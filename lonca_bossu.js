// ELDORIA 3.4.0: lonca bossu ve krallık bossu.
//   Harkon, Zincirli Dev: loncanın haftalık ortak hedefi. Canı hafta boyunca birikerek iner; üyeler (yapay zekâ) her gün vurur, sen günde iki kez girersin.
//   Krallık bossu: yarım saatte bir başkentin meydanına inen deve krallığın savaşçılarıyla birlikte vurulur, ödül sıralamaya göredir.
//   Kayıt: Ek.lb = { w: hafta, k: senin indirdiğin (on binde), g: [gün, bugünkü giriş], o: alınan ödüller (bit), b: en iyi giriş (on binde), s: kaç hafta düştü }
import { yontem, sar, V, olay, Text, Btn, Icon, KOMUT, ETKINLIK, TOZ, tam, xpTaban } from "./yenilikler.js";
import { simdi, patronZaman } from "./yasam.js";
import { sandikNo } from "./tur.js";
import { kadro, hal } from "./oyuncular.js";
import { uz } from "./er.js";
import { SEKME, BOLUM } from "./lonca.js";
import { PLAN } from "./ekplan.js";
import { asamaKur } from "./yerler.js";
import { PALET } from "./diyar.js";
import { haftaNo, haftaBitis } from "./zindan.js";
import { NISAN, siralama, siraYaz, dostlar, halkaVur, yagmurVur } from "./akin.js";
const { E } = window.eldoria;
const W = E.World.prototype;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const buyu = (L) => 1 + Math.max(0, L - 20) / 18;
const kar = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const yuzde = (n) => "%" + (n / 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 });
const HAK = 2, SEVIYE = 20, SURE = 150;
const bugunNo = () => Math.floor((simdi() + 10800) / 86400);

/* ================================================================ Harkon */
const HARKON = { id: "lb_harkon", name: "Harkon", model: "yeti", level: 18, hp: 21000, atk: 74, def: 32, xp: 6200, gold: [0, 0], speed: 4, aggro: 60, leash: 60, behavior: "boss", range: 5, interval: 2.3, windup: 1.05, radius: 1.9, respawn: 1e9, scale: 2.3, tint: [0.62, 0.6, 0.68], boss: true, title: "Zincirli Dev", drops: [] };
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => { onceki(metin); metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), HARKON]); };
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try { const o = JSON.parse(ham.ToString()).lb; if (o) c.Ek.lb = { w: tam(o.w, 0, 1e5), k: tam(o.k, 0, 1e4), g: [tam(o.g?.[0], 0, 1e5), tam(o.g?.[1], 0, 9)], o: tam(o.o, 0, 15), b: tam(o.b, 0, 1e4), s: tam(o.s, 0, 1e4) }; } catch {}
  return c;
});
PALET.set("lb_harkon", "sis");
const kayit = (c) => {
  const b = (c.Ek.lb ??= { w: haftaNo(), k: 0, g: [0, 0], o: 0, b: 0, s: 0 });
  if (b.w !== haftaNo()) (b.w = haftaNo()), (b.k = 0), (b.o = 0), (b.g = [0, 0]);
  return b;
};
/** Üyelerin bu hafta indirdiği pay (on binde): her gün, her üyenin kendi saatinde bir vuruş */
const uyePaylari = (c) => {
  const l = c.Ek.l?.u ?? [], bas = haftaBitis() - 7 * 86400, t = simdi(), h = haftaNo(), n = Math.max(1, l.length), kat = Math.min(1, 6600 / (n * 7 * 72));
  return l.map(([no], i) => { let p = 0; for (let g = 0; g < 7; g++) if (t > bas + (g + 0.35 + 0.6 * kar(no * 7 + g * 13 + h)) * 86400) p += (48 + 48 * kar(no * 3 + g * 5 + h * 11)) * kat; return [no, Math.round(p), i]; });
};
export const harkonDurum = (c) => {
  const b = c.Ek.lb?.w === haftaNo() ? c.Ek.lb : { k: 0, g: [0, 0], o: 0, b: 0 }, u = uyePaylari(c), uye = u.reduce((t, x) => t + x[1], 0);
  return { ben: b.k, uye, kalan: Math.max(0, 10000 - b.k - uye), hak: Math.max(0, HAK - (b.g[0] === bugunNo() ? b.g[1] : 0)), odul: b.o, en: b.b, u };
};
const ESIK = [7500, 5000, 2500, 0];
export const harkonOdulu = (c) => { if (!c.Ek.l) return false; const h = harkonDurum(c); return h.ben > 0 && ESIK.some((e, i) => h.kalan <= e && !(h.odul & (1 << i))); };
const YER = PLAN.kkule, [DX, DZ, DR] = YER.daire.at(-1), O = (a = 0, u = 0) => { const t = (a * Math.PI) / 180; return V(YER.x + DX + Math.sin(t) * u, YER.z + DZ + Math.cos(t) * u); };
ETKINLIK.harkon = {
  no: 24, ek: "kkule", hak: 2, sabir: 20, ara: 4, alan: { x: YER.x + DX, z: YER.z + DZ, r: DR },
  yazi: { dalga: () => "Harkon, Zincirli Dev", basla: () => ["Harkon", "Zincirleri kopmadan ne kadar vurabilirsen vur"], gecti: () => ["Harkon düştü!", "Lonca bu hafta görevini yaptı"], son: (n, k) => (k ? ["Zincirler yeniden gerildi", "Vurduğun can loncanın hesabına yazıldı"] : ["Harkon seni savurdu", "Vurduğun yine de sayıldı"]) },
  kalanSure: (s) => Math.max(0, s.son - s.simdi),
  kur(burada, s) {
    const p = burada[0], c = p.C, d = harkonDurum(c);
    s.sv = Math.min(103, Math.max(SEVIYE, c.Level) + 1);
    asamaKur(this.Zone, "kkule", 99);
    const m = this.EtkinlikDusmani(this.Data.Monster("lb_harkon"), { seviye: s.sv, can: 24, hasar: 2.1, xp: 0, yer: O(0, 6), ozel: { Aggro: 60, Leash: 60 } });
    m.$akin = true;
    m.Hp = Math.max(1, Math.round((m.MaxHp * d.kalan) / 10000));
    s.dev = m;
    s.ilk = m.Hp;
    s.son = this.Time + SURE;
    s.simdi = this.Time;
    s.zincir = { n: 4, at: this.Time + 16, sira: 0 };
    this.DostGetir(s, p, 5, { ev: O(), can: 5, vur: 3.4, on: 1, sifa: 1, yer: (i) => O(180 + (i - 2) * 24, 9) });
    return true;
  },
  adim(burada, s) {
    s.simdi = this.Time;
    this.AkilAdim(s, burada);
    const d = s.dev, t = this.Time;
    if (s.faz !== "savas" || !d || d.Dead || !burada.length) return;
    if (t >= s.son) { this.HarkonYaz(s); return this.SinamaBitir(true); }
    const z = s.zincir;
    /* Dört zincirden biri gevşer: halkada durup gererse Harkon sendeler, geç kalırsa zincir kopar */
    if (z.nokta && !s.nokta?.includes(z.nokta)) {
      const ok = z.nokta.bitti;
      z.nokta = null;
      z.at = t + 15;
      if (ok) this.Sersemlet(s, d, 5, 1.5), this.Uyar(s, "Zincir gerildi, Harkon sendeledi!", 3, 1);
      else {
        z.n--;
        d.Def.Atk = Math.round(d.Def.Atk * 1.18);
        this.Uyar(s, z.n > 0 ? `Zincir koptu! ${z.n} zincir kaldı` : "Bütün zincirler koptu, Harkon serbest!", 3);
        this.Kiyim(s, d, 0.24, { yer: O(), R: 40 });
      }
    } else if (!z.nokta && t >= z.at && z.n > 0) {
      const y = O(45 + 90 * (z.sira++ % 4), DR - 4.4);
      z.nokta = this.NoktaKoy(s, { x: y.X, z: y.Z, R: 2.6, sure: 2.2, tur: 1, bit: 8.5, oto: true });
      this.Uyar(s, "Zincir gevşiyor, turuncu halkaya koş ve ger!", 8.5);
    }
    if (t >= (s.hal ??= t + 7) && d.State !== 2) (s.hal = t + 11), halkaVur(this, d, d.Pos, 8, 6, 1.4, 2.5, 1), halkaVur(this, d, d.Pos, 12, 10.6, 2, 2.5, 1, 15);
    if (t >= (s.kaya ??= t + 12)) (s.kaya = t + 14), yagmurVur(this, s, d, burada, 3, 2.1, 0.85, 5);
  },
  gecti(burada, s) { this.HarkonYaz(s); return false; },
  bitti(s) { this.NoktaSil(s); if (!s.yazildi) this.HarkonYaz(s); asamaKur(this.Zone, "kkule", 99); },
};
/** Bu girişte inen can loncanın hesabına yazılır; girişin küçük ödülü hemen verilir */
W.HarkonYaz = function (s) {
  if (s.yazildi || !s.dev) return;
  s.yazildi = true;
  const d = s.dev, indi = Math.max(0, s.ilk - (d.Dead ? 0 : d.Hp)), pay = Math.min(10000, Math.round((indi / d.MaxHp) * 10000));
  for (const id of s.kimler) {
    const p = this.FindPlayer(id);
    if (!p?.C.Ek.l) continue;
    const c = p.C, L = c.Level, b = kayit(c), h0 = harkonDurum(c), rekor = pay > b.b;
    b.k = Math.min(10000, b.k + pay);
    if (rekor) b.b = pay;
    if (d.Dead && h0.kalan > 0) b.k = Math.max(b.k, 10000 - h0.uye), b.s++;
    const altin = Math.round((250 + L * 32) * buyu(L) * Math.min(1.5, 0.3 + pay / 700)), xp = Math.round(xpTaban(L) * Math.min(0.12, 0.03 + pay / 8000));
    this.Odullendir(p, { altin, xp, seref: 30, esya: [[TOZ, 2]] });
    this.LoncaKazan(p, Math.round(60 + pay * 0.35));
    this.LoncaPrestij(p, Math.round(pay / 12));
    this.LoncaIlerle(p, "patron");
    p.Touch();
    this.Emit(olay({ T: "aks", N: SURE, S: JSON.stringify({ ad: "Harkon", g: "harkon", not: "Lonca bossu", bas: d.Dead ? "Harkon düştü" : `Canının ${yuzde(pay)} kadarı indi`, alt: `Harkon'da kalan ${yuzde(harkonDurum(c).kalan)}${rekor ? " · en iyi girişin" : ""}`, a: altin, x: xp, s: siralama(s, p).slice(0, 6), l: [[TOZ, 2]] }), X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  }
};
const ESIK_ODUL = (c, i) => { const g = sandikNo(c.Level); return [[["boss_sandigi_" + g, 1], [TOZ, 4]], [["boss_sandigi_" + (g + 1), 1], ["beceri_kitabi", 2], [TOZ, 5]], [["boss_sandigi_" + (g + 1), 1], ["efsun_tasi", 3], [NISAN, 2]], [["boss_sandigi_" + (g + 1), 2], ["efsane_parcasi", c.Level >= 40 ? 4 : 1], [NISAN, 4], [TOZ, 10]]][i]; };
/** N 1: gir · N 2-5: eşik ödülünü al */
KOMUT.hrk = function (p, k) {
  const c = p.C;
  if (!c.Ek.l) return this.Fail(p, "Önce bir loncaya katıl.");
  if (c.Level < SEVIYE) return this.Fail(p, `Harkon ${SEVIYE}. seviyede açılır.`);
  const h = harkonDurum(c), b = kayit(c);
  if (k.N >= 2) {
    const i = k.N - 2;
    if (!(ESIK[i] >= 0) || h.kalan > ESIK[i]) return this.Fail(p, "Harkon'un canı henüz o kadar inmedi.");
    if (h.ben <= 0) return this.Fail(p, "Ödül için sen de en az bir kez vurmalısın.");
    if (b.o & (1 << i)) return;
    if (c.Bag.filter((x) => !x).length < 2) return this.Fail(p, "Çantanda yer aç.");
    b.o |= 1 << i;
    const L = c.Level;
    this.Odullendir(p, { altin: Math.round((250 + L * 32) * buyu(L) * (1 + i * 0.5)), xp: Math.round(xpTaban(L) * 0.03 * (i + 1)), seref: 20 * (i + 1), esya: ESIK_ODUL(c, i) });
    this.LoncaKazan(p, 60 + 40 * i);
    this.Toast(p, "Lonca bossunun ödülü alındı", 1);
    return;
  }
  if (h.kalan <= 0) return this.Fail(p, "Harkon bu hafta düştü. Pazartesi yeniden uyanır.");
  if (h.hak <= 0) return this.Fail(p, "Bugünkü iki hakkını kullandın.");
  this.EtkinligeGir(p, "harkon");
  if (this.sinama?.tur !== "harkon") return;
  b.g = b.g[0] === bugunNo() ? [b.g[0], b.g[1] + 1] : [bugunNo(), 1];
  const y = O(180, DR - 5);
  this.Isinla(p, y.X, y.Z, 0);
  p.Touch();
  this.Emit(olay({ T: "ekg", S: "harkon", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
const sayi = (n) => Math.round(n ?? 0).toLocaleString("tr-TR");
const resim = (ad) => new URL(`./assets/ui/yer_${ad}.webp`, import.meta.url).href;
SEKME.push("Boss");
BOLUM.push(function boss(P, c) {
  const B = P.body.el, D = P.s.Data, h = harkonDurum(c), K = kadro(D), bas = el("div", "z-bas", el("div", "z-ad", el("b", "", "Harkon"), el("span", "", h.kalan > 0 ? `Zincirli Dev · canının ${yuzde(h.kalan)} kadarı duruyor` : "Bu hafta düştü")));
  P.note.text = `Bugün ${h.hak}/${HAK} giriş`;
  bas.style.backgroundImage = `linear-gradient(180deg, rgba(10,7,9,0) 40%, rgba(10,7,9,.92) 100%), url("${resim("harkon")}")`;
  const a = el("u"), b = el("u", "ben"), cub = el("i", "bas-cubuk ikili lb-can", a, b);
  a.style.width = h.uye / 100 + "%";
  b.style.width = Math.min(100 - h.uye / 100, h.ben / 100) + "%";
  B.append(bas, cub, el("div", "lb-not", el("span", "", `Üyeler ${yuzde(h.uye)}`), el("span", "ben", `Sen ${yuzde(h.ben)}`), el("span", "", h.en ? `En iyi girişin ${yuzde(h.en)}` : "")));
  P.body.Add(Text("Harkon'un canı hafta boyunca birikerek iner. Üyeler her gün vurur; sen günde iki kez, iki buçuk dakikalığına girersin.", "text"));
  P.body.Add(Text("Lonca ödülleri", "section"));
  ESIK.forEach((e, i) => {
    const al = (h.odul >> i) & 1, hazir = h.kalan <= e && h.ben > 0 && !al, l = ESIK_ODUL(c, i).map(([id, n]) => `${D.Item(id).Name} ×${n}`).join(", ");
    const s = el("div", "ln-satir", Icon(i === 3 ? "kupa" : "chest", "sira-ikon").el, el("div", "ln-govde", el("b", "", e ? `Can ${yuzde(e)} altına inince` : "Harkon düşünce"), el("span", "lb-odul", l)));
    if (al) s.append(el("em", "ln-rutbe", "Alındı"));
    else { const d = Btn("Al", "btn small" + (hazir ? " primary" : ""), () => P.s.Request("hrk", 0, i + 2, "")); d.SetEnabled(hazir); s.append(d.el); }
    B.append(s);
  });
  P.body.Add(Text("Bu hafta kim ne kadar indirdi", "section"));
  B.append(siraYaz([...h.u.map(([no, n]) => [K[no].ad, n, 0]), [c.Name, h.ben, 1]].filter((x) => x[1] > 0 || x[2]).sort((x, y) => y[1] - x[1]).slice(0, 8), yuzde));
  P.body.Add(Text("Pazartesi yeniden uyanır. Üyeler yapay zekâdır.", "text muted"));
  const gir = Btn(h.kalan <= 0 ? "Düştü" : c.Level < SEVIYE ? `${SEVIYE}. seviye` : h.hak ? "Harkon'a gir" : "Yarın yine gel", "btn primary", () => (P.Close(), P.s.Request("hrk", 0, 1, "")));
  gir.SetEnabled(h.kalan > 0 && h.hak > 0 && c.Level >= SEVIYE);
  P.foot.Add(gir);
});

/* ================================================================ Krallık bossu */
const PT = ETKINLIK.patron;
PT.yazi = {
  dalga: () => "Krallık bossu",
  basla: () => [patronZaman().kim[1], "Krallığın savaşçıları yanında"],
  gecti: () => ["Krallık bossu yıkıldı!", "Meydan sizin"],
  son: (n, kazandi) => (kazandi ? ["Zafer krallığın", "Bir sonraki dev yarım saat sonra iner"] : ["Dev ayakta kaldı", "Güçlen ve yeniden dene"]),
};
PT.sabir = 6;
PT.oto = true;
PT.kur = function (burada, s) {
  const p = burada[0], L = Math.max(...burada.map((q) => q.C.Level)), asil = this.Data.Monster(patronZaman().kim[0]), az = Math.min(1, L / 30);
  s.sv = L + 1;
  s.dev = this.EtkinlikDusmani(asil, { seviye: L + 1, can: (4.4 + az * 2.4) * (1 + 0.3 * (burada.length - 1)), hasar: 1.05 + 0.6 * az, xp: 0.5, uzak: 5 });
  s.dev.$akin = true;
  s.cagri = 0;
  s.bas = this.Time;
  const a = this.sinama && PT.alan;
  this.DostGetir(s, p, 7, { can: 2 + 3 * az, vur: 0.9 + 2.3 * az, gor: a.r + 12, on: 2, sifa: 1, yer: (i) => V(a.x + Math.sin(i * 0.9) * a.r * 0.62, a.z + Math.cos(i * 0.9) * a.r * 0.62), ev: V(a.x, a.z) });
  return true;
};
const gecti0 = PT.gecti;
PT.gecti = function (burada, s) {
  const r = gecti0.call(this, burada, s);
  for (const p of burada) {
    const l = siralama(s, p), yer = l.findIndex((x) => x[2]) + 1, kat = yer === 1 ? 1 : yer && yer <= 3 ? 0.55 : 0.2, L = p.C.Level, altin = Math.round((90 + L * 22) * buyu(L) * kat), xp = Math.round(xpTaban(L) * 0.06 * kat), esya = yer === 1 ? [["boss_sandigi_" + sandikNo(L), 1], [TOZ, 3]] : yer <= 3 && yer ? [[TOZ, 3]] : [[TOZ, 1]];
    if (L >= 40 && yer === 1) esya.push([NISAN, 1]);
    this.Odullendir(p, { altin, xp, seref: Math.round(40 * kat), esya });
    this.LoncaKazan(p, Math.round(50 * kat));
    this.Emit(olay({ T: "aks", N: Math.round(this.Time - s.bas), S: JSON.stringify({ ad: s.dev.Def.Name, g: "kusatma", not: "Krallık bossu", bas: yer ? `${yer}. sıradasın` : "Meydan sizin", alt: "Sıralama ödülü", a: altin, x: xp, s: l.slice(0, 8), l: esya }), X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  }
  return r;
};
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.lb-can { display: flex; height: 12px; margin: 0 0 4px; transform: scaleX(1); }
.lb-not { display: flex; justify-content: space-between; gap: 8px; margin: 0 0 6px; font-size: 13px; color: #cbb792; }
.lb-not .ben { color: #a6e8ae; }
.ln-govde .lb-odul { white-space: normal; }` }));
