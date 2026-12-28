// ELDORIA 0.9.0: beş yeni diyar. Her biri ayrı bir harita; seviyeye göre açılır ve giderek zorlaşır.
// Diyarlar aynı dünyanın uzak köşelerinde durur; geçitten ya da Harita penceresinden gidilir.
import { yontem, sar, V, olay, Box, Text, Btn, Icon, Show, KOMUT, oyun, tam, tasiGuc, kademe, xpTaban } from "./yenilikler.js";
import { yerlestir, bak, GECIT, krokiAna } from "./sehir.js";
import { DEFTER, PATRONLAR, YUMURTA, tilsimEkle } from "./yasam.js";
import { VALTHERIA } from "./valtheria.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;
const W = E.World.prototype;
const YARI = 100; // zemin karesinin yarısı
const R0 = 76; // yürünebilen yarıçap
const KAMP = { x: 0, z: -56, r: 13.5 }; // 2.7.5: kamplar genişledi, görevliler birbirinden sekiz metre uzakta
const DEV = { x: 0, z: 55 };
const YERLER = [[-34, -18], [34, -16], [-36, 25], [36, 27], [0, 6]];
/* 21-80 arası diyarların yolu başkadır: iki kol ve aradaki geçit. gorsel/yeni_zemin.py ile aynı noktalar */
const PLAN_B = {
  yer: [[24, -30], [-38, -26], [46, 4], [-5, 3], [-44, 22]],
  yol: [[0, -62, 0, -48], [0, -48, 9, -38], [9, -38, 24, -30], [24, -30, 40, -16], [40, -16, 46, 4], [46, 4, 38, 24], [38, 24, 20, 41], [20, 41, 0, 50], [0, -48, -18, -39], [-18, -39, -38, -26], [-38, -26, -50, -4], [-50, -4, -44, 22], [-44, 22, -26, 41], [-26, 41, 0, 50], [24, -30, 10, -13], [10, -13, -5, 3], [-5, 3, -24, 14], [-24, 14, -44, 22]],
  halka: [[0, -45], [24, -30], [40, -16], [46, 4], [38, 24], [20, 40], [0, 41], [-26, 40], [-44, 22], [-50, -4], [-38, -26], [-18, -39]],
};
export const yerleri = (d) => d.plan?.yer ?? YERLER;

/* On bölgenin yedisi ve iki dünya patronunun ini burada; Asteron, Noxar ve Kanlı Sınır ana haritada.
   k: hangi krallığın toprağı (1 Valtheria, 2 Drakonia, yoksa ortak), ust: bağlı olduğu bölge, dunya: dünya bossunun ini, zor: bossunun vuruş katı, gokRenk: göğün rengi
   Kimlikler eski diyarlardan kalma: dokular, yollar ve defter kayıtları onlara bağlı.
   canavar: [kimlik, ad, model, gücünün kökü, seviye, boy, renk]; dev: aynısı + unvan */
const D = (id, ad, sv, ac, x, z, o) => ({ id, ad, sv, ac, x, z, ...o });
const VAL = Object.fromEntries(VALTHERIA.map((d) => [d.id, d])); // 3.1.0: Valtheria'nın bölgeleri valtheria.js'te
export const DIYARLAR = [
  VAL.bozkir,
  VAL.ayaz,
  D("kuf", "Lanetli Orman", [5, 20], 5, 1800, 600, {
    k: 2, yazi: "Gölge kurtları, karanlık örümcekler ve lanetli yaratıklar", yeni: true, plan: PLAN_B, karanlik: 0.42, bulut: 0.7, zerre: [0, 0, 1, 0], gokRenk: [0.44, 0.25, 0.54],
    hava: [[0.33, 0.29, 0.42], [0.54, 0.50, 0.68], [0.31, 0.30, 0.35], [0.88, 0.82, 1], 14, 155], pal: 2,
    yerler: ["Karanlık Ağlar", "Lanetli Çukur", "Gölge Patikası", "Kemikli Açıklık", "Yürüyen Kökler"],
    canavar: [
      ["kf_orumcek", "Karanlık Örümcek", "spider", "ice_spider", 10, 1.15, [0.72, 0.55, 1.05]],
      ["kf_goblin", "Lanetli Goblin", "goblin", "ember_goblin", 12, 1.1, [0.8, 0.68, 1.1]],
      ["kf_sapka", "Gölge Avcısı", "wolf", "ash_wolf", 6, 1.05, [0.44, 0.38, 0.66]],
      ["kf_bekci", "Lanetli İskelet", "skeleton", "cursed_knight", 14, 1.1, [0.86, 0.76, 1.05]],
      ["kf_kok", "Kök Yürüyen", "guardian", "stone_golem", 17, 0.76, [0.66, 0.6, 0.72]],
    ],
    dev: ["kf_ana", "Ruh Golemi", "guardian", "ruin_guardian", 19, 1.3, [0.78, 0.56, 1.35], "Elit"],
  }),
  D("gunes", "Kara Vadi", [15, 30], 15, 1200, 1200, {
    k: 2, yazi: "Karanlık şövalyeler, taş yaratıklar ve elit düşmanlar", yeni: true, plan: PLAN_B, karanlik: 0.44, bulut: 0.6, zerre: [0, 0, 1, 0], gokRenk: [0.46, 0.22, 0.6],
    hava: [[0.30, 0.25, 0.40], [0.56, 0.50, 0.72], [0.35, 0.31, 0.42], [0.92, 0.80, 1], 26, 230], pal: 2,
    yerler: ["Tazı Koşusu", "Zehirli Yarıklar", "Taş Nöbetçiler", "Kırık Kule", "Şövalye Sırtı"],
    canavar: [
      ["kg_tazi", "Vadi Tazısı", "wolf", "ash_wolf", 16, 1.25, [0.5, 0.42, 0.66]],
      ["kg_yiyen", "Taş Kemiren", "spider", "crystal_spider", 19, 1.3, [0.75, 0.6, 1]],
      ["kg_dev", "Kara Taş Golemi", "guardian", "obsidian_golem", 25, 0.84, [0.62, 0.54, 0.8]],
      ["kg_rahip", "Kara Büyücü", "scout", "bone_archer", 23, 1.08, [0.7, 0.56, 0.9]],
      ["kg_muhafiz", "Karanlık Şövalye", "soldier", "cursed_knight", 21, 1.18, [1, 1, 1]],
    ],
    dev: ["kg_zulmet", "Lanetli Muhafız", "captain", "bone_king", 29, 1.6, [1, 1, 1], "Elit"],
  }),
  D("yayla", "Ateş Dağı", [40, 50], 40, 1200, 600, {
    ust: "sinir", dunya: true, zor: 1.1, yazi: "Kanlı Sınır'ın ardında. Ateş Ejderhası Ignar burada uyanır", yeni: true, plan: PLAN_B, aksam: 0.35, karanlik: 0.24, bulut: 0.62, zerre: [1, 0, 0, 0], gokRenk: [0.92, 0.42, 0.3],
    hava: [[0.54, 0.31, 0.23], [0.60, 0.47, 0.45], [0.48, 0.29, 0.21], [1, 0.74, 0.52], 28, 260], pal: 0,
    yerler: ["Kor Sırtı", "Kül Obası", "Buhar Kaynağı", "Avcı Kampı", "Lav Kapısı"],
    canavar: [
      ["yy_kurt", "Kor Sırtlanı", "wolf", "ash_wolf", 41, 1.3, [1.9, 0.72, 0.45]],
      ["yy_balta", "Ateş Goblini", "goblin", "ember_goblin", 43, 1.3, [1.7, 0.7, 0.45]],
      ["yy_domuz", "Alev Domuzu", "boar", "wild_boar", 42, 1.35, [1.8, 0.62, 0.42]],
      ["yy_kement", "Kül Avcısı", "scout", "bone_archer", 45, 1.1, [1.3, 0.8, 0.68]],
      ["yy_nine", "Lav Golemi", "guardian", "magma_golem", 48, 0.92, [1.5, 0.7, 0.5]],
    ],
    dev: ["yy_bork", "Ignar", "dragon", "ash_dragon", 45, 1.35, [2.3, 0.72, 0.36], "Ateş Ejderhası"],
  }),
  D("col", "Kadim Tapınak", [40, 60], 40, 0, 600, {
    yazi: "Kadim Mühür'ün sırları ve güçlü bosslar",
    hava: [[0.90, 0.80, 0.66], [0.68, 0.69, 0.75], [0.62, 0.50, 0.38], [1, 0.87, 0.65], 40, 290], pal: 3,
    yerler: ["Tapınak Yolu", "Kutsal Havuz", "Kemik Avlusu", "Mühür Sütunları", "Kum Denizi"],
    canavar: [
      ["cl_kurt", "Tapınak Çakalı", "wolf", "frost_wolf", 41, 1.3, [1.6, 1.15, 0.72]],
      ["cl_orumcek", "Mezar Örümceği", "spider", "crystal_spider", 45, 1.45, [1.6, 1.15, 0.72]],
      ["cl_iskelet", "Gömülü Muhafız", "skeleton", "cursed_knight", 49, 1.25, [1.35, 1.14, 0.88]],
      ["cl_okcu", "Mühür Okçusu", "scout", "bone_archer", 53, 1.14, [1.3, 1.08, 0.78]],
      ["cl_golem", "Kadim Golem", "guardian", "obsidian_golem", 57, 0.94, [1.5, 1.16, 0.76]],
    ],
    dev: ["cl_kagan", "Mühür Bekçisi", "skeleton", "bone_king", 60, 2.6, [1.7, 1.3, 0.66], "Tapınağın son rahibi"],
  }),
  D("batak", "Kara Vadi Derinlikleri", [60, 70], 58, -600, 0, {
    ust: "gunes", dunya: true, zor: 1.3, yazi: "Kara Vadi'nin dibi. Gölge Efendisi Morvax burada bekler", karanlik: 0.62, bulut: 1, zerre: [0, 0, 1, 0], gokRenk: [0.16, 0.09, 0.27],
    hava: [[0.17, 0.12, 0.29], [0.56, 0.48, 0.8], [0.35, 0.29, 0.48], [0.86, 0.74, 1], 14, 140], pal: 2,
    yerler: ["Işıksız Geçit", "Gölge Çukuru", "Uçurum Kapısı", "Suskun Taşlar", "Çağıran Sesler"],
    canavar: [
      ["bt_orumcek", "Karanlık Dokuyan", "spider", "crystal_spider", 60, 1.6, [0.62, 0.46, 1.1]],
      ["bt_goblin", "Gölge Yaratığı", "goblin", "ember_goblin", 62, 1.45, [0.42, 0.34, 0.62]],
      ["bt_ork", "Uçurum Şövalyesi", "captain", "glacier_orc", 64, 1.2, [1, 1, 1]],
      ["bt_golem", "Uçurum Golemi", "guardian", "obsidian_golem", 68, 1, [0.55, 0.44, 0.86]],
      ["bt_ruh", "Ruh Avcısı", "scout", "bone_archer", 62, 1.2, [0.56, 0.5, 0.86]],
    ],
    dev: ["bt_ana", "Morvax", "morvax", "bone_king", 65, 1.75, [1, 1, 1], "Gölge Efendisi"],
  }),
  D("kor", "Ejderha Tahtı", [60, 80], 60, 0, -600, {
    yazi: "Ejderha muhafızları, kadim yaratıklar ve yüksek seviye ekipman", karanlik: 0.22, bulut: 0.65, gokRenk: [0.86, 0.46, 0.36],
    hava: [[0.46, 0.30, 0.25], [0.52, 0.42, 0.42], [0.46, 0.27, 0.19], [1, 0.72, 0.52], 26, 230], pal: 0,
    yerler: ["Köpek Yatağı", "Yavru Yuvaları", "Lav Gölleri", "Muhafız Sırası", "Alev Siperi"],
    canavar: [
      ["kr_kurt", "Kor Köpeği", "wolf", "ash_wolf", 61, 1.5, [2.2, 0.75, 0.4]],
      ["kr_goblin", "Ejderha Yavrusu", "dragon", "ember_goblin", 65, 0.3, [1.7, 0.8, 0.5]],
      ["kr_golem", "Magma Golemi", "guardian", "magma_golem", 69, 1, [1.5, 0.7, 0.5]],
      ["kr_ork", "Ejderha Muhafızı", "captain", "glacier_orc", 73, 1.24, [1, 1, 1]],
      ["kr_okcu", "Alev Okçusu", "scout", "bone_archer", 77, 1.24, [1.6, 0.8, 0.6]],
    ],
    dev: ["kr_ejder", "Kızgan", "dragon", "ash_dragon", 80, 1.1, [1.2, 1.0, 0.9], "Tahtın bekçisi"],
  }),
  D("gok", "Mühür Yarığı", [80, 100], 80, 600, 600, {
    dunya: true, zor: 1.35, yarikGok: true, yazi: "Kadim varlığın gücü burada açığa çıkar", karanlik: 0.5, zerre: [0, 0, 1, 0], gokRenk: [0.72, 0.44, 1.05],
    hava: [[0.33, 0.26, 0.52], [0.58, 0.50, 0.84], [0.37, 0.32, 0.50], [0.92, 0.84, 1], 44, 330], pal: 2,
    yerler: ["Kırık Avlu", "Yankı Bahçesi", "Nöbet Sırası", "Mühür Kapısı", "Sessiz Teras"],
    canavar: [
      ["gk_kurt", "Yarık Tazısı", "wolf", "frost_wolf", 81, 1.6, [0.9, 0.7, 1.5]],
      ["gk_orumcek", "Boşluk Dokuyan", "spider", "crystal_spider", 85, 1.7, [0.9, 0.62, 1.6]],
      ["gk_iskelet", "Kadim Muhafız", "skeleton", "cursed_knight", 89, 1.5, [1.05, 0.95, 1.4]],
      ["gk_golem", "Enerji Koruyucusu", "guardian", "obsidian_golem", 97, 1.08, [1.0, 0.78, 1.7]],
      ["gk_okcu", "Mühür Gözcüsü", "scout", "bone_archer", 93, 1.3, [1.0, 0.86, 1.5]],
    ],
    dev: ["gk_ejder", "Azhur", "azhur", "ruin_guardian", 100, 2.1, [1, 1, 1], "Kadim Varlık"],
  }),
  VAL.gumus, VAL.buz, VAL.tac, VAL.harabe,
];
/* Defterdeki sıra eski kayıtlarla aynı kalsın: eski diyarların türleri kendi yerinde */
const DEFTER_SIRA = "bz_domuz bz_kurt bz_haydut bz_okcu bz_muhafiz bz_han bt_orumcek bt_goblin bt_golem bt_ork bt_ruh bt_ana cl_kurt cl_orumcek cl_iskelet cl_golem cl_okcu cl_kagan kr_kurt kr_goblin kr_golem kr_ork kr_okcu kr_ejder gk_kurt gk_golem gk_iskelet gk_okcu gk_orumcek gk_ejder yy_domuz yy_balta yy_kement yy_kurt yy_nine yy_bork kf_orumcek kf_goblin kf_kok kf_bekci kf_sapka kf_ana tz_akrep tz_sirtlan tz_asker tz_avci tz_golem tz_sah ay_kurt ay_orumcek ay_dev ay_nobetci ay_bekci ay_han kg_tazi kg_rahip kg_dev kg_muhafiz kg_yiyen kg_zulmet".split(" ");
/** Ana haritanın yüksek seviyeli yaratıkları (Kanlı Sınır) da aynı ölçekle kurulur; listeyi krallik.js doldurur */
export const EK_CANAVAR = [];
/** Zindan, kale, köprü gibi ek yerler (yerler.js doldurur). Diyar gibi davranırlar ama kampları ve sürüleri yoktur. */
export const EKYER = [];
/** Bu nokta hangi diyarda? Ana haritadaysa null. */
/** Kendi haritası olan başkentler (kent.js doldurur): { f, id, x, z, b: Yer, no } */
export const KENTLER = [];
export const kentBul = (p) => {
  const x = p.X ?? p.x, z = p.Z ?? p.z;
  for (const k of KENTLER) if ((x - k.x) ** 2 + (z - k.z) ** 2 < 46225) return k;
  return null;
};
/* Başkentler diyar sayılmaz: "evde mi" soruları eskisi gibi çalışır. Ana haritadan ayırt edilsin diye null yerine başka bir boş değer döner
   (Taçkent undefined, ikinci kent 0): diyar(a) === diyar(b) yine "aynı haritada mıyız" demektir. */
export const diyar = (p) => {
  const x = p.X ?? p.x, z = p.Z ?? p.z;
  if (x * x + z * z < 90000) return null;
  for (const d of DIYARLAR) if ((x - d.x) ** 2 + (z - d.z) ** 2 < (d.b ? 46225 : 32400)) return d;
  for (const d of EKYER) if ((x - d.x) ** 2 + (z - d.z) ** 2 < 32400) return d;
  for (const k of KENTLER) if ((x - k.x) ** 2 + (z - k.z) ** 2 < 46225) return k.no;
  return null;
};
/** Bölgenin ölçüleri: büyük bölgelerde (d.b) plandan gelir */
export const yari = (d) => (d?.b ? d.b.yari : YARI);
export const kampi = (d) => (d.b ? { x: d.b.plan.kamp[0], z: d.b.plan.kamp[1], r: d.b.plan.kamp[2] } : KAMP);
export const devi = (d) => (d.b ? { x: d.b.plan.dev[0], z: d.b.plan.dev[1], r: d.b.plan.dev[2] } : { ...DEV, r: 15 });
const kenari = (d, x, z) => (d.b ? d.b.kenar(x, z) : R0);

/* ---------- Veri: canavarlar, eşyalar, köylüler, yerleşim ---------- */
const tohum = (n) => () => ((n = Math.imul(n ^ (n >>> 15), 2246822519) + 2654435769), ((n ^ (n >>> 13)) >>> 0) / 4294967296);
const GOKLER = [
  ["warrior", "gok_kiran", "Gök Kıran", "sword", 47, { def: 11, crit: 0.07 }],
  ["ninja", "gok_pence", "Gök Pençeleri", "dagger", 46, { crit: 0.13 }],
  ["shaman", "gok_dal", "Gök Dalı", "staff", 47, { hp: 60, mp: 80, crit: 0.05 }],
  ["mage", "gok_goz", "Gök Gözü", "staff", 50, { mp: 90, crit: 0.08 }],
  ["archer", "gok_yay", "Gök Yayı", "bow", 47, { crit: 0.11 }],
  ["zihin", "gok_zihin", "Gök Ağırlığı", "sword", 49, { def: 8, crit: 0.05 }],
  ["rune", "gok_rune", "Gök Rünü", "sword", 47, { crit: 0.08 }],
  ["ejder", "gok_ejder", "Gök Ejderi", "staff", 47, { hp: 40, mp: 80, crit: 0.07 }],
];
/* 3.1.0: büyük bölgeler. Her yerin kendi süsü valtheria.js'te (d.kur); orman, sınır ve dağlar burada serpilir */
const buyukKur = (d, z, { ekle, serp, dolu, r, KAMP, DEV }) => {
  const b = d.b, p = d.plan;
  /* Av alanlarının ortası açık kalsın */
  for (const [x, y, yr] of p.yer) dolu.push([x, y, Math.min(11, yr - 2.5)]);
  if (p.kuzey) { ekle("gecit", p.kuzey[0], p.kuzey[1] + 3, 0, 1.15, 3); dolu.push([p.kuzey[0], p.kuzey[1], 6]); for (const s of [1, -1]) ekle("torch", p.kuzey[0] + 4.6 * s, p.kuzey[1] - 1, 0, 1.1, 3); }
  dolu.push([0, KAMP.z - 21, 5]);
  ekle("arch", 0, -121.5, 0, 1.7, 3); for (const s of [1, -1]) ekle("banner_ice", 5.4 * s, -119, 0, 1.2, 1), ekle("brazier", 3.4 * s, -117.6, 0, 0.9, 3);
  if (p.su) ekle("su_" + d.id, 0, 0, 0, 1, 3);
  for (const [m, x, y, yaw] of p.kopru) ekle(m, x, y, yaw, 1, 3), dolu.push([x, y, 7]);
  for (const [x, y, q] of p.engel) if (q > 0.5) dolu.push([x, y, q + 0.8]);
  if (p.buz) dolu.push([p.buz[0], p.buz[1], p.buz[2] + 1]);
  const dik = (x, y, m, s = 1, f = d.pal, yaw = r() * 360, yer) => (ekle(m, x, y, yaw, s, f), dolu.push([x, y, yer ?? { bush: 0.8, grave: 1.2, koza: 1.4, brazier: 1.2, crystal: 2, rock_c: 1.4 }[m] ?? 2 * s]));
  const ayir = (x, y, w) => dolu.push([x, y, w]);
  /* bina: yeni yapıların ön yüzü -z'dedir; yon baktığı yöndür */
  const bina = (m, x, y, yon = 180, s = 1) => (ekle(m, x, y, yon + 180, s, 3), dolu.push([x, y, m === "yol_tabelasi" || m === "gunes_anit" ? 1.4 : 4 * s]));
  d.kur({ ekle, bina, dik, dolu, r, ayir });
  /* Orman */
  for (const [m, n, ara, s = [0.85, 1.25], f = d.pal] of d.orman) {
    for (let i = 0, k = 0; i < n * 16 && k < n; i++) {
      const a = r() * 6.2832, u = 138 * Math.sqrt(r()), x = Math.sin(a) * u, y = Math.cos(a) * u;
      if (u > b.kenar(x, y) + 5 || dolu.some(([q, w, e]) => Math.abs(x - q) < e + ara && Math.hypot(x - q, y - w) < e + ara) || (ara > 0.15 && yolda_(p.yol, x, y))) continue;
      ekle(m, x, y, r() * 360, s[0] + (s[1] - s[0]) * r(), f);
      if (ara > 0.5) dolu.push([x, y, ara * 0.5]);
      k++;
    }
  }
  /* Su kıyısında sazlar */
  if (d.sazlik) for (let i = 0; i < d.sazlik; i++) { const [x, y, q] = p.engel[Math.floor(r() * p.engel.length)]; if (q < 1) continue; const a = r() * 6.28; ekle("saz", x + Math.sin(a) * (q + 0.9), y + Math.cos(a) * (q + 0.9), r() * 360, 0.9 + r() * 0.4, 3); }
  /* Sınır: yakın duvar, arkasında ikinci sıra, en geride dağlar */
  const [yakin, sy, pal, uzak, dag] = d.kenar;
  const sira = (l, n, u0, u1, s, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + r() * 0.06, x = Math.sin(a), y = Math.cos(a), u = b.kenar(x, y) + u0 + r() * (u1 - u0); if (p.kuzey && Math.hypot(x * u - p.kuzey[0], y * u - p.kuzey[1]) < 11) continue; if (Math.abs(x * u) < 7 && y < 0 && u < 130) continue; ekle(l[i % l.length], x * u, y * u, r() * 360, s[0] + (s[1] - s[0]) * r(), f); } };
  sira(yakin, 92, 4, 12, sy, pal);
  sira(uzak, 60, 16, 32, [sy[0] * 1.15, sy[1] * 1.15], pal);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832 + 0.2 + r() * 0.1, u = 226 + r() * 14; ekle(dag, Math.sin(a) * u, Math.cos(a) * u, r() * 360, 0.95 + r() * 0.35, dag === "spire" ? 0 : 3); }
};
const yolda_ = (yol, x, y) => yol.some(([a, b, e, f, w]) => {
  const g = w + 1.2;
  if (x < Math.min(a, e) - g || x > Math.max(a, e) + g || y < Math.min(b, f) - g || y > Math.max(b, f) + g) return false;
  const t = Math.max(0, Math.min(1, ((x - a) * (e - a) + (y - b) * (f - b)) / ((e - a) ** 2 + (f - b) ** 2 || 1)));
  return Math.hypot(x - a - (e - a) * t, y - b - (f - b) * t) < g;
});

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  /* Son kademe eşyalar */
  yaz("items", [
    ...oku("items"),
    ...GOKLER.map(([cls, id, name, icon, atk, ek]) => ({ id, name, type: "weapon", cls, level: 19, rarity: "ancient", price: 5200, icon, desc: "Göğün ışığından dövüldü.", atk, ...ek })),
    { id: "gok_migfer", name: "Gök Miğferi", type: "helm", level: 18, rarity: "ancient", price: 4200, icon: "helm", desc: "Takınca rüzgârın sesi kesilir.", def: 20, hp: 135, crit: 0.03 },
    { id: "gok_zirh", name: "Gök Zırhı", type: "armor", level: 19, rarity: "ancient", price: 5600, icon: "armor", desc: "Bulut kadar hafif, dağ kadar sağlam.", def: 36, hp: 240 },
    { id: "gok_muhur", name: "Gök Mührü", type: "ring", level: 20, rarity: "ancient", price: 6400, icon: "ring", desc: "İçinde küçük bir yıldız döner.", atk: 28, def: 13, hp: 190, mp: 80, crit: 0.09 },
  ]);
  /* Canavarlar: ana haritadaki bir türün gücü istenen seviyeye taşınır */
  const mon = oku("monsters"), bul = Object.fromEntries(mon.map((m) => [m.id, m]));
  const yakin = (sv) => ["ember_goblin", "glacier_orc", "stone_golem", "bone_knight"].map((k) => bul[k]).sort((a, b) => Math.abs(a.level - sv) - Math.abs(b.level - sv))[0];
  const yeni = [];
  /* 15. seviyeye kadar yumuşak, sonra giderek sert; geçiş bir seviyede değil on seviyede olur */
  const gecis22 = (lv) => Math.max(0, Math.min(1, (lv - 17) / 9));
  const sert = (lv) => (lv <= 14 ? 1 : lv < 26 ? 1 + ((lv - 14) / 12) * 0.668 : 1.6 + (Math.min(80, lv) - 22) * 0.017);
  const tasi = ([id, name, model, kok, lv, scale, tint], boss, title, d) => {
    const a = bul[kok], o = lv / a.level, yeniOlcek = lv > 22;
    const drops = boss
      ? [
          { item: "dark_ore", chance: 1, min: 4, max: 8 }, { item: "efsun_tasi", chance: 1, min: 1, max: 2 }, { item: "kadim_toz", chance: 1, min: 1, max: 3 }, { item: YUMURTA, chance: 0.12, min: 1, max: 1 },
          ...(lv > 24 ? kademe(lv).map((item, i) => ({ item, chance: [0.38, 0.28, 0.25, 0.18][i], min: 1, max: 1 })) : lv >= 19 ? [{ item: "class_weapon_6", chance: 0.3, min: 1, max: 1 }, { item: "gok_migfer", chance: 0.22, min: 1, max: 1 }, { item: "gok_zirh", chance: 0.2, min: 1, max: 1 }, { item: "gok_muhur", chance: 0.1, min: 1, max: 1 }] : lv >= 14 ? [{ item: "class_weapon_5", chance: 0.4, min: 1, max: 1 }, { item: "dragon_helm", chance: 0.28, min: 1, max: 1 }, { item: "dragon_plate", chance: 0.25, min: 1, max: 1 }, { item: "ancient_seal", chance: 0.06, min: 1, max: 1 }] : [{ item: "class_weapon_4", chance: 0.5, min: 1, max: 1 }, { item: "knight_helm", chance: 0.35, min: 1, max: 1 }, { item: "knight_plate", chance: 0.35, min: 1, max: 1 }, { item: "guardian_heart", chance: 0.15, min: 1, max: 1 }]),
        ]
      : [
          { item: lv >= 9 ? "dark_ore" : "ruin_stone", chance: 0.5, min: 1, max: 2 }, { item: "health_potion", chance: 0.12, min: 1, max: 1 }, { item: "mana_potion", chance: 0.1, min: 1, max: 1 },
          ...(lv > 22 ? kademe(lv).map((item, i) => ({ item, chance: [0.03, 0.022, 0.02, 0.013][i], min: 1, max: 1 })) : lv >= 19 ? [{ item: "class_weapon_6", chance: 0.008, min: 1, max: 1 }, { item: "gok_migfer", chance: 0.007, min: 1, max: 1 }, { item: "class_weapon_5", chance: 0.03, min: 1, max: 1 }] : lv >= 14 ? [{ item: "class_weapon_5", chance: 0.022, min: 1, max: 1 }, { item: "dragon_helm", chance: 0.016, min: 1, max: 1 }, { item: "dragon_plate", chance: 0.014, min: 1, max: 1 }] : lv >= 9 ? [{ item: "class_weapon_4", chance: 0.045, min: 1, max: 1 }, { item: "knight_helm", chance: 0.035, min: 1, max: 1 }, { item: "knight_plate", chance: 0.03, min: 1, max: 1 }] : [{ item: "class_weapon_3", chance: 0.05, min: 1, max: 1 }, { item: "scout_helm", chance: 0.04, min: 1, max: 1 }, { item: "ruin_plate", chance: 0.035, min: 1, max: 1 }]),
        ];
    const b = boss ? a : { ...yakin(lv), ...{ hp: (yakin(lv).hp + a.hp * Math.pow(yakin(lv).level / a.level, 1.6)) / 2, atk: (yakin(lv).atk + a.atk * Math.pow(yakin(lv).level / a.level, 0.95)) / 2 } };
    const p = lv / b.level, g = yeniOlcek ? tasiGuc(b.level, lv) : { hp: Math.pow(p, 1.5), atk: Math.pow(p, 0.9), def: Math.pow(p, 0.8), xp: Math.pow(p, 1.25) };
    yeni.push(tilsimEkle({ ...a, id, name, level: lv, model, scale, tint, ...(title ? { title } : {}), hp: Math.round(b.hp * g.hp * (boss ? 1 + (kok === "ash_dragon" ? 0.85 : 2.2) * gecis22(lv) : 1) * (boss && d.dunya ? 1.7 : 1)), atk: Math.round(b.atk * g.atk * (boss ? (1 + 0.9 * gecis22(lv)) * (d.zor ?? 1) : sert(lv))), def: Math.round(b.def * g.def), xp: boss && lv > 22 ? Math.round(xpTaban(lv) * (d.dunya ? 0.1 : 0.05)) : Math.round(b.xp * g.xp * (boss ? 0.55 : 1)), gold: b.gold.map((g) => Math.round(g * p * (boss ? 0.6 : 1))), respawn: boss ? (d.dunya ? 1800 : 240) : 16, boss: !!boss, drops, radius: boss ? Math.max(a.radius ?? 0.8, model === "dragon" ? 2.4 : 1.1) : (a.radius ?? 0.5) * Math.min(1.3, scale / (a.scale || 1)) }));
  };
  /* 3.1.0: ilk yedi seviye, eski başlangıç sürülerinin gücünde [can, saldırı, savunma, deneyim] */
  const ILK = [[1, 58, 8, 2, 12], [2, 72, 10, 3, 17], [4, 100, 12, 5, 38], [7, 168, 20, 7, 73]];
  const ilkGuc = (m) => {
    const i = Math.max(0, ILK.findLastIndex((x) => m.level >= x[0])), a = ILK[i], b = ILK[Math.min(i + 1, ILK.length - 1)], t = b === a ? 0 : (m.level - a[0]) / (b[0] - a[0]), v = (k) => Math.round(a[k] + (b[k] - a[k]) * t);
    Object.assign(m, { hp: v(1), atk: v(2), def: v(3), xp: v(4) });
  };
  /* Elit kampları: birkaç iri yaratık, sürüden üç kat dayanıklı */
  const elitGuc = (m) => Object.assign(m, { hp: Math.round(m.hp * 2.7), atk: Math.round(m.atk * 1.22), xp: Math.round(m.xp * 3.3), gold: m.gold.map((v) => v * 4), respawn: 45, drops: [...m.drops.map((o) => (/_migfer|_zirh|_helm|_plate|_cap|_armor|class_weapon|_yuzuk|_ring/.test(o.item) ? { ...o, chance: Math.min(0.3, +(o.chance * 4).toFixed(3)) } : o)), { item: "kadim_toz", chance: 0.35, min: 1, max: 2 }, { item: "efsun_tasi", chance: 0.06, min: 1, max: 1 }] });
  for (const d of DIYARLAR) {
    for (const m of d.canavar) {
      tasi(m, false, m[7] ?? "", d);
      const y = yeni[yeni.length - 1];
      if (y.level < 7) ilkGuc(y);
      if (m[0] === "bz_domuz") y.drops = [{ item: "boar_hide", chance: 0.75, min: 1, max: 1 }, ...y.drops]; // ilk görevlerden biri post ister
      if (m[7]) elitGuc(y);
    }
    tasi(d.dev, true, d.dev[7], d);
  }
  for (const m of EK_CANAVAR) tasi(m, false, m[7] ?? "", {});
  yaz("monsters", [...mon, ...yeni]);

  /* Kampta tüccar, demirci ve şifacı; hepsi üç krallığa da hizmet eder */
  const koy = oku("npcs");
  const soz = { merchant: "Kervan uzak yoldan geldi. Fiyatım aynı, manzaram güzel.", smith: "Seyyar örs de örstür. Uzat bakalım.", healer: "Buraya kadar gelen yorulur. Otur, soluklan." };
  yaz("npcs", [...koy, ...[["merchant", "Kervancı", "npc_merchant_k", "Aysu"], ["smith", "Seyyar Demirci", "npc_smith", "Tolga"], ["healer", "Yol Şifacısı", "npc_healer", "Bengü"]].map(([rol, unvan, model, ad]) => ({ ...koy.find((n) => n.id === rol + "_fire"), id: rol + "_yol", name: ad, title: unvan, model, faction: "", lines: [soz[rol]] }))]);

  /* Yerleşim */
  const z = oku("zone");
  const c = (a) => ({ t: "c", a, b: 0 });
  Object.assign(z.colliders, { kaktus: c(0.45), tapinak: { t: "b", a: 11.4, b: 6.8 }, ejder_taht: { t: "b", a: 6.8, b: 4.8 }, muhur_halka: { t: "b", a: 7.5, b: 3.7 }, lanetli_agac: c(2.7), kara_kule: c(4.6), degirmen: c(3), palmiye: c(0.32), kece_cadir: c(2.45), kumtasi: c(2.3), saz: null, nilufer: null, lav_gol: c(2.95), bazalt: c(1.7), gok_sutun: c(0.85), ucan_ada: null, bulut: null, gecit: { t: "b2", a: 2.25, b: 0.42 }, gemi_kucuk: c(2.6), samandira: c(0.7), baba: c(0.3), ag_aski: c(1.2), koza: c(0.9),
    /* 3.1.0 yapıları */
    ev_a: { t: "b", a: 3.45, b: 3.75 }, ev_b: { t: "b", a: 4.9, b: 3.5 }, ev_c: { t: "b", a: 3.3, b: 3.3 }, lonca_konagi: { t: "b", a: 8.9, b: 6.6 }, gorev_evi: { t: "b", a: 5.4, b: 4.6 }, gorev_panosu: { t: "b", a: 1.95, b: 0.3 }, depo_bina: { t: "b", a: 6.5, b: 4.6 }, simyahane: c(4.0), silahhane: { t: "b", a: 4.9, b: 3.7 }, pazar_hali: { t: "b2", a: 5.4, b: 3.4 }, oyuncu_tezgahi: { t: "b", a: 1.3, b: 0.85 }, ahir: { t: "b", a: 4.9, b: 3.2 },
    avci_kulubesi: { t: "b", a: 3.1, b: 2.7 }, magara_agzi: c(5.4), buz_magara: c(5.4), kale_harabe: { t: "b", a: 9.4, b: 3.4 }, gunes_tapinagi: { t: "b", a: 11.2, b: 8.6 }, gunes_anit: c(1.5), kral_kirik: { t: "b", a: 5.2, b: 2.5 }, tac_kemer: { t: "b2", a: 4.3, b: 1.95 }, yol_tabelasi: c(0.3), su_kemeri: { t: "b", a: 10.2, b: 1.4 }, tas_kopru: null, ahsap_kopru: null, su_bozkir: null, su_ayaz: null, su_gumus: null, su_tac: null, su_harabe: null });
  for (const d of DIYARLAR) {
    const r = tohum(d.x * 7 + d.z * 13 + 5), KAMP = kampi(d), DEV = devi(d);
    const dolu = [[KAMP.x, KAMP.z, KAMP.r - 2], [DEV.x, DEV.z, DEV.r + 0.5]];
    const ekle = (m, x, y, don = r() * 360, s = 1, f = d.pal, yuk) => z.props.push({ m, x: +(d.x + x).toFixed(2), z: +(d.z + y).toFixed(2), r: +don.toFixed(1), s: +s.toFixed(2), f, ...(yuk !== undefined ? { y: yuk } : {}) });
    /* Kamp */
    ekle("gecit", KAMP.x, KAMP.z - 8.5, 0, 1, 3);
    const yurt = "tent";
    ekle(yurt, -11.8, KAMP.z - 5.6, 60, 0.95, 3);
    ekle(yurt, 11.8, KAMP.z - 5.6, -60, 0.95, 3);
    ekle("torch", -5.0, KAMP.z + 10.6, 0, 1, 3);
    ekle("torch", 5.0, KAMP.z + 10.6, 0, 1, 3);
    ekle("crate", -12.8, KAMP.z + 2.4, 20, 1, 3);
    ekle("barrel", -12.4, KAMP.z + 0.8, 0, 1, 3);
    ekle("cart", 13, KAMP.z + 2.2, 110, 1, 3);
    /* Krallığın kendi toprağında kampta onun sancağı dalgalanır, ortak bölgelerde ikisi de */
    for (const s of [1, -1]) { const f = d.k ?? (s > 0 ? 2 : 1); ekle(f === 1 ? "banner_ice" : "banner_shadow", 3.4 * s, KAMP.z - 6.6, 0, 1.05, f); dolu.push([3.4 * s, KAMP.z - 6.6, 0.8]); }
    z.npcs.push({ id: "merchant_yol", x: d.x + 9.4, z: d.z + KAMP.z + 3, yaw: 285 }, { id: "smith_yol", x: d.x - 9.4, z: d.z + KAMP.z + 3, yaw: 75 }, { id: "healer_yol", x: d.x - 7.4, z: d.z + KAMP.z - 4.9, yaw: 30 });
    dolu.push([0, KAMP.z - 8.5, 4], [-7.6, KAMP.z - 4.4, 4], [7.6, KAMP.z - 4.4, 4], [9.4, KAMP.z + 1.4, 2]);
    /* Bölgeler ve sürüler */
    yerleri(d).forEach(([x, y, yr], i) => {
      z.regions.unshift({ name: d.yerler[i], x: d.x + x, z: d.z + y, r: yr ?? 14 });
      const m = d.canavar[i];
      if (m[7]) return void z.spawns.push(...[[-4.5, 1.5, 1], [4.5, 1.5, 1], [0, -5, 1], [0.5, 5.5, 1]].map(([dx, dz, n]) => ({ monster: m[0], x: d.x + x + dx, z: d.z + y + dz, r: 1.6, count: n })));
      for (const [dx, dz, n] of [[-5, 3, 3], [5, -2, 3], [0, -7, 2]]) z.spawns.push({ monster: m[0], x: d.x + x + dx, z: d.z + y + dz, r: 4.5, count: n });
    });
    z.regions.unshift({ name: d.dev[1] + " Meydanı", x: d.x + DEV.x, z: d.z + DEV.z, r: DEV.r }, { name: d.ad + " Kampı", x: d.x + KAMP.x, z: d.z + KAMP.z, r: KAMP.r });
    z.spawns.push({ monster: d.dev[0], x: d.x + DEV.x, z: d.z + DEV.z, r: 0.01, count: 1 });
    const yolda = (x, y) => d.b ? d.plan.yol.some(([a, b, e, f, w]) => {
      const t = Math.max(0, Math.min(1, ((x - a) * (e - a) + (y - b) * (f - b)) / ((e - a) ** 2 + (f - b) ** 2 || 1)));
      return Math.hypot(x - a - (e - a) * t, y - b - (f - b) * t) < w + 1.2;
    }) : (!d.plan && Math.abs(x) < 4.2 && y > -62 && y < 44) || (d.plan?.yol ?? [[2, -30, 34, -16], [34, -16, 42, 0], [42, 0, 36, 27], [36, 27, 3, 40], [0, -28, -34, -18], [-34, -18, -42, 2], [-42, 2, -36, 25], [-36, 25, 0, 40]]).some(([a, b, e, f]) => {
      const t = Math.max(0, Math.min(1, ((x - a) * (e - a) + (y - b) * (f - b)) / ((e - a) ** 2 + (f - b) ** 2)));
      return Math.hypot(x - a - (e - a) * t, y - b - (f - b) * t) < 4;
    });
    const serp = (m, n, { ic = 0, dis = R0 + 6, ara = 2, s = [0.85, 1.25], f = d.pal, yer, yolsuz = true, sinir = 0 } = {}) => {
      let k = 0;
      for (let i = 0; i < n * 14 && k < n; i++) {
        const a = r() * 6.2832, u = yer ? yer[2] * Math.sqrt(r()) : Math.sqrt(ic * ic + (dis * dis - ic * ic) * r());
        const x = (yer?.[0] ?? 0) + Math.sin(a) * u, y = (yer?.[1] ?? 0) + Math.cos(a) * u;
        if (Math.hypot(x, y) < sinir) continue;
        if ((yolsuz && yolda(x, y)) || dolu.some(([p, q, w]) => Math.hypot(x - p, y - q) < w + ara)) continue;
        ekle(m, x, y, r() * 360, s[0] + (s[1] - s[0]) * r(), f);
        if (ara > 0.5) dolu.push([x, y, ara]);
        k++;
      }
    };
    /* Kenar: her diyarın kendi duvarı */
    const kenar = (l, n, u, s, f = d.pal) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832 + r() * 0.08, w = u + r() * 7;
        ekle(l[i % l.length], Math.sin(a) * w, Math.cos(a) * w, r() * 360, s[0] + (s[1] - s[0]) * r(), f);
      }
    };
    const dik = (x, y, m, s, f = d.pal) => (ekle(m, x, y, r() * 360, s, f), dolu.push([x, y, 3 * s]));
    if (d.b) { buyukKur(d, z, { ekle, serp, dolu, r, KAMP, DEV }); continue; }
    if (d.id === "batak") {
      /* Kara Vadi Derinlikleri: dibi mor ışıkla çatlamış karanlık */
      kenar(["rock_b", "bazalt", "rock_b", "bazalt"], 56, 80, [1.4, 2.6]);
      kenar(["cliff"], 22, 93, [1.6, 2.4]);
      for (const [x, y, k] of [[-44, -14, 2.2], [-27, -29, 1.7], [45, -24, 2.4], [-20, 10, 1.6], [22, 8, 1.8], [-47, 34, 2.1], [48, 20, 1.9], [18, -40, 1.6]]) dik(x, y, "crystal", k, 2);
      ekle("kara_kule", 0, 80, 0, 1.35, 2, -0.8);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + 0.3; ekle(i % 2 ? "obelisk" : "column_broken", Math.sin(a) * 17.4, 55 + Math.cos(a) * 17.4, (a * 180) / Math.PI, 1.3, 2); }
      for (const [x, y, a] of [[-32, 28, 40], [-40, 20, 160], [38, 32, 220], [30, 22, 20]]) dik(x, y, "statue", 1.2, 2);
      ekle("ribs", -14, -22, 60, 2, 3); ekle("skull", 14, 24, 200, 1.6, 3); dolu.push([-14, -22, 5], [14, 24, 3.4]);
      serp("shadow_tree", 26, { ara: 3.4, s: [1, 1.7] }); serp("dead_tree", 18, { ara: 2.6, s: [1, 1.5] }); serp("crystal", 24, { ara: 1.8, s: [0.7, 1.4], f: 2 }); serp("grave", 14, { ara: 1.5, f: 2 }); serp("rock_b", 12, { ara: 3, s: [0.8, 1.4] }); serp("bones", 24, { ara: 0.4 }); serp("rubble", 50, { ara: 0.2 }); serp("mushroom", 36, { ara: 0.2, s: [1, 1.7] });
    } else if (d.id === "col") {
      /* Kadim Tapınak: kumdan çıkan sütunlu yol, yıkık avlu, kutsal havuz */
      kenar(["kumtasi", "rock_b", "kumtasi"], 34, 82, [1.2, 2.1]);
      kenar(["kumtasi"], 14, 108, [3.2, 5]);
      for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const y = -40 + i * 9.4; if (Math.abs(y + 26) < 3) continue; const kir = r() < 0.34; ekle(kir ? "column_broken" : "gok_sutun", s * 7.2, y, r() * 360, kir ? 1.3 : 1.12, 3); dolu.push([s * 7.2, y, 1.5]); }
      ekle("tapinak", 0, 79.5, 0, 1, 3, -0.4); ekle("arch", 0, -46.4, 0, 1.35, 3); ekle("arch", 0, 38.4, 0, 1.5, 3);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + 0.31; ekle(i % 3 ? "gok_sutun" : "column_broken", Math.sin(a) * 17.2, 55 + Math.cos(a) * 17.2, 0, 1.2, 3); }
      dik(38, -22, "pool", 1.35, 1); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; ekle("palmiye", 38 + Math.sin(a) * (5 + r() * 2), -22 + Math.cos(a) * (5 + r() * 2), r() * 360, 0.9 + r() * 0.35, 3); }
      ekle("ribs", -40, 30, 40, 1.5, 3); ekle("ribs", -30, 21, 100, 1.2, 3); ekle("skull", -44, 21, 60, 1.1, 3); dolu.push([-40, 30, 4], [-44, 21, 3]);
      for (const [x, y] of [[43, 33], [30, 36], [46, 20], [27, 20]]) dik(x, y, "obelisk", 1.4, 3);
      for (const [x, y, a] of [[-14, -14, 90], [14, -8, 270], [-14, 16, 90], [14, 20, 270]]) ekle("statue", x, y, a, 1.25, 3), dolu.push([x, y, 1.8]);
      for (const [x, y] of [[-4, -30], [4, -30], [-4, 30], [4, 30]]) ekle("brazier", x, y, 0, 1, 3), dolu.push([x, y, 1.1]);
      serp("wall_ruin", 10, { ara: 3, f: 3 }); serp("kaktus", 22, { ara: 2.2, s: [0.75, 1.35], f: 3 }); serp("rock_c", 24, { ara: 1.4 }); serp("bones", 16, { ara: 0.5 }); serp("palmiye", 8, { ara: 3, f: 3 }); serp("rubble", 60, { ara: 0.2 });
    } else if (d.id === "kor") {
      /* Ejderha Tahtı: lav gölleri, yuvalar, eski ejderhaların kemikleri */
      kenar(["bazalt", "lava_rock", "bazalt", "rock_b"], 48, 79, [1.3, 2.2]);
      kenar(["spire"], 13, 172, [0.9, 1.25], 0);
      [[40, -4], [45, -26], [-18, 6], [18, 14], [-46, 14], [-24, 36], [22, -44], [48, 38]].forEach(([x, y], i) => dik(x, y, "lav_gol", 0.95 + (i % 3) * 0.2, 0));
      for (const [x, y, k] of [[27, -24, 1], [42, -14, 0.85], [30, -8, 0.9]]) ekle("ejder_yuva", x, y, r() * 360, k, 0), dolu.push([x, y, 3.2]);
      for (const [x, y] of [[33, -22], [37, -20], [36, -11], [31, -13]]) ekle("yumurta", x, y, r() * 360, 0.9, 0), dolu.push([x, y, 1.1]);
      for (const [x, y, a, k] of [[-30, -34, 40, 2.1], [22, 36, 120, 2.3], [-50, 34, 200, 1.8]]) ekle("ribs", x, y, a, k, 3), dolu.push([x, y, 5]);
      ekle("skull", -10, 34, 30, 2.2, 3); dolu.push([-10, 34, 4]);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + 0.31; ekle(i % 2 ? "statue" : "obelisk", Math.sin(a) * 17.4, 55 + Math.cos(a) * 17.4, (a * 180) / Math.PI + 180, 1.45, 0); }
      ekle("ejder_taht", 0, 78, 0, 1.25, 3, -0.5); ekle("hazine", -12.4, 65, 40, 1.1, 3); ekle("hazine", 12.6, 64, 300, 1.1, 3); ekle("hazine", 9.4, 71, 20, 0.9, 3);
      serp("bazalt", 26, { ara: 3, s: [0.7, 1.4] }); serp("lava_rock", 24, { ara: 2.4, f: 0 }); serp("dead_tree", 14, { ara: 2.4 }); serp("vent", 14, { ara: 2.2, f: 0 }); serp("bones", 20, { ara: 0.4 }); serp("rubble", 40, { ara: 0.2 });
    } else if (d.id === "yayla") {
      /* Ateş Dağı: yanardağın eteği */
      kenar(["lava_rock", "bazalt", "rock_b", "bazalt"], 52, 80, [1.3, 2.3], 0);
      for (let i = 0; i < 9; i++) { const a = 0.62 + (i / 8) * 5.04; ekle("spire", Math.sin(a) * 174, Math.cos(a) * 174, r() * 360, 0.85 + r() * 0.35, 0); } // kuzey açık: yanardağ görünsün
      ekle("volcano", 0, 176, 114, 1.25, 0, -9);
      [[-26, 5], [20, -4], [58, 20], [-58, 8], [-22, -18], [36, -40], [-8, 30], [52, -20]].forEach(([x, y], i) => dik(x, y, "lav_gol", 1 + (i % 3) * 0.22, 0));
      for (const [x, y, a] of [[-50, -33, 60], [-31, -39, 160], [-50, -17, 100]]) ekle("tent", x, y, a, 0.95, 0), dolu.push([x, y, 3.2]);
      for (const [x, y, a] of [[-10, 8, 35], [2, -6, 120]]) ekle("barricade", x, y, a, 1, 3), dolu.push([x, y, 1.8]);
      for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.2832 + 0.28; ekle("bazalt", Math.sin(a) * 18.6, 55 + Math.cos(a) * 18.6, r() * 360, 0.75 + r() * 0.5, 0); }
      ekle("ribs", 14, 34, 70, 2, 3); ekle("skull", -13, 37, 160, 1.7, 3); dolu.push([14, 34, 5], [-13, 37, 3.6]);
      serp("lava_rock", 26, { ara: 2.4, f: 0 }); serp("bazalt", 18, { ara: 3, s: [0.7, 1.3], f: 0 }); serp("dead_tree", 24, { ara: 2.6, s: [0.9, 1.4], f: 0 }); serp("vent", 16, { ara: 2.2, f: 0 }); serp("bones", 18, { ara: 0.4 }); serp("rubble", 50, { ara: 0.2 });
    } else if (d.id === "kuf") {
      /* Lanetli Orman: gölge ağaçları, dev mantarlar, yutulmuş köyün taşları */
      kenar(["shadow_tree", "dead_tree", "shadow_tree", "rock_b"], 60, 79, [1.3, 2.3]);
      kenar(["cliff"], 20, 92, [1.2, 1.7]);
      for (const [x, y] of [[-20, -10], [30, 14], [-58, 6], [54, -22]]) { dik(x, y, "pool", 1); for (let i = 0; i < 6; i++) { const a = r() * 6.28; ekle("saz", x + Math.sin(a) * 3.7, y + Math.cos(a) * 3.7, r() * 360, 1.1, 3); } }
      for (const [x, y, a] of [[8, 12, 20], [-14, 9, 75], [-10, -7, 130], [12, -4, 220]]) ekle("wall_ruin", x, y, a, 1, 2), dolu.push([x, y, 3]); // yutulmuş köy
      dik(0, 14, "well", 1, 2);
      ekle("lanetli_agac", 0, 79, 0, 1.55, 2, -0.6); dolu.push([0, 79, 8]);
      for (const [x, y] of [[32, -40], [16, -39], [33, -22]]) ekle("koza", x, y, r() * 360, 1.2, 3), dolu.push([x, y, 1.6]);
      for (const [x, y, k] of [[56, 8, 1.7], [38, 13, 1.4], [-52, 30, 1.8], [-30, -34, 1.4]]) dik(x, y, "crystal", k, 2);
      serp("shadow_tree", 78, { ara: 2.9, s: [1.1, 2.1] }); serp("big_mushroom", 30, { ara: 2.2, s: [0.9, 2] }); serp("dead_tree", 26, { ara: 2.6, s: [1, 1.5] }); serp("grave", 12, { ara: 1.5, f: 2 }); serp("log", 9, { ara: 2 }); serp("mushroom", 70, { ara: 0.2, s: [1, 1.8] }); serp("fern", 100, { ara: 0.2, s: [1, 1.9] });
    } else if (d.id === "gunes") {
      /* Kara Vadi: kara taş nöbetçiler, kırık kule, mor damarlı yer */
      kenar(["bazalt", "rock_b", "bazalt", "rock_b"], 54, 80, [1.4, 2.5]);
      kenar(["spire"], 14, 172, [0.95, 1.35]);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + 0.26; ekle(i % 3 ? "obelisk" : "gok_sutun", Math.sin(a) * 17.6, 55 + Math.cos(a) * 17.6, (a * 180) / Math.PI, i % 3 ? 1.35 : 1.05, 2); }
      for (const [x, y, k] of [[-26, 5, 2], [20, -4, 1.7], [58, 20, 2.2], [-58, 8, 1.8], [-22, -18, 1.5], [36, -40, 1.9]]) dik(x, y, "crystal", k, 2);
      ekle("kara_kule", -12, 18, 160, 1, 2); dolu.push([-12, 18, 6]);
      for (const [x, y, a] of [[3, 12, 0], [-13, -5, 180], [4, -5, 270]]) ekle("column_broken", x, y, a, 1.4, 2), dolu.push([x, y, 1.6]);
      for (const [x, y] of [[56, 9], [37, 8], [40, -6], [-52, 29], [-37, 30]]) dik(x, y, "statue", 1.25, 2);
      for (const [x, y] of [[14, -40], [31, -21], [-24, -40], [-44, -13], [50, 16], [30, 36], [-38, 36]]) ekle("brazier", x, y, 0, 1.1, 2), dolu.push([x, y, 1.2]);
      serp("bazalt", 24, { ara: 3, s: [0.8, 1.6] }); serp("column_broken", 14, { ara: 2 }); serp("grave", 14, { ara: 1.6 }); serp("dead_tree", 20, { ara: 2.4 }); serp("shadow_tree", 10, { ara: 3 }); serp("crystal", 14, { ara: 1.8, s: [0.6, 1.1] }); serp("bones", 16, { ara: 0.4 }); serp("rubble", 44, { ara: 0.2 });
    } else {
      /* Mühür Yarığı: havada kalmış adalar, mühür taşları, enerji sütunları */
      kenar(["bulut"], 46, 80, [1.6, 3], 2);
      kenar(["ucan_ada"], 18, 104, [1.1, 2.4], 2);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; ekle(i % 2 ? "gok_sutun" : "muhur_tasi", Math.sin(a) * 17.4, 55 + Math.cos(a) * 17.4, (a * 180) / Math.PI, i % 2 ? 1.2 : 1.5, 2); }
      for (const [x, y] of YERLER.slice(0, 4)) for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.6; ekle(i % 3 ? "gok_sutun" : "column_broken", x + Math.sin(a) * 12.4, y + Math.cos(a) * 12.4, r() * 360, 0.85 + r() * 0.2, 2); dolu.push([x + Math.sin(a) * 12.4, y + Math.cos(a) * 12.4, 1.4]); }
      ekle("muhur_halka", 0, 76.5, 0, 1.15, 2, -0.3); ekle("arch", 0, -20, 0, 1.3, 2); ekle("arch", 0, 37, 0, 1.5, 2);
      for (const [x, y, k] of [[-14, -6, 2.4], [15, 2, 2.1], [-50, 4, 2.6], [50, 6, 2.3], [16, 34, 2]]) dik(x, y, "crystal", k, 2);
      serp("crystal", 44, { ara: 1.8, s: [0.7, 1.7], f: 2 }); serp("obelisk", 12, { ara: 2.4, s: [0.9, 1.5], f: 2 }); serp("statue", 6, { ara: 3, f: 2 }); serp("column_broken", 14, { ara: 2, f: 2 }); serp("shadow_tree", 10, { ara: 3.4, s: [0.8, 1.3], f: 2 }); serp("rubble", 60, { ara: 0.2, f: 2 });
    }
  }
  /* Her başkentte bir geçit */
  for (const f of [1, 2]) {
    const [x, y] = yerlestir(f, ...GECIT);
    z.props.push({ m: "gecit", x: +x.toFixed(2), z: +y.toFixed(2), r: +((bak(...GECIT) + f * 120 + 360) % 360).toFixed(1), s: 0.92, f });
  }
  yaz("zone", z);
  DEFTER.push(...DEFTER_SIRA);
  for (const d of DIYARLAR) PATRONLAR.add(d.dev[0]);
};

/* ---------- Coğrafya ---------- */
/* Yürünemeyen dış kuşak: düz bir yamaç yerine kayalık sırtlar */
const rast = (i, j) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const deger = (x, z) => {
  const i = Math.floor(x), j = Math.floor(z);
  let a = x - i, b = z - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  return (rast(i, j) * (1 - a) + rast(i + 1, j) * a) * (1 - b) + (rast(i, j + 1) * (1 - a) + rast(i + 1, j + 1) * a) * b;
};
const sirt = (x, z, i) => {
  let v = 0, k = 0.55, f = 0.034, w = 1;
  for (let o = 0; o < 4; o++) {
    const q = 1 - Math.abs(deger(x * f + o * 17, z * f - o * 9) * 2 - 1);
    v += q * q * k * w;
    w = Math.min(1, q * 1.5);
    k *= 0.5;
    f *= 2.1;
  }
  const t = Math.min(1, i / 30);
  return t * t * (3 - 2 * t) * (7 + 24 * v);
};
const kay = (d, x, z) => {
  let h = 0.8 * Math.sin(x * 0.061 + d.x) * Math.cos(z * 0.055 - 0.4) + 0.42 * Math.sin(x * 0.13 + z * 0.11 + 0.7) + 0.14 * Math.sin(x * 0.4) * Math.sin(z * 0.36 + 2.1);
  if (d.id === "col") h = h * 0.8 + 0.5 * Math.sin((x * 0.8 + z * 0.35) * 0.32);
  h *= E.Zone.Flatten(x, z, KAMP.x, KAMP.z - 3, KAMP.r + 5, 10) * E.Zone.Flatten(x, z, DEV.x, DEV.z, 16, 8);
  const i = Math.sqrt(x * x + z * z) - (R0 + 1.5);
  if (i > 0) h += d.id === "gok" ? -Math.min(26, i * i * 0.05) : sirt(x + d.x, z + d.z, i);
  return h;
};
/* Büyük yerlerde sınırın ötesi kayalık sırttır */
const otesi = (b, x, z) => { const i = Math.sqrt(x * x + z * z) - (b.kenar(x, z) + 1.5); return i > 0 ? sirt(x + b.x, z + b.z, i) * (b.$sinir ? 0 : 1) : 0; };
yontem(E.Zone, "Height", function (eski, x, z) {
  const d = x * x + z * z > 90000 && (diyar({ X: x, Z: z }) || kentBul({ X: x, Z: z }));
  if (d?.b) return d.b.yuk(x - d.x, z - d.z) + otesi(d.b, x - d.x, z - d.z);
  if (d) return d.ek ? d.ek.yuk(x - d.x, z - d.z) : kay(d, x - d.x, z - d.z);
  const i = Math.sqrt(x * x + z * z) - (this.Bound + 2);
  return i > 0 ? eski(x, z) - i * i * 0.022 + sirt(x, z, i) : eski(x, z);
});
yontem(E.Zone, "PropHeight", function (eski, p) {
  const d = diyar(p) || kentBul(p);
  if (d?.b) {
    if (p.Model.startsWith("su_") && p.Model !== "su_kemeri") return -0.42;
    if (/_kopru$/.test(p.Model)) return 0;
    if (/^(peak|mountain|spire)$/.test(p.Model)) return -2;
    return taban(this, p, d.b.kenar(p.X - d.x, p.Z - d.z) - 1, d.x, d.z);
  }
  if (!d) return p.X * p.X + p.Z * p.Z > this.Bound * this.Bound && p.X * p.X + p.Z * p.Z < 90000 ? Math.min(eski(p), taban(this, p, this.Bound, 0, 0)) : eski(p);
  if (p.Model === "ucan_ada") return -9 + ((p.X * 7.3 + p.Z * 3.1) % 15);
  if (p.Model === "bulut") return -4.5;
  if (p.Model === "peak" || p.Model === "mountain" || p.Model === "spire") return -2; // dağın eteği havada kalmasın
  return taban(this, p, R0 - 1, d.x, d.z);
});
/* Sırtlarda zemin sivri; çizilen zemin ağı bu sivrilikleri yuvarlar. Büyük taşlar ayak izlerinin en alçak yerine oturtulur ki havada kalmasın. */
const HAFIF = /agac|tree|pine|palm|cam_|mantar|yosun|bush|fern|torch|lamp/;
function taban(zone, p, r, mx, mz) {
  const y = zone.Height(p.X, p.Z) + p.Y;
  const k = assets.models?.[p.Model]?.box;
  if (Math.hypot(p.X - mx, p.Z - mz) < r || !k || p.Y) return y;
  const a = HAFIF.test(p.Model) ? 1.3 : Math.min(9, Math.max(2.4, Math.max(k.max.x - k.min.x, k.max.z - k.min.z) * 0.62 * p.Scale));
  let en = y;
  for (const f of [0.5, 1]) for (let i = 0; i < 8; i++) en = Math.min(en, zone.Height(p.X + Math.sin(i * 0.785) * a * f, p.Z + Math.cos(i * 0.785) * a * f));
  return en - (a > 4 ? 0.7 : 0.25);
}
yontem(E.Zone, "Resolve", function (eski, t, e) {
  const d = diyar(t) || kentBul(t);
  if (!d) return eski(t, e);
  if (d.b) return d.b.coz(this, t, e);
  if (d.ek) return d.ek.coz(this, t, e);
  const l = (d.$engel ??= this.colliders.a.filter((c) => (c.X - d.x) ** 2 + (c.Z - d.z) ** 2 < 14400));
  t = t.$c();
  const tut = { get v() { return t; }, set v(x) { t = x; } };
  for (let i = 0; i < 3; i++) {
    let s = false;
    for (const c of l) if (Math.abs(c.X - t.X) < c.Bound + 1.5 && Math.abs(c.Z - t.Z) < c.Bound + 1.5 && E.Zone.Push(c, tut, e)) s = true;
    if (!s) break;
  }
  const x = t.X - d.x, z = t.Z - d.z, u = Math.hypot(x, z);
  return u > R0 ? V(d.x + (x * R0) / u, d.z + (z * R0) / u) : t;
});
yontem(E.Zone, "SafeAt", (eski, p) => {
  const d = diyar(p);
  if (d?.ek) return null;
  if (!d) return eski(p);
  const K = kampi(d);
  return Math.hypot(p.X - d.x - K.x, p.Z - d.z - K.z) < K.r ? { Faction: 99, Center: V(d.x + K.x, d.z + K.z), Radius: K.r } : null;
});
yontem(E.Zone, "Influence", (eski, f, p) => (diyar(p) ? 0 : eski(f, p)));
yontem(E.Zone, "RegionName", (eski, p) => {
  const a = eski(p), d = diyar(p);
  return d && a === "İki Krallığın Toprakları" ? d.ad : a;
});
/* Diyar içinde yol: engelin çevresinden dolaşan birkaç adımlık düz yol */
yontem(E.PathFinder, "Find", function (eski, a, b) {
  const d = diyar(a);
  if (d !== diyar(b)) return null;
  const y = d || kentBul(a);
  if (y?.b) return y.b.yol(this.zone, a, b);
  if (!d) return eski(a, b);
  const l = new U.List();
  const z = this.zone, bos = (p) => !z.Blocked(p, 0.5);
  let p = a.$c();
  for (let i = 0; i < 40 && E.Vec2.Distance(p, b) > 5; i++) {
    const yon = Math.atan2(b.X - p.X, b.Z - p.Z);
    let s = null;
    for (const sapma of [0, 0.4, -0.4, 0.8, -0.8, 1.25, -1.25, 1.7, -1.7]) {
      const q = V(p.X + Math.sin(yon + sapma) * 4.5, p.Z + Math.cos(yon + sapma) * 4.5), orta = V(p.X + Math.sin(yon + sapma) * 2.2, p.Z + Math.cos(yon + sapma) * 2.2);
      if (bos(q) && bos(orta)) {
        s = q;
        break;
      }
    }
    if (!s) break;
    l.Add((p = s));
  }
  l.Add(z.Resolve(b, 0.42));
  return l;
});

/* ---------- Yolculuk ---------- */
const kampYeri = (d) => (d.ek ? V(d.x + d.ek.giris[0], d.z + d.ek.giris[1]) : V(d.x + kampi(d).x, d.z + kampi(d).z + 1.5));
/* ---------- Yürünerek geçilen kapılar: [yer, x, z, hedef]; hedef: { d, kuzey } bölge, { ev } başkent. kent.js de buraya ekler ---------- */
export const KAPILAR = [];
VALTHERIA.forEach((d, i) => {
  const o = VALTHERIA[i - 1], s = VALTHERIA[i + 1];
  KAPILAR.push({ d, x: d.x, z: d.z - 120.5, g: o ? { d: o, kuzey: true } : { ev: 1 } });
  if (s) KAPILAR.push({ d, x: d.x + d.plan.kuzey[0], z: d.z + d.plan.kuzey[1] + 3, g: { d: s } });
  if (d.zindan) KAPILAR.push({ d, x: d.x + d.zindan.x, z: d.z + d.zindan.z, g: { zindan: d.zindan.no } });
});
const kroki_ = (f) => { const [x, z] = krokiAna(f, 0, 11); return V(x, z); }; // ana haritadaki sınır kalesinin avlusu
/** Kapıdan çıkınca durulan yer ve bakılan yön */
export const kapiVaris = (g) => (g.kuzey ? { x: g.d.x + g.d.plan.kuzey[0], z: g.d.z + g.d.plan.kuzey[1] - 5.5, yaw: 180 } : { x: g.d.x, z: g.d.z + kampi(g.d).z - 15.5, yaw: 0 });
/** Komuttaki sıra: bölge, 0 krallığın başkenti, -1 ana harita (başkenti ayrı olan krallık için) */
export const gecNo = (d, f) => (d ? DIYARLAR.indexOf(d) + 1 : d === null && KENTLER.some((k) => k.f === f) ? -1 : 0);
/** Bir noktanın yerine göre kahramanın evinde mi (başkentin haritası) */
export const evde_ = (p, f) => { const k = KENTLER.find((x) => x.f === f); return k ? kentBul(p) === k : diyar(p) === null; };
/** N 0: krallığına dön, -1: Kanlı Sınır haritası, 1 ve sonrası: DIYARLAR sırası. S "k": kuzey geçidinden giriş */
KOMUT.gec = function (p, k) {
  const d = DIYARLAR[k.N - 1];
  if (k.N === -1) {
    if (this.sinama) return this.Fail(p, "Mücadele sürerken yolculuk edemezsin.");
    if (this.Time < p.CombatUntil) return this.Fail(p, "Savaşın içindeyken yolculuk edemezsin.");
    if (diyar(p.Pos) === null) return;
    const y = kroki_(p.Side);
    this.Isinla(p, y.X, y.Z, 0);
    this.Emit(olay({ T: "gec", N: -1, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
    return p.Touch();
  }
  if (this.sinama) return this.Fail(p, "Mücadele sürerken yolculuk edemezsin.");
  if (this.Time < p.CombatUntil) return this.Fail(p, "Savaşın içindeyken yolculuk edemezsin.");
  if (d && d.k && d.k !== p.Side) return this.Fail(p, `${d.ad} ${d.k === 1 ? "Valtheria" : "Drakonia"} toprağı.`);
  if (d && p.C.Level < d.ac) return this.Fail(p, `${d.ad} ${d.ac}. seviyede açılır.`);
  if (d ? diyar(p.Pos) === d && k.S !== "k" : evde_(p.Pos, p.Side)) return;
  if (d && (k.S === "k" || k.S === "g")) {
    const y = kapiVaris({ d, kuzey: k.S === "k" });
    this.Isinla(p, y.x, y.z, y.yaw);
  } else if (d) {
    const y = kampYeri(d);
    this.Isinla(p, y.X, y.Z, 0);
  } else this.EvineGonder(p, k.S);
  this.Emit(olay({ T: "gec", N: d ? k.N : 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  p.Touch();
};
yontem(E.World, "Revive", function (eski, p, e) {
  const d = p.Dead ? diyar(p.Pos) : null;
  const sinirda = p.Dead && KENTLER.some((k) => k.f === p.Side) && diyar(p.Pos) === null;
  eski(p, e);
  if (sinirda && !p.Dead) { const y = kroki_(p.Side); return void this.Isinla(p, y.X, y.Z, 0); } // Kanlı Sınır'da düşen, sınır kalesinde uyanır
  if (!d || p.Dead || (d.ek && !d.ek.canlan(this, p))) return;
  const y = kampYeri(d);
  this.Isinla(p, y.X, y.Z, 0);
});
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "gec") return eski(o);
  const d = DIYARLAR[o.N - 1];
  this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(0.7, 0.5, 1));
  this.sound.Play("levelup", 0.6, 0, 0.8);
  if (d) this.hud.Banner(d.ad, `${svAralik(d.sv)} · ${d.yazi}`, 3.6);
  else if (o.N === -1) this.hud.Banner("Kanlı Sınır", "İki krallığın savaş alanı", 3.2);
  this.rig.Snap(this.session.Latest.Yaw);
});

/* ---------- Görünüm: zemin, çimen, hava, küçük harita ---------- */
const kurZemin = (d, zone) => {
  if (d.ek?.zemin) return d.ek.zemin(d, zone);
  if (d.b) {
    globalThis.$doku.yer[d.id] = { x: d.x, z: d.z };
    return d.b.ag(R.zemin("Textures/diyar_" + d.id), (x, z) => otesi(d.b, x, z));
  }
  const n = 104, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i), v = uv.getY(i), x = (u * 2 - 1) * YARI, z = (v * 2 - 1) * YARI;
    p.setXYZ(i, -(x + d.x), zone.Height(x + d.x, z + d.z), z + d.z);
  }
  const ix = g.index.array; // x aynalı olduğundan yüzler ters döner
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  g.computeVertexNormals();
  if (g.attributes.normal.getY(Math.floor(p.count / 2)) < 0) {
    for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
    g.computeVertexNormals();
  }
  globalThis.$doku.yer[d.id] = { x: d.x, z: d.z };
  const m = new T.Mesh(g, R.zemin("Textures/diyar_" + d.id));
  m.receiveShadow = true;
  R.scene.add(m);
  return m;
};
const pikseller = (ad, b) =>
  new Promise((ok) => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = b;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(i, 0, 0, b, b);
      ok(g.getImageData(0, 0, b, b).data);
    };
    i.src = assets.urls[ad];
  });
const evde = (c) => (x, z) => Math.hypot(x, z) < c.z.Bound + 2;
let cimBekle = 0;
const cimenKur = async (d) => {
  const c = R.cim();
  if (!c) return void (cimBekle++ < 60 && (S.d = null)); // çimen daha kurulmadı, sonraki karede yeniden dene
  cimBekle = 0;
  c.$asil ??= { at: c.at, col: c.col, mask: c.mask };
  let k = c.$asil;
  const sil = () => {
    c.tiles.clear();
    if (!c.mesh) return;
    const n = c.mesh.count / c.per;
    c.free = Array.from({ length: n }, (_, i) => n - 1 - i);
    c.mesh.instanceMatrix.array.fill(0);
    c.mesh.instanceMatrix.needsUpdate = true;
  };
  if (d && !d.$cim) { // haritası inene kadar ot çizilmesin
    const bos = new Uint8ClampedArray([0, 0, 0, 255]);
    Object.assign(c, { ic: () => false, at: () => 0, mask: bos, col: bos });
    sil();
  }
  if (d) {
    const b = 512;
    const [col, mask] = d.$cim ?? (d.$cim = [await pikseller("Textures/diyar_" + d.id, b), await pikseller(`Textures/diyar_${d.id}_mask`, b)]);
    if (S.d !== d) return;
    const s = (v) => Math.min(b - 1, Math.max(0, Math.floor(v * b)));
    const Y = yari(d);
    k = { col, mask, at: (x, z) => (s((d.z + Y - z) / (2 * Y)) * b + s((x - d.x + Y) / (2 * Y))) * 4 };
  }
  Object.assign(c, k);
  c.ic = d ? (d.ek ? (x, z) => d.ek.ot(x - d.x, z - d.z) : d.b ? (x, z) => { const u = x - d.x, v = z - d.z; return u * u + v * v < 9216 || Math.hypot(u, v) < d.b.kenar(u, v) + 7; } : (x, z) => Math.hypot(x - d.x, z - d.z) < R0 + 5) : evde(c); // evden uzakta, bulutların üstünde ot bitmez
  sil();
};
const S = { d: null, zemin: new Map(), hava: null };
/** Aynı yerin havası değişince (gece, sabah) bir sonraki karede yeniden kurulur. */
/** Bölge bu kahramana açık mı: karşı krallığın toprağı ve seviyesi yetmeyen yer kapalıdır */
export const acikMi = (c, d) => !d || (!(d.k && d.k !== c.Faction.Index) && c.Level >= (d.ac ?? 0));
export const svAralik = ([a, b]) => (a === b ? `Sv ${a}` : `Sv ${a}–${b}`);
export const havaTazele = () => (S.d = undefined);
/* Bellekte yalnız son üç yerin zemini durur; öncekilerin ağı ve resimleri ekran kartından silinir, dönülünce yeniden yüklenir */
const SON = [];
const bellek = (d) => {
  const i = SON.indexOf(d);
  if (i >= 0) SON.splice(i, 1);
  SON.unshift(d);
  for (const e of SON.splice(3)) {
    const m = S.zemin.get(e);
    if (!m?.isMesh || e.ek) continue;
    R.scene.remove(m);
    m.geometry.dispose();
    m.material.map?.dispose();
    m.material.$mask?.dispose();
    m.material.dispose();
    e.$cim = null;
    S.zemin.delete(e);
  }
};
const gecis = (d, zone) => {
  S.d = d;
  if (d && !S.zemin.has(d)) S.zemin.set(d, kurZemin(d, zone));
  for (const [k, m] of S.zemin) m.visible = k === d;
  if (d) bellek(d);
  const m = E.Atmosphere.moods[3];
  S.hava ??= { Fog: m.Fog, Sky: m.Sky, Ground: m.Ground, Sun: m.Sun, Near: m.Near, Far: m.Far };
  if (d?.hava) {
    const [sis, gok, yer, gunes, yakin, uzak] = d.hava;
    Object.assign(m, { Fog: new U.Color(...sis), Sky: new U.Color(...gok), Ground: new U.Color(...yer), Sun: new U.Color(...gunes), Near: yakin, Far: uzak });
  } else Object.assign(m, S.hava);
  cimenKur(d);
};
yontem(E.Atmosphere, "Tick", function (eski, p, zone, ...a) {
  const d = diyar(p) || kentBul(p);
  if (d !== S.d) {
    gecis(d, zone);
    this.set = false; // hava bir anda değişsin
  }
  eski(p, zone, ...a);
});
yontem(E.Atmosphere, "Emit", function (eski, fx, p) {
  const d = S.d, w = this.weight;
  if (d?.ek) this.weight = d.ek.zerre;
  else if (d && !d.no_) this.weight = d.zerre ? d.zerre : d.id === "kor" ? [1, 0, 0, 0] : d.id === "gok" || d.id === "batak" ? [0, 0, 1, 0] : [0, 0, 0, 1];
  eski(fx, p);
  this.weight = w;
});
yontem(E.Hud, "Map", function (eski, s, ...a) {
  eski(s, ...a);
  const d = diyar(s.SelfPos) || kentBul(s.SelfPos), el = this.mapImage.el;
  if (this.$mapD !== d) {
    this.$mapD = d;
    this.$mapEski ??= el.style.backgroundImage;
    el.style.backgroundImage = d ? d.ek?.kroki?.() ?? `url("${assets.urls["Textures/diyar_" + d.id]}")` : this.$mapEski;
  }
  if (!d) return;
  const k = 1.35, Y = yari(d), o = Y * 2 * k;
  this.mapImage.style.width = o;
  this.mapImage.style.height = o;
  this.mapImage.style.left = 44 - (s.SelfPos.X - d.x + Y) * k;
  this.mapImage.style.top = 44 - (Y - (s.SelfPos.Z - d.z)) * k;
});
sar(E.Hud, "RegionNote", (eski, veri, ad) => {
  for (const d of DIYARLAR) {
    if (ad === d.ad) return svAralik(d.sv);
    if (ad === d.ad + " Kampı") return "Güvenli bölge · tüccar, demirci, şifacı";
    if (ad === d.dev[1] + " Meydanı") return `${d.dev[7]} · Sv ${d.dev[4]}`;
  }
  return eski(veri, ad);
});

/* Zırhlı yaratıkların kendi rengi: kumaş, zırhın ve silahın madeni (insan.js: SANCAK, MADEN) */
const GORUNUM = { ay_han: "z:kara:17:17", kg_muhafiz: "z:kara:17:17", kg_zulmet: "z:lanet:18:18", bt_ork: "z:lanet:17:18", kr_ork: "z:alev:19:19", ks_firari: "z:pas:20:20", ks_avci: "z:kan:17:19", sc_gunes: "z:lanet:17:18",
  bz_okcu: "z:yesil:20:20", bz_reis: "z:deri:20:3", ay_nobetci: "z:dag:20:20", ay_bey: "z:dag:3:3",
  gm_okcu: "z:gumusk:21:21", gm_kule: "z:kul:21:21", gm_muhafiz: "z:gumusk:21:21", gm_sovalye: "z:kara:21:21", bu_nobetci: "z:buz:22:22",
  ta_muhafiz: "z:gunes:23:23", ta_rahip: "z:gunes:23:23", ta_okcu: "z:tac:23:23", ta_savasci: "z:tac:23:23", ta_rahipbasi: "z:gunes:23:23",
  ha_okcu: "z:kral:24:24", ha_hayalet: "z:hayalet:24:24", ha_katip: "z:kara:24:24", ha_sovalye: "z:lanet:18:18", ha_muhafiz: "z:kral:24:24", ha_kral: "z:kral:24:24", sc_harabe: "z:kara:24:24" };
/* Kimi patron başka bir paletle boyanır */
export const PALET = new Map(DIYARLAR.filter((d) => d.dev[8] !== undefined).map((d) => [d.dev[0], d.dev[8]]));
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  for (const g of this.Views.a) {
    if (g.Snap.Kind !== 1) continue;
    const kim = this.session.Data.Monsters.a[g.Snap.Def].Id;
    if (GORUNUM[kim]) {
      const v = this.Find(g.Snap.Id);
      if (v && v.$gor !== kim) (v.$gor = kim), v.renderers.forEach((r) => r.$giysi?.(GORUNUM[kim]));
      continue;
    }
    /* Kuşatmada ve köprüde her er kendi tarafının rengini giyer */
    const p = (S.d?.id === "kale" || S.d?.id === "kopru") && kim.startsWith("er_") ? (["fire", "ice", "shadow"][g.Snap.Faction] ?? PALET.get(kim)) : PALET.get(kim);
    if (p === undefined) continue;
    const v = this.Find(g.Snap.Id);
    if (v && v.$pal !== p) {
      v.$pal = p;
      for (const r of v.renderers) r.sharedMaterials = r.sharedMaterials.map((m) => (m.name.startsWith("Glow") ? assets.material("Glow_ice") : assets.material("Palette_" + p)));
    }
  }
});
yontem(E.WorldRenderer, "Park", (eski, v) => {
  if (!U.$dead(v) && v.$gor) (v.$gor = undefined), v.renderers.forEach((r) => r.$giysi?.(null));
  if (!U.$dead(v) && v.$pal !== undefined) {
    v.$pal = undefined;
    v.faction = -1;
    E.Art.Paint(v.renderers, 0);
  }
  eski(v);
});
window.eldoria.diyarAdi = (p) => diyar(p)?.ad;
window.eldoria.diyarNo = (p) => diyar(p)?.id;
window.eldoria.diyarlar = DIYARLAR;
/** Yolda koşan oyuncuların izlediği halka. */
export const halkaYolu = (d) => d?.plan?.halka ?? HALKA_YOL;
export const HALKA_YOL = [[0, -28], [-16, -24], [-34, -18], [-42, 2], [-36, 25], [-18, 38], [0, 40], [18, 38], [36, 27], [42, 0], [34, -16], [18, -24]];

/* ---------- Harita penceresi: Dünya sekmesi harita.js'te ---------- */
/** kent.js'in doldurduğu kancalar: başkentin haritası */
export const KANCA = {};
yontem(E.Panels, "Map", function (eski) {
  const kent = kentBul(this.s.SelfPos);
  if (kent && KANCA.kent) return KANCA.kent.call(this, kent);
  const d = diyar(this.s.SelfPos);
  if (!d) {
    const once = this.s.Data.Zone.Spawns;
    // Diyar patronları ana haritada görünmesin
    this.s.Data.Zone.Spawns = Object.assign(Object.create(Object.getPrototypeOf(once)), once, { a: once.a.filter((g) => !diyar(g.Center)) });
    try {
      eski();
    } finally {
      this.s.Data.Zone.Spawns = once;
    }
    return;
  }
  if (d.ek) return d.ek.harita(this, d);
  this.nextMap = U.Time.unscaledTime + 1;
  this.title.text = "Harita";
  this.note.text = this.s.Data.Zone.RegionName(this.s.SelfPos);
  const h = document.createElement("div"), Y = yari(d), K = kampi(d), B = devi(d), L = this.s.Self.Level;
  h.className = "diyar-harita" + (d.b ? " buyuk" : "");
  h.style.backgroundImage = `url("${assets.urls["Textures/diyar_" + d.id]}")`;
  const nokta = (x, z, s, yazi, git) => {
    const n = document.createElement("div");
    n.className = "diyar-nokta " + s;
    n.style.left = ((x + Y) / (2 * Y)) * 100 + "%";
    n.style.top = ((Y - z) / (2 * Y)) * 100 + "%";
    if (yazi) n.append(Object.assign(document.createElement("span"), { textContent: yazi }));
    if (git) n.addEventListener("click", () => { const o = oyun(); this.Close(); o.StopRoute(); o.WalkTo(V(d.x + x, d.z + z), null); });
    h.append(n);
  };
  nokta(K.x, K.z, "kamp", "Kamp", true);
  yerleri(d).forEach(([x, z], i) => nokta(x, z, "av" + (d.canavar[i][7] ? " elit" : "") + (d.canavar[i][4] > L + 3 ? " zor" : ""), `${d.canavar[i][1]} ${d.b ? "" : "Sv "}${d.canavar[i][4]}`, true));
  nokta(B.x, B.z, "dev", `${d.dev[1]} ${d.b ? "" : "Sv "}${d.dev[4]}`, true);
  if (d.b?.plan.kuzey) { const s = VALTHERIA[VALTHERIA.indexOf(d) + 1]; nokta(d.b.plan.kuzey[0], d.b.plan.kuzey[1], "kapi", s ? `${s.ad} geçidi` : "", true); }
  if (d.zindan) nokta(d.zindan.x, d.zindan.z, "kapi", `${d.zindan.ad} zindanı`, true);
  nokta(this.s.SelfPos.X - d.x, this.s.SelfPos.Z - d.z, "ben", "");
  this.body.el.append(h);
  if (d.b) adlariDiz(h);
  this.foot.Add(Btn("Krallığına dön", "btn primary", () => (this.s.Request("gec", 0, 0, ""), this.Close())));
});

/** Yer adları üst üste binmesin: her ad noktasının altına, üstüne ya da yanına, hangisi boşsa oraya oturur */
export const adlariDiz = (h, deneme = 0) => {
  const R = h.getBoundingClientRect();
  if (!R.width) return void (deneme < 20 && requestAnimationFrame(() => adlariDiz(h, deneme + 1)));
  const olcek = R.width / h.offsetWidth; // pencere açılırken büyüyerek gelir
  const nk = [...h.querySelectorAll(".diyar-nokta")], kutu = (e, a) => { const r = e.getBoundingClientRect(); return [r.left - a, r.top - a, r.right + a, r.bottom + a]; };
  const dolu = nk.map((n) => kutu(n, 1)), kes = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  for (const n of nk) {
    const s = n.querySelector("span");
    if (!s) continue;
    const r = s.getBoundingClientRect(), [l, t, sag, alt] = kutu(n, 0), x = (l + sag) / 2, y = (t + alt) / 2, w = r.width, b = r.height;
    let en = null, u = 1e9;
    [[x - w / 2, alt + 3], [x - w / 2, t - 3 - b], [sag + 5, y - b / 2], [l - 5 - w, y - b / 2], [x - w * 0.12, alt + 3], [x - w * 0.88, alt + 3], [x - w * 0.12, t - 3 - b], [x - w * 0.88, t - 3 - b]].forEach(([a, c], i) => {
      a = Math.max(R.left + 5, Math.min(a, R.right - w - 5));
      c = Math.max(R.top + 4, Math.min(c, R.bottom - b - 4));
      const d = [a, c, a + w, c + b], k = dolu.reduce((m, q) => m + kes(d, q), 0) + i * 0.6;
      if (k < u) (u = k), (en = d);
    });
    dolu.push(en);
    s.className = n.className.replace("diyar-nokta", "diyar-ad");
    s.style.left = (en[0] - R.left) / olcek - h.clientLeft + "px";
    s.style.top = (en[1] - R.top) / olcek - h.clientTop + "px";
    s.addEventListener("click", () => n.click());
    h.append(s);
  }
};

/* Geçidin içine yürüyünce harita açılır; bölge kapısından yürüyen komşu bölgeye geçer */
const gecitler = () => (S.gecit ??= [...[1, 2].flatMap((f) => { const k = KENTLER.find((q) => q.f === f); return k ? [k.gecit, krokiAna(f, GECIT[0] * 1.3, GECIT[1] * 1.3)] : [yerlestir(f, ...GECIT)]; }), ...DIYARLAR.map((d) => [d.x + kampi(d).x, d.z + kampi(d).z - 8.5])]);
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const p = s.SelfPos, ic = gecitler().some(([x, z]) => Math.abs(p.X - x) < 1.5 && Math.hypot(p.X - x, p.Z - z) < 1.5);
  const serbest = !window.eldoria.havada?.(s) && !oyun().Panels.Open && !s.Latest.Dead;
  if (ic && !this.$gecitte && serbest) {
    oyun().StopRoute();
    oyun().Panels.OpenMap();
  }
  this.$gecitte = ic;
  const k = KAPILAR.find((q) => Math.abs(p.X - q.x) < 3 && Math.hypot(p.X - q.x, p.Z - q.z) < 2.7);
  if (k && this.$kapida !== k && serbest) {
    const g = k.g, c = s.Self;
    oyun().StopRoute();
    if (g.zindan !== undefined) (oyun().Panels.$zi = g.zindan), (oyun().Panels.$zz = 0), oyun().Panels.Begin("zindan1");
    else if (g.d && !acikMi(c, g.d)) this.Toast(g.d.k && g.d.k !== c.Faction.Index ? `${g.d.ad} karşı krallığın toprağı` : `${g.d.ad} ${g.d.ac}. seviyede açılır`, false);
    else s.Request("gec", 0, g.d ? DIYARLAR.indexOf(g.d) + 1 : 0, g.kuzey ? "k" : "g");
  }
  this.$kapida = k;
});
/* Hedef başka diyardaysa haritayı aç */
yontem(E.GameRoot, "WalkTo", function (eski, hedef, npc) {
  const s = this.Session;
  if (s?.InWorld && diyar(hedef) !== diyar(s.SelfPos)) {
    const d = diyar(hedef);
    this.Hud.Toast(d ? `Orası ${d.ad}: haritadan geç` : d === null && KENTLER.some((k) => k.f === s.Self.Faction.Index) ? "Hedefin Kanlı Sınır'da: haritadan geç" : "Hedefin başkentte: haritadan dön", false);
    if (!this.Panels.Open) this.Panels.OpenMap();
    return;
  }
  eski(hedef, npc);
});
