// ELDORIA 1.17.0: seferler. Yakamoz yarım saatte bir limandan kalkar; kendi gemini istediğin zaman kaldırırsın. Yolda sürü, enkaz, korsan, fırtına ve dipteki yaratık çıkar.
// Gemideki öteki yolcular ve tayfan yapay zekâ oyunculardır.
import { yontem, sar, V, olay, KOMUT, ETKINLIK, tam, icinde } from "./yenilikler.js";
import { simdi } from "./yasam.js";
import { kadro, hal, sinifNo } from "./oyuncular.js";
import { uyelik } from "./grup.js";
import { ER, uz } from "./er.js";
import { diyar } from "./diyar.js";
import { LIMAN, DENIZ, GEMILER, ORTAK, BOLGELER, ROTA, BALIK, BALIK_ID, YAPIM, balikSeviye, kiloHesap, guverteYari, oltaYerleri, denizHal, denizYaz, ustalik, TUZLU } from "./deniz_veri.js";
import { gmYaz, gemiNo, hizKat, araKat, ganimetKat, tutKat } from "./gemi_veri.js";
import { deniz } from "./deniz_yer.js";
import "./olta.js";
const { E } = window.eldoria;
const W = E.World.prototype;
const gunNo = () => Math.floor((simdi() + 10800) / 86400);
const kar = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const yer = (x, z) => V(DENIZ.x + x, DENIZ.z + z);

/* ---------- Yakamoz'un saatleri ---------- */
export const SEFER = { ara: 1800, sure: 480, binis: 300, gec: 60 };
const EK = "da de de te te te da de de da da de de te te te da de de da de de de te".split(" ");
export const yakamoz = (t = simdi()) => {
  const g = t % SEFER.ara, kalan = SEFER.ara - g, no = Math.floor(t / SEFER.ara);
  const d = new Date((no + 1) * SEFER.ara * 1000), saat = d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  /* de: "18:30'da", "19:00'da", "20:00'de" */
  return { no, kalan, binis: kalan <= SEFER.binis, seferde: g < SEFER.sure, donus: SEFER.sure - g, yeni: g < SEFER.gec, saat, de: `${saat}'${d.getMinutes() ? "da" : EK[d.getHours()]}` };
};

/* ---------- Tayfa: partin, loncan, davet ettiklerin ---------- */
/** Lonca üyelerin (lonca.js) */
export const loncaUyeleri = (veri, c) => (c.Ek.l?.u ?? []).map(([no]) => kadro(veri)[no]).filter(Boolean);
export const cevrimici = (veri, c) => { // yarım saatte bir değişir
  const t = Math.floor(simdi() / 1800), dis = new Set([...uyelik(c), ...loncaUyeleri(veri, c).map((o) => o.no)]);
  return kadro(veri).filter((o) => !dis.has(o.no)).map((o) => [kar(o.no * 17 + t * 7) + Math.abs(hal(o).sv - c.Level) * 0.03, o]).sort((a, b) => a[0] - b[0]).slice(0, 8).map((x) => x[1]);
};
/** Bu çeyrekte davete gelir mi? */
export const gelirMi = (no) => kar(no * 53 + Math.floor(simdi() / 1800) * 11) > 0.22;
KOMUT.tyf = function (p, k) {
  const d = denizYaz(p.C), g = GEMILER[gemiNo(p.C)];
  if (!g) return this.Fail(p, "Önce bir teknen olmalı.");
  if (d.y.includes(k.N)) d.y = d.y.filter((n) => n !== k.N);
  else {
    if (d.y.length >= g.kisi - 1) return this.Fail(p, `${g.ad} ${g.kisi} kişi taşır.`);
    const no = tam(k.N, 0, 61), tanidik = uyelik(p.C).includes(no) || loncaUyeleri(this.Data, p.C).some((o) => o.no === no);
    if (!tanidik && (!cevrimici(this.Data, p.C).some((o) => o.no === no) || !gelirMi(no))) return;
    d.y = [...d.y, no];
  }
  p.Touch();
};

/* ---------- Sefer ---------- */
const CARPAN = { kiyi: 0.7, acik: 1, mercan: 1.35, derin: 2.1, firtina: 2.8, kadim: 3.8 };
ETKINLIK.sefer = {
  no: 14, ek: "deniz", hak: 99, sabir: 40, elle: true, alan: { x: DENIZ.x, z: DENIZ.z, r: 60 },
  yazi: {
    dalga: () => "Sefer",
    satir: (d, kalan) => { const b = d.kalan % 1000, o = Math.floor(d.kalan / 1000); return `${kalan > 0 && kalan < 5000 ? `${Math.floor(kalan / 60)}:${String(Math.floor(kalan % 60)).padStart(2, "0")} · ` : ""}${b} balık${o ? ` · ${o} düşman` : ""}`; },
    basla: () => ["", ""], gecti: () => ["", ""], son: () => ["", ""],
  },
  flag: (s, p) => Math.min(99, s.kalan.size) * 1000 + Math.min(999, s.av[-1]?.n ?? 0),
  kalanSure(s) { return s.bitis - this.Time; },
  kur() {},
  gecti() { return false; },
  adim(burada, s) {
    if (this.Tick % 5 !== 1) return;
    const p = burada[0], t = this.Time;
    if (!p) return;
    if (t >= s.bitis) return this.SeferBitir(p);
    if (s.olay) {
      const o = s.olay;
      if (OLAY[o.tur].adim.call(this, p, s, o, t) === false) (s.olay = null), (s.sonraki = t + ((s.ortak ? 38 : 58) + this.rng.Range(0, 24)) * s.ara);
    } else if (t >= s.sonraki && t < s.bitis - 30) this.OlayBaslat(p, s);
    if (t >= s.tayfaAt) this.TayfaAv(s);
    if (this.Tick % 100 === 1) this.SinamaSupur((m) => m.Dead && !m.$er && t > m.StateUntil);
  },
  bitti() {
    for (const m of this.monsters.a) if (m.$yolcu) m.ExpireAt = 0;
    Object.assign(deniz, { olay: null, suru: null, enkaz: null, korsan: null, gorev: null, dev: null, hava: "", hizHedef: 0 });
    for (const p of this.players.Values) p.$sefer = false;
  },
  /* OTO: düşman yoksa olduğu yerde kalır */
  otoYer: () => null,
};
yontem(E.World, "GrupTut", function (eski, p) {
  if (!p.$sefer) return eski(p);
  for (const g of p.Grup ?? []) { const m = this.FindMonster(g.m); if (m) m.ExpireAt = 0; }
  p.Grup = [];
});
W.SeferBaslat = function (p, { ortak, B, gemi, tayfa, tic }) {
  if (this.sinama) return this.Fail(p, "Şu an başka bir mücadele sürüyor.");
  if (this.Time < p.CombatUntil) return this.Fail(p, "Önce savaştan çık.");
  const g = GEMILER[gemi], hiz = g.hiz * (ortak ? 1 : hizKat(p.C, gemi));
  Object.assign(deniz, { gemi, bolge: B.id, ortak, hiz: hiz * 0.35, hizHedef: hiz, dalga: B.dalga * 0.6, dalgaHedef: gemi === 1 ? 0.13 : B.dalga, hava: "", olay: null, suru: null, enkaz: null, korsan: null, gorev: null, dev: null, sonuc: null });
  p.$sefer = true;
  this.GrupTut(p);
  this.Isinla(p, DENIZ.x + (gemi === 1 ? 0.35 : 0.9), DENIZ.z + (gemi === 1 ? -0.6 : (g.z0 + g.z1) / 2 - 1), 0);
  p.Hp = p.MaxHp;
  p.Mp = p.MaxMp;
  const s = (this.sinama = { tur: "sefer", dalga: 1, faz: "savas", sonra: 0, kalan: new Set(), bos: 0, kimler: new Set([p.Id]), ortak, B, gemi, bas: this.Time, bitis: ortak ? this.Time + SEFER.sure : tic ? this.Time + tic.sure : 1e9, sonraki: this.Time + (ortak ? 34 : 40), tayfaAt: this.Time + 9, av: { [-1]: { n: 0, kg: 0, id: "", cm: 0 } }, yuk: {}, ganimet: {}, altin: 0, gecen: [], hiz, ara: ortak ? 1 : araKat(p.C, gemi), kat: ortak ? 1 : ganimetKat(p.C, gemi), tut: ortak ? 1 : tutKat(p.C, gemi), tic: tic ?? null, hasar: 0 });
  const h = denizYaz(p.C), n = h.s[0] === gunNo() ? h.s[1] : 0;
  h.s = [gunNo(), n + 1];
  s.pay = n < 6 ? 1 : 0.4;
  /* Yolcular küpeşteye dizilir */
  const yerler = [...oltaYerleri(g)].filter(([x, z]) => Math.hypot(x, z - (p.Pos.Z - DENIZ.z)) > 1.2);
  for (let i = yerler.length - 1; i > 0; i--) { const j = this.rng.Int(0, i); [yerler[i], yerler[j]] = [yerler[j], yerler[i]]; }
  s.yolcu = [];
  tayfa.forEach((o, i) => {
    const y = yerler[i % yerler.length];
    if (!y || i >= yerler.length) return;
    const m = this.ErKoy(o, { yer: yer(y[0], y[1]), taraf: p.Side, sv: ortak ? Math.max(6, hal(o).sv) : p.C.Level, yaw: y[2], sinama: false, gor: 11 });
    m.$yolcu = { yon: y[2], y };
    m.$er.ev = yer(y[0], y[1]);
    m.$er.ic = 0.55;
    m.ExpireAt = 1e12;
    s.yolcu.push(m.Id);
    s.av[o.no] = { n: 0, kg: 0, id: "", cm: 0 };
  });
  this.Emit(olay({ T: "sfr", S: "basla", N: gemi, Flag: ortak ? 1 : 0, OnlyFor: p.Id }));
  p.Touch();
};
/* Yerine varınca suya döner */
yontem(E.World, "ErAdim", function (eski, m) {
  eski(m);
  if (m.$yolcu && !m.Target && m.Anim === 0 && uz(m.Pos, m.$er.ev) < 1.3) {
    const y = m.$er.ev;
    m.Pos.X += (y.X - m.Pos.X) * 0.2;
    m.Pos.Z += (y.Z - m.Pos.Z) * 0.2;
    m.Yaw = m.$yolcu.yon;
  }
});
W.TayfaAv = function (s) {
  const l = s.yolcu.map((id) => this.FindMonster(id)).filter((m) => m && !m.Dead && !m.$yatar && !m.Target);
  s.tayfaAt = this.Time + ((s.ortak ? 34 / Math.max(6, l.length) + 1 : 15 / Math.max(1, l.length) + 4) * (deniz.suru ? 0.5 : 1)) / s.tut;
  if (!l.length) return;
  const m = l[this.rng.Int(0, l.length - 1)], o = m.$er.o, ust = s.ortak ? 2 + Math.floor(hal(o).sv / 5) : 9;
  for (let i = 0; i < 6; i++) {
    const l2 = BALIK_ID.filter((q) => BALIK[q].yer[s.B.id] > 0.12 && q !== "mavi_ruh"), id = l2[this.rng.Int(0, l2.length - 1)], b = BALIK[id]; // özel yem isteyen balığı tayfa tutamaz
    if (!this.rng.Chance(Math.min(1, b.yer[s.B.id] / 8))) continue;
    const cm = Math.round(b.boy[0] + (b.boy[1] - b.boy[0]) * Math.pow(this.rng.Range(0, 1), 2.3));
    if (balikSeviye(cm) > ust) continue;
    this.SeferYaz(s, o.no, id, cm);
    if (!s.ortak) s.yuk[id] = (s.yuk[id] ?? 0) + 1;
    this.Emit(olay({ T: "sfr", S: "av", N: o.no, X: m.Pos.X, Z: m.Pos.Z, R: cm, Src: m.Id, X2: BALIK_ID.indexOf(id) }));
    return;
  }
};
W.SeferYaz = (s, no, id, cm) => {
  const a = (s.av[no] ??= { n: 0, kg: 0, id: "", cm: 0 });
  a.n++;
  a.kg += kiloHesap(id, cm);
  if (cm > a.cm) (a.cm = cm), (a.id = id);
};
/** Oyuncu denizde balık tuttu (olta.js çağırır) */
W.SeferAv = function (p, a) {
  const s = this.sinama;
  if (s?.tur === "sefer" && s.kimler.has(p.Id)) this.SeferYaz(s, -1, a.id, a.cm);
  const d = denizYaz(p.C);
  if (d.q[0] === 2 && TUZLU.includes(a.b)) d.q[1] = Math.min(5, d.q[1] + 1);
};
const say = (n, pay) => Math.max(0, Math.floor(n * pay) + (Math.random() < (n * pay) % 1 ? 1 : 0));
W.SeferVer = function (p, s, l) {
  for (const [id, n] of l) {
    if (n <= 0) continue;
    this.Ver(p, id, n);
    s.ganimet[id] = (s.ganimet[id] ?? 0) + n;
  }
};
const malzeme = (w, s, g) => {
  const c = CARPAN[s.B.id] * s.pay * g * (s.kat ?? 1), r = () => w.rng.Range(0.75, 1.25);
  return [["dn_kereste", say(5 * r(), c)], ["dn_civi", say(2.6 * r(), c)], ["dn_bez", say(1.8 * r(), c)]];
};
W.SeferBitir = function (p) {
  const s = this.sinama;
  if (s?.tur !== "sefer") return;
  const d = denizYaz(p.C), ben = s.av[-1], L = p.C.Level, tamam = !s.kayip && !s.batti && (!(s.ortak || s.tic) || this.Time >= s.bitis - 1);
  /* Tayfanın payı: ambardakilerin üçte biri senin */
  const pay = [];
  for (const [id, n] of Object.entries(s.yuk)) { const k = say(n, 0.34); if (k) pay.push([id, k]); }
  for (const [id, n] of pay) this.Ver(p, id, n);
  let sira = 0;
  const l = Object.entries(s.av).map(([no, a]) => ({ no: +no, ...a })).sort((a, b) => b.kg - a.kg);
  if (s.ortak && tamam) {
    sira = l.findIndex((x) => x.no === -1) + 1;
    const k = [1.6, 1, 0.6][sira - 1];
    if (k && ben.n) this.SeferVer(p, s, malzeme(this, s, k * 1.6));
    d.t++;
    if (d.q[0] === 4) d.q[1] = 1;
  } else if (!s.ortak) d.t++;
  const ticaret = this.GemiDondu?.(p, s, tamam) ?? 0;
  const altin = Math.round((30 + L * 6) * CARPAN[s.B.id] * s.pay * (tamam ? 1 : 0.3) * (sira === 1 ? 3 : sira === 2 ? 2.2 : sira === 3 ? 1.6 : 1));
  this.Odullendir(p, { altin, xp: Math.round((20 + L * 9) * s.pay * (tamam ? 1 : 0.3)) });
  deniz.sonuc = { ortak: s.ortak, bolge: s.B.ad, gemi: s.gemi, ben, sira, kisi: l.length, l: l.slice(0, 5), pay, ganimet: Object.entries(s.ganimet), altin: altin + s.altin + ticaret, ticaret, tic: s.tic, hasar: Math.round(s.hasar), erken: !tamam, kayip: !!s.kayip, sure: Math.round(this.Time - s.bas) };
  this.QuestProgress(p, "sefer", s.B.id);
  this.Isinla(p, LIMAN.x + (s.ortak ? 1 : -25), LIMAN.z + (s.ortak ? 20 : 15), 180);
  p.$sefer = false;
  this.SinamaBitir(true);
  this.Emit(olay({ T: "sfr", S: "son", N: sira, OnlyFor: p.Id }));
  p.Touch();
};

/* ---------- Yolda olanlar ---------- */
W.OlaySec = function (s) {
  const a = { ...s.B.olay }, son = s.gecen[s.gecen.length - 1];
  if (son) a[son] = (a[son] ?? 0) * 0.15;
  if (s.gemi === 1) a.dev = a.firtina = 0;
  /* Yakamoz'da her seferin sonuna doğru büyük bir iş çıkar */
  if (s.ortak && s.bitis - this.Time < 190 && !s.buyuk) return (s.buyuk = true), this.rng.Chance(0.55) ? "dev" : "korsan";
  let t = Object.values(a).reduce((x, y) => x + y, 0) * this.rng.Range(0, 1);
  for (const k in a) if ((t -= a[k]) <= 0 && a[k]) return k;
  return "suru";
};
W.OlayBaslat = function (p, s, tur) {
  tur ??= s.onTur ?? this.OlaySec(s);
  s.onTur = null;
  s.gecen.push(tur);
  s.olay = { tur, bas: this.Time };
  OLAY[tur].kur.call(this, p, s, s.olay);
  deniz.olay = tur;
  this.Emit(olay({ T: "sfr", S: "olay", N: Object.keys(OLAY).indexOf(tur), OnlyFor: p.Id }));
};
const enYakin = (l, p) => l.reduce((a, b) => (Math.hypot(a[0] - p[0], a[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? a : b));
const seviye = (p, s) => Math.max(s.B.sv, p.C.Level);
const kalabalik = (s) => 1 + 0.13 * Math.min(10, s.yolcu.length);
W.DenizDusman = function (p, s, id, x, z, o = {}) {
  const asil = this.Data.Monster(id);
  return this.EtkinlikDusmani(asil, { seviye: seviye(p, s) + (o.fark ?? 0), can: (o.can ?? 0.55) * kalabalik(s), hasar: o.hasar ?? 0.75, xp: o.xp ?? 0.5, yer: yer(x, z), ozel: o.ozel ?? {} });
};
export const OLAY = {
  suru: {
    ad: "Balık sürüsü", yazi: "Martıların döndüğü yana olta at",
    kur(p, s, o) {
      const g = GEMILER[s.gemi], y = this.rng.Chance(0.5) ? 1 : -1;
      deniz.suru = { x: y * (g.B / 2 + 5), z: this.rng.Range(g.z0 * 0.4, g.z1 * 0.4) };
      o.bitis = this.Time + 46;
    },
    adim(p, s, o, t) { if (t > o.bitis) return (deniz.suru = null), (deniz.olay = null), false; },
  },
  enkaz: {
    ad: "Enkaz", yazi: "Yüzen sandıkları kancala",
    kur(p, s, o) {
      const g = GEMILER[s.gemi], n = s.gemi === 1 ? 4 : 6, v = 1.35 + s.gemi * 0.22;
      /* Yüksek bordadan görünsün diye küpeşteden açıkta geçerler */
      deniz.enkaz = { bas: this.Time, v, uz: 5 + g.hd * 3.1, l: Array.from({ length: n }, (_, i) => ({ id: i, x: (i % 2 ? 1 : -1) * (g.B / 2 + 1.7 + g.hd * 3.1 + this.rng.Range(0, 1.2)), z: g.z1 + 9 + i * (5.5 + g.L * 0.14) + this.rng.Range(0, 3), don: this.rng.Range(0, 360), tur: i % 3 })) };
      o.g = g;
    },
    adim(p, s, o, t) { const e = deniz.enkaz; if (!e || e.l.every((k) => k.al || k.z - e.v * (t - e.bas) < o.g.z0 - 6)) return (deniz.enkaz = null), (deniz.olay = null), false; },
  },
  korsan: {
    ad: "Korsan!", yazi: "Kara yelkenli bordaya yanaşıyor",
    kur(p, s, o) {
      o.yan = this.rng.Chance(0.5) ? 1 : -1;
      o.dalga = 0;
      o.at = this.Time + 7;
      const reis = s.B.id !== "kiyi" || this.rng.Chance(0.35);
      o.l = s.gemi === 1 ? [["dz_korsan", "dz_korsan"], ["dz_korsan", ...(reis ? ["dz_reis"] : ["dz_korsan"])]] : [Array(2 + Math.floor(s.yolcu.length / 6)).fill("dz_korsan"), ["dz_balta", "dz_nisanci", ...Array(1 + Math.floor(s.yolcu.length / 6)).fill("dz_korsan")], reis ? ["dz_reis", "dz_nisanci", "dz_korsan"] : ["dz_balta", "dz_balta", "dz_nisanci"]];
      o.reis = reis;
      deniz.korsan = { yan: o.yan, bas: this.Time, git: 0 };
    },
    adim(p, s, o, t) {
      const g = GEMILER[s.gemi];
      if (o.dalga < o.l.length && !s.kalan.size && t >= o.at) {
        o.l[o.dalga].forEach((id, i) => {
          const z = Math.max(g.z0 + 1, Math.min(g.z1 - 2, (i - (o.l[o.dalga].length - 1) / 2) * (s.gemi === 1 ? 0.9 : 2.3) + (s.gemi === 1 ? 0 : 0.5)));
          this.DenizDusman(p, s, id, o.yan * (guverteYari(g, z) - 0.7), z, id === "dz_reis" ? { can: 0.5, hasar: 0.8, xp: 0.35, fark: 1 } : {});
        });
        o.dalga++;
        this.GemiHasar?.(p, s, 4 + s.gemi);
        o.at = t + 2.4;
        this.Emit(olay({ T: "sfr", S: "dalga", N: o.dalga, Flag: o.l.length, OnlyFor: p.Id }));
      } else if (s.kalan.size) o.at = t + 2.2;
      else if (o.dalga >= o.l.length && t >= o.at) {
        deniz.korsan.git = t;
        deniz.olay = null;
        const c = CARPAN[s.B.id] * s.pay, al = malzeme(this, s, 1.35), L = p.C.Level;
        if (o.reis) {
          if (this.rng.Chance((s.B.id === "kiyi" ? 0.04 : 0.09) * Math.min(1, s.pay + 0.3))) al.push(["dn_dumen", 1]);
          if (s.B.id !== "kiyi" && s.B.id !== "mercan" && this.rng.Chance(s.B.id === "acik" ? 0.02 : 0.05)) al.push(["dn_direk", 1]);
        }
        this.SeferVer(p, s, al);
        const altin = Math.round((25 + L * 7) * c);
        s.altin += altin;
        this.Odullendir(p, { altin, xp: Math.round((30 + L * 10) * s.pay) });
        this.Emit(olay({ T: "sfr", S: "kazandi", N: 2, OnlyFor: p.Id }));
        return false;
      }
      if (t - o.bas > 200) { for (const id of s.kalan) { const m = this.FindMonster(id); if (m) this.SinamaSupur((q) => q === m); } s.kalan.clear(); deniz.korsan.git = t; deniz.olay = null; return false; }
    },
  },
  firtina: {
    ad: "Fırtına", yazi: "Gemiyi ayakta tut: üç işi yetiştir",
    kur(p, s, o) {
      const g = GEMILER[s.gemi], M = g.engel[0];
      Object.assign(deniz, { hava: "firtina", dalgaHedef: 1.05, gorev: [
        { ad: "Yelkeni topla", x: M[0] + M[2] + 0.75, z: M[1] + 0.2 },
        { ad: "Suyu boşalt", x: -Math.min(1.4, g.B * 0.22), z: g.z0 + 1.6 },
        { ad: "Halatı bağla", x: Math.min(1.2, g.B * 0.18), z: g.z1 - 1.6 },
      ] });
      o.bitis = this.Time + 62;
      o.simsek = this.Time + 6;
    },
    adim(p, s, o, t) {
      const g = GEMILER[s.gemi];
      if (o.vur && t >= o.vur.at) {
        const v = o.vur;
        o.vur = null;
        for (const q of this.players.Values) if (!q.Dead && uz(q.Pos, v.p) < 2.3) this.HurtPlayer(q, Math.round(q.MaxHp * 0.16), null, 0);
        this.GemiHasar?.(p, s, 2 + s.gemi * 0.6);
        this.Emit(olay({ T: "sfr", S: "yildirim", X: v.p.X, Z: v.p.Z }));
      }
      if (t >= o.simsek && !o.vur && t < o.bitis - 3) {
        const x = p.Pos.X - DENIZ.x + this.rng.Range(-1.4, 1.4), z = p.Pos.Z - DENIZ.z + this.rng.Range(-1.6, 1.6);
        o.vur = { p: yer(x, z), at: t + 1.35 };
        o.simsek = t + this.rng.Range(5, 8);
        this.Emit(olay({ T: "tc", Src: 0, X: o.vur.p.X, Z: o.vur.p.Z, R: 2.2, Dur: 1.35 }));
      }
      const biten = deniz.gorev?.every((q) => q.ok);
      if (!biten && t < o.bitis) return;
      if (!biten) this.GemiHasar?.(p, s, deniz.gorev.filter((q) => !q.ok).length * (6 + s.gemi * 3));
      Object.assign(deniz, { hava: "", dalgaHedef: s.B.dalga, gorev: null, olay: null });
      if (biten) {
        const al = malzeme(this, s, 1.1);
        if (s.B.id !== "acik" && this.rng.Chance(0.05)) al.push(["dn_direk", 1]);
        this.SeferVer(p, s, al);
        this.GainXp(p, Math.round((30 + p.C.Level * 10) * s.pay));
      }
      this.Emit(olay({ T: "sfr", S: biten ? "kazandi" : "kayip", N: 3, OnlyFor: p.Id }));
      return false;
    },
  },
  dev: {
    ad: "Dipten bir şey geliyor", yazi: "Kadim Ahtapot gemiyi sardı",
    kur(p, s, o) {
      const g = GEMILER[s.gemi], z0 = (g.z0 + g.z1) / 2, u = (g.z1 - g.z0) * 0.27, yerl = [[1, z0 + u], [-1, z0 + u * 0.8], [-1, z0 - u], [1, z0 - u * 0.7]].slice(0, s.gemi === 2 ? 3 : 4);
      o.kol = yerl.map(([y, z]) => this.DenizDusman(p, s, "dz_kol", y * (guverteYari(g, z) - 0.35), z, { can: 0.62, hasar: 0.5, xp: 0.25 }).Id);
      o.vur = this.Time + 4;
      o.z0 = z0;
      deniz.dev = { kol: o.kol, bas: null };
      deniz.dalgaHedef = Math.max(s.B.dalga, 0.5);
      deniz.hizHedef = 0.4;
    },
    adim(p, s, o, t) {
      const g = GEMILER[s.gemi], sag = [...o.kol, o.dev].map((id) => id && this.FindMonster(id)).filter((m) => m && !m.Dead);
      for (const m of sag) { const q = m.$dzYer ??= m.Pos.$c(); m.Pos = q.$c(); }
      if (!o.dev && !sag.length) {
        const m = this.DenizDusman(p, s, "dz_dev", 0, g.z1 + 0.2, { can: 0.62, hasar: 0.7, xp: 0.5, fark: 1 });
        o.dev = m.Id;
        deniz.dev.bas = m.Id;
        o.vur = t + 3;
        this.Emit(olay({ T: "sfr", S: "dev", X: m.Pos.X, Z: m.Pos.Z, OnlyFor: p.Id }));
        return;
      }
      if (t >= o.vur && sag.length && !p.Dead) {
        const m = sag.reduce((a, b) => (uz(a.Pos, p.Pos) + (a.$son ?? 0) * 3 < uz(b.Pos, p.Pos) + (b.$son ?? 0) * 3 ? a : b));
        for (const q of sag) q.$son = q === m ? 1 : 0;
        const x = p.Pos.X, z = p.Pos.Z, R = o.dev ? 2.8 : 2.3, sr = 1.25;
        this.TeleCircle(m, V(x, z), R, sr);
        this.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: t + sr, MonsterId: m.Id, Center: V(x, z), Radius: R, Power: o.dev ? 1.7 : 1.5 }));
        o.vur = t + (o.dev ? 2.7 : 3.4) - 0.2 * Math.min(4, sag.length);
        this.GemiHasar?.(p, s, 1.5 + s.gemi * 0.4);
      }
      if (!(o.dev && !sag.length) && t - o.bas < 230) return;
      const kazandi = !sag.length;
      if (!kazandi) { this.SinamaSupur((m) => [...o.kol, o.dev].includes(m.Id)); s.kalan.clear(); }
      Object.assign(deniz, { dev: null, olay: null, dalgaHedef: s.B.dalga, hizHedef: s.hiz });
      if (kazandi) {
        const al = malzeme(this, s, 2.1), L = p.C.Level;
        if (this.rng.Chance({ acik: 0.035, derin: 0.09, firtina: 0.13, kadim: 0.22 }[s.B.id] ?? 0.02)) al.push(["dn_yurek", 1]);
        if (this.rng.Chance(0.25)) al.push(["efsun_tasi", 1]);
        this.SeferVer(p, s, al);
        const altin = Math.round((60 + L * 14) * CARPAN[s.B.id] * s.pay);
        s.altin += altin;
        this.Odullendir(p, { altin, xp: Math.round((60 + L * 22) * s.pay) });
      }
      this.Emit(olay({ T: "sfr", S: kazandi ? "kazandi" : "kayip", N: 4, OnlyFor: p.Id }));
      return false;
    },
  },
};
/* Ahtapotun kolu ve başı yerinden kıpırdamaz, itilmez */
yontem(E.World, "StepMonster", function (eski, m) {
  eski(m);
  if (m.$dzYer && !m.Dead) (m.Pos.X = m.$dzYer.X), (m.Pos.Z = m.$dzYer.Z);
});

/* ---------- Komutlar ----------
   sfr N 1: Yakamoz'a yer ayır ya da bin · 2: kendi gemini kaldır (S: bölge) · 3: limana dön · 4: limana git · 7: gemi yap · 9: sandığı kancala (S: no) · 10+i: fırtına işi */
KOMUT.sfr = function (p, k) {
  const s = this.sinama?.tur === "sefer" ? this.sinama : null, d = denizYaz(p.C);
  if (k.N === 3) return s && (this.Time < p.CombatUntil && s.kalan.size ? this.Fail(p, "Güvertede düşman varken dönemezsin.") : this.SeferBitir(p));
  if (k.N === 9) {
    const e = deniz.enkaz, q = e?.l.find((x) => x.id === +k.S);
    if (!s || !q || q.al) return;
    if (Math.hypot(DENIZ.x + q.x - p.Pos.X, DENIZ.z + q.z - e.v * (this.Time - e.bas) - p.Pos.Z) > e.uz + 0.6) return;
    q.al = true;
    const c = CARPAN[s.B.id] * s.pay;
    this.SeferVer(p, s, q.tur === 0 ? [["dn_kereste", say(3.4, c)]] : q.tur === 1 ? [["dn_civi", say(1.8, c)], ["dn_kereste", say(1.2, c)]] : [["dn_bez", say(1.4, c)], ["dn_civi", say(0.9, c)]]);
    return this.Emit(olay({ T: "sfr", S: "kanca", N: q.id, OnlyFor: p.Id }));
  }
  if (k.N >= 10 && k.N < 20) {
    const q = deniz.gorev?.[k.N - 10];
    if (!s || !q || q.ok || Math.hypot(DENIZ.x + q.x - p.Pos.X, DENIZ.z + q.z - p.Pos.Z) > 3) return;
    q.ok = true;
    return this.Emit(olay({ T: "sfr", S: "is", N: k.N - 10, OnlyFor: p.Id }));
  }
  if (s) return;
  if (k.N === 4) {
    if (this.sinama) return this.Fail(p, "Mücadele sürerken yolculuk edemezsin.");
    if (this.Time < p.CombatUntil) return this.Fail(p, "Savaşın içindeyken yolculuk edemezsin.");
    if (diyar(p.Pos)?.id === "liman") return;
    this.Isinla(p, LIMAN.x, LIMAN.z - 24, 0);
    this.Emit(olay({ T: "sfr", S: "liman", OnlyFor: p.Id }));
    return p.Touch();
  }
  if (k.N === 7) return this.GemiYap(p, d);
  if (diyar(p.Pos)?.id !== "liman") return this.Fail(p, "Önce limana gel.");
  if (k.N === 2) {
    const B = BOLGELER.find((b) => b.id === k.S);
    if (!d.g || !B) return;
    const no = gemiNo(p.C);
    if (no < B.gemi) return this.Fail(p, `${B.ad} için ${GEMILER[B.gemi].ad} gerekir.`);
    if (p.C.Level < B.sv) return this.Fail(p, `${B.ad} ${B.sv}. seviyede açılır.`);
    const hayir = this.GemiHazir?.(p, no);
    if (hayir) return this.Fail(p, hayir);
    const l = kadro(this.Data), g = GEMILER[no];
    return this.SeferBaslat(p, { ortak: false, B, gemi: no, tic: k.tic, tayfa: d.y.slice(0, g.kisi - 1).map((n) => l[n]) });
  }
  if (k.N === 1) {
    if (p.C.Level < ROTA.sv) return this.Fail(p, `Poyraz Reis ${ROTA.sv}. seviyenin altını gemiye almıyor.`);
    const y = yakamoz();
    if ((k.S === "simdi" && window.eldoria.$deneme) || y.yeni) return this.OrtakKalk(p);
    if (!y.binis) return this.Fail(p, `Biniş ${y.saat} seferine beş dakika kala başlar.`);
    p.$bilet = p.$bilet === y.no + 1 ? 0 : y.no + 1;
    this.Emit(olay({ T: "sfr", S: "bilet", N: p.$bilet, OnlyFor: p.Id }));
  }
};
W.OrtakKalk = function (p) {
  const n = Math.min(GEMILER[ORTAK].kisi - 1, 13 + this.rng.Int(0, 6)), t = yakamoz().no;
  const l = kadro(this.Data).filter((o) => hal(o).sv >= 7).map((o) => [kar(o.no * 91 + t * 13), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
  this.SeferBaslat(p, { ortak: true, B: ROTA, gemi: ORTAK, tayfa: l });
};
/* Güvertede düşeni tayfa kaldırır; herkes düştüyse korsanlar ambarı boşaltır, sefer biter */
const DUSME = 6;
W.DusenKalksin = function (s) {
  for (const p of this.players.Values) {
    if (!p.$sefer) continue;
    if (!p.Dead) { p.$kalk = 0; continue; }
    const ayakta = !s.kalan.size || s.yolcu.some((id) => { const m = this.FindMonster(id); return m && !m.Dead && !m.$yatar; });
    if (!p.$kalk) p.$kalk = this.Time + DUSME, this.Emit(olay({ T: "sfr", S: "dustu", N: ayakta ? 1 : 0, OnlyFor: p.Id }));
    if (this.Time < p.$kalk || (!ayakta && this.Time < p.$kalk + 4)) continue;
    const yer_ = p.Pos.$c();
    this.Revive(p, false);
    if (ayakta) this.Isinla(p, yer_.X, yer_.Z, p.Yaw), this.Emit(olay({ T: "sfr", S: "kalkti", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    else (s.kayip = true), this.SeferBitir(p);
    return;
  }
};
yontem(E.World, "Step", function (eski) {
  eski();
  if (this.Tick % 20 !== 9) return;
  if (this.sinama?.tur === "sefer") this.DusenKalksin(this.sinama);
  const y = yakamoz();
  for (const p of this.players.Values) {
    if (!p.$bilet || y.no < p.$bilet) continue;
    p.$bilet = 0;
    if (diyar(p.Pos)?.id === "liman" && !p.Dead) this.OrtakKalk(p);
    else this.Toast(p, "Yakamoz sensiz kalktı", 0);
  }
  /* Kıyıya vuran tahtalar, kaçakçılar */
  for (const p of this.players.Values) if (diyar(p.Pos)?.id === "liman") this.KacakciAdim?.(p);
});
W.GemiYap = function (p, d) {
  const no = d.g + 1, y = YAPIM[no];
  if (!d.g) return this.Fail(p, "Önce tekneni al: limandaki gemi ustasıyla konuş.");
  if (!y) return this.Fail(p, "Gemin en büyük hâlinde.");
  if (p.C.Level < y.sv) return this.Fail(p, `${y.sv}. seviye gerekiyor.`);
  if (ustalik(d.x).n < y.usta) return this.Fail(p, `${y.usta}. balıkçılık seviyesi gerekiyor.`);
  if (p.C.Gold < y.altin) return this.Fail(p, "Altının yetmiyor.");
  for (const [id, n] of Object.entries(y.mal)) if (p.C.CountOf(id) < n) return this.Fail(p, `${n} ${this.Data.Item(id).Name} gerekiyor.`);
  for (const [id, n] of Object.entries(y.mal)) p.C.RemoveItem(id, n);
  p.C.Gold -= y.altin;
  d.g = no;
  gmYaz(p.C).s = no;
  p.Touch();
  this.Emit(olay({ T: "sfr", S: "gemi", N: no, OnlyFor: p.Id }));
};

/* ---------- Sandal görevi: Dülger Nuri ----------
   q[0] 0: başlamadı, 1: sekiz tahta, 2: beş balık, 3: kürekler, 4: bir sefer, 9: bitti */
export const TAHTA = [[-49.5, -4], [-52.6, -7.4], [-55, -2.6], [-58.6, -6.4], [-61.8, -2.8], [-63.4, -8.6], [-59.4, -11.6], [-54.4, -12.4], [-65.6, -12.2], [-50.6, -14.2]];
export const SANDAL_ALTIN = 5000;
KOMUT.snd = function (p, k) {
  const d = denizYaz(p.C), nuri = () => Math.hypot(p.Pos.X - LIMAN.x + 25.6, p.Pos.Z - LIMAN.z + 3.4) < 9;
  const gec = (n) => { d.q = [n, 0]; p.Touch(); this.Emit(olay({ T: "sfr", S: "adim", N: n, OnlyFor: p.Id })); };
  if (k.N >= 20) {
    const i = k.N - 20, t = TAHTA[i];
    if (d.q[0] !== 1 || !t || Math.hypot(p.Pos.X - LIMAN.x - t[0], p.Pos.Z - LIMAN.z - t[1]) > 3.4 || ((p.$tahta ??= {})[i] ?? 0) > this.Time) return;
    p.$tahta[i] = this.Time + 1e6;
    d.q[1] = Math.min(8, d.q[1] + 1);
    p.Touch();
    return this.Emit(olay({ T: "sfr", S: "tahta", N: i, OnlyFor: p.Id }));
  }
  if (!nuri()) return;
  if (d.q[0] === 0 && p.C.Level >= 10 && !d.g) return (p.$tahta = {}), gec(1);
  if (d.q[0] === 1 && d.q[1] >= 8) {
    if (p.C.Gold < SANDAL_ALTIN) return this.Fail(p, "Zift ve çivi için 5.000 altın gerekiyor.");
    p.C.Gold -= SANDAL_ALTIN;
    return gec(2);
  }
  if (d.q[0] === 2 && d.q[1] >= 5) return gec(3);
  if (d.q[0] === 3 && d.q[1] >= 1) return gec(4);
  if (d.q[0] === 4 && d.q[1] >= 1) {
    gec(9);
    d.g = Math.max(1, d.g);
    p.Touch();
    this.Emit(olay({ T: "sfr", S: "gemi", N: 1, OnlyFor: p.Id }));
  }
};
/** Kaçakçılar kumsaldaki çadırda bekler */
W.KacakciAdim = function (p) {
  const d = p.C.Ek.dz;
  if (d?.q?.[0] !== 3 || d.q[1]) return;
  const o = V(LIMAN.x - 57, LIMAN.z - 13), S = (p.$kacakci ??= { dalga: 0, l: [] });
  const sag = S.l.map((id) => this.FindMonster(id)).filter((m) => m && !m.Dead);
  if (uz(p.Pos, o) > 34) { for (const m of sag) m.ExpireAt = 0; if (S.dalga) p.$kacakci = null, this.monsters.RemoveAll((m) => S.l.includes(m.Id) && (this.monsterById.Remove(m.Id), true)); return; }
  if (S.dalga === 0 && uz(p.Pos, o) > 12) return;
  if (sag.length || this.Time < (S.at ?? 0)) return;
  if (S.dalga === 2) {
    d.q[1] = 1;
    p.$kacakci = null;
    p.Touch();
    return this.Emit(olay({ T: "sfr", S: "kurek", OnlyFor: p.Id }));
  }
  const l = [["dz_korsan", "dz_korsan", "dz_korsan"], ["dz_balta", "dz_nisanci", "dz_korsan"]][S.dalga++];
  S.at = this.Time + 2;
  S.l = l.map((id, i) => {
    const asil = this.Data.Monster(id), L = Math.max(10, p.C.Level), q = L / asil.Level;
    const t = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, { Level: L, Name: ["Kaçakçı", "Kaçakçı Başı", "Kaçakçı Nişancı"][id === "dz_balta" ? 1 : id === "dz_nisanci" ? 2 : 0], Hp: Math.round(asil.Hp * Math.pow(q, 1.5) * (id === "dz_balta" ? 1.1 : 0.7)), Atk: Math.round(asil.Atk * Math.pow(q, 0.9) * 0.75), Def: Math.round(asil.Def * Math.pow(q, 0.6)), Xp: Math.round(asil.Xp * q * 0.5), Aggro: 30, Leash: 60, Respawn: 1e9, Drops: [] });
    const m = this.AddMonster(t, Object.assign(new E.SpawnGroup(), { MonsterId: id, Center: V(o.X + (i - 1) * 2.4, o.Z - 1.5 - (i % 2)), Radius: 0.3, Count: 1 }));
    this.PlaceMonster(m);
    this.Emit(olay({ T: "smn", Src: m.Id, Dst: m.Id, X: m.Pos.X, Z: m.Pos.Z }));
    return m.Id;
  });
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "sfr");
