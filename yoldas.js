// ELDORIA 2.4.0: sınıf yoldaşları. Altı sınıfın altı yoldaşı; beş gelişim aşaması, beslenme, bakım, görünüm, gezi ve üçer yetenek.
//   Yoldaş kahramanın yerine savaşmaz: yanında gezer, küçük bir destek verir. Küçük dostlar (yasam.js) yerinde durur.
//   Kayıt: Ek.pt = { d: 0 yok, 1 yumurta, 2 çıktı; k: kuluçka, l: seviye, x: deneyim, as: aşama, t: tokluk, n: neşe, s: son bakım (sn),
//                    b: bağ puanı, g: renk, gs: gösterilen aşama (0 kendi aşaması), a: ad, y: yanda mı, z: [gezi bitişi, saat], c: [tımar, oyun] son zamanları }
import { yontem, sar, V, olay, Text, Btn, Icon, KOMUT, TOZ, tam, oyun, xpTaban } from "./yenilikler.js";
import { PENCERE, KAYNAK, simdi, sureYaz, GUVEC, BALIKLAR, YUMURTA } from "./yasam.js";
import { KONU, CEVAP } from "./oyuncular.js";
import { BALIK } from "./deniz_veri.js";
import { diyar } from "./diyar.js";
import { yerlestir, bak } from "./sehir.js";
import { sahne, sahneOynat } from "./sahne.js";
import { takip } from "./takip.js";
import { vitrinTuval, VITRIN_KAT } from "./arayuz.js";
import { el, sayi } from "./cuzdan.js";
import { uz } from "./er.js";
const { U, E, assets, R } = window.eldoria;
const W = E.World.prototype;
export const MAMA = "yoldas_mamasi", OZ = "yoldas_ozu";
const ACILIS = 10, KULUCKA = 25, MAMA_FIYAT = 40;

/* ================================================================ Altı yoldaş */
/* ucar: uçuş yüksekliği, boy: aşama ölçekleri, kanat: [omuz, bilek], cirp: çırpış, uz/y: vitrin kamerası */
const R_ = (...a) => a;
export const PET = {
  warrior: { id: "demir_pence", ad: "Demir Pençe", tur: "Zırhlı savaş kurdu", ikon: "pt_demir_pence", boy: [0.5, 0.62, 0.74, 0.85, 0.95], bas: [1.34, 1.16, 1, 1, 1], uz: 3.9, y: 0.42, sever: ["gumus_sazan", "sicak_guvec"],
    renk: [["Boz", R_(1, 1, 1)], ["Ak yele", R_(1.4, 1.42, 1.44)], ["Kızıl", R_(1.32, 0.78, 0.6)], ["Kara", R_(0.5, 0.5, 0.58)], ["Altın yele", R_(1.36, 1.12, 0.7)]],
    yt: [
      ["Demir Post", "Savunman artar", [2, 3, 4, 5, 6], (v) => `Savunma +%${v}`],
      ["Siper", "Canın azalınca önüne atılır", [0, 12, 16, 20, 24], (v) => `Canın %35'in altındayken 4 sn boyunca %${v} az hasar alırsın · 60 sn`],
      ["Uluma", "Çevredekilerin eli titrer", [0, 0, 6, 8, 10], (v) => `Çevredeki düşmanlar 6 sn boyunca %${v} az vurur · 24 sn`],
    ],
    soz: ["bakici: Bu yavruyu eski kışlanın yıkıntısında bulduk. Annesinin zırhının altında uyuyordu.", "bakici: Kimseye yaklaşmadı. Senin ayak sesine kulak kesildi.", "ben: Daha gözleri kapalı.", "bakici: Sıcak tut. Sen dövüştükçe o ısınır. Yirmi beş avda gözünü açar."] },
  mage: { id: "ay_baykusu", ad: "Ayışığı Baykuşu", tur: "Büyülü baykuş", ikon: "pt_ay_baykusu", ucar: 1.6, boy: [0.42, 0.5, 0.58, 0.66, 0.74], kanat: "baykus", uz: 3.5, y: 0.34, sever: ["ay_baligi", "kizil_alabalik"],
    renk: [["Ayışığı", R_(1, 1, 1)], ["Kar", R_(1.4, 1.42, 1.44)], ["Alaca", R_(1.18, 0.95, 0.72)], ["Gece", R_(0.5, 0.54, 0.78)], ["Seher", R_(1.38, 1.0, 0.98)]],
    yt: [
      ["Ay Suyu", "Manan dolu kalır", [3, 4, 5, 6, 8], (v) => `Mana +%${v}, mana yenilenmesi artar`],
      ["Büyü Yankısı", "Büyün havada bir an daha durur", [0, 8, 10, 12, 14], (v) => `Becerin %${v} olasılıkla dörtte bir erken dolar`],
      ["Ayışığı Kalkanı", "Ağır darbeyi ışık karşılar", [0, 0, 8, 10, 12], (v) => `Ağır darbede canının %${v}'i kadar kalkan · 40 sn`],
    ],
    soz: ["bakici: Bu yumurta kütüphanenin çatısındaydı. Dolunayda parlıyor, öteki geceler susuyor.", "bakici: Sen içeri girince parladı.", "ben: Dolunay daha dokuz gün sonra.", "bakici: O yüzden sana veriyorum. Yirmi beş av boyunca taşı, büyünü duysun."] },
  archer: { id: "gumus_sahin", ad: "Gümüş Şahin", tur: "Gök gözcüsü şahin", ikon: "pt_gumus_sahin", ucar: 2.05, boy: [0.15, 0.18, 0.21, 0.24, 0.265], kanat: R_([0.3, 0.62, 0.42], [1.42, 0.02, 0.12]), cirp: 9.5, uz: 11.5, y: 0.3, tepe: 0.2, sever: ["gumus_sazan", "kizil_alabalik"],
    renk: [["Gümüş", R_(1, 1, 1)], ["Ak şahin", R_(1.4, 1.42, 1.44)], ["Doğan", R_(1.12, 0.84, 0.6)], ["Kara doğan", R_(0.46, 0.48, 0.58)], ["Gök", R_(0.72, 1.0, 1.4)]],
    yt: [
      ["Av İşareti", "Hedefinin üstünde döner", [4, 5, 6, 7, 8], (v) => `İşaretli hedefe 5 sn boyunca hasarın +%${v} · 12 sn`],
      ["Keşif Uçuşu", "Yükselir, uzağı görür", [0, 60, 80, 100, 120], (v) => `${v} m içindeki seçkinler ve bosslar küçük haritada görünür`],
      ["Yelken Kanadı", "Av düşünce rüzgâr arkandan eser", [0, 0, 6, 8, 10], (v) => `Bir yaratık indirince 4 sn hızın +%${v}`],
    ],
    soz: ["bakici: Kuzey Geçidi'nin yarından indirdiler. Yuva boştu, bir bu yumurta kalmış.", "bakici: Avcılar satmak istedi. Yumurta ellerini yaktı.", "ben: Bende soğuk duruyor.", "bakici: Demek seni bekliyormuş. Yirmi beş av boyunca göğsünde taşı."] },
  ninja: { id: "golge_parsi", ad: "Gölge Parsı", tur: "Sessiz ve çevik pars", ikon: "pt_golge_parsi", boy: [0.5, 0.62, 0.74, 0.86, 0.96], bas: [1.3, 1.14, 1, 1, 1], uz: 4.0, y: 0.38, sever: ["kizil_alabalik", "sicak_guvec"],
    renk: [["Gölge", R_(1, 1, 1)], ["Kar parsı", { ak: 1.5 }], ["Alaca", R_(1.44, 1.0, 0.7)], ["Kan", R_(1.4, 0.6, 0.6)], ["Mor sis", R_(1.2, 0.86, 1.44)]],
    yt: [
      ["Kan Kokusu", "Yaralıyı bırakmaz", [4, 5, 6, 7, 8], (v) => `Canı %35'in altındaki hedefe hasarın +%${v}`],
      ["İz Sürme", "Aradığının kokusunu alır", [0, 60, 80, 100, 120], (v) => `${v} m içindeki görev yaratıkları ve seçkinler küçük haritada görünür`],
      ["Pusu", "İlk darbeyi birlikte vurursunuz", [0, 0, 20, 28, 36], (v) => `Canı tam olan hedefe ilk vuruşun +%${v}`],
    ],
    soz: ["bakici: Bunu kimse getirmedi. Sabah kapının önündeydi.", "bakici: Kapı içeriden sürgülüydü.", "ben: İzi yok mu?", "bakici: Var. Senin kapına gidiyor. Yirmi beş av boyunca yanında uyut, sonrasını o bilir."] },
  shaman: { id: "ruh_kartali", ad: "Ruh Kartalı", tur: "Ruh taşıyan kartal", ikon: "pt_ruh_kartali", ucar: 2.15, boy: [0.165, 0.2, 0.235, 0.27, 0.3], kanat: R_([0.3, 0.62, 0.42], [1.42, 0.02, 0.12]), cirp: 7.2, uz: 12.5, y: 0.35, tepe: 0.2, sever: ["ay_baligi", "gumus_sazan"],
    renk: [["Ruh yeşili", R_(1, 1, 1)], ["Buz ruhu", R_(0.66, 1.02, 1.44)], ["Kor ruhu", R_(1.44, 0.6, 0.42)], ["Gece ruhu", R_(0.62, 0.52, 1.1)], ["Işık ruhu", R_(1.42, 1.4, 1.3)]],
    yt: [
      ["Ruh Tüyü", "Yarana bir tüy bırakır", [1.6, 2, 2.4, 2.8, 3.2], (v) => `Canın %80'in altındayken 9 sn'de bir %${String(v).replace(".", ",")} can verir`],
      ["Koruyucu Kanat", "Kanadını üstüne gerer", [0, 6, 8, 10, 12], (v) => `Canın %40'ın altına inince sana ve grubuna canın %${v}'i kadar kalkan · 50 sn`],
      ["Ruh Bağı", "Şifan ona da değer", [0, 0, 6, 8, 10], (v) => `Aldığın iyileştirmeler +%${v}`],
    ],
    soz: ["bakici: Bu yumurta taş gibi soğuk. İki şaman denedi, ikisi de rüyasında kanat sesi duydu.", "bakici: Üçüncüsü sensin.", "ben: Ben dün gece duydum.", "bakici: Öyleyse adını zaten biliyordur. Yirmi beş av, sonra kabuğu kendisi bırakır."] },
  raven: { id: "gece_ejderi", ad: "Gece Ejderi", tur: "Küçük, kanatlı karanlık yaratık", ikon: "pt_gece_ejderi", ucar: 1.85, boy: [0.105, 0.13, 0.155, 0.18, 0.205], kanat: R_([0.42, 0.78, 0.55], [1.7, 0.26, 0.34]), cirp: 7.8, uz: 16.5, y: 0.6, tepe: 0.18, sever: ["sicak_guvec", "ay_baligi"],
    renk: [["Gece", R_(1, 1, 1)], ["Kor", R_(1.44, 0.62, 0.46)], ["Zehir", R_(0.66, 1.4, 0.66)], ["Kemik", R_(1.42, 1.38, 1.3)], ["Derin mavi", R_(0.6, 0.84, 1.42)]],
    yt: [
      ["Karanlık İşaret", "Uzaktakini gözüne kestirir", [3, 4, 5, 6, 7], (v) => `Altı metreden uzaktaki hedefe hasarın +%${v}`],
      ["Gölge Nefesi", "Hedefine karanlık üfler", [0, 45, 55, 65, 75], (v) => `10 sn'de bir hedefine saldırının %${v}'i kadar vurur`],
      ["Gece Gözü", "Zayıf yeri gösterir", [0, 0, 2, 3, 4], (v) => `Kritik şansı +%${v}`],
    ],
    soz: ["bakici: Kırık Taç Havzası'nın altından çıktı. Taş sandık, kırmaya kalktık.", "bakici: Balta kırıldı.", "ben: İçinde bir şey kıpırdıyor.", "bakici: Acıkmış. Sen avlan, o senin gölgenden beslenir. Yirmi beş av sonra kabuğu yer."] },
};
const CIKIS = {
  warrior: ["- Yavru başını avucuna dayadı. Dişleri iğne gibi, sesi daha çok hırıltı.", "ben: Demir Pençe.", "bakici: Adına bakan büyür. Aç bırakma, sevmeyi de unutma."],
  mage: ["- Kabuk ses çıkarmadan açıldı. İçinden önce ışık, sonra iki mavi göz çıktı.", "ben: Ay daha doğmadı.", "bakici: O kendi ayını getirdi. Aç bırakma, sevmeyi de unutma."],
  archer: ["- Gümüş bir gaga kabuğu deldi. İlk işi omzuna tırmanıp uzağa bakmak oldu.", "ben: Ne görüyor?", "bakici: Senin göremediğini. Aç bırakma, sevmeyi de unutma."],
  ninja: ["- Uyandığında yanındaydı. Ne zaman geldiğini duymadın.", "ben: İyi.", "bakici: İkiniz de aynı huyda. Aç bırakma, sevmeyi de unutma."],
  shaman: ["- Kabuk toz oldu, rüzgâra karıştı. Tozun içinden yeşil bir kanat açıldı.", "ben: Seni tanıyorum.", "bakici: O da seni. Aç bırakma, sevmeyi de unutma."],
  raven: ["- Kabuğu içeriden yedi, sonra dönüp sana baktı. Gözleri mor yanıyordu.", "ben: Doydun mu?", "bakici: Doymaz. Aç bırakma, sevmeyi de unutma."],
};
/* sv: gereken yoldaş seviyesi, oz: Yoldaş Özü, altin, mal: özel malzeme */
export const ASAMA = [
  null,
  { ad: "Yavru", sv: 1 },
  { ad: "Genç", sv: 8, oz: 6, altin: 2000 },
  { ad: "Olgun", sv: 18, oz: 18, altin: 12000 },
  { ad: "Kadim", sv: 30, oz: 40, altin: 60000, mal: [TOZ, 20] },
  { ad: "Efsanevi", sv: 43, oz: 80, altin: 250000, mal: ["efsane_parcasi", 6] },
];
const GIZLE = [null, "mks", "mks", "ks", "s", ""];
/* Yem: [tokluk, neşe, bağ] */
const YEM = { [MAMA]: [30, 4, 1], [GUVEC]: [45, 14, 3] };
const yemi = (id) => {
  if (YEM[id]) return YEM[id];
  if (BALIKLAR.includes(id)) return [[16, 3, 1], [24, 6, 2], [34, 12, 4]][BALIKLAR.indexOf(id)];
  const b = BALIK[id];
  return b ? { common: [16, 3, 1], rare: [28, 7, 2], epic: [44, 12, 4], legendary: [70, 20, 8], ancient: [100, 40, 20] }[b.r ?? "common"] : null;
};
const GEZI = [[1, "Yakın çevre", 1], [4, "Bölge turu", 3.4], [8, "Uzak diyar", 6]];
const BAG_SV = [0, 20, 60, 130, 240, 400, 620, 900, 1250, 1700];
export const bagSv = (n) => { let s = 1; while (s < 10 && n >= BAG_SV[s]) s++; return s; };
const RENK_BAG = [1, 3, 5, 7, 9];
/** 3.5.0: yoldaş 1–50. seviye; her seviyesi sahibinin iki seviyesine denk gelir */
export const PET_EN = 50;
export const petTavan = (c) => Math.min(PET_EN, Math.ceil(c.Level / 2));
export const petGerek = (l) => Math.round((xpTaban(l * 2 - 1) + xpTaban(l * 2)) * 0.8);

/* ================================================================ Veri: eşyalar ve bakıcılar */
const BAKICI = [4.6, 18.6];
const BAKICILAR = {
  ice: ["Linnea", "Yoldaş Bakıcısı", ["Hayvan yalan söylemez. O yüzden onlarla konuşurum.", "Aç karnına sadakat olmaz. Beslemeyi unutma."]],
  shadow: ["Nythera", "Yoldaş Bakıcısı", ["Karanlıkta doğan, karanlıktan korkmaz.", "Yaklaşırken elini göster. Isırırsa seni sevmiştir."]],
};
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  yaz("items", [
    ...oku("items"),
    { id: MAMA, name: "Yoldaş Maması", type: "material", level: 1, rarity: "common", price: MAMA_FIYAT, icon: "yoldas_mamasi", desc: "Et, balık ve kurutulmuş ot. Bütün yoldaşlar yer.", stack: 99 },
    { id: OZ, name: "Yoldaş Özü", type: "material", level: 10, rarity: "epic", price: 600, icon: "yoldas_ozu", desc: "Yoldaşını bir sonraki aşamaya büyütür. Bosslardan, zindanlardan, yarıklardan ve yoldaşının gezilerinden gelir.", stack: 999 },
  ]);
  const z = oku("zone"), koy = oku("npcs"), bul = (id) => koy.find((n) => n.id === id);
  for (const [k, f] of [["ice", 1], ["shadow", 2]]) {
    const [x, y] = yerlestir(f, ...BAKICI), [name, title, lines] = BAKICILAR[k];
    z.npcs.push({ id: "bakici_" + k, x: +x.toFixed(2), z: +y.toFixed(2), yaw: +((bak(...BAKICI) + f * 120 + 360) % 360).toFixed(1) });
    koy.push({ ...bul("trainer_" + k), id: "bakici_" + k, name, title, role: "bakici", model: k === "ice" ? "npc_trainer_k" : "npc_merchant_k", lines });
  }
  yaz("zone", z);
  yaz("npcs", koy);
};
KAYNAK.push([/^yoldas_ozu$/, "Bosslar, zindanlar, yarıklar, yoldaşının gezileri"], [/^yoldas_mamasi$/, "Yoldaşlar penceresinden alınır"]);

/* ================================================================ Kayıt */
const bos = () => ({ d: 0, k: 0, l: 1, x: 0, as: 1, t: 80, n: 80, s: simdi(), b: 0, g: 0, gs: 0, a: "", y: 1, z: [0, 0], c: [0, 0], v: 5 });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).pt;
    if (o) c.Ek.pt = { d: tam(o.d, 0, 2), k: tam(o.k, 0, KULUCKA), l: o.v === 5 ? tam(o.l, 1, PET_EN) : Math.ceil(tam(o.l, 1, 100) / 2), x: tam(o.x, 0, 1e9), as: tam(o.as, 1, 5), t: Math.max(0, Math.min(100, +o.t || 0)), n: Math.max(0, Math.min(100, +o.n || 0)), s: tam(o.s, 0, 4e9), b: tam(o.b, 0, 1e7), g: tam(o.g, 0, 4), gs: tam(o.gs, 0, 5), a: E.Character.ValidName(o.a ?? "") ? o.a : "", y: tam(o.y, 0, 1), z: [tam(o.z?.[0], 0, 4e9), tam(o.z?.[1], 0, 8)], c: [tam(o.c?.[0], 0, 4e9), tam(o.c?.[1], 0, 4e9)], v: 5 };
  } catch {}
  return c;
});
export const petTanim = (c) => PET[c.Class.Pet];
/** Kayıttaki yoldaş; geçen süreye göre acıkır ve sıkılır (en çok on iki saatlik) */
export const pet = (c) => {
  const y = (c.Ek.pt ??= bos()), n = simdi(), g = Math.min(43200, Math.max(0, n - y.s)) / 3600;
  if (y.d === 2 && g > 0) (y.t = Math.max(Math.min(y.t, 8), y.t - g * 4.5)), (y.n = Math.max(Math.min(y.n, 15), y.n - g * 5));
  y.s = n;
  return y;
};
const gezide = (y) => y.z[0] > 0;
export const petVar = (c) => { const y = c?.Ek.pt; return !!y && y.d === 2 && !!y.y && !gezide(y); };
window.eldoria.$petVar = petVar;
/** Tok ve neşeliyse yetenekleri tam çalışır */
export const verim = (y) => 0.6 + 0.4 * Math.min(1, (y.t + y.n) / 140);
export const petAd = (c) => c.Ek.pt?.a || petTanim(c).ad;
/** no'uncu yeteneğin şu anki değeri; açılmadıysa 0 */
/** Her seviyesi yeteneklerini biraz daha güçlendirir: 50. seviyede +%14,7 */
export const petSvGuc = (y) => 1 + (y.l - 1) * 0.003;
const guc = (c, no) => { const y = c.Ek.pt; return petVar(c) ? (petTanim(c).yt[no][2][y.as - 1] * verim(y) * petSvGuc(y)) / 100 : 0; };
export const petDurum = (c) => { // menüdeki uyarı
  const y = c.Ek.pt;
  if (c.Level < ACILIS) return false;
  if (!y || y.d === 0) return true;
  if (y.d === 1) return y.k >= KULUCKA;
  return (gezide(y) && simdi() >= y.z[0]) || y.t < 18 || evrimHazir(c);
};
const evrimHazir = (c) => { const y = c.Ek.pt, a = ASAMA[(y?.as ?? 5) + 1]; return !!a && y.d === 2 && y.l >= a.sv && c.CountOf(OZ) >= a.oz && c.Gold >= a.altin && (!a.mal || c.CountOf(a.mal[0]) >= a.mal[1]); };

/* ================================================================ Yetenekler */
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), k = this.Class.Pet;
  if (!petVar(this)) return s;
  if (k === "warrior") s.Def = Math.round(s.Def * (1 + guc(this, 0)));
  else if (k === "mage") s.Mp = Math.trunc(s.Mp * (1 + guc(this, 0)));
  else if (k === "raven") s.Crit += guc(this, 2);
  return s;
});
const yok = (w, p, S, h, n = 0) => w.Emit(olay({ T: "ptg", S, Src: p.Id, Dst: h?.Id ?? 0, N: n, X: p.Pos.X, Z: p.Pos.Z, X2: h?.Pos.X ?? 0, Z2: h?.Pos.Z ?? 0 }));
yontem(E.World, "StepPlayer", function (eski, p) {
  const c = p.C, t = this.Time;
  p.$ptHiz = (p.$ptHizSon ?? 0) > t ? 1 + (p.$ptHizN ?? 0) : 1;
  eski(p);
  if (this.Tick % 20 !== 7 || p.Dead) return;
  if (!petVar(c)) return;
  const k = c.Class.Pet, savasta = t < p.CombatUntil, S = (p.$ptS ??= {}), h = p.Target ? this.FindMonster(p.Target) : null, dusman = h && !h.Dead && h.Side !== p.Side && this.CanHit(p, h) ? h : null;
  if (k === "mage") { if (p.Mp < p.MaxMp) p.Mp = Math.min(p.MaxMp, p.Mp + p.MaxMp * guc(c, 0) * 0.07); }
  else if (k === "warrior") {
    const v = guc(c, 2);
    if (v && savasta && t >= (S.ulu ?? 0)) {
      const l = this.monsters.a.filter((m) => !m.Dead && m.Awake && m.Target === p.Id && uz(m.Pos, p.Pos) < 7);
      if (l.length) { S.ulu = t + 24; for (const m of l) m.$ptZay = { t: t + 6, k: 1 - v }; yok(this, p, "uluma", l[0]); }
    }
  } else if (k === "archer") {
    if (dusman && savasta && t >= (S.isaret ?? 0) && uz(dusman.Pos, p.Pos) < 22) (S.isaret = t + 12), (dusman.$ptIs = { t: t + 5, p: p.Id }), yok(this, p, "isaret", dusman);
  } else if (k === "shaman") {
    if (p.Hp < p.MaxHp * 0.8 && t >= (S.tuy ?? 0)) (S.tuy = t + 9), yok(this, p, "tuy", p), this.HealPlayer(p, Math.max(1, Math.round(p.MaxHp * guc(c, 0))));
    const v = guc(c, 1);
    if (v && p.Hp < p.MaxHp * 0.4 && t >= (S.kanat ?? 0)) {
      S.kanat = t + 50;
      this.AddStatus(p, 5, 8, Math.round(p.MaxHp * v), p.Id, true);
      for (const g of p.Grup ?? []) { const m = this.FindMonster(g.m); if (m && !m.Dead && !m.$yatar) m.Hp = Math.min(m.MaxHp, m.Hp + Math.round(m.MaxHp * v)); }
      yok(this, p, "kanat", p);
    }
  } else if (k === "raven") {
    const v = guc(c, 1);
    if (v && dusman && savasta && t >= (S.nefes ?? 0) && uz(dusman.Pos, p.Pos) < 18) {
      S.nefes = t + 10;
      yok(this, p, "nefes", dusman);
      this.DamageMonster(p, dusman, Math.max(1, Math.round((p.Stats.Atk * v * 60) / (60 + dusman.Def.Def))), 0);
    }
  }
});
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  const c = p?.C;
  if (!c || !petVar(c)) return eski(p, m, n, i);
  const k = c.Class.Pet;
  let kat = 1;
  if (k === "archer") { if (m.$ptIs?.t > this.Time && m.$ptIs.p === p.Id) kat += guc(c, 0); }
  else if (k === "ninja") {
    if (m.Hp < m.MaxHp * 0.35) kat += guc(c, 0);
    else if (m.Hp >= m.MaxHp && !m.$ptPusu) { const v = guc(c, 2); if (v) (kat += v), (m.$ptPusu = true), yok(this, p, "pusu", m); }
  } else if (k === "raven" && uz(m.Pos, p.Pos) >= 6) kat += guc(c, 0);
  return eski(p, m, kat === 1 ? n : Math.round(n * kat), i);
});
yontem(E.World, "KillMonster", function (eski, m, ...a) {
  const r = eski(m, ...a), p = m.Target ? this.FindPlayer(m.Target) : null;
  if (p && !p.Dead && p.C.Class.Pet === "archer" && m.Side !== p.Side) { const v = guc(p.C, 2); if (v) (p.$ptHizSon = this.Time + 4), (p.$ptHizN = v); }
  return r;
});
{
  const d = Object.getOwnPropertyDescriptor(E.Player.prototype, "Speed");
  if (d?.get) Object.defineProperty(E.Player.prototype, "Speed", { ...d, get() { return d.get.call(this) * (this.$ptHiz ?? 1); } });
}
yontem(E.World, "DamagePlayer", function (eski, p, m, n) { return eski(p, m, m?.$ptZay?.t > this.Time ? n * m.$ptZay.k : n); });
yontem(E.World, "HurtPlayer", function (eski, p, n, kim, f) {
  const c = p.C, k = c?.Class.Pet;
  if (n > 0 && !p.Dead && (k === "warrior" || k === "mage") && petVar(c) && this.Time >= p.SafeUntil) {
    const S = (p.$ptS ??= {}), t = this.Time;
    if (k === "warrior") {
      const v = guc(c, 1);
      if (v && p.Hp < p.MaxHp * 0.35 && t >= (S.siper ?? 0)) (S.siper = t + 60), (S.siperSon = t + 4), yok(this, p, "siper", p);
      if (v && t < (S.siperSon ?? 0)) n = Math.max(1, Math.round(n * (1 - v)));
    } else {
      const v = guc(c, 2);
      if (v && n > p.MaxHp * 0.12 && t >= (S.ay ?? 0)) (S.ay = t + 40), this.AddStatus(p, 5, 6, Math.round(p.MaxHp * v), p.Id, true), yok(this, p, "ay", p);
    }
  }
  return eski(p, n, kim, f);
});
yontem(E.World, "HealPlayer", function (eski, p, n) { return eski(p, p?.C?.Class.Pet === "shaman" ? Math.round(n * (1 + guc(p.C, 2))) : n); });
yontem(E.World, "UseSkill", function (eski, p, i, h) {
  const once = p.SkillReady[i];
  eski(p, i, h);
  if (p.C.Class.Pet !== "mage" || p.SkillReady[i] === once || !(p.SkillReady[i] > this.Time)) return;
  const v = guc(p.C, 1);
  if (v && this.rng.Chance(v)) (p.SkillReady[i] = this.Time + (p.SkillReady[i] - this.Time) * 0.75), yok(this, p, "yanki", p);
});

/* ================================================================ Büyüme: deneyim, kuluçka, öz */
W.PetXp = function (p, n) {
  const c = p.C, y = pet(c);
  if (y.d !== 2 || gezide(y) || n <= 0) return;
  const tavan = petTavan(c);
  if (y.l >= tavan) return void (y.x = 0);
  y.x += Math.round(n * (0.75 + 0.55 * verim(y)));
  let cikti = 0;
  while (y.l < tavan && y.x >= petGerek(y.l)) (y.x -= petGerek(y.l)), y.l++, cikti++;
  if (y.l >= tavan) y.x = 0;
  if (cikti) {
    y.b += 2 * cikti;
    p.RefreshStats();
    p.Touch();
    this.Emit(olay({ T: "ptl", S: "sv", N: y.l, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  }
};
yontem(E.World, "GainXp", function (eski, p, n) { eski(p, n); if (p?.C?.Ek.pt?.d === 2) this.PetXp(p, n); });
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef) {
  eski(p, tip, hedef);
  const y = p.C.Ek.pt;
  if (tip !== "kill" || !y) return;
  if (y.d === 1 && y.k < KULUCKA) { if (++y.k === KULUCKA) this.Emit(olay({ T: "ptl", S: "hazir", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id })); p.Touch(); }
  else if (y.d === 2 && this.rng.Chance(0.12)) y.b++;
});
/** Dünyadaki bosslar öz bırakır; zindan, yarık ve günün sandığı kendi ödüllerine ekler */
W.OzVer = function (p, n) { if (n > 0 && p.C.Level >= ACILIS) this.Ver(p, OZ, n); };
yontem(E.World, "KillMonster", function (eski, m, ...a) {
  const p = !m.Dead && m.Def.Boss && !m.Sinama && m.Def.Faction < 0 ? [...this.players.Values].find((q) => m.Threat?.ContainsKey?.(q.Id) || m.Target === q.Id) : null, r = eski(m, ...a);
  if (p && this.rng.Chance(0.5)) this.OzVer(p, 1);
  return r;
});

/* ================================================================ Komutlar
   ptl N 1: yumurtayı al · 2: çıkar · 3: besle (S eşya) · 4: tımar · 5: oyun · 6: evrim · 7: renk (S) · 8: gösterilen aşama (S) · 9: ad (S) · 10: yanına al / dinlendir · 11: geziye yolla (S saat) · 12: geziden karşıla · 13: mama al (S adet) */
const BEKLE = 4 * 3600;
KOMUT.ptl = function (p, k) {
  const c = p.C, y = pet(c), n = simdi(), bit = (S, N = 0) => (p.RefreshStats(), p.Touch(), this.Emit(olay({ T: "ptl", S, N, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id })));
  const bag = (q) => { const once = bagSv(y.b); y.b += q; if (bagSv(y.b) > once) this.Toast(p, `${petAd(c)} sana biraz daha bağlandı, bağ ${bagSv(y.b)}`, 1); };
  if (c.Level < ACILIS) return this.Fail(p, `Yoldaşın ${ACILIS}. seviyede seni bulur.`);
  if (k.N === 1) return y.d === 0 ? ((y.d = 1), (y.k = 0), bit("yumurta")) : undefined;
  if (k.N === 2) {
    if (y.d !== 1 || y.k < KULUCKA) return;
    Object.assign(y, { d: 2, l: 1, x: 0, as: 1, t: 70, n: 90, y: 1, b: 5 });
    this.Ver(p, MAMA, 5);
    return bit("cikti");
  }
  if (k.N === 13) {
    const a = tam(k.S, 1, 50), f = MAMA_FIYAT * a;
    if (c.Gold < f) return this.Fail(p, "Altının yetmiyor.");
    if (!c.CanAdd(this.Data.Item(MAMA), a)) return this.Fail(p, "Çantanda yer aç.");
    c.Gold -= f;
    return this.Ver(p, MAMA, a), p.Touch();
  }
  if (y.d !== 2) return;
  if (k.N === 12) {
    if (!gezide(y)) return;
    if (n < y.z[0]) return this.Fail(p, "Daha yolda.");
    const g = GEZI.find((x) => x[0] === y.z[1]) ?? GEZI[0], kat = g[2] * (0.8 + 0.08 * bagSv(y.b)), r = () => this.rng.Range(0.8, 1.2), yuv = (x) => Math.floor(x) + (this.rng.Chance(x % 1) ? 1 : 0);
    y.z = [0, 0];
    y.t = Math.max(10, y.t - 5 * y.z[1]);
    bag(2 + y.z[1]);
    const esya = [[OZ, Math.max(1, yuv(0.7 * kat * r()))], ["dark_ore", yuv(1.4 * kat * r())], ["boar_hide", yuv(1.6 * kat * r())], [TOZ, yuv(0.35 * kat * r())], ["yangin_otu", yuv(1.2 * kat * r())]].filter((x) => x[1] > 0);
    if (g[0] === 8 && this.rng.Chance(0.12)) esya.push([YUMURTA, 1]);
    this.Odullendir(p, { altin: Math.round((60 + c.Level * 14) * kat * r()), xp: Math.round(xpTaban(c.Level) * 0.008 * kat), esya });
    p.$ptGezi = esya;
    return bit("geldi", g[0]);
  }
  if (gezide(y)) return this.Fail(p, `${petAd(c)} gezide.`);
  if (k.N === 3) {
    const e = yemi(k.S), sev = petTanim(c).sever.includes(k.S);
    if (!e) return;
    if (y.t >= 98) return this.Fail(p, `${petAd(c)} tok.`);
    if (!c.RemoveItem(k.S, 1)) return this.Fail(p, "Çantanda yok.");
    y.t = Math.min(100, y.t + e[0] * (sev ? 1.4 : 1));
    y.n = Math.min(100, y.n + e[1] + (sev ? 10 : 0));
    bag(e[2] + (sev ? 2 : 0));
    return bit("yedi", sev ? 1 : 0);
  }
  if (k.N === 4 || k.N === 5) {
    const i = k.N - 4;
    if (n - y.c[i] < BEKLE) return this.Fail(p, `${sureYaz(BEKLE - n + y.c[i])} sonra yine ister.`);
    if (i && y.t < 15) return this.Fail(p, "Aç karnına oynamaz, önce besle.");
    y.c[i] = n;
    y.n = Math.min(100, y.n + (i ? 38 : 26));
    if (i) y.t = Math.max(5, y.t - 6);
    bag(i ? 4 : 3);
    this.PetXp(p, Math.round(petGerek(y.l) * 0.06));
    return bit(i ? "oyun" : "timar");
  }
  if (k.N === 6) {
    const a = ASAMA[y.as + 1];
    if (!a) return;
    if (y.l < a.sv) return this.Fail(p, `Yoldaşın ${a.sv}. seviyeye çıkmalı.`);
    if (!evrimHazir(c)) return this.Fail(p, "Malzemen ya da altının eksik.");
    c.RemoveItem(OZ, a.oz);
    if (a.mal) c.RemoveItem(...a.mal);
    c.Gold -= a.altin;
    y.as++;
    y.gs = 0;
    y.n = 100;
    bag(10);
    return bit("evrim", y.as);
  }
  if (k.N === 7) { const i = tam(k.S, 0, 4); if (bagSv(y.b) < RENK_BAG[i]) return; y.g = i; return bit("gor"); }
  if (k.N === 8) { const i = tam(k.S, 0, 5); if (i > y.as) return; y.gs = i === y.as ? 0 : i; return bit("gor"); }
  if (k.N === 9) { if (k.S && !E.Character.ValidName(k.S)) return this.Fail(p, "Ad 2-16 karakter olmalı."); y.a = k.S === petTanim(c).ad ? "" : k.S; return bit("ad"); }
  if (k.N === 10) { y.y = y.y ? 0 : 1; return bit("yan"); }
  if (k.N === 11) {
    const g = GEZI.find((x) => x[0] === +k.S);
    if (!g) return;
    if (this.Time < p.CombatUntil) return this.Fail(p, "Savaşırken gidemez.");
    if (y.t < 25) return this.Fail(p, "Aç yola çıkmaz, önce besle.");
    y.z = [n + g[0] * 3600, g[0]];
    return bit("gitti", g[0]);
  }
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "ptl");

/* ================================================================ Görünüm: yoldaşın kendisi */
const beyaz = (r) => (Array.isArray(r) ? new U.Color(...r) : new U.Color(r.ak, r.ak, r.ak));
/** Bir yoldaş kurar. vitrin: yalnız pencere kamerası görsün */
export const petKur = (sinif, asama, renk, f, ust, vitrin = false) => {
  const d = PET[sinif], boy = d.boy[asama - 1], ton = beyaz((d.renk[renk] ?? d.renk[0])[1]), k = { d, sinif, asama, renk, kanat: [], dis: [], faz: Math.random() * 6, poz: null, yaw: 0, hiz: 0, y: 0, roll: 0, egim: 0 };
  const boya = (n, yerlesik) => {
    for (const r of n.GetComponentsInChildren(U.Renderer)) {
      r.$gizle?.(GIZLE[asama]);
      if (yerlesik) continue;
      const b = new U.MaterialPropertyBlock();
      b.SetColor("_BaseColor", ton);
      r.SetPropertyBlock(renk ? b : null);
    }
  };
  if (!d.ucar) {
    k.v = E.Art.Spawn(d.id, ust).GetComponent(E.EntityVisual);
    k.v.Setup(vitrin ? 1 : boy, f, ton);
    boya(k.v, true);
    k.go = k.v.gameObject;
    k.bas = k.go.$o.getObjectByName("head");
  } else {
    k.go = new U.GameObject("yoldas");
    k.go.transform.SetParent(ust, false);
    const g = (k.g = assets.spawn(d.id, k.go)), s = vitrin ? 1 : boy;
    g.transform.localScale = new U.Vector3(s, s, s);
    for (const y of [1, -1]) {
      if (d.kanat === "baykus") {
        const a = assets.spawn(d.id + "_kanat", g);
        a.transform.localPosition = new U.Vector3(y * 0.15, 0.5, 0);
        a.transform.localScale = new U.Vector3(-y, 1, 1);
        k.kanat.push([a, y]);
        continue;
      }
      const [om, bi] = d.kanat, a = assets.spawn(d.id + "_ic", g), b = assets.spawn(d.id + "_dis", a);
      a.transform.localPosition = new U.Vector3(y * om[0], om[1], om[2]);
      a.transform.localScale = new U.Vector3(-y, 1, 1);
      b.transform.localPosition = new U.Vector3(-bi[0], bi[1], bi[2]);
      k.kanat.push([a, y]);
      k.dis.push(b);
    }
    E.Art.Paint(k.go.GetComponentsInChildren(U.Renderer), f);
    boya(k.go);
  }
  if (vitrin) k.go.$o.traverse((h) => h.isMesh && (h.layers.set(VITRIN_KAT), (h.castShadow = false), (h.frustumCulled = false)));
  return k;
};
export const petSil = (k) => k && !U.$dead(k.go) && U.Object.Destroy(k.go);
/** Hareket: koşma, durma, kanat çırpma */
export const petOyna = (k, dt, kosar, vurur = false) => {
  const { d } = k, n = U.Time.time;
  if (!d.ucar) {
    k.v.player?.Play(vurur ? "Attack" : kosar ? "Run" : "Idle", !vurur, false, kosar ? 1.2 : 1);
    k.v.player?.Update(dt);
    if (k.bas) k.bas.scale.setScalar(d.bas[k.asama - 1]);
    return;
  }
  const guc_ = (k.guc = (k.guc ?? 1) + ((kosar || vurur ? 1 : 0.72) - (k.guc ?? 1)) * Math.min(1, dt * 3));
  if (d.kanat === "baykus") {
    const v = Math.sin(n * (kosar ? 11 : 7.4) + k.faz);
    k.kanat.forEach(([a, y]) => (a.transform.localRotation = U.Quaternion.Euler(0, 0, y * (8 + v * 46 * guc_))));
    k.salla = -v * 0.035;
    return;
  }
  k.faz += dt * d.cirp * (kosar ? 1.15 : 0.92);
  const a = 9 + Math.sin(k.faz) * 40 * guc_, b = Math.sin(k.faz - 1.05) * 34 * guc_ - 4;
  for (const [g, y] of k.kanat) g.transform.localRotation = U.Quaternion.Euler(0, 0, y * a);
  for (const g of k.dis) g.transform.localRotation = U.Quaternion.Euler(0, 0, -b);
  k.salla = -Math.sin(k.faz - 0.5) * 0.05 * guc_;
};
const anahtar = (c) => { const y = c.Ek.pt; return `${c.Class.Pet}|${y.gs || y.as}|${y.g}|${c.Faction.Index}`; };
const TEK = new Map(); // yetenek sesleri
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, c = s.Self, var_ = petVar(c) && !this.$benUcan && !oyun().$sefer, ak = var_ ? anahtar(c) : "";
  if (this.$petK !== ak) {
    const once = this.$pet;
    petSil(once);
    this.$pet = null;
    this.$petK = ak;
    if (ak) { const y = c.Ek.pt; this.$pet = Object.assign(petKur(c.Class.Pet, y.gs || y.as, y.g, c.Faction.Index, this.transform), { poz: once?.poz ?? null, yaw: once?.yaw ?? 0 }); }
  }
  const k = this.$pet, ben = this.Find(s.Latest.SelfId);
  if (!k || !ben) return;
  const { d } = k, t = U.Time.time, p = ben.transform.position, i = ben.transform.forward, oturur = sahne.acik;
  /* Hamle: hedefe atılır, döner */
  let h = k.hamle, hv = null;
  if (h && t > h.t + h.sure) h = k.hamle = null;
  if (h?.no) { const v = this.Find(h.no); v && !U.$dead(v) ? (hv = v.transform.position) : (h = k.hamle = null); }
  const yan = d.ucar ? 0.95 : 1.25, geri = d.ucar ? 0.55 : 0.95;
  const hedef = hv ? { x: hv.x, z: hv.z } : { x: p.x - i.x * geri + i.z * yan, z: p.z - i.z * geri - i.x * yan };
  if (hv) { const u = Math.hypot(hedef.x - p.x, hedef.z - p.z) || 1; hedef.x -= ((hedef.x - p.x) / u) * 1.1; hedef.z -= ((hedef.z - p.z) / u) * 1.1; }
  k.poz ??= { ...hedef };
  const dx = hedef.x - k.poz.x, dz = hedef.z - k.poz.z;
  let u = Math.hypot(dx, dz);
  if (u > 16) (k.poz = { ...hedef }), (u = 0);
  const istek = hv ? 15 : u > (k.hiz > 0.3 ? 0.25 : 1.15) ? Math.min(12.5, u * 3.3) : 0;
  k.hiz += (istek - k.hiz) * Math.min(1, dt * (hv ? 12 : 8));
  if (u > 0.01) { const a = Math.min(u, k.hiz * dt); (k.poz.x += (dx / u) * a), (k.poz.z += (dz / u) * a); }
  const kosar = k.hiz > 0.5 && u > 0.05, vurur = !!hv && u < 0.9, yon = kosar || hv ? (Math.atan2(dx, dz) * 180) / Math.PI : ben.transform.eulerAngles.y, don = U.Mathf.DeltaAngle(k.yaw, yon);
  if (u > 0.08 || !hv) k.yaw += don * (1 - Math.exp(-(kosar ? 9 : 2.6) * dt));
  const yer = s.Data.Zone.Height(k.poz.x, k.poz.z);
  petOyna(k, dt, kosar, vurur);
  if (d.ucar) {
    const yuk = hv ? 1.1 : d.ucar + Math.sin(t * 1.7) * 0.1;
    k.y += (yer + yuk - k.y) * (1 - Math.exp(-(hv ? 9 : 4) * dt));
    if (Math.abs(yer + yuk - k.y) > 6) k.y = yer + yuk;
    k.roll += (U.Mathf.Clamp(-don * 0.8, -34, 34) - k.roll) * (1 - Math.exp(-4 * dt));
    k.egim += ((d.kanat === "baykus" ? (kosar ? 40 : 18) : kosar ? 6 : -8) - k.egim) * (1 - Math.exp(-5 * dt));
    k.go.transform.position = new U.Vector3(k.poz.x, k.y + (k.salla ?? 0), k.poz.z);
    k.go.transform.rotation = U.Quaternion.Euler(k.egim, k.yaw, d.kanat === "baykus" ? 0 : k.roll);
  } else {
    k.go.transform.position = new U.Vector3(k.poz.x, yer, k.poz.z);
    k.go.transform.rotation = U.Quaternion.Euler(0, k.yaw, 0);
  }
  if (k.gizli !== oturur) k.go.SetActive(!(k.gizli = oturur));
  /* Efsanevi yoldaşın çevresinde arada kıvılcım */
  if (k.asama === 5 && t > (k.kiv ?? 0) && !oturur) (k.kiv = t + 1.5), this.fx.Sparks(new U.Vector3(k.poz.x, (d.ucar ? k.y : yer + 0.5) + 0.1, k.poz.z), RENKLER[k.sinif], 4, 0.8);
});
yontem(E.WorldRenderer, "End", function (eski) { petSil(this.$pet); this.$pet = null; this.$petK = ""; eski(); });
const RENKLER = { warrior: new U.Color(0.5, 0.8, 1), mage: new U.Color(0.75, 0.88, 1), archer: new U.Color(0.6, 0.85, 1), ninja: new U.Color(0.75, 0.45, 1), shaman: new U.Color(0.4, 1, 0.75), raven: new U.Color(0.72, 0.4, 1) };
/* Giriş ekranında kahramanın yanında durur */
{
  const s0 = window.eldoria.girisSahne, k0 = window.eldoria.girisKare;
  window.eldoria.girisSahne = (s, o) => {
    const c = s.kayit;
    if (!petVar(c)) return s0(s, o);
    s.pet = petKur(c.Class.Pet, c.Ek.pt.gs || c.Ek.pt.as, c.Ek.pt.g, c.Faction.Index, o.transform);
    s.g.push(s.pet.go); // sahne yıkılırken o da silinir
  };
  window.eldoria.girisKare = (s, o, dt, yer) => {
    if (!s.pet || U.$dead(s.pet.go)) return s.pet ? undefined : k0(s, o, dt, yer);
    const k = s.pet, u = k.d.ucar;
    petOyna(k, dt, false);
    k.go.transform.position = u ? yer(-0.86, 6.1, (k.d.kanat === "baykus" ? 1.78 : 2.02) + (k.salla ?? 0)) : yer(-0.78, 7.0, 0);
    k.go.transform.rotation = U.Quaternion.Euler(u ? (k.d.kanat === "baykus" ? 14 : -8) : 0, o.Data.Zone.Home(s.f).SpawnYaw + 180 + 16, 0);
  };
}

/* ---------- Olaylar ---------- */
const SOZLER = { uluma: "Uluma", siper: "Siper", kanat: "Koruyucu Kanat", ay: "Ayışığı Kalkanı", yanki: "Büyü Yankısı", pusu: "Pusu" };
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "ptg") {
    const k = o.Src === this.session.Latest.SelfId ? this.$pet : null, renk = RENKLER[this.session.Self.Class.Pet], t = U.Time.time, hedef = o.Dst && o.Dst !== o.Src;
    if (!k) return;
    if (hedef && o.S !== "nefes" && o.S !== "uluma") k.hamle = { t, sure: o.S === "isaret" ? 1.5 : 0.85, no: o.Dst };
    const y = this.fx.Ground(hedef && o.S !== "uluma" ? V(o.X2, o.Z2) : V(o.X, o.Z)), pz = k.go.transform.position;
    if (o.S === "nefes") {
      this.fx.Sparks(new U.Vector3(pz.x, pz.y, pz.z), renk, 10, 2);
      eski(olay({ T: "prj", Src: o.Src, Dst: o.Dst, X: pz.x, Z: pz.z, X2: o.X2, Z2: o.Z2, Dur: 0.32, S: "civata" }));
      return void this.sound.Play("shadow", 0.35, 0, 1.25);
    }
    if (o.S === "uluma" || o.S === "siper" || o.S === "kanat" || o.S === "ay") this.fx.Burst(V(o.X, o.Z), o.S === "uluma" ? 5 : 1.8, renk, false);
    else if (o.S === "isaret") this.fx.Column(y, renk);
    this.fx.Sparks(new U.Vector3(y.x, y.y + 1, y.z), renk, 9, 2.2);
    if (SOZLER[o.S] && t > (TEK.get(o.S) ?? 0)) TEK.set(o.S, t + 6), this.hud.Line(`${petAd(this.session.Self)}: ${SOZLER[o.S]}`, renk);
    if (o.S === "uluma") this.sound.Play("growl", 0.5, 0, 1.5);
    return;
  }
  if (o.T !== "ptl") return eski(o);
  const c = this.session.Self, ad = petAd(c), y = this.fx.Ground(V(o.X, o.Z)), renk = RENKLER[c.Class.Pet], h = this.hud;
  switch (o.S) {
    case "yumurta": return void this.sound.Play("quest", 0.8, 0, 1);
    case "hazir": h.Banner("Yumurta kıpırdıyor", "Yoldaşlar penceresini aç", 3.4); return void this.sound.Play("quest", 1, 0, 1.15);
    case "cikti": this.fx.Column(y, renk); this.fx.Sparks(new U.Vector3(y.x, y.y + 1, y.z), renk, 40, 4); h.Banner(ad, petTanim(c).tur, 3.6); return void this.sound.Play("levelup", 1, 0, 1.1);
    case "sv": this.fx.Sparks(new U.Vector3(y.x, y.y + 1, y.z), renk, 16, 3); return void h.Line(`${ad} ${o.N}. seviye`, renk);
    case "evrim": this.fx.Column(y, renk); this.fx.Burst(V(o.X, o.Z), 4, renk, false); this.fx.Sparks(new U.Vector3(y.x, y.y + 1, y.z), renk, 60, 5); h.Banner(`${ASAMA[o.N].ad} ${petTanim(c).ad}`, "Yoldaşın büyüdü", 3.8); return void this.sound.Play("levelup", 1, 0, 0.85);
    case "yedi": return void this.sound.Play("heal", 0.6, 0, o.N ? 1.35 : 1.1);
    case "timar": case "oyun": return void this.sound.Play("quest", 0.6, 0, 1.35);
    case "gitti": h.Toast(`${ad} yola çıktı`, true); return void this.sound.Play("swing", 0.6, 0, 0.8);
    case "geldi": h.Banner(`${ad} döndü`, "Getirdikleri çantanda", 3); return void this.sound.Play("loot", 1, 0, 1);
  }
});

/* ---------- Küçük haritada iz: şahin ve pars ---------- */
const RADAR = { l: [], t: 0 };
yontem(E.Hud, "Map", function (eski, s, ...a) {
  eski(s, ...a);
  const c = s.Self, k = c.Class.Pet, v = petVar(c) && (k === "archer" || k === "ninja") ? petTanim(c).yt[1][2][c.Ek.pt.as - 1] : 0, w = s.World, n = U.Time.unscaledTime;
  if (!v || !w?.monsters) { if (RADAR.l.length) for (const e of RADAR.l) e.style.display = "none"; return; }
  if (n < RADAR.t) return;
  RADAR.t = n + 0.35;
  const p = s.SelfPos, oy = w.FindPlayer?.(s.Latest.SelfId), l = [];
  for (const m of w.monsters.a) {
    if (m.Dead || m.Side === oy?.Side || m.$er) continue;
    const onem = m.Def.Boss ? 2 : m.Def.Tur === 2 || m.Def.Elit ? 1 : 0;
    if (!onem && !(k === "ninja" && oy && w.Wanted(oy, m))) continue;
    const u = uz(m.Pos, p);
    if (u < v && u > 8) l.push([u, m, onem]);
  }
  l.sort((x, y) => y[2] - x[2] || x[0] - y[0]);
  const kap = this.mapDots.el;
  for (let i = 0; i < 6; i++) {
    let e = RADAR.l[i];
    if (!e || e.parentNode !== kap) (e = RADAR.l[i] = el("i", "pt-iz")), kap.append(e);
    const q = l[i];
    if (!q) { e.style.display = "none"; continue; }
    let x = (q[1].Pos.X - p.X) * 1.35, z = (p.Z - q[1].Pos.Z) * 1.35;
    const b = Math.hypot(x, z), R0 = 38;
    if (b > R0) (x *= R0 / b), (z *= R0 / b);
    e.className = "pt-iz" + (q[2] === 2 ? " bos" : q[2] ? "" : " av") + (b > R0 ? " uzak" : "");
    e.style.cssText = `display:block;left:${(44 + x).toFixed(1)}px;top:${(44 + z).toFixed(1)}px`;
  }
});

/* ================================================================ Bakıcı */
const bakiciYeri = (c) => { const n = oyun().Data.Zone.Npcs.a.find((q) => q.NpcId === "bakici_" + c.Faction.Id); return n.Pos.$c(); };
const GR = E.GameRoot.prototype;
GR.$bakiciGit = function () {
  const s = this.Session;
  if (!s?.InWorld || s.Latest.Dead) return;
  if (this.Panels.Open) this.Panels.Close();
  if (this.Hud.$sinama || diyar(s.SelfPos)?.ek) return void this.Hud.Toast("Önce buradaki mücadeleyi bitir", false);
  this.StopRoute();
  Object.assign(takip, { acik: true, yol: null, git: 0, teslim: null, bos: U.Time.unscaledTime, sonYer: null, is: () => this.$bakiciGit() });
  this.WalkTo(bakiciYeri(s.Self), "bakici_" + s.Self.Faction.Id);
};
const konus = (l, son) => {
  const o = oyun(), s = o.Session, c = s.Self, id = "bakici_" + c.Faction.Id;
  const bul = (kim) => {
    if (kim === "ben") { const v = o.world.Find(s.PlayerId ?? s.Latest.SelfId), p = v?.transform.position; return { x: p?.x ?? s.SelfPos.X, z: p?.z ?? s.SelfPos.Z, yaw: s.Latest.Yaw }; }
    const v = o.world.Views.a.find((x) => x.Snap.Kind === 2 && s.Data.Npcs.a[x.Snap.Def].Id === id);
    return v ? { x: v.Pos.X, z: v.Pos.Z, yaw: v.Yaw, boy: 1 } : null;
  };
  sahne.kisiler = () => ({ a: bul("bakici") });
  o.StopRoute();
  const y = bul("bakici") ?? { x: s.SelfPos.X, z: s.SelfPos.Z + 4 }, [ad, unvan] = BAKICILAR[c.Faction.Id];
  sahneOynat({ satir: l.map((x) => { const m = /^(\w+): (.*)$/.exec(x), k = m && m[1]; return { kim: k ?? "", ad: k === "ben" ? c.Name : k ? ad : "", unvan: k === "bakici" ? unvan : "", yazi: m ? m[2] : x.replace(/^- /, "") }; }), bul, bak: { x: y.x, z: y.z, h: 1.4 }, son });
};
yontem(E.Panels, "OpenNpc", function (eski, n) {
  if (!n.Id.startsWith("bakici_")) return eski(n);
  if (sahne.acik || sahne.perde) return;
  const s = this.s, c = s.Self, y = pet(c), k = c.Class.Pet, ac = () => { const P = oyun().Panels; if (P.Open) P.Close(); P.$ptSekme = 0; P.Begin("yoldas"); };
  if (c.Level < ACILIS) return konus([`bakici: Daha erken. ${ACILIS}. seviyeye gel, burada seni bekleyen biri var.`], null);
  if (y.d === 0) return konus(PET[k].soz, () => (s.Request("ptl", 0, 1, ""), ac()));
  if (y.d === 1 && y.k >= KULUCKA) return cikar();
  if (y.d === 1) return konus([`bakici: Isınıyor. ${KULUCKA - y.k} av daha.`], null);
  ac();
});
/** Yumurtadan çıkış sahnesi */
const cikar = () => {
  const o = oyun(), s = o.Session, k = s.Self.Class.Pet;
  if (o.Panels.Open) o.Panels.Close();
  konus(CIKIS[k], () => s.Request("ptl", 0, 2, ""));
};

/* ================================================================ Pencere */
const V_ = { k: null, asama: 0 };
const vitrinPet = (c, asama) => {
  const o = oyun(), y = c.Ek.pt, renk = V_.renk ?? y?.g ?? 0, ak = [c.Class.Pet, asama, renk, c.Faction.Index].join();
  if (V_.k && V_.ak === ak && !U.$dead(V_.k.go)) return;
  petSil(V_.k);
  V_.ak = ak;
  V_.k = petKur(c.Class.Pet, asama, renk, c.Faction.Index, o.transform, true);
};
R.hooks.push((dt) => {
  const k = V_.k;
  if (!k || U.$dead(k.go)) return;
  const s = oyun()?.Session, p = s?.SelfPos;
  if (!p) return;
  petOyna(k, Math.min(0.05, dt || 0.016), false);
  k.go.transform.position = new U.Vector3(p.X, s.Data.Zone.Height(p.X, p.Z), p.Z); // kahramanın durduğu yerde: motor görüş dışındaki iskeletli modelleri gizler
  k.go.transform.rotation = U.Quaternion.Euler(k.d.ucar && k.d.kanat !== "baykus" ? -4 : 0, 0, 0);
});
export const AY = {
  kok: () => (V_.k && !U.$dead(V_.k.go) ? V_.k.go.$o : null),
  uz: () => (V_.k ? V_.k.d.uz * (0.86 + 0.14 * (V_.k.asama / 5)) * (V_.gen ?? 1) : 5),
  y: () => V_.k?.d.y ?? 0.6,
  get tepe() { return V_.k?.d.tepe ?? 0.16; },
  yaw: 0.7,
  birak() { petSil(V_.k); V_.k = null; V_.ak = ""; V_.renk = undefined; },
};
const cubuk = (n, t, s) => { const b = el("i", "pt-cubuk " + s, el("u")); b.firstChild.style.width = Math.max(0, Math.min(100, (n / t) * 100)) + "%"; return b; };
const dugme = (P, yazi, is, ana, acik = true) => { const b = Btn(yazi, "btn small" + (ana && acik ? " primary" : ""), is); b.SetEnabled(acik); return b.el; };
const ist = (P, n, s = "") => P.s.Request("ptl", 0, n, String(s));
const SEKME = [
  /* Yoldaşım */
  function (c, y, d) {
    const B = this.body.el, as = y.gs || y.as, bakilan = V_.asama || as;
    vitrinPet(c, bakilan);
    const nokta = el("div", "pt-asama");
    ASAMA.forEach((a, i) => {
      if (!a) return;
      const n = el("button", (i <= y.as ? "var" : "") + (i === bakilan ? " on" : ""), el("i"), el("span", "", a.ad));
      n.type = "button";
      n.addEventListener("click", () => ((V_.asama = i), this.Rebuild()));
      nokta.append(n);
    });
    B.append(el("div", "pt-vitrin", vitrinTuval(AY, "pt-tuval"), el("div", "pt-ad", el("b", "", y.a || d.ad), el("span", "", bakilan === y.as ? `${ASAMA[y.as].ad} · Seviye ${y.l}` : bakilan > y.as ? `${ASAMA[bakilan].ad} hâli, ${ASAMA[bakilan].sv}. seviyede` : `${ASAMA[bakilan].ad} hâli`))), nokta);
    const tavan = y.l >= petTavan(c), g = petGerek(y.l);
    B.append(el("div", "pt-sv", cubuk(tavan ? 1 : y.x, tavan ? 1 : g, "xp"), el("span", "", tavan ? (y.l >= PET_EN ? "En üst seviyede" : "Senin seviyene yetişti, birlikte büyüyecek") : `Deneyim ${sayi(y.x)} / ${sayi(g)}`)));
    if (gezide(y)) {
      const kalan = y.z[0] - simdi();
      B.append(el("div", "pt-kutu", el("div", "", el("b", "", kalan > 0 ? "Gezide" : "Geri döndü"), el("span", "", kalan > 0 ? `${sureYaz(kalan)} sonra döner. Gezideyken yetenekleri çalışmaz.` : "Getirdikleri seni bekliyor")), dugme(this, "Karşıla", () => ist(this, 12), true, kalan <= 0)));
    }
    this.body.Add(Text("Yetenekleri", "section"));
    d.yt.forEach(([ad, kisa, v, yazi], i) => {
      const ac = v[y.as - 1] > 0, n = ac ? v[y.as - 1] : v.find((x) => x > 0);
      B.append(el("div", "pt-yt" + (ac ? "" : " kapali"), el("em", "", String(i + 1)), el("div", "", el("b", "", ad), el("span", "", yazi(n)), el("small", "", ac ? kisa : `${ASAMA[v.findIndex((x) => x > 0) + 1].ad} aşamasında açılır`))));
    });
    const a = ASAMA[y.as + 1];
    if (a) {
      this.body.Add(Text(`Sonraki aşama: ${a.ad}`, "section"));
      const l = el("div", "pt-gerek"), sat = (ikon, ad, v, n) => l.append(el("div", v >= n ? "tamam" : "", Icon(ikon, "pt-gi").el, el("span", "", ad), el("em", "", `${sayi(Math.min(v, 99999999))} / ${sayi(n)}`)));
      sat(d.ikon, "Yoldaş seviyesi", y.l, a.sv);
      sat(OZ, "Yoldaş Özü", c.CountOf(OZ), a.oz);
      if (a.mal) sat(this.s.Data.Item(a.mal[0]).Icon, this.s.Data.Item(a.mal[0]).Name, c.CountOf(a.mal[0]), a.mal[1]);
      sat("coin", "Altın", c.Gold, a.altin);
      B.append(l);
      const b = Btn("Büyüt", "btn dn-genis" + (evrimHazir(c) ? " primary" : ""), () => ((V_.asama = 0), ist(this, 6)));
      b.SetEnabled(evrimHazir(c) && !gezide(y));
      B.append(b.el);
    } else this.body.Add(Text("Yoldaşın son aşamasında. Eldoria'da onun gibisi az.", "text gold"));
    this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
    this.foot.Add(Btn(y.y ? "Dinlensin" : "Yanıma gel", "btn" + (y.y ? "" : " primary"), () => ist(this, 10)));
  },
  /* Bakım */
  function (c, y, d) {
    const B = this.body.el, n = simdi(), D = this.s.Data;
    this.note.text = `Yetenek gücü %${Math.round(verim(y) * 100)}`;
    const hal = (v, ad) => (ad === "t" ? (v > 70 ? "Tok" : v > 35 ? "Acıkmaya başladı" : "Aç") : v > 70 ? "Neşeli" : v > 35 ? "Durgun" : "Küskün");
    B.append(
      el("div", "pt-hal", el("b", "", "Tokluk"), cubuk(y.t, 100, "tok"), el("span", "", hal(y.t, "t"))),
      el("div", "pt-hal", el("b", "", "Neşe"), cubuk(y.n, 100, "nese"), el("span", "", hal(y.n, "n"))),
      el("div", "pt-hal", el("b", "", `Bağ ${bagSv(y.b)}`), cubuk(bagSv(y.b) >= 10 ? 1 : y.b - BAG_SV[bagSv(y.b) - 1], bagSv(y.b) >= 10 ? 1 : BAG_SV[bagSv(y.b)] - BAG_SV[bagSv(y.b) - 1], "bag"), el("span", "", bagSv(y.b) >= 10 ? "En üst" : `${y.b} / ${BAG_SV[bagSv(y.b)]}`)),
    );
    const iki = el("div", "pt-iki");
    for (const [i, ad, yazi] of [[4, "Tımar et", "Neşe +26"], [5, "Oyna", "Neşe +38"]]) {
      const kalan = BEKLE - (n - y.c[i - 4]);
      iki.append(el("div", "", el("b", "", ad), el("span", "", kalan > 0 ? `${sureYaz(kalan)} sonra` : yazi), dugme(this, ad, () => ist(this, i), true, kalan <= 0 && !gezide(y))));
    }
    B.append(iki);
    this.body.Add(Text("Besle", "section"));
    const l = [MAMA, ...new Set([...BALIKLAR, ...Object.keys(BALIK), GUVEC])].filter((id) => id === MAMA || (yemi(id) && c.CountOf(id)));
    for (const id of l) {
      const e = yemi(id), adet = c.CountOf(id), sev = d.sever.includes(id), i = D.Item(id);
      const sag = el("div", "pt-yem-d", ...(id === MAMA ? [dugme(this, `5 al · ${MAMA_FIYAT * 5}`, () => ist(this, 13, 5), !adet, c.Gold >= MAMA_FIYAT * 5)] : []), dugme(this, "Yedir", () => ist(this, 3, id), true, adet > 0 && y.t < 98 && !gezide(y)));
      B.append(el("div", "pt-yem", Icon(i.Icon, "pt-gi").el, el("div", "", el("b", "", `${i.Name} ×${adet}`), el("span", "", `Tokluk +${Math.round(e[0] * (sev ? 1.4 : 1))}${sev ? " · en sevdiği" : ""}`)), sag));
    }
    this.body.Add(Text("Geziye yolla", "section"));
    if (gezide(y)) { const kalan = y.z[0] - n; B.append(el("div", "pt-kutu", el("div", "", el("b", "", kalan > 0 ? `${sureYaz(kalan)} sonra döner` : "Geri döndü"), el("span", "", kalan > 0 ? "Gezideyken yetenekleri çalışmaz" : "Getirdikleri seni bekliyor")), dugme(this, "Karşıla", () => ist(this, 12), true, kalan <= 0))); }
    else for (const [s, ad] of GEZI) B.append(el("div", "pt-kutu", el("div", "", el("b", "", ad), el("span", "", `${s} saat · Yoldaş Özü, taş, deri, ot${s === 8 ? ", belki yumurta" : ""}`)), dugme(this, "Yolla", () => ist(this, 11, s), false, y.t >= 25)));
    this.body.Add(Text("Tok ve neşeli yoldaşın yetenekleri tam çalışır. Aç kalsa da seni bırakmaz, gücü %60'a iner.", "text muted"));
  },
  /* Görünüş */
  function (c, y, d) {
    const B = this.body.el, bs = bagSv(y.b);
    vitrinPet(c, y.gs || y.as);
    B.append(el("div", "pt-vitrin kisa", vitrinTuval(AY, "pt-tuval"), el("div", "pt-ad", el("b", "", y.a || d.ad))));
    this.body.Add(Text("Rengi", "section"));
    const r = el("div", "pt-renkler");
    d.renk.forEach(([ad, t], i) => {
      const ac = bs >= RENK_BAG[i], on = (V_.renk ?? y.g) === i, [a, b, e] = Array.isArray(t) ? t : [t.ak, t.ak, t.ak], q = el("button", (on ? "on" : "") + (ac ? "" : " kapali"), el("i"), el("span", "", ad), el("small", "", ac ? (y.g === i ? "Üstünde" : "Seç") : `Bağ ${RENK_BAG[i]}`)), to = TABAN[c.Class.Pet];
      q.type = "button";
      q.firstChild.style.background = `rgb(${[a * to[0], b * to[1], e * to[2]].map((v) => Math.round(Math.min(255, v))).join()})`;
      q.addEventListener("click", () => { V_.renk = i; if (ac && y.g !== i) ist(this, 7, i); this.Rebuild(); });
      r.append(q);
    });
    B.append(r);
    this.body.Add(Text("Hangi hâliyle gezsin", "section"));
    const g = el("div", "seg pt-seg");
    for (let i = 1; i <= y.as; i++) { const q = Btn(ASAMA[i].ad, "seg-btn" + ((y.gs || y.as) === i ? " on" : ""), () => ist(this, 8, i)); g.append(q.el); }
    B.append(g);
    this.body.Add(Text("Adı", "section"));
    const yaz = el("input", "pt-yaz");
    Object.assign(yaz, { type: "text", maxLength: 16, value: y.a || d.ad, autocomplete: "off", spellcheck: false });
    for (const o of ["pointerdown", "touchstart", "keydown", "keyup"]) yaz.addEventListener(o, (e) => e.stopPropagation());
    B.append(yaz);
    this.foot.Add(Btn("Adını değiştir", "btn primary", () => (yaz.blur(), ist(this, 9, yaz.value.trim()))));
  },
];
const TABAN = { warrior: [120, 126, 138], mage: [176, 188, 216], archer: [190, 200, 214], ninja: [62, 50, 82], shaman: [38, 130, 112], raven: [70, 50, 104] };
const eskiPencere = PENCERE.yoldas;
PENCERE.yoldas = function () {
  const c = this.s.Self, y = pet(c), d = petTanim(c), sk = (this.$ptSekme ??= 0), B = this.body.el;
  const g = el("div", "seg pt-sekme");
  ["Yoldaşım", "Bakım", "Görünüş", "Dostlar"].forEach((ad, i) => { if ((i === 1 || i === 2) && y.d !== 2) return; g.append(Btn(ad, "seg-btn" + (sk === i ? " on" : ""), () => ((this.$ptSekme = i), (V_.asama = 0), (V_.renk = undefined), this.Clicked?.(), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())).el); });
  if (sk === 3) { eskiPencere.call(this); B.prepend(g); return; }
  this.title.text = "Yoldaşlar";
  this.note.text = "";
  B.append(g);
  if (y.d === 2) return SEKME[sk].call(this, c, y, d);
  /* Daha yok: neye dönüşeceğini gösterir */
  this.$ptSekme = 0;
  vitrinPet(c, V_.asama || 3);
  const nokta = el("div", "pt-asama");
  ASAMA.forEach((a, i) => { if (!a) return; const n = el("button", i === (V_.asama || 3) ? "on" : "", el("i"), el("span", "", a.ad)); n.type = "button"; n.addEventListener("click", () => ((V_.asama = i), this.Rebuild())); nokta.append(n); });
  B.append(el("div", "pt-vitrin", vitrinTuval(AY, "pt-tuval"), el("div", "pt-ad", el("b", "", d.ad), el("span", "", d.tur))), nokta);
  if (y.d === 1) B.append(el("div", "pt-kutu", el("div", "", el("b", "", y.k >= KULUCKA ? "Yumurta kıpırdıyor" : "Yumurta ısınıyor"), el("span", "", y.k >= KULUCKA ? "Kabuk çatladı, yoldaşın çıkmak üzere" : `Avlandıkça ısınır · ${y.k}/${KULUCKA}`), cubuk(y.k, KULUCKA, "xp"))));
  else this.body.Add(Text(c.Level < ACILIS ? `Her kahramanın kendi yoldaşı var. Seninki ${ACILIS}. seviyede seni bulur.` : `${BAKICILAR[c.Faction.Id][0]} başkentte seni bekliyor. Bu yumurtayı senden başkasına vermiyor.`, "text"));
  this.body.Add(Text("Yetenekleri", "section"));
  d.yt.forEach(([ad, kisa, v, yazi], i) => B.append(el("div", "pt-yt", el("em", "", String(i + 1)), el("div", "", el("b", "", ad), el("span", "", yazi(v.find((x) => x > 0))), el("small", "", v[0] ? kisa : `${ASAMA[v.findIndex((x) => x > 0) + 1].ad} aşamasında açılır`)))));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (c.Level < ACILIS) return;
  if (y.d === 0) this.foot.Add(Btn("Bakıcıya git", "btn primary", () => oyun().$bakiciGit()));
  else { const b = Btn("Yumurtayı aç", "btn" + (y.k >= KULUCKA ? " primary" : ""), cikar); b.SetEnabled(y.k >= KULUCKA); this.foot.Add(b); }
};
window.eldoria.$petDurum = petDurum;
window.eldoria.$petIkon = (c) => petTanim(c).ikon;
/* 10. seviyeye gelince bir kez haber verilir */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const c = s.Self, L = c.Level;
  if (this.$ptSv !== undefined && this.$ptSv < ACILIS && L >= ACILIS && !(c.Ek.pt?.d > 0)) this.Banner("Biri seni bekliyor", `${BAKICILAR[c.Faction.Id][0]}, ${c.Faction.Id === "ice" ? "Taçkent" : "Noxar"}`, 4);
  this.$ptSv = L;
});
yontem(E.Hud, "Begin", function (eski, s) { this.$ptSv = undefined; eski(s); });

/* ================================================================ Sohbet */
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Yoldaşım Olgun oldu, zırhını kuşandı", sec(["Sen kimle oynuyorsun?", "Benimki daha yavru", "Resmini gördüm, çok yakışmış"])],
  () => ["Şahini geziye yolladım, sekiz saat sonra özle döndü", sec(["Bir saatlik de fena değil", "Benimki yumurta getirdi"])],
  () => ["Yoldaşın acıkınca yeteneği düşüyormuş, yeni fark ettim", sec(["Balık ver, seviyor", "Güveç daha iyi"])],
);
CEVAP.unshift([/yoldaş|pet|yumurta|şahin|baykuş|pars|kartal|kurt|ejder/, () => ["Sınıfının yoldaşı 10. seviyede. Başkentteki bakıcıyla konuş", "Yoldaşını tok ve neşeli tut, yetenekleri o zaman tam çalışır"]]);

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.pt-sekme { margin: 0 0 8px; }
.pt-sekme .seg-btn { flex: 1 1 0; padding: 0 4px; font-size: 13.5px; }
.pt-vitrin { position: relative; height: 218px; margin: 0 0 6px; overflow: hidden; border: 1px solid #5b4529; background: radial-gradient(ellipse 72% 62% at 50% 46%, #46505f 0, #242834 52%, #0f0d12 100%); }
.pt-vitrin.kisa { height: 176px; }
.pt-vitrin::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 64px; background: linear-gradient(180deg, #0000, #0c090ce8); pointer-events: none; }
.pt-tuval { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; }
.pt-ad { position: absolute; left: 12px; right: 12px; bottom: 8px; z-index: 1; pointer-events: none; }
.pt-ad b { display: block; font: 21px/1.15 'Cinzel-Bold', serif; color: #ffe7b4; text-shadow: 0 1px 4px #000; }
.pt-ad span { font-size: 13.5px; color: #cfc0a4; text-shadow: 0 1px 3px #000; }
.pt-asama { display: flex; margin: 0 0 8px; }
.pt-asama button { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 4px 0 2px; border: 0; background: none; color: #85786a; font: inherit; font-size: 12.5px; }
.pt-asama button::before { content: ""; position: absolute; top: 11px; left: -50%; right: 50%; height: 2px; background: #3a2d22; }
.pt-asama button:first-child::before { display: none; }
.pt-asama i { position: relative; width: 15px; height: 15px; transform: rotate(45deg); border: 1.5px solid #5a4632; background: #151013; }
.pt-asama .var { color: #d9c7a4; }
.pt-asama .var i { background: linear-gradient(135deg, #ffdf96, #b07a2c); border-color: #ffdf96; }
.pt-asama .var + .var::before { background: #b07a2c; }
.pt-asama .on { color: #ffe7b4; }
.pt-asama .on i { box-shadow: 0 0 0 3px #0c090c, 0 0 0 4.5px #ffdf96; }
.pt-cubuk { display: block; height: 9px; border: 1px solid #5c4830; background: #0d0a0b; }
.pt-cubuk u { display: block; height: 100%; background: linear-gradient(180deg, #f3cd78, #a8762c); }
.pt-cubuk.tok u { background: linear-gradient(180deg, #e9a15a, #9a4f1c); }
.pt-cubuk.nese u { background: linear-gradient(180deg, #9fd98a, #3f8246); }
.pt-cubuk.bag u { background: linear-gradient(180deg, #f0a0b4, #a03a58); }
.pt-sv { margin: 0 0 6px; }
.pt-sv span { display: block; margin-top: 3px; font-size: 12.5px; color: #a99a80; text-align: center; }
.pt-kutu, .pt-yem { display: flex; align-items: center; gap: 9px; margin: 0 0 6px; padding: 7px 9px; background: #171115; box-shadow: inset 0 0 0 1px #3f3024; }
.pt-kutu > div:first-child, .pt-yem > div:nth-child(2) { flex: 1; min-width: 0; }
.pt-kutu b, .pt-yem b { display: block; font: 15px/1.25 'AlegreyaSans-ExtraBold'; color: #f2e0bd; }
.pt-kutu span, .pt-yem span { display: block; font-size: 12.8px; line-height: 1.3; color: #ad9d82; }
.pt-kutu .pt-cubuk { margin-top: 6px; }
.pt-kutu .btn, .pt-yem .btn { margin: 0; flex: none; }
.pt-yem-d { display: flex; gap: 6px; }
.pt-gi { width: 32px; height: 32px; flex: 0 0 32px; position: static; background-size: contain; background-position: center; background-repeat: no-repeat; }
.pt-yt { display: flex; gap: 10px; margin: 0 0 6px; padding: 7px 10px; background: linear-gradient(90deg, #211817, #141013); box-shadow: inset 0 0 0 1px #4a3826; }
.pt-yt em { flex: 0 0 26px; height: 26px; margin-top: 3px; display: grid; place-items: center; font: normal 14px 'AlegreyaSans-ExtraBold'; color: #2a1a08; background: linear-gradient(180deg, #ffe09a, #c08a35); clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%); }
.pt-yt > div { flex: 1; min-width: 0; white-space: normal; }
.pt-yt b { display: block; font: 15.5px/1.2 'AlegreyaSans-ExtraBold'; color: #ffe3ab; }
.pt-yt span { display: block; font-size: 13.6px; line-height: 1.3; color: #ded0b4; }
.pt-yt small { display: block; font-size: 12.4px; color: #93846c; }
.pt-yt.kapali { opacity: .6; } .pt-yt.kapali em { background: #4a3e34; color: #a89880; }
.pt-gerek { display: grid; gap: 4px; margin: 2px 0 6px; }
.pt-gerek div { display: flex; align-items: center; gap: 9px; min-height: 36px; padding: 2px 10px 2px 6px; background: #171112; box-shadow: inset 0 0 0 1px #3d3026; }
.pt-gerek .pt-gi { width: 28px; height: 28px; flex-basis: 28px; }
.pt-gerek span { flex: 1; font-size: 14.5px; color: #e8dcc4; } .pt-gerek em { font-style: normal; font-size: 14px; color: #d98a72; } .pt-gerek .tamam em { color: #9fcf84; }
.pt-hal { display: grid; grid-template-columns: 66px 1fr 104px; gap: 9px; align-items: center; margin: 0 0 7px; font-size: 13px; color: #b7a78b; }
.pt-hal b { font: 14px 'AlegreyaSans-ExtraBold'; color: #f0dfbe; } .pt-hal span { text-align: right; }
.pt-iki { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin: 4px 0 6px; }
.pt-iki > div { display: flex; flex-direction: column; gap: 3px; padding: 8px 9px; background: #171115; box-shadow: inset 0 0 0 1px #3f3024; }
.pt-iki b { font: 15px 'AlegreyaSans-ExtraBold'; color: #f2e0bd; } .pt-iki span { font-size: 12.8px; color: #ad9d82; } .pt-iki .btn { margin: 4px 0 0; }
.pt-renkler { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin: 0 0 6px; }
.pt-renkler button { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 7px 2px 5px; border: 1px solid #42342a; background: #161013; color: #e6d8bb; font: inherit; }
.pt-renkler i { width: 30px; height: 30px; border-radius: 50%; box-shadow: inset 0 -6px 10px #0006, 0 0 0 1.5px #6d5433; }
.pt-renkler span { font-size: 12.5px; line-height: 1.1; text-align: center; min-height: 14px; } .pt-renkler small { font-size: 11.5px; color: #9c8c72; }
.pt-renkler .on { border-color: #ffd98a; } .pt-renkler .kapali { opacity: .55; }
.pt-seg .seg-btn { flex: 1 1 0; }
.pt-yaz { width: 100%; box-sizing: border-box; height: 42px; padding: 0 12px; border: 1px solid #6d5433; border-radius: 0; background: #0f0b0d; color: #f4e6c6; font: 16px 'AlegreyaSans-ExtraBold', sans-serif; user-select: text; -webkit-user-select: text; }
.landscape .pt-vitrin { height: 156px; }
.pt-iz { position: absolute; width: 8px; height: 8px; margin: -4px 0 0 -4px; transform: rotate(45deg); background: #ffb03a; box-shadow: 0 0 0 1px #000, 0 0 5px #ffb03a; }
.pt-iz.bos { background: #ff4a3a; box-shadow: 0 0 0 1px #000, 0 0 6px #ff4a3a; } .pt-iz.av { background: #8fe07a; box-shadow: 0 0 0 1px #000; }
.pt-iz.uzak { width: 6px; height: 6px; margin: -3px 0 0 -3px; opacity: .85; }` }));
