// ELDORIA 1.16.0: her sınıfın kendi hikâyesi. Altı bölüm; iz sürme, pusu, ayin, sessiz geçiş, düello, karar. Yazılar hikaye_metin.js'te.
//   Kayıt: Ek.hk = { sınıf: [bölüm, adım, ilerleme, karar], g: açılış izlendi }
import { yontem, sar, V, olay, tam, Text, Btn, KOMUT, TOZ, oyun, xpTaban, tasiGuc } from "./yenilikler.js";
import { PENCERE, MENU_EK } from "./yasam.js";
import { yerlestir } from "./sehir.js";
import { DIYARLAR, EKYER, diyar } from "./diyar.js";
import { PLAN } from "./ekplan.js";
import { ER, uz } from "./er.js";
import { A } from "./sade.js";
import { takip } from "./takip.js";
import { sahne, sahneOynat, secimSor, perdeAc, sonra } from "./sahne.js";
const { U, E, R, assets } = window.eldoria;
const W = E.World.prototype, GR = E.GameRoot.prototype;
const an = () => U.Time.unscaledTime;
/* 2.0.0: altı ayrı sınıf hikâyesinin yerini iki krallığın ortak senaryosu aldı (senaryo.js). Bu dosyanın sahneleri, izleri, baskınları ve düelloları
   o senaryonun bölümleri için duruyor: HIKAYE dolana kadar hiçbir adım açılmaz. Eski kayıttaki ilerleme ve yadigâr korunur. */
const HIKAYE = {}, SV = [1, 10, 30, 40, 60, 80], SONEN_GECE = [];
const SINIF = Object.keys(HIKAYE); // oda sırası: geçit, kitaplık, köy, halka, koru, ocak
const ESKI_SINIF = ["warrior", "ninja", "shaman", "mage", "archer", "raven", "yalaz"];
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi";
const USTA = [-4.2, 8.6];

/* ================================================================ Veri */
const er = (id, name, model, o) => ({ id: "hk_" + id, name, model, level: 10, hp: 330, atk: 21, def: 8, xp: 70, gold: [0, 0], speed: 5, aggro: 14, leash: 70, behavior: "pack", range: 2.2, interval: 1.7, windup: 0.5, radius: 0.5, respawn: 1e9, scale: 1, boss: false, drops: [], ...o });
const OK = { behavior: "ranged", range: 9, interval: 2, hp: 250, shot: "arrow" }, IRI = { behavior: "brute", hp: 820, atk: 29, def: 12, xp: 190, range: 2.6, windup: 0.65, scale: 1.16, radius: 0.6 };
const BEY = { behavior: "brute", hp: 3000, atk: 31, def: 13, xp: 900, range: 2.6, interval: 1.7, windup: 0.6, boss: true, scale: 1.12, speed: 5.2, aggro: 40 };
const DUSMAN = [
  er("akin", "Gece Akıncısı", "soldier"), er("akinbas", "Akıncı Başı", "captain", IRI),
  er("kul", "Külyüz", "scout", { tint: [0.62, 0.6, 0.66] }), er("kulok", "Külyüz Okçusu", "scout", { ...OK, tint: [0.62, 0.6, 0.66] }), er("kuliri", "Külyüz Cellat", "captain", { ...IRI, tint: [0.6, 0.58, 0.64] }), er("yuzbasi", "Külyüz Yüzbaşısı", "captain", { ...IRI, hp: 1500, atk: 32, scale: 1.24, tint: [0.75, 0.55, 0.55] }),
  er("olu", "Uyanan Nöbetçi", "skeleton"), er("olubas", "Uyanan Çavuş", "skeleton", { ...IRI, tint: [1.2, 0.9, 0.7] }),
  er("golge", "Mürekkep Gölgesi", "mage", { ...OK, shot: "spirit", hp: 270, tint: [0.2, 0.2, 0.36] }), er("golgeiri", "Mürekkep Devi", "guardian", { ...IRI, scale: 0.72, tint: [0.22, 0.22, 0.4] }), er("bekci", "Raf Bekçisi", "guardian", { ...BEY, hp: 2300, scale: 0.92, radius: 0.9, speed: 4.2 }),
  er("adsiz", "Adsız", "ninja", { speed: 5.6, interval: 1.4, windup: 0.4, tint: [0.7, 0.7, 0.78] }), er("adsizusta", "Adsız Usta", "ninja", { ...IRI, hp: 700, speed: 5.6, scale: 1.08, tint: [0.85, 0.6, 0.6] }), er("nobet", "Gece Nöbetçisi", "soldier", { atk: 0, speed: 0, aggro: 0 }),
  er("ruh", "Bağlı Ruh", "skeleton", { tint: [0.55, 1.25, 1.5] }), er("ruhiri", "Bağlı Dev Ruh", "orc", { ...IRI, scale: 0.95, tint: [0.55, 1.2, 1.5] }), er("halka", "Demir Halka", "muhur_tasi", { hp: 700, atk: 0, def: 6, speed: 0, aggro: 0, scale: 0.6, radius: 0.6 }),
  er("demirkam", "Demir Kam", "shaman", { ...OK, shot: "spirit", tint: [0.7, 0.62, 0.62] }), er("demirusta", "Halka Dövücü", "orc", { ...IRI, hp: 1500, atk: 32, scale: 1.05, tint: [1.1, 0.8, 0.7] }),
  er("hedef", "Talim Hedefi", "dummy", { hp: 55, atk: 0, def: 0, speed: 0, aggro: 0, xp: 6, radius: 0.45 }), er("tazi", "Zincirli Tazı", "wolf", { hp: 260, speed: 6, interval: 1.4, windup: 0.4, tint: [0.62, 0.52, 0.5] }), er("avci", "Balaban'ın Avcısı", "scout", OK), er("avcibasi", "Avcıbaşı", "captain", { ...IRI, hp: 1500, atk: 31 }),
  er("karayele", "Karayele", "wolf", { ...BEY, behavior: "charger", hp: 2600, scale: 2.05, speed: 6.2, range: 2.8, radius: 1, tint: [0.24, 0.24, 0.34] }),
  er("kulgolge", "Kül Gölgesi", "skeleton", { tint: [0.4, 0.36, 0.36] }), er("kesis", "Kül Keşişi", "mage", { ...OK, shot: "ember", tint: [0.72, 0.6, 0.56] }), er("kesisusta", "Kıdemli Keşiş", "mage", { ...IRI, scale: 1.1, tint: [0.9, 0.55, 0.45] }),
  er("sungur", "Sungur Bey", "captain", { ...BEY, title: "Kapıyı açan komutan" }),
  er("sirac", "Siraç", "mage", { ...BEY, behavior: "ranged", range: 9, shot: "ember", hp: 2300, title: "Kırk Raf'ı yakan hoca" }),
  er("safir", "Safir Hanım", "ninja_k", { ...BEY, speed: 6, interval: 1.35, windup: 0.42, hp: 2500, scale: 1.04, title: "Adları silen kadın" }), er("kopya", "Safir Hanım", "ninja_k", { hp: 260, speed: 6, interval: 1.5, windup: 0.42, scale: 1.04 }),
  er("ulas", "Karakam Ulaş", "shaman", { ...BEY, behavior: "ranged", range: 8.5, shot: "spirit", hp: 2300, title: "Ruh bağlayan" }),
  er("balaban", "Balaban Bey", "archer", { ...BEY, behavior: "ranged", range: 9.5, shot: "arrow", interval: 1.5, hp: 2600, title: "Yolları kapatan av beyi" }),
  er("kulbaba", "Kül Baba", "mage", { ...BEY, behavior: "ranged", range: 8.5, shot: "ember", hp: 2500, tint: [0.75, 0.66, 0.64], title: "Ateşleri söndüren rahip" }),
  ...["", "_k"].flatMap((k) => [er("yansi" + k, "Yansıman", "mage" + k, { ...BEY, behavior: "ranged", range: 9, shot: "spirit", hp: 1900, scale: 1, tint: [0.45, 0.55, 0.85] }), er("oteki" + k, "Öteki Sen", "rune" + k, { ...BEY, hp: 2300, scale: 1.05, tint: [2, 0.95, 0.5] })]),
  /* Yanında dövüşenler */
  er("d_kutay", "Kutay", "warrior"), er("d_ondort", "On Dört", "ninja"), er("d_nine", "Ayzıt Nine", "shaman_k", { tint: [0.75, 1.15, 1.3] }), er("d_karayele", "Karayele", "wolf", { scale: 1.9, tint: [0.24, 0.24, 0.34] }), er("d_sunay", "Sunay", "archer_k"),
];
const DOST = { kutay: ["warrior", 1.1, 0.9], ondort: ["ninja", 1.2, 0.8], nine: ["shaman", 1.3, 0.9], karayele: ["ninja", 1.8, 1.1], sunay: ["archer", 1.2, 0.8] };
/* Kişi görünüşleri: [boy, renk] */
const GORUNUS = { karayele: [1.9, [0.24, 0.24, 0.34]], nine: [1, [0.75, 1.15, 1.3]], gulce: [0.72, [0.7, 1.2, 1.4]], oteki: [1.05, [2, 0.95, 0.5]], kulbaba: [1.1, [0.75, 0.66, 0.64]], sungur: [1.1, null] };
const kisiId = (s, k) => `hk_${s}_${k}`;
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  yaz("monsters", [...oku("monsters"), ...DUSMAN]);
  const l = oku("npcs");
  for (const s of SINIF)
    for (const [k, [ad, unvan, model]] of Object.entries(HIKAYE[s].kisi)) {
      if (!model) continue;
      const kopya = (son, m) => l.push({ id: kisiId(s, k) + son, name: ad, title: unvan, role: "hikaye", model: m, lines: ["…"] });
      kopya("", model);
      if (k === "oteki") kopya("_k", model + "_k");
    }
  yaz("npcs", l);
};

/* ================================================================ Kayıt ve durum */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).hk;
    if (o) {
      c.Ek.hk = { g: o.g ? 1 : 0 };
      for (const s of ESKI_SINIF)
        if (!HIKAYE[s] && Array.isArray(o[s])) c.Ek.hk[s] = [tam(o[s][0], 0, 6), 0, 0, tam(o[s][3], 0, 2)];
      for (const s of SINIF)
        if (Array.isArray(o[s])) {
          const b = tam(o[s][0], 0, 6);
          c.Ek.hk[s] = [b, b < 6 ? tam(o[s][1], 0, HIKAYE[s].bolum[b][2].length - 1) : 0, tam(o[s][2], 0, 255), tam(o[s][3], 0, 2)];
        }
    }
  } catch {}
  return c;
});
const kayit = (c) => ((c.Ek.hk ??= { g: 0 })[c.Class.Kok] ??= [0, 0, 0, 0]);
/** Sınıfının hikâyesi nerede? acik: bu bölüm seviyesine göre oynanabilir mi */
export const hikaye = (c) => {
  const s = c.Class.Kok, h = HIKAYE[s], k = c.Ek.hk?.[s] ?? [0, 0, 0, 0], [b, a, n, karar] = k;
  if (!h) return { s, h: null, b: 0, a: 0, n: 0, karar: 0, bolum: null, adim: null, acik: false, anahtar: "" };
  const bolum = h.bolum[b] ?? null;
  return { s, h, b, a, n, karar, bolum, adim: bolum?.[2][a] ?? null, acik: !!bolum && c.Level >= SV[b], anahtar: s + b + "." + a };
};
export const hikayeBitti = (c, s = c.Class.Kok) => (c.Ek.hk?.[s]?.[0] ?? 0) >= 6;
const parcalar = (c) => SINIF.filter((s) => hikayeBitti(c, s));

/* ================================================================ Yerler */
const ani = () => EKYER.find((d) => d.id === "ani");
const odada = (p) => diyar(p)?.id === "ani";
/** Adımın geçtiği yer: { oda } | { y } | null (ustanın yanı ya da her izin kendi yeri) */
const yeri = (q) => {
  const l = q.bolum[2];
  for (let i = q.a; i >= 0; i--) {
    const x = l[i];
    if (x.t === "usta") return null;
    if (x.t === "gir") return { oda: SINIF.indexOf(q.s), i };
    if (x.y) return { y: x.y, i };
  }
  return null;
};
/** Yerin ortasına göre [x, z] -> dünyadaki nokta. k yalnız başına bir yer de olabilir. */
const nokta = (f, y, k = [0, 0]) => {
  if (!Array.isArray(k)) return nokta(f, { y: k });
  if (!y) return null;
  if (y.oda !== undefined) { const p = PLAN.ani, o = p.daire[y.oda + 1]; return [p.x + o[0] + k[0], p.z + o[1] + k[1]]; }
  if (y.y.ev) return yerlestir(f, y.y.ev[0] + k[0], y.y.ev[1] + k[1]);
  const d = DIYARLAR.find((x) => x.id === y.y.d);
  return [d.x + y.y.k[0] + k[0], d.z + y.y.k[1] + k[1]];
};
const aci = (f, y) => (y?.y?.ev ? f * 120 : 0);
const ustaYeri = (f) => yerlestir(f, ...USTA);
const vk = (a) => V(a[0], a[1]);
const uzk = (p, a) => Math.hypot(p.X - a[0], p.Z - a[1]);
/* Bir öykü yerinin havası: gece ya da soğuk bir sabah */
const HAVA = [
  { hava: [[0.5, 0.47, 0.49], [0.62, 0.64, 0.74], [0.42, 0.39, 0.36], [1, 0.84, 0.68], 26, 170], gunes: 0.9, lamba: 0.45, gok: null, zerre: [0, 0, 0, 0.3] },
  { hava: [[0.05, 0.065, 0.1], [0.34, 0.42, 0.6], [0.17, 0.19, 0.25], [0.55, 0.66, 0.95], 16, 92], gunes: 0.4, lamba: 1.25, gok: [0.013, 0.019, 0.036], zerre: [0.25, 0, 0, 0.5] },
];
const havaKur = (oda, gece) => {
  const d = ani(), h = HAVA[gece ? 1 : 0];
  d.hava = h.hava;
  Object.assign(d.ek, { gunes: h.gunes, lamba: h.lamba, gok: h.gok, zerre: h.zerre, yagis: oda === 0 ? "kar" : "" });
};

/* ================================================================ Dünya: adımlar */
const ilerlet = (w, p) => {
  const k = kayit(p.C), q = hikaye(p.C);
  w.HkTemizle(p);
  k[2] = 0;
  if (++k[1] >= q.bolum[2].length) w.HkBolumBitti(p, q);
  p.Touch();
};
const ODUL = [
  [0.22, 90, 0, [["health_potion", 5], ["mana_potion", 3]]], [0.2, 220, 0, [["health_potion", 5], [EFSUN, 1]]], [0.2, 400, 0, [[TOZ, 3], [KITAP, 1]]],
  [0.2, 650, 30, [[EFSUN, 2], [KITAP, 2]]], [0.2, 950, 40, [[TOZ, 5], [KITAP, 2]]], [0.3, 2000, 120, [[TOZ, 8], [EFSUN, 3], [KITAP, 3]]],
];
W.HkBolumBitti = function (p, q) {
  const k = kayit(p.C), [oran, altin, seref, esya] = ODUL[q.b], L = p.C.Level;
  k[0] = q.b + 1;
  k[1] = 0;
  this.Odullendir(p, { altin, seref, esya, xp: Math.round(xpTaban(L) * oran) });
  p.RefreshStats();
  this.Dinlendir(p, 1, 1);
  this.Emit(olay({ T: "hkb", N: q.b, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/* Vuruşu ağır sınıfların düşmanı biraz daha az canlıdır, dövüşler benzer sürede biter */
const SERT = { shaman: 0.7, warrior: 0.8 };
/** Bu adıma ait her şeyi dünyadan kaldırır. */
W.HkTemizle = function (p) {
  p.$hk = null;
  this.monsters.RemoveAll((m) => {
    if (m.$hk !== p.Id) return false;
    this.monsterById.Remove(m.Id);
    if (p.Target === m.Id) p.Target = 0;
    return true;
  });
};
W.HkKoy = function (p, id, yer, { can = 1, hasar = 1, ozel = {} } = {}) {
  const asil = this.Data.Monster("hk_" + id), L = Math.max(2, p.C.Level), k = L / 10, gc = L > 20 ? tasiGuc(10, L) : { hp: Math.pow(k, 1.5), atk: Math.pow(k, 0.9), def: Math.pow(k, 0.6), xp: k }, ol = p.$hkOl, kolay = Math.min(1, 0.62 + L * 0.03) * (ol && ol.a === hikaye(p.C).anahtar ? Math.max(0.4, 1 - 0.16 * ol.n) : 1); // aynı dövüşte her düşüş düşmanı biraz yumuşatır
  const kalabalik = (1 + 0.25 * (p.Grup?.length ?? 0)) * (SERT[p.C.Class.Kok] ?? 1);
  const d = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, {
    Level: L, Hp: Math.max(12, Math.round(asil.Hp * gc.hp * can * kolay * kalabalik)), Atk: Math.round(asil.Atk * gc.atk * hasar * kolay), Def: Math.round(asil.Def * gc.def), Xp: Math.round(asil.Xp * gc.xp * 0.35), Drops: [],
  }, ozel);
  const m = this.AddMonster(d, Object.assign(new E.SpawnGroup(), { MonsterId: asil.Id, Center: yer, Radius: 0.4, Count: 1 }));
  this.PlaceMonster(m);
  m.$hk = p.Id;
  this.Emit(olay({ T: "smn", Src: m.Id, Dst: m.Id, X: m.Pos.X, Z: m.Pos.Z }));
  if (d.Atk > 0) this.Aggro(m, p.Id, 1, false);
  else (m.$sabit = true), (m.$hedef = true), (m.Yaw = E.Vec2.op_Subtraction(p.Pos, m.Pos).Yaw);
  return m;
};
W.HkDost = function (p, id, yer) {
  const [sinif, can, vur] = DOST[id], asil = this.Data.Monster("hk_d_" + id), s = ER[sinif], sv = p.C.Level;
  const d = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, { Level: sv, Hp: Math.round((180 + 52 * sv) * s.can * can), Def: Math.round((4 + 0.9 * sv) * s.sav), Atk: Math.round((7 + 1.55 * sv) * s.vur * vur), Faction: p.Side, Behavior: 4, Xp: 0, Drops: [], OnHit: "" });
  const m = this.AddMonster(d, Object.assign(new E.SpawnGroup(), { MonsterId: asil.Id, Center: yer, Radius: 0.1, Count: 1 }));
  this.PlaceMonster(m);
  Object.assign(m, { $hk: p.Id, Yaw: p.Yaw, Owner: p.Id, OwnerSide: p.Side, ExpireAt: 1e12, $yt: this.Time + 3, $er: { o: { no: -1, sinif: { Id: sinif } }, s, lider: p.Id, ev: yer, gor: 16, sira: 0, emir: 0 } });
  return m;
};
/* Öykü dostları kadroda yoktur; düşünce grup haberi yerine kısa bir yazı çıkar */
yontem(E.World, "Emit", function (eski, o) {
  if (o.T === "grp" && o.N === -1) return;
  eski(o);
});
yontem(E.World, "RollLoot", function (eski, p, m) {
  if (!m.$hk) eski(p, m);
});
const coz = (s) => s.split(" ").flatMap((x) => { const [id, n] = x.split("*"); return Array(+n).fill(id); });
/** Dövüşü ya da sessiz geçişi başlatır. */
W.HkBasla = function (p, q, adim, orta, f) {
  const yer = yeri(q), S = (p.$hk = { anahtar: q.anahtar, tur: adim.t, orta, dalga: 0, kalan: new Set(), sonraki: this.Time + 0.5, bos: 0, dost: 0, halka: 0 });
  if (adim.t === "sessiz") {
    S.i = 0;
    S.yaka = 0;
    S.k = adim.nokta.map((k) => nokta(f, yer, k));
    S.bas = nokta(f, yer, adim.bas);
    for (const [x1, z1, x2, z2] of adim.nobet) {
      const a = nokta(f, yer, [x1, z1]), b = nokta(f, yer, [x2, z2]), m = this.HkKoy(p, "nobet", vk(a));
      m.$hedef = false;
      m.$nobet = { a, b, d: 1, bek: 0 };
    }
    if (uzk(p.Pos, S.bas) > 2.5) this.HkGotur(p, S.bas, S.k[0]);
    return;
  }
  if (adim.dost) S.dost = this.HkDost(p, adim.dost, this.Zone.Resolve(vk(nokta(f, yer, [1.8, -0.6])), 0.45)).Id;
  if (adim.t === "duello") {
    const id = adim.kim + ((adim.kim === "yansi" || adim.kim === "oteki") && p.C.Ek.c && this.Data.Monster("hk_" + adim.kim + "_k") ? "_k" : "");
    const m = this.HkKoy(p, id, vk(nokta(f, yer, adim.kim === "ulas" || adim.kim === "kulbaba" ? [0, 1.4] : [0, 5])));
    S.dev = m.Id;
    S.kalan.add(m.Id);
    S.dalga = 1;
    S.esik = [0.68, 0.36];
    S.ozel = this.Time + 6;
    S.sonraki = 0;
    this.Emit(olay({ T: "hkd", S: m.Def.Name, N: m.Id, OnlyFor: p.Id }));
  }
};
W.HkGotur = function (p, k, bak) {
  this.Isinla(p, k[0], k[1], bak ? (Math.atan2(bak[0] - k[0], bak[1] - k[1]) * 180) / Math.PI : p.Yaw);
  p.SafeUntil = this.Time + 1.5;
};
W.HkDalgaKur = function (p, S, adim, f, yer) {
  const l = coz(adim.dalga[S.dalga]), say = {};
  S.dalga++;
  S.sonraki = 0;
  const cevre = l.length > 3 ? 230 : 150, bas = adim.yon !== undefined ? adim.yon : 0, don = aci(f, yer);
  l.forEach((id, i) => {
    let k;
    if (adim.yerler) k = adim.yerler[i];
    else if (id === "halka") k = [0, 1.2];
    else {
      const a = ((bas + (l.length > 1 ? (i / (l.length - 1) - 0.5) * cevre : 0)) * Math.PI) / 180, u = (yer?.oda !== undefined ? 9.5 : 9) + (i % 2) * 1.6;
      k = [Math.sin(a) * u, Math.cos(a) * u];
    }
    const m = this.HkKoy(p, id, this.Zone.Resolve(vk(nokta(f, yer, k)), 0.5));
    S.kalan.add(m.Id);
    if (id === "halka") {
      m.$kalkan = [];
      say.halka = m;
    }
  });
  /* Demir halka ancak bekçileri dağılınca kırılır */
  if (say.halka) say.halka.$kalkan = [...S.kalan].filter((i) => i !== say.halka.Id);
  this.Emit(olay({ T: "hkw", N: S.dalga, Flag: adim.dalga.length, OnlyFor: p.Id }));
  if (say.halka) this.Toast(p, "Önce halkayı bekleyenleri dağıt", 0);
};
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 5 === 2) this.HkAdim(p);
});
W.HkAdim = function (p) {
  const q = hikaye(p.C), S = p.$hk, f = p.Side;
  if (S && (S.anahtar !== q.anahtar || !q.acik)) return this.HkTemizle(p);
  if (!q.adim || !q.acik) return;
  if (p.Dead) {
    if (S && !S.oldu) {
      S.oldu = this.Time;
      p.$hkOl = { a: q.anahtar, n: p.$hkOl?.a === q.anahtar ? p.$hkOl.n + 1 : 1 };
    }
    return;
  }
  if (S?.oldu) return this.HkTemizle(p); // yeniden kalktı: dövüş baştan
  const adim = q.adim, yer = yeri(q), tas = adim.nokta?.length ?? 0, dovus = adim.t === "savas" || adim.t === "duello" || (adim.t === "ayin" && q.n === (1 << tas) - 1), gizli = adim.t === "sessiz";
  /* Süreli işler: meşale sönmeden */
  if (adim.t === "iz" && adim.sure) {
    if (!S) return void (uzk(p.Pos, nokta(f, yer)) < 20 && !p.$sahne && ((p.$hk = { anahtar: q.anahtar, tur: "sure", son: this.Time + adim.sure }), this.Emit(olay({ T: "hks", Dur: adim.sure, OnlyFor: p.Id }))));
    if (this.Time > S.son) {
      kayit(p.C)[2] = 0;
      p.$hk = null;
      p.Touch();
      this.Toast(p, "Meşalen söndü, baştan başla", 0);
    }
    return;
  }
  if (!dovus && !gizli) return void (S && this.HkTemizle(p));
  const orta = nokta(f, yer);
  if (!S) {
    if (uzk(p.Pos, orta) < (yer?.oda !== undefined ? 18 : 8) && !p.$sahne) this.HkBasla(p, q, adim, orta, f);
    return;
  }
  S.bos = uzk(p.Pos, orta) > (yer?.oda !== undefined ? 24 : 30) ? S.bos + 0.25 : 0;
  if (S.bos > 4) return this.HkTemizle(p), void this.Toast(p, "Uzaklaştın, dönünce baştan başlar", 0);
  if (gizli) return this.HkGizli(p, S);
  if (this.Tick % 60 === 2)
    this.monsters.RemoveAll((m) => {
      if (m.$hk !== p.Id || !m.Dead || this.Time < m.StateUntil) return false;
      this.monsterById.Remove(m.Id);
      return true;
    });
  for (const id of S.kalan) { const m = this.FindMonster(id); if (!m || m.Dead) S.kalan.delete(id); }
  if (S.dev) return this.HkBey(p, S, adim, f, yer);
  if (S.sonraki) {
    if (this.Time >= S.sonraki) this.HkDalgaKur(p, S, adim, f, yer);
  } else if (!S.kalan.size) {
    if (S.dalga < adim.dalga.length) S.sonraki = this.Time + 1.1;
    else if (!S.bitti) S.bitti = this.Time + 0.9;
    else if (this.Time > S.bitti) {
      const son = !!adim.son && Array.isArray(adim.son);
      ilerlet(this, p);
      if (son) this.Emit(olay({ T: "hkc", S: q.anahtar, OnlyFor: p.Id }));
    }
  } else if (adim.halka) {
    /* Ayin halkasından çıkan güçsüz düşer */
    S.halka = uzk(p.Pos, orta) > adim.halka ? S.halka + 0.25 : 0;
    if (S.halka >= 2.5) {
      S.halka = 1;
      this.Toast(p, "Halkaya dön!", 2);
      if (p.Hp > p.MaxHp * 0.2) p.Hp -= Math.round(p.MaxHp * 0.05);
    }
  }
};

/* ---------- Düellolar: her beyin kendi oyunu ---------- */
const cember = (w, m, x, z, R, t, guc = 1.1) => {
  w.TeleCircle(m, V(x, z), R, t);
  w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + t, MonsterId: m.Id, Center: V(x, z), Radius: R, Power: guc }));
};
const cagir = (w, p, S, l, u = 7) => l.map((id, i) => {
  const a = (i / l.length) * 6.283 + 0.6, m = w.HkKoy(p, id, w.Zone.Resolve(V(S.orta[0] + Math.sin(a) * u, S.orta[1] + Math.cos(a) * u), 0.5), { can: 0.7 });
  S.kalan.add(m.Id);
  return m.Id;
});
const BEYLER = {
  sungur: { soz: ["Kalkan duvarı! Önüme geçin!", "Kapı benim, geçit benim!"], faz(w, p, S, m) { m.$kalkan = cagir(w, p, S, ["kul", "kuliri"].slice(0, p.C.Level < 14 ? 1 : 2)); }, ara: 7, ozel(w, p, S, m) { for (let i = 0; i < 3; i++) { const a = ((m.Yaw - 40 + i * 40) * Math.PI) / 180; cember(w, m, m.Pos.X + Math.sin(a) * 3.4, m.Pos.Z + Math.cos(a) * 3.4, 1.9, 1 + i * 0.12); } } },
  sirac: { soz: ["Harfler benden yana, {ad}.", "Bir kelime! Tek bir kelime yazacaktın!"], faz(w, p, S) { cagir(w, p, S, ["golge", "golge"]); }, ara: 6, ozel(w, p, S, m) { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + w.Time, u = i ? 3.4 : 0; cember(w, m, p.Pos.X + Math.sin(a) * u, p.Pos.Z + Math.cos(a) * u, 1.8, 1.05 + i * 0.16); } } },
  safir: { soz: ["Hangisi benim, bul bakalım.", "Adını unutana kadar sürecek bu."], faz(w, p, S, m) { cagir(w, p, S, ["kopya", "kopya", "kopya"], 5); const a = w.rng.Range(0, 6.28); m.Pos = w.Zone.Resolve(V(p.Pos.X + Math.sin(a) * 5, p.Pos.Z + Math.cos(a) * 5), 0.5); }, ara: 6.5, ozel(w, p, S, m) { m.Pos = w.Zone.Resolve(E.Vec2.op_Addition(p.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(p.Yaw + 180), 1.9)), 0.5); w.Emit(olay({ T: "smn", Src: m.Id, Dst: m.Id, X: m.Pos.X, Z: m.Pos.Z })); cember(w, m, p.Pos.X, p.Pos.Z, 2, 0.85); } },
  ulas: { soz: ["Halkalar kapansın! Ruhlar bana!", "Kızımı da mı alacaksın benden?"], faz(w, p, S, m) { S.iyi = cagir(w, p, S, ["halka", "halka", "halka"], 6.5); w.Toast(p, "Halkaları kır, Ulaş'ı onlar iyileştiriyor", 2); }, ara: 7, ozel(w, p, S, m) { for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; cember(w, m, m.Pos.X + Math.sin(a) * 4.2, m.Pos.Z + Math.cos(a) * 4.2, 1.7, 1.15); } } },
  balaban: { soz: ["Salın tazıları!", "Yay gerildi mi, orman susar!"], faz(w, p, S) { cagir(w, p, S, ["tazi", "tazi", "tazi"], 8); }, ara: 6, ozel(w, p, S, m) { const y = E.Vec2.op_Subtraction(p.Pos, m.Pos).Normalized; for (let i = 1; i < 6; i++) cember(w, m, m.Pos.X + y.X * i * 2.4, m.Pos.Z + y.Z * i * 2.4, 1.4, 0.8 + i * 0.13); } },
  kulbaba: { soz: ["Ateş kabını seçer, ben de ateşi!", "Sönün! Hepiniz sönün!"], faz(w, p, S) { cagir(w, p, S, ["kesis", "kesis"]); }, ara: 6, ozel(w, p, S, m) { const k = w.Time * 1.3; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + k; cember(w, m, S.orta[0] + Math.sin(a) * 6.4, S.orta[1] + Math.cos(a) * 6.4, 2, 1.1 + i * 0.08); } cember(w, m, p.Pos.X, p.Pos.Z, 1.8, 1.3); } },
  yansi: { soz: ["Yaz.", "Yaz. Yaz. Yaz."], faz(w, p, S) { cagir(w, p, S, ["golge"]); }, ara: 6, ozel(w, p, S, m) { for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.7; cember(w, m, p.Pos.X + Math.sin(a) * 2.6, p.Pos.Z + Math.cos(a) * 2.6, 1.6, 1.1); } } },
  oteki: { soz: ["Biz on bir kişiyiz!", "Çekil önümüzden!"], faz(w, p, S, m) { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; cember(w, m, m.Pos.X + Math.sin(a) * 3.8, m.Pos.Z + Math.cos(a) * 3.8, 1.9, 1); } }, ara: 6.5, ozel(w, p, S, m) { for (let i = 0; i < 3; i++) cember(w, m, p.Pos.X + w.rng.Range(-3, 3) * (i ? 1 : 0), p.Pos.Z + w.rng.Range(-3, 3) * (i ? 1 : 0), 2, 1.1 + i * 0.35); } },
  karayele: { soz: ["", ""], faz() {}, ara: 1e9, ozel() {} },
};
W.HkBey = function (p, S, adim, f, yer) {
  const m = this.FindMonster(S.dev), B_ = BEYLER[adim.kim];
  if (!m || m.Dead) {
    if (!S.bitti) {
      S.bitti = this.Time + 1.5;
      for (const id of S.kalan) { const k = this.FindMonster(id); if (k && !k.Dead) (k.Hp = 0), this.KillMonster(k); }
    } else if (this.Time > S.bitti) ilerlet(this, p);
    return;
  }
  const can = m.Hp / m.MaxHp;
  if (adim.dur && can <= adim.dur) return ilerlet(this, p);
  if (S.esik.length && can < S.esik[0]) {
    S.esik.shift();
    const soz = B_.soz[1 - S.esik.length];
    if (soz) this.Emit(olay({ T: "hkl", S: m.Def.Name + ": " + soz.replace("{ad}", p.C.Name), N: m.Id, OnlyFor: p.Id }));
    B_.faz(this, p, S, m);
    S.ozel = Math.max(S.ozel, this.Time + 3);
  }
  if (S.iyi?.length) {
    S.iyi = S.iyi.filter((id) => { const k = this.FindMonster(id); return k && !k.Dead; });
    if (S.iyi.length && this.Tick % 20 === 2) m.Hp = Math.min(m.MaxHp, m.Hp + Math.ceil(m.MaxHp * 0.0025 * S.iyi.length));
  }
  if (this.Time > S.ozel && m.State !== 0 && uz(m.Pos, p.Pos) < 14) {
    S.ozel = this.Time + B_.ara * (m.Enraged ? 0.8 : 1);
    B_.ozel(this, p, S, m);
  }
};
/* Karayele ölmez: yaralanınca durur */
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  if (m.Def.Id === "hk_karayele") n = Math.min(n, Math.max(0, m.Hp - Math.round(m.MaxHp * 0.3)));
  if (n > 0 || m.Def.Id !== "hk_karayele") eski(p, m, n, i);
});

/* ---------- Sessiz geçiş: fener ışığına basmadan siperden sipere ---------- */
const ISIK = 2.9, ILERI = 2.3;
yontem(E.World, "StepMonster", function (eski, m) {
  const g = m.$nobet;
  if (!g) return eski(m);
  if (this.Time < g.bek) return void (m.Anim = 0);
  const h = g.d > 0 ? g.b : g.a;
  if (this.WalkTo(m, vk(h), 1.55, 0.45, 0.25)) (g.d = -g.d), (g.bek = this.Time + 1.6);
  m.Anim = 1;
});
yontem(E.World, "CanHit", function (eski, p, h) {
  return !h?.$nobet && eski(p, h) && !(h instanceof E.Monster && h.$hk && h.$hk !== p.Id && !this.players.ContainsKey(h.$hk));
});
W.HkGizli = function (p, S) {
  const g = S.k[S.i];
  if (uzk(p.Pos, g) < 1.5) {
    S.i++;
    this.Emit(olay({ T: "hkg", S: "siper", N: S.i, Flag: S.k.length, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    if (S.i >= S.k.length) return ilerlet(this, p);
    kayit(p.C)[2] = S.i;
    p.Touch();
    return;
  }
  const siper = [S.bas, ...S.k.slice(0, S.i)].some((k) => uzk(p.Pos, k) < 1.7);
  if (siper || this.Time < p.SafeUntil - 0.6) return;
  const r = ISIK * Math.max(0.55, 1 - 0.15 * S.yaka);
  for (const m of this.monsters.a) {
    if (m.$hk !== p.Id || !m.$nobet) continue;
    const y = E.Vec2.FromYaw(m.Yaw), x = m.Pos.X + y.X * ILERI, z = m.Pos.Z + y.Z * ILERI;
    if (Math.hypot(p.Pos.X - x, p.Pos.Z - z) > r && uz(p.Pos, m.Pos) > 1.2) continue;
    S.yaka++;
    this.Emit(olay({ T: "hkg", S: "yaka", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    return this.HkGotur(p, S.i ? S.k[S.i - 1] : S.bas, S.k[S.i]);
  }
};

/* ---------- Oyuncunun istekleri ----------
   N 1: sahne bitti (S: adımın anahtarı), 2: öykü yerine gir, 3: ustanın yanına dön, 4: açılış izlendi, 5/6: sahne başladı/kapandı, 10+i: izi incele, 21/22: karar */
KOMUT.hki = function (p, k) {
  const q = hikaye(p.C), f = p.Side;
  if (k.N === 4) return (p.C.Ek.hk ??= { g: 0 }).g = 1, p.Touch();
  if (k.N === 5) {
    p.$sahne = this.Time + 90;
    p.AutoHunt = false;
    E.World.ClearIntent(p);
    const l = kisiler(p.C, q, f, true).find((x) => x[0] === k.S) ?? null;
    if (l && uzk(p.Pos, l[1]) < 12) p.Yaw = E.Vec2.op_Subtraction(vk(l[1]), p.Pos).Yaw;
    return;
  }
  if (k.N === 6) return void (p.$sahne = 0);
  if (!q.adim || !q.acik) return;
  const adim = q.adim, yer = yeri(q);
  if (k.N === 2) {
    if (yer?.oda === undefined) return;
    if (this.sinama?.kimler.has(p.Id)) return this.Fail(p, "Önce buradaki mücadeleyi bitir.");
    const h = q.bolum[2][yer.i], o = nokta(f, yer, [0, -11]);
    p.CombatUntil = 0;
    this.HkGotur(p, o, nokta(f, yer));
    p.Hp = Math.max(p.Hp, Math.round(p.MaxHp * 0.8));
    this.Emit(olay({ T: "hky", N: yer.oda, Flag: h.gece ? 1 : 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    if (adim.t === "gir") ilerlet(this, p);
    return;
  }
  if (k.N === 3) {
    if (!odada(p.Pos)) return;
    const u = ustaYeri(f), o = yerlestir(f, USTA[0] + 0.6, USTA[1] - 2.4);
    this.HkTemizle(p);
    return this.HkGotur(p, o, u), void this.Emit(olay({ T: "hky", N: -1, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  }
  if (k.S !== q.anahtar) return;
  if (k.N === 1) {
    if (adim.t === "usta" ? uzk(p.Pos, ustaYeri(f)) > 9 : !(adim.t === "sahne" || adim.t === "git") || uzk(p.Pos, nokta(f, yer)) > 26) return;
    return ilerlet(this, p);
  }
  if (k.N === 21 || k.N === 22) {
    if (adim.t !== "secim") return;
    kayit(p.C)[3] = k.N - 20;
    return ilerlet(this, p);
  }
  const i = k.N - 10, l = adim.nokta;
  if (i >= 0 && i < (l?.length ?? 0) && (adim.t === "iz" || adim.t === "ayin")) {
    const n = kayit(p.C);
    if (n[2] & (1 << i) || uzk(p.Pos, nokta(f, yer, l[i][0])) > 5) return;
    if (adim.sira && i > 0 && !(n[2] & (1 << (i - 1)))) return this.Fail(p, "Sıra bunda değil");
    n[2] |= 1 << i;
    this.Emit(olay({ T: "hkz", S: q.anahtar, N: i, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    if (adim.t === "iz" && n[2] === (1 << l.length) - 1) ilerlet(this, p);
    p.Touch();
  }
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || /^hk[bcdgklsyz]$/.test(t));
/* Sahne sürerken oyuncuya dokunulmaz */
yontem(E.World, "HurtPlayer", function (eski, p, n, kim, tur) {
  if (p.$sahne && this.Time < p.$sahne) return;
  eski(p, n, kim, tur);
});
/* Öykü dövüşünde düşen, kaldığı yerin yakınında kalkar */
yontem(E.World, "Revive", function (eski, p, e) {
  const q = p.Dead && p.$hk ? hikaye(p.C) : null, oda = p.Dead && odada(p.Pos);
  eski(p, e);
  if (p.Dead || (!q?.adim && !oda)) return;
  const h = q?.adim ? q : hikaye(p.C), yer = h.adim ? yeri(h) : null;
  if (!yer) return void (oda && this.EvineGonder(p));
  this.HkGotur(p, nokta(p.Side, yer, [0, yer.oda !== undefined ? -11 : -12]), nokta(p.Side, yer));
  p.Hp = p.MaxHp;
  p.Mp = p.MaxMp;
  this.Toast(p, "Kaldığın yerden yeniden dene", 0);
});
/* OTO: öykü dövüşünde önce sana saldıranlar */
yontem(E.World, "StepAutoHunt", function (eski, p) {
  const S = p.$hk;
  if (!S || S.oldu || !S.orta || S.tur === "sessiz") return eski(p);
  if (p.Hp < p.MaxHp * 0.45 && this.Time >= p.PotionReady && p.C.Bag.some((x) => x?.Def.Heal > 0)) this.UseItem(p, -1, "hp");
  p.AutoUntil = Math.max(p.AutoUntil, this.Time + 5);
  let n = this.Target(p, p.Target);
  if (!(n instanceof E.Monster) || n.$hk !== p.Id || (n.$kalkan && !this.CanHit(p, n))) n = this.NearestMonster(p.Pos, 40, (m) => m.$hk === p.Id && !m.$er && !m.$nobet && this.CanHit(p, m));
  p.Target = n?.Id ?? 0;
  if (!n) return;
  if (p.IntentSkill < 0 && this.AutoSkill(p, n)) return;
  if (p.IntentTarget !== n.Id || this.Time > p.IntentUntil - 1) (p.IntentTarget = n.Id), (p.IntentSkill = -1), (p.IntentUntil = this.Time + 4);
});
yontem(E.World, "RemovePlayer", function (eski, id) {
  const p = this.FindPlayer(id);
  if (p?.$hk) this.HkTemizle(p);
  return eski(id);
});

/* ---------- Kişiler: yalnız o oyuncuya görünür ---------- */
/** Şu an görünen kişiler: [kimlik, dünya noktası, duruş] */
const kisiler = (c, q, f, suren = false) => {
  if (!q.h) return [];
  const u = ustaYeri(f), l = [["usta", u, 0]];
  if (!q.adim || !q.acik) return l;
  const yer = yeri(q);
  if (!yer) return l;
  let x = q.adim;
  if (x.t === "secim") x = q.bolum[2][q.a - 1];
  /* Yakından bakılan kişi, adım bitse de sahne kapanana kadar yerinde kalır */
  const once = suren && q.a ? q.bolum[2][q.a - 1] : null;
  for (const [k, a] of Object.entries({ ...(once?.t === "iz" ? once.k : {}), ...(x.k ?? {}) })) l.push([k, nokta(f, yer, a), a[2] ? 6 : 0]);
  return l;
};
yontem(E.World, "BuildSnapshot", function (eski, p) {
  const n = eski(p), q = hikaye(p.C), f = p.Side;
  for (const [k, a, dur] of kisiler(p.C, q, f, this.Time < (p.$sahne ?? 0))) {
    if (uzk(p.Pos, a) > 46) continue;
    const d = this.Data.Npc(kisiId(q.s, k) + (k === "oteki" && p.C.Ek.c ? "_k" : ""));
    if (!d) continue;
    const yaw = uzk(p.Pos, a) < 10 ? E.Vec2.op_Subtraction(p.Pos, vk(a)).Yaw : 180 + (k === "usta" ? f * 120 : 0);
    n.Entities.Add(Object.assign(new E.EntitySnap(), { Id: 900000 + d.Index, Kind: 2, Def: d.Index & 255, Faction: k === "usta" ? f : 3, X: a[0], Z: a[1], Yaw: yaw, Anim: dur, Hp: 1, MaxHp: 1 }));
  }
  return n;
});

/* ================================================================ Yadigâr: hikâye ilerledikçe güçlenen aile yadigârı */
export const YADIGAR = {
  warrior: ["Kırık Kalkan", "kalkan", "can ve savunma +%1", (s, n) => ((s.Hp = Math.trunc(s.Hp * (1 + 0.01 * n))), (s.Def = Math.round(s.Def * (1 + 0.01 * n)))), ["Kırkların Sesi", "Canın %30'un altına inince 5 saniye boyunca hasarın yarısını alırsın (45 saniyede bir)."], ["Sessiz Nöbet", "Savunma +%8, can +%4."]],
  mage: ["Yanık Sayfa", "sayfa", "saldırı +%0,8, mana +%1,5", (s, n) => ((s.Atk = Math.round(s.Atk * (1 + 0.008 * n))), (s.Mp = Math.trunc(s.Mp * (1 + 0.015 * n)))), ["Küle Dönen Ad", "Yendiğin yaratık, dört kez alevle patlayıp çevresindekileri yakar (3 saniyede bir)."], ["Mühürlü Ad", "Saldırı +%4, mana +%12."]],
  ninja: ["Kapı Pervazı", "pervaz", "kritik +%0,5, kaçınma +%0,3", (s, n) => ((s.Crit += 0.005 * n), (s.Dodge = (s.Dodge || 0) + 0.003 * n)), ["Dağılan Ev", "Hız +%4, kaçınma +%2."], ["Adların Evi", "Canı dolu düşmana ilk vuruşun %50 daha sert."]],
  shaman: ["Ninenin Tokmağı", "tokmak", "can +%1, mana +%1,5", (s, n) => ((s.Hp = Math.trunc(s.Hp * (1 + 0.01 * n))), (s.Mp = Math.trunc(s.Mp * (1 + 0.015 * n)))), ["Uğurlanan Ruhlar", "Dövüşürken her 8 saniyede bir canının %5'i kadar iyileşirsin."], ["Davuldaki Ses", "Yere düşeceğin an ninen seni tutar, canının %35'iyle ayakta kalırsın (3 dakikada bir)."]],
  archer: ["Mavi Tüylü Ok", "tuy", "saldırı +%0,6, kritik gücü +%1,5", (s, n) => ((s.Atk = Math.round(s.Atk * (1 + 0.006 * n))), (s.CritPower += 0.015 * n)), ["Eve Dönen Ok", "Her sekizinci vuruşun mavi bir oka döner, %80 daha sert vurur."], ["Ormanın Gözü", "Bosslara gücün +%8."]],
  raven: ["Kara Tüy", "tuy", "saldırı +%0,8, can +%0,8", (s, n) => ((s.Atk = Math.round(s.Atk * (1 + 0.008 * n))), (s.Hp = Math.trunc(s.Hp * (1 + 0.008 * n)))), ["Paylaşılan Kor", "Yendiğin her yaratık canının %3'ünü geri verir."], ["Taşınan Yemin", "Canın azaldıkça gücün artar, en çok +%15."]],
};
const guc = (c) => (c.$hkG = hikayeBitti(c) ? c.Class.Kok + (c.Ek.hk[c.Class.Kok][3] || 1) : "");
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), k = this.Ek.hk?.[this.Class.Kok];
  if (!k) return (this.$hkG = ""), s;
  if (k[0]) YADIGAR[this.Class.Kok][3](s, k[0]);
  const g = guc(this);
  if (g === "warrior2") (s.Def = Math.round(s.Def * 1.08)), (s.Hp = Math.trunc(s.Hp * 1.04));
  else if (g === "mage2") (s.Atk = Math.round(s.Atk * 1.04)), (s.Mp = Math.trunc(s.Mp * 1.12));
  else if (g === "ninja1") (s.Speed += 0.04), (s.Dodge = (s.Dodge || 0) + 0.02);
  return s;
});
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  const g = p.C?.$hkG;
  if (g === "ninja2" && m.Hp >= m.MaxHp) n = Math.round(n * 1.5);
  else if (g === "archer2" && m.Def.Boss) n = Math.round(n * 1.08);
  else if (g === "raven2") n = Math.round(n * (1 + 0.15 * (1 - p.Hp / Math.max(1, p.MaxHp))));
  else if (g === "archer1" && i < 2 && (p.$mavi = (p.$mavi ?? 0) + 1) >= 8) {
    p.$mavi = 0;
    n = Math.round(n * 1.8);
    this.Emit(olay({ T: "hkk", S: "mavi", X: m.Pos.X, Z: m.Pos.Z, OnlyFor: p.Id }));
  }
  const ayakta = !m.Dead;
  eski(p, m, n, i);
  if (!ayakta || !m.Dead) return;
  if (g === "raven1" && !p.Dead) p.Hp = Math.min(p.MaxHp, p.Hp + Math.ceil(p.MaxHp * 0.03));
  if (g === "mage1" && this.Time > (p.$kul ?? 0)) {
    p.$kul = this.Time + 3;
    this.Emit(olay({ T: "imp", Src: p.Id, S: "burst", X: m.Pos.X, Z: m.Pos.Z, R: 3.2 }));
    for (const h of this.monsters.a.slice(0, this.monsters.Count)) if (h !== m && !h.Dead && h.Awake && uz(h.Pos, m.Pos) < 3.2 && this.CanHit(p, h)) eski(p, h, Math.round(p.Atk * 0.9), 2);
  }
});
yontem(E.World, "HurtPlayer", function (eski, p, n, kim, tur) {
  const g = p.C?.$hkG;
  if (g === "warrior1") {
    if (this.Time < (p.$kirkSon ?? 0)) n = Math.ceil(n * 0.5);
    else if (p.Hp - n < p.MaxHp * 0.3 && this.Time > (p.$kirk ?? 0)) {
      p.$kirk = this.Time + 45;
      p.$kirkSon = this.Time + 5;
      n = Math.ceil(n * 0.5);
      this.Emit(olay({ T: "hkk", S: "kirk", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    }
  }
  if (g === "shaman2" && !p.Dead && n >= p.Hp && !p.Get(5) && this.Time >= p.SafeUntil && this.Time > (p.$ninem ?? 0)) {
    p.$ninem = this.Time + 180;
    p.Hp = Math.round(p.MaxHp * 0.35);
    p.SafeUntil = this.Time + 1.5;
    this.Emit(olay({ T: "hkk", S: "nine", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    return;
  }
  eski(p, n, kim, tur);
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (p.C.$hkG === "shaman1" && this.Tick % 160 === 11 && !p.Dead && this.Time < p.CombatUntil && p.Hp < p.MaxHp) this.HealPlayer(p, Math.round(p.MaxHp * 0.05));
});

export { HIKAYE, SV, SONEN_GECE, SINIF, yeri, nokta, ustaYeri, uzk, kisiId, GORUNUS, havaKur, odada, parcalar, ISIK, ILERI };
