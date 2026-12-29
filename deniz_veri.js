// ELDORIA 1.17.0: deniz. Gemiler, balıklar, oltalar, eşyalar ve kayıt. Yer ve görünüş deniz_yer.js'te, sefer deniz.js'te, olta olta.js'te.
import { sar, tam } from "./yenilikler.js";
import { KAYNAK } from "./yasam.js";
const { E } = window.eldoria;
export const LIMAN = { x: 1200, z: -600, su: -1.3 };
export const DENIZ = { x: 0, z: 2400 }; // çevresinde hiçbir yer görünmez: gemi dönünce deniz de döner

/* ---------- Gemiler: ölçüler tools/gemi_model.py ile aynıdır ---------- */
/* 2.6.0: dört gemi türü. Kişi sayıları 2, 5, 7, 10 olarak kaldı. yuk: ambar gözü, can: gövde, hiz: yol (m/sn), is: ne işe yarar */
const G = (id, ad, kisi, L, B, hd, dr, kup, o) => ({ id, ad, kisi, model: "gemi_" + id, L, B, hd, dr, kup, burun: 1, pay: 0.42, yuk: 10, can: 100, hiz: 3, ...o });
export const GEMILER = [
  null,
  G("balikci", "Balıkçı Teknesi", 2, 7.6, 2.7, 0.46, 0.44, 0.54, { burun: 0.9, pay: 0.34, z0: -2.7, z1: 2.7, engel: [[0, 0.75, 0.2], [-0.52, -2.05, 0.34], [0.55, -2.2, 0.26]], yuk: 10, can: 80, hiz: 2.4, is: "Balıkçılık", yazi: "Balıkçılık ve kıyı keşfi için", ek: "Balık %15 daha çabuk vurur", direk: [[0.75, 5.2]] }),
  G("tuccar", "Tüccar Gemisi", 5, 13.4, 5.2, 1.15, 0.85, 0.72, { z0: -5.2, z1: 5.3, engel: [[0, 1.1, 0.42], [1.48, 3.3, 0.85], [-1.45, 3.5, 0.85], [1.78, -0.55, 0.66], [-1.75, -0.35, 0.5], [0, -4.3, 0.3], [0.5, 4.4, 0.45], [1.5, -3.9, 0.36], [-1.35, -4.35, 0.5]], yuk: 28, can: 130, hiz: 3.1, is: "Ticaret", yazi: "En geniş ambar. Yük taşır, alır, satar", ek: "Ticaret kazancı +%20", direk: [[1.1, 9.4]] }),
  G("savas", "Savaş Gemisi", 7, 19, 5.7, 1.55, 0.95, 0.88, { z0: -7.9, z1: 7.7, engel: [[0, 4.2, 0.46], [0, -2.9, 0.48], [0, -7.2, 0.45], [1.9, -5.2, 0.62], [-1.9, -5.2, 0.62], [1.92, 0.7, 0.62], [-1.92, 0.7, 0.62], [1.86, 2.1, 0.62], [-1.86, 2.1, 0.62], [0.78, -2.2, 0.36], [-0.78, -2.1, 0.46]], yuk: 18, can: 220, hiz: 3.9, is: "Savaş", yazi: "Demir mahmuzlu, altı balistalı", ek: "Balistalar korsanı güverteye çıkmadan vurur", direk: [[4.2, 10.8], [-2.9, 12.8]] }),
  G("kadim", "Kadim Gemi", 10, 27, 7.6, 2.1, 1.15, 0.92, { z0: -8.4, z1: 11.2, engel: [[0, 6.2, 0.58], [0, -2.3, 0.64], [0, -8.0, 0.58], [1.0, -2.4, 0.8], [-1.0, -2.1, 0.7]], yuk: 24, can: 300, hiz: 4.6, is: "Uzak denizler", yazi: "Yazıları suda ışır. Kadim sulara yalnız o girer", ek: "Deniz ganimeti +%15", direk: [[6.2, 13.4], [-2.3, 16]] }),
  G("ortak", "Yakamoz", 25, 36, 9.4, 2.6, 1.3, 0.92, { z0: -11.6, z1: 15.2, engel: [[0, 9.6, 0.65], [0, -1.6, 0.7], [0, -11.1, 0.6], [0, 13, 0.85], [1.2, -1.7, 1.05], [-1.2, -2.1, 0.95], [-1, 10.6, 0.5], [1.2, 10.7, 0.65]], hiz: 4.6, can: 999, yazi: "İki krallığın ortak gemisi" }),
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
const krallik = () => window.eldoria.root?.Session?.Self?.Faction.Index ?? 1;
export const BOLGELER = [
  { id: "kiyi", get ad() { return krallik() === 2 ? "Noxar Körfezi" : "Taçkent Körfezi"; }, gemi: 1, sv: 10, yazi: "Krallığının sakin suları", olay: { suru: 4, enkaz: 3, korsan: 1 }, dalga: 0.16 },
  { id: "mercan", ad: "Sisli Deniz", gemi: 2, sv: 18, yazi: "Keşif ve nadir balıklar. Göz gözü görmez", olay: { suru: 4, enkaz: 3, korsan: 2, firtina: 1 }, dalga: 0.18 },
  { id: "derin", ad: "Kanlı Okyanus", gemi: 3, sv: 30, yazi: "Düşman donanması ve Kara Yelken", olay: { suru: 3, enkaz: 2, korsan: 4, firtina: 2, dev: 1 }, dalga: 0.36 },
  { id: "firtina", ad: "Ejderha Denizi", gemi: 3, sv: 50, yazi: "Yanan adalar, suyun üstünde ejderler", olay: { suru: 3, enkaz: 2, korsan: 2, firtina: 4, dev: 2 }, dalga: 0.46 },
  { id: "kadim", ad: "Kadim Derinlikler", gemi: 4, sv: 65, yazi: "Suyun altındaki krallık", olay: { suru: 3, enkaz: 2, firtina: 2, dev: 4 }, dalga: 0.3 },
];
export const ROTA = { id: "acik", ad: "Kuzey Rotası", gemi: ORTAK, sv: 8, yazi: "Yakamoz'un yolu", olay: { suru: 3, enkaz: 3, korsan: 3, firtina: 2, dev: 2 }, dalga: 0.3 };

/* ---------- Balıklar: seviye boydan gelir ---------- */
export const ESIK = [0, 30, 50, 70, 95, 125, 170, 230, 310, 420]; // cm
export const balikSeviye = (cm) => { let n = 1; for (let i = 0; i < ESIK.length; i++) if (cm >= ESIK[i]) n = i + 1; return n; };
/* boy: cm aralığı, kilo: bir metrelik olanın ağırlığı, yer: { bölge: sıklık } */
export const BALIK = {
  bl_istavrit: { ad: "İstavrit", boy: [13, 29], kilo: 9, fiyat: 8, r: "common", yer: { liman: 10, kiyi: 8, acik: 2 }, yazi: "Sürüyle gezer, oltaya ilk o gelir." },
  gumus_sazan: { ad: "Gümüş Sazan", boy: [22, 48], kilo: 15, r: "common", yer: { gol: 10, yesil: 8, orman: 3 } },
  bl_lufer: { ad: "Lüfer", boy: [27, 52], kilo: 10, fiyat: 26, r: "common", yer: { liman: 6, kiyi: 9, acik: 6 }, yazi: "Dişlidir, misinayı keser. Boğazın gözdesi." },
  kizil_alabalik: { ad: "Kızıl Alabalık", boy: [30, 68], kilo: 11, r: "common", yer: { gol: 5, yesil: 5, kuzey: 8, orman: 3 } },
  bl_palamut: { ad: "Palamut", boy: [40, 69], kilo: 12, fiyat: 55, r: "common", yer: { liman: 2, kiyi: 6, acik: 8, mercan: 6 }, yazi: "Sonbaharda gelir, hızlı yüzer." },
  ay_baligi: { ad: "Ay Balığı", boy: [36, 74], kilo: 13, r: "rare", yer: { gol: 1.3, kuzey: 2, orman: 2.5, havuz: 5 } },
  bl_levrek: { ad: "Levrek", boy: [50, 104], kilo: 10.5, fiyat: 110, r: "rare", yer: { kiyi: 3, acik: 6, mercan: 9 }, yazi: "Kayaların dibinde bekler, sabırlıdır." },
  bl_kalkan: { ad: "Kalkan", boy: [55, 118], kilo: 42, fiyat: 210, r: "rare", yer: { acik: 4, mercan: 7, derin: 5 }, yazi: "Dibe yapışır. Kaldırması kol ister." },
  bl_akya: { ad: "Akya", boy: [85, 168], kilo: 11, fiyat: 420, r: "rare", yer: { acik: 2.4, mercan: 3, derin: 8, firtina: 5, kadim: 4 }, yazi: "Açık denizin koşucusu." },
  bl_orkinos: { ad: "Orkinos", boy: [135, 300], kilo: 15, fiyat: 1100, r: "epic", yer: { acik: 0.9, derin: 6, firtina: 7, kadim: 6 }, yazi: "Bir atı devirecek güçte." },
  bl_kilic: { ad: "Kılıç Balığı", boy: [200, 400], kilo: 7.6, fiyat: 2200, r: "epic", yer: { derin: 2.6, firtina: 5, kadim: 6 }, yazi: "Burnundaki kılıçla teknelere saldırdığı olur." },
  bl_kopek: { ad: "Boz Köpekbalığı", boy: [290, 560], kilo: 8, fiyat: 4600, r: "legendary", yer: { derin: 0.4, firtina: 2.4, kadim: 3.6 }, yazi: "Kan kokusunu fersahlarca öteden alır." },
  bl_derya: { ad: "Derya Yılanı", boy: [900, 1700], kilo: 0.9, fiyat: 15000, r: "ancient", yer: { firtina: 0.16, kadim: 0.5 }, yazi: "Haritaların kenarına çizilen yaratık. Gerçekmiş." },
  /* 2.5.0: tatlı sular, lav gölleri ve efsaneler */
  tt_turna: { ad: "Turna", boy: [45, 128], kilo: 8, fiyat: 95, r: "rare", yer: { gol: 1.4, yesil: 4, kuzey: 5, orman: 6 }, yazi: "Sazların arasında pusuya yatar, ok gibi fırlar." },
  tt_yayin: { ad: "Yayın", boy: [80, 270], kilo: 8.5, fiyat: 340, r: "rare", yer: { yesil: 0.8, kuzey: 1, orman: 4, havuz: 2.5 }, yazi: "Dibin en eskisi. Bıyığıyla görür." },
  altin_koi: { ad: "Altın Koi", boy: [38, 92], kilo: 15, fiyat: 650, r: "rare", yer: { gol: 0.5, yesil: 1, havuz: 3.2 }, yazi: "Tüccarların gözü onda. Saray havuzları için aranır." },
  mavi_ruh: { ad: "Mavi Ruh Balığı", boy: [60, 150], kilo: 7, fiyat: 1700, r: "epic", yer: { kuzey: 0.35, orman: 0.55, havuz: 0.8, mercan: 0.7, derin: 0.3, firtina: 0.5, kadim: 1.5 }, yazi: "Karanlık suda ışığından bilinir. Ustalar ve bakıcılar pulunu arar." },
  kor_yilani: { ad: "Kor Yılanbalığı", boy: [60, 165], kilo: 3.4, fiyat: 240, r: "rare", yer: { lav: 8 }, yazi: "Lavın içinde uyur. Tutunca eldiveni yakar." },
  ates_baligi: { ad: "Ateş Balığı", boy: [75, 190], kilo: 9, fiyat: 1200, r: "epic", yer: { lav: 2 }, yazi: "Kanı lavdan sıcak. Simyacıların en sevdiği." },
  kadim_ejder: { ad: "Kadim Ejderha Balığı", boy: [430, 980], kilo: 2.6, fiyat: 45000, r: "legendary", yer: { havuz: 0.04, lav: 0.08, firtina: 0.12, kadim: 0.3 }, yazi: "İki krallıktan da yaşlı. Göreni az, tutanı yok denir." },
};
/* Nadirlik basamağı: 0 Sıradan, 1 Nadir, 2 Destansı, 3 Efsanevi */
export const balikNadir = (id) => ({ common: 0, rare: 1, epic: 2 })[BALIK[id]?.r] ?? 3;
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
  { ad: "Meşe Olta", usta: 8, altin: 3500, mal: { bl_palamut: 8, dn_kereste: 8 } },
  { ad: "Demir Makaralı Olta", usta: 12, altin: 9000, mal: { bl_levrek: 8, dn_civi: 10 } },
  { ad: "Çelik Olta", usta: 17, altin: 22000, mal: { bl_kalkan: 8, dn_civi: 20 } },
  { ad: "Derin Su Oltası", usta: 23, altin: 55000, mal: { bl_akya: 8, dn_bez: 12 } },
  { ad: "Kılıç Oltası", usta: 30, altin: 120000, mal: { bl_orkinos: 6, dn_civi: 40 } },
  { ad: "Fırtına Oltası", usta: 38, altin: 260000, mal: { bl_kilic: 5, dn_bez: 40 } },
  { ad: "Derya Oltası", usta: 46, altin: 600000, mal: { bl_kopek: 4, dn_yurek: 1 } },
];

/* Takım: oltanın makarası ve misinası. ger: gerilme, cek: çekiş hızı, bek: bekleme, nadir: nadir balık çarpanı, sv: olta seviyesine ek */
export const TAKIM = [
  { ad: "Dengeli", yazi: "Her suya uyar" },
  { ad: "Ağır", usta: 12, altin: 8000, ger: 0.76, cek: 0.88, yazi: "Misina geç gerilir, balık ağır ağır gelir" },
  { ad: "Çevik", usta: 18, altin: 20000, bek: 0.75, cek: 1.2, ger: 1.12, yazi: "Balık çabuk vurur, çabuk gelir; misina ince" },
  { ad: "Uzun", usta: 30, altin: 60000, nadir: 1.3, bek: 1.05, yazi: "Uzağa atar, nadir balık daha sık vurur" },
  { ad: "Kadim", usta: 55, altin: 400000, mal: { mavi_ruh: 5, ates_baligi: 5 }, ger: 0.85, cek: 1.1, nadir: 1.15, sv: 1, yazi: "Oltandan bir seviye büyük balığı da çeker" },
];
/* Yem: su türü, bekleme çarpanı, f(balık, nadirlik) sıklık çarpanı. Özel balıklar kendi yemine gelir. */
export const TATLI = ["gol", "yesil", "kuzey", "orman", "havuz"], TUZLU = ["liman", "kiyi", "acik", "mercan", "derin", "firtina", "kadim"];
const OZEL_BALIK = { altin_koi: 0.25, mavi_ruh: 0.12, kadim_ejder: 0 };
const ozel = (o = {}) => (id, n) => (o[id] ?? OZEL_BALIK[id] ?? 1) * (o[n] ?? 1);
export const YEM = [
  { ad: "Ekmek içi", yazi: "Bitmez. Sıradan balığa yeter", su: [...TATLI, ...TUZLU], f: ozel() },
  { id: "yem_solucan", ad: "Solucan", usta: 1, fiyat: 8, yazi: "Tatlı suda balık daha çabuk vurur", su: TATLI, bek: 0.68, f: ozel() },
  { id: "yem_karides", ad: "Karides", usta: 8, fiyat: 35, yazi: "Denizde daha iri balık", su: TUZLU, bek: 0.85, iri: 0.35, f: ozel({ 1: 1.3 }) },
  { id: "yem_parlak", ad: "Parlak Kaşık", usta: 15, yazi: "Altın Koi ve nadir balık", su: [...TATLI, ...TUZLU], bek: 0.95, f: ozel({ altin_koi: 1.8, 1: 1.25, 2: 1.3 }) },
  { id: "yem_ruh", ad: "Ruh Yemi", usta: 28, yazi: "Mavi Ruh Balığı ve Ay Balığı", su: [...TATLI, "mercan", "derin", "firtina", "kadim"], f: ozel({ mavi_ruh: 2.2, ay_baligi: 1.8 }) },
  { id: "yem_kor", ad: "Kor Yemi", usta: 32, yazi: "Lavda erimez. Ateş Balığı", su: ["lav"], f: ozel({ ates_baligi: 1.4 }) },
  { id: "yem_ejder", ad: "Ejder Yemi", usta: 52, yazi: "Kadim Ejderha Balığı'nın yemi", su: ["lav", "havuz", "firtina", "kadim"], bek: 1.25, f: ozel({ kadim_ejder: 3.2, 2: 1.5, 3: 1 }) },
];
export const yemUygun = (i, b) => !!YEM[i]?.su.includes(b);
/* Nokta: [Sıradan, Nadir, Destansı, Efsanevi] sıklığı */
export const NOKTA = [
  { ad: "Kıyı", yazi: "Çabuk vurur, balığı ufaktır", ag: [1.5, 0.7, 0.45, 0.35], bek: 0.78, u: 0.6 },
  { ad: "Açık", yazi: "Her boydan balık", ag: [1, 1, 1, 1], bek: 1, u: 1 },
  { ad: "Derin", usta: 11, yazi: "Geç vurur, irisi ve nadiri buradadır", ag: [0.55, 1.4, 1.9, 2.2], bek: 1.3, u: 1.45 },
];
/** Beş dakikada bir yer değiştiren kaynayan su: nokta numarası, yoksa -1 */
export const kaynayan = (k, sn) => { let h = 2166136261; for (const c of k + Math.floor(sn / 300)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = (h ^ (h >>> 13)) >>> 0; return h % 5 < 3 ? h % 3 : -1; };
/* Avlanma bölgeleri: balıkçılık seviyesiyle açılır; denizdekilere geminin yeter */
export const AVLAK = {
  gol: { ad: "Kır gölleri", yer: "Başkentlerin çevresi", sv: 1 },
  liman: { ad: "Ayaz Limanı", yer: "İskeleler ve buzlu kıyı", sv: 1 },
  yesil: { ad: "Yeşilova göletleri", yer: "Yeşilova, Gümüşhisar, Ejderha Vadisi", sv: 5 },
  kuzey: { ad: "Buzlu gölcükler", yer: "Kuzey Geçidi", sv: 11 },
  orman: { ad: "Karanlık göletler", yer: "Karaçalık, Kırık Taç Havzası, Lanetli Orman, Sisli Sınır", sv: 16 },
  havuz: { ad: "Kadim havuzlar", yer: "Kadim Tapınak, Kayıp Krallık", sv: 24 },
  lav: { ad: "Lav gölleri", yer: "Kanlı Sınır, Kızıl Çoraklık, Ejderha Tahtı", sv: 32 },
  kiyi: { ad: "Körfez", yer: "Balıkçı Teknesi'yle", gemi: 1 },
  acik: { ad: "Kuzey Rotası", yer: "Yakamoz'la", gemi: 0 },
  mercan: { ad: "Sisli Deniz", yer: "Tüccar Gemisi'yle", gemi: 2 },
  derin: { ad: "Kanlı Okyanus", yer: "Savaş Gemisi'yle", gemi: 3 },
  firtina: { ad: "Ejderha Denizi", yer: "Savaş Gemisi'yle", gemi: 3 },
  kadim: { ad: "Kadim Derinlikler", yer: "Kadim Gemi'yle", gemi: 4 },
};
const DIYAR_SU = { bozkir: "yesil", ayaz: "kuzey", gumus: "yesil", buz: "kuzey", tac: "havuz", harabe: "orman", kuf: "orman", gunes: "orman", lanet: "orman", kizil: "lav", taht: "lav", col: "havuz", batak: "havuz", yayla: "yesil", kor: "orman" };
export const diyarSuyu = (id) => (id ? DIYAR_SU[id] ?? null : "gol");

/* ---------- Gemi yapımı: kolay değil ---------- */
export const YAPIM = [
  null,
  null, // tekne görevle gelir
  { sv: 18, usta: 8, altin: 40000, mal: { dn_kereste: 60, dn_civi: 30, dn_bez: 20, dn_dumen: 1 } },
  { sv: 30, usta: 16, altin: 250000, mal: { dn_kereste: 180, dn_civi: 90, dn_bez: 60, dn_direk: 1 } },
  { sv: 60, usta: 36, altin: 2000000, mal: { dn_kereste: 400, dn_civi: 220, dn_bez: 150, mavi_ruh: 3, dn_yurek: 1 } },
];
export const MALZEME = {
  dn_kereste: ["Gemi Kerestesi", "common", 30, "Suya dayanıklı meşe. Enkazlardan ve korsanlardan çıkar."],
  dn_civi: ["Dövme Gemi Çivisi", "common", 60, "Paslanmasın diye yağda dövülmüş."],
  dn_bez: ["Yelken Bezi", "common", 80, "Kat kat dikilmiş keten."],
  dn_dumen: ["Korsan Dümeni", "epic", 9000, "Tüccar Gemisi bunsuz yapılmaz. Korsan reislerinden düşer."],
  dn_direk: ["Fırtına Direği", "legendary", 30000, "Yıldırım görmüş, kırılmamış. Korsan reislerinden ve fırtınadan çıkar."],
  dn_yurek: ["Derya Yüreği", "ancient", 120000, "Hâlâ atıyor. Yalnız denizin dibindeki yaratıkta bulunur."],
};

/* ---------- Balıkçılık seviyesi ---------- */
export const USTA_TAVAN = 75;
export const ustaGerek = (n) => Math.round(n <= 40 ? 18 * Math.pow(n, 1.75) : 11450 + (n - 40) * 260); // n'den n+1'e
export const RUTBE = [
  [1, "Acemi Balıkçı", "Kır gölleri ve liman"],
  [11, "Çırak Balıkçı", "Derin nokta ve kendiliğinden tutma"],
  [21, "Usta Balıkçı", "Arada bir çift balık gelir"],
  [36, "Uzman Balıkçı", "Yemin dörtte biri harcanmaz"],
  [51, "Efsanevi Balıkçı", "Destansı ve efsanevi balık %25 daha sık"],
];
export const rutbe = (n) => RUTBE.reduce((a, [s], i) => (n >= s ? i : a), 0);
export const ustalik = (xp) => { let n = 1; while (n < USTA_TAVAN && xp >= ustaGerek(n)) xp -= ustaGerek(n++); return { n, xp, gerek: n < USTA_TAVAN ? ustaGerek(n) : 0 }; };

/* 2.5.0 ekleri: tk açılan takımlar (bit), ku [takım, yem, nokta], kl {balık: alınan koleksiyon kademesi}, sp [gün, teslim edilenler], ot [gün, kendiliğinden tutulan] */
/* ---------- Kayıt: Ek.dz = { x: tecrübe, o: olta, g: gemi, q: [sandal görevi adımı, ilerleme], f: {balık: [adet, cm]}, s: [gün, sefer], t: toplam sefer, y: çağrılanlar } ---------- */
export const denizHal = (c) => { const d = c.Ek.dz ?? {}; return { x: d.x ?? 0, o: d.o ?? 1, g: d.g ?? 0, q: d.q ?? [0, 0], f: d.f ?? {}, s: d.s ?? [0, 0], t: d.t ?? 0, y: d.y ?? [], tk: d.tk ?? 1, ku: d.ku ?? [0, 0, 1], kl: d.kl ?? {}, sp: d.sp ?? [0, 0], ot: d.ot ?? [0, 0] }; };
export const denizYaz = (c) => (c.Ek.dz = denizHal(c));
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).dz;
    if (o) {
      const f = {};
      for (const id of BALIK_ID) if (Array.isArray(o.f?.[id])) f[id] = [tam(o.f[id][0], 0, 1e6), Math.max(0, Math.min(3000, Math.round(+o.f[id][1] || 0)))];
      c.Ek.dz = { x: tam(o.x, 0, 1e8), o: tam(o.o, 1, 10), g: tam(o.g, 0, 4), q: [tam(o.q?.[0], 0, 9), tam(o.q?.[1], 0, 999)], f, s: [tam(o.s?.[0], 0, 1e6), tam(o.s?.[1], 0, 999)], t: tam(o.t, 0, 1e6), y: (Array.isArray(o.y) ? o.y : []).map((n) => tam(n, 0, 61)).slice(0, 9), tk: tam(o.tk, 0, 31) | 1, ku: [tam(o.ku?.[0], 0, 4), tam(o.ku?.[1], 0, 6), tam(o.ku?.[2] ?? 1, 0, 2)], kl: Object.fromEntries(BALIK_ID.filter((id) => o.kl?.[id]).map((id) => [id, tam(o.kl[id], 0, 3)])), sp: [tam(o.sp?.[0], 0, 1e6), tam(o.sp?.[1], 0, 7)], ot: [tam(o.ot?.[0], 0, 1e6), tam(o.ot?.[1], 0, 999)] };
    }
  } catch {}
  return c;
});

/* ---------- Veri ---------- */
KAYNAK.push([/^(tt_|altin_koi|mavi_ruh|ates_baligi|kor_yilani|kadim_ejder|gumus_sazan|kizil_alabalik|ay_baligi)/, "Oltayla: Balıkçılık, Koleksiyon"], [/^bl_/, "Denizde ve iskelede oltayla"], [/^dn_(kereste|civi|bez)$/, "Deniz seferleri: enkaz, korsan, fırtına"], [/^dn_(dumen|direk)$/, "Korsan reisleri"], [/^dn_yurek$/, "Kadim Ahtapot"]);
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
