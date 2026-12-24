// ELDORIA 2.7.0: beş deniz. Haritalar, adalar, düşman gemileri, görevler ve kayıt. Yalnız sayılar; kurallar denizler.js'te, çizim deniz_dunya.js'te, karaya çıkılan adalar adalar.js'te.
//   Deniz haritası: x doğu, z kuzey, metre. Gemi güneyden girer.
import { sar } from "./yenilikler.js";
import { simdi } from "./yasam.js";
import { tam } from "./yenilikler.js";
const { E } = window.eldoria;

/* ---------- Denizler: hava [sis, gök, yer, güneş, yakın, uzak], su renkleri, adalar, düşmanlar, geçitler ----------
   ada: id'si olana karaya çıkılır (adalar.js). r: çarpma yarıçapı. kit: görünüşü (deniz_dunya.js) */
export const SU = {
  acik: { R: 520, bas: [0, -330, 0], hava: [[0.68, 0.76, 0.82], [0.58, 0.67, 0.8], [0.34, 0.42, 0.46], [1, 0.93, 0.8], 80, 460],
    ada: [["", "Fener Kayası", -20, 10, 60, "fener", 0], ["", "Çam Adası", 380, 150, 56, "cam", 40], ["", "Martı Kayalıkları", 130, -400, 40, "kaya", 0], ["", "Balıkçı Koyu", -400, -60, 56, "koy", 90], ["", "Ak Burun", -160, 400, 58, "cam", 200]],
    yol: [[0, -240], [190, -150], [250, 60], [150, 250], [-60, 270], [-220, 150], [-250, -90], [-120, -230]] },
  kiyi: { R: 430, bas: [0, -330, 0], hava: [[0.68, 0.76, 0.82], [0.58, 0.67, 0.8], [0.34, 0.42, 0.46], [1, 0.93, 0.8], 80, 460], hava2: [[0.5, 0.42, 0.66], [0.56, 0.5, 0.78], [0.32, 0.3, 0.42], [0.92, 0.8, 1], 60, 400], gok2: [0.7, 0.5, 0.92],
    ada: [["ada_fener", "Fener Adası", -120, 40, 58, "fener", 200], ["", "Martı Kayalıkları", 200, -110, 36, "kaya", 0], ["", "Balıkçı Koyu", 150, 210, 52, "koy", 250], ["", "Çam Adası", -250, -190, 46, "cam", 60], ["", "Batık Burnu", 20, 310, 34, "enkaz", 20]],
    filo: [["kacak", 60, 40], ["kacak", 260, 60], ["kacak", -40, 200], ["kacak", -270, 150]], suru: 3, enkaz: 3,
    gecit: [["mercan", 0, 405]], yol: [[60, -200], [90, -20], [60, 120], [-60, 200], [-230, 110], [-230, -60], [-120, -200]] },
  mercan: { R: 480, bas: [0, -390, 0], dalga: 0.18, hava: [[0.66, 0.71, 0.74], [0.6, 0.65, 0.7], [0.4, 0.44, 0.47], [0.8, 0.84, 0.88], 10, 170], gok: [0.86, 0.9, 0.94], bulut: 1, dip: [0.03, 0.075, 0.085], sig: [0.07, 0.17, 0.18],
    ada: [["ada_sis", "Fısıltı Adası", 60, 120, 56, "sis", 190], ["", "Kayıp Fener", -240, -60, 40, "sisfener", 90], ["", "Gemi Mezarlığı", 260, -90, 44, "mezar", 0], ["", "Kör Kayalar", -120, 280, 38, "kaya", 0], ["", "Boğulan Orman", 230, 300, 50, "sis", 30]],
    filo: [["hayalet", -60, 20], ["kacak", 180, 60], ["hayalet", 90, 330]], suru: 4, enkaz: 3,
    gecit: [["kiyi", 0, -455], ["derin", 330, 330]], yol: [[110, -270], [130, -60], [-60, 60], [-190, 160], [-60, 380], [110, 260]] },
  derin: { R: 540, bas: [0, -440, 0], dalga: 0.36, hava: [[0.5, 0.33, 0.29], [0.56, 0.46, 0.48], [0.34, 0.25, 0.24], [1, 0.7, 0.52], 50, 400], gok: [0.98, 0.58, 0.5], aksam: 0.6, bulut: 0.55, dip: [0.05, 0.012, 0.017], sig: [0.13, 0.032, 0.034], kopuk: [0.74, 0.62, 0.58],
    ada: [["ada_kan", "Kanca Adası", -40, 150, 60, "kan", 180], ["", "Dişler", 230, -70, 44, "disler", 0], ["", "Kızıl Burun", -300, -60, 54, "kizil", 70], ["", "Batık Donanma", 250, 280, 44, "mezar", 40], ["", "Kemik Kayalıkları", -260, 320, 40, "disler", 90]],
    filo: [["korsan", 80, -160], ["dusman", -140, -40], ["dusman", 190, 100], ["korsan", -220, 190], ["dusman", 60, 330], ["kara", -120, 400]], suru: 3, enkaz: 4,
    gecit: [["mercan", 0, -515], ["firtina", 0, 515]], yol: [[90, -300], [130, -120], [90, 40], [110, 230], [-60, 330], [-190, 120], [-170, -160]] },
  firtina: { R: 580, bas: [0, -480, 0], dalga: 0.46, hava: [[0.44, 0.3, 0.24], [0.52, 0.44, 0.44], [0.4, 0.26, 0.18], [1, 0.72, 0.5], 40, 360], gok: [0.92, 0.56, 0.44], aksam: 0.5, karanlik: 0.22, bulut: 0.8, zerre: [1, 0, 0, 0], dip: [0.018, 0.036, 0.05], sig: [0.045, 0.1, 0.115],
    ada: [["ada_koz", "Köz Adası", 30, 180, 66, "koz", 180], ["", "Ejderha Yuvaları", -270, 40, 50, "yuva", 60], ["", "Bazalt Sütunları", 260, -60, 44, "bazalt", 0], ["", "Kaburga Resifi", -170, 370, 42, "kemik", 0], ["", "Kül Tepesi", 300, 300, 56, "koz2", 30]],
    filo: [["korsan", 120, -200], ["ejder", -60, 40], ["korsan", -190, 220], ["dusman", 190, 160], ["ejder", 130, 400]], suru: 3, enkaz: 3,
    gecit: [["derin", 0, -555], ["kadim", 0, 555]], yol: [[90, -320], [140, -120], [150, 80], [170, 330], [-40, 330], [-150, 180], [-150, -180]] },
  kadim: { R: 620, bas: [0, -520, 0], dalga: 0.3, hava: [[0.07, 0.15, 0.2], [0.32, 0.5, 0.6], [0.16, 0.26, 0.32], [0.55, 0.86, 0.95], 26, 300], gok: [0.24, 0.5, 0.62], karanlik: 0.62, bulut: 0.5, zerre: [0, 0, 0.7, 0], dip: [0.004, 0.028, 0.04], sig: [0.02, 0.16, 0.17], bio: 1, kopuk: [0.5, 0.8, 0.8],
    ada: [["ada_kadim", "Batık Taht", 0, 170, 68, "kadim", 180], ["", "Kadim Kapı", -270, -60, 44, "kapi", 90], ["", "Uyuyan Dev", 270, -20, 40, "dev", 270], ["", "Sütunlar Şehri", -240, 310, 52, "sehir", 0], ["", "Kristal Resif", 280, 310, 40, "kristal", 0]],
    isaret: [["y1", "Birinci yazıt", -150, -250], ["y2", "İkinci yazıt", 170, 170], ["y3", "Üçüncü yazıt", -110, 330]],
    filo: [["hayalet", 100, -270], ["bekci", 130, 60], ["ejder", -150, 120], ["hayalet", -60, 400], ["bekci", 100, 470]], suru: 3, enkaz: 3,
    gecit: [["firtina", 0, -595]], yol: [[120, -340], [150, -120], [170, 80], [110, 350], [-60, 420], [-120, 200], [-150, -100]] },
};
/* Haritaya işaretli kayıp ada: hazine haritası açılınca bir denizde belirir */
export const KAYIP = ["ada_gizli", "Kayıp Ada", 0, 0, 40, "kum", 180];
export const adaAlani = (a) => ({ id: a[0], ad: a[1], x: a[2], z: a[3], r: a[4], kit: a[5], don: a[6] });

/* ---------- Düşman gemileri ve deniz yaratıkları ----------
   can: gövde, hasar: ok başına, top: bir yaylımda ok, ara: saniye, uz: dövüştüğü uzaklık, gor: görüşü */
export const FILO = {
  kacak: { ad: "Kaçakçı Teknesi", model: "gemi_kucuk", L: 12, B: 4.2, can: 60, hasar: 2.6, top: 1, ara: 5.5, hiz: 5, don: 20, uz: 34, gor: 120, odul: 0.7 },
  korsan: { ad: "Korsan Gemisi", model: "gemi_korsan", L: 16, B: 5.4, can: 130, hasar: 3.6, top: 2, ara: 5.6, hiz: 6.4, don: 17, uz: 42, gor: 150, odul: 1.2 },
  hayalet: { ad: "Hayalet Gemi", model: "gemi_korsan", tul: true, L: 16, B: 5.4, can: 150, hasar: 4, top: 2, ara: 5, hiz: 7, don: 19, uz: 38, gor: 120, odul: 1.5 },
  dusman: { ad: "Savaş Gemisi", model: "gemi_savas", L: 19, B: 5.7, can: 200, hasar: 4.2, top: 3, ara: 5.8, hiz: 7, don: 15, uz: 48, gor: 170, odul: 1.8 },
  kara: { ad: "Kara Yelken", model: "gemi_ortak", siyah: true, L: 36, B: 9.4, can: 420, hasar: 5, top: 4, ara: 5.6, hiz: 5.8, don: 10, uz: 58, gor: 170, odul: 4, reis: true },
  ejder: { ad: "Su Ejderi", ucar: 10, L: 12, B: 8, can: 360, hasar: 5.4, top: 3, ara: 5.2, hiz: 11, don: 46, uz: 36, gor: 130, odul: 3.2, ates: true, reis: true },
  bekci: { ad: "Derinlerin Bekçisi", kraken: true, L: 14, B: 14, can: 520, hasar: 6, top: 3, ara: 5.4, hiz: 6, don: 60, uz: 27, gor: 90, odul: 4.5, reis: true },
};
/* Oyuncu gemisinin yolu, dönüşü (derece/sn) ve bordasındaki ok sayısı */
export const SEYIR = [null, { v: 6.6, don: 27, ok: 1, aci: 74 }, { v: 7.8, don: 20, ok: 2, aci: 52 }, { v: 9.6, don: 18, ok: 4, aci: 48 }, { v: 11, don: 15, ok: 5, aci: 48 }, { v: 6, don: 6, ok: 0, aci: 0 }];

/* ---------- Deniz görevleri: her denizde üç iş, sırayla ----------
   t: is (adadaki iş), batir (gemi), ada (adanın beyi), kesif (yer), isaret (denizdeki yazıt) */
export const DGOREV = {
  kiyi: [
    { ad: "Sönen Fener", yazi: "Fener Adası üç gecedir karanlık. Adaya çık, feneri yeniden yak.", t: "is", id: "ada_fener", n: 1, altin: 1, mal: { dn_kereste: 20, dn_civi: 10 } },
    { ad: "Körfezin Kaçakçıları", yazi: "Feneri söndürenler yükünü gece taşıyor. Teknelerini batır.", t: "batir", id: "kacak", n: 3, altin: 1.4, mal: { dn_bez: 16, balik_yagi: 4 } },
    { ad: "Kaçakçı Yatağı", yazi: "Malları Fener Adası'nın kuzeyinde saklıyorlar. Başlarını bul.", t: "ada", id: "ada_fener", n: 1, altin: 2.2, mal: { dn_dumen: 1, yoldas_ozu: 6 } },
  ],
  mercan: [
    { ad: "Sisin İçinde", yazi: "Kimse bu denizin haritasını bitiremedi. Üç yer bul, haritaya işle.", t: "kesif", n: 3, altin: 1.6, mal: { dn_civi: 24, kadim_toz: 4 } },
    { ad: "Işıksız Gemi", yazi: "Sisin içinden mürettebatı olmayan bir gemi geçiyor. Durdur.", t: "batir", id: "hayalet", n: 2, altin: 2.2, mal: { yem_ruh: 10, dn_bez: 24 } },
    { ad: "Fısıltının Kaynağı", yazi: "Denizcileri kayalara çağıran ses Fısıltı Adası'ndan geliyor.", t: "ada", id: "ada_sis", n: 1, altin: 3, mal: { mavi_ruh: 1, yoldas_ozu: 10 } },
  ],
  derin: [
    { ad: "Abluka", yazi: "Düşman krallığın gemileri yolu kesti. Üçünü batır, geçit açılsın.", t: "batir", id: "dusman", n: 3, altin: 2.6, mal: { dn_kereste: 60, dark_ore: 12 } },
    { ad: "Kanca Adası", yazi: "Korsanlar tutsaklarını Kanca Adası'nda saklıyor. Zincirlerini kır.", t: "is", id: "ada_kan", n: 1, altin: 3, mal: { dn_civi: 50, yoldas_ozu: 12 } },
    { ad: "Kara Yelken", yazi: "Kanlı Okyanus'un efendisi hep o gemide. Batır.", t: "batir", id: "kara", n: 1, altin: 5, mal: { dn_direk: 1, dn_dumen: 1 } },
  ],
  firtina: [
    { ad: "Çalınan Yumurta", yazi: "Köz Adası'nda bir yumurta soğuyor. Yuvasına geri koy.", t: "is", id: "ada_koz", n: 1, altin: 3.4, mal: { yoldas_ozu: 18, yoldas_mamasi: 6 } },
    { ad: "Suyun Üstündeki Gölge", yazi: "Balıkçılar göğe bakmadan açılmıyor. Su Ejderi'ni indir.", t: "batir", id: "ejder", n: 2, altin: 4.4, mal: { efsun_tasi: 2, dark_ore: 30 } },
    { ad: "Közün Efendisi", yazi: "Ejderleri kızdıran, Köz Adası'nın tepesinde oturuyor.", t: "ada", id: "ada_koz", n: 1, altin: 6, mal: { dn_direk: 1, yem_ejder: 4 } },
  ],
  kadim: [
    { ad: "Üç Yazıt", yazi: "Suyun üstünde duran üç taş var. Yanlarından geç, yazıları uyansın.", t: "isaret", n: 3, altin: 4.6, mal: { kadim_toz: 20, yoldas_ozu: 20 } },
    { ad: "Derinlerin Bekçisi", yazi: "Yazıtlar uyanınca dipte bir şey de uyandı.", t: "batir", id: "bekci", n: 1, altin: 7, mal: { dn_yurek: 1 } },
    { ad: "Batık Taht", yazi: "Denizlerin ilk hükümdarı hâlâ tahtında. Karşısına çık.", t: "ada", id: "ada_kadim", n: 1, altin: 10, mal: { mavi_ruh: 3, efsun_tasi: 4 } },
  ],
};
/* Her gün üç iş */
export const GUNISI = [
  { ad: (n) => `${n} gemi batır`, t: "batir", n: 3 }, { ad: (n) => `Denizde ${n} balık tut`, t: "balik", n: 10 }, { ad: (n) => `${n} yüzen sandık topla`, t: "sandik", n: 5 },
  { ad: () => "Bir adanın beyini yen", t: "ada", n: 1 }, { ad: (n) => `${n} balık sürüsüne uğra`, t: "suru", n: 2 }, { ad: () => "Bir ticaret yükünü ulaştır", t: "yuk", n: 1 },
];
export const DGUN = () => Math.floor((simdi() + 10800) / 86400);
export const gunIsleri = (c) => { let h = DGUN() * 7919 + c.Name.length * 131; const l = GUNISI.map((_, i) => i), o = []; for (let i = 0; i < 3; i++) { h = (Math.imul(h ^ (h >>> 13), 1540483477) >>> 0) + 17; o.push(l.splice(h % l.length, 1)[0]); } return o; };

/* ---------- Kayıt: Ek.sy = { k: {deniz: keşif maskesi}, g: {deniz: [iş, ilerleme]}, h: [deniz, x, z] | null, a: {ada: [gün, kez]}, b: batan gemi, d: [gün, üç ilerleme, alınan maske], o: kaptan dövüşür } ---------- */
export const syHal = (c) => ({ k: {}, g: {}, h: null, a: {}, b: 0, d: [0, [0, 0, 0], 0], o: 0, ...c.Ek.sy });
export const syYaz = (c) => (c.Ek.sy = syHal(c));
export const gunHal = (c) => { const d = syHal(c).d; return d[0] === DGUN() ? d : [DGUN(), [0, 0, 0], 0]; };
export const kesifSay = (c, id) => { let m = syHal(c).k[id] ?? 0, n = 0; for (; m; m >>= 1) n += m & 1; return n; };
export const gorevi = (c, id) => { const [i, p] = syHal(c).g[id] ?? [0, 0]; return { i, p, g: DGOREV[id]?.[i] ?? null }; };
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const g = JSON.parse(ham.ToString()).sy;
    if (g) {
      const k = {}, i = {}, a = {};
      for (const d of Object.keys(SU)) { if (g.k?.[d]) k[d] = tam(g.k[d], 0, 1023); if (Array.isArray(g.g?.[d])) i[d] = [tam(g.g[d][0], 0, 3), tam(g.g[d][1], 0, 99)]; }
      for (const d of [...Object.values(SU).flatMap((s) => s.ada.map((x) => x[0])), KAYIP[0]]) if (d && Array.isArray(g.a?.[d])) a[d] = [tam(g.a[d][0], 0, 1e6), tam(g.a[d][1], 0, 1e6)];
      c.Ek.sy = { k, g: i, a, b: tam(g.b, 0, 1e7), o: tam(g.o, 0, 1), h: Array.isArray(g.h) && SU[g.h[0]] ? [g.h[0], tam(g.h[1], -600, 600), tam(g.h[2], -600, 600)] : null, d: Array.isArray(g.d) ? [tam(g.d[0], 0, 1e6), [0, 1, 2].map((n) => tam(g.d[1]?.[n], 0, 999)), tam(g.d[2], 0, 7)] : [0, [0, 0, 0], 0] };
    }
  } catch {}
  return c;
});
