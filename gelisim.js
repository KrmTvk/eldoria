// ELDORIA 1.11.0: karakteri büyüten sistemler (klasik MMORPG'lerden esinlendi, kuralları ve sayıları bize ait).
//   1. Kese            taş, kitap ve cevher çantada yer tutmaz
//   2. Ruh taşı        silaha ve zırha takılır; üçü birleşip bir üst taş olur
//   3. Beceri kitabı   yeteneği Acemi'den Kusursuz'a taşır
//   4. Madencilik      dünyadaki damarlar kazılır, cevher demircide eritilir
//   5. Depo            başkentte kırk gözlük sandık
//   6. Bilge Akça      örnek toplatır, her araştırma kalıcı güç verir
//   7. Binek eğitimi   bindikçe ve besledikçe hızlanır; binekten inerek vuruş sert olur
import { yontem, sar, V, olay, Box, Text, Btn, Icon, Show, KOMUT, TOZ, AYAR, adli, oyun, tam, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, BALIKLAR, DEFTER } from "./yasam.js";
import { yerlestir } from "./sehir.js";
const { U, E, R } = window.eldoria;
const W = E.World.prototype, P = E.Panels.prototype;
export const KITAP = "beceri_kitabi";
const EFSUN = "efsun_tasi";
const sayi = (n) => n.toLocaleString("tr-TR");

/* ---------- Veri ---------- */
/** yer 0: silah, 1: öteki parçalar. g: kademe başına yüzde */
export const RUH = {
  alp: { ad: "Alp Taşı", yer: 0, g: [2, 4, 7], yazi: (n) => `Saldırı +%${n}` },
  yirtici: { ad: "Yırtıcı Taşı", yer: 0, g: [1, 2, 4], yazi: (n) => `Kritik +%${n}` },
  avci: { ad: "Avcı Taşı", yer: 0, g: [4, 8, 14], yazi: (n) => `Yaratıklara karşı güç +%${n}` },
  er: { ad: "Er Taşı", yer: 0, g: [4, 8, 14], yazi: (n) => `Asker ve oyunculara karşı güç +%${n}` },
  can: { ad: "Can Taşı", yer: 1, g: [2, 4, 7], yazi: (n) => `Can +%${n}` },
  kaya: { ad: "Kaya Taşı", yer: 1, g: [2, 4, 7], yazi: (n) => `Savunma +%${n}` },
  cevik: { ad: "Çevik Taşı", yer: 1, g: [0.5, 1, 2], yazi: (n) => `Kaçınma +%${n.toLocaleString("tr-TR")}` },
};
const KADEME = ["Çatlak", "Parlak", "Kusursuz"];
export const ruhId = (tur, k) => `ruh_${tur}_${k}`;
const YUVA = [1, 1, 2, 3, 3]; // nadirliğe göre yuva: sıradan, nadir, destansı, efsanevi, kadim
const SOKME = [0, 150, 500, 1500];
export const CEVHER = [
  { id: "cevher_demir", ad: "Demir Cevheri", r: "common", f: 18, sv: 1, m: "maden_demir", desc: "Demircide Geliştirme Taşı'na dönüşür." },
  { id: "cevher_gumus", ad: "Gümüş Cevheri", r: "rare", f: 45, sv: 2, m: "maden_gumus", desc: "Demircide Kadim Kristal'e dönüşür." },
  { id: "cevher_altin", ad: "Altın Cevheri", r: "epic", f: 110, sv: 4, m: "maden_altin", desc: "Demircide Efsun Taşı'na dönüşür." },
  { id: "cevher_ay", ad: "Ay Cevheri", r: "legendary", f: 260, sv: 6, m: "maden_ay", desc: "Geceleri kendi kendine parlar. Demircide Parlak ruh taşına dönüşür." },
  { id: "cevher_kor", ad: "Kor Demiri", r: "legendary", f: 420, sv: 16, m: "maden_kor", desc: "Damardan çıktığı günkü kadar sıcak. Yüksek seviyeli silah ve zırhın demiri." },
  { id: "cevher_ejder", ad: "Ejder Çeliği Cevheri", r: "ancient", f: 900, sv: 26, m: "maden_ejder", desc: "Eski ejderhaların ateşinde pişmiş. Ondan dövülen silah kolay körelmez." },
];
/* [x, z, yön, tür] */
export const DAMAR = [
  [-59.5, -108.9, 45, 0], [-54.4, -82, 292, 0], [37.4, -90.5, 180, 0], [49.4, -121.6, 337, 1], [35, -75.5, 337, 0],
  [-54.4, 78.5, 315, 0], [-65, 105.5, 180, 1], [-97.7, 12.1, 270, 0], [-113.2, -12.9, 225, 1], [-83.7, 5.8, 157, 0],
  [125.6, 4.7, 0, 0], [104.1, -7.4, 157, 0], [60.3, 77.7, 67, 1], [46.8, 68.5, 247, 0],
  [-60.4, -37.1, 90, 1], [-78.5, -39.3, 337, 2], [78.9, -68.8, 202, 1], [115.6, -53.5, 112, 2], [8.4, 121, 292, 2], [-4.9, 113.7, 315, 1],
  [503, -24, 60, 1], [540, 92, 337, 1], [701, -26, 202, 2], [650, 78, 0, 1], [524, -66, 112, 0],
  [-724, 11, 100, 2], [-478, -21, 280, 1], [-499, 71, 240, 2], [-692, -78, 50, 1], // 3.3.0: ortak bölgeler büyüdü, damarları kenarlara taşındı (sıra aynı)
  [31, 717, 200, 2], [113, 570, 290, 2], [-113, 620, 100, 1], [105, 661, 240, 3], [-69, 698, 150, 2], [-98, 531, 60, 2],
  [20, -488, 190, 2], [111, -630, 290, 3], [-117, -579, 100, 2], [108, -538, 240, 3], [-66, -506, 150, 2],
  [630, 710, 200, 3], [481, 621, 100, 3], [721, 579, 280, 3],
  /* 3.1.0: Valtheria'nın bölgeleri. Yeni damar hep sona eklenir */
  [1703, -646, 60, 0], [1900, -594, 200, 1], [1710, -534, 100, 1], [1842, -510, 300, 1], [1862, -678, 20, 0], // ayaz
  [3102, 18, 90, 1], [3097, 56, 200, 1], [3062, 66, 30, 1], [2899, -6, 140, 1], [2948, 86, 10, 2], [3100, -50, 260, 2], // gumus
  [2895, -596, 70, 3], [3106, -594, 200, 2], [2958, -506, 10, 2], [3054, -512, 330, 3], [3102, -652, 270, 2], [2902, -652, 100, 2], [3046, -686, 40, 2], // buz
  [3106, 614, 90, 2], [2906, 658, 130, 2], [3050, 692, 10, 2], [2950, 692, 340, 3], [3102, 550, 250, 2], // tac
  [3704, 24, 90, 3], [3494, 14, 270, 3], [3686, 72, 60, 3], [3512, 66, 300, 2], [3700, -42, 250, 2], // harabe
  /* 3.2.0: Drakonia'nın bölgeleri (yerler: tools/damar_bul.mjs) */
  [1810, 713, 190, 1], [1679, 611, 100, 0], [1911, 590, 280, 0], [1879, 506, 320, 0], [1716, 530, 50, 1], // kuf
  [1239, 1306, 200, 2], [1085, 1220, 100, 1], [1310, 1170, 290, 1], [1139, 1306, 150, 2], [1110, 1137, 60, 0], // gunes
  [2420, 114, 190, 2], [2278, 11, 100, 1], [2518, -21, 280, 2], [2307, -78, 50, 1], [2501, 71, 240, 2], // kanli
  [2421, -1079, 190, 3], [2288, -1180, 100, 2], [2493, -1254, 300, 2], [2504, -1151, 250, 2], [2332, -1104, 150, 3], // lanet
  [3030, -1086, 200, 3], [3115, -1242, 290, 2], [2901, -1154, 120, 3], [2889, -1252, 70, 2], [3078, -1108, 220, 3], [2956, -1320, 20, 2], // kizil
  [3630, -489, 200, 3], [3538, -707, 30, 2], [3715, -642, 290, 3], [3489, -560, 110, 3], [3638, -705, 340, 2], [3711, -548, 250, 3], // taht
  /* 3.3.0: ortak bölgeler */
  [-523, -91, 320, 2], [-579, 117, 190, 2], // batak
  [56, -697, 330, 2], // kor
  [530, 699, 150, 3], [503, 532, 60, 2], [702, 659, 240, 3], // gok
  [1238, 704, 200, 2], [1304, 540, 300, 3], [1080, 621, 100, 2], [1139, 706, 150, 3], [1311, 641, 250, 3], [1108, 536, 60, 2], // yayla
  /* 3.5.0: Kor Demiri ve Ejder Çeliği (tools/damar_bul35.mjs) */
  [3029, -490, 200, 4], [2968, -720, 20, 4], [3114, -630, 290, 4], [2443, -1082, 200, 4], [2379, -1320, 10, 4], [2289, -1160, 110, 4], [3011, 726, 190, 4], [3033, 478, 350, 4], [2886, 580, 80, 4], [3050, -1092, 210, 4], [2937, -1310, 30, 4], [3094, -1266, 310, 4], [1254, 694, 210, 4], [1179, 481, 10, 4], [1087, 641, 110, 4], [3630, 112, 200, 5], [3557, -117, 20, 5], [3717, -42, 290, 5], [3648, -497, 210, 5], [3512, -688, 50, 5], [3695, -680, 310, 5], [648, 702, 210, 5], [590, 480, 10, 5], [485, 642, 110, 5], [52, 711, 210, 5], [-52, 488, 30, 5], [103, 552, 300, 5], [1293, 522, 310, 5], [3117, 590, 280, 5], [2906, -1134, 130, 5],
];
const OCAK = [
  { al: "cevher_demir", n: 4, ver: "dark_ore", m: 1 },
  { al: "cevher_gumus", n: 4, ver: TOZ, m: 1 },
  { al: "cevher_altin", n: 4, ver: EFSUN, m: 1 },
  { al: "cevher_ay", n: 3, ver: "ruh", m: 1 },
  { al: "cevher_kor", n: 4, ver: EFSUN, m: 3 },
  { al: "cevher_ejder", n: 5, ver: "efsane_parcasi", m: 1 },
];
/** Bilge'nin araştırmaları: hangi yaratıktan, kaç örnek, kaçıncı seviyede; g: kalıcı güç [can, saldırı, savunma, kritik] */
const ARASTIRMA = [
  { ad: "Kurumuş Azı", kim: ["snow_boar", "bz_domuz", "bog_goblin", "kc_kurt", "kc_goblin"], n: 10, sv: 3, g: [2, 0, 0, 0], soz: "Hayvanların dişi her kış uzuyor, goblinler de bunları boyunlarına asıyor. Nedenini bulmam için on azı getir." },
  { ad: "Kurt Pençesi", kim: ["frost_wolf", "storm_wolf", "night_spider", "goblin_chief", "bz_kurt", "kc_kurt", "kc_suru"], n: 12, sv: 5, g: [0, 1.5, 0, 0], soz: "Kurtlar aynı gece uluyor, iki krallıkta birden. Pençelerinde bir iz olmalı." },
  { ad: "Goblin Tılsımı", kim: ["ice_spider", "bog_goblin", "bz_haydut", "kc_goblin"], n: 12, sv: 7, g: [0, 0, 3, 0], soz: "Goblinler bunları kendileri yapmıyor. Birinden alıyorlar. Kimden?" },
  { ad: "Zehir Kesesi", kim: ["skeleton", "crystal_spider", "void_spider", "ay_orumcek", "bz_okcu", "bz_orumcek", "kc_orumcek", "kc_akrep", "kc_bocek"], n: 14, sv: 9, g: [3, 0, 0, 0], soz: "Panzehiri bulacağım. Dikkat et, keseyi delme." },
  { ad: "Yazılı Kemik", kim: ["cursed_knight", "bone_archer", "bone_knight", "bz_muhafiz", "kc_akrep", "kc_sarmasik", "kt_er"], n: 14, sv: 11, g: [0, 2, 0, 0], soz: "Kemiklerin üstünde eski bir yazı var. Hepsini yan yana dizince bir cümle çıkacak." },
  { ad: "Taş Yürek", kim: ["stone_golem", "obsidian_golem", "ay_bekci", "ay_muhafiz", "bz_ayi", "kc_agac", "kt_golem"], n: 12, sv: 13, g: [0, 0, 4, 0], soz: "Golemin yüreği durduktan sonra bir saat daha atıyor. Sıcakken getir." },
  { ad: "Lanetli Mühür", kim: ["cursed_knight", "bone_knight", "obsidian_golem", "bz_muhafiz", "kc_cadi", "kc_agac", "kt_muhafiz"], n: 15, sv: 15, g: [0, 0, 0, 1], soz: "Mühürlerin hepsinde aynı el var. Bu şövalyeleri biri çağırdı." },
  { ad: "Yol Taşı Tozu", kim: ["bz_muhafiz", "bz_haydut", "bz_okcu", "kc_agac", "kc_goblin", "kc_orumcek"], n: 16, sv: 16, g: [4, 0, 0, 0], soz: "Eski yolların taşları konuşurmuş. Tozunu suya katınca ne dediklerini duyacağım." },
  { ad: "Donmuş Kan", kim: ["ay_kurt", "ay_sirtlan", "ay_orumcek", "ay_nobetci", "ay_dev", "kt_er", "kt_tazi", "kt_okcu", "kt_muhafiz", "kt_golem"], n: 16, sv: 22, g: [0, 2, 0, 0], soz: "Dağdan inenlerin kanı donmuyor, ışıldıyor. Mühür zayıfladığından beri böyle." },
  { ad: "Gömülü Sikke", kim: ["ss_trol", "ss_cadi", "kk_asker", "kk_yengec", "kk_tazi", "gm_iskelet", "gm_hortlak", "gm_okcu", "gm_muhafiz", "kv_minotor", "kv_buyucu", "kv_golem", "kv_orumcek"], n: 18, sv: 44, g: [0, 0, 5, 0], soz: "Sikkelerin bir yüzünde Valtheria, öbür yüzünde Drakonia var. Bir zamanlar tek krallıkmışız." },
  { ad: "Kor Damlası", kim: ["ev_yavru", "ev_kertenkele", "ev_akrep", "ev_golem", "ev_rahip", "bu_dev", "bu_golem", "ta_akrep", "ta_golem", "lo_agac", "lo_cadi", "kz_tazi", "kz_akrep", "kz_golem"], n: 18, sv: 62, g: [0, 3, 0, 1], soz: "Kor damlası sönmüyor. Eski ejderhaların soluğu hâlâ içinde." },
  { ad: "Yarık Kırığı", kim: ["km_golem", "km_buyucu", "my_goz", "my_tazi", "my_yanki", "my_muhafiz", "ha_piyade", "ha_okcu", "ha_hayalet", "et_muhafiz", "et_okcu", "et_sovalye", "et_savasci"], n: 20, sv: 82, g: [5, 2, 3, 1], soz: "Son parça bu. Bütün izler Mühür Yarığı'na çıkıyordu." },
];
const ORNEK_SANS = 0.45;

const NPC = [
  { on: "bilge_", role: "bilge", name: "Bilge Akça", title: "Araştırmacı", model: "npc_healer", x: 12.08, z: -10.5, lines: ["Her yaratığın bir hikâyesi var. Ben sonunu değil, başını merak ediyorum.", "Defterim doldu, bana yeni sayfa getir.", "Bildiğim kadar yaşarım, bilmediğim kadar yürürüm."] },
  { on: "depocu_", role: "depocu", name: "Depocu Rıza", title: "Eşyana gözü gibi bakar", model: "npc_merchant", x: 11.89, z: 10.71, lines: ["Kırk göz, kırk kilit. Anahtarı bende, eşyası sende.", "Sandığa giren çıkar ama eksilmez.", "Kılıcını bana bırak, uykunu rahat uyu."] },
];
const onceki = window.eldoria.hazirla;
/** Kesede duran eşyalar: kimlik -> kayıt */
export const KESE = new Map();
export const keseye = (o) => (KESE.set(o.id, o), { type: "material", level: 1, stack: 9999, ...o });
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, v) => (metin["Data/" + ad] = JSON.stringify(v));
  yaz("items", [
    ...oku("items"),
    ...Object.entries(RUH).flatMap(([t, r]) => [1, 2, 3].map((k) => keseye({ id: ruhId(t, k), name: `${KADEME[k - 1]} ${r.ad}`, rarity: ["rare", "epic", "legendary"][k - 1], price: [60, 240, 900][k - 1], icon: "ruh_" + t, desc: `${r.yer ? "Zırha ve takılara" : "Silaha"} takılır: ${r.yazi(r.g[k - 1])}.${k < 3 ? " Üçü birleşince bir üst taş olur." : ""}` }))),
    keseye({ id: KITAP, name: "Beceri Kitabı", rarity: "epic", price: 180, icon: "beceri_kitabi", desc: "Okudukça bir yeteneğin ustalaşır: daha sert vurur, daha çabuk dolar." }),
    ...CEVHER.map((c) => keseye({ id: c.id, name: c.ad, rarity: c.r, price: c.f, icon: c.id, desc: c.desc })),
  ]);
  const z = oku("zone"), koy = oku("npcs");
  for (const c of CEVHER) (z.colliders[c.m] = { t: "c", a: 0.85, b: 0 }), z.solid?.push?.(c.m);
  DAMAR.forEach(([x, y, r, t]) => z.props.push({ m: CEVHER[t].m, x, z: y, r, s: 1, f: 3 }));
  ["fire", "ice", "shadow"].forEach((f, i) => {
    const ornek = koy.find((n) => n.id === "healer_" + f);
    for (const n of NPC) {
      const [x, y] = yerlestir(i, n.x, n.z), id = n.on + f;
      koy.push({ ...ornek, id, name: n.name, title: n.title, role: n.role, model: n.model, lines: n.lines });
      z.npcs.push({ id, x: +x.toFixed(2), z: +y.toFixed(2), yaw: +((((Math.atan2(-n.x, -n.z) * 180) / Math.PI + i * 120) % 360) + 360).toFixed(1) % 360 });
    }
  });
  yaz("zone", z);
  yaz("npcs", koy);
};

/* ---------- Kese ---------- */
const kese = (c) => (c.Ek.ks ??= {});
yontem(E.Character, "CanAdd", (eski, d, n) => (d && KESE.has(d.Id) ? true : eski(d, n)));
yontem(E.Character, "AddItem", function (eski, d, n, arti) {
  if (!d || !KESE.has(d.Id)) return eski(d, n, arti);
  if (n <= 0) return false;
  kese(this)[d.Id] = Math.min(9999, (kese(this)[d.Id] ?? 0) + n);
  return true;
});
yontem(E.Character, "CountOf", function (eski, id) {
  return KESE.has(id) ? (kese(this)[id] ?? 0) : eski(id);
});
yontem(E.Character, "RemoveItem", function (eski, id, n) {
  if (!KESE.has(id)) return eski(id, n);
  const k = kese(this), v = k[id] ?? 0;
  if (n <= 0 || v < n) return false;
  if (v === n) delete k[id];
  else k[id] = v - n;
  return true;
});

/* ---------- Kayıt ---------- */
export const DEPO = 40;
Object.defineProperty(E.Character.prototype, "Depo", {
  get() {
    return (this.$depo ??= Array(DEPO).fill(null));
  },
});
const ruhOku = (s) => String(s ?? "").split("_").map((x) => x.split(".")).filter(([t, k], i, l) => Object.hasOwn(RUH, t) && +k >= 1 && +k <= 3 && l.findIndex(([q]) => q === t) === i).map(([t, k]) => [t, +k]).slice(0, 3);
sar(E.Character, "StackJson", (eski, s) => {
  const j = eski(s);
  return s?.Rt?.length ? j.Set$String$String("r", s.Rt.map((e) => e.join(".")).join("_")) : j;
});
sar(E.Character, "StackFrom", (eski, veri, j) => {
  const s = eski(veri, j), r = s?.Def.IsEquipment ? j.$get$String("r") : null;
  if (r && !r.IsNull) s.Rt = ruhOku(r.Str("")).filter(([t]) => RUH[t].yer === (s.Def.Type === 0 ? 0 : 1)).slice(0, yuva(s));
  return s;
});
yontem(E.Character, "ToJson", function (eski) {
  const j = eski();
  if (!this.$depo?.some(Boolean)) return j;
  const l = E.Json.Arr();
  for (const s of this.Depo) l.Add$Json(E.Character.StackJson(s));
  return j.Set$String$Json("depo", l);
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j);
  if (!c) return c;
  const d = j.$get$String("depo");
  if (!d.IsNull) for (let i = 0; i < DEPO; i++) c.Depo[i] = E.Character.StackFrom(veri, d.$get$Int32(i));
  const ham = j.$get$String("ek");
  if (ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()), e = c.Ek;
    if (o.ks) for (const id of KESE.keys()) if (o.ks[id] > 0) kese(c)[id] = tam(o.ks[id], 1, 9999);
    if (Array.isArray(o.md)) e.md = [tam(o.md[0], 0, 1e6), tam(o.md[1], 0, 1e6)];
    if (Array.isArray(o.bi)) e.bi = [tam(o.bi[0], 0, ARASTIRMA.length), tam(o.bi[1], 0, 99)];
    if (o.be) e.be = tam(o.be, 0, 1e6);
  } catch {}
  return c;
});

/* ---------- Ruh taşı ---------- */
export const yuva = (s) => YUVA[s.Def.Rarity.Index] ?? 1;
const yeri = (p, k) => (k.S[0] === "e" ? p.C.Equip[k.N] : p.C.Bag[k.N]);
KOMUT.rth = function (p, k) {
  const s = yeri(p, k), [t, kd] = (k.S.split(":")[1] ?? "").split("."), r = RUH[t];
  if (!s?.Def.IsEquipment || !r || !(+kd >= 1 && +kd <= 3)) return;
  const l = (s.Rt ??= []);
  if (r.yer !== (s.Def.Type === 0 ? 0 : 1)) return this.Fail(p, r.yer ? "Bu taş silaha takılmaz." : "Bu taş yalnız silaha takılır.");
  if (l.length >= yuva(s)) return this.Fail(p, "Boş yuva kalmadı.");
  if (l.some(([q]) => q === t)) return this.Fail(p, "Aynı taştan ikincisi takılmaz.");
  if (!p.C.RemoveItem(ruhId(t, kd), 1)) return;
  l.push([t, +kd]);
  if (k.S[0] === "e") p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "rth", N: 1, S: this.Data.Item(ruhId(t, kd)).Name, OnlyFor: p.Id }));
};
/** Id: kaçıncı yuva */
KOMUT.rts = function (p, k) {
  const s = yeri(p, k), r = s?.Rt?.[k.Id];
  if (!r) return;
  if (p.C.Gold < SOKME[r[1]]) return this.Fail(p, "Altının yetmiyor.");
  p.C.Gold -= SOKME[r[1]];
  s.Rt.splice(k.Id, 1);
  this.Ver(p, ruhId(...r), 1);
  if (k.S[0] === "e") p.RefreshStats();
  p.Touch();
};
/** S: tür, N: kademe. Üç taş bir üstü olur. */
KOMUT.rbr = function (p, k) {
  if (!Object.hasOwn(RUH, k.S) || !(k.N === 1 || k.N === 2) || !p.C.RemoveItem(ruhId(k.S, k.N), 3)) return;
  this.Ver(p, ruhId(k.S, k.N + 1), 1);
  this.Emit(olay({ T: "rth", N: 2, S: this.Data.Item(ruhId(k.S, k.N + 1)).Name, OnlyFor: p.Id }));
};
W.RuhAt = function (kd = 1) {
  const l = Object.keys(RUH);
  return ruhId(l[this.rng.Int(0, l.length - 1)], kd);
};
const guc = Object.getOwnPropertyDescriptor(E.ItemStack.prototype, "Power").get;
Object.defineProperty(E.ItemStack.prototype, "Power", {
  configurable: true,
  get() {
    return Math.trunc(guc.call(this) * (1 + (this.Rt ?? []).reduce((a, [, k]) => a + k * 0.012, 0)));
  },
});
const birikim = (c) => ARASTIRMA.slice(0, c.Ek.bi?.[0] ?? 0).reduce((t, a) => t.map((x, i) => x + a.g[i]), [0, 0, 0, 0]);
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), t = Object.fromEntries(Object.keys(RUH).map((k) => [k, 0]));
  for (const e of this.Equip) for (const [k, n] of e?.Rt ?? []) t[k] += RUH[k].g[n - 1];
  this.$rt = t;
  const b = birikim(this), bn = binekSv(this.Ek.be ?? 0) - 1;
  s.Hp = Math.trunc(s.Hp * (1 + (t.can + b[0] + bn * 0.3) / 100));
  s.Atk = Math.round(s.Atk * (1 + (t.alp + b[1]) / 100));
  s.Def = Math.round(s.Def * (1 + (t.kaya + b[2]) / 100));
  s.Crit += (t.yirtici + b[3]) / 100;
  s.Dodge = (s.Dodge || 0) + t.cevik / 100;
  return s;
});
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  const t = p.C?.$rt;
  if (t) n *= 1 + (m.Def.Faction >= 0 || /^(rakip_|arena_|baskin_|ova_|er_|kale_)/.test(m.Def.Id) ? t.er : t.avci) / 100;
  if (p.$akin) {
    if (this.Time < p.$akin) {
      n *= 1 + (p.$akinAt ? 0.045 : 0.03) * binekSv(p.C.Ek.be ?? 0);
      this.Emit(olay({ T: "akn", X: m.Pos.X, Z: m.Pos.Z, OnlyFor: p.Id }));
    }
    p.$akin = 0;
  }
  eski(p, m, Math.round(n), i);
});

/* ---------- Ganimet ---------- */
yontem(E.World, "RollLoot", function (eski, p, m) {
  const once = this.loot.Count;
  eski(p, m);
  if (m.Sinama || m.Def.Faction >= 0) return;
  const gok = m.Def.Id === "gok_tasi", L = m.Def.Level, son = this.loot.Count > once ? this.loot.a[this.loot.Count - 1] : null;
  const at = (id) => (son && son.Owner === p.Id ? son.Items.Add(new E.ItemStack().$ctor(this.Data.Item(id), 1, 0)) : this.Ver(p, id, 1));
  const z = () => this.rng.Range(0, 1);
  if (gok ? z() < 0.8 : m.Def.Boss ? z() < 0.55 : L >= 4 && z() < 0.009) at(this.RuhAt((gok || m.Def.Boss) && z() < 0.25 ? 2 : 1));
  if (m.Def.Boss ? z() < 0.45 : gok ? z() < 0.35 : L >= 6 && z() < 0.007) at(KITAP);
});

/* ---------- Madencilik ---------- */
/** Bütün mesleklerin ortak eğrisi: s. seviye için 25·(s−1)² tecrübe, en çok 50 */
export const MESLEK_EN = 50;
export const madenSv = (xp) => Math.min(MESLEK_EN, 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 25)));
const DAMAR_XP = [0, 3, 9, 16, 38, 62];
export const damarYakin = (pos, pay = 3.1) => DAMAR.findIndex(([x, z]) => Math.hypot(x - pos.X, z - pos.Z) < pay);
const DINLEN = 240;
/** Tek kazma darbesi: görüntü ve ses */
KOMUT.kzv = function (p, k) {
  const d = DAMAR[k.N];
  if (!d || p.Binek || this.Time < p.CombatUntil || Math.hypot(d[0] - p.Pos.X, d[1] - p.Pos.Z) > 4) return;
  this.Face(p, V(d[0], d[1]));
  p.Play(2, this.Time + 0.5);
  this.Emit(olay({ T: "kzv", Src: p.Id, X: d[0], Z: d[1], N: d[3], Flag: k.Id }));
};
/** N: damar, Id: üç vuruşun toplam isabeti (0-6) */
KOMUT.kaz = function (p, k) {
  const d = DAMAR[k.N], c = d && CEVHER[d[3]], m = (p.$mdn ??= new Map());
  if (!d || Math.hypot(d[0] - p.Pos.X, d[1] - p.Pos.Z) > 4 || this.Time < (p.$kaz ?? 0)) return;
  const kalan = (m.get(k.N) ?? 0) - this.Time, sv = madenSv(p.C.Ek.md?.[0] ?? 0), is = tam(k.Id, 0, 6);
  if (kalan > 0) return this.Fail(p, `Damar tükendi, ${Math.ceil(kalan / 60)} dakikada dolar.`);
  if (sv < c.sv) return this.Fail(p, `Bu damar için madencilik ${c.sv}. seviye gerekir.`);
  p.$kaz = this.Time + 1.5;
  m.set(k.N, this.Time + DINLEN);
  const e = (p.C.Ek.md ??= [0, 0]);
  const n = 1 + Math.floor(is / 2) + Math.floor((sv - c.sv) / 18) + (this.rng.Chance(Math.min(0.6, 0.06 * (sv - c.sv + 1))) ? 1 : 0);
  e[0] = Math.min(1e6, e[0] + 3 + is + DAMAR_XP[d[3]]);
  e[1] = Math.min(1e6, e[1] + n);
  this.Ver(p, c.id, n);
  if (this.rng.Chance(0.05 + 0.02 * is)) this.Ver(p, this.RuhAt(d[3] >= 3 && this.rng.Chance(0.4) ? 2 : 1), 1);
  this.GainXp(p, Math.round(6 + p.C.Level * 2.2));
  p.Touch();
  const yeni = madenSv(e[0]);
  this.Emit(olay({ T: "mdn", N: k.N, Dur: DINLEN, Flag: yeni > sv ? yeni : 0, OnlyFor: p.Id }));
};
/** N: ocak sırası */
KOMUT.erit = function (p, k) {
  const o = OCAK[k.N];
  if (!o || this.NearNpc(p, "smith") == null) return;
  if (!p.C.RemoveItem(o.al, o.n)) return this.Fail(p, "Cevherin yetmiyor.");
  this.Ver(p, o.ver === "ruh" ? this.RuhAt(2) : o.ver, o.m);
  this.Emit(olay({ T: "ert", OnlyFor: p.Id }));
};
/** Kesedekini sat. S: eşya, N: adet */
KOMUT.kst = function (p, k) {
  const d = KESE.has(k.S) ? this.Data.Item(k.S) : null, n = tam(k.N, 1, 9999);
  if (!d || !p.C.RemoveItem(d.Id, n)) return;
  const al = Math.max(1, Math.floor(d.Price * 0.35)) * n;
  p.C.Gold = E.World.AddGold(p.C.Gold, al);
  p.Touch();
  this.Emit(olay({ T: "gold", N: al, Flag: 9, OnlyFor: p.Id }));
};

/* ---------- Depo ---------- */
/** Id 0: çantadan koy, 1: depodan al. N: göz */
KOMUT.dep = function (p, k) {
  if (!this.Zone.InSafeZone(p.Pos)) return this.Fail(p, "Depo yalnız başkentte açılır.");
  const [a, b] = k.Id ? [p.C.Depo, p.C.Bag] : [p.C.Bag, p.C.Depo], s = a[k.N];
  if (!s) return;
  if (s.Def.Stack > 1)
    for (const y of b)
      if (y && y.Def === s.Def && y.Plus === s.Plus && s.Count > 0) {
        const n = Math.min(s.Count, y.Def.Stack - y.Count);
        y.Count += n;
        s.Count -= n;
      }
  if (s.Count > 0) {
    const bos = b.findIndex((x) => x == null);
    if (bos < 0) return p.Touch(), this.Fail(p, k.Id ? "Çantan dolu." : "Depo dolu.");
    b[bos] = s;
  }
  a[k.N] = null;
  p.Touch();
};

/* ---------- Bilge Akça ---------- */
const arastirma = (c) => ARASTIRMA[c.Ek.bi?.[0] ?? 0];
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef) {
  eski(p, tip, hedef);
  if (tip !== "kill") return;
  const a = arastirma(p.C);
  if (!a || p.C.Level < a.sv || !a.kim.includes(hedef)) return;
  const e = (p.C.Ek.bi ??= [0, 0]);
  if (e[1] >= a.n || !this.rng.Chance(ORNEK_SANS)) return;
  e[1]++;
  p.Touch();
  this.Emit(olay({ T: "orn", N: e[1], Flag: a.n, S: a.ad, OnlyFor: p.Id }));
});
KOMUT.byo = function (p) {
  const a = arastirma(p.C), e = p.C.Ek.bi;
  if (!a || !e || e[1] < a.n) return;
  const no = ++e[0];
  e[1] = 0;
  p.RefreshStats();
  const L = p.C.Level;
  this.Odullendir(p, { altin: 80 + L * 20, xp: Math.round(xpTaban(L) * 0.12), esya: [[KITAP, 1 + Math.floor(no / 4)], [this.RuhAt(no > 5 ? 2 : 1), 1]] });
  this.Emit(olay({ T: "byo", N: no, S: a.ad, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};

/* ---------- Binek eğitimi ---------- */
const binekUst = (s) => 40 * s * (s + 1); // s. seviyeyi bitirmek için toplam
export const BINEK_EN = 30; // 3.5.0
export function binekSv(xp) {
  let s = 1;
  while (s < BINEK_EN && xp >= binekUst(s)) s++;
  return s;
}
const YEM = [20, 60, 180];
/** Yirmiye kadar seviye başına %1, sonra %0,5 */
export const binekHizi = (sv) => Math.min(19, sv - 1) + Math.max(0, sv - 20) * 0.5;
W.BinekXp = function (p, n) {
  const e = p.C.Ek, once = binekSv(e.be ?? 0);
  e.be = Math.min(binekUst(BINEK_EN - 1), (e.be ?? 0) + n);
  const sv = binekSv(e.be);
  if (sv > once) {
    p.RefreshStats();
    p.Touch();
    this.Emit(olay({ T: "bsv", N: sv, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  }
};
/** N 0-2: bineği balıkla besle */
KOMUT.yem = function (p, k) {
  if (!(k.N >= 0 && k.N <= 2) || binekSv(p.C.Ek.be ?? 0) >= BINEK_EN || !p.C.RemoveItem(BALIKLAR[k.N], 1)) return;
  this.BinekXp(p, YEM[k.N]);
  p.Touch();
};
yontem(E.World, "StepPlayer", function (eski, p) {
  const bindi = p.Binek, x = p.Pos.X, z = p.Pos.Z;
  eski(p);
  if (!bindi) return;
  if (p.Binek) {
    const u = Math.hypot(p.Pos.X - x, p.Pos.Z - z);
    if (u < 3) p.$byol = (p.$byol ?? 0) + u;
    if (p.$byol > 100) (p.$byol -= 100), this.BinekXp(p, 10);
  } else if (this.Time < p.CombatUntil && !p.Dead) (p.$akin = this.Time + 4), (p.$akinAt = !(p.$bt > 0) && p.$yb !== 5);
});
yontem(E.World, "Spend", function (eski, p, n, y) {
  const b = p.Binek && !p.$gok;
  eski(p, n, y);
  if (b) (p.$akin = this.Time + 4), (p.$akinAt = !(p.$bt > 0) && p.$yb !== 5);
});
const hiz = Object.getOwnPropertyDescriptor(E.Player.prototype, "Speed").get;
Object.defineProperty(E.Player.prototype, "Speed", {
  configurable: true,
  get() {
    return hiz.call(this) * (this.Binek ? 1 + binekHizi(binekSv(this.C.Ek.be ?? 0)) / 100 : 1);
  },
});

/* ---------- Olaylar ---------- */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  const h = this.hud, b = () => this.fx.Ground(V(o.X, o.Z)), ust = (y) => U.Vector3.op_Addition(b(), new U.Vector3(0, y, 0)), renk = (...a) => new U.Color(...a);
  switch (o.T) {
    case "rth":
      this.sound.Play(o.N === 2 ? "levelup" : "buff", 0.9, 0, o.N === 2 ? 1.2 : 0.95);
      return h.Toast(o.N === 2 ? `Taşlar birleşti: ${o.S}` : `${o.S} takıldı`, true);
    case "kit":
      this.sound.Play(o.Flag ? "levelup" : "hurt", 0.9, 0, 1.1);
      if (!o.Flag) return h.Toast("Okudun ama kavrayamadın. Şansın arttı.", false);
      this.fx.Column(b(), renk(0.45, 0.7, 1));
      return h.Banner("Beceri Kitabı", "Bir beceri puanı kazandın", 2.4);
    case "kzv": {
      const t = [renk(0.8, 0.8, 0.85), renk(0.9, 0.95, 1), renk(1, 0.8, 0.35), renk(0.5, 0.85, 1)][o.N];
      const v = () => {
        this.fx.Sparks(ust(0.75), t, 10 + o.Flag * 8, 3 + o.Flag);
        this.sound.Play("anvil", 0.55 + 0.2 * o.Flag, E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos), 1.25 - 0.12 * o.Flag);
      };
      return void setTimeout(v, 230);
    }
    case "mdn":
      (h.$mdn ??= new Map()).set(o.N, U.Time.unscaledTime + o.Dur);
      if (o.Flag) h.Banner("Madencilik " + o.Flag, CEVHER.some((c) => c.sv === o.Flag) ? CEVHER.find((c) => c.sv === o.Flag).ad.replace(" Cevheri", "") + " damarını artık kazabilirsin" : "Daha çok cevher çıkarıyorsun", 2.6);
      return;
    case "ert":
      return this.sound.Play("anvil", 0.9, 0, 0.85);
    case "orn":
      this.sound.Play("loot", 0.7, 0, 1.3);
      return h.Toast(`Örnek: ${o.S} ${o.N}/${o.Flag}${o.N >= o.Flag ? " · Bilge bekliyor" : ""}`, true);
    case "byo":
      this.fx.Column(b(), renk(0.5, 1, 0.6));
      this.sound.Play("levelup", 1, 0, 1.05);
      return h.Banner(`${o.N}. araştırma bitti`, "Gücün kalıcı olarak arttı", 3);
    case "bsv":
      this.fx.Column(b(), renk(1, 0.8, 0.35));
      this.sound.Play("levelup", 0.9, 0, 0.9);
      return h.Banner("Bineğin " + o.N + ". seviye", "Daha hızlı, inerken vuruşun daha sert", 2.4);
    case "akn":
      this.fx.Burst(V(o.X, o.Z), 3.2, renk(1, 0.75, 0.3), false);
      return this.sound.Play("slam", 0.7, 0, 1.25);
  }
  eski(o);
});

/* ---------- Ekran: kazma düğmesi ve kazı ---------- */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const b = adli(Btn("", "interact olta kazma hidden", () => this.$kazBasla()), "kazma");
  b.Add(Icon("kazma", "interact-icon"));
  b.Add(adli(Text("Kaz", "interact-text"), "kazma-yazi"));
  kok.Q("interact").el.after(b.el);
  this.$kazma = { b, yazi: b.Q("kazma-yazi") };
  return this;
});
yontem(E.Hud, "Begin", function (eski, s) {
  this.$kazi?.kapat();
  this.$mdn = new Map();
  eski(s);
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const n = U.Time.unscaledTime, i = s.Latest.Dead || this.$kazi || this.$balik || this.$sinama || window.eldoria.havada?.(s) ? -1 : damarYakin(s.SelfPos);
  Show(this.$kazma.b, i >= 0 && !oyun().interactKind);
  if (i >= 0) {
    const k = (this.$mdn?.get(i) ?? 0) - n, c = CEVHER[DAMAR[i][3]];
    this.$kazma.no = i;
    const y = k > 0 ? `Damar dolar: ${Math.floor(k / 60)}:${String(Math.floor(k % 60)).padStart(2, "0")}` : madenSv(s.Self.Ek.md?.[0] ?? 0) < c.sv ? `${c.ad}: madencilik ${c.sv}` : `${c.ad.replace(" Cevheri", "")} damarını kaz`;
    if (this.$kazma.yazi.text !== y) this.$kazma.yazi.text = y;
    this.$kazma.b.EnableInClassList("sonuk", k > 0);
  }
  this.$kazi?.kare(n, s);
});
/* Üç vuruş: ibre parlak dilimdeyken dokun. */
E.Hud.prototype.$kazBasla = function () {
  const o = oyun(), s = o.Session, no = this.$kazma.no;
  if (this.$kazi || !s || s.Latest.InCombat || (this.$mdn?.get(no) ?? 0) > U.Time.unscaledTime) return;
  if (madenSv(s.Self.Ek.md?.[0] ?? 0) < CEVHER[DAMAR[no][3]].sv) return this.Toast(`Madencilik ${CEVHER[DAMAR[no][3]].sv}. seviye gerekir`, false);
  o.StopRoute();
  const el = document.createElement("div");
  el.className = "balik-kutu kazi-kutu";
  el.dataset.faz = "cek";
  el.innerHTML = `<p class="balik-yazi"></p><div class="balik-cubuk"><i class="balik-hedef"></i><i class="balik-usta"></i><i class="balik-ibre"></i></div><div class="kazi-nokta"><i></i><i></i><i></i></div><div class="balik-alt"><button type="button" class="Button btn small">Bırak</button></div>`;
  this.root.el.append(el);
  const q = (c) => el.querySelector("." + c), nk = el.querySelectorAll(".kazi-nokta i");
  const k = { vurus: 0, isabet: 0, yer: s.SelfPos.$c(), bekle: 0 };
  const kur = () => {
    k.bas = U.Time.unscaledTime;
    k.hiz = 2.5 + k.vurus * 0.55 + Math.random() * 0.6;
    k.hedef = 0.2 + Math.random() * 0.6;
    q("balik-hedef").style.left = (k.hedef - 0.14) * 100 + "%";
    q("balik-usta").style.left = (k.hedef - 0.045) * 100 + "%";
    q("balik-yazi").textContent = "Parlak çatlağa vur";
  };
  kur();
  k.kapat = () => (el.remove(), (this.$kazi = null));
  k.kare = (n, ses) => {
    if (E.Vec2.Distance(ses.SelfPos, k.yer) > 0.8 || ses.Latest.Dead || ses.Latest.InCombat || o.Panels.Open) return k.kapat();
    if (k.bekle) {
      if (n > k.bekle) (k.bekle = 0), k.vurus >= 3 ? (s.Request("kaz", k.isabet, no, ""), k.kapat()) : kur();
      return;
    }
    k.x = 0.5 + 0.5 * Math.sin((n - k.bas) * k.hiz);
    q("balik-ibre").style.left = (k.x * 100).toFixed(1) + "%";
  };
  k.dokun = () => {
    if (k.bekle) return;
    const u = Math.abs((k.x ?? 0) - k.hedef), i = u < 0.045 ? 2 : u < 0.14 ? 1 : 0;
    nk[k.vurus].dataset.i = i;
    k.isabet += i;
    k.vurus++;
    q("balik-yazi").textContent = ["Boşa gitti", "İyi vuruş", "Tam çatlağa!"][i];
    s.Request("kzv", i, no, "");
    k.bekle = U.Time.unscaledTime + 0.75;
  };
  el.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    if (!e.target.closest("button")) k.dokun();
  });
  el.querySelector("button").addEventListener("click", (e) => (e.stopPropagation(), k.kapat()));
  this.$kazi = k;
};
/* ---------- Pencereler ---------- */
const menuye = (p) => p.foot.Add(Btn("Menü", "btn", () => p.Go("menu")));
const cubuk = (n, t) => {
  const b = Box("gel-cubuk", []);
  b.el.innerHTML = `<i style="width:${Math.min(100, (n / Math.max(1, t)) * 100).toFixed(1)}%"></i>`;
  return b;
};
/* Eşya ayrıntısı: yuvalar */
yontem(E.Panels, "Detail", function (eski, s, e) {
  const d = eski(s, e);
  if (!s.Def.IsEquipment) return d;
  for (const [t, k] of s.Rt ?? []) d.Add(Text(`◆ ${KADEME[k - 1]} ${RUH[t].ad}: ${RUH[t].yazi(RUH[t].g[k - 1])}`, "text ruh k" + k));
  const bos = yuva(s) - (s.Rt?.length ?? 0);
  if (bos > 0) d.Add(Text("◇ ".repeat(bos).trim() + ` ${bos} boş ruh taşı yuvası`, "text ruh bos"));
  return d;
});
yontem(E.Panels, "Bag", function (eski) {
  eski();
  const c = this.s.Self, kus = this.equipSlot >= 0, i = kus ? this.equipSlot : this.bagSlot, s = i < 0 ? null : kus ? c.Equip[i] : c.Bag[i];
  if (!s) {
    const n = Object.values(c.Ek.ks ?? {}).reduce((a, b) => a + b, 0);
    const b = Btn(`Kese${n ? ` (${sayi(n)})` : ""}`, "btn", () => this.Go("kese"));
    this.foot.el.insertBefore(b.el, this.foot.el.firstChild);
    return;
  }
  if (!s.Def.IsEquipment) return;
  const b = Btn("Ruh taşı", "btn", () => {
    this.$is = { i, kus };
    this.Go("ruh");
  });
  this.foot.el.insertBefore(b.el, this.foot.el.lastChild);
});
const taslar = (c) => Object.keys(RUH).flatMap((t) => [3, 2, 1].map((k) => [t, k, c.CountOf(ruhId(t, k))])).filter(([, , n]) => n > 0);
PENCERE.ruh = function () {
  const s = this.$Is(), c = this.s.Self, yk = this.$is?.kus ? "e:" : "b:";
  this.title.text = "Ruh taşı";
  this.note.text = this.Num(c.Gold) + " altın";
  this.foot.Add(Btn("Geri", "btn", () => this.Go("bag")));
  if (!s?.Def.IsEquipment) return;
  this.body.Add(this.Detail(s, s));
  (s.Rt ?? []).forEach(([t, k], i) => {
    const d = this.s.Data.Item(ruhId(t, k)), b = Btn(`Sök (${sayi(SOKME[k])})`, "btn small", () => this.s.Request("rts", i, this.$is.i, yk));
    b.SetEnabled(c.Gold >= SOKME[k]);
    this.body.Add(this.Row(d, d.Name, RUH[t].yazi(RUH[t].g[k - 1]), b));
  });
  const uyar = taslar(c).filter(([t]) => RUH[t].yer === (s.Def.Type === 0 ? 0 : 1) && !(s.Rt ?? []).some(([q]) => q === t));
  const dolu = (s.Rt?.length ?? 0) >= yuva(s);
  this.body.Add(Text(dolu ? "Bütün yuvalar dolu" : "Takılabilecek taşların", "section"));
  if (!dolu)
    for (const [t, k, n] of uyar) {
      const d = this.s.Data.Item(ruhId(t, k));
      this.body.Add(this.Row(d, `${d.Name} ×${n}`, RUH[t].yazi(RUH[t].g[k - 1]), Btn("Tak", "btn small primary", () => this.s.Request("rth", 0, this.$is.i, `${yk}${t}.${k}`))));
    }
  if (!dolu && !uyar.length) this.body.Add(Text(`Bu eşyaya uyan taşın yok. ${s.Def.Type === 0 ? "Silaha Alp, Yırtıcı, Avcı ve Er" : "Zırh parçalarına, takılara ve ikinci ekipmana Can, Kaya ve Çevik"} taşları takılır.`, "text"));
  this.body.Add(Text("Taşlar gök taşından, bosslardan, damarlardan ve arada sıradan yaratıklardan düşer. Nadir eşyanın yuvası daha çoktur.", "text muted"));
};
PENCERE.kese = function () {
  const c = this.s.Self, l = taslar(c);
  this.title.text = "Kese";
  this.note.text = this.Num(c.Gold) + " altın";
  this.body.Add(Text("Ruh taşların, kitapların ve cevherin burada durur, çantanda yer tutmaz.", "text muted"));
  const sat = (d, n) => Btn(`Sat (${sayi(Math.max(1, Math.floor(d.Price * 0.35)))})`, "btn small", () => this.s.Request("kst", 0, 1, d.Id));
  if (l.length) this.body.Add(Text("Ruh taşları", "section"));
  for (const [t, k, n] of l) {
    const d = this.s.Data.Item(ruhId(t, k));
    const b = k < 3 && n >= 3 ? Btn("Birleştir", "btn small primary", () => this.s.Request("rbr", 0, k, t)) : sat(d, n);
    this.body.Add(this.Row(d, `${d.Name} ×${n}`, RUH[t].yazi(RUH[t].g[k - 1]) + (k < 3 && n < 3 ? ` · üst taş için ${3 - n} daha` : ""), b));
  }
  const diger = [KITAP, ...CEVHER.map((q) => q.id)].filter((id) => c.CountOf(id));
  if (diger.length) this.body.Add(Text("Kitap ve cevher", "section"));
  for (const id of diger) {
    const d = this.s.Data.Item(id), n = c.CountOf(id);
    this.body.Add(this.Row(d, `${d.Name} ×${n}`, d.Desc, id === KITAP ? Btn("Oku", "btn small primary", () => this.Go("beceri")) : sat(d, n)));
  }
  if (!l.length && !diger.length) this.body.Add(Text("Kesen boş. Gök taşı kır, damar kaz, boss avla.", "text"));
  menuye(this);
};
PENCERE.depo = function () {
  const c = this.s.Self, acik = this.s.Data.Zone.InSafeZone(this.s.SelfPos), dolu = c.Depo.filter(Boolean).length;
  this.title.text = "Depo";
  this.note.text = `${dolu}/${DEPO}`;
  this.body.Add(Text(acik ? "Dokunduğun eşya yer değiştirir: üstteki depo, alttaki çantan." : "Depon güvende. Eşya koyup almak için başkente dön.", "text " + (acik ? "muted" : "gold")));
  const kutu = (l, id) => {
    const w = Box("wrap", []);
    l.forEach((s, i) => w.Add(this.Slot(s, false, null, () => s && acik && this.s.Request("dep", id, i, ""))));
    this.body.Add(w);
  };
  kutu(c.Depo, 1);
  this.body.Add(Text(`Çanta ${c.Bag.filter(Boolean).length}/40`, "section"));
  kutu(c.Bag, 0);
  menuye(this);
};
const gucYaz = (g) => [g[0] && `can +%${g[0]}`, g[1] && `saldırı +%${sayi(g[1])}`, g[2] && `savunma +%${g[2]}`, g[3] && `kritik +%${g[3]}`].filter(Boolean).join(", ");
PENCERE.bilge = function () {
  const c = this.s.Self, [no, n] = c.Ek.bi ?? [0, 0], a = ARASTIRMA[no], t = birikim(c);
  this.title.text = this.s.Data.Npc("bilge_" + c.Faction.Id)?.Name ?? "Bilge";
  this.note.text = `${no}/${ARASTIRMA.length} araştırma`;
  if (a) {
    const adlar = [...new Set(a.kim.map((id) => this.s.Data.Monster(id)?.Name).filter(Boolean))];
    this.body.Add(Text(`${no + 1}. araştırma: ${a.ad}`, "section first"));
    this.body.Add(Text(a.soz, "text"));
    if (c.Level < a.sv) this.body.Add(Text(`${a.sv}. seviyede başlar.`, "text gold"));
    else {
      this.body.Add(E.Panels.Stat("Örnek", `${n}/${a.n}`, n >= a.n ? "up" : ""));
      this.body.Add(cubuk(n, a.n));
      this.body.Add(Text("Şunlardan çıkar: " + adlar.join(", ") + ".", "text muted"));
    }
    this.body.Add(Text(`Ödül: kalıcı ${gucYaz(a.g)}; ayrıca Beceri Kitabı ve ruh taşı.`, "text"));
    const b = Btn("Örnekleri ver", "btn primary", () => this.s.Request("byo", 0, 0, ""));
    b.SetEnabled(n >= a.n);
    menuye(this);
    this.foot.Add(b);
  } else {
    this.body.Add(Text("Bütün araştırmalar bitti. Defterimin son sayfasına senin adını yazdım.", "text"));
    menuye(this);
  }
  if (no) this.body.Add(Text(`Şimdiye kadar kazandığın: ${gucYaz(t)}.`, "text gold"));
};
PENCERE.maden = function () {
  const c = this.s.Self, [xp, top] = c.Ek.md ?? [0, 0], sv = madenSv(xp), alt = 25 * (sv - 1) ** 2, ust = 25 * sv ** 2, h = oyun().Hud, n0 = U.Time.unscaledTime, ben = this.s.SelfPos;
  this.title.text = "Madencilik";
  this.note.text = "Seviye " + sv;
  this.body.Add(E.Panels.Stat("Sonraki seviye", sv >= MESLEK_EN ? "en üst" : `${xp - alt}/${ust - alt}`, ""));
  this.body.Add(cubuk(sv >= MESLEK_EN ? 1 : xp - alt, sv >= MESLEK_EN ? 1 : ust - alt));
  this.body.Add(Text(`Şimdiye kadar ${sayi(top)} cevher çıkardın. Damar dört dakikada dolar.`, "text muted"));
  this.body.Add(Text("Yakındaki damarlar", "section"));
  DAMAR.map((d, i) => ({ d, i, u: Math.hypot(d[0] - ben.X, d[1] - ben.Z) })).filter((q) => q.u < 260).sort((a, b) => a.u - b.u).slice(0, 6).forEach(({ d, i, u }) => {
    const q = CEVHER[d[3]], k = (h.$mdn?.get(i) ?? 0) - n0, b = Btn("Git", "btn small" + (k > 0 || sv < q.sv ? "" : " primary"), () => (this.Close(), oyun().WalkTo(V(d[0] + Math.sin((d[2] * Math.PI) / 180) * 1.7, d[1] + Math.cos((d[2] * Math.PI) / 180) * 1.7), 0)));
    this.Satir(q.id, `${q.ad.replace(" Cevheri", "")} damarı · ${Math.round(u)} m`, k > 0 ? `${Math.ceil(k / 60)} dakikada dolar` : sv < q.sv ? `Madencilik ${q.sv} gerekir` : "Hazır", b);
  });
  this.body.Add(Text("Cevherini demircide erit: demir Geliştirme Taşı, gümüş Kadim Kristal, altın Efsun Taşı, ay cevheri Parlak ruh taşı olur. Hepsi silah, zırh ve mücevher üretiminde de kullanılır.", "text muted"));
  this.foot.Add(Btn("Meslekler", "btn", () => this.Go("meslek")));
  menuye(this);
};
yontem(E.Panels, "Smith", function (eski) {
  eski();
  const c = this.s.Self;
  this.body.Add(Text("Cevher ocağı", "section"));
  OCAK.forEach((o, i) => {
    const d = this.s.Data.Item(o.al), v = o.ver === "ruh" ? "Parlak ruh taşı" : this.s.Data.Item(o.ver).Name, n = c.CountOf(o.al);
    const b = Btn("Erit", "btn small" + (n >= o.n ? " primary" : ""), () => this.s.Request("erit", 0, i, ""));
    b.SetEnabled(n >= o.n);
    this.body.Add(this.Row(d, `${o.n} ${d.Name}`, `${o.m} ${v} olur (sende ${n})`, b));
  });
});
/** Binekler penceresinin eğitim bölümü (ucan.js çağırır) */
export const binekEgitimi = function (P) {
  const c = P.s.Self, xp = c.Ek.be ?? 0, sv = binekSv(xp), alt = sv > 1 ? binekUst(sv - 1) : 0, ust = binekUst(sv), son = sv >= BINEK_EN;
  P.body.Add(Text(`Binek eğitimi · Seviye ${sv} / ${BINEK_EN}`, "section"));
  P.body.Add(Text(`Bütün bineklerin için geçerli. Hız +%${sayi(binekHizi(sv))}, can +%${sayi(+((sv - 1) * 0.3).toFixed(1))}, inerek ilk vuruş +%${sv * 3}.`, "text"));
  P.body.Add(E.Panels.Stat("Sonraki seviye", son ? "en üst" : `${sayi(xp - alt)}/${sayi(ust - alt)}`, ""));
  P.body.Add(cubuk(son ? 1 : xp - alt, son ? 1 : ust - alt));
  if (!son)
    BALIKLAR.forEach((id, i) => {
      const n = c.CountOf(id), b = Btn("Besle", "btn small" + (n ? " primary" : ""), () => P.s.Request("yem", 0, i, ""));
      b.SetEnabled(n > 0);
      P.body.Add(P.Row(P.s.Data.Item(id), `${P.s.Data.Item(id).Name} ×${n}`, `+${YEM[i]} eğitim`, b));
    });
  P.body.Add(Text("Bindikçe de gelişir: her 100 metre 10 eğitim.", "text muted"));
};
window.eldoria.$bnk = { sv: binekSv, egitim: binekEgitimi };
yontem(E.Panels, "Npc", function (eski) {
  eski();
  const r = this.npc.Role;
  if (r === "bilge") this.foot.Add(Btn("Araştırmalar", "btn primary", () => this.Go("bilge")));
  else if (r === "depocu") this.foot.Add(Btn("Depoyu aç", "btn primary", () => this.Go("depo")));
});
sar(E.Hud, "Mark", (eski, s, n) => (n.Role === "bilge" && bilgeHazir(s.Self) ? "?" : eski(s, n)));
const bilgeHazir = (c) => {
  const a = arastirma(c);
  return !!a && (c.Ek.bi?.[1] ?? 0) >= a.n;
};
MENU_EK.push(
  ["beceri_kitabi", "Beceriler", "beceri", (c) => !!window.eldoria.$becHazir?.(c)],
  ["ruh_alp", "Kese", "kese", (c) => taslar(c).some(([, k, n]) => k < 3 && n >= 3)],
  ["bilge", "Bilge", "bilge", bilgeHazir],
  ["kazma", "Madenler", "maden"],
  ["depo", "Depo", "depo"],
);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ruh { color: #9fd0ff; } .ruh.k2 { color: #c79bff; } .ruh.k3 { color: #ffb84d; } .ruh.bos { color: #8d8478; }
.gel-cubuk { height: 6px; margin: 3px 0 4px 0; background: rgba(0,0,0,.55); border: 1px solid rgba(200,146,63,.4); border-radius: 3px; overflow: hidden; width: 100%; }
.gel-cubuk i { display: block; height: 100%; background: linear-gradient(180deg,#ffe19a,#d6892c 60%,#8f4e14); }
.kazma.sonuk { opacity: .62; }
.kazi-nokta { display: flex; justify-content: center; gap: 9px; margin: 8px 0 2px; }
.kazi-nokta i { width: 11px; height: 11px; transform: rotate(45deg); background: #241a12; border: 1px solid #8a6a38; }
.kazi-nokta i[data-i="0"] { background: #5a1c14; } .kazi-nokta i[data-i="1"] { background: #d99a34; } .kazi-nokta i[data-i="2"] { background: #8fe3ff; box-shadow: 0 0 8px #5cc8ff; }
.beceri-rozet { position: absolute; right: -3px; top: -4px; min-width: 15px; padding: 0 3px; height: 14px; line-height: 14px; font: 800 9.5px/14px 'AlegreyaSans-ExtraBold', sans-serif; text-align: center; color: #fff4d8; background: #28405e; border: 1px solid #86a9d0; border-radius: 7px; pointer-events: none; z-index: 3; }
.beceri-rozet[data-k="G"] { background: #5a2a78; border-color: #c79bff; } .beceri-rozet[data-k="P"] { background: #a3560e; border-color: #ffd36e; box-shadow: 0 0 7px #ff9a2a; }` }));
