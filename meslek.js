// ELDORIA 3.5.0: dokuz meslek. Madencilik, Bitki Toplama, Balıkçılık, Silah, Zırh, Mücevher, Simya, İksir ve Yemek Üretimi.
//   Her mesleğin kendi tecrübesi ve seviyesi vardır (1–50, beş rütbe). Madencilik gelisim.js'te (Ek.md), Balıkçılık balikci.js'te (75 seviye) büyür.
//   Otlar on yedi bölgede biter (ot_yer.js), kesede durur. Üretim yalnız başkentte yapılır.
//   Kayıt: Ek.ms = { b bitki, s silah, z zırh, m mücevher, y simya, i iksir, f yemek, t toplanan ot, u üretilen eşya, d üretilen Destansı }
import { yontem, sar, V, olay, Text, Btn, Icon, Show, KOMUT, TOZ, adli, oyun, tam } from "./yenilikler.js";
import { PENCERE, KAYNAK, MENU_EK } from "./yasam.js";
import { keseye, madenSv, MESLEK_EN, CEVHER, DAMAR } from "./gelisim.js";
import { DIYARLAR, diyar } from "./diyar.js";
import { nitelikli, NADIRLIK } from "./nitelik.js";
import { YEMEK } from "./balikci.js";
import { denizHal, ustalik } from "./deniz_veri.js";
import { el, sayi } from "./cuzdan.js";
import { OT_YER } from "./ot_yer.js";
import { BASARIM, BASARIM_34 } from "./unvan.js";
import { takimSay, kadimSay } from "./set.js";
const { U, E, assets } = window.eldoria;
const W = E.World.prototype;
const EFSUN = "efsun_tasi";

/* ================================================================ Meslekler */
export const MESLEK = [
  { id: "maden", ad: "Madencilik", ikon: "kazma", tur: 0, soz: "Damarı bul, çatlağına vur. Cevher silahın, zırhın ve takının özüdür." },
  { id: "bitki", ad: "Bitki Toplama", ikon: "orak", tur: 0, soz: "On ot, on yedi bölge. İksirin de yemeğin de başı burada." },
  { id: "balik", ad: "Balıkçılık", ikon: "olta", tur: 0, soz: "Göl, liman ve beş deniz. Kendi yetmiş beş seviyesi vardır." },
  { id: "silah", ad: "Silah Üretimi", ikon: "ors", tur: 1, soz: "Kendi sınıfının silahını ve ikinci ekipmanını döversin." },
  { id: "zirh", ad: "Zırh Üretimi", ikon: "k09_eldiven", tur: 1, soz: "Başlık, zırh, pantolon, eldiven ve ayakkabı." },
  { id: "mucevher", ad: "Mücevher Üretimi", ikon: "k19_kolye", tur: 1, soz: "Kolye, küpe, bileklik, yüzük ve ruh taşı." },
  { id: "simya", ad: "Simya", ikon: "simya", tur: 2, soz: "Cevheri taşa, otu öze çevirirsin. Ejder Taşı işleri de tecrübe verir." },
  { id: "iksir", ad: "İksir Üretimi", ikon: "iksir_guc", tur: 2, soz: "Aynı anda bir iksir ve bir yemek etki eder." },
  { id: "yemek", ad: "Yemek Üretimi", ikon: "yemek_yahni", tur: 2, soz: "Yaban eti, ot ve balık. Balık yemekleri de tecrübe verir." },
];
const ANAHTAR = { bitki: "b", silah: "s", zirh: "z", mucevher: "m", simya: "y", iksir: "i", yemek: "f" };
export const RUTBE_AD = ["Çırak", "Kalfa", "Usta", "Büyük Usta", "Pir"];
export const rutbeNo = (sv) => Math.min(4, Math.floor((sv - 1) / 10));
export const mesXp = (c, m) => (m === "maden" ? c.Ek.md?.[0] ?? 0 : c.Ek.ms?.[ANAHTAR[m]] ?? 0);
/** Mesleğin seviyesi; balıkçılık 75, ötekiler 50 */
export const mesSv = (c, m) => (m === "balik" ? ustalik(denizHal(c).x).n : madenSv(mesXp(c, m)));
export const mesEn = (m) => (m === "balik" ? 75 : MESLEK_EN);
const mesPay = (c, m) => {
  if (m === "balik") { const u = ustalik(denizHal(c).x); return u.gerek ? [u.xp, u.gerek] : [1, 1]; }
  const x = mesXp(c, m), s = madenSv(x);
  return s >= MESLEK_EN ? [1, 1] : [x - 25 * (s - 1) ** 2, 25 * s ** 2 - 25 * (s - 1) ** 2];
};

/* ================================================================ Otlar: [kimlik, ad, gereken seviye, nadirlik, fiyat, model, söz] */
export const OT = [
  ["ot_sifa", "Şifalı Ot", 1, "common", 12, "bt_sifa", "Yaraya basılır, çorbaya da konur."],
  ["ot_adacayi", "Mor Adaçayı", 4, "common", 18, "bt_adacayi", "Kokusu aklı açar derler. En azından burnu açar."],
  ["ot_papatya", "Güneş Papatyası", 8, "common", 26, "bt_papatya", "Bulutlu günde de güneşe döner."],
  ["ot_kar", "Ay Nergisi", 13, "rare", 38, "bt_kar", "Gece açar, sabah başını eğer."],
  ["ot_kan", "Kan Yaprağı", 18, "rare", 52, "bt_kan", "Eski savaş yerlerinde biter. Nedenini kimse sormaz."],
  ["ot_sis", "Sis Zambağı", 23, "rare", 70, "bt_sis", "Yanında ses azalır."],
  ["ot_gumus", "Gümüş Yosun", 28, "epic", 95, "bt_gumus", "Kılıçla kesilmez, orakla kesilir."],
  ["ot_kor", "Kor Biberi", 33, "epic", 125, "bt_kor", "Çiğ yiyen bir daha konuşmamış."],
  ["ot_golge", "Gölge Mantarı", 38, "epic", 160, "bt_golge", "Işığa çıkarınca küser, küçülür."],
  ["ot_ejder", "Ejder Kökü", 44, "legendary", 220, "bt_ejder", "Toprağın altında hâlâ sıcak."],
];
const YABAN = ["yaban_eti", "Yaban Eti", "common", 16, "Domuz, ayı, kurt ve kertenkeleden çıkar. Yemeklerin eti."];
/** Bölgede biten üç ot: çok, çok, az */
export const OTLAK = {
  bozkir: [0, 1, 2], kuf: [0, 1, 2], ayaz: [2, 3, 4], gunes: [2, 3, 4], kor: [3, 5, 4], gumus: [5, 6, 4], kanli: [5, 6, 4], batak: [5, 6, 7],
  buz: [6, 7, 8], lanet: [6, 7, 8], yayla: [7, 8, 9], tac: [7, 8, 9], kizil: [7, 8, 9], col: [8, 9, 6], harabe: [8, 9, 7], taht: [8, 9, 7], gok: [9, 8, 5],
};
const DIZI = [0, 1, 2, 0, 1, 0, 2, 1];
/** Bütün ot yerleri: { x, z, t: OT sırası, d: bölge } */
export const OTLAR = Object.entries(OT_YER).flatMap(([d, l]) => l.map(([x, z], i) => ({ x, z, t: OTLAK[d][DIZI[i % 8]], d })));
export const OT_DOLAR = 200; // sn
const ETLI = { boar: 0.4, ayi: 0.5, kaplan: 0.3, aslan: 0.35, wolf: 0.16, tazi: 0.16, kertenkele: 0.3, yengec: 0.25, minotor: 0.3 };

/* ================================================================ Üretim kademeleri: [takım, silah sırası, gereken meslek seviyesi, cevher, adet, miğfer, zırh, bileklik] */
export const TIER = [
  ["k04", 3, 1, "cevher_demir", 4, "scout_helm", "leather_armor", "ash_ring"],
  ["k09", 4, 4, "cevher_demir", 6, "knight_helm", "knight_plate", "frost_band"],
  ["k14", 5, 8, "cevher_demir", 8, "dragon_helm", "dragon_plate", "guardian_heart"],
  ["k19", 6, 12, "cevher_gumus", 5, "gok_migfer", "gok_zirh", "gok_muhur"],
  ["k30", 7, 17, "cevher_gumus", 8], ["k40", 8, 22, "cevher_altin", 5], ["k50", 9, 27, "cevher_altin", 8], ["k60", 10, 32, "cevher_ay", 4],
  ["k70", 11, 37, "cevher_ay", 6], ["k80", 12, 42, "cevher_kor", 6], ["k90", 13, 46, "cevher_ejder", 6],
];
const OZ4 = ["kor_ozu", "buz_ozu", "isik_ozu", "golge_kristali"];
/* parça: [kimlik eki ya da TIER sütunu, cevher payı, [birinci malzeme, pay], [ikinci malzeme, kademe], tecrübe payı] */
const PARCALAR = {
  silah: [["silah", 1, ["savas_hurdasi", 1], ["yirtici_disi", 0], 1], ["silah_b", 1, ["savas_hurdasi", 1], ["yirtici_disi", 0], 1], ["ikinci", 0.7, ["savas_hurdasi", 0.8], ["kitin_plaka", 0], 0.8]],
  zirh: [["zirh", 1, ["yaban_postu", 1], ["golem_cekirdegi", 3], 1], ["migfer", 0.75, ["savas_hurdasi", 0.7], ["kitin_plaka", 1], 0.8], ["pantolon", 0.75, ["yaban_postu", 0.8], ["kitin_plaka", 1], 0.8], ["eldiven", 0.5, ["yaban_postu", 0.6], ["yirtici_disi", 2], 0.65], ["cizme", 0.5, ["yaban_postu", 0.6], ["kitin_plaka", 2], 0.65]],
  mucevher: [["kolye", 0.7, ["ruh_tozu", 1], ["pul_parcasi", 4], 1], ["kupe", 0.5, ["ruh_tozu", 0.8], ["kemik_tozu", 0], 0.8], ["yuzuk", 0.6, ["kemik_tozu", 0.8], ["ruh_tozu", 1], 0.8], ["halka", 0.6, ["ruh_tozu", 0.8], ["pul_parcasi", 5], 0.8]],
};
const ESKI_YER = { migfer: 5, zirh: 6, yuzuk: 7 };
const kendi = (veri, c, t, ek) => {
  if (ek === "silah") return veri.ResolveItem(`class_weapon_${t[1]}`, c.Class);
  if (ek === "silah_b") { const a = veri.ResolveItem(`class_weapon_${t[1]}`, c.Class); return a ? veri.Item(a.Id + "_b") : null; }
  if (ek === "ikinci") return veri.ResolveItem(`${t[0]}_ikinci`, c.Class);
  return veri.Item(ESKI_YER[ek] && t[ESKI_YER[ek]] ? t[ESKI_YER[ek]] : `${t[0]}_${ek}`);
};
/* Kesede duranlar ve tüketilenler: [çıkan, adet, gereken seviye, malzeme, altın] */
const TARIF = {
  mucevher: [
    ["ruh:1", 1, 5, { cevher_gumus: 2, ruh_tozu: 3 }, 300], ["ruh:2", 1, 22, { cevher_ay: 1, cevher_altin: 2, ruh_tozu: 6 }, 2500], ["ruh:3", 1, 44, { cevher_ejder: 2, ruh_tozu: 14, kalp_kristali: 1 }, 22000],
  ],
  simya: [
    ["dark_ore", 2, 1, { cevher_demir: 3, ot_sifa: 1 }, 40], [TOZ, 1, 5, { cevher_gumus: 2, ot_adacayi: 2 }, 90], [EFSUN, 1, 10, { cevher_altin: 2, ot_papatya: 2 }, 180],
    ["buz_ozu", 2, 14, { ot_kar: 3, kemik_tozu: 2 }, 250], ["isik_ozu", 2, 17, { ot_papatya: 4, ruh_tozu: 1 }, 300], ["kor_ozu", 2, 21, { ot_kan: 3, kadim_recine: 2 }, 400], ["golge_kristali", 2, 25, { ot_sis: 3, lanetli_bez: 2 }, 500],
    ["ay_tasi", 1, 30, { ot_gumus: 3, cevher_ay: 1 }, 1200], ["run_parcasi", 1, 35, { ot_kor: 3, golem_cekirdegi: 4 }, 2200], ["zaman_kumu", 1, 40, { ot_golge: 5, ruh_tozu: 6, cevher_ay: 2 }, 9000], ["kalp_kristali", 1, 46, { ot_ejder: 6, cevher_ejder: 3, pul_parcasi: 8 }, 26000],
  ],
  iksir: [
    ["health_potion", 5, 1, { ot_sifa: 2 }, 20], ["mana_potion", 5, 2, { ot_adacayi: 1, ot_sifa: 1 }, 20], ["iksir_guc", 2, 8, { ot_papatya: 3, yirtici_disi: 2 }, 160], ["iksir_tas", 2, 13, { ot_kar: 3, golem_cekirdegi: 1 }, 260],
    ["iksir_av", 2, 18, { ot_kan: 3, zehir_kesesi: 2 }, 420], ["iksir_ruzgar", 2, 24, { ot_sis: 3, ruh_tozu: 2 }, 650], ["iksir_sans", 2, 29, { ot_gumus: 3, ot_papatya: 3 }, 900], ["iksir_yasam", 2, 36, { ot_golge: 3, ot_kan: 3, yaban_eti: 2 }, 1500], ["iksir_ejder", 1, 45, { ot_ejder: 3, ot_kor: 3, pul_parcasi: 3 }, 4200],
  ],
  yemek: [
    ["yemek_corba", 2, 1, { ot_sifa: 2, ot_adacayi: 1 }, 20], ["yemek_sis", 2, 7, { yaban_eti: 3, ot_papatya: 1 }, 120], ["yemek_yahni", 2, 16, { yaban_eti: 4, ot_kan: 2 }, 320], ["yemek_borek", 2, 27, { yaban_eti: 4, ot_sis: 2, ot_papatya: 2 }, 700], ["yemek_kral", 1, 40, { yaban_eti: 10, ot_kor: 3, ot_golge: 2 }, 3800],
  ],
};
/* Yeni yemek ve iksirler: [ad, nadirlik, fiyat, etki]; guc: set.js'teki güçlerle toplanır */
const YENI = {
  yemek_corba: ["Ot Çorbası", "common", 60, { dk: 20, can: 0.03, yazi: "can +%3" }],
  yemek_sis: ["Yaban Şişi", "common", 150, { dk: 20, sal: 0.03, yazi: "saldırı +%3" }],
  yemek_yahni: ["Avcı Yahnisi", "rare", 420, { dk: 25, can: 0.05, sav: 0.05, yazi: "can +%5, savunma +%5" }],
  yemek_borek: ["Yol Böreği", "epic", 900, { dk: 30, xp: 0.08, can: 0.03, yazi: "deneyim +%8, can +%3" }],
  yemek_kral: ["Kral Sofrası", "legendary", 5200, { dk: 60, can: 0.06, sal: 0.05, sav: 0.06, xp: 0.05, yazi: "can +%6, savunma +%6, saldırı +%5, deneyim +%5" }],
  iksir_guc: ["Güç İksiri", "common", 200, { dk: 15, sal: 0.04, iksir: true, yazi: "saldırı +%4" }],
  iksir_tas: ["Taş Deri İksiri", "rare", 320, { dk: 15, sav: 0.1, iksir: true, yazi: "savunma +%10" }],
  iksir_av: ["Av İksiri", "rare", 480, { dk: 15, krit: 0.03, iksir: true, guc: { Yar: 5 }, yazi: "kritik +%3, yaratıklara güç +%5" }],
  iksir_ruzgar: ["Rüzgâr İksiri", "rare", 700, { dk: 15, iksir: true, guc: { Cool: 5, Dodge: 2 }, yazi: "yetenek hızı +%5, kaçınma +%2" }],
  iksir_sans: ["Talih İksiri", "epic", 1000, { dk: 30, altin: 0.2, iksir: true, guc: { Yar: 3 }, yazi: "yaratıklardan altın +%20, yaratıklara güç +%3" }],
  iksir_yasam: ["Yaşam İksiri", "epic", 1700, { dk: 20, can: 0.1, iksir: true, guc: { Leech: 1 }, yazi: "can +%10, can çalma +%1" }],
  iksir_ejder: ["Ejder İksiri", "legendary", 4600, { dk: 40, sal: 0.07, can: 0.05, krit: 0.02, iksir: true, guc: { Pat: 5 }, yazi: "saldırı +%7, can +%5, kritik +%2, bosslara güç +%5" }],
};
for (const id in YENI) YEMEK[id] = YENI[id][3];
/** set.js toplarken çağırır: içilen iksirin ek güçleri */
window.eldoria.$iksirGuc = (c) => { const g = c.$iksir && YEMEK[c.$iksir.id]?.guc; return g ?? null; };

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  yaz("items", [
    ...oku("items"),
    ...OT.map(([id, name, sv, rarity, price, , desc]) => keseye({ id, name, rarity, price, icon: id, desc: `${desc} Bitki toplama ${sv}.` })),
    keseye({ id: YABAN[0], name: YABAN[1], rarity: YABAN[2], price: YABAN[3], icon: YABAN[0], desc: YABAN[4] }),
    ...Object.entries(YENI).map(([id, [name, rarity, price, y]]) => ({ id, name, type: "consumable", level: 1, rarity, price, icon: id, desc: `${y.dk} dakika: ${y.yazi}.`, stack: 20 })),
  ]);
  yaz("monsters", oku("monsters").map((m) => (ETLI[m.model] && !(m.faction >= 0) ? { ...m, drops: [...(m.drops ?? []), { item: YABAN[0], chance: ETLI[m.model], min: 1, max: m.boss ? 4 : 2 }] } : m)));
};
KAYNAK.unshift([/^ot_/, "Bölgelerde toplanır (Bitki Toplama)"], [/^cevher_(kor|ejder)$/, "Yüksek bölgelerin damarları"], [/^yaban_eti$/, "Domuz, ayı, kurt ve kertenkele"], [/^yemek_(corba|sis|yahni|borek|kral)$/, "Meslekler, Yemek Üretimi"], [/^iksir_(guc|tas|av|ruzgar|sans|yasam|ejder)$/, "Meslekler, İksir Üretimi"]);

/* ================================================================ Kayıt ve tecrübe */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).ms;
    if (o) { const m = {}; for (const k of "bszmyiftud") if (o[k] > 0) m[k] = tam(o[k], 0, 1e7); c.Ek.ms = m; }
  } catch {}
  return c;
});
W.MeslekXp = function (p, m, n) {
  const c = p.C, e = (c.Ek.ms ??= {}), k = ANAHTAR[m], once = mesSv(c, m);
  e[k] = Math.min(1e7, (e[k] ?? 0) + Math.max(1, Math.round(n)));
  const sv = mesSv(c, m);
  if (sv > once) this.Emit(olay({ T: "msl", S: m, N: sv, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "msl" || t === "mur" || t === "otl");

/* ================================================================ Ot toplama */
export const otYakin = (pos, pay = 2.7) => {
  const d = diyar(pos)?.id;
  let en = -1, eu = pay;
  if (d && OTLAK[d]) for (let i = 0; i < OTLAR.length; i++) { const o = OTLAR[i]; if (o.d !== d) continue; const u = Math.hypot(o.x - pos.X, o.z - pos.Z); if (u < eu) (eu = u), (en = i); }
  return en;
};
/** Toplamaya başlarken: eğilme hareketi ve yaprak hışırtısı */
KOMUT.otv = function (p, k) {
  const o = OTLAR[k.N];
  if (!o || p.Binek || this.Time < p.CombatUntil || Math.hypot(o.x - p.Pos.X, o.z - p.Pos.Z) > 4) return;
  this.Face(p, V(o.x, o.z));
  p.Play(3, this.Time + 1.3);
};
/** N: ot yeri */
KOMUT.otl = function (p, k) {
  const o = OTLAR[k.N], c = p.C, t = o && OT[o.t], m = (p.$otm ??= new Map());
  if (!o || p.Binek || Math.hypot(o.x - p.Pos.X, o.z - p.Pos.Z) > 4 || this.Time < (p.$otb ?? 0) || (m.get(k.N) ?? 0) > this.Time) return;
  const sv = mesSv(c, "bitki"), f = sv - t[2];
  if (f < 0) return this.Fail(p, `${t[1]} için bitki toplama ${t[2]}. seviye gerekir.`);
  p.$otb = this.Time + 1;
  m.set(k.N, this.Time + OT_DOLAR);
  const n = 1 + Math.floor(f / 15) + (this.rng.Chance(Math.min(0.8, 0.3 + f * 0.02)) ? 1 : 0), e = (c.Ek.ms ??= {});
  e.t = Math.min(1e7, (e.t ?? 0) + n);
  this.Ver(p, t[0], n);
  if (OT[o.t + 1] && this.rng.Chance(0.04 + f * 0.001)) this.Ver(p, OT[o.t + 1][0], 1);
  this.MeslekXp(p, "bitki", 5 + t[2] * 2.2);
  this.GainXp(p, Math.round(5 + c.Level * 1.8));
  p.Touch();
  this.Emit(olay({ T: "otl", N: k.N, Dur: OT_DOLAR, X: o.x, Z: o.z, OnlyFor: p.Id }));
};

/* ================================================================ Tarifler */
const kat = (n, k) => Math.max(1, Math.round(n * k));
/** Mesleğin tarifleri. Eşya: { esya, def, k kademe }, ötekiler: { id, n } */
export const tarifler = (veri, c, m) => {
  const l = [];
  for (const [ek, ck, a, b, xk] of PARCALAR[m] ?? [])
    TIER.forEach((t, i) => {
      const def = kendi(veri, c, t, ek);
      if (!def) return;
      const al = [[t[3], kat(t[4], ck)], [a[0], kat(2 + i * 0.8, a[1])]];
      if (i >= b[1]) al.push([b[0], 1 + Math.floor((i - b[1]) / 2)]);
      if (i >= 5) al.push([OZ4[(i + ek.length) % 4], 1 + Math.floor((i - 5) / 2)]);
      l.push({ m, esya: true, def, k: i, sv: t[2], al, altin: Math.round((def.Price * 0.4) / 10) * 10, xp: (18 + 6 * t[2]) * xk, no: l.length });
    });
  for (const [id, n, sv, mal, altin] of TARIF[m] ?? []) {
    const ruh = /^ruh:(\d)$/.exec(id);
    l.push({ m, id, n, sv, al: Object.entries(mal), altin, xp: (12 + 4 * sv) * (m === "simya" ? 1 : 0.9), ruh: ruh ? +ruh[1] : 0, def: veri.Item(ruh ? `ruh_alp_${ruh[1]}` : id), no: l.length });
  }
  return l;
};
export const malVar = (c, r, n = 1) => c.Gold >= r.altin * n && r.al.every(([id, a]) => c.CountOf(id) >= a * n);
/** Nadirlik şansı: [Nadir, Destansı] yüzdeleri. Seviyen tarifi geçtikçe artar */
export const kaliteSans = (sv, gerek) => { const f = Math.max(0, sv - gerek); return [Math.min(68, 26 + f * 1.1), Math.min(22, 3 + f * 0.42)]; };
const tecrubeKat = (sv, gerek) => (sv - gerek > 20 ? 0.2 : sv - gerek > 12 ? 0.5 : 1);
/** S: "meslek:tarif", N: kaç kez */
KOMUT.mur = function (p, k) {
  const [m, i] = String(k.S).split(":"), c = p.C;
  if (!Object.hasOwn(ANAHTAR, m) || m === "bitki") return;
  const r = tarifler(this.Data, c, m)[+i], sv = mesSv(c, m);
  if (!r) return;
  if (!this.Zone.InSafeZone(p.Pos)) return this.Fail(p, "Üretim başkentteki atölyelerde yapılır.");
  if (sv < r.sv) return this.Fail(p, `Bu tarif için ${MESLEK.find((x) => x.id === m).ad.toLocaleLowerCase("tr")} ${r.sv}. seviye gerekir.`);
  let ok = 0, son = null, en = 0;
  for (let q = 0; q < tam(k.N, 1, r.esya ? 1 : 20); q++) {
    if (!malVar(c, r)) break;
    if (r.esya ? c.Bag.every(Boolean) : !r.ruh && !c.CanAdd(r.def, r.n)) { if (!ok) return this.Fail(p, "Çantanda yer aç."); break; }
    c.Gold -= r.altin;
    for (const [id, a] of r.al) c.RemoveItem(id, a);
    if (r.esya) {
      const [n1, n2] = kaliteSans(sv, r.sv), z = this.rng.Range(0, 100), no = z < n2 ? 2 : z < n2 + n1 ? 1 : 0;
      const s = new E.ItemStack().$ctor(nitelikli(this.Data, r.def, no), 1, this.rng.Chance(0.05 + (sv - r.sv) * 0.004) ? 2 : this.rng.Chance(0.2) ? 1 : 0);
      if (s.Def.Level >= 6 && no) s.Ef = this.EfsunAt(no + (this.rng.Chance(no === 2 ? 0.45 : 0.2) ? 1 : 0), [], p);
      c.Bag[c.Bag.findIndex((x) => x == null)] = s;
      const e = (c.Ek.ms ??= {});
      e.u = (e.u ?? 0) + 1;
      if (no === 2) e.d = (e.d ?? 0) + 1;
      (son = s), (en = no);
    } else this.Ver(p, r.ruh ? this.RuhAt(r.ruh) : r.id, r.n);
    this.MeslekXp(p, m, r.xp * tecrubeKat(sv, r.sv));
    ok++;
  }
  if (!ok) return this.Fail(p, c.Gold < r.altin ? "Altının yetmiyor." : "Malzemen eksik.");
  p.Touch();
  this.Emit(olay({ T: "mur", S: son ? son.Def.Id : r.ruh ? "" : r.id, N: ok * (r.n ?? 1), Flag: son ? en + 1 : 0, Id: son?.Plus ?? 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/* Balık yemekleri aşçılığa, Ejder Taşı işleri simyaya da tecrübe verir */
yontem(E.World, "Emit", function (eski, o) {
  if (o.T === "ure" && o.Flag === 1 && o.OnlyFor) { const p = this.FindPlayer(o.OnlyFor); if (p) this.MeslekXp(p, "yemek", 14 * Math.max(1, o.N)); }
  return eski(o);
});
for (const [ad, xp] of [["smc", 20], ["smt", 14], ["smb", 26], ["sme", 34]]) {
  const eski = KOMUT[ad];
  if (eski) KOMUT[ad] = function (p, k) { const once = JSON.stringify(p.C.Ek.sm ?? 0); eski.call(this, p, k); if (JSON.stringify(p.C.Ek.sm ?? 0) !== once) this.MeslekXp(p, "simya", xp); };
}

/* ================================================================ Dünya: otların görünüşü */
const G = { l: new Map(), son: 0, d: null };
const otSil = (i) => { const g = G.l.get(i); if (g) U.Object.Destroy(g); G.l.delete(i); };
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const n = U.Time.unscaledTime;
  if (n < G.son && n > G.son - 3) return;
  G.son = n + 0.4;
  const s = this.session, p = s.SelfPos, d = diyar(p)?.id ?? null, h = this.hud;
  if (G.w !== this) { G.l.clear(); G.w = this; }
  const gor = new Set();
  if (d && OTLAK[d] && !h?.$sinama)
    for (let i = 0; i < OTLAR.length; i++) {
      const o = OTLAR[i];
      if (o.d !== d) continue;
      const u = Math.hypot(o.x - p.X, o.z - p.Z);
      if (u > 85 || (h?.$otm?.get(i) ?? 0) > n) continue;
      const ad = OT[o.t][5], md = assets.models[ad];
      if (!md || md.$yok) continue;
      gor.add(i);
      if (!G.l.has(i)) {
        const g = assets.spawn(ad, this.transform), olc = 1.5 + ((i * 37) % 7) * 0.05;
        g.transform.position = new U.Vector3(o.x, s.Data.Zone.Height(o.x, o.z) - 0.02, o.z);
        g.transform.rotation = U.Quaternion.Euler(0, (i * 77) % 360, 0);
        g.transform.localScale = new U.Vector3(olc, olc, olc);
        E.Art.Paint(g.GetComponentsInChildren(U.Renderer), s.Self.Faction.Index);
        G.l.set(i, g);
      }
      if (u < 26 && mesSv(s.Self, "bitki") >= OT[o.t][2]) this.fx.Rise(new U.Vector3(o.x + (Math.random() - 0.5) * 0.7, s.Data.Zone.Height(o.x, o.z) + 0.5, o.z + (Math.random() - 0.5) * 0.7), new U.Color(0.75, 1, 0.6), 0.16, 0.5, 1.3);
    }
  for (const i of [...G.l.keys()]) if (!gor.has(i)) otSil(i);
});
yontem(E.WorldRenderer, "End", function (eski) { for (const i of [...G.l.keys()]) otSil(i); eski(); });
const MES = (id) => MESLEK.find((x) => x.id === id);
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  const h = this.hud;
  if (o.T === "otl") {
    (h.$otm ??= new Map()).set(o.N, U.Time.unscaledTime + o.Dur);
    G.son = 0;
    const y = this.fx.Ground(V(o.X, o.Z));
    this.fx.Sparks(U.Vector3.op_Addition(y, U.Vector3.up), new U.Color(0.6, 1, 0.45), 10, 1.8);
    this.sound.Play("loot", 0.6, 0, 1.45);
    return;
  }
  if (o.T === "msl") {
    const m = MES(o.S), yeni = o.N % 10 === 1 && o.N > 1;
    if (!m) return;
    this.sound.Play(yeni ? "levelup" : "quest", yeni ? 0.95 : 0.6, 0, 1.1);
    if (yeni) this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(1, 0.8, 0.4)), h.Banner(`${m.ad}: ${RUTBE_AD[rutbeNo(o.N)]}`, `${o.N}. seviyeye çıktın`, 3);
    else h.Toast(`${m.ad} ${o.N}. seviye`, true);
    return;
  }
  if (o.T === "mur") {
    const d = o.S ? this.session.Data.Item(o.S) : null;
    this.sound.Play(o.Flag ? "anvil" : "buff", 0.85, 0, o.Flag ? 1 : 1.2);
    if (o.Flag >= 2) h.Banner(`${NADIRLIK[o.Flag - 1]}: ${d.Name}${o.Id ? ` +${o.Id}` : ""}`, "Elinden iyi bir iş çıktı", 2.6), o.Flag === 3 && this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(0.75, 0.5, 1));
    else h.Toast(d ? `${o.N > 1 ? o.N + " " : ""}${d.Name}${o.Id ? ` +${o.Id}` : ""} üretildi` : "Ruh taşı üretildi", true);
    return;
  }
  eski(o);
});

/* ================================================================ Ekran: topla düğmesi */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const b = adli(Btn("", "interact olta topla hidden", () => this.$otBasla()), "topla");
  b.Add(Icon("orak", "interact-icon"));
  b.Add(adli(Text("Topla", "interact-text"), "topla-yazi"));
  kok.Q("interact").el.after(b.el);
  this.$topla = { b, yazi: b.Q("topla-yazi") };
  return this;
});
yontem(E.Hud, "Begin", function (eski, s) { this.$otIs = null; this.$otm = new Map(); eski(s); });
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const n = U.Time.unscaledTime, is = this.$otIs, T = this.$topla;
  if (is) {
    if (s.Latest.Dead || s.Latest.InCombat || E.Vec2.Distance(s.SelfPos, is.yer) > 0.7 || oyun().Panels.Open) this.$otIs = null;
    else if (n >= is.son) { this.$otIs = null; s.Request("otl", 0, is.i, ""); }
  }
  const i = s.Latest.Dead || this.$kazi || this.$balik || this.$sinama || window.eldoria.havada?.(s) || s.Latest.InCombat ? -1 : otYakin(s.SelfPos);
  const gor = i >= 0 && !oyun().interactKind && !((this.$otm?.get(i) ?? 0) > n);
  Show(T.b, gor);
  if (!gor) return;
  T.i = i;
  const t = OT[OTLAR[i].t], y = this.$otIs ? `${t[1]} toplanıyor` : mesSv(s.Self, "bitki") < t[2] ? `${t[1]}: bitki toplama ${t[2]}` : `${t[1]} topla`;
  if (T.yazi.text !== y) T.yazi.text = y;
  T.b.EnableInClassList("sonuk", mesSv(s.Self, "bitki") < t[2]);
  T.b.el.style.setProperty("--d", this.$otIs ? `${Math.round(100 * (1 - (this.$otIs.son - n) / 1.3))}%` : "0%");
});
/* Küçük haritada toplanabilir otlar yeşil nokta */
yontem(E.Hud, "Map", function (eski, s, ...a) {
  eski(s, ...a);
  const n = U.Time.unscaledTime, R = (this.$otR ??= { t: 0, l: [] });
  if (n < R.t && n > R.t - 3) return;
  R.t = n + 0.3;
  const p = s.SelfPos, d = this.$sinama ? null : diyar(p)?.id, l = [], kap = this.mapDots?.el;
  if (!kap) return;
  if (d && OTLAK[d]) {
    const sv = mesSv(s.Self, "bitki");
    OTLAR.forEach((o, i) => { if (o.d !== d || sv < OT[o.t][2] || (this.$otm?.get(i) ?? 0) > n) return; const x = (o.x - p.X) * 1.35, z = (p.Z - o.z) * 1.35, u = Math.hypot(x, z); if (u < 40) l.push([x, z]); });
  }
  for (let i = 0; i < 5; i++) {
    let e = R.l[i];
    if (!e) { if (!l[i]) continue; e = R.l[i] = el("i", "ms-iz"); }
    if (e.parentNode !== kap) kap.append(e);
    e.style.cssText = l[i] ? `display:block;left:${(44 + l[i][0]).toFixed(1)}px;top:${(44 + l[i][1]).toFixed(1)}px` : "display:none";
  }
});
E.Hud.prototype.$otBasla = function () {
  const o = oyun(), s = o.Session, i = this.$topla.i;
  if (this.$otIs || !s || !(i >= 0)) return;
  const t = OT[OTLAR[i].t];
  if (mesSv(s.Self, "bitki") < t[2]) return this.Toast(`Bitki toplama ${t[2]}. seviye gerekir`, false);
  o.StopRoute();
  if (s.Latest.Mounted ?? s.Player?.Binek) s.Request("bin", 0, 1, "");
  s.Request("otv", 0, i, "");
  this.$otIs = { i, son: U.Time.unscaledTime + 1.3, yer: s.SelfPos.$c() };
};

/* ================================================================ Pencereler */
const cubuk = (n, t) => { const b = el("div", "gel-cubuk"); b.innerHTML = `<i style="width:${Math.min(100, (n / Math.max(1, t)) * 100).toFixed(1)}%"></i>`; return b; };
const bolgeAd = (id) => DIYARLAR.find((d) => d.id === id)?.ad ?? "";
const acik = (P) => P.s.Data.Zone.InSafeZone(P.s.SelfPos);
/** Yapabileceği yeni bir iş var mı? (menüdeki işaret) */
const yapilir = (veri, c, m) => { const sv = mesSv(c, m); return tarifler(veri, c, m).filter((r) => sv >= r.sv && malVar(c, r)).length; };
PENCERE.meslek = function () {
  const c = this.s.Self, B = this.body.el, D = this.s.Data;
  this.title.text = "Meslekler";
  this.note.text = `${sayi(MESLEK.reduce((a, m) => a + mesSv(c, m.id), 0))} toplam seviye`;
  ["Toplama", "Eşya üretimi", "Simya, iksir ve yemek"].forEach((ad, i) => {
    this.body.Add(Text(ad, "section" + (i ? "" : " first")));
    for (const m of MESLEK.filter((x) => x.tur === i)) {
      const sv = mesSv(c, m.id), [x, y] = mesPay(c, m.id), n = i ? yapilir(D, c, m.id) : 0;
      const d = el("button", "ms-kart", Icon(m.ikon, "ms-ikon").el, el("div", "ms-ic", el("div", "ms-ust", el("b", "", m.ad), el("em", "", `${sv}/${mesEn(m.id)}`)), cubuk(x, y), el("span", "", `${m.id === "balik" ? "" : RUTBE_AD[rutbeNo(sv)] + " · "}${n ? `${n} tarif hazır` : m.soz}`)));
      d.type = "button";
      d.addEventListener("click", () => (m.id === "balik" ? this.Go("balikcilik") : ((this.$ms = m.id), (this.$msk = null), this.Go("meslek1"))));
      B.append(d);
    }
  });
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
const git = (P, x, z) => (P.Close(), oyun().WalkTo(V(x, z), 0));
/** Malzeme şeridi: simge, sende/gereken */
const malSerit = (P, c, r) => {
  const s = el("div", "ms-mal"), D = P.s.Data;
  for (const [id, n] of r.al) { const v = c.CountOf(id), d = D.Item(id), e = el("i", v >= n ? "on" : "", Icon(d.Icon, "ms-mi").el, el("small", "", `${v > 999 ? "999+" : v}/${n}`)); e.title = d.Name; e.addEventListener("click", (o) => (o.stopPropagation(), oyun().Hud.Toast(`${d.Name}: ${KAYNAK.find(([k]) => k.test(id))?.[1] ?? "Yaratıklar"}`, true))); s.append(e); }
  if (r.altin) s.append(el("i", c.Gold >= r.altin ? "on para" : "para", el("small", "", `${sayi(r.altin)} altın`)));
  return s;
};
const TUR_KISA = { silah: "Silah", silah_b: "Öteki silah", ikinci: "İkinci ekipman" };
PENCERE.meslek1 = function () {
  const c = this.s.Self, m = MES(this.$ms) ?? MESLEK[1], D = this.s.Data, B = this.body.el, sv = mesSv(c, m.id), [x, y] = mesPay(c, m.id), ben = this.s.SelfPos;
  this.title.text = m.ad;
  this.note.text = `${RUTBE_AD[rutbeNo(sv)]} · ${sv}/${mesEn(m.id)}`;
  B.append(el("div", "ms-bas", Icon(m.ikon, "ms-buyuk").el, el("div", "ms-ic", el("span", "", m.soz), cubuk(x, y), el("small", "", sv >= mesEn(m.id) ? "En üst seviyedesin" : `${sayi(x)} / ${sayi(y)} tecrübe`))));
  if (m.id === "maden") {
    this.body.Add(Text("Cevherler", "section"));
    for (const q of CEVHER) this.body.Add(this.Row(D.Item(q.id), `${D.Item(q.id).Name} ×${c.CountOf(q.id)}`, sv >= q.sv ? D.Item(q.id).Desc : `Madencilik ${q.sv}. seviyede kazılır`, Text(sv >= q.sv ? "" : `Sv ${q.sv}`, "text muted")));
    this.foot.Add(Btn("Yakındaki damarlar", "btn", () => this.Go("maden")));
  } else if (m.id === "bitki") {
    const h = oyun().Hud, n0 = U.Time.unscaledTime, yakin = OTLAR.map((o, i) => ({ o, i, u: Math.hypot(o.x - ben.X, o.z - ben.Z) })).filter((q) => q.u < 330 && diyar(ben)?.id === q.o.d && !((h.$otm?.get(q.i) ?? 0) > n0) && sv >= OT[q.o.t][2]).sort((a, b) => a.u - b.u).slice(0, 4);
    if (yakin.length) this.body.Add(Text("Yakınındaki otlar", "section"));
    for (const { o, u } of yakin) this.body.Add(this.Row(D.Item(OT[o.t][0]), OT[o.t][1], `${Math.round(u)} m ötede`, Btn("Git", "btn small primary", () => git(this, o.x + 1, o.z + 1))));
    this.body.Add(Text("Bütün otlar", "section"));
    OT.forEach(([id, ad, gerek], t) => {
      const yer = Object.entries(OTLAK).filter(([k, l]) => l.includes(t) && !(DIYARLAR.find((d) => d.id === k)?.k && DIYARLAR.find((d) => d.id === k).k !== c.Faction.Index)).map(([k]) => bolgeAd(k));
      this.body.Add(this.Row(D.Item(id), `${ad} ×${c.CountOf(id)}`, (sv >= gerek ? "" : `${gerek}. seviyede toplanır. `) + yer.slice(0, 4).join(", "), Text(`Sv ${gerek}`, sv >= gerek ? "text gold" : "text muted")));
    });
    this.body.Add(Text(`Toplanan yer üç dakikada yeniden biter. Şimdiye kadar ${sayi(c.Ek.ms?.t ?? 0)} ot topladın.`, "text muted"));
  } else {
    const hep = tarifler(D, c, m.id), ok = acik(this), esya = hep.filter((r) => r.esya);
    if (!ok) this.body.Add(Text("Üretim başkentteki atölyelerde yapılır. Tarifleri buradan inceleyebilirsin.", "text gold"));
    let l = hep;
    if (esya.length) {
      const en = TIER.reduce((a, t, i) => (t[2] <= sv && (esya.find((r) => r.k === i)?.def.Level ?? 99) <= c.Level + 5 ? i : a), 0), k = this.$msk ?? en, diger = hep.filter((r) => !r.esya), g = el("div", "ms-kademe");
      TIER.forEach((t, i) => { const b = el("button", (i === k ? "on " : "") + (t[2] <= sv ? "" : "kapali"), el("b", "", `Sv ${esya.find((r) => r.k === i)?.def.Level ?? ""}`), el("small", "", t[2] <= sv ? "açık" : `ustalık ${t[2]}`)); b.type = "button"; b.addEventListener("click", () => ((this.$msk = i), this.Rebuild())); g.append(b); });
      if (diger.length) { const b = el("button", k === -1 ? "on" : "", el("b", "", "Ruh"), el("small", "", "taşları")); b.type = "button"; b.addEventListener("click", () => ((this.$msk = -1), this.Rebuild())); g.append(b); }
      B.append(g);
      setTimeout(() => { const o = g.querySelector(".on"); if (o) g.scrollLeft = o.offsetLeft - g.clientWidth / 2 + o.offsetWidth / 2; }, 0);
      l = k === -1 ? diger : esya.filter((r) => r.k === k);
      const [n1, n2] = kaliteSans(sv, TIER[Math.max(0, k)][2]);
      if (k >= 0 && TIER[k][2] <= sv) this.body.Add(Text(`Nadirlik: %${Math.round(100 - n1 - n2)} Sıradan, %${Math.round(n1)} Nadir, %${Math.round(n2)} Destansı. Ustalığın arttıkça iyileşir.`, "text muted"));
    }
    for (const r of l) {
      const var_ = malVar(c, r), ac = sv >= r.sv, d = r.def, b = Btn("Üret", "btn small" + (ac && var_ && ok ? " primary" : ""), () => this.s.Request("mur", 0, 1, `${m.id}:${r.no}`));
      b.SetEnabled(ac && var_ && ok);
      const y_ = YEMEK[r.id], alt = r.esya ? `${d.Level}. seviye${d.Atk ? ` · saldırı ${sayi(d.Atk)}` : ""}${d.Def ? ` · savunma ${sayi(d.Def)}` : ""}${d.Hp ? ` · can ${sayi(d.Hp)}` : ""}` : r.ruh ? "Rastgele bir ruh taşı" : y_ ? `${y_.dk} dk: ${y_.yazi}` : d.Desc;
      const k = el("div", "ms-tarif" + (ac ? "" : " kapali"), el("div", "ms-tu", Icon(d.Icon, "ms-ti").el, el("div", "ms-ic", el("b", "", (r.n > 1 ? `${r.n} ` : "") + (r.ruh ? ["", "Çatlak", "Parlak", "Kusursuz"][r.ruh] + " ruh taşı" : d.Name)), el("span", "", ac ? alt : `${m.ad} ${r.sv}. seviyede açılır`))), malSerit(this, c, r));
      k.querySelector(".ms-tu").append(el("div", "ms-dg", b.el));
      if (!r.esya && ac && ok && malVar(c, r, 5)) { const b5 = Btn("5 kez", "btn small ms-bes", () => this.s.Request("mur", 0, 5, `${m.id}:${r.no}`)); k.querySelector(".ms-mal").append(b5.el); }
      B.append(k);
    }
    if (m.id === "yemek") this.foot.Add(Btn("Balık yemekleri", "btn", () => ((this.$bkSekme = 2), this.Go("balikcilik"))));
    if (m.id === "simya") this.foot.Add(Btn("Ejder Taşı", "btn", () => this.Go("simya")));
  }
  this.foot.Add(Btn("Meslekler", "btn", () => this.Go("meslek")));
};
/* Kesede otlar ve et de görünür */
const eskiKese = PENCERE.kese;
PENCERE.kese = function () {
  eskiKese.call(this);
  const c = this.s.Self, l = [...OT.map((o) => o[0]), YABAN[0]].filter((id) => c.CountOf(id));
  if (!l.length) return;
  this.body.Add(Text("Otlar ve et", "section"));
  for (const id of l) { const d = this.s.Data.Item(id); this.body.Add(this.Row(d, `${d.Name} ×${sayi(c.CountOf(id))}`, d.Desc, Btn(`Sat (${sayi(Math.max(1, Math.floor(d.Price * 0.35)))})`, "btn small", () => this.s.Request("kst", 0, 1, id)))); }
};
/* Başarımlar: sıra kayıtta durur, yenisi hep sona eklenir (en çok 90) */
BASARIM.push(
  ...BASARIM_34,
  ["Toprağın Dostu", "300 ot topla", "orak", (c) => c.Ek.ms?.t ?? 0, 300, 6000, 6, "Otacı"],
  ["İlk Eser", "Bir eşya üret", "ors", (c) => c.Ek.ms?.u ?? 0, 1, 500, 2],
  ["Elinin Emeği", "100 eşya üret", "ors", (c) => c.Ek.ms?.u ?? 0, 100, 30000, 15, "Zanaatkâr"],
  ["Destan Döven", "25 Destansı eşya üret", "k60_kolye", (c) => c.Ek.ms?.d ?? 0, 25, 50000, 20, "Destan Döven"],
  ["Pir", "Bir meslekte 41. seviyeye ulaş", "kupa", (c) => Math.max(...MESLEK.filter((m) => m.id !== "balik").map((m) => mesSv(c, m.id))), 41, 60000, 20, "Pir"],
  ["Dokuz Hüner", "Dokuz mesleği de 10. seviyeye çıkar", "simya", (c) => MESLEK.filter((m) => mesSv(c, m.id) >= 10).length, 9, 25000, 15, "Bin Hünerli"],
  ["Takım Ruhu", "Bir takımın dokuz parçasını kuşan", "k80_zirh", (c) => Math.max(0, ...takimSay(c).values()), 9, 20000, 12, "Kuşanmış"],
  ["Bin Yıllık Uyku", "Kadim bir eşya uyandır", "ef_kolye", (c) => kadimSay(c), 1, 150000, 30, "Kadimin Sahibi"],
  ["Seyis", "Bineğini 30. seviyeye çıkar", "at", (c) => window.eldoria.$bnk.sv(c.Ek.be ?? 0), 30, 20000, 12, "Süvari"],
  ["Can Yoldaşı", "Yoldaşını 50. seviyeye çıkar", "yoldas", (c) => c.Ek.pt?.l ?? 0, 50, 120000, 25, "Can Yoldaşı"],
  ["Pazarın Ağası", "Pazarda 500.000 altınlık satış yap", "pazar", (c) => c.Ek.pz?.t[1] ?? 0, 500000, 25000, 12, "Pazarın Ağası"],
);
MENU_EK.push(["orak", "Meslekler", "meslek", (c) => { const v = oyun()?.Session; return !!v?.Data.Zone.InSafeZone(v.SelfPos) && ["silah", "zirh", "mucevher"].some((m) => { const sv = mesSv(c, m); return tarifler(v.Data, c, m).some((r) => r.esya && sv >= r.sv && r.def.Level > c.Level - 8 && r.def.Level <= c.Level && malVar(c, r)); }); }]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.interact.topla { background-image: linear-gradient(90deg, rgba(120,190,70,.55) var(--d, 0%), transparent var(--d, 0%)); }
.ms-iz { position: absolute; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: #9cf06a; box-shadow: 0 0 0 1px #12200a; pointer-events: none; }
.ms-kart { display: flex; align-items: center; gap: 11px; width: 100%; margin: 0 0 7px; padding: 8px 11px 9px 9px; text-align: left; color: #cdbfa8; background: linear-gradient(100deg, rgba(58,38,22,.75), rgba(18,13,14,.85)); border: 1px solid #4c3823; font: 15px/1.25 'AlegreyaSans-Medium'; }
.ms-kart:active { border-color: #d8a24a; }
.ms-ikon { width: 46px; height: 46px; flex: 0 0 46px; }
.ms-ic { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.ms-ic b { font: 17px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe2ab; }
.ms-ic span { font-size: 14px; color: #a89a86; }
.ms-ust { display: flex; justify-content: space-between; align-items: baseline; }
.ms-ust em { font: normal 15px 'AlegreyaSans-ExtraBold'; color: #e8b45a; }
.ms-bas { display: flex; align-items: center; gap: 13px; margin: 0 0 10px; }
.ms-bas span { font-size: 15.5px; color: #d5c6ad; }
.ms-bas small { font-size: 13.5px; color: #9c8f7c; }
.ms-buyuk { width: 62px; height: 62px; flex: 0 0 62px; }
.ms-kademe { display: flex; gap: 6px; overflow-x: auto; margin: 2px 0 10px; padding-bottom: 3px; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
.ms-kademe::-webkit-scrollbar { display: none; }
.ms-kademe button { flex: 0 0 62px; min-height: 46px; padding: 4px 2px; border: 1px solid #4c3823; background: #1a1314; color: #cdbfa8; font: 13px/1.15 'AlegreyaSans-Medium'; }
.ms-kademe b { display: block; font: 15px/1.2 'AlegreyaSans-ExtraBold'; color: #f2dfb8; }
.ms-kademe small { font-size: 12.5px; }
.ms-kademe .on { border-color: #e0ab52; background: linear-gradient(180deg, #5a3c1c, #2a1c12); }
.ms-kademe .kapali { opacity: .55; }
.ms-tarif { margin: 0 0 8px; padding: 9px 10px; background: rgba(20,14,15,.8); border: 1px solid #43321f; }
.ms-tarif.kapali { opacity: .55; }
.ms-tu { display: flex; align-items: center; gap: 10px; }
.ms-ti { width: 44px; height: 44px; flex: 0 0 44px; }
.ms-dg { flex: 0 0 auto; }
.ms-bes { margin: 0 0 0 auto; }
.ms-mal { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 7px; }
.ms-mal i { display: flex; align-items: center; gap: 4px; padding: 2px 7px 2px 3px; font-style: normal; color: #d08a72; border: 1px solid #4a2a22; background: #160f10; }
.ms-mal .on { color: #b9dc9a; border-color: #37482a; }
.ms-mal .para { padding: 3px 8px; } .ms-mal .para.on { color: #ffd88a; border-color: #5a4422; }
.ms-mal small { font: 14px/1.2 'AlegreyaSans-ExtraBold'; }
.ms-mi { width: 24px; height: 24px; }
` }));
