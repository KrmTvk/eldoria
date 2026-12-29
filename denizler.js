// ELDORIA 2.7.0: denizde seyir. Geminin yeri ve yönü, rota, kıyılar, düşman gemileri, yaylım ateşi, keşif, deniz görevleri, hazine haritası.
//   Hepsi dünyada (sunucuda) hesaplanır; ekran yalnız gösterir. Haritalar denizler_veri.js'te, çizim deniz_dunya.js'te, ekran seyir.js'te.
import { yontem, sar, V, olay, KOMUT, ETKINLIK, TOZ, tam, xpTaban } from "./yenilikler.js";
import { KAYNAK } from "./yasam.js";
import { diyar } from "./diyar.js";
import { DENIZ, GEMILER, BOLGELER, TUZLU, denizHal } from "./deniz_veri.js";
import { deniz } from "./deniz_yer.js";
import { gemiNo, hizKat, kademeler, tayfaVar, ganimetKat } from "./gemi_veri.js";
import { SU, FILO, SEYIR, DGOREV, GUNISI, KAYIP, adaAlani, syHal, syYaz, gunHal, gunIsleri, gorevi } from "./denizler_veri.js";
const { E } = window.eldoria;
const W = E.World.prototype;
const RAD = 0.0174533, fark = (a, b) => ((((b - a) % 360) + 540) % 360) - 180, yonu = (x, z) => (Math.atan2(x, z) / RAD + 360) % 360, sik = (x, a, b) => Math.max(a, Math.min(b, x));
const haber = (w, p, S, o = {}) => w.Emit(olay({ T: "dnz", S, OnlyFor: p.Id, X: 0, Z: 0, ...o }));
export const denizde = (s) => (s?.tur === "sefer" ? s : null);
/** Denizin bu krallıktaki hâli */
export const suHal = (id, f) => { const S = SU[id] ?? SU.acik; return f === 2 && S.hava2 ? (S.$k2 ??= { ...S, hava: S.hava2, gok: S.gok2, bulut: 0.5 }) : S; };
const adalar = (id) => { const S = SU[id]; return [...((S.$ada ??= S.ada.map(adaAlani))), ...(deniz.gizli ? [deniz.gizli] : [])]; };
const carpan = { kiyi: 0.8, mercan: 1.3, derin: 1.9, firtina: 2.5, kadim: 3.4 };

/* ================================================================ Denize giriş */
W.DenizeGir = function (p, s, id, nereden) {
  const S = suHal(id, p.C.Faction.Index), serbest = !s.ortak && !s.tic, y = SEYIR[s.gemi], h = syHal(p.C), yol = S.yol;
  const [x, z, yon] = nereden ?? (serbest ? S.bas : [yol[0][0], yol[0][1], yonu(yol[1][0] - yol[0][0], yol[1][1] - yol[0][1])]);
  deniz.bolge = SU[id] ? id : "acik";
  deniz.su = S;
  deniz.gizli = serbest && h.h?.[0] === id ? { ...adaAlani(KAYIP), x: h.h[1], z: h.h[2], r: 20 } : null;
  const v = serbest ? y.v * hizKat(p.C, s.gemi) : s.hiz;
  s.nav = deniz.nav = { x, z, yon, hiz: v * 0.4, w: 0, dumen: 0, yelken: serbest ? 1 : 2, v, don: y.don, rota: null, oto: serbest ? null : yol, i: 1, carp: 0, atesAt: 0, ates: 0, kaptan: !!h.o && tayfaVar(p.C, s.gemi)[0] > 0, yakin: "", gecit: "", savas: false };
  Object.assign(deniz.k, { x, z, yon });
  deniz.filo = []; deniz.nokta = []; deniz.mermi = [];
  s.no ??= 1;
  if (!serbest) return;
  for (const [tur, a, b] of S.filo) this.FiloKoy(p, s, tur, a, b);
  for (let i = 0; i < S.suru; i++) this.DnzNokta(s, "suru");
  for (let i = 0; i < S.enkaz; i++) this.DnzNokta(s, "enkaz");
};
const bosYer = (w, id, uzak = 70) => {
  const R = SU[id].R * 0.86, l = adalar(id), n = deniz.nav;
  for (let i = 0; i < 60; i++) {
    const a = w.rng.Range(0, 360) * RAD, u = Math.sqrt(w.rng.Range(0.02, 1)) * R, x = Math.sin(a) * u, z = Math.cos(a) * u;
    if (l.every((q) => Math.hypot(q.x - x, q.z - z) > q.r + 34) && Math.hypot(n.x - x, n.z - z) > uzak) return [x, z];
  }
  return [0, -SU[id].R * 0.5];
};
W.DnzNokta = function (s, tip, x, z, kat = 1) {
  if (x === undefined) [x, z] = bosYer(this, deniz.bolge);
  deniz.nokta.push({ no: s.no++, tip, x, z, kat });
};
W.FiloKoy = function (p, s, tur, x, z) {
  const F = FILO[tur], L = Math.max(s.B.sv, p.C.Level), can = Math.round(F.can * (0.7 + L / 45));
  deniz.filo.push({ no: s.no++, tur, x: x + 30, z, bx: x, bz: z, yon: this.rng.Range(0, 360), hiz: F.hiz * 0.4, can, max: can, hal: "devriye", ates: 0, yan: this.rng.Chance(0.5) ? 1 : -1 });
};
yontem(E.World, "SeferBaslat", function (eski, p, o) {
  const once = this.sinama;
  eski(p, o);
  const s = this.sinama;
  if (s && s !== once && s.tur === "sefer") this.DenizeGir(p, s, s.B.id);
});

/* ================================================================ Seyir */
const alan0 = ETKINLIK.sefer.alan, adim0 = ETKINLIK.sefer.adim, bitti0 = ETKINLIK.sefer.bitti;
ETKINLIK.sefer.alan = { get x() { return deniz.ada?.x ?? alan0.x; }, get z() { return deniz.ada?.z ?? alan0.z; }, get r() { return deniz.ada ? 88 : alan0.r; } };
Object.defineProperty(ETKINLIK.sefer, "ek", { get: () => deniz.ada?.id ?? "deniz" });
ETKINLIK.sefer.adim = function (burada, s) {
  const p = burada[0];
  if (s.ada) { if (p) this.AdaAdim(p, s); return; }
  if (s.nav && p) this.NavAdim(p, s);
  if (this.sinama !== s) return;
  return adim0.call(this, burada, s);
};
ETKINLIK.sefer.bitti = function (s, ...a) {
  bitti0.call(this, s, ...a);
  Object.assign(deniz, { nav: null, filo: [], nokta: [], mermi: [], ada: null, gizli: null });
  for (const p of this.players.Values) p.$dumen = false;
};
const satir0 = ETKINLIK.sefer.yazi.satir;
ETKINLIK.sefer.yazi.satir = (d, kalan) => { if (!deniz.ada) return satir0(d, kalan); const o = Math.floor(d.kalan / 1000); return `${deniz.ada.ad} · ${o ? o + " düşman" : deniz.ada.sandik ? "temizlendi" : "sandığı aç"}`; };
W.NavAdim = function (p, s) {
  const n = s.nav, S = deniz.su, dt = 0.05, t = this.Time, G = GEMILER[s.gemi], l = adalar(deniz.bolge), serbest = !n.oto, u0 = Math.hypot(n.x, n.z);
  let d = n.dumen, ye = n.yelken;
  if (n.oto) {
    const [x, z] = n.oto[n.i % n.oto.length];
    if (Math.hypot(x - n.x, z - n.z) < 26) n.i++;
    d = sik(fark(n.yon, yonu(x - n.x, z - n.z)) / 30, -1, 1);
  } else if (u0 > S.R) {
    n.rota = null;
    if (t > (n.uc ?? 0)) (n.uc = t + 12), haber(this, p, "uc");
    d = sik(fark(n.yon, yonu(-n.x, -n.z)) / 20, -1, 1);
    ye = Math.max(1, ye);
  } else if (n.kaptan && n.savas) [d, ye] = this.KaptanDovus(p, s, n);
  else if (n.rota) {
    const r = n.rota, dx = r.x - n.x, dz = r.z - n.z, u = Math.hypot(dx, dz);
    if (u < r.dur) { n.rota = null; n.yelken = ye = 0; haber(this, p, "vardi", { S: "vardi", N: 0, Name: r.ad }); }
    else {
      let h = yonu(dx, dz);
      /* Önündeki adanın yanından dolan */
      for (const a of l) {
        if (a.id && a.id === r.id) continue;
        const ax = a.x - n.x, az = a.z - n.z, au = Math.hypot(ax, az), R = a.r + G.L * 0.5 + 14, f = fark(h, yonu(ax, az));
        if (au < Math.min(u + R, 190) && Math.abs(f) < 90 && Math.abs(Math.sin(f * RAD)) * au < R) h = yonu(ax, az) - Math.sign(f || 1) * Math.max(Math.asin(Math.min(1, R / Math.max(au, 1))) / RAD + 6, 20);
      }
      d = sik(fark(n.yon, h) / 24, -1, 1);
      ye = u < r.dur + 45 ? 1 : 2;
    }
  }
  const durgun = (deniz.dev || (deniz.korsan && !deniz.korsan.git) ? 0.1 : 1) * (deniz.enkaz ? 0.4 : 1) * (deniz.suru && !n.rota ? 0.25 : 1), vt = n.v * [0, 0.5, 1][ye] * durgun * (n.mah > t ? 1.6 : 1);
  n.hiz += (vt - n.hiz) * (1 - Math.exp(-dt * (vt > n.hiz ? 0.6 : 0.9)));
  n.w += (d * n.don * (0.3 + 0.7 * Math.min(1, n.hiz / (n.v * 0.5 || 1))) - n.w) * (1 - Math.exp(-dt * 2.4));
  n.yon = (n.yon + n.w * dt + 360) % 360;
  n.x += Math.sin(n.yon * RAD) * n.hiz * dt;
  n.z += Math.cos(n.yon * RAD) * n.hiz * dt;
  deniz.hizHedef = n.hiz;
  if (!serbest) return;
  /* Kıyıya çarpma */
  for (const a of l) {
    const R = a.r + G.B * 0.5 + G.L * 0.18, dx = n.x - a.x, dz = n.z - a.z, u = Math.hypot(dx, dz) || 1;
    if (u >= R) continue;
    n.x = a.x + (dx / u) * R; n.z = a.z + (dz / u) * R;
    if (n.hiz > 3.4 && t > n.carp) (n.carp = t + 4), this.GemiHasar(p, s, 2 + s.gemi), haber(this, p, "carpti");
    n.hiz *= 0.94;
  }
  n.savas = false;
  this.FiloAdim(p, s, n, t, dt);
  this.MermiAdim(p, s, n, t);
  if (this.sinama !== s) return;
  if (n.kaptan && n.savas && t >= n.atesAt) this.Yaylim(p, s, true);
  /* Yelken açıkken güverteye iş çıkmaz; demirdeyken ya da ağır giderken çıkar */
  if (n.hiz > 2.2 || n.savas) s.sonraki = Math.max(s.sonraki, t + 14);
  if (this.Tick % 10 !== 3) return;
  this.NoktaBak(p, s, n, t);
  this.KesifBak(p, s, n, l);
};
/* Balık sürüsü ve yüzen enkaz zorunlu iş değildir: karaya çıkmayı, geçidi bekletmez */
W.HafifOlay = function (s) {
  if (!["suru", "enkaz"].includes(s.olay?.tur)) return;
  s.olay = deniz.olay = deniz.suru = deniz.enkaz = null;
  s.sonraki = this.Time + 40 + this.rng.Range(0, 24);
};
W.NoktaBak = function (p, s, n, t) {
  for (const q of [...deniz.nokta]) {
    const u = Math.hypot(q.x - n.x, q.z - n.z);
    if (q.tip === "sandik") {
      if (u > 13 + GEMILER[s.gemi].L * 0.4) continue;
      deniz.nokta.splice(deniz.nokta.indexOf(q), 1);
      this.SandikAl(p, s, q);
    } else if (u < 20 + GEMILER[s.gemi].L * 0.4 && !s.olay && !n.savas) {
      deniz.nokta.splice(deniz.nokta.indexOf(q), 1);
      this.DnzNokta(s, q.tip);
      if (n.rota?.no === q.no) n.rota = null;
      if (q.tip === "suru") this.DenizIs(p, "suru", "", 1);
      this.OlayBaslat(p, s, q.tip);
    }
  }
};
W.SandikAl = function (p, s, q) {
  const c = (carpan[s.B.id] ?? 1) * q.kat * ganimetKat(p.C, s.gemi) * (s.pay ?? 1), r = () => this.rng.Range(0.7, 1.3), y = (x) => Math.floor(x) + (this.rng.Chance(x % 1) ? 1 : 0), g = tayfaVar(p.C, s.gemi)[3];
  const l = [["dn_kereste", y(4 * c * r())], ["dn_civi", y(2 * c * r())], ["dn_bez", y(1.4 * c * r())], [TOZ, y(0.35 * c * r())]];
  if (p.C.Level >= 10 && this.rng.Chance(0.2 + 0.03 * g)) l.push(["yoldas_ozu", 1 + y(0.3 * c)]);
  if (this.rng.Chance(0.05 + 0.01 * g)) l.push(["hazine_haritasi", 1]);
  this.SeferVer(p, s, l.filter((x) => x[1] > 0));
  this.DenizIs(p, "sandik", "", 1);
  haber(this, p, "sandik");
};
W.KesifBak = function (p, s, n, l) {
  const c = p.C, id = deniz.bolge, m0 = syHal(c).k[id] ?? 0, g = tayfaVar(c, s.gemi)[3];
  let yakin = "", m = m0;
  l.forEach((a, i) => {
    const u = Math.hypot(a.x - n.x, a.z - n.z);
    if (a.id && u < a.r + GEMILER[s.gemi].L * 0.5 + 26) yakin = a.id;
    if (a.id === KAYIP[0] || m & (1 << i) || u > a.r + 70 + 14 * g) return;
    m |= 1 << i;
    this.Kesfet(p, s, a.ad, m, id);
  });
  (SU[id].isaret ?? []).forEach(([, ad, x, z], i) => {
    if (m & (1 << (7 + i)) || Math.hypot(x - n.x, z - n.z) > 24) return;
    m |= 1 << (7 + i);
    this.Kesfet(p, s, ad, m, id);
    this.DenizIs(p, "isaret", "", 1);
  });
  n.yakin = yakin;
  const ge = SU[id].gecit.find(([, x, z]) => Math.hypot(x - n.x, z - n.z) < 48);
  n.gecit = ge?.[0] ?? "";
};
W.Kesfet = function (p, s, ad, m, id) {
  const h = syYaz(p.C), L = p.C.Level;
  h.k = { ...h.k, [id]: m };
  s.kesif = (s.kesif ?? 0) + 1;
  const altin = Math.round((60 + L * 9) * (carpan[id] ?? 1));
  this.Odullendir(p, { altin, xp: Math.round(xpTaban(L) * 0.012) });
  this.DenizIs(p, "kesif", "", 1);
  haber(this, p, "kesif", { Name: ad });
};

/* ================================================================ Deniz savaşı */
const RD = (L) => 10 + L * 0.16;
/** Hedef bordada mı? Kaç derece dışarıda kaldığını söyler (0: atılır) */
export const bordada = (n, e, y) => Math.max(0, Math.abs(Math.abs(fark(n.yon, yonu(e.x - n.x, e.z - n.z))) - 90) - y.aci);
export const MENZIL = 96;
export const hedefSec = (n) => (deniz.filo ?? []).filter((e) => !e.batti).map((e) => [Math.hypot(e.x - n.x, e.z - n.z), e]).sort((a, b) => a[0] - b[0])[0] ?? null;
export const okSay = (c, no) => SEYIR[no].ok + (no >= 3 ? Math.ceil(kademeler(c, no)[4] / 2) : 0);
export const dolum = (c, no) => 4.8 - 0.22 * (no >= 3 ? kademeler(c, no)[4] : 0);
W.Yaylim = function (p, s, oto) {
  const n = s.nav, c = p.C, t = this.Time, y = SEYIR[s.gemi], no = s.gemi;
  if (t < n.atesAt || !y.ok) return;
  const [u, e] = hedefSec(n) ?? [];
  if (!e || u > MENZIL) return oto || this.Fail(p, "Menzilde düşman yok.");
  if (bordada(n, e, y)) return oto || this.Fail(p, "Gemiyi yan çevir, oklar bordadan atılır.");
  const k = okSay(c, no), h = RD(Math.max(c.Level, 10)) * (1 + 0.08 * (no >= 3 ? kademeler(c, no)[4] : 0));
  n.atesAt = t + dolum(c, no) * (oto ? 1.25 : 1);
  this.OkAt(n, e, k, h, true, { yay: GEMILER[no].L * 0.55, y0: GEMILER[no].hd + 1.2, sapma: 1.6 });
  haber(this, p, "yaylim", { N: Math.sign(fark(n.yon, yonu(e.x - n.x, e.z - n.z))) });
};
/** k ok: gövde boyunca dizilir, hedefin gideceği yere atılır */
W.OkAt = function (a, b, k, hasar, dost, o = {}) {
  const t = this.Time, u = Math.hypot(b.x - a.x, b.z - a.z), sure = 0.45 + u / 52, bx = b.x + Math.sin(b.yon * RAD) * b.hiz * sure, bz = b.z + Math.cos(b.yon * RAD) * b.hiz * sure, s = (o.sapma ?? 2) * (0.6 + u / 60);
  for (let i = 0; i < k; i++) {
    const q = k > 1 ? (i / (k - 1) - 0.5) * (o.yay ?? 8) : 0, sx = Math.sin(a.yon * RAD) * q, sz = Math.cos(a.yon * RAD) * q, t0 = t + i * 0.09;
    deniz.mermi.push({ t0, t1: t0 + sure, x0: a.x + sx, z0: a.z + sz, x1: bx + sx * 0.4 + this.rng.Range(-s, s), z1: bz + sz * 0.4 + this.rng.Range(-s, s), y0: o.y0 ?? 3, h: 1.6 + u * 0.075, dost, hasar: hasar * this.rng.Range(0.85, 1.15), tul: o.tul, ates: o.ates });
  }
};
const vurduMu = (q, g, L, B) => { const dx = q.x1 - g.x, dz = q.z1 - g.z, a = g.yon * RAD, bo = dx * Math.sin(a) + dz * Math.cos(a), en = dx * Math.cos(a) - dz * Math.sin(a); return Math.abs(bo) < L / 2 + 1.6 && Math.abs(en) < B / 2 + 1.9; };
W.MermiAdim = function (p, s, n, t) {
  const l = deniz.mermi, G = GEMILER[s.gemi];
  if (!l.length) return;
  deniz.mermi = l.filter((q) => {
    if (t < q.t1) return true;
    if (q.dost) {
      const e = deniz.filo.find((x) => !x.batti && vurduMu(q, x, FILO[x.tur].L, FILO[x.tur].B));
      if (!e) return haber(this, p, "su", { X: q.x1, Z: q.z1 }), false;
      e.can = Math.max(0, e.can - q.hasar);
      e.hal = "savas";
      haber(this, p, "vurdu", { X: q.x1, Z: q.z1, N: Math.round(q.hasar), Src: e.no });
      if (e.can <= 0) this.DenizBatti(p, s, e);
    } else if (vurduMu(q, n, G.L, G.B)) this.GemiHasar(p, s, q.hasar), haber(this, p, "yedi", { X: q.x1, Z: q.z1 });
    else haber(this, p, "su", { X: q.x1, Z: q.z1 });
    return false;
  });
};
W.FiloAdim = function (p, s, n, t, dt) {
  const G = GEMILER[s.gemi], l = adalar(deniz.bolge), L = Math.max(s.B.sv, p.C.Level);
  for (const e of [...deniz.filo]) {
    const F = FILO[e.tur];
    if (e.batti) {
      if (t > e.batti + 7) { deniz.filo.splice(deniz.filo.indexOf(e), 1); (s.donecek ??= []).push([t + 150, e.tur, e.bx, e.bz]); }
      e.hiz *= 0.97;
      continue;
    }
    const dx = n.x - e.x, dz = n.z - e.z, u = Math.hypot(dx, dz), b = yonu(dx, dz);
    if (e.hal !== "savas" && u < F.gor * 0.72 && t > s.bas + 12) (e.hal = "savas"), (e.ates = t + 3), haber(this, p, "gordu", { N: e.no, Name: F.ad });
    else if (e.hal === "savas" && u > F.gor * 1.7) e.hal = "devriye";
    let h, v = F.hiz * (e.hal === "savas" ? 1 : 0.45);
    if (e.hal === "savas") {
      if (u < 200) n.savas = true;
      const yan = Math.abs(fark(e.yon, b - 90)) < Math.abs(fark(e.yon, b + 90)) ? b - 90 : b + 90, k = sik((u - F.uz) / F.uz, -0.8, 1);
      h = F.kraken ? b : yan + fark(yan, b) * (k > 0 ? k * 0.95 : k * 0.55);
      if (F.kraken) v = u > F.uz ? F.hiz : u < F.uz - 6 ? -2.4 : 0.6;
      else if (u < F.uz * 1.3) v *= 0.8;
    } else {
      const bx = e.bx - e.x, bz = e.bz - e.z, bu = Math.hypot(bx, bz), by = yonu(bx, bz);
      h = bu > 62 ? by : by + 90 * e.yan + (bu < 38 ? 40 : 0) * e.yan;
    }
    for (const a of l) { // kıyıdan açık durur
      const ax = a.x - e.x, az = a.z - e.z, au = Math.hypot(ax, az), R = a.r + F.L * 0.5 + 12;
      if (F.ucar || au > R + 26) continue;
      const ay = yonu(ax, az);
      if (Math.abs(fark(h, ay)) < 80) h = ay - Math.sign(fark(h, ay) || 1) * 95;
      if (au < R - 10) (e.x = a.x - (ax / au) * (R - 10)), (e.z = a.z - (az / au) * (R - 10));
    }
    e.yon = (e.yon + sik(fark(e.yon, h), -F.don * dt, F.don * dt) + 360) % 360;
    e.hiz += (v - e.hiz) * (1 - Math.exp(-dt * 0.8));
    e.x += Math.sin(e.yon * RAD) * e.hiz * dt;
    e.z += Math.cos(e.yon * RAD) * e.hiz * dt;
    /* Gemi gemiye çarpma: mahmuzlu gemi pruvadan vurursa ezer */
    if (!F.ucar && u < (G.L + F.L) * 0.32 + 2) {
      const bas = Math.abs(fark(n.yon, yonu(-dx, -dz))) < 38;
      if (t > (e.carp ?? 0)) {
        e.carp = t + 3.5;
        const g = s.gemi === 3 && bas && n.hiz > 5.5;
        e.can = Math.max(0, e.can - (g ? 46 + L * 0.5 : 8));
        this.GemiHasar(p, s, g ? 3 : 5);
        haber(this, p, g ? "mahmuz" : "carpti", { X: e.x, Z: e.z });
        if (e.can <= 0) { this.DenizBatti(p, s, e); continue; }
      }
      e.x -= (dx / (u || 1)) * 6 * dt; e.z -= (dz / (u || 1)) * 6 * dt;
      n.hiz *= 0.97;
    }
    if (e.hal === "savas" && t >= e.ates && u < F.uz + 42) {
      const yanda = F.kraken || F.ucar || Math.abs(Math.abs(fark(e.yon, b)) - 90) < 50;
      if (!yanda) continue;
      e.ates = t + F.ara * this.rng.Range(0.9, 1.2);
      e.atti = t + 0.3;
      this.OkAt(e, n, F.top, F.hasar * (0.85 + L / 200), false, { yay: F.ucar || F.kraken ? 3 : F.L * 0.5, y0: F.ucar ? F.ucar - 2 : 3, sapma: 2.6, tul: F.tul, ates: F.ates ? 1 : F.kraken ? 2 : 0 });
      haber(this, p, "atti", { X: e.x, Z: e.z, N: e.no, Flag: F.ates ? 1 : F.kraken ? 2 : 0 });
    }
  }
  for (const d of [...(s.donecek ?? [])]) if (t > d[0] && Math.hypot(d[2] - n.x, d[3] - n.z) > 220) s.donecek.splice(s.donecek.indexOf(d), 1), this.FiloKoy(p, s, d[1], d[2], d[3]);
};
/** Kaptan dövüşürken: hedefi bordada tutar, uzaksa yaklaşır */
W.KaptanDovus = function (p, s, n) {
  const [u, e] = hedefSec(n) ?? [];
  if (!e) return [0, 1];
  const b = yonu(e.x - n.x, e.z - n.z), yan = Math.abs(fark(n.yon, b - 90)) < Math.abs(fark(n.yon, b + 90)) ? b - 90 : b + 90, k = sik((u - 52) / 60, -0.6, 1);
  let h = yan + fark(yan, b) * k;
  for (const a of adalar(deniz.bolge)) { const ax = a.x - n.x, az = a.z - n.z, au = Math.hypot(ax, az), ay = yonu(ax, az); if (au < a.r + 50 && Math.abs(fark(h, ay)) < 70) h = ay - Math.sign(fark(h, ay) || 1) * 90; }
  return [sik(fark(n.yon, h) / 22, -1, 1), u > 60 ? 2 : 1];
};
W.DenizBatti = function (p, s, e) {
  const F = FILO[e.tur], c = p.C, L = Math.max(s.B.sv, c.Level), pay = s.pay ?? 1, h = syYaz(c);
  e.batti = this.Time;
  h.b++;
  s.batan = (s.batan ?? 0) + 1;
  const altin = Math.round((26 + L * 7) * F.odul * pay * this.rng.Range(0.9, 1.15));
  s.altin += altin;
  this.Odullendir(p, { altin, xp: Math.round((30 + L * 10) * F.odul * pay), esya: [
    ...(e.tur === "kara" && this.rng.Chance(0.4) ? [["dn_dumen", 1]] : []), ...(F.reis && this.rng.Chance(0.12) ? [["dn_direk", 1]] : []), ...(F.kraken && this.rng.Chance(0.22) ? [["dn_yurek", 1]] : []), ...(F.ates && this.rng.Chance(0.3) ? [["efsun_tasi", 1]] : []),
  ] });
  for (let i = 0; i < (F.reis ? 3 : 1); i++) this.DnzNokta(s, "sandik", e.x + this.rng.Range(-7, 7), e.z + this.rng.Range(-7, 7), 0.7 + F.odul * 0.3);
  this.DenizIs(p, "batir", e.tur, 1);
  haber(this, p, "batti", { X: e.x, Z: e.z, N: e.no, Name: F.ad, Flag: F.reis ? 1 : 0 });
  p.Touch();
};

/* Olta atılınca yelken iner; sefer sonunda batan gemi ve keşif de yazılır */
const olt0 = KOMUT.olt;
KOMUT.olt = function (p, k) { const n = deniz.nav; if (n && !n.oto && !deniz.ada && n.hiz > 1.5) (n.yelken = 0), (n.rota = null); return olt0.call(this, p, k); };
yontem(E.World, "SeferBitir", function (eski, p) {
  const s = this.sinama;
  eski(p);
  if (s?.tur === "sefer" && deniz.sonuc) Object.assign(deniz.sonuc, { batan: s.batan ?? 0, kesif: s.kesif ?? 0, adalar: s.adalar ?? 0 });
});
/* ================================================================ Görevler */
W.DenizIs = function (p, t, id, k = 1) {
  const c = p.C, B = deniz.bolge, h = syYaz(c), { i, p: v, g } = gorevi(c, B);
  if (g && g.t === t && (!g.id || g.id === id) && v < g.n) {
    h.g = { ...h.g, [B]: [i, Math.min(g.n, v + k)] };
    if (v + k >= g.n) haber(this, p, "gorev", { Name: g.ad });
  }
  const d = gunHal(c), l = gunIsleri(c);
  l.forEach((x, j) => {
    const q = GUNISI[x];
    if (q.t !== t || d[1][j] >= q.n) return;
    d[1] = d[1].map((a, m) => (m === j ? Math.min(q.n, a + k) : a));
    if (d[1][j] >= q.n) haber(this, p, "gunis", { Name: q.ad(q.n) });
  });
  h.d = d;
  p.Touch();
};
const sdenYuk = W.GemiDondu;
W.GemiDondu = function (p, s, tamam) { const r = sdenYuk.call(this, p, s, tamam); if (s.tic && tamam) this.DenizIs(p, "yuk", "", 1); return r; };
yontem(E.World, "SeferAv", function (eski, p, a, ...r) {
  eski(p, a, ...r);
  const s = this.sinama;
  if (s?.tur === "sefer") this.DenizIs(p, "balik", "", 1);
  if (TUZLU.includes(a.b) && p.C.Level >= 15 && this.rng.Chance(a.b === "liman" ? 0.006 : 0.016 + 0.004 * tayfaVar(p.C, gemiNo(p.C) || 1)[3])) this.Ver(p, "hazine_haritasi", 1), haber(this, p, "harita");
});

/* ---------- Hazine haritası ---------- */
yontem(E.World, "UseItem", function (eski, p, i, ...a) {
  const it = p.C.Bag[i];
  if (it?.Def.Id !== "hazine_haritasi") return eski(p, i, ...a);
  const c = p.C, h = syYaz(c), no = denizHal(c).g;
  if (h.h) return this.Fail(p, "Önce elindeki haritanın izini sür.");
  const l = BOLGELER.filter((b) => b.gemi <= no && c.Level >= b.sv);
  if (!l.length) return this.Fail(p, "Haritayı okumak için bir gemin olmalı.");
  const B = l[this.rng.Int(0, l.length - 1)], once = deniz.nav, eskiG = deniz.gizli;
  deniz.nav = once ?? { x: SU[B.id].bas[0], z: SU[B.id].bas[1] };
  deniz.gizli = null;
  const [x, z] = bosYer(this, B.id, 160);
  deniz.nav = once; deniz.gizli = eskiG;
  c.RemoveItem("hazine_haritasi", 1);
  h.h = [B.id, Math.round(x), Math.round(z)];
  if (once && deniz.bolge === B.id && !once.oto) deniz.gizli = { ...adaAlani(KAYIP), x: h.h[1], z: h.h[2], r: 20 };
  p.Touch();
  haber(this, p, "isaret", { Name: B.ad });
});
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const l = JSON.parse(metin["Data/items"]), kok = l.find((x) => x.id === "dn_bez");
  l.push({ ...kok, id: "hazine_haritasi", name: "Islak Harita", rarity: "epic", icon: "harita_eski", price: 1200, stack: 20, desc: "Şişeden çıktı. Kullanınca denizlerinden birine kırmızı bir işaret düşer." });
  metin["Data/items"] = JSON.stringify(l);
};
KAYNAK.push([/^hazine_haritasi$/, "Denizde olta, batan gemilerin sandıkları"]);

/* ================================================================ Komutlar
   dnz N 1: yaylım · 2: dümen (S -1..1) · 3: yelken (S 0-2) · 4: rota (S x,z,dur,id,no,ad) · 5: geçit · 6: kaptan dövüşsün · 7: dümene geç / bırak · 8: ödül (S deniz ya da g0-2)
       11: karaya çık · 12: gemiye dön · 13: adadaki iş · 14: sandık (adalar.js) */
KOMUT.dnz = function (p, k) {
  const s = denizde(this.sinama), n = s?.nav, c = p.C;
  if (k.N === 8) return this.DenizOdul(p, k.S);
  if (!n || !p.$sefer) return;
  if (k.N >= 11) return this.AdaKomut(p, s, k);
  if (n.oto) return;
  if (k.N === 1) return this.Yaylim(p, s, false);
  if (k.N === 2) { n.dumen = sik(+k.S || 0, -1, 1); if (Math.abs(n.dumen) > 0.2) n.rota = null; }
  else if (k.N === 3) { n.yelken = tam(k.S, 0, 2); if (!n.yelken) n.rota = null; }
  else if (k.N === 4) {
    const [x, z, dur, id, no, ad] = String(k.S).split("|");
    if (!k.S) return void (n.rota = null);
    n.rota = { x: sik(+x || 0, -700, 700), z: sik(+z || 0, -700, 700), dur: sik(+dur || 14, 8, 120), id, no: +no || 0, ad: ad ?? "" };
    n.yelken = 2; n.dumen = 0;
  } else if (k.N === 5) {
    const B = BOLGELER.find((b) => b.id === n.gecit);
    if (!B) return;
    if (n.savas) return this.Fail(p, "Peşinde düşman varken geçemezsin.");
    if (s.gemi < B.gemi) return this.Fail(p, `${B.ad} için ${GEMILER[B.gemi].ad} gerekir.`);
    if (c.Level < B.sv) return this.Fail(p, `${B.ad} ${B.sv}. seviyede açılır.`);
    this.HafifOlay(s);
    if (s.olay || s.kalan.size) return this.Fail(p, "Önce güvertedeki işi bitir.");
    const eskiId = deniz.bolge, ge = SU[B.id].gecit.find((g) => g[0] === eskiId), yon = yonu(-ge[1], -ge[2]);
    s.B = B;
    deniz.dalgaHedef = s.gemi === 1 ? 0.13 : B.dalga;
    const kap = n.kaptan;
    this.DenizeGir(p, s, B.id, [ge[1] + Math.sin(yon * RAD) * 70, ge[2] + Math.cos(yon * RAD) * 70, yon]);
    s.nav.kaptan = kap;
    haber(this, p, "gecti", { Name: B.ad });
  } else if (k.N === 6) {
    if (!tayfaVar(c, s.gemi)[0]) return this.Fail(p, "Kaptanın yok. Deniz penceresinde Tayfa'dan tut.");
    const h = syYaz(c);
    h.o = h.o ? 0 : 1;
    n.kaptan = !!h.o;
    p.Touch();
    haber(this, p, "kaptan", { N: h.o });
  } else if (k.N === 7) {
    if (k.S === "0") p.$dumen = false;
    else {
      const G = GEMILER[s.gemi], y = dumenYeri(s.gemi);
      p.$dumen = true;
      this.Isinla(p, DENIZ.x + y[0], DENIZ.z + y[1], 0);
      p.Yaw = 0;
    }
    n.dumen = 0;
    if (!p.$dumen && !n.rota) n.yelken = 0; // dümen boşken gemi demirler
    haber(this, p, "dumen", { N: p.$dumen ? 1 : 0 });
  }
};
/** Dümenin başı: [x, z] */
export const dumenYeri = (no) => [null, [0.05, -1.35], [0.75, -4.75], [0.8, -7.3], [0.85, -8.1], [0, 0]][no];
W.DenizOdul = function (p, S) {
  const c = p.C, L = c.Level, h = syYaz(c);
  if (/^g\d$/.test(S)) {
    const i = +S[1], d = gunHal(c), q = GUNISI[gunIsleri(c)[i]];
    if (!q || d[1][i] < q.n || d[2] & (1 << i)) return;
    h.d = [d[0], d[1], d[2] | (1 << i)];
    this.Odullendir(p, { altin: Math.round(180 + L * 42), xp: Math.round(xpTaban(L) * 0.03), esya: [["yoldas_ozu", 2 + Math.floor(L / 25)], [TOZ, 2 + Math.floor(L / 30)]] });
    return haber(this, p, "odul", { Name: q.ad(q.n) });
  }
  const { i, p: v, g } = gorevi(c, S);
  if (!g || v < g.n) return;
  h.g = { ...h.g, [S]: [i + 1, 0] };
  this.Odullendir(p, { altin: Math.round((900 + L * 120) * g.altin), xp: Math.round(xpTaban(L) * 0.05 * g.altin), esya: Object.entries(g.mal) });
  haber(this, p, "odul", { Name: g.ad });
};
