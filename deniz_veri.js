// ELDORIA 1.17.0: deniz. Gemiler, balıklar, oltalar, eşyalar ve kayıt. Yer ve görünüş deniz_yer.js'te, sefer deniz.js'te, olta olta.js'te.
import { sar, tam } from "./yenilikler.js";
import { KAYNAK } from "./yasam.js";
const { E } = window.eldoria;
export const LIMAN = { x: 1200, z: -600, su: -1.3 };
export const DENIZ = { x: 1200, z: -1200 };

/* ---------- Gemiler: ölçüler tools/gemi_model.py ile aynıdır ---------- */
const G = (id, ad, kisi, L, B, hd, dr, kup, o) => ({ id, ad, kisi, model: id === "sandal" ? "sandal" : "gemi_" + id, L, B, hd, dr, kup, burun: 1, pay: 0.42, ...o });
export const GEMILER = [
  null,
  G("sandal", "Sandal", 2, 5.4, 1.86, 0.1, 0.34, 0.46, { burun: 0.85, pay: 0.3, z0: -1.55, z1: 1.55, engel: [], otur: true, yazi: "Kıyıdan uzaklaşmaz ama senindir" }),
  G("kucuk", "Küçük Gemi", 5, 11, 3.9, 0.95, 0.7, 0.62, { z0: -4.2, z1: 4.3, engel: [[0, 0.7, 0.42], [0.55, 0.1, 0.3]], yazi: "Mercan kayalığına kadar gider" }),
  G("orta", "Orta Boy Gemi", 7, 17, 5.4, 1.45, 0.9, 0.78, { z0: -7.2, z1: 6.9, engel: [[0, 0.9, 0.5], [0, -5, 0.32], [0, -6.3, 0.5], [0.72, 0.3, 0.42], [-0.75, 0.2, 0.55]], yazi: "Derin suların gemisi" }),
  G("buyuk", "Büyük Gemi", 10, 25, 7.2, 2, 1.1, 0.86, { z0: -7.7, z1: 10.4, engel: [[0, 5.6, 0.55], [0, -2.2, 0.6], [0, -7.2, 0.55], [0.85, -2.3, 0.85], [-0.95, -2, 0.75]], yazi: "Fırtına Burnu'na yelken açar" }),
  G("ortak", "Yakamoz", 25, 36, 9.4, 2.6, 1.3, 0.92, { z0: -11.6, z1: 15.2, engel: [[0, 9.6, 0.65], [0, -1.6, 0.7], [0, -11.1, 0.6], [0, 13, 0.85], [1.2, -1.7, 1.05], [-1.2, -2.1, 0.95], [-1, 10.6, 0.5], [1.2, 10.7, 0.65]], yazi: "Üç krallığın ortak gemisi" }),
];
export const ORTAK = 5;
const kis = (x) => Math.max(0, Math.min(1, x));
/** Gövdenin bir yanının genişliği: t boyuna -1..1, v omurgadan küpeşteye 0..1 */
export const yariEn = (g, t) => (g.B / 2) * (t > 0 ? Math.pow(kis(1 - Math.pow(kis(t), 2.5)), 0.6) : 1 - 0.3 * Math.pow(kis(-t), 2.2));
const seer = (g, t) => g.L * (0.04 * g.burun * kis(t) ** 2.4 + 0.022 * kis(-t) ** 2);
export const guverteYari = (g, z) => {
  const t = Math.max(-1, Math.min(1, z / (g.L / 2))), alt = -g.dr * (1 - 0.8 * kis(t) ** 3 - 0.35 * kis(-t) ** 3), ust = g.hd + g.kup + seer(g, t), v = kis((g.hd - alt) / (ust - alt));
  return yariEn(g, t) * Math.pow(v, 0.34 + 0.62 * kis(t) ** 2 + 0.1 * kis(-t) ** 2) * (1 - 0.055 * kis((v - 0.72) / 0.28) ** 1.4 * (1 - kis(t) ** 2));
};
/** Yürünen güverte: içeride eksi */
export const guvertede = (g, x, z, pay = 0) => z > g.z0 - 0.6 + pay && z < g.z1 + 0.6 - pay && Math.abs(x) < guverteYari(g, z) + 0.05 - pay;
/** Küpeşte boyunca olta yerleri: [x, z, yön] */
export const oltaYerleri = (g) => {
  if (g.$yer) return g.$yer;
  if (g.otur) return (g.$yer = [[0, -0.12, 90], [0, 1.36, 270]]);
  const l = [], n = Math.floor((g.z1 - g.z0 - 1.4) / 1.9);
  for (let i = 0; i <= n; i++) for (const s of [1, -1]) {
    const z = g.z0 + 0.9 + (i * (g.z1 - g.z0 - 2)) / n + (s > 0 ? 0 : 0.55), x = s * (guverteYari(g, z) - 0.62);
    if (!g.engel.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.5)) l.push([x, z, s > 0 ? 90 : 270]);
  }
  return (g.$yer = l);
};

/* ---------- Bölgeler ---------- */
export const BOLGELER = [
  { id: "kiyi", ad: "Kıyı Suları", gemi: 1, sv: 10, yazi: "Sakin deniz, küçük balık", olay: { suru: 4, enkaz: 3, korsan: 1 }, dalga: 0.16 },
  { id: "mercan", ad: "Mercan Kayalığı", gemi: 2, sv: 18, yazi: "Renkli sular, iri balıklar, kaçakçılar", olay: { suru: 4, enkaz: 3, korsan: 3, firtina: 1 }, dalga: 0.22 },
  { id: "derin", ad: "Derin Mavi", gemi: 3, sv: 30, yazi: "Orkinos ve kılıç balığı, korsan filosu", olay: { suru: 4, enkaz: 2, korsan: 4, firtina: 2, dev: 1 }, dalga: 0.34 },
  { id: "firtina", ad: "Fırtına Burnu", gemi: 4, sv: 45, yazi: "Köpekbalıkları ve dipteki kadim yaratık", olay: { suru: 3, enkaz: 2, korsan: 3, firtina: 4, dev: 3 }, dalga: 0.55 },
];
export const ROTA = { id: "acik", ad: "Kuzey Rotası", gemi: ORTAK, sv: 8, yazi: "Yakamoz'un yolu", olay: { suru: 3, enkaz: 3, korsan: 3, firtina: 2, dev: 2 }, dalga: 0.3 };

/* ---------- Balıklar: seviye boydan gelir ---------- */
export const ESIK = [0, 30, 50, 70, 95, 125, 170, 230, 310, 420]; // cm
export const balikSeviye = (cm) => { let n = 1; for (let i = 0; i < ESIK.length; i++) if (cm >= ESIK[i]) n = i + 1; return n; };
/* boy: cm aralığı, kilo: bir metrelik olanın ağırlığı, yer: { bölge: sıklık } */
export const BALIK = {
  bl_istavrit: { ad: "İstavrit", boy: [13, 29], kilo: 9, fiyat: 8, r: "common", yer: { liman: 10, kiyi: 8, acik: 2 }, yazi: "Sürüyle gezer, oltaya ilk o gelir." },
  gumus_sazan: { ad: "Gümüş Sazan", boy: [22, 48], kilo: 15, yer: { gol: 10 } },
  bl_lufer: { ad: "Lüfer", boy: [27, 52], kilo: 10, fiyat: 26, r: "common", yer: { liman: 6, kiyi: 9, acik: 6 }, yazi: "Dişlidir, misinayı keser. Boğazın gözdesi." },
  kizil_alabalik: { ad: "Kızıl Alabalık", boy: [30, 68], kilo: 11, yer: { gol: 5 } },
  bl_palamut: { ad: "Palamut", boy: [40, 69], kilo: 12, fiyat: 55, r: "common", yer: { liman: 2, kiyi: 6, acik: 8, mercan: 6 }, yazi: "Sonbaharda gelir, hızlı yüzer." },
  ay_baligi: { ad: "Ay Balığı", boy: [36, 74], kilo: 13, yer: { gol: 1.3 } },
  bl_levrek: { ad: "Levrek", boy: [50, 104], kilo: 10.5, fiyat: 110, r: "rare", yer: { kiyi: 3, acik: 6, mercan: 9 }, yazi: "Kayaların dibinde bekler, sabırlıdır." },
  bl_kalkan: { ad: "Kalkan", boy: [55, 118], kilo: 42, fiyat: 210, r: "rare", yer: { acik: 4, mercan: 7, derin: 5 }, yazi: "Dibe yapışır. Kaldırması kol ister." },
  bl_akya: { ad: "Akya", boy: [85, 168], kilo: 11, fiyat: 420, r: "rare", yer: { acik: 2.4, mercan: 3, derin: 8, firtina: 5 }, yazi: "Açık denizin koşucusu." },
  bl_orkinos: { ad: "Orkinos", boy: [135, 300], kilo: 15, fiyat: 1100, r: "epic", yer: { acik: 0.9, derin: 6, firtina: 7 }, yazi: "Bir atı devirecek güçte." },
  bl_kilic: { ad: "Kılıç Balığı", boy: [200, 400], kilo: 7.6, fiyat: 2200, r: "epic", yer: { derin: 2.6, firtina: 5 }, yazi: "Burnundaki kılıçla teknelere saldırdığı olur." },
  bl_kopek: { ad: "Boz Köpekbalığı", boy: [290, 560], kilo: 8, fiyat: 4600, r: "legendary", yer: { firtina: 2.4 }, yazi: "Kan kokusunu fersahlarca öteden alır." },
  bl_derya: { ad: "Derya Yılanı", boy: [900, 1700], kilo: 0.9, fiyat: 15000, r: "ancient", yer: { firtina: 0.16 }, yazi: "Haritaların kenarına çizilen yaratık. Gerçekmiş." },
};
export const BALIK_ID = Object.keys(BALIK);
export const kiloHesap = (id, cm) => BALIK[id].kilo * Math.pow(cm / 100, 3);
export const boyYaz = (cm) => (cm >= 100 ? `${(cm / 100).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m` : `${Math.round(cm)} cm`);
export const kiloYaz = (kg) => (kg >= 1000 ? `${(kg / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} ton` : `${kg.toLocaleString("tr-TR", { maximumFractionDigits: kg < 10 ? 2 : kg < 100 ? 1 : 0 })} kg`);

/* ---------- Oltalar: seviyesi kadar büyük balığı çeker ---------- */
export const OLTA = [
  null,
  { ad: "Kamış Olta" },
  { ad: "Söğüt Olta", usta: 2, altin: 300, mal: { bl_istavrit: 6 } },
  { ad: "Dişbudak Olta", usta: 4, altin: 1200, mal: { bl_lufer: 6, dn_kereste: 4 } },
  { ad: "Meşe Olta", usta: 7, altin: 3500, mal: { bl_palamut: 8, dn_kereste: 8 } },
  { ad: "Demir Makaralı Olta", usta: 10, altin: 9000, mal: { bl_levrek: 8, dn_civi: 10 } },
  { ad: "Çelik Olta", usta: 13, altin: 22000, mal: { bl_kalkan: 8, dn_civi: 20 } },
  { ad: "Derin Su Oltası", usta: 17, altin: 55000, mal: { bl_akya: 8, dn_bez: 12 } },
  { ad: "Kılıç Oltası", usta: 21, altin: 120000, mal: { bl_orkinos: 6, dn_civi: 40 } },
  { ad: "Fırtına Oltası", usta: 25, altin: 260000, mal: { bl_kilic: 5, dn_bez: 40 } },
  { ad: "Derya Oltası", usta: 30, altin: 600000, mal: { bl_kopek: 4, dn_yurek: 1 } },
];

/* ---------- Gemi yapımı: kolay değil ---------- */
export const YAPIM = [
  null,
  null, // sandal görevle gelir
  { sv: 18, usta: 8, altin: 40000, mal: { dn_kereste: 60, dn_civi: 30, dn_bez: 20, dn_dumen: 1 } },
  { sv: 30, usta: 16, altin: 250000, mal: { dn_kereste: 180, dn_civi: 90, dn_bez: 60, dn_direk: 1 } },
  { sv: 45, usta: 24, altin: 1000000, mal: { dn_kereste: 400, dn_civi: 220, dn_bez: 150, dn_yurek: 1 } },
];
export const MALZEME = {
  dn_kereste: ["Gemi Kerestesi", "common", 30, "Suya dayanıklı meşe. Enkazlardan ve korsanlardan çıkar."],
  dn_civi: ["Dövme Gemi Çivisi", "common", 60, "Paslanmasın diye yağda dövülmüş."],
  dn_bez: ["Yelken Bezi", "common", 80, "Kat kat dikilmiş keten."],
  dn_dumen: ["Korsan Dümeni", "epic", 9000, "Küçük gemi bunsuz yapılmaz. Korsan reislerinden düşer."],
  dn_direk: ["Fırtına Direği", "legendary", 30000, "Yıldırım görmüş, kırılmamış. Korsan reislerinden ve fırtınadan çıkar."],
  dn_yurek: ["Derya Yüreği", "ancient", 120000, "Hâlâ atıyor. Yalnız denizin dibindeki yaratıkta bulunur."],
};

/* ---------- Balıkçılık seviyesi ---------- */
export const USTA_TAVAN = 40;
export const ustaGerek = (n) => Math.round(18 * Math.pow(n, 1.75)); // n'den n+1'e
export const ustalik = (xp) => { let n = 1; while (n < USTA_TAVAN && xp >= ustaGerek(n)) xp -= ustaGerek(n++); return { n, xp, gerek: n < USTA_TAVAN ? ustaGerek(n) : 0 }; };

/* ---------- Kayıt: Ek.dz = { x: tecrübe, o: olta, g: gemi, q: [sandal görevi adımı, ilerleme], f: {balık: [adet, cm]}, s: [gün, sefer], t: toplam sefer, y: çağrılanlar } ---------- */
export const denizHal = (c) => { const d = c.Ek.dz ?? {}; return { x: d.x ?? 0, o: d.o ?? 1, g: d.g ?? 0, q: d.q ?? [0, 0], f: d.f ?? {}, s: d.s ?? [0, 0], t: d.t ?? 0, y: d.y ?? [] }; };
export const denizYaz = (c) => (c.Ek.dz = denizHal(c));
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).dz;
    if (o) {
      const f = {};
      for (const id of BALIK_ID) if (Array.isArray(o.f?.[id])) f[id] = [tam(o.f[id][0], 0, 1e6), Math.max(0, Math.min(3000, Math.round(+o.f[id][1] || 0)))];
      c.Ek.dz = { x: tam(o.x, 0, 1e8), o: tam(o.o, 1, 10), g: tam(o.g, 0, 4), q: [tam(o.q?.[0], 0, 9), tam(o.q?.[1], 0, 999)], f, s: [tam(o.s?.[0], 0, 1e6), tam(o.s?.[1], 0, 999)], t: tam(o.t, 0, 1e6), y: (Array.isArray(o.y) ? o.y : []).map((n) => tam(n, 0, 61)).slice(0, 9) };
    }
  } catch {}
  return c;
});

/* ---------- Veri ---------- */
KAYNAK.push([/^bl_/, "Denizde ve iskelede oltayla"], [/^dn_(kereste|civi|bez)$/, "Deniz seferleri: enkaz, korsan, fırtına"], [/^dn_(dumen|direk)$/, "Korsan reisleri"], [/^dn_yurek$/, "Kadim Ahtapot"]);
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  yaz("items", [
    ...oku("items"),
    ...Object.entries(BALIK).filter(([, b]) => b.fiyat).map(([id, b]) => ({ id, name: b.ad, type: "material", level: 1, rarity: b.r, price: b.fiyat * 3, icon: id, desc: b.yazi, stack: 99 })),
    ...Object.entries(MALZEME).map(([id, [name, rarity, price, desc]]) => ({ id, name, type: "material", level: 1, rarity, price, icon: id, desc, stack: 999 })),
  ]);
  /* Denizin düşmanları */
  const mon = oku("monsters"), bul = Object.fromEntries(mon.map((m) => [m.id, m]));
  const M = (id, name, kok, o) => mon.push({ ...bul[kok], id, name, drops: [], faction: undefined, gold: [0, 0], respawn: 1e9, aggro: 60, leash: 60, ...o });
  M("dz_korsan", "Korsan", "ember_goblin", { model: "scout", level: 10, scale: 1.04, tint: [0.85, 0.72, 0.62], behavior: "charger" });
  M("dz_nisanci", "Korsan Nişancı", "bone_archer", { model: "archer", level: 12, scale: 1, tint: [0.8, 0.7, 0.66] });
  M("dz_balta", "Korsan Baltacı", "glacier_orc", { model: "orc", level: 12, scale: 1.02, tint: [0.95, 0.8, 0.62] });
  M("dz_reis", "Kanca Reis", "ruin_guardian", { model: "captain", level: 13, scale: 1.24, tint: [0.92, 0.72, 0.62], boss: true, title: "Kara yelkenlinin reisi" });
  M("dz_yengec", "Zırhlı Yengeç", "crystal_spider", { model: "spider", level: 12, scale: 1.15, tint: [1.7, 0.75, 0.45] });
  M("dz_kol", "Ahtapot Kolu", "stone_golem", { model: "dummy", level: 13, scale: 1, speed: 0, range: 4.6, interval: 3.2, windup: 0.9, radius: 0.8, behavior: "charger" });
  M("dz_dev", "Kadim Ahtapot", "bone_king", { model: "dummy", level: 14, scale: 1, speed: 0, range: 7, interval: 4, windup: 1, radius: 1.4, boss: true, title: "Dibin en eski sahibi" });
  yaz("monsters", mon);
};
