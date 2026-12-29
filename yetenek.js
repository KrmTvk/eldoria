// ELDORIA 3.0.0: sekiz gelişim yolunun altışar becerisi, on beceri seviyesi, üç pasif. Beceri puanı seviye atladıkça gelir; oyuncu nereye vereceğini seçer.
//   Beceri seviyeleri: 1 açılır, 2-4-7 yeni özellik, 10 ustalık; aradakiler gücü biraz artırır.
//   Kayıt: Ek.yt = { v: 3, k: [altı becerinin seviyesi], p: [üç pasif], b: okunan kitap, o: 1 puanlar kendiliğinden dağılır }
import { yontem, sar, olay, V, tam, KOMUT, oyun, Box, Text } from "./yenilikler.js";
import { KITAP } from "./gelisim.js";
import { YOL_SIRA } from "./yol.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const uz = (a, b) => Math.hypot(a.X - b.X, a.Z - b.Z);

/* ================================================================ Beceriler
   [kimlik, ad, seviye, mana, bekleme, tür, güç, öteki alanlar, açıklama, özellik 2, 4, 7, 10]
   Özellik: [yazı, değişen]; g gücü, cd beklemeyi çarpar, ötekiler alanın yeni değeridir. Büyük harfli özel alanları YAP ve Hit okur. */
const HASAR = ["Hasarı %10 artar", { g: 1.1 }], CABUK = ["Bekleme süresi %15 kısalır", { cd: 0.85 }], KORU_CABUK = ["Bekleme süresi %20 kısalır", { cd: 0.8 }];
/** Özelliklerin geldiği beceri seviyeleri; aradaki her seviye gücü %3 artırır, vurmayan becerilerde beklemeyi %2 kısaltır */
export const OZEL_SV = [2, 4, 7, 10], SV_TAVAN = 10, ARA = { g: 1.03, cd: 0.98 };
const X = {
  /* ---- Varkhan */
  warrior: [
    ["guclu_darbe", "Güçlü Darbe", 1, 9, 6, "strike", 2, { Range: 2.8 }, "Bütün ağırlığınla tek bir hedefe vurursun.", HASAR, ["Hedefi 1,2 saniye sersemletir", { Status: "stun", StatusDur: 1.2 }], CABUK, ["Canı %35'in altındaki hedefe %60 fazla vurur", { Execute: 0.6 }]],
    ["kilic_dansi", "Kılıç Dansı", 3, 14, 9, "nova", 0.62, { Radius: 3.4, Vurus: 4 }, "Çevrene art arda dört kesik atarsın.", HASAR, ["Beşinci kesik eklenir", { Vurus: 5 }], CABUK, ["Verdiği hasarın %8'i sana can olur", { Leech: 0.08 }]],
    ["yarma", "Yarma Hücumu", 7, 14, 10, "blink", 1.6, { Range: 9 }, "Hedefe atılır, dibinde biter ve vurursun.", HASAR, ["Vardığın yerde çevrendekiler de yaralanır", { Carp: 0.7 }], CABUK, ["Hedefi 1,5 saniye sersemletir", { Dondur: 1.5 }]],
    ["war_cry", "Savaş Nidası", 12, 18, 24, "buff", 0, { Status: "warcry", StatusDur: 9, StatusVal: 0.25 }, "9 saniye boyunca saldırı gücün %25 artar.", ["Saldırı gücünü %32 artırır", { StatusVal: 0.32 }], ["Sürerken canının %12'si yerine gelir", { Yenile: 0.12 }], KORU_CABUK, ["Sürerken kritik şansın %12 artar", { NKrit: 0.12, NGuc: 0 }]],
    ["yer_yaran", "Yıkıcı Darbe", 20, 24, 14, "nova", 1.9, { Radius: 5, Status: "stun", StatusDur: 1 }, "Yeri yararsın. Çevrendeki herkes yaralanır ve sersemler.", HASAR, ["Ardından gelen sarsıntı bir kez daha vurur", { Sarsinti: 0.45 }], CABUK, ["Alanı genişler, sersemletmesi uzar", { Radius: 6, StatusDur: 1.8 }]],
    ["kan_ofkesi", "Kan Öfkesi", 30, 26, 45, "buff", 0, { StatusDur: 10, Hiz: 0.3, NKrit: 0.12, NGuc: 0 }, "10 saniye boyunca %30 daha hızlı vurur, %12 daha sık kritik yaparsın.", ["%40 daha hızlı vurursun", { Hiz: 0.4 }], ["Sürerken %20 daha hızlı koşarsın", { Kosu: 0.2 }], KORU_CABUK, ["Kritik vuruşların canının %2'sini yeniler", { NCan: 0.02 }]],
  ],
  zihin: [
    ["enerji_kilici", "Enerji Kılıcı", 1, 10, 5, "bolt", 1.9, { Range: 9.5 }, "Kılıcından kopan enerji, hedefi uzaktan biçer.", HASAR, ["Hedefi 2,5 saniye yavaşlatır", { Status: "slow", StatusDur: 2.5, StatusVal: 0.35 }], CABUK, ["Yolundakileri de deler", { Delis: 0.5 }]],
    ["uc_yarik", "Üç Yarık", 3, 14, 8, "bolt", 1.3, { Range: 9, Sekme: 2 }, "Tek savuruşta üç enerji dalgası, her biri ayrı bir düşmana.", HASAR, ["İki dalga daha eklenir", { Sekme: 4 }], CABUK, ["Dalgalar savunmayı 5 saniye %20 düşürür", { Kir: 0.2 }]],
    ["demir_irade", "Demir İrade", 7, 16, 20, "buff", 0, { StatusDur: 7, Koru: 0.35 }, "İç enerjin bedenini sarar. 7 saniye boyunca %35 az hasar alırsın.", ["Hasarı %45 azaltır", { Koru: 0.45 }], ["Sana vuranlar yavaşlar", { Yavas: 1 }], ["2,5 saniye daha uzun sürer", { StatusDur: 9.5 }], ["Sürerken seni kimse sersemletemez ve yavaşlatamaz", { Saglam: 1 }]],
    ["agir_hava", "Ağır Hava", 12, 22, 13, "aoe", 1.5, { Range: 9, Radius: 4, Status: "slow", StatusDur: 3, StatusVal: 0.5, Delay: 0.45 }, "Hedefin çevresinde hava ağırlaşır. İçindekiler ezilir ve yavaşlar.", HASAR, ["İçindekileri 1 saniye sersemletir", { Dondur: 1 }], CABUK, ["Düşmanları ortasına çeker", { Cek: 1 }]],
    ["ic_guc", "İç Güç", 20, 22, 24, "buff", 0, { Status: "warcry", StatusDur: 10, StatusVal: 0.15, Shield: 0.2 }, "10 saniye boyunca saldırın %15 artar, canının %20'si kadar kalkanın olur.", ["Kalkan canının %28'i kadar olur", { Shield: 0.28 }], ["Sürerken canının %12'si yerine gelir", { Yenile: 0.12 }], KORU_CABUK, ["Saldırı gücünü %28 artırır", { StatusVal: 0.28 }]],
    ["enerji_patlamasi", "Enerji Patlaması", 30, 36, 22, "nova", 3, { Radius: 6.2 }, "Biriktirdiğin bütün enerjiyi bırakırsın. Çevrende ayakta duran kalmaz.", HASAR, ["Vurduklarını 1,2 saniye sersemletir", { Status: "stun", StatusDur: 1.2 }], CABUK, ["Ardından iki dalga daha yayılır", { Dalga: 0.35 }]],
  ],
  /* ---- Nyrak */
  ninja: [
    ["golge_kesisi", "Gölge Kesisi", 1, 9, 5, "strike", 1.9, { Range: 2.6 }, "Gölge kadar hızlı, tek bir hançer kesiği.", HASAR, ["Ardından ikinci bir kesik gelir", { Iki: 0.5 }], CABUK, ["Canı %70'in üstündeki hedefe %50 fazla vurur", { Dolu: 0.5 }]],
    ["cift_bicak", "Çift Bıçak", 3, 13, 8, "strike", 0.6, { Range: 2.7, Vurus: 4 }, "İki bıçakla art arda dört vuruş.", HASAR, ["Son vuruş hedefi 1 saniye sersemletir", { Son: 1 }], CABUK, ["Vuruşların kritik şansı %15 artar", { KK: 0.15 }]],
    ["shadow_step", "Gölge Adımı", 7, 10, 8, "blink", 1.7, { Range: 9 }, "Hedefin arkasına süzülür ve vurursun.", HASAR, ["Vardıktan sonra 1,5 saniye daha zor vurulursun", { Kac: 0.5 }], CABUK, ["Hedef ölürse hemen yeniden kullanabilirsin", { Oldur: 1 }]],
    ["venom_blade", "Zehirli Hançer", 12, 13, 9, "strike", 0.9, { Range: 2.6, Status: "poison", StatusDur: 6, StatusVal: 0.38 }, "6 saniye boyunca işleyen bir zehir bırakır.", ["Zehir %20 daha sert işler", { g: 1.1, StatusVal: 0.46 }], ["Zehirlenen düşman yavaşlar", { ZYavas: 0.25 }], ["Zehir 3 saniye daha uzun sürer", { StatusDur: 9 }], ["Zehir yakındaki üç düşmana da bulaşır", { Bulas: 3 }]],
    ["gizlen", "Gölgeye Karış", 20, 18, 22, "buff", 0, { Status: "hidden", StatusDur: 7, Pusu: 0.5 }, "7 saniye boyunca görünmezsin, yaratıklar izini kaybeder. Görünmezken ilk vuruşun iki kat ağır iner ve hep kritiktir.", ["İlk vuruşun iki buçuk kat ağır iner", { Pusu: 0.85 }], ["Girerken yavaşlatmayı, zehri ve yanmayı silkelersin", { Hafif: 1 }], KORU_CABUK, ["Görünür olunca 5 saniye kritik şansın %25 artar", { Ardindan: 0.25 }]],
    ["olum_dansi", "Ölüm Dansı", 30, 38, 26, "blink", 0.9, { Range: 10, Vurus: 8 }, "Düşmanların arasında süzülüp sekiz kez vurursun. O sırada sana vurmak çok zordur.", HASAR, ["İki vuruş daha eklenir", { Vurus: 10 }], CABUK, ["Son vuruş iki kat ağır iner", { Son: 2 }]],
  ],
  archer: [
    ["keskin_atis", "Keskin Atış", 1, 10, 5, "bolt", 2.1, { Range: 12.5 }, "Yayı sonuna kadar gerer, tek ve güçlü bir ok atarsın.", HASAR, ["Kritik vurma şansı %20 artar", { KK: 0.2 }], CABUK, ["Kritik vurursa bekleme süresi yarıya iner", { Kisalt: 0.5 }]],
    ["cifte_ok", "Çifte Ok", 3, 12, 7, "bolt", 1.2, { Range: 12, Vurus: 2 }, "Aynı hedefe hızla iki ok atarsın.", HASAR, ["İkinci ok hedefi yavaşlatır", { Yavas2: 0.35 }], CABUK, ["Üçüncü ok eklenir", { Vurus: 3 }]],
    ["hunter_trap", "Avcı Kapanı", 7, 18, 12, "aoe", 1.6, { Range: 11, Radius: 3.4, Status: "stun", StatusDur: 1.5, Delay: 0.6 }, "Hedefin altına kapan atarsın. İçindekiler yaralanır ve 1,5 saniye kıpırdayamaz.", HASAR, ["Kapandan çıkanlar 4 saniye topallar", { Topal: 0.45 }], CABUK, ["Kapanın dişleri zehirlidir, 5 saniye yaralar", { Zehir: 0.24 }]],
    ["catal_ok", "Çoklu Atış", 12, 20, 10, "bolt", 1.6, { Range: 12.5, Sekme: 4 }, "Tek çekişte beş ok, her biri ayrı bir düşmana. Düşman azsa kalanlar hedefe saplanır.", HASAR, ["İki ok daha eklenir", { Sekme: 6 }], CABUK, ["Oklar düşmanları 3 saniye yakar", { Status: "burn", StatusDur: 3, StatusVal: 0.18 }]],
    ["piercing_arrow", "Delici Ok", 20, 22, 12, "bolt", 2.7, { Range: 14, Del: 0.7 }, "Hedefin savunmasının çoğunu aşar, yolundakileri de deler.", HASAR, ["Savunmayı bütünüyle aşar", { Del: 1 }], CABUK, ["Hedefin savunması 5 saniye %25 düşer", { Kir: 0.25 }]],
    ["olumcul_nisan", "Ölümcül Nişan", 30, 34, 22, "bolt", 2.9, { Range: 15, KK: 1 }, "Nefesini tutar, kalbe nişan alırsın. Her zaman kritik vurur.", HASAR, ["Canı %35'in altındaki hedefe %60 fazla vurur", { Execute: 0.6 }], CABUK, ["Hedef ölürse kalan bekleme %70 kısalır", { Oldur: 0.7 }]],
  ],
  /* ---- Azrakar */
  rune: [
    ["run_kesisi", "Rün Kesişi", 1, 9, 5, "strike", 2, { Range: 2.8 }, "Kılıcındaki rün, değdiği yerde patlar.", HASAR, ["Hedef 3 saniye yanar", { Status: "burn", StatusDur: 3, StatusVal: 0.25 }], CABUK, ["Rünün patlaması çevredekileri de yaralar", { Sicra: 0.6 }]],
    ["zirh_sokumu", "Zırh Sökümü", 3, 13, 8, "strike", 1.5, { Range: 2.8, Kir: 0.25 }, "Hedefin savunmasını 5 saniye %25 düşürür.", ["Savunmayı %35 düşürür", { Kir: 0.35 }], ["Yakındaki üç düşmana da bulaşır", { Bulas: 3 }], CABUK, ["Zırhı sökülmüş hedefe %18 fazla vurursun", { KFazla: 0.18 }]],
    ["runlu_kilic", "Rünlü Kılıç", 7, 18, 26, "buff", 0, { Status: "warcry", StatusDur: 12, StatusVal: 0.2 }, "12 saniye boyunca kılıcın büyüyle yanar, saldırın %20 artar.", ["Saldırı gücünü %28 artırır", { StatusVal: 0.28 }], ["Vuruşların dörtte birinde rün çakar, hedefi bir kez daha yaralar", { Cak: 0.25 }], ["4 saniye daha uzun sürer", { StatusDur: 16 }], ["Sürerken %20 daha hızlı vurursun", { Hiz: 0.2 }]],
    ["karanlik_hamle", "Karanlık Hamle", 12, 16, 10, "blink", 1.8, { Range: 9 }, "Karanlığın içinden geçer, hedefin arkasında belirip vurursun.", HASAR, ["Çıktığın yerde karanlık patlar", { Carp: 0.8 }], CABUK, ["Hedef ölürse hemen yeniden kullanabilirsin", { Oldur: 1 }]],
    ["ruh_emen", "Ruh Emen", 20, 24, 14, "nova", 1.9, { Radius: 4, Leech: 0.12 }, "Çevrendekilerin ruhunu çekersin. Verdiğin hasarın %12'si sana can olur.", HASAR, ["Çektiğin can %20 olur", { Leech: 0.2 }], CABUK, ["Vurduğun her düşman için canının %3'ü kadar kalkan kazanırsın", { RKalkan: 0.03 }]],
    ["run_kiyameti", "Rün Kıyameti", 30, 38, 24, "nova", 0.85, { Radius: 5.2, Vurus: 5 }, "Gökten rünlü kılıçlar iner, çevrende beş kez yere saplanır.", HASAR, ["Vurduklarının savunması 5 saniye %20 düşer", { Kir: 0.2 }], CABUK, ["Son kılıç iki kat ağır iner ve sersemletir", { Son: 2 }]],
  ],
  mage: [
    ["kara_alev", "Kara Alev", 1, 12, 5, "bolt", 2.1, { Range: 10 }, "Karanlıkla beslenen bir alev topu.", HASAR, ["Hedef 3 saniye yanar", { Status: "burn", StatusDur: 3, StatusVal: 0.25 }], CABUK, ["Çarpınca patlar, çevredekiler de yaralanır", { Radius: 2.8 }]],
    ["golge_mizragi", "Gölge Mızrağı", 3, 14, 7, "bolt", 1.9, { Range: 11, Status: "slow", StatusDur: 3, StatusVal: 0.45 }, "Hedefi yaralar ve 3 saniye yavaşlatır.", HASAR, ["Daha çok ve daha uzun yavaşlatır", { StatusVal: 0.6, StatusDur: 4.5 }], CABUK, ["Hedefi 1,5 saniye olduğu yere çiviler", { Dondur: 1.5 }]],
    ["ruh_zinciri", "Ruh Zinciri", 7, 18, 9, "strike", 1.8, { Range: 10.5, Sekme: 3 }, "Karanlık bir zincir, hedeften yakındaki üç düşmana daha atlar.", HASAR, ["İki düşmana daha atlar", { Sekme: 5 }], CABUK, ["Atladıkça zayıflamaz, sonuncuyu sersemletir", { Tam: 1 }]],
    ["alev_cemberi", "Cehennem Halkası", 12, 24, 13, "aoe", 1.7, { Range: 10.5, Radius: 4, Status: "burn", StatusDur: 4, StatusVal: 0.25, Delay: 0.45 }, "Hedefin çevresinde bir alev halkası yükselir, içindekiler yanar.", HASAR, ["Yanma 3 saniye uzar", { StatusDur: 7 }], CABUK, ["Halka üç saniye sönmez, içinde kalana vurmayı sürdürür", { Surekli: 3 }]],
    ["karanlik_kalkan", "Karanlık Kalkan", 20, 22, 24, "buff", 0, { StatusDur: 8, Shield: 0.25 }, "Canının %25'i kadar hasarı karanlık üstlenir.", ["Canının %32'si kadar tutar", { Shield: 0.32 }], ["Sana vuranlar yavaşlar", { Yavas: 1 }], KORU_CABUK, ["Kırılınca ya da süresi bitince çevrene patlar", { Patla: 2 }]],
    ["kara_gunes", "Kara Güneş", 30, 36, 22, "aoe", 3.6, { Range: 11, Radius: 4.6, Status: "burn", StatusDur: 5, StatusVal: 0.3, Delay: 0.95 }, "Gökte kara bir güneş açılır ve düşer. İndiği yer yanar.", HASAR, ["Altında kalanları 1 saniye sersemletir", { Dondur: 1 }], CABUK, ["Ardından iki küçük güneş daha düşer", { Kucuk: 2 }]],
  ],
  /* ---- Elyndra */
  ejder: [
    ["ejder_alevi", "Ejder Nefesi", 1, 12, 5, "bolt", 2, { Range: 9.5 }, "Asandaki ejder hedefe alev üfler.", HASAR, ["Hedef 3 saniye yanar", { Status: "burn", StatusDur: 3, StatusVal: 0.25 }], CABUK, ["Alev çarpınca yayılır, çevredekiler de yaralanır", { Radius: 2.8 }]],
    ["ejder_pencesi", "Ejder Pençesi", 3, 14, 7, "aoe", 1.7, { Range: 9.5, Radius: 2.6, Delay: 0.35 }, "Gökten dev bir pençe iner, hedefin çevresini parçalar.", HASAR, ["Savunmayı 5 saniye %20 düşürür", { Kir: 0.2 }], CABUK, ["Ardından ikinci pençe iner", { Yine: 0.55 }]],
    ["ejder_gozu", "Ejder Gözü", 7, 18, 26, "buff", 0, { StatusDur: 12, NKrit: 0.12, NGuc: 0.2 }, "12 saniye boyunca sen ve grubun daha sık kritik vurur: şans +%12, güç +%20.", ["Kritik şansı %18 artar", { NKrit: 0.18 }], ["Kritik gücü %45 artar", { NGuc: 0.45 }], ["4 saniye daha uzun sürer", { StatusDur: 16 }], ["Kritik vuruşların hedefi yakar", { NYak: 0.2 }]],
    ["ejder_pulu", "Ejder Pulu", 12, 20, 24, "buff", 0, { StatusDur: 10, YKoru: 0.3, Yansit: 0.25 }, "10 saniye boyunca yakın dövüşten %30 az hasar alır, gelen darbenin %25'ini vurana geri yollarsın.", ["Darbenin %40'ını geri yollar", { Yansit: 0.4 }], ["Yakın dövüş hasarını %42 azaltır", { YKoru: 0.42 }], KORU_CABUK, ["Geri yolladığın darbe çevrene de yayılır", { YYay: 1 }]],
    ["kanat_vurusu", "Kanat Vuruşu", 20, 24, 13, "nova", 1.9, { Radius: 4.8, Status: "slow", StatusDur: 3, StatusVal: 0.45 }, "Ejder kanatları çevrene açılır. Vurduklarını savurur ve yavaşlatır.", HASAR, ["Vurduklarını 1 saniye sersemletir", { Dondur: 1 }], CABUK, ["Kanatlar ikinci kez çırpar", { Yine: 0.6 }]],
    ["kadim_ejder", "Kadim Ejder", 30, 40, 24, "aoe", 1.1, { Range: 11, Radius: 4.6, Vurus: 4, Delay: 0.8, Status: "burn", StatusDur: 4, StatusVal: 0.22 }, "Kadim bir ejderin ruhu düşmanların üstünden geçer, dört kez alev yağdırır.", HASAR, ["Yanma 3 saniye uzar", { StatusDur: 7 }], CABUK, ["Ejder geri döner, iki kez daha üfler", { Vurus: 6 }]],
  ],
  shaman: [
    ["simsek_oku", "Şimşek Oku", 1, 11, 5, "strike", 1.9, { Range: 10 }, "Hedefine tek bir şimşek indirirsin.", HASAR, ["Hedefi 2,5 saniye yavaşlatır", { Status: "slow", StatusDur: 2.5, StatusVal: 0.35 }], CABUK, ["Yakındaki bir düşmana daha atlar", { Sekme: 1 }]],
    ["healing_wave", "Yaşam Işığı", 3, 20, 12, "heal", 2.3, { Radius: 8 }, "Sen ve yanındakiler iyileşir.", ["%10 daha çok iyileştirir", { g: 1.1 }], ["5 saniye boyunca iyileştirmeyi sürdürür", { Devam: 5 }], CABUK, ["Canının %12'si kadar kalkan da bırakır", { Shield: 0.12, StatusDur: 6 }]],
    ["arinma", "Arınma", 7, 18, 16, "buff", 0, { StatusDur: 7, Shield: 0.15 }, "Zehri, yanmayı, yavaşlatmayı siler ve canının %15'i kadar kalkan bırakır. Grubuna da işler.", ["Kalkan canının %22'si kadar olur", { Shield: 0.22 }], ["5 saniye boyunca sersemlemez, yavaşlamazsın", { Saglam: 5 }], KORU_CABUK, ["Canının %10'u da yerine gelir", { Yenile: 0.1 }]],
    ["ruzgar_kutsamasi", "Rüzgâr Kutsaması", 12, 20, 26, "buff", 0, { StatusDur: 12, Kosu: 0.2, Hiz: 0.15, Dolum: 0.2 }, "12 saniye boyunca %20 hızlı koşar, %15 hızlı vurursun; becerilerin %20 çabuk dolar.", ["Becerilerin %30 çabuk dolar", { Dolum: 0.3 }], ["%25 hızlı vurursun", { Hiz: 0.25 }], ["4 saniye daha uzun sürer", { StatusDur: 16 }], ["Sürerken manan da dolar", { MYen: 0.3 }]],
    ["simsek_zinciri", "Şimşek Zinciri", 20, 22, 10, "strike", 2, { Range: 10.5, Sekme: 3 }, "Şimşek, hedeften yakındaki üç düşmana daha atlar.", HASAR, ["İki düşmana daha atlar", { Sekme: 5 }], CABUK, ["Atladıkça zayıflamaz, sonuncuyu sersemletir", { Tam: 1 }]],
    ["gok_gazabi", "Gök Gazabı", 30, 42, 26, "aoe", 0.95, { Range: 11, Radius: 2.6, Sekme: 6, Delay: 0.4 }, "Fırtına toplanır, düşmanların üstüne yedi şimşek iner.", HASAR, ["Üç şimşek daha iner", { Sekme: 9 }], CABUK, ["Son şimşek iki kat ağır iner, çevresini sersemletir", { Son: 2 }]],
  ],
};
/* Pasifler: kademe başına [saldırı, savunma, can, alınan hasar, kritik, kritik gücü, saldırı hızı, kaçınma, iyileştirme, mana, mana yenilenmesi, element direnci, alan, süren hasar, menzil] */
export const PASIF_TAVAN = 20;
export const PASIF = {
  warrior: [["Silah Ustalığı", "falchion", { atk: 0.011 }, "Saldırı +%1,1"], ["Çevik Bilek", "ruzgar_adimi", { hiz: 0.008, kg: 0.008 }, "Saldırı hızı +%0,8, kritik gücü +%0,8"], ["Fiziksel Güç", "ruh_alp", { hp: 0.018, def: 0.01 }, "Can +%1,8, savunma +%1"]],
  zihin: [["İç Enerji", "ic_guc", { atk: 0.011, mp: 0.01 }, "Saldırı +%1,1, mana +%1"], ["İrade", "armor", { def: 0.018, az: 0.003 }, "Savunma +%1,8, alınan hasar −%0,3"], ["Geniş Kesik", "ruh_alp", { hp: 0.012, alan: 0.006, kg: 0.01 }, "Can +%1,2, alan +%0,6, kritik gücü +%1"]],
  ninja: [["Saldırı Hızı", "ruh_cevik", { hiz: 0.01, atk: 0.005 }, "Saldırı hızı +%1, saldırı +%0,5"], ["Kaçınma", "leap", { kac: 0.005, hp: 0.012 }, "Kaçınma +%0,5, can +%1,2"], ["Kritik Şansı", "ruh_avci", { krit: 0.005, kg: 0.014 }, "Kritik şansı +%0,5, kritik gücü +%1,4"]],
  archer: [["Kritik Şansı", "ruh_avci", { krit: 0.006, kg: 0.008 }, "Kritik şansı +%0,6, kritik gücü +%0,8"], ["Menzil", "pusula", { men: 0.01, atk: 0.008 }, "Menzil +%1, saldırı +%0,8"], ["Saldırı Hızı", "ruzgar_adimi", { hiz: 0.01, hp: 0.008 }, "Saldırı hızı +%1, can +%0,8"]],
  rune: [["Rün Bilgisi", "runlu_kilic", { atk: 0.011 }, "Saldırı +%1,1"], ["Ruh Bağı", "ruh_kaya", { hp: 0.015, diren: 0.008 }, "Can +%1,5, element direnci +%0,8"], ["Kan Rünü", "ruh_avci", { krit: 0.005, kg: 0.012 }, "Kritik şansı +%0,5, kritik gücü +%1,2"]],
  mage: [["Kara Büyü", "staff", { atk: 0.012 }, "Saldırı +%1,2"], ["Mana Yenilenmesi", "potion_mp", { mp: 0.02, my: 0.05, hp: 0.012 }, "Mana +%2, yenilenmesi +%5, can +%1,2"], ["Ateş Ustalığı", "simya", { dot: 0.03, kg: 0.014, alan: 0.005, diren: 0.008 }, "Yanma +%3, kritik gücü +%1,4, element direnci +%0,8"]],
  ejder: [["Ejder Kanı", "ejder_alevi", { atk: 0.012 }, "Saldırı +%1,2"], ["Pul", "ejder_pulu", { def: 0.014, hp: 0.012, az: 0.002 }, "Savunma +%1,4, can +%1,2, alınan hasar −%0,2"], ["Keskin Göz", "ejder_gozu", { krit: 0.005, kg: 0.012 }, "Kritik şansı +%0,5, kritik gücü +%1,2"]],
  shaman: [["İyileştirme Gücü", "spring", { heal: 0.025, hp: 0.012 }, "İyileştirme +%2,5, can +%1,2"], ["Şimşek Ustalığı", "simsek_zinciri", { mp: 0.02, my: 0.025, atk: 0.012 }, "Mana +%2, saldırı +%1,2"], ["Büyü Direnci", "ruh_kaya", { diren: 0.015, def: 0.013, az: 0.002 }, "Element direnci +%1,5, savunma +%1,3"]],
};
export const UZMANLIK = { warrior: "Yakın dövüş ve fiziksel baskı", zihin: "İç enerji, alan hasarı ve savunma", ninja: "Çift bıçak, gizlenme ve zehir", archer: "Yay, tuzak ve hedef kontrolü", rune: "Büyülü silah ve savunma kırma", mage: "Kara büyü, ateş ve alan hasarı", ejder: "Ejderha gücü, kritik ve yansıtma", shaman: "Grup iyileştirme, arındırma ve şimşek" };
export const KITAP_TAVAN = 21;
/** Beceri seviyesi için gereken puan (birincisi karakter seviyesiyle açılır) ve karakter seviyesi */
export const ucret = (r) => (r === SV_TAVAN ? 2 : 1);
export const kademeSv = (sv, r) => sv + [0, 0, 5, 8, 12, 15, 18, 22, 26, 30, 35][r];
/** Beceri seviyesinde gelen özelliğin yazısı */
export const seviyeYazi = (b, r) => { const i = OZEL_SV.indexOf(r); return r === 1 ? "Beceri açılır" : i >= 0 ? b.k[i][0] : b.guc ? (b.tur === "heal" ? "İyileştirmesi %3 artar" : "Hasarı %3 artar") : "Bekleme süresi %2 kısalır"; };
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
  guclu_darbe: "sancak_andi", kilic_dansi: "celik_firtina", war_cry: "cry", hunter_trap: "trap",
  alev_cemberi: "power_fire",
  piercing_arrow: "delici_ok", olumcul_nisan: "heart_shot",
  golge_kesisi: "step", cift_bicak: "bin_kesik", shadow_step: "golge_ikizi", venom_blade: "venom", gizlen: "smoke", olum_dansi: "bicak_dansi",
  healing_wave: "heal", kadim_ejder: "kadim_ejder2",
};

/* ================================================================ Kademeler ve puan */
const bosYt = () => ({ v: 3, k: [1, 1, 1, 1, 1, 1], p: [0, 0, 0], b: 0, o: 1 });
export const yt = (c) => (c.Ek.yt ??= bosYt());
export const toplamPuan = (c) => c.Level - 1 + yt(c).b;
export const harcanan = (y) => y.k.reduce((a, r) => a + r - 1 + (r === SV_TAVAN ? 1 : 0), 0) + y.p.reduce((a, b) => a + b, 0);
export const bosPuan = (c) => toplamPuan(c) - harcanan(yt(c));
/** Kademesi yükseltilebilir mi: "" evet, değilse nedeni */
export const engel = (c, i) => {
  const y = yt(c), r = y.k[i] + 1, b = HEPSI[SIRA[c.Class.Id][i]];
  return c.Level < b.sv ? `${b.sv}. seviyede açılır` : r > SV_TAVAN ? "Ustalaştın" : c.Level < kademeSv(b.sv, r) ? `${kademeSv(b.sv, r)}. seviyede` : bosPuan(c) < ucret(r) ? `${ucret(r)} puan gerekiyor` : "";
};
export const pasifEngel = (c, i) => { const r = yt(c).p[i] + 1; return r > PASIF_TAVAN ? "En üst" : c.Level < pasifSv(r) ? `${pasifSv(r)}. seviyede` : bosPuan(c) < 1 ? "1 puan gerekiyor" : ""; };
/** Önerilen dağılım: en geride kalana verir */
export const dagit = (c) => {
  let n = 0;
  for (let t = 0; t < 400; t++) {
    const y = yt(c), l = [];
    for (let i = 0; i < 6; i++) if (!engel(c, i)) l.push([(y.k[i] - 1) / 9 + i * 0.012, "k", i]);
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
  /* 2.x kaydında beş kademe vardı: aynı puanla alınan seviyeye çıkar */
  y.k = y.k.map((_, i) => (o.v === 3 ? tam(o.k?.[i], 1, SV_TAVAN) : [1, 1, 2, 4, 7, 10][tam(o.k?.[i], 1, 5)]));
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
  if (o.yt) {
    c.Ek.yt = oku(o.yt, c.Level);
    if (o.yt.v !== 3 && c.Level > 1) c.$yol3 = true; // 2.x kahramanı: yeni adını ve yolunu bir kez okur
  } else {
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
    const n = OZEL_SV.indexOf(i), { g, cd, ...o } = n >= 0 ? b.k[n][1] : b.guc ? { g: ARA.g } : { cd: ARA.cd };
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
const DENGE = { warrior: [1.22, 1.12, 1.15, 1.06, 1.09, 1.08], zihin: [1.19, 1.19, 1.07, 1.3, 1.24, 1.23], ninja: [0.77, 0.76, 0.81, 0.82, 0.86, 0.8], archer: [1.04, 0.93, 0.88, 0.95, 0.96, 0.86], rune: [1.02, 1.22, 0.97, 0.81, 0.79, 0.76], mage: [1.24, 0.91, 0.82, 0.88, 0.87, 0.81], ejder: [0.98, 1.12, 0.84, 0.85, 0.8, 0.75], shaman: [1.31, 1.66, 1.17, 1.1, 1.17, 1.14] };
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
    if (i >= 0) this.Toast(p, `${HEPSI[l[i]].ad} beceri seviyesi ${y.k[i]}`, 1);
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
/* Gelişim yolu değişince puanlar geri gelir, ikinci ekipman yeni yolunkine döner */
const yolDegis = KOMUT.sinif;
KOMUT.sinif = function (p, k) {
  const once = p.C.Class;
  yolDegis.call(this, p, k);
  const c = p.C;
  if (c.Class === once) return;
  c.Ek.yt = { ...bosYt(), b: yt(c).b };
  dagit(c);
  const son = "_ikinci_" + once.Id;
  for (const s of [...c.Equip, ...c.Bag]) if (s?.Def.Id.split("~")[0].endsWith(son)) s.Def = this.Data.Item(s.Def.Id.replace(son, "_ikinci_" + c.Class.Id)) ?? s.Def;
  p.RefreshStats();
  p.Hp = p.MaxHp;
  p.Mp = p.MaxMp;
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
const nisan = (w, p, s) => (p.$nisan = { k: s.NKrit, g: s.NGuc, c: s.NCan ?? 0, y: s.NYak ?? 0, t: w.Time + s.StatusDur });
/** Düşmanları bir noktaya çeker; bosslar yerinden oynamaz */
const cek = (w, p, y, r, bek = 0.1) => { for (let i = 0; i < 5; i++) sonra(w, bek + i * 0.08, () => { for (const m of dusmanlar(w, p, y, r)) if (m instanceof E.Monster && !m.Def.Boss && m.Def.Speed > 0) { const u = uz(m.Pos, y); if (u > 0.9) m.Pos = w.Zone.Resolve(V(m.Pos.X + ((y.X - m.Pos.X) / u) * 0.45, m.Pos.Z + ((y.Z - m.Pos.Z) / u) * 0.45), m.Def.Radius); } }); };
/** Düşmanları bir noktadan dışarı savurur */
const savur = (w, p, y, r, yol) => { for (let i = 0; i < 4; i++) sonra(w, i * 0.05, () => { for (const m of dusmanlar(w, p, y, r + yol)) if (m instanceof E.Monster && !m.Def.Boss && m.Def.Speed > 0) { const u = uz(m.Pos, y) || 1; m.Pos = w.Zone.Resolve(V(m.Pos.X + ((m.Pos.X - y.X) / u) * (yol / 4), m.Pos.Z + ((m.Pos.Z - y.Z) / u) * (yol / 4)), m.Def.Radius); } }); };
/** Atılma becerileri: varınca çevreye vurur, hedefi sersemletir */
const carpma = (w, p, s, h, ad) => {
  if (s.Carp) alan(w, p, s, 0.2, s.Power * s.Carp, () => p.Pos, 3.4, { Id: ad + "2", Type: "nova" });
  if (s.Dondur) sonra(w, 0.16, () => sag(w, p) && sersem(w, p, h, s.Dondur));
};
/** Hedeften hedefe atlayan vuruş */
const zincir = (w, p, s, h, ilk = 0) => {
  const vuran = new Set([h.Id]), k = kopya(s, { Radius: 0 });
  let son = h.Pos.$c();
  if (!ilk) goster(w, p, s, 0, p.Pos, h.Pos);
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
};
const YAP = {
  /* ---- Savaşçı */
  kilic_dansi(w, p, s) {
    for (let i = 1; i < s.Vurus; i++) {
      alan(w, p, s, 0.25 + i * 0.21, s.Power * (i === s.Vurus - 1 ? 1.6 : 1), () => p.Pos, s.Radius);
      sonra(w, i * 0.21, () => sag(w, p) && !p.Stunned && (p.Play(2, w.Time + 0.3), goster(w, p, s, i, p.Pos)));
    }
  },
  yarma: (w, p, s, h) => carpma(w, p, s, h, "yarma"),
  kan_ofkesi(w, p, s) { nisan(w, p, s); p.$hizli = { o: s.Hiz, k: s.Kosu ?? 0, c: 0, t: w.Time + s.StatusDur }; },
  /* ---- Varkhan, zihinsel */
  enerji_kilici: (w, p, s, h) => s.Delis && del(w, p, s, h, s.Delis),
  uc_yarik(w, p, s, h) {
    const l = dusmanlar(w, p, h.Pos, 8).filter((m) => m !== h && uz(m.Pos, p.Pos) < 12).slice(0, s.Sekme);
    l.forEach((m, i) => at(w, p, s, m, s.Power * 0.85, 0.25 + 0.05 * i, "uc_yarik"));
    for (let i = l.length; i < s.Sekme; i++) at(w, p, s, h, s.Power * 0.28, 0.32 + 0.09 * i, "uc_yarik");
  },
  demir_irade(w, p, s) { koru(w, p, s, s.Koru); if (s.Saglam) p.$saglam = w.Time + s.StatusDur; },
  agir_hava(w, p, s, h) {
    const y = h.Pos.$c();
    if (s.Cek) cek(w, p, y, s.Radius + 1.6, 0.12);
    if (s.Dondur) sonra(w, s.Delay + 0.05, () => sag(w, p) && dusmanlar(w, p, y, s.Radius).forEach((m) => sersem(w, p, m, s.Dondur)));
  },
  ic_guc(w, p, s) { if (s.Yenile) yenile(w, p, s.Yenile, s.StatusDur); },
  enerji_patlamasi(w, p, s) { if (s.Dalga) for (let i = 1; i < 3; i++) alan(w, p, s, 0.25 + i * 0.5, s.Power * s.Dalga, () => p.Pos, s.Radius * (1 + 0.12 * i), { Id: "enerji_patlamasi2" }); },
  war_cry(w, p, s) { if (s.Yenile) yenile(w, p, s.Yenile, s.StatusDur); if (s.NKrit) nisan(w, p, s); },
  yer_yaran(w, p, s) { if (s.Sarsinti) { const y = p.Pos.$c(); alan(w, p, s, 0.95, s.Power * s.Sarsinti, y, s.Radius * 1.2, { Id: "yer_yaran2" }); } },
  /* ---- Azrakar, kara büyü */
  golge_mizragi: (w, p, s, h) => s.Dondur && sonra(w, 0.3 + uz(p.Pos, h.Pos) / 19, () => sag(w, p) && sersem(w, p, h, s.Dondur)),
  ruh_zinciri: (w, p, s, h) => zincir(w, p, s, h),
  simsek_zinciri: (w, p, s, h) => zincir(w, p, s, h),
  alev_cemberi(w, p, s, h) { if (s.Surekli) { const y = h.Pos.$c(); for (let i = 1; i <= 3; i++) alan(w, p, s, 0.45 + i, s.Power * 0.32, y, s.Radius, { Id: "alev_cemberi2" }); } },
  karanlik_kalkan(w, p, s) {
    const k = p.Get(5);
    if (k && s.Yavas) k.Mark = true;
    if (s.Patla) p.$patla = { s, t: w.Time + s.StatusDur };
  },
  kara_gunes(w, p, s, h) {
    const y = h.Pos.$c();
    if (s.Dondur) sonra(w, s.Delay + 0.06, () => sag(w, p) && dusmanlar(w, p, y, s.Radius).forEach((m) => sersem(w, p, m, s.Dondur)));
    for (let i = 0; i < (s.Kucuk ?? 0); i++) {
      const a = w.rng.Range(0, 6.283), q = V(y.X + Math.cos(a + i * 3.14) * 3, y.Z + Math.sin(a + i * 3.14) * 3), t = s.Delay + 0.55 + i * 0.4;
      sonra(w, t - 0.6, () => sag(w, p) && w.Emit(olay({ T: "bcr", S: "kara_gunes", Src: p.Id, N: 1, X: q.X, Z: q.Z, X2: q.X, Z2: q.Z, R: 3, Dur: 0.6 })));
      alan(w, p, s, t, s.Power * 0.4, q, s.Radius * 0.66, { Id: "kara_alev" });
    }
  },
  /* ---- Nyrak, uzak dövüş */
  cifte_ok: (w, p, s, h) => { for (let i = 1; i < s.Vurus; i++) at(w, p, s, h, s.Power, 0.25 + i * 0.15, null, s.Yavas2 && i === 1 ? { Status: "slow", StatusDur: 2, StatusVal: s.Yavas2 } : {}); },
  catal_ok(w, p, s, h) {
    const l = dusmanlar(w, p, h.Pos, 8.5).filter((m) => m !== h && uz(m.Pos, p.Pos) < 15).slice(0, s.Sekme);
    l.forEach((m, i) => at(w, p, s, m, s.Power * 0.8, 0.25 + 0.02 * i, "cifte_ok"));
    for (let i = l.length; i < s.Sekme; i++) at(w, p, s, h, s.Power * 0.2, 0.3 + 0.05 * i, "cifte_ok");
  },
  piercing_arrow: (w, p, s, h) => del(w, p, s, h, 0.45),
  hunter_trap(w, p, s, h) {
    const y = h.Pos.$c();
    if (s.Topal || s.Zehir) sonra(w, s.Delay + 0.06, () => sag(w, p) && dusmanlar(w, p, y, s.Radius).forEach((m) => {
      if (s.Topal) w.AddStatus(m, 1, s.StatusDur + 4, m.Def?.Boss || !(m instanceof E.Monster) ? s.Topal * 0.5 : s.Topal, p.Id, false);
      if (s.Zehir) w.AddStatus(m, 2, 5, Math.max(1, p.Stats.Atk * s.Zehir * p.Stats.Dot * (m instanceof E.Monster ? 1 : 0.5)), p.Id, false);
    }));
  },
  /* ---- Nyrak, yakın dövüş */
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
  gizlen(w, p, s) {
    p.$pusu = { g: s.Pusu, a: s.Ardindan ?? 0, t: w.Time + s.StatusDur + 0.6 };
    if (s.Hafif) for (const x of [...p.Statuses.a]) if (x.Kind === 1 || x.Kind === 2) p.Statuses.Remove(x);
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
  /* ---- Azrakar, büyülü silah */
  run_kesisi: (w, p, s, h) => s.Sicra && alan(w, p, s, 0.34, s.Power * s.Sicra, () => h.Pos, 3, { Id: "run_kesisi2" }),
  zirh_sokumu(w, p, s, h) {
    if (s.Bulas) sonra(w, 0.3, () => { if (sag(w, p)) for (const m of dusmanlar(w, p, h.Pos, 5).filter((x) => x !== h).slice(0, s.Bulas)) goster(w, p, s, 1, h.Pos, m.Pos), (m.$kirik = { d: s.Kir, f: s.KFazla ?? 0, t: w.Time + 5 }); });
  },
  runlu_kilic(w, p, s) {
    if (s.Cak) p.$cak = { o: s.Cak, t: w.Time + s.StatusDur };
    if (s.Hiz) p.$hizli = { o: s.Hiz, k: 0, c: 0, t: w.Time + s.StatusDur };
  },
  karanlik_hamle: (w, p, s, h) => carpma(w, p, s, h, "karanlik_hamle"),
  ruh_emen(w, p, s) {
    if (s.RKalkan) sonra(w, 0.32, () => { const n = sag(w, p) ? Math.min(8, dusmanlar(w, p, p.Pos, s.Radius * p.Stats.Area).length) : 0; if (n) w.AddStatus(p, 5, 7, p.MaxHp * s.RKalkan * n, p.Id, false); });
    dusmanlar(w, p, p.Pos, s.Radius).slice(0, 6).forEach((m, i) => goster(w, p, s, i + 1, m.Pos, p.Pos));
  },
  run_kiyameti(w, p, s) {
    for (let i = 1; i < s.Vurus; i++) {
      const son = i === s.Vurus - 1, t = 0.25 + i * 0.34;
      sonra(w, t - 0.26, () => sag(w, p) && goster(w, p, s, son ? 9 : i, p.Pos));
      alan(w, p, s, t, s.Power * (son ? s.Son ?? 1 : 1), () => p.Pos, s.Radius, { Id: "run_kiyameti2" });
      if (son && s.Son) sonra(w, t + 0.05, () => sag(w, p) && dusmanlar(w, p, p.Pos, s.Radius).forEach((m) => sersem(w, p, m, 1.4)));
    }
  },
  /* ---- Elyndra, ejderha gücü */
  ejder_pencesi: (w, p, s, h) => { if (s.Yine) { const y = h.Pos.$c(); sonra(w, 0.62, () => sag(w, p) && goster(w, p, s, 1, p.Pos, y)); alan(w, p, s, 0.95, s.Power * s.Yine, y, s.Radius * 1.15); } },
  ejder_gozu: (w, p, s) => nisan(w, p, s),
  ejder_pulu: (w, p, s) => (p.$pul = { k: s.YKoru, y: s.Yansit, c: s.YYay ?? 0, t: w.Time + s.StatusDur }),
  kanat_vurusu(w, p, s) {
    const it = (sn) => sonra(w, sn, () => sag(w, p) && savur(w, p, p.Pos, s.Radius, 1.9));
    it(0.27);
    if (s.Dondur) sonra(w, 0.45, () => sag(w, p) && dusmanlar(w, p, p.Pos, s.Radius + 2).forEach((m) => sersem(w, p, m, s.Dondur)));
    if (s.Yine) sonra(w, 0.55, () => sag(w, p) && (p.Play(3, w.Time + 0.5), goster(w, p, s, 1, p.Pos))), alan(w, p, s, 0.85, s.Power * s.Yine, () => p.Pos, s.Radius * 1.15), it(0.88);
  },
  kadim_ejder(w, p, s, h) { const y = h.Pos.$c(); for (let i = 1; i < s.Vurus; i++) alan(w, p, s, s.Delay + i * (i < 4 ? 0.3 : 0.36) + (i >= 4 ? 0.35 : 0), s.Power, y, s.Radius, { Id: "kadim_ejder2" }); },
  /* ---- Elyndra, iyileştirme gücü */
  simsek_oku: (w, p, s, h) => { goster(w, p, s, 0, p.Pos, h.Pos); if (s.Sekme) zincir(w, p, s, h, 1); },
  arinma(w, p, s) {
    for (const x of [...p.Statuses.a]) if (x.Kind <= 2) p.Statuses.Remove(x);
    if (s.Saglam) p.$saglam = w.Time + s.Saglam;
    if (s.Yenile) w.HealPlayer(p, Math.trunc(p.MaxHp * s.Yenile));
    for (const m of w.monsters.a) if (m.$er && !m.Dead && m.Def.Faction === p.Side && uz(m.Pos, p.Pos) < 11) m.Statuses.Clear(), (m.Hp = Math.min(m.MaxHp, m.Hp + Math.round(m.MaxHp * 0.1)));
  },
  ruzgar_kutsamasi(w, p, s) {
    p.$hizli = { o: s.Hiz, k: s.Kosu, c: 0, t: w.Time + s.StatusDur };
    p.$dolum = { o: s.Dolum, m: s.MYen ?? 0, t: w.Time + s.StatusDur };
  },
  gok_gazabi(w, p, s, h) {
    const y = h.Pos.$c(), n = s.Sekme;
    for (let i = 0; i < n; i++) {
      let q = y;
      const t = 0.62 + i * 0.2, son = i === n - 1;
      sonra(w, t - 0.16, () => { const l = dusmanlar(w, p, y, 5.6), a = w.rng.Range(0, 6.283), r = w.rng.Range(0.8, 4.2); q = l.length ? l[i % l.length].Pos.$c() : V(y.X + Math.cos(a) * r, y.Z + Math.sin(a) * r); goster(w, p, s, son ? 9 : i + 1, q); });
      alan(w, p, s, t, s.Power * 0.8 * (son ? s.Son ?? 1 : 1), () => q, s.Radius, { Id: "gok_gazabi2" });
      if (son && s.Son) sonra(w, t + 0.05, () => sag(w, p) && dusmanlar(w, p, q, s.Radius).forEach((m) => sersem(w, p, m, 1.2)));
    }
  },
  healing_wave(w, p, s) {
    if (s.Devam) yenile(w, p, 0.12, s.Devam);
    for (const m of w.monsters.a) if (m.$er && !m.Dead && m.Def.Faction === p.Side && uz(m.Pos, p.Pos) < s.Radius) m.Hp = Math.min(m.MaxHp, m.Hp + Math.round(m.MaxHp * 0.18));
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
/* Gölgeye Karış: izini kaybeden yaratık yuvasına dönüp iyileşmez, bir süre olduğu yerde aranır */
yontem(E.World, "Vanish", function (eski, p, s) {
  const l = this.monsters.a.filter((m) => !m.Dead && (m.Target === p.Id || m.Threat.ContainsKey(p.Id)));
  eski(p, s);
  for (const m of l) if (!m.Threat.Count || !this.PickTarget(m)) m.$iz = this.Time + s.StatusDur + 1.5;
});
yontem(E.World, "StepMonster", function (eski, m) {
  if (!(m.$iz > this.Time) || m.State === 6 || m.Dead || m.Def.Behavior >= 6) return eski(m);
  if (m.Threat.Count && this.PickTarget(m)) return (m.$iz = 0), eski(m); // işleyen zehir izi ele vermez
  this.StepStatuses(m);
  if (m.Dead) return;
  if (m.Has(0)) return void (m.Anim = 6);
  m.State = 1;
  m.Target = m.Anim = 0;
  m.Yaw += Math.sin(this.Time * 1.7 + m.Id) * 4;
});
/* Rüzgâr Kutsaması: beceriler çabuk dolar */
yontem(E.World, "Spend", function (eski, p, i, s) {
  eski(p, i, s);
  const r = p.$dolum;
  if (r?.t > this.Time && s.Id !== "ruzgar_kutsamasi") p.SkillReady[i] = this.Time + (p.SkillReady[i] - this.Time) * (1 - r.o);
});
/* Karanlık Kalkan'ın patlaması */
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  const g = p.$patla;
  if (g && (p.Dead || this.Time >= g.t || !p.Get(5))) {
    p.$patla = null;
    if (!p.Dead) alan(this, p, g.s, 0.02, g.s.Patla, () => p.Pos, 4.4, { Id: "karanlik_kalkan2", Type: "nova" });
  }
  const r = p.$dolum;
  if (r?.m && r.t > this.Time && !p.Dead && this.Tick % 20 === 5 && p.Mp < p.MaxMp) p.Mp = Math.min(p.MaxMp, p.Mp + (p.MaxMp * r.m) / 12);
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
  if (K?.f) n *= 1 + K.f;
  const P = pusu && p.$pusu?.t > t ? p.$pusu : null; // Gölgeye Karış'tan çıkan ilk vuruş
  if (P) n *= 1 + P.g;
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
  if (P && !P.b) (P.b = true), (P.t = Math.min(P.t, t + 0.05)), P.a && nisan(this, p, { NKrit: P.a, NGuc: 0, StatusDur: 5 });
  if (this.$krit && nis?.y && !h.Dead) this.AddStatus(h, 2, 3, Math.max(1, st.Atk * nis.y * st.Dot * (m ? 1 : 0.5)), p.Id, true);
  const C = p.$cak?.t > t && !this.$cakti ? p.$cak : null;
  if (C && !h.Dead && this.rng.Chance(C.o)) {
    this.$cakti = true;
    this.Emit(olay({ T: "bcr", S: "runlu_kilic", Src: p.Id, N: 1, X: h.Pos.X, Z: h.Pos.Z, X2: h.Pos.X, Z2: h.Pos.Z }));
    try { this.Hit(p, h, 0.55, null, false); } finally { this.$cakti = false; }
  }
  if (this.$krit && nis?.c && !p.Dead && !((p.$nsn ?? 0) > t)) (p.$nsn = t + 0.4), this.HealPlayer(p, Math.trunc(p.MaxHp * nis.c));
  if (!s) return;
  if (s.Kir && !h.Dead) h.$kirik = { d: s.Kir, f: s.KFazla ?? 0, t: t + 5 };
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
const ELEMENT = /^(ay_|bu_|ta_|ha_|kc_|kt_|kv_|lo_|kz_|et_|ss_|kk_|ev_|km_|my_|bt_|gk_|yy_|sc_|crystal_|void_|ash_|ember_|magma_)/;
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
  /* Ejder Pulu: yakından gelen darbe hafifler, bir parçası vurana döner */
  const E_ = p.$pul?.t > t && kim?.Pos && uz(kim.Pos, p.Pos) < 4.2 + (kim.Radius ?? 0.4) ? p.$pul : null;
  if (E_) {
    const geri = Math.max(1, Math.round(n * E_.y));
    n *= 1 - E_.k;
    if (!this.$yansiyor && !p.Dead) {
      this.$yansiyor = true;
      try {
        const l = E_.c ? dusmanlar(this, p, p.Pos, 4.2).slice(0, 5) : [kim];
        for (const m of l) if (!m.Dead) m instanceof E.Monster ? this.DamageMonster(p, m, m === kim ? geri : Math.ceil(geri * 0.5), 0) : this.HurtPlayer(m, Math.ceil(geri * 0.5), p, 0);
        if ((p.$pulT ?? 0) < t) (p.$pulT = t + 0.35), this.Emit(olay({ T: "bcr", S: "ejder_pulu", Src: p.Id, N: 1, X: p.Pos.X, Z: p.Pos.Z, X2: kim.Pos.X, Z2: kim.Pos.Z }));
      } finally { this.$yansiyor = false; }
    }
  }
  n = Math.max(1, Math.round(n));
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
const CAN = { healing_wave: 0.62, demir_irade: 0.72, karanlik_kalkan: 0.75, arinma: 0.7, ejder_pulu: 0.85 };
W.AutoSkill = function (p, h) {
  if (p.Stunned || this.Time < p.AttackReady || this.Time < p.AutoSkillAt) return false;
  const c = p.C, u = uz(h.Pos, p.Pos) - h.Radius, patron = !!h.Def?.Boss, dolu = h.Hp > h.MaxHp * 0.5, can = p.Hp / p.MaxHp, l = [];
  for (const i of yuvaSira) {
    const s = c.SkillAt(this.Data, i);
    if (!s || c.Level < s.Level || this.Time < p.SkillReady[i] || p.Mp < s.Mp + (s.Type === "heal" ? 0 : p.MaxMp * 0.12)) continue;
    const e = CAN[s.Id];
    if (e !== undefined) { if (can < e || (patron && s.Type !== "heal" && can < 0.95)) l.push([10 - e, i]); continue; }
    if (s.Type === "buff" ? u > Math.max(6, c.Class.Range) || (!dolu && !patron) : s.Type === "nova" ? u > s.Radius * 0.7 : u > s.Range) continue;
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
  if (c.$yol3) (c.$yol3 = false), (p.$yol3 = this.Time + 2.5);
  if (c.$ytYeni) (c.$ytYeni = false), (p.$ytHaber = this.Time + 5);
  return p;
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (p.$yol3 && this.Time > p.$yol3) (p.$yol3 = 0), this.Emit(olay({ T: "yl3", S: "", N: 0, OnlyFor: p.Id }));
  if (p.$ytHaber && this.Time > p.$ytHaber) (p.$ytHaber = 0), this.Emit(olay({ T: "ytk", S: "yeni", N: 0, OnlyFor: p.Id }));
});
sar(E.RoomHost, "Must", (eski, t) => t === "ytk" || t === "yl3" || eski(t));
void U; void YOL_SIRA;
