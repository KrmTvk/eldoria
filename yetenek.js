// ELDORIA 2.2.0: altı beceri, beş kademe, üç pasif. Beceri puanı seviye atladıkça gelir; oyuncu nereye vereceğini seçer.
//   Kademeler: 1 beceri açılır, 2 hasarı ya da etkisi artar, 3 ek özellik, 4 bekleme ya da süre, 5 ustalık.
//   Kayıt: Ek.yt = { k: [altı becerinin kademesi], p: [üç pasif], b: okunan kitap, o: 1 puanlar kendiliğinden dağılır }
import { yontem, sar, olay, V, tam, KOMUT, oyun, Box, Text } from "./yenilikler.js";
import { KITAP } from "./gelisim.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const uz = (a, b) => Math.hypot(a.X - b.X, a.Z - b.Z);

/* ================================================================ Beceriler
   [kimlik, ad, seviye, mana, bekleme, tür, güç, öteki alanlar, açıklama, kademe 2, 3, 4, 5]
   Kademe: [yazı, değişen]; g gücü, cd beklemeyi çarpar, ötekiler alanın yeni değeridir. Büyük harfli özel alanları YAP ve Hit okur. */
const HASAR = ["Hasarı %20 artar", { g: 1.2 }], CABUK = ["Bekleme süresi %20 kısalır", { cd: 0.8 }];
const X = {
  warrior: [
    ["guclu_darbe", "Güçlü Darbe", 1, 9, 6, "strike", 2, { Range: 2.8 }, "Bütün ağırlığınla tek bir hedefe vurursun.", HASAR, ["Hedefi 1,2 saniye sersemletir", { Status: "stun", StatusDur: 1.2 }], CABUK, ["Canı %35'in altındaki hedefe %60 fazla vurur", { Execute: 0.6 }]],
    ["kilic_dansi", "Kılıç Dansı", 3, 14, 9, "nova", 0.62, { Radius: 3.4, Vurus: 4 }, "Çevrene art arda dört kesik atarsın.", HASAR, ["Beşinci kesik eklenir", { Vurus: 5 }], CABUK, ["Verdiği hasarın %8'i sana can olur", { Leech: 0.08 }]],
    ["kalkan_savunmasi", "Kalkan Savunması", 7, 16, 20, "buff", 0, { StatusDur: 7, Koru: 0.35 }, "Kalkanının ardına çekilirsin. 7 saniye boyunca %35 az hasar alırsın.", ["Hasarı %45 azaltır", { Koru: 0.45 }], ["Sana vuranlar yavaşlar", { Yavas: 1 }], ["2,5 saniye daha uzun sürer", { StatusDur: 9.5 }], ["Başlarken canının %15'i kadar kalkan verir", { Shield: 0.15 }]],
    ["war_cry", "Savaş Nidası", 12, 18, 24, "buff", 0, { Status: "warcry", StatusDur: 9, StatusVal: 0.25 }, "9 saniye boyunca saldırı gücün %25 artar.", ["Saldırı gücünü %32 artırır", { StatusVal: 0.32 }], ["Sürerken canının %12'si yerine gelir", { Yenile: 0.12 }], CABUK, ["Sürerken kritik şansın %12 artar", { NKrit: 0.12, NGuc: 0 }]],
    ["yer_yaran", "Yıkıcı Darbe", 20, 24, 14, "nova", 1.9, { Radius: 5, Status: "stun", StatusDur: 1 }, "Yeri yararsın. Çevrendeki herkes yaralanır ve sersemler.", HASAR, ["Ardından gelen sarsıntı bir kez daha vurur", { Sarsinti: 0.45 }], CABUK, ["Alanı genişler, sersemletmesi uzar", { Radius: 6, StatusDur: 1.8 }]],
    ["son_direnis", "Son Direniş", 30, 26, 60, "buff", 0, { StatusDur: 8, Koru: 0.6, Can: 0.25 }, "Canın %40'ın altındayken %60 az hasar alır, canının %25'ini geri kazanırsın. Canın çokken yarısı kadar korur.", ["%35 can kazandırır", { Can: 0.35 }], ["Sürerken seni kimse sersemletemez ve yavaşlatamaz", { Saglam: 1 }], ["Bekleme süresi %25 kısalır", { cd: 0.75 }], ["Sürerken ölümcül darbe bir kez canını almaz, saldırın %30 artar", { Olmez: 1, Status: "warcry", StatusVal: 0.3 }]],
  ],
  mage: [
    ["flame_orb", "Ateş Topu", 1, 12, 5, "bolt", 2.1, { Range: 10 }, "Tek hedefe çarpan bir ateş topu yollarsın.", HASAR, ["Hedef 3 saniye yanar", { Status: "burn", StatusDur: 3, StatusVal: 0.25 }], CABUK, ["Çarpınca patlar, çevredekiler de yaralanır", { Radius: 2.8 }]],
    ["buz_mizragi", "Buz Mızrağı", 3, 14, 7, "bolt", 1.9, { Range: 11, Status: "slow", StatusDur: 3, StatusVal: 0.45 }, "Hedefi yaralar ve 3 saniye yavaşlatır.", HASAR, ["Daha çok ve daha uzun yavaşlatır", { StatusVal: 0.6, StatusDur: 4.5 }], CABUK, ["Hedefi 1,5 saniye dondurur", { Dondur: 1.5 }]],
    ["simsek_zinciri", "Yıldırım Zinciri", 7, 18, 9, "strike", 1.8, { Range: 10.5, Sekme: 3 }, "Yıldırım hedeften yakındaki üç düşmana daha atlar.", HASAR, ["İki düşmana daha atlar", { Sekme: 5 }], CABUK, ["Atladıkça zayıflamaz, sonuncuyu sersemletir", { Tam: 1 }]],
    ["alev_cemberi", "Alev Çemberi", 12, 24, 13, "aoe", 1.7, { Range: 10.5, Radius: 4, Status: "burn", StatusDur: 4, StatusVal: 0.25, Delay: 0.45 }, "Hedefin çevresinde bir alev çemberi yükselir, içindekiler yanar.", HASAR, ["Yanma 3 saniye uzar", { StatusDur: 7 }], CABUK, ["Çember üç saniye sönmez, içinde kalana vurmayı sürdürür", { Surekli: 3 }]],
    ["gizemli_kalkan", "Gizemli Kalkan", 20, 22, 24, "buff", 0, { StatusDur: 8, Shield: 0.25 }, "Canının %25'i kadar hasarı tutan büyülü bir kalkan.", ["Canının %32'si kadar tutar", { Shield: 0.32 }], ["Sana vuranlar yavaşlar", { Yavas: 1 }], CABUK, ["Kırılınca ya da süresi bitince çevrene patlar", { Patla: 2 }]],
    ["meteor", "Meteor", 30, 36, 22, "aoe", 3.6, { Range: 11, Radius: 4.6, Status: "burn", StatusDur: 5, StatusVal: 0.3, Delay: 0.95 }, "Gökten dev bir kor düşer, indiği yeri yakar.", HASAR, ["Altında kalanları 1 saniye sersemletir", { Dondur: 1 }], CABUK, ["Ardından iki küçük meteor daha düşer", { Kucuk: 2 }]],
  ],
  archer: [
    ["keskin_atis", "Keskin Atış", 1, 10, 5, "bolt", 2.1, { Range: 12.5 }, "Yayı sonuna kadar gerer, tek ve güçlü bir ok atarsın.", HASAR, ["Kritik vurma şansı %20 artar", { KK: 0.2 }], CABUK, ["Kritik vurursa bekleme süresi yarıya iner", { Kisalt: 0.5 }]],
    ["cifte_ok", "Çifte Ok", 3, 12, 7, "bolt", 1.2, { Range: 12, Vurus: 2 }, "Aynı hedefe hızla iki ok atarsın.", HASAR, ["İkinci ok hedefi yavaşlatır", { Yavas2: 0.35 }], CABUK, ["Üçüncü ok eklenir", { Vurus: 3 }]],
    ["catal_ok", "Çoklu Atış", 7, 18, 10, "bolt", 1.6, { Range: 12.5, Sekme: 4 }, "Tek çekişte beş ok, her biri ayrı bir düşmana. Düşman azsa kalanlar hedefe saplanır.", HASAR, ["İki ok daha eklenir", { Sekme: 6 }], CABUK, ["Oklar düşmanları 3 saniye yakar", { Status: "burn", StatusDur: 3, StatusVal: 0.18 }]],
    ["piercing_arrow", "Delici Ok", 12, 20, 12, "bolt", 2.5, { Range: 14, Del: 0.7 }, "Hedefin savunmasının çoğunu aşar, yolundakileri de deler.", HASAR, ["Savunmayı bütünüyle aşar", { Del: 1 }], CABUK, ["Hedefin savunması 5 saniye %25 düşer", { Kir: 0.25 }]],
    ["hizli_yay", "Hızlı Yay", 20, 20, 24, "buff", 0, { StatusDur: 8, Hiz: 0.3 }, "8 saniye boyunca %30 daha hızlı ok atarsın.", ["%40 daha hızlı atarsın", { Hiz: 0.4 }], ["Sürerken %20 daha hızlı koşarsın", { Kosu: 0.2 }], ["4 saniye daha uzun sürer", { StatusDur: 12 }], ["Sürerken okların %35 olasılıkla çift çıkar", { Cift: 0.35 }]],
    ["olumcul_nisan", "Ölümcül Nişan", 30, 34, 22, "bolt", 2.9, { Range: 15, KK: 1 }, "Nefesini tutar, kalbe nişan alırsın. Her zaman kritik vurur.", HASAR, ["Canı %35'in altındaki hedefe %60 fazla vurur", { Execute: 0.6 }], CABUK, ["Hedef ölürse kalan bekleme %70 kısalır", { Oldur: 0.7 }]],
  ],
  ninja: [
    ["golge_kesisi", "Gölge Kesisi", 1, 9, 5, "strike", 1.9, { Range: 2.6 }, "Gölge kadar hızlı, tek bir hançer kesiği.", HASAR, ["Ardından ikinci bir kesik gelir", { Iki: 0.5 }], CABUK, ["Canı %70'in üstündeki hedefe %50 fazla vurur", { Dolu: 0.5 }]],
    ["cift_bicak", "Çift Bıçak", 3, 13, 8, "strike", 0.6, { Range: 2.7, Vurus: 4 }, "İki bıçakla art arda dört vuruş.", HASAR, ["Son vuruş hedefi 1 saniye sersemletir", { Son: 1 }], CABUK, ["Vuruşların kritik şansı %15 artar", { KK: 0.15 }]],
    ["shadow_step", "Gölge Adımı", 7, 10, 8, "blink", 1.7, { Range: 9 }, "Hedefin arkasına süzülür ve vurursun.", HASAR, ["Vardıktan sonra 1,5 saniye daha zor vurulursun", { Kac: 0.5 }], CABUK, ["Hedef ölürse hemen yeniden kullanabilirsin", { Oldur: 1 }]],
    ["venom_blade", "Zehirli Hançer", 12, 13, 9, "strike", 0.9, { Range: 2.6, Status: "poison", StatusDur: 6, StatusVal: 0.38 }, "6 saniye boyunca işleyen bir zehir bırakır.", ["Zehir %20 daha sert işler", { g: 1.2, StatusVal: 0.46 }], ["Zehirlenen düşman yavaşlar", { ZYavas: 0.25 }], ["Zehir 3 saniye daha uzun sürer", { StatusDur: 9 }], ["Zehir yakındaki üç düşmana da bulaşır", { Bulas: 3 }]],
    ["sessiz_av", "Sessiz Av", 20, 18, 24, "buff", 0, { StatusDur: 8, NKrit: 0.2, NGuc: 0.3 }, "8 saniye boyunca kritik şansın %20, kritik gücün %30 artar.", ["Kritik şansı %28 artar", { NKrit: 0.28 }], ["Kullanınca yavaşlatmayı ve yanmayı silkeler, %25 hızlanırsın", { Hafif: 0.25 }], CABUK, ["Kritik gücü %60 artar", { NGuc: 0.6 }]],
    ["olum_dansi", "Ölüm Dansı", 30, 38, 26, "blink", 0.9, { Range: 10, Vurus: 8 }, "Düşmanların arasında süzülüp sekiz kez vurursun. O sırada sana vurmak çok zordur.", HASAR, ["İki vuruş daha eklenir", { Vurus: 10 }], CABUK, ["Son vuruş iki kat ağır iner", { Son: 2 }]],
  ],
  shaman: [
    ["spirit_bolt", "Ruh Oku", 1, 11, 5, "bolt", 1.9, { Range: 9.5 }, "Hedefe büyülü bir ruh oku yollarsın.", HASAR, ["Hedefi 2,5 saniye yavaşlatır", { Status: "slow", StatusDur: 2.5, StatusVal: 0.35 }], CABUK, ["Verdiği hasarın %25'i sana can olur", { Leech: 0.25 }]],
    ["healing_wave", "Yaşam Işığı", 3, 20, 12, "heal", 2.3, { Radius: 8 }, "Sen ve yanındakiler iyileşir.", ["%20 daha çok iyileştirir", { g: 1.2 }], ["5 saniye boyunca iyileştirmeyi sürdürür", { Devam: 5 }], CABUK, ["Zehri, yanmayı ve yavaşlatmayı siler, küçük bir kalkan bırakır", { Arit: 1, Shield: 0.1, StatusDur: 5 }]],
    ["ruh_kalkani", "Ruh Kalkanı", 7, 22, 22, "buff", 0, { StatusDur: 8, Shield: 0.22 }, "Canının %22'si kadar hasarı ruhlar üstlenir.", ["Canının %30'u kadar tutar", { Shield: 0.3 }], ["Sürerken canının %10'u yerine gelir", { Yenile: 0.1 }], CABUK, ["Sürerken %15 az hasar alırsın", { Koru: 0.15 }]],
    ["lanet", "Lanet", 12, 20, 14, "aoe", 0.8, { Range: 9.5, Radius: 3.2, StatusDur: 8, LSal: 0.25, LSav: 0.2, Delay: 0.3 }, "8 saniye boyunca düşmanların saldırısı %25, savunması %20 düşer.", ["Lanet ağırlaşır: saldırı %32, savunma %28", { LSal: 0.32, LSav: 0.28 }], ["Lanetliler sürekli yaralanır", { Status: "poison", StatusVal: 0.18 }], ["3 saniye daha uzun sürer", { StatusDur: 11 }], ["Lanetlilere %15 fazla hasar verirsin", { LFazla: 0.15 }]],
    ["karanlik_patlama", "Karanlık Patlama", 20, 26, 13, "aoe", 2.1, { Range: 9.5, Radius: 3.8, Delay: 0.5 }, "Hedefin altında karanlık patlar, çevresindekiler de yaralanır.", HASAR, ["Düşmanları ortasına çeker, bir an sersemletir", { Cek: 1 }], CABUK, ["Aynı yerde ikinci kez patlar", { Yine: 0.55 }]],
    ["ruh_cagrisi", "Ruhların Çağrısı", 30, 42, 26, "aoe", 0.85, { Range: 10, Radius: 2.4, Sekme: 7, Delay: 0.4 }, "Yedi ruh gökten iner, düşmanların üstüne kapanır.", HASAR, ["Üç ruh daha gelir", { Sekme: 10 }], CABUK, ["Bir ruh kurdu 14 saniye yanında dövüşür", { Kurt: 14 }]],
  ],
  raven: [
    ["kara_ok", "Kara Ok", 1, 10, 5, "bolt", 2, { Range: 12 }, "Karanlık enerjiyle dolu tek ve güçlü bir atış.", HASAR, ["Karanlık hedefi 3 saniye yakar", { Status: "burn", StatusDur: 3, StatusVal: 0.22 }], CABUK, ["Canı %35'in altındaki hedefe %60 fazla vurur", { Execute: 0.6 }]],
    ["cifte_atis", "Çifte Atış", 3, 13, 7, "bolt", 1.2, { Range: 11.5, Vurus: 2 }, "Göz açıp kapayıncaya kadar iki cıvata yollarsın.", HASAR, ["Cıvataların kritik şansı %15 artar", { KK: 0.15 }], CABUK, ["Üçüncü cıvata eklenir", { Vurus: 3 }]],
    ["kuzgun_yagmuru", "Kuzgun Yağmuru", 7, 23, 13, "aoe", 1.35, { Range: 11.5, Radius: 3.8, Status: "slow", StatusDur: 2.5, StatusVal: 0.35, Dalga: 0.36 }, "Göğe yolladığın cıvatalar kuzgun olup düşmanların üstüne iner ve yavaşlatır.", HASAR, ["Ardından gelen iki dalga sertleşir", { Dalga: 0.55 }], CABUK, ["Kuzgunlar üç saniye gagalamayı sürdürür", { Surekli: 3 }]],
    ["delici_civata", "Delici Cıvata", 12, 22, 12, "bolt", 2.5, { Range: 14, Del: 0.7 }, "Savunmanın çoğunu aşar, yolundakileri de deler.", HASAR, ["Savunmayı bütünüyle aşar", { Del: 1 }], CABUK, ["Hedefin savunması 5 saniye %25 düşer", { Kir: 0.25 }]],
    ["karanlik_nisan", "Karanlık Nişan", 20, 22, 24, "buff", 0, { StatusDur: 9, NKrit: 0.15, NGuc: 0.4 }, "9 saniye boyunca kritik gücün %40, kritik şansın %15 artar.", ["Kritik gücü %55 artar", { NGuc: 0.55 }], ["Kritik şansı %25 artar", { NKrit: 0.25 }], ["3 saniye daha uzun sürer", { StatusDur: 12 }], ["Sürerken her kritik vuruş canının %2'sini yeniler", { NCan: 0.02 }]],
    ["olumcul_firtina", "Ölümcül Fırtına", 30, 32, 22, "bolt", 0.68, { Range: 11.5, Vurus: 8 }, "Arbaleti hiç indirmeden sekiz cıvata boşaltırsın.", HASAR, ["İki cıvata daha eklenir", { Vurus: 10 }], CABUK, ["Son cıvata hedefte patlar", { Patlar: 2.2 }]],
  ],
};
/* Pasifler: kademe başına [saldırı, savunma, can, alınan hasar, kritik, kritik gücü, saldırı hızı, kaçınma, iyileştirme, mana, mana yenilenmesi, element direnci, alan, süren hasar, menzil] */
export const PASIF_TAVAN = 20;
export const PASIF = {
  warrior: [["Silah Ustalığı", "falchion", { atk: 0.011 }, "Saldırı +%1,1"], ["Zırh Dayanıklılığı", "armor", { def: 0.018, az: 0.003 }, "Savunma +%1,8, alınan hasar −%0,3"], ["Fiziksel Güç", "ruh_alp", { hp: 0.018, kg: 0.01 }, "Can +%1,8, kritik gücü +%1"]],
  mage: [["Büyü Gücü", "staff", { atk: 0.012 }, "Saldırı +%1,2"], ["Mana Yenilenmesi", "potion_mp", { mp: 0.02, my: 0.05, hp: 0.012 }, "Mana +%2, yenilenmesi +%5, can +%1,2"], ["Element Ustalığı", "simya", { dot: 0.03, kg: 0.014, alan: 0.005, diren: 0.008 }, "Yanma +%3, kritik gücü +%1,4, element direnci +%0,8"]],
  archer: [["Kritik Şansı", "ruh_avci", { krit: 0.006, kg: 0.008 }, "Kritik şansı +%0,6, kritik gücü +%0,8"], ["Menzil", "pusula", { men: 0.01, atk: 0.008 }, "Menzil +%1, saldırı +%0,8"], ["Saldırı Hızı", "ruzgar_adimi", { hiz: 0.01, hp: 0.008 }, "Saldırı hızı +%1, can +%0,8"]],
  ninja: [["Saldırı Hızı", "ruh_cevik", { hiz: 0.01, atk: 0.005 }, "Saldırı hızı +%1, saldırı +%0,5"], ["Kaçınma", "leap", { kac: 0.005, hp: 0.012 }, "Kaçınma +%0,5, can +%1,2"], ["Kritik Şansı", "ruh_avci", { krit: 0.005, kg: 0.014 }, "Kritik şansı +%0,5, kritik gücü +%1,4"]],
  shaman: [["İyileştirme Gücü", "spring", { heal: 0.025, hp: 0.012 }, "İyileştirme +%2,5, can +%1,2"], ["Mana", "potion_mp", { mp: 0.025, my: 0.025, atk: 0.011 }, "Mana +%2,5, saldırı +%1,1"], ["Büyü Direnci", "ruh_kaya", { diren: 0.015, def: 0.013, az: 0.002 }, "Element direnci +%1,5, savunma +%1,3"]],
  raven: [["Arbalet Ustalığı", "raven_1", { atk: 0.011 }, "Saldırı +%1,1"], ["Saldırı Hızı", "kara_kanat", { hiz: 0.01, hp: 0.008 }, "Saldırı hızı +%1, can +%0,8"], ["Kritik Şansı", "ruh_avci", { krit: 0.006, kg: 0.01 }, "Kritik şansı +%0,6, kritik gücü +%1"]],
};
export const UZMANLIK = { warrior: "Fiziksel güç ve dayanıklılık", mage: "Element ve alan hasarı", archer: "Saldırı hızı ve kritik vuruş", ninja: "Çeviklik ve ani saldırı", shaman: "Ruhani güç ve destek", raven: "Arbalet, uzak saldırı ve kritik vuruş" };
export const KITAP_TAVAN = 21;
/** Kademe için gereken puan (birinci kademe seviyeyle açılır) ve seviye */
export const ucret = (r) => r - 1;
export const kademeSv = (sv, r) => sv + [0, 0, 5, 12, 22, 35][r];
export const pasifSv = (r) => Math.max(2, (r - 1) * 5);
const HEPSI = {}, SIRA = {};
for (const s in X) {
  SIRA[s] = X[s].map((y) => y[0]);
  X[s].forEach(([id, ad, sv, mp, cd, tur, guc, o, yazi, ...k], i) => (HEPSI[id] = { id, ad, sv, mp, cd, tur, guc, o, yazi, k, sinif: s, i }));
}
export { HEPSI as BECERI, SIRA as BECERI_SIRA };
/** Düğme sırası: 0-3 ve 5, 6 beceriler; 4 krallık gücü */
export const yuvaNo = (i) => (i < 4 ? i : i - 1);
export const yuvaSira = [0, 1, 2, 3, 5, 6];

/* ================================================================ Veri */
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const l = JSON.parse(metin["Data/skills"]), bul = new Map(l.map((s) => [s.id, s]));
  const ALAN = { Range: "range", Radius: "radius", Status: "status", StatusDur: "statusDur", StatusVal: "statusVal", Shield: "shield", Leech: "leech", Execute: "execute", Delay: "delay" };
  for (const b of Object.values(HEPSI)) {
    const y = { id: b.id, cls: b.sinif, name: b.ad, level: b.sv, mp: b.mp, cooldown: b.cd, range: 0, radius: 0, power: b.guc, type: b.tur, status: "", statusDur: 0, statusVal: 0, icon: IKON[b.id] ?? b.id, desc: b.yazi };
    for (const k in b.o) if (ALAN[k]) y[ALAN[k]] = b.o[k];
    bul.has(b.id) ? (l[l.indexOf(bul.get(b.id))] = y) : l.push(y);
  }
  metin["Data/skills"] = JSON.stringify(l);
};
/* Eski çizimi olan beceriler onu kullanır */
const IKON = {
  guclu_darbe: "sancak_andi", kilic_dansi: "celik_firtina", kalkan_savunmasi: "b_shield", war_cry: "cry", son_direnis: "wall",
  flame_orb: "flame", alev_cemberi: "power_fire",
  piercing_arrow: "delici_ok", olumcul_nisan: "heart_shot",
  golge_kesisi: "step", cift_bicak: "bin_kesik", shadow_step: "golge_ikizi", venom_blade: "venom", sessiz_av: "smoke", olum_dansi: "bicak_dansi",
  spirit_bolt: "spirit", healing_wave: "heal", lanet: "drain", karanlik_patlama: "kara_delik", ruh_cagrisi: "wolf",
};

/* ================================================================ Kademeler ve puan */
const bosYt = () => ({ k: [1, 1, 1, 1, 1, 1], p: [0, 0, 0], b: 0, o: 1 });
export const yt = (c) => (c.Ek.yt ??= bosYt());
export const toplamPuan = (c) => c.Level - 1 + yt(c).b;
export const harcanan = (y) => y.k.reduce((a, r) => a + (r * (r - 1)) / 2, 0) + y.p.reduce((a, b) => a + b, 0);
export const bosPuan = (c) => toplamPuan(c) - harcanan(yt(c));
/** Kademesi yükseltilebilir mi: "" evet, değilse nedeni */
export const engel = (c, i) => {
  const y = yt(c), r = y.k[i] + 1, b = HEPSI[SIRA[c.Class.Id][i]];
  return c.Level < b.sv ? `${b.sv}. seviyede açılır` : r > 5 ? "Ustalaştın" : c.Level < kademeSv(b.sv, r) ? `${kademeSv(b.sv, r)}. seviyede` : bosPuan(c) < ucret(r) ? `${ucret(r)} puan gerekiyor` : "";
};
export const pasifEngel = (c, i) => { const r = yt(c).p[i] + 1; return r > PASIF_TAVAN ? "En üst" : c.Level < pasifSv(r) ? `${pasifSv(r)}. seviyede` : bosPuan(c) < 1 ? "1 puan gerekiyor" : ""; };
/** Önerilen dağılım: en geride kalana verir */
export const dagit = (c) => {
  let n = 0;
  for (let t = 0; t < 400; t++) {
    const y = yt(c), l = [];
    for (let i = 0; i < 6; i++) if (!engel(c, i)) l.push([(y.k[i] - 1) / 4 + i * 0.012, "k", i]);
    for (let i = 0; i < 3; i++) if (!pasifEngel(c, i)) l.push([y.p[i] / PASIF_TAVAN + i * 0.01 - 0.02, "p", i]);
    if (!l.length) break;
    const [, a, i] = l.sort((q, w) => q[0] - w[0])[0];
    y[a][i]++;
    n++;
  }
  return n;
};
const oku = (o, sv) => {
  const y = bosYt();
  y.k = y.k.map((_, i) => tam(o.k?.[i], 1, 5));
  y.p = y.p.map((_, i) => tam(o.p?.[i], 0, PASIF_TAVAN));
  y.b = tam(o.b, 0, KITAP_TAVAN);
  y.o = o.o ? 1 : 0;
  if (harcanan(y) > sv - 1 + y.b) (y.k = [1, 1, 1, 1, 1, 1]), (y.p = [0, 0, 0]);
  return y;
};
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j);
  if (!c) return c;
  let o = {};
  try { o = JSON.parse(j.$get$String("ek").ToString()); } catch {}
  if (o.yt) c.Ek.yt = oku(o.yt, c.Level);
  else {
    /* Eski kayıt: okunan kitaplar puana döner, puanlar önerilen biçimde dağılır */
    const b = Array.isArray(o.bc) ? o.bc.reduce((a, r) => a + tam(r, 0, 10), 0) : 0;
    c.Ek.yt = { ...bosYt(), b: Math.min(KITAP_TAVAN, b) };
    dagit(c);
    if (c.Level > 1) c.$ytYeni = true;
  }
  c.Spec = "";
  c.Ek.p = [0, 0, 0, 0];
  for (const k of ["yb", "yo", "bc", "bs"]) delete c.Ek[k];
  return c;
});
sar(E.Character, "Create", (eski, ...a) => { const c = eski(...a); if (c) c.Ek.yt = bosYt(); return c; });

/* Kademesi işlenmiş beceri tanımı */
const hazir = new Map();
export const kademeli = (veri, id, r) => {
  const asil = veri.Skills.get_Item(id), k = id + r;
  let t = hazir.get(k);
  if (t?.$asil === asil) return t;
  const b = HEPSI[id];
  t = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, b.o, { $asil: asil, $r: r });
  for (let i = 2; i <= r; i++) {
    const { g, cd, ...o } = b.k[i - 2][1];
    if (g) t.Power *= g;
    if (cd) t.Cooldown *= cd;
    Object.assign(t, o);
  }
  hazir.set(k, t);
  return t;
};
const guclu = new Map();
yontem(E.Character, "SkillAt", function (eski, veri, i) {
  if (i >= 100) i -= 100;
  if (i === 4) return eski(veri, 4);
  const id = SIRA[this.Class.Id]?.[yuvaNo(i)];
  if (!id) return null;
  const s = kademeli(veri, id, yt(this).k[yuvaNo(i)]), m = this.$ps?.men;
  if (!m || !(s.Range > 5)) return s;
  const k = s.Id + s.$r + m;
  let t = guclu.get(k);
  if (t?.$asil !== s.$asil) guclu.set(k, (t = Object.assign(Object.create(Object.getPrototypeOf(s)), s, { Range: s.Range * (1 + m) })));
  return t;
});
sar(E.Character, "UnlockLevel", (eski, i, s) => (i === 4 ? 2 : s ? s.Level : 99));

/* Sınıfların vuruş dengesi: iki krallığın sınıfları aynı ekipmanla aynı hızda avlansın. tools/k22b.mjs ile ölçülür; aradaki seviyeler düz geçişle bulunur */
const DENGE_SV = [5, 15, 30, 50, 70, 95];
const DENGE = { warrior: [1.13, 1.23, 1.17, 1.24, 1.31, 1.36], mage: [1.18, 0.86, 0.77, 0.82, 0.8, 0.75], archer: [1.03, 0.86, 0.88, 0.96, 0.95, 0.86], ninja: [0.83, 0.75, 0.7, 0.7, 0.73, 0.65], shaman: [1.33, 1.51, 1.04, 1, 0.93, 0.94], raven: [0.96, 0.82, 0.73, 0.67, 0.61, 0.58] };
const denge = (sinif, L) => {
  const d = DENGE[sinif], i = DENGE_SV.findIndex((s) => L < s);
  if (!d) return 1;
  if (i <= 0) return d[i < 0 ? DENGE_SV.length - 1 : 0];
  return d[i - 1] + ((d[i] - d[i - 1]) * (L - DENGE_SV[i - 1])) / (DENGE_SV[i] - DENGE_SV[i - 1]);
};
/* Pasiflerin gücü */
const PS = ["atk", "def", "hp", "az", "krit", "kg", "hiz", "kac", "heal", "mp", "my", "diren", "alan", "dot", "men"];
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), t = (this.$ps = Object.fromEntries(PS.map((k) => [k, 0]))), y = yt(this);
  PASIF[this.Class.Id].forEach(([, , o], i) => { for (const k in o) t[k] += o[k] * y.p[i]; });
  /* 20. seviyeden sonra gövde de olgunlaşır: eski ustalık dallarının verdiği dayanıklılık artık seviyeyle kendiliğinden gelir */
  const u = Math.max(0, Math.min(80, this.Level - 20)) / 80;
  s.Atk = Math.round(s.Atk * (1 + t.atk + 0.1 * u));
  s.Def = Math.round(s.Def * (1 + t.def + 0.2 * u));
  s.Hp = Math.trunc(s.Hp * (1 + t.hp + 0.2 * u));
  s.CritPower += 0.12 * u;
  s.Mp = Math.trunc(s.Mp * (1 + t.mp));
  s.Crit += t.krit;
  s.CritPower += t.kg;
  s.Dodge = (s.Dodge || 0) + t.kac;
  s.Heal *= 1 + t.heal;
  s.Area *= 1 + t.alan;
  t.denge = denge(this.Class.Id, this.Level);
  s.Dot *= (1 + t.dot) * t.denge;
  s.AtkHiz = (s.AtkHiz ?? 0) + t.hiz;
  s.Diren = (s.Diren ?? 0) + t.diren;
  return s;
});

/* ---------- Seviye atlayınca ---------- */
yontem(E.World, "GainXp", function (eski, p, n) {
  const once = p.C.Level;
  eski(p, n);
  if (p.C.Level === once) return;
  const y = yt(p.C), l = SIRA[p.C.Class.Id];
  l.forEach((id) => { const b = HEPSI[id]; if (once < b.sv && p.C.Level >= b.sv) this.Toast(p, `Yeni beceri: ${b.ad}`, 1); });
  if (y.o) {
    const k = [...y.k], pa = [...y.p];
    dagit(p.C);
    const i = y.k.findIndex((r, q) => r > k[q]), j = y.p.findIndex((r, q) => r > pa[q]);
    if (i >= 0) this.Toast(p, `${HEPSI[l[i]].ad} ${y.k[i]}. kademeye çıktı`, 1);
    else if (j >= 0 && y.p[j] % 5 === 0) this.Toast(p, `${PASIF[p.C.Class.Id][j][0]} ${y.p[j]}. kademeye çıktı`, 1);
  } else if (p.C.Level % 5 === 0 || once === 1) this.Toast(p, `${bosPuan(p.C)} beceri puanın var. Menü, Beceriler`, 1);
  p.RefreshStats();
  p.Touch();
});
/** S: "k" beceri, "p" pasif, "o" önerilen dağılım, "s" sıfırla, "a" kendiliğinden dağıtma; N: sıra */
export const sifirUcret = (c) => c.Level * 50;
KOMUT.ytk = function (p, k) {
  const c = p.C, y = yt(c);
  if (k.S === "k" || k.S === "p") {
    const n = tam(k.N, 0, k.S === "k" ? 5 : 2), e = k.S === "k" ? engel(c, n) : pasifEngel(c, n);
    if (e) return this.Fail(p, e);
    y[k.S][n]++;
    y.o = 0;
    this.Emit(olay({ T: "ytk", S: k.S, N: n, Flag: y[k.S][n], X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  } else if (k.S === "o") dagit(c);
  else if (k.S === "a") (y.o = y.o ? 0 : 1), y.o && dagit(c);
  else if (k.S === "s") {
    if (this.Time < p.CombatUntil) return this.Fail(p, "Savaşta sıfırlanmaz.");
    const u = sifirUcret(c);
    if (c.Gold < u) return this.Fail(p, "Altının yetmiyor.");
    if (!harcanan(y)) return;
    c.Gold -= u;
    (y.k = [1, 1, 1, 1, 1, 1]), (y.p = [0, 0, 0]), (y.o = 0);
  } else return;
  p.RefreshStats();
  p.Hp = Math.min(p.Hp, p.MaxHp);
  p.Mp = Math.min(p.Mp, p.MaxMp);
  p.Touch();
};
/** Beceri Kitabı: her biri bir puan, en çok 21 */
KOMUT.kit = function (p) {
  const y = yt(p.C);
  if (y.b >= KITAP_TAVAN) return this.Fail(p, "Okuyabileceğin bütün kitapları okudun.");
  if (!p.C.RemoveItem(KITAP, 1)) return this.Fail(p, "Beceri Kitabın yok.");
  y.b++;
  if (y.o) dagit(p.C), p.RefreshStats();
  this.Emit(olay({ T: "kit", N: y.b, Flag: 1, S: "", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  p.Touch();
};

/* ================================================================ Dünya: becerilerin yaptığı */
const kopya = (s, o) => Object.assign(Object.create(Object.getPrototypeOf(s)), s, o);
const sonra = (w, sn, fn) => (w.$bk ??= []).push({ t: w.Time + sn, fn });
yontem(E.World, "ResolvePending", function (eski) {
  const l = this.$bk;
  if (l?.length) for (let i = 0; i < l.length; i++) if (this.Time >= l[i].t) l.splice(i--, 1)[0].fn();
  eski();
});
const sag = (w, p) => !p.Dead && w.FindPlayer(p.Id) === p;
/** Alan vuruşu: görüntüsü "imp" olayıyla gelir */
const alan = (w, p, s, sn, guc, yer, r, o = {}) => sonra(w, sn, () => {
  if (!sag(w, p)) return;
  const c = typeof yer === "function" ? yer() : yer;
  w.pending.Add(Object.assign(new E.PendingHit(), { At: w.Time, PlayerId: p.Id, Skill: kopya(s, { Radius: r, Status: "", ...o }), Power: guc, Center: c.$c() }));
});
const dusmanlar = (w, p, yer, r) => {
  const l = [];
  for (const m of w.monsters.a) if (m.Awake && !m.Dead && uz(m.Pos, yer) <= r + m.Def.Radius && w.CanHit(p, m)) l.push(m);
  for (const q of w.players.Values) if (!q.Dead && uz(q.Pos, yer) <= r + 0.42 && w.CanHit(p, q)) l.push(q);
  return l.sort((a, b) => uz(a.Pos, yer) - uz(b.Pos, yer));
};
const goster = (w, p, s, n, a, b, o = {}) => w.Emit(olay({ T: "bcr", S: s.Id, Src: p.Id, N: n, X: a.X, Z: a.Z, X2: b?.X ?? a.X, Z2: b?.Z ?? a.Z, ...o }));
/** Bir ok ya da cıvata daha: bek saniye sonra çıkar, uçar, vurur */
const at = (w, p, s, h, guc, bek, tur, o = {}) => {
  const d = uz(p.Pos, h.Pos) / 22;
  w.Emit(olay({ T: "prj", Src: p.Id, Dst: h.Id, X: p.Pos.X, Z: p.Pos.Z, X2: h.Pos.X, Z2: h.Pos.Z, R: bek, Dur: d, S: tur ?? s.Id }));
  w.pending.Add(Object.assign(new E.PendingHit(), { At: w.Time + bek + d, PlayerId: p.Id, TargetId: h.Id, Skill: kopya(s, { Radius: 0, ...o }), Power: guc, Center: h.Pos.$c() }));
};
const sersem = (w, p, h, sn) => { if (!h || h.Dead) return; h instanceof E.Monster ? w.StunMonster(h, sn, p.Id) : w.AddStatus(h, 0, Math.min(0.9, sn * 0.5), 0, p.Id, false); };
/** Bir çizgi üzerindekileri deler */
const del = (w, p, s, h, artik) => {
  const a = p.Pos.$c(), b = h.Pos.$c(), u = uz(a, b) || 1, k = kopya(s, { Radius: 0, Kir: 0 });
  sonra(w, 0.25 + u / 30, () => {
    if (!sag(w, p)) return;
    for (const m of dusmanlar(w, p, a, u + 3)) {
      const t = ((m.Pos.X - a.X) * (b.X - a.X) + (m.Pos.Z - a.Z) * (b.Z - a.Z)) / (u * u);
      if (m !== h && t > 0 && t < 1 + 3 / u && Math.hypot(a.X + (b.X - a.X) * t - m.Pos.X, a.Z + (b.Z - a.Z) * t - m.Pos.Z) < 1.3) w.Hit(p, m, s.Power * artik, k, false);
    }
  });
};
const yenile = (w, p, oran, sn) => w.AddStatus(p, 8, sn, (p.MaxHp * oran) / sn, p.Id, false);
const koru = (w, p, s, oran) => (p.$koru = { o: oran, t: w.Time + s.StatusDur, y: !!s.Yavas });
const nisan = (w, p, s) => (p.$nisan = { k: s.NKrit, g: s.NGuc, c: s.NCan ?? 0, t: w.Time + s.StatusDur });
const YAP = {
  /* ---- Savaşçı */
  kilic_dansi(w, p, s) {
    for (let i = 1; i < s.Vurus; i++) {
      alan(w, p, s, 0.25 + i * 0.21, s.Power * (i === s.Vurus - 1 ? 1.6 : 1), () => p.Pos, s.Radius);
      sonra(w, i * 0.21, () => sag(w, p) && !p.Stunned && (p.Play(2, w.Time + 0.3), goster(w, p, s, i, p.Pos)));
    }
  },
  kalkan_savunmasi: (w, p, s) => koru(w, p, s, s.Koru),
  war_cry(w, p, s) { if (s.Yenile) yenile(w, p, s.Yenile, s.StatusDur); if (s.NKrit) nisan(w, p, s); },
  yer_yaran(w, p, s) { if (s.Sarsinti) { const y = p.Pos.$c(); alan(w, p, s, 0.95, s.Power * s.Sarsinti, y, s.Radius * 1.2, { Id: "yer_yaran2" }); } },
  son_direnis(w, p, s) {
    const az = p.Hp < p.MaxHp * 0.4;
    koru(w, p, s, az ? s.Koru : s.Koru * 0.5);
    w.HealPlayer(p, Math.trunc(p.MaxHp * (az ? s.Can : s.Can * 0.4)));
    if (s.Saglam) p.$saglam = w.Time + s.StatusDur;
    if (s.Olmez) p.$olmez = w.Time + s.StatusDur;
  },
  /* ---- Büyücü */
  buz_mizragi: (w, p, s, h) => s.Dondur && sonra(w, 0.3 + uz(p.Pos, h.Pos) / 19, () => sag(w, p) && sersem(w, p, h, s.Dondur)),
  simsek_zinciri(w, p, s, h) {
    const vuran = new Set([h.Id]), k = kopya(s, { Radius: 0 });
    let son = h.Pos.$c();
    goster(w, p, s, 0, p.Pos, h.Pos);
    for (let i = 1; i <= s.Sekme; i++) sonra(w, 0.25 + i * 0.1, () => {
      if (!sag(w, p)) return;
      const m = dusmanlar(w, p, son, 7.5).find((x) => !vuran.has(x.Id));
      if (!m) return;
      vuran.add(m.Id);
      goster(w, p, s, i, son, m.Pos);
      son = m.Pos.$c();
      w.Hit(p, m, s.Power * (s.Tam ? 1 : 0.82 ** i), k, false);
      if (s.Tam && i === s.Sekme) sersem(w, p, m, 1);
    });
  },
  alev_cemberi(w, p, s, h) { if (s.Surekli) { const y = h.Pos.$c(); for (let i = 1; i <= 3; i++) alan(w, p, s, 0.45 + i, s.Power * 0.32, y, s.Radius, { Id: "alev_cemberi2" }); } },
  gizemli_kalkan(w, p, s) {
    const k = p.Get(5);
    if (k && s.Yavas) k.Mark = true;
    if (s.Patla) p.$patla = { s, t: w.Time + s.StatusDur };
  },
  meteor(w, p, s, h) {
    const y = h.Pos.$c();
    if (s.Dondur) sonra(w, s.Delay + 0.06, () => sag(w, p) && dusmanlar(w, p, y, s.Radius).forEach((m) => sersem(w, p, m, s.Dondur)));
    for (let i = 0; i < (s.Kucuk ?? 0); i++) {
      const a = w.rng.Range(0, 6.283), q = V(y.X + Math.cos(a + i * 3.14) * 3, y.Z + Math.sin(a + i * 3.14) * 3), t = s.Delay + 0.55 + i * 0.4;
      sonra(w, t - 0.6, () => sag(w, p) && w.Emit(olay({ T: "bcr", S: "meteor", Src: p.Id, N: 1, X: q.X, Z: q.Z, X2: q.X, Z2: q.Z, R: 3, Dur: 0.6 })));
      alan(w, p, s, t, s.Power * 0.4, q, s.Radius * 0.66, { Id: "flame_orb" });
    }
  },
  /* ---- Okçu */
  cifte_ok: (w, p, s, h) => { for (let i = 1; i < s.Vurus; i++) at(w, p, s, h, s.Power, 0.25 + i * 0.15, null, s.Yavas2 && i === 1 ? { Status: "slow", StatusDur: 2, StatusVal: s.Yavas2 } : {}); },
  catal_ok(w, p, s, h) {
    const l = dusmanlar(w, p, h.Pos, 8.5).filter((m) => m !== h && uz(m.Pos, p.Pos) < 15).slice(0, s.Sekme);
    l.forEach((m, i) => at(w, p, s, m, s.Power * 0.8, 0.25 + 0.02 * i, "cifte_ok"));
    for (let i = l.length; i < s.Sekme; i++) at(w, p, s, h, s.Power * 0.2, 0.3 + 0.05 * i, "cifte_ok");
  },
  piercing_arrow: (w, p, s, h) => del(w, p, s, h, 0.45),
  hizli_yay: (w, p, s) => (p.$hizli = { o: s.Hiz, k: s.Kosu ?? 0, c: s.Cift ?? 0, t: w.Time + s.StatusDur }),
  /* ---- Ninja */
  golge_kesisi(w, p, s, h) { if (s.Iki) sonra(w, 0.42, () => { if (!sag(w, p) || h.Dead || uz(h.Pos, p.Pos) > 4.4) return; p.Play(2, w.Time + 0.35); goster(w, p, s, 1, h.Pos); w.Hit(p, h, s.Power * s.Iki, kopya(s, { Radius: 0 }), false); }); },
  cift_bicak(w, p, s, h) {
    const k = kopya(s, { Radius: 0 });
    for (let i = 1; i < s.Vurus; i++) sonra(w, 0.25 + i * 0.15, () => {
      const t = !h.Dead ? h : w.NearestFoe(p, 3.4);
      if (!sag(w, p) || !t || uz(t.Pos, p.Pos) > 4.6) return;
      w.Face(p, t.Pos);
      if (i % 2) p.Play(2, w.Time + 0.32);
      goster(w, p, s, i, t.Pos);
      w.Hit(p, t, s.Power * (i === s.Vurus - 1 ? 1.35 : 1), k, false);
      if (s.Son && i === s.Vurus - 1) sersem(w, p, t, s.Son);
    });
  },
  shadow_step: (w, p, s) => s.Kac && w.AddStatus(p, 4, 1.5, s.Kac, p.Id, false),
  venom_blade(w, p, s, h) {
    const ver = (m) => { if (m.Dead) return; w.AddStatus(m, 2, s.StatusDur, Math.max(1, p.Stats.Atk * s.StatusVal * p.Stats.Dot * (m instanceof E.Monster ? 1 : 0.5)), p.Id, false); if (s.ZYavas) w.AddStatus(m, 1, s.StatusDur, s.ZYavas, p.Id, false); };
    sonra(w, 0.3, () => { if (!sag(w, p)) return; if (s.ZYavas && !h.Dead) w.AddStatus(h, 1, s.StatusDur, s.ZYavas, p.Id, false); if (s.Bulas) for (const m of dusmanlar(w, p, h.Pos, 5).filter((x) => x !== h).slice(0, s.Bulas)) goster(w, p, s, 1, h.Pos, m.Pos), ver(m); });
  },
  sessiz_av(w, p, s) {
    nisan(w, p, s);
    if (!s.Hafif) return;
    for (const x of [...p.Statuses.a]) if (x.Kind === 1 || x.Kind === 2) p.Statuses.Remove(x);
    p.$hizli = { o: 0, k: s.Hafif, c: 0, t: w.Time + s.StatusDur };
  },
  olum_dansi(w, p, s, h) {
    w.AddStatus(p, 4, 0.4 + s.Vurus * 0.14, 0.75, p.Id, false);
    const k = kopya(s, { Radius: 0 });
    for (let i = 1; i < s.Vurus; i++) sonra(w, 0.12 + i * 0.14, () => {
      if (!sag(w, p)) return;
      const l = dusmanlar(w, p, p.Pos, 6.5), t = l.length ? l[i % l.length] : null;
      if (!t) return;
      /* Uzaktakine süzülür */
      const u = uz(t.Pos, p.Pos), r = t.Radius + 1.1;
      if (u > r + 0.9) p.Pos = w.Zone.Resolve(V(t.Pos.X + ((p.Pos.X - t.Pos.X) / u) * r, t.Pos.Z + ((p.Pos.Z - t.Pos.Z) / u) * r), 0.42);
      w.Face(p, t.Pos);
      if (i % 3 === 1) p.Play(2, w.Time + 0.4);
      const son = i === s.Vurus - 1;
      goster(w, p, s, son ? 99 : i, t.Pos);
      w.Hit(p, t, s.Power * (son ? 1.6 * (s.Son ?? 1) : 1), k, false);
    });
  },
  /* ---- Şaman */
  healing_wave(w, p, s) {
    if (s.Arit) for (const x of [...p.Statuses.a]) if (x.Kind <= 2) p.Statuses.Remove(x);
    if (s.Devam) yenile(w, p, 0.12, s.Devam);
    for (const m of w.monsters.a) if (m.$er && !m.Dead && m.Def.Faction === p.Side && uz(m.Pos, p.Pos) < s.Radius) m.Hp = Math.min(m.MaxHp, m.Hp + Math.round(m.MaxHp * 0.18));
  },
  ruh_kalkani(w, p, s) { if (s.Yenile) yenile(w, p, s.Yenile, s.StatusDur); if (s.Koru) koru(w, p, s, s.Koru); },
  lanet(w, p, s, h) {
    const y = h.Pos.$c();
    sonra(w, s.Delay + 0.02, () => sag(w, p) && dusmanlar(w, p, y, s.Radius * p.Stats.Area).forEach((m) => { m.$lanet = { a: s.LSal * (m.Def?.Boss ? 0.6 : 1), d: s.LSav, f: s.LFazla ?? 0, t: w.Time + s.StatusDur }; }));
  },
  karanlik_patlama(w, p, s, h) {
    const y = h.Pos.$c();
    if (s.Cek) for (let i = 0; i < 5; i++) sonra(w, 0.1 + i * 0.08, () => {
      for (const m of dusmanlar(w, p, y, s.Radius + 1.5)) if (m instanceof E.Monster && !m.Def.Boss && m.Def.Speed > 0) { const u = uz(m.Pos, y); if (u > 0.9) m.Pos = w.Zone.Resolve(V(m.Pos.X + ((y.X - m.Pos.X) / u) * 0.45, m.Pos.Z + ((y.Z - m.Pos.Z) / u) * 0.45), m.Def.Radius); }
      if (i === 4 && sag(w, p)) dusmanlar(w, p, y, s.Radius).forEach((m) => sersem(w, p, m, 0.8));
    });
    if (s.Yine) alan(w, p, s, 1.15, s.Power * s.Yine, y, s.Radius);
  },
  ruh_cagrisi(w, p, s, h) {
    const y = h.Pos.$c();
    for (let i = 0; i < s.Sekme; i++) {
      let q = y;
      const t = 0.62 + i * 0.2;
      sonra(w, t - 0.34, () => { const l = dusmanlar(w, p, y, 5.4), a = w.rng.Range(0, 6.283), r = w.rng.Range(0.8, 4.2); q = l.length ? l[i % l.length].Pos.$c() : V(y.X + Math.cos(a) * r, y.Z + Math.sin(a) * r); goster(w, p, s, i, q); });
      alan(w, p, s, t, s.Power * 0.72, () => q, 2.3);
    }
    if (s.Kurt) w.Summon(p, kopya(w.Data.Skills.get_Item("spirit_wolf"), { StatusDur: s.Kurt }));
  },
  /* ---- Kuzgun */
  cifte_atis: (w, p, s, h) => { for (let i = 1; i < s.Vurus; i++) at(w, p, s, h, s.Power, 0.25 + i * 0.15); },
  kuzgun_yagmuru(w, p, s, h) {
    const y = h.Pos.$c();
    for (let i = 1; i < 3; i++) alan(w, p, s, 0.52 + i * 0.32, s.Power * s.Dalga, y, s.Radius);
    if (s.Surekli) for (let i = 1; i < 5; i++) alan(w, p, s, 1.3 + i * 0.7, s.Power * 0.2, y, s.Radius);
  },
  delici_civata: (w, p, s, h) => del(w, p, s, h, 0.45),
  karanlik_nisan: (w, p, s) => nisan(w, p, s),
  olumcul_firtina(w, p, s, h) {
    const n = s.Vurus - 1;
    for (let i = 1; i <= n; i++) sonra(w, i * 0.18, () => {
      if (!sag(w, p) || p.Stunned) return;
      const t = !h.Dead && uz(h.Pos, p.Pos) < 15 ? h : w.NearestFoe(p, 11);
      if (!t) return;
      w.Face(p, t.Pos);
      p.Play(3, w.Time + 0.3);
      w.Emit(olay({ T: "bcr", S: "olumcul_firtina", Src: p.Id, N: i === n ? 7 : Math.min(i, 6), X: p.Pos.X, Z: p.Pos.Z, X2: t.Pos.X, Z2: t.Pos.Z }));
      at(w, p, s, t, s.Power * (i === n ? 1.7 : 1), 0.06, i === n ? "kara_ok" : "cifte_atis");
      if (i === n && s.Patlar) alan(w, p, s, 0.1 + uz(p.Pos, t.Pos) / 22, s.Power * s.Patlar, () => t.Pos, 3.2, { Id: "karanlik_patlama" });
    });
  },
};
yontem(E.World, "UseSkill", function (eski, p, i, h) {
  const s = i === 4 ? null : p.C.SkillAt(this.Data, i), once = p.SkillReady[i];
  eski(p, i, h);
  if (s && !s.NeedsTarget && p.SkillReady[i] !== once) YAP[s.Id]?.(this, p, s);
});
yontem(E.World, "CastAt", function (eski, p, i, s, h) {
  const once = p.SkillReady[i];
  eski(p, i, s, h);
  if (p.SkillReady[i] !== once) YAP[s.Id]?.(this, p, s, h);
});
/* Gizemli Kalkan'ın patlaması */
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  const g = p.$patla;
  if (g && (p.Dead || this.Time >= g.t || !p.Get(5))) {
    p.$patla = null;
    if (!p.Dead) alan(this, p, g.s, 0.02, g.s.Patla, () => p.Pos, 4.4, { Id: "gizemli_kalkan", Type: "nova" });
  }
  const y = p.C.$ps?.my;
  if (y && !p.Dead && this.Tick % 20 === 0 && p.Mp < p.MaxMp) p.Mp = Math.min(p.MaxMp, p.Mp + Math.max(1, Math.round(p.MaxMp * 0.012 * y)));
});

/* ---------- Vuruş ---------- */
yontem(E.World, "Hit", function (eski, p, h, n, s, pusu) {
  if (h.Dead || !p.Stats) return eski(p, h, n, s, pusu);
  const m = h instanceof E.Monster, t = this.Time, st = p.Stats, a = st.Crit, b = st.CritPower, nis = p.$nisan?.t > t ? p.$nisan : null, L = h.$lanet?.t > t ? h.$lanet : null, K = h.$kirik?.t > t ? h.$kirik : null;
  /* Savunmayı aşan, laneti ve kırık zırhı sayan çarpan */
  n *= p.C.$ps?.denge ?? 1;
  const z = m ? h.Def.Def * 2.2 : h.Stats.Def * 1.6, kalan = (1 - (s?.Del ?? 0)) * (1 - (L?.d ?? 0)) * (1 - (K?.d ?? 0));
  if (kalan < 1) n *= (60 + z) / (60 + z * kalan);
  if (L?.f) n *= 1 + L.f;
  if (s?.Dolu && h.Hp > h.MaxHp * 0.7) n *= 1 + s.Dolu;
  st.Crit = a + (nis?.k ?? 0) + (s?.KK ?? 0);
  st.CritPower = b + (nis?.g ?? 0);
  this.$krit = false;
  try {
    eski(p, h, n, s, pusu);
  } finally {
    st.Crit = a;
    st.CritPower = b;
  }
  if (this.$krit && nis?.c && !p.Dead && !((p.$nsn ?? 0) > t)) (p.$nsn = t + 0.4), this.HealPlayer(p, Math.trunc(p.MaxHp * nis.c));
  if (!s) return;
  if (s.Kir && !h.Dead) h.$kirik = { d: s.Kir, t: t + 5 };
  const i = yuvaSira.find((q) => SIRA[p.C.Class.Id]?.[yuvaNo(q)] === s.Id);
  if (i === undefined) return;
  if (s.Kisalt && this.$krit) p.SkillReady[i] = t + (p.SkillReady[i] - t) * s.Kisalt;
  if (s.Oldur && h.Dead) p.SkillReady[i] = t + (p.SkillReady[i] - t) * (1 - s.Oldur);
});
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  if (i) this.$krit = true;
  return eski(p, m, n, i);
});
/* Alınan hasar: korunma, zırh pasifi, lanetli düşman, element direnci */
const ELEMENT = /^(ay_|kf_|kg_|bt_|gk_|yy_|kr_|sc_|crystal_|void_|ash_|ember_|magma_)/;
yontem(E.World, "DamagePlayer", function (eski, p, m, n) {
  if (m.$lanet?.t > this.Time) n *= 1 - m.$lanet.a;
  if (m.Def && ELEMENT.test(m.Def.Id)) n *= 1 - Math.min(0.6, p.Stats.Diren ?? 0) * 0.7;
  return eski(p, m, n);
});
yontem(E.World, "HurtPlayer", function (eski, p, n, kim, kr) {
  const t = this.Time, k = p.$koru?.t > t ? p.$koru : null;
  n *= 1 - (p.C?.$ps?.az ?? 0);
  if (k) {
    n *= 1 - k.o;
    if (k.y && kim instanceof E.Monster) this.AddStatus(kim, 1, 2.5, kim.Def.Boss ? 0.15 : 0.4, p.Id, false);
  }
  n = Math.max(1, Math.round(n));
  if (p.$olmez > t && n >= p.Hp + (p.Get(5)?.Value ?? 0)) {
    p.$olmez = 0;
    p.Hp = Math.max(p.Hp, Math.round(p.MaxHp * 0.12));
    p.SafeUntil = t + 1.2;
    return this.Toast(p, "Son Direniş seni ayakta tuttu", 1);
  }
  return eski(p, n, kim, kr);
});
yontem(E.World, "AddStatus", function (eski, h, tur, ...a) {
  if (h.$saglam > this.Time && (tur === 0 || tur === 1)) return;
  return eski(h, tur, ...a);
});
/* Saldırı hızı ve koşu */
{
  const hiz = Object.getOwnPropertyDescriptor(E.Player.prototype, "Speed").get;
  Object.defineProperty(E.Player.prototype, "Speed", { configurable: true, get() { const q = this.$hizli, t = oyun()?.Session?.World?.Time ?? 0; return hiz.call(this) * (q && q.k && !this.Binek && q.t > t ? 1 + q.k : 1); } });
}
yontem(E.World, "BasicAttack", function (eski, p, h) {
  const once = p.AttackReady;
  eski(p, h);
  if (p.AttackReady === once) return;
  const q = p.$hizli?.t > this.Time ? p.$hizli : null, k = 1 + (p.Stats.AtkHiz ?? 0) + (q?.o ?? 0);
  if (k > 1) p.AttackReady = this.Time + (p.AttackReady - this.Time) / k;
  if (q?.c && this.rng.Chance(q.c)) at(this, p, kopya(kademeli(this.Data, "cifte_ok", 1), { Status: "" }), h, 0.7, 0.34, "arrow");
});

/* ---------- Çağrılanlar: yeni çağrılan yalnız kendi eşini gönderir ---------- */
yontem(E.World, "Summon", function (eski, p, s) {
  const l = [];
  for (const m of this.monsters.a) if (m.Owner === p.Id && m.Def.Id !== s.Summon) l.push([m, m.ExpireAt]);
  eski(p, s);
  for (const [m, t] of l) m.ExpireAt = t;
});

/* ================================================================ OTO: altı beceriyi yerinde kullanır */
const CAN = { son_direnis: 0.4, healing_wave: 0.62, ruh_kalkani: 0.72, kalkan_savunmasi: 0.72, gizemli_kalkan: 0.75 };
W.AutoSkill = function (p, h) {
  if (p.Stunned || this.Time < p.AttackReady || this.Time < p.AutoSkillAt) return false;
  const c = p.C, u = uz(h.Pos, p.Pos) - h.Radius, patron = !!h.Def?.Boss, dolu = h.Hp > h.MaxHp * 0.5, can = p.Hp / p.MaxHp, l = [];
  for (const i of yuvaSira) {
    const s = c.SkillAt(this.Data, i);
    if (!s || c.Level < s.Level || this.Time < p.SkillReady[i] || p.Mp < s.Mp + (s.Id === "son_direnis" || s.Type === "heal" ? 0 : p.MaxMp * 0.12)) continue;
    const e = CAN[s.Id];
    if (e !== undefined) { if (can < e || (patron && s.Id !== "son_direnis" && s.Type !== "heal" && can < 0.95)) l.push([10 - e, i]); continue; }
    if (s.Type === "buff" ? u > Math.max(6, c.Class.Range) || (!dolu && !patron) : s.Type === "nova" ? u > s.Radius * 0.7 : u > s.Range) continue;
    if (s.Id === "lanet" && !patron && !dolu) continue;
    l.push([s.Cooldown / 100 + (s.Type === "buff" ? 1 : 0), i]);
  }
  if (!l.length) return false;
  l.sort((a, b) => b[0] - a[0]);
  p.AutoSkillAt = this.Time + 1.7;
  this.UseSkill(p, l[0][1], h.Id);
  return true;
};
/* Beşinci ve altıncı düğme: ötekilerin eşi, 5 ve 6 numaralı yuvalar */
yontem(E.Hud, "$ctor", function (eski, kok) {
  const ust = kok.Q(null, "actions");
  for (const i of [5, 6]) {
    const l = [Box("act-icon", []), Box("act-cd", []), Text("", "act-text")], b = Box(`act skill skill-${i}`, l);
    ["skill-icon-", "skill-cd-", "skill-text-"].forEach((a, k) => ((l[k].el.dataset.n = a + i), (l[k].pickingMode = 1)));
    b.el.dataset.n = "skill-" + i;
    ust.Add(b);
  }
  return eski(kok);
});
yontem(E.World, "AddPlayer", function (eski, c) {
  const p = eski(c);
  for (const i of [5, 6]) p.SkillReady[i] ??= 0;
  if (c.$ytYeni) (c.$ytYeni = false), (p.$ytHaber = this.Time + 5);
  return p;
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (p.$ytHaber && this.Time > p.$ytHaber) (p.$ytHaber = 0), this.Emit(olay({ T: "ytk", S: "yeni", N: 0, OnlyFor: p.Id }));
});
sar(E.RoomHost, "Must", (eski, t) => t === "ytk" || eski(t));
void U;
