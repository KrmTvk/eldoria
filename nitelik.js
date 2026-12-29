// ELDORIA 3.5.0: on bir ekipman yuvası, beş nadirlik (Sıradan, Nadir, Destansı, Efsanevi, Kadim), altı ekipman grubu, +9 geliştirme.
//   Aynı eşya Sıradan, Nadir ya da Destansı düşer. Kadim, uyandırılmış Efsanevi eşyadır (set.js).
// Efsanevi eşya yalnız en üst seviyenin (100) eşyasıdır: bulunur, saklanır, en üst seviyede kuşanılır.
import { sar, yontem, olay, Text, Btn, KOMUT, AYAR, kademe, yeniKademe } from "./yenilikler.js";
import { KAYNAK } from "./yasam.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;

/* ---------- Nadirlikler: Sıradan, Nadir, Destansı; Efsanevi ayrı eşyadır, Kadim onun uyanmışı ---------- */
export const NITELIK = [
  { no: 0, ek: "", k: 1, kr: 1, fiyat: 1 },
  { no: 1, ek: "~n", k: 1.14, kr: 1.15, fiyat: 2.2 },
  { no: 2, ek: "~d", k: 1.3, kr: 1.3, fiyat: 5 },
];
export const NADIRLIK = ["Sıradan", "Nadir", "Destansı", "Efsanevi", "Kadim"];
const RENK = [["common", "#C9CDD2", "•"], ["rare", "#5AA9FF", "◆"], ["epic", "#B983FF", "◆◆"], ["legendary", "#FFB03A", "◆◆◆"], ["ancient", "#FF6A4A", "◆◆◆◆"]];
/* Şanslar: [sıradan, nadir, destansı]. Yaratığın türü ne kadar güçlüyse eşyası o kadar iyidir. Efsanevi ayrı zardır. */
const SANS = { av: [72, 26, 2], guclu: [56, 38, 6], elit: [22, 58, 20], patron: [6, 62, 32], dunya: [0, 45, 55], olay: [36, 52, 12], pazar: [44, 47, 9] };
export const EFSANE_SV = 70; // bu seviyeden küçük yaratık efsanevi düşürmez
const EFSANE_SANS = { av: 0.0004, guclu: 0.0006, elit: 0.004, patron: 0.035, dunya: 0.06 };

/* ---------- Ekipman grupları ---------- */
export const GRUP = [["Başlangıç", 1, 10], ["Çırak", 10, 25], ["Savaşçı", 25, 40], ["Usta", 40, 60], ["Kadim", 60, 80], ["Efsanevi", 80, 100]];
export const grupNo = (sv) => (sv < 10 ? 0 : sv < 25 ? 1 : sv < 40 ? 2 : sv < 60 ? 3 : sv < 80 ? 4 : 5);

/* ---------- Geliştirme: +5 eşyanın değerini bir buçuk, +9 iki nokta iki katına çıkarır ---------- */
export const ARTI = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.67, 0.84, 1.02, 1.2];
E.ItemStack.prototype.Boost = function (t) {
  return t <= 0 || !this.Plus ? t : t + Math.ceil(t * ARTI[Math.min(9, this.Plus)] - 1e-6);
};

/* ---------- Yeni kademeler: [seviye, kimlik, takım adı, silah, miğfer, zırh ve bilezik sözü] ---------- */
export const KADEME = [
  [30, "k30", "Kızılçelik", "Kanlı Sınır'ın demiri kırmızı akar. Su verilirken buhar yerine pas kokar.", "İçinde eski sahibinin saç teli kalmış.", "Üç kez delinmiş, üç kez dövülmüş.", "Bileği sıkar, nabzını dinler gibi."],
  [40, "k40", "Zehirdamar", "Damarlarında yeşil bir şey yürüyor. Yalama.", "Takınca ormanın sesi yaklaşır.", "Mantar kokusu çıkmıyor, alışıyorsun.", "Taşın içindeki böcek ölü. Büyük ihtimalle."],
  [50, "k50", "Tuzkıran", "Tuz her demiri yer. Bunu yiyememiş.", "Gözlüğü camdan değil, tuzdan yontulmuş.", "Beyaz lekeler ter değil.", "Dile değince üç gün su içilir."],
  [60, "k60", "Ayaz", "Kınından çıkınca nefesin görünür.", "Buzdan sanırsın, buz ondan çekinir.", "Giyen üşümez, yanındakiler üşür.", "Bilekten çıkarmak için ateş gerekir."],
  [70, "k70", "Tutulma", "Gölgesi kendinden önce vurur.", "Gün ortasında yıldız gösterir.", "Işığı içine çeker, geri vermez.", "İçindeki halka hiç kapanmadı."],
  [80, "k80", "Hükümdar", "İki krallık da sahip çıktı. Hiçbirinin değil.", "Baş eğmeyenler için dökülmüş.", "Omuzları bir ordu taşımış.", "Mührü basılan söz geri alınmaz."],
  [90, "k90", "Mühür", "Bilginler dövdü, adını yazmadı.", "İçinden bakınca dünya bir an eskir.", "Mühür tutmuş, seni de tutar.", "Taşı ısınınca Yarık yakındır."],
];
/* Takım adından sonra gelen söz: Kızılçelik Kılıç, ötekilerde Zehirdamar Kılıcı */
const IYELIK = { Kılıç: "Kılıcı", Balta: "Baltası", Hançer: "Hançeri", "Çift Bıçak": "Çift Bıçağı", "Büyük Kılıç": "Büyük Kılıcı", Asa: "Asası", "Kara Asa": "Kara Asası", Yay: "Yayı", Miğfer: "Miğferi", Zırh: "Zırhı", Pantolon: "Pantolonu", Bileklik: "Bilekliği", Yüzük: "Yüzüğü", Eldiven: "Eldiveni", Çizme: "Çizmesi", Kolye: "Kolyesi", Küpe: "Küpesi", Kalkan: "Kalkanı", "İkinci Hançer": "İkinci Hançeri", Tılsım: "Tılsımı" };
const adla = (takim, x, s) => `${takim} ${s === 30 ? x : IYELIK[x] ?? x}`;
const YENI_AD = ["Eldiven", "Çizme", "Kolye", "Küpe"];
/* Pantolonlar: ilk dördünün adı, sonra on bir kademenin sözü */
const PANT_AD = ["Deri Pantolon", "Şövalye Pantolonu", "Ejder Pantolonu", "Gök Pantolonu"];
const PANT_SOZ = ["Dizleri iki kez yamanmış.", "Ata binmek için dikilmiş, koşmak için de olur.", "Pulları içeriden de sıcak.", "Rüzgâr paçasından girer, yol gösterir.", "Dizindeki göçük bir baltadan kalma.", "Bağcığı sarmaşıktan, düğümü kendi atar.", "Kum girer, tuz çıkar.", "Diz boyu karda kuru kalır.", "Adımın bir an geç görünür.", "Tahta oturmak için değil, yürümek için.", "Dikişlerinde eski bir harita var."];
/* 3.5.0: yüzükler. İlk dördünün adı, sonra on bir kademenin sözü */
const HALKA_AD = ["Bakır Yüzük", "Sancak Yüzüğü", "Bekçi Yüzüğü", "Gök Yüzüğü"];
const HALKA_SOZ = ["Parmağı yeşile boyar, kısmeti de açarmış.", "İçinde bir alayın numarası kazılı.", "Taşı geceleri bir kez yanıp söner.", "Havada bırakırsan yavaş düşer.", "Pası parmağa geçer, parmaktan geçmez.", "Taşın içindeki yılan bazen kıpırdar.", "Dile değince yaz gelir.", "Çıkarınca yerinde kırağı kalır.", "Işıkta görünmez, karanlıkta parlar.", "Öpülmek için değil, tutulmak için.", "Takınca eski bir el elini tutar."];
/* 2.2.0: yeni adı ve gerekiyorsa sözü değişen eski eşyalar */
const YENI_AD_ = {
  novice_daggers: ["Acemi Hançeri", "Ucu biraz küt. Sen de acemisin."], wolf_claws: ["Kurt Pençesi", "Kurt dişiyle keskinleştirildi."], mist_blades: ["Sis Hançeri"], night_talons: ["Gece Pençesi"], dragon_fangs: ["Ejder Dişi", "Bir diş, bir ejder."], gok_pence: ["Gök Pençesi"],
  oak_staff: ["Meşe Ruh Asası"], bone_totem: ["Kemik Ruh Asası"], elder_staff: ["Ata Ruh Asası"], wolfhead_staff: ["Kurt Başlı Ruh Asası"],
  copper_ring: ["Bakır Bileklik", "Bileği hafifçe yeşile boyar."], ash_ring: ["Kül Bilekliği", "Külden bir halka, dokununca sıcak."], frost_band: ["Donmuş Bileklik"], guardian_heart: ["Bekçi Bilekliği", "Taşı, bir bekçinin göğsünden sökülmüş. Hâlâ atıyor."], ancient_seal: ["Mühürlü Bileklik"], gok_muhur: ["Gök Bilekliği"], war_ring: ["Sancak Bilekliği"],
};
/* Yeni parçaların sözü: eldiven, çizme, kolye, küpe */
const YENI_SOZ = {
  30: ["Tuttuğunu bırakmaz, pas tutar.", "Siperin çamuru çıkmıyor.", "Nabzınla aynı anda atar.", "Kılıç sesini önceden duyurur."],
  40: ["Dikenleri içeriye değil. Genelde.", "Kökler bu çizmeye yol verir.", "Yaprağı hâlâ büyüyor.", "Fısıltıyı yarıya indirir."],
  50: ["Avucunda tuz eksik olmaz.", "Kumda iz bırakmaz, tuzda bırakır.", "Denizi olmayan bir denizden.", "İçinde küçük bir dalga sesi var."],
  60: ["Ateşi tutar, ateş üşür.", "Buzda kaymaz, buz kayar.", "Boynuna değdiği yer hissizleşir.", "Kar yağacağını bir gün önceden söyler."],
  70: ["Gölgeyi bileğinden yakalar.", "Gündüz yürüsen de gece adımı atar.", "İçindeki halka sana bakar.", "Takınca kendi sesin geç gelir."],
  80: ["İki kral bu elle barıştı.", "Önünde diz çöken çizmeyi görür.", "Tacı olmayan da hükmeder.", "Yalanı duyunca ağırlaşır."],
  90: ["Parmak uçlarında eski bir yazı parlar.", "Yarığın kenarında kaymaz.", "Adını unutanı ısıtır.", "Sessizliği duyar."],
};
/* İlk yirmi seviyenin parçaları: [seviye, kimlik, fiyat, [ad, söz] x4] */
const ILK = [
  [4, "k04", 60, ["Deri Eldiven", "İçinde iki parmaklık fazladan yer var."], ["Deri Çizme", "Sol teki daha çok yürümüş."], ["Diş Kolye", "Kimin dişi olduğunu satan da bilmiyor."], ["Bakır Küpe", "Yağmurda kulağı yeşile boyar."]],
  [9, "k09", 380, ["Şövalye Eldiveni", "El sıkışırken çıkarılır."], ["Şövalye Çizmesi", "Geldiğini herkes duyar."], ["Gümüş Kolye", "Arkasında silinmiş bir isim var."], ["Gümüş Küpe", "Rüzgârda ince bir ses çıkarır."]],
  [14, "k14", 1250, ["Ejder Eldiveni", "Parmak uçları hep ılık."], ["Ejder Çizmesi", "Kora basar, iz bırakmaz."], ["Ejder Dişi Kolye", "İki diş, tek ısırık."], ["Kor Küpe", "Yanan kulağın değil, taş."]],
  [19, "k19", 4000, ["Gök Eldiveni", "Bulutun altını yoklamak için."], ["Gök Çizmesi", "Merdiveni yarıya indirir."], ["Gök Kolyesi", "Ay her gece bir kez içine bakar."], ["Gök Küpesi", "Yüksekte uğuldamaz."]],
];
const SILAH = [
  ["warrior", "Kılıç", "sword", 1, { def: 0.55 }, 0.07],
  ["ninja", "Hançer", "dagger", 0.98, {}, 0.13],
  ["shaman", "Ruh Asası", "staff", 1, { hp: 3, mp: 4 }, 0.05],
  ["mage", "Kara Asa", "staff", 1.06, { mp: 4.5 }, 0.08],
  ["archer", "Yay", "bow", 1, {}, 0.11],
  ["zihin", "Büyük Kılıç", "sword", 1.05, { def: 0.3 }, 0.05],
  ["rune", "Rün Kılıcı", "sword", 1, { mp: 2, def: 0.15 }, 0.08],
  ["ejder", "Ejder Asası", "staff", 1, { hp: 2, mp: 4 }, 0.07],
];
/* Aynı kademenin öteki silahı. Gücü eşittir: balta savunma vermez ama ağır vurur, çift bıçak kritiği azaltıp hasarı düzleştirir */
const SILAH2 = { warrior: ["Balta", 1.19, { def: 0.09 }, 0.07], ninja: ["Çift Bıçak", 1.03, {}, 0.07] };
const BALTA = ["Kapıyı çalmaz, açar.", "Köke vurursan kök küser.", "Tuzu ikiye böler, sesi üçe.", "Buzu değil, soğuğu keser.", "Ay tutulunca ağırlaşır.", "Fermanı bu sapla yazmışlar.", "Mührü kıran da oymuş, tutan da."];
const BICAK = ["Biri sorar, öteki cevap verir.", "Birbirine değince yeşil damlar.", "Rüzgâr ikisinin arasından geçemez.", "Üşütmeden keser, sonra üşütür.", "Sol olan hep bir adım önde.", "Bir kral için iki bıçak yetmiş.", "İkisi de aynı anda parlar."];
/* 3-19. seviyelerin ikinci silahları: [hangi silahın eşi, ad, söz] */
const ILK_CESIT = [
  ["village_sword", "Muhafız Baltası", "Odun da kırar, kalkan da."], ["ash_fang", "Kül Baltası", "Savurunca kül döker."], ["banner_blade", "Sancak Baltası", "Sapına sancak ipi sarılı."], ["dragon_cleaver", "Ejder Yaran", "Pulu bulur, altına girer."], ["gok_kiran", "Gök Yaran", "Göğün ışığından dövüldü."],
  ["wolf_claws", "Kurt Bıçakları", "Sürü gibi iki yandan gelir."], ["mist_blades", "Sis Bıçakları", "Çekildiğinde ses çıkarmaz."], ["night_talons", "Gece Bıçakları", "Biri görünür, öteki değil."], ["dragon_fangs", "Ejder Bıçakları", "İki diş, tek ejder."], ["gok_pence", "Gök Bıçakları", "Göğün ışığından dövüldü."],
];
/* İkinci ekipman: sınıf → [ad, simge, dört ilk ad, on bir söz] */
export const IKINCI = {
  warrior: ["Kalkan", "shield", ["Meşe Kalkan", "Şövalye Kalkanı", "Ejder Kalkanı", "Gök Kalkanı"], ["Üstünde eski bir balta izi var.", "Haçın kırmızısı boya değil.", "Pulları hâlâ sıcak.", "Rüzgârı iki yana ayırır.", "Vuran, vurduğuna pişman olur.", "Kabuğu her gece biraz kalınlaşır.", "Kemik sanırsın, tuz.", "Arkasında kar erimez.", "Işığı yutar, gölgeyi geri verir.", "Arkasında bir taht saklanabilir.", "Çarpınca mühür sesi çıkarır."]],
  mage: ["Kara Kitap", "scroll", ["Çırak Kitabı", "Yıldız Kitabı", "Ejder Kitabı", "Gök Kitabı"], ["Kenarında çırağın notları duruyor.", "Sayfaları gece okunur.", "Kapağındaki göz ara sıra kırpılır.", "Rüzgâr sayfayı kendi seçer.", "Yazısı pas rengi. Pas değil.", "Açınca içinden bir kök uzanır.", "Sayfa aralarında tuz var.", "Mürekkebi donmuş, sözü donmamış.", "Bir sayfası hep eksik. Hep aynı değil.", "Krallar okumuş, anlamamış.", "Son cümlesi hâlâ yazılıyor."]],
  archer: ["Ok Kesesi", "trap", ["Deri Ok Kesesi", "Doğan Ok Kesesi", "Ejder Ok Kesesi", "Gök Ok Kesesi"], ["Dibinde bir kurutulmuş elma var.", "Tüyleri doğanlar kendi bırakmış.", "Okun ucu burada ısınır.", "İçinde rüzgâr uğulduyor.", "Her ok bir kez kana değmiş.", "Oklar burada yeniden yeşerir.", "Tuzlu ok geç unutulur.", "Çekince parmak üşür.", "Kaç ok kaldığını söylemez.", "Askısı saray işi.", "Boşalınca mühür kapanır."]],
  ninja: ["İkinci Hançer", "dagger", ["Yedek Hançer", "Gece İkinci Hançeri", "Ejder İkinci Hançeri", "Gök İkinci Hançeri"], ["Asıl olan bu, öteki göstermelik.", "Kınına sessizce girer.", "Sol elde daha sıcak durur.", "Güneşe tutunca kaybolur.", "Kabzası parmak izini tutar.", "Damladığı yerde ot bitmez.", "Kesiği yakar.", "Çektiğinde hava çatlar.", "Bakınca yerini şaşırırsın.", "Bir kralın yastığının altından.", "Hedefini önceden bilir."]],
  shaman: ["Tılsım", "spirit", ["Kemik Tılsım", "Sürü Tılsımı", "Kor Tılsım", "Gök Tılsımı"], ["Üstünde beş çizik, beş dua.", "Tüyleri gece kabarır.", "Közünü üflemeden canlanır.", "Ayın ipiyle bağlanmış.", "Demir ruhu tutar mı? Bu tutar.", "İçindeki göz uyumaz.", "Beş kristal, beş ata.", "Kar tanesi erimemiş, bin yıldır.", "Halkanın içinden bakma.", "Taca bağlıyken de konuşurmuş.", "Mührü ilk duyan tılsım."]],
  zihin: ["Enerji Muskası", "efsun", ["Bakır Muska", "Gümüş Muska", "Ejder Muskası", "Gök Muskası"], ["İçindeki taş parmak ısıtır.", "Nefesini tutunca parlar.", "Ejder pulundan oyulmuş.", "Yere düşmez, ipinde süzülür.", "Kırmızı damarı kalbinle atar.", "Sarmaşık onu her sabah yeniden bağlar.", "Tuz tutmaz, enerji tutar.", "Üstündeki buz elini üşütmez.", "Işığı geç söner.", "Mührü taşıyanı da tartar.", "Açılınca içinden sessizlik çıkar."]],
  rune: ["Rün Levhası", "scroll", ["Çatlak Rün Levhası", "Gümüş Rün Levhası", "Ejder Rün Levhası", "Gök Rün Levhası"], ["Yarısı kayıp. Yarısı yetiyor.", "Yazısı okununca silinir, sonra geri gelir.", "Rünleri köz gibi parlar.", "Rüzgâr üstünde harf arar.", "Kanla yazılmış, kimin kanı belli değil.", "Yosun harflerin arasını doldurmuş.", "Tuzdan harfler, dokunma.", "Buzun altında bir ad var.", "Gölgesi tersten okunur.", "İki kral da imzalamış.", "Son satırı henüz yazılmadı."]],
  ejder: ["Ejder Tılsımı", "spirit", ["Pul Tılsım", "Pençe Tılsım", "Kor Tılsımı", "Gök Pulu Tılsımı"], ["Tek bir pul, sahibini özlüyor.", "Pençe avuca göre değil.", "İçindeki kor üç yüz yaşında.", "Bulutun arasında bulunmuş.", "Demir tadında bir nefes.", "Yeşil pulu yağmurda ıslanmaz.", "Tuz gölünde yüzen bir pul.", "Buz ejderinin göz kapağı.", "Güneş tutulunca kıpırdar.", "Tahtın basamağından koparılmış.", "Kalbin bir kıymığı. Hâlâ sıcak."]],
};
/* Efsaneviler: hepsi 100. seviye, her birinin adı ve sahibi var: [kimlik, ad, söz, tür, sınıf, hangi değerler] */
const EFSANE = [
  ["ef_warrior", "Alazan", "Kırk kişinin en önünde taşınan kılıç. Kırk birinci sen oldun.", "weapon", "silah", 0],
  ["ef_ninja", "Gecenin İki Dişi", "Biri sessizlik için, öteki sessizliği bozanlar için.", "weapon", "silah", 1],
  ["ef_shaman", "Ulu Kayının Dalı", "Dikersen tutar. Vurursan unutmaz.", "weapon", "silah", 2],
  ["ef_mage", "Uyumayan Göz", "Sen kapatınca o bakmaya devam eder.", "weapon", "silah", 3],
  ["ef_archer", "Yedi Kirişli Yay", "Altısı gevşek görünür. Yedincisini duyan olmadı.", "weapon", "silah", 4],
  ["ef_zihin", "Dağı Bekleten", "Dağ çekilmedi, o da çekilmedi. Bin yıldır bakışıyorlar.", "weapon", "silah", 5],
  ["ef_rune", "Adı Silinmeyen", "Üstünde bir ad yazıyor. Her sahibi kendi adını okur.", "weapon", "silah", 6],
  ["ef_ejder", "Son Nefes", "Asadaki ejder uyumuyor. Nefesini tutuyor.", "weapon", "silah", 7],
  ["ef_warrior_b", "Dağ Yaran", "Dağ durdu, balta durmadı.", "weapon", "silah2", 0],
  ["ef_ninja_b", "Ay ile Gölgesi", "Biri parlar, öteki parlayanı izler.", "weapon", "silah2", 1],
  ["ef_migfer", "Boynuzlu Taç", "Takan son üç kişi kral oldu. Kısa sürdü.", "helm", "migfer"],
  ["ef_zirh", "Kırkların Zırhı", "Kırk ayrı zırhtan kalan kırk parça.", "armor", "zirh"],
  ["ef_yuzuk", "Kağan Bilekliği", "Bileğini kaldırınca söz biter.", "ring", "yuzuk"],
  ["ef_halka", "Sözün Halkası", "Takan bir kez söz verir. İkincisine gerek kalmaz.", "band", "halka"],
  ["ef_eldiven", "Fırtına Pençesi", "Şimşeği tutmak için yapıldı. Bir kere tuttu.", "gloves", "eldiven"],
  ["ef_pantolon", "Diz Çökmeyen", "Önceki sahibi hiç eğilmedi. Kapıdan girerken bile.", "pants", "pantolon"],
  ["ef_cizme", "Yedi Fersah", "Altı fersah yürürsün, yedincisi bedava.", "boots", "cizme"],
  ["ef_kolye", "Güneşin Gözyaşı", "Güneş bir kere ağladı. Soğuması bin yıl sürdü.", "necklace", "kolye"],
  ["ef_kupe", "Kartal Çığlığı", "Takan, düşmanını görmeden duyar.", "earring", "kupe"],
  ["ef_ikinci_warrior", "Son Kapı", "Arkasında duran kırk kişiden hiçbiri ölmedi.", "offhand", "ikinci", "warrior"],
  ["ef_ikinci_mage", "Yazılmamış Kitap", "Sayfaları boş. Sen okudukça doluyor.", "offhand", "ikinci", "mage"],
  ["ef_ikinci_archer", "Dipsiz Kese", "Bin yıldır ok çekiliyor, bir tane eksilmedi.", "offhand", "ikinci", "archer"],
  ["ef_ikinci_ninja", "Gecenin Üçüncü Dişi", "İkisini görürsün. Bunu görmezsin.", "offhand", "ikinci", "ninja"],
  ["ef_ikinci_shaman", "Ataların Düğümü", "Her düğümde bir ata oturur.", "offhand", "ikinci", "shaman"],
  ["ef_ikinci_zihin", "Durgun Göl", "İçine bakınca dalga görmezsin. Kendini görürsün.", "offhand", "ikinci", "zihin"],
  ["ef_ikinci_rune", "İlk Harf", "Bütün rünler bundan türedi derler. Okunuşunu bilen yok.", "offhand", "ikinci", "rune"],
  ["ef_ikinci_ejder", "Kalp Kıymığı", "Ejderha Kalbi'nden bir parça. Avucunda atıyor.", "offhand", "ikinci", "ejder"],
];
export const EFSANE_ID = EFSANE.map((x) => x[0]);
const olcu = (s) => s * (1 + 0.002 * (s - 20));
/* İkinci ekipmanın gücü (saldırı ×4, savunma ×4, can /2, mana /3, kritik ×300) her sınıfta aynıdır; yalnız neye harcandığı değişir */
const ikinciler = (o, k) => {
  const y = (n) => Math.max(1, Math.round(n)), G = 4.62 * o + 9 * k, c = 0.03 * k, atk = (kalan) => y(kalan / 4);
  return {
    warrior: { def: y(0.8 * o), hp: y(2 * (G - 3.2 * o)) },
    mage: { atk: atk(G - 1.2 * o - 300 * c), mp: y(3.6 * o), crit: +c.toFixed(3) },
    archer: { atk: atk(G - 0.5 * o - 300 * c), hp: y(o), crit: +c.toFixed(3) },
    ninja: { atk: atk(G - 300 * c), crit: +c.toFixed(3) },
    shaman: { atk: atk(G - 2.3 * o), hp: y(3 * o), mp: y(2.4 * o) },
    zihin: { atk: atk(G - 2 * o), def: y(0.3 * o), hp: y(1.6 * o) },
    rune: { atk: atk(G - 0.8 * o - 300 * c), mp: y(1.2 * o), hp: y(0.8 * o), crit: +c.toFixed(3) },
    ejder: { atk: atk(G - 1.6 * o - 150 * c), hp: y(1.6 * o), mp: y(2.4 * o), crit: +(c / 2).toFixed(3) },
  };
};
const yeniler = (o, k) => {
  const y = (n) => Math.max(1, Math.round(n));
  return {
    eldiven: { icon: "armor", atk: y(0.55 * o), def: y(0.55 * o), crit: +(0.02 * k).toFixed(3) },
    cizme: { icon: "armor", def: y(0.8 * o), hp: y(4.2 * o) },
    kolye: { icon: "ring", atk: y(0.35 * o), hp: y(5.5 * o), mp: y(3 * o) },
    kupe: { icon: "ring", atk: y(0.7 * o), crit: +(0.04 * k).toFixed(3) },
    halka: { icon: "ring", atk: y(0.42 * o), hp: y(1.8 * o), mp: y(1.4 * o), crit: +(0.03 * k).toFixed(3) },
    pantolon: { icon: "armor", def: y(0.6 * o), hp: y(4 * o) },
    ikinci: ikinciler(o, k),
  };
};
const parcalar = (s) => {
  const o = olcu(s), y = Math.round, ek = (l) => Object.fromEntries(Object.entries(l).map(([a, b]) => [a, y(b * o)]));
  return {
    silah: SILAH.map(([cls, , icon, k, e, crit]) => ({ cls, icon, atk: y(2.4 * o * k), crit, ...ek(e) })),
    silah2: Object.entries(SILAH2).map(([cls, [, k, e, crit]]) => ({ cls, icon: cls === "ninja" ? "dagger" : "sword", atk: y(2.4 * o * k), crit, ...ek(e) })),
    migfer: { icon: "helm", def: y(1.12 * o), hp: y(7.6 * o), crit: 0.03 },
    zirh: { icon: "armor", def: y(1.32 * o), hp: y(8.8 * o) },
    yuzuk: { icon: "ring", atk: y(0.6 * o), def: y(0.45 * o), hp: y(5 * o), mp: y(1.4 * o), crit: 0.035 },
    ...yeniler(o, s < 20 ? s / 20 : 1),
  };
};
/* On bir yuva. 4 ve 5 numara iksirle malzemenindir. 3 bileklik, 10 pantolon, 11 sınıfın ikinci ekipmanı, 12 yüzük */
Object.assign(E.ItemType, { Gloves: 6, Boots: 7, Necklace: 8, Earring: 9, Pants: 10, Offhand: 11, Band: 12 });
Object.defineProperty(E.ItemDef.prototype, "IsEquipment", { get() { return this.Type <= 3 || this.Type >= 6; }, configurable: true });
Object.assign(E.Panels.SlotNames, { 0: "Silah", 1: "Başlık", 2: "Zırh", 3: "Bileklik", 6: "Eldiven", 7: "Ayakkabı", 8: "Kolye", 9: "Küpe", 10: "Pantolon", 11: "İkinci", 12: "Yüzük" });
E.Panels.SlotSira = [0, 1, 2, 6, 10, 7, 8, 9, 3, 11, 12];
const TUR_AD = { 1: "başlık", 2: "zırh", 3: "bileklik", 6: "eldiven", 7: "ayakkabı", 8: "kolye", 9: "küpe", 10: "pantolon", 12: "yüzük" };
window.eldoria.$ikinciAd = (c) => IKINCI[c.Class.Id]?.[0];
export const SILAH_AD = { warrior: "kılıç", zihin: "büyük kılıç", ninja: "hançer", archer: "yay", rune: "rün kılıcı", mage: "kara asa", ejder: "ejder asası", shaman: "ruh asası" };
const kucuk = (s) => s.toLocaleLowerCase("tr");
sar(E.Panels, "TypeName", (eski, t) => (t.Type === 0 && t.ClassId ? (t.Alt ? kucuk(SILAH2[t.ClassId][0]) : SILAH_AD[t.ClassId]) : t.Type === 11 ? kucuk(IKINCI[t.ClassId]?.[0] ?? "ikinci ekipman") : TUR_AD[t.Type]) ?? eski(t));
const TIP = ["weapon", "helm", "armor", "ring", "gloves", "boots", "necklace", "earring", "pants", "offhand", "band"];
const YENI = ["eldiven", "cizme", "kolye", "kupe"];

/** Eski sistemdeki rengi: kayıttaki eşyalar ve sabit ödüller buna göre nitelik alır */
export const ESKI = {};
const varyant = new Map();
/** def'in no'uncu nadirlikteki hâli (0-3). Şeref eşyası ve malzeme değişmez. */
export const nitelikli = (veri, def, no) => {
  if (def?.Kadim) return def;
  const kok = def?.Kok ? veri.Items.get_Item(def.Kok) : def, n = NITELIK[no];
  if (!kok?.IsEquipment || kok.Honor || kok.Efsane || kok.Ozel || !n || !no) return kok;
  const id = kok.Id + n.ek;
  let v = varyant.get(id);
  if (!v) {
    const b = (x) => Math.round(x * n.k);
    v = Object.assign(Object.create(Object.getPrototypeOf(kok)), kok, { Id: id, Kok: kok.Id, Rarity: veri.Rarities.a[no], Atk: b(kok.Atk), Def: b(kok.Def), Hp: b(kok.Hp), Mp: b(kok.Mp), Crit: Math.round(kok.Crit * n.kr * 1000) / 1000, Price: Math.round(kok.Price * n.fiyat) });
    varyant.set(id, v);
  }
  return v;
};
/** Efsanevi eşyanın uyanmış hâli */
export const KADIM_KAT = 1.22;
export const kadimli = (veri, def) => {
  if (!def?.Efsane || def.Kadim) return def;
  const id = def.Id + "~k";
  let v = varyant.get(id);
  if (!v) {
    const b = (x) => Math.round(x * KADIM_KAT);
    v = Object.assign(Object.create(Object.getPrototypeOf(def)), def, { Id: id, Kok: def.Id, Kadim: true, Name: "Kadim " + def.Name, Rarity: veri.Rarities.a[4], Atk: b(def.Atk), Def: b(def.Def), Hp: b(def.Hp), Mp: b(def.Mp), Crit: Math.round(def.Crit * 1.15 * 1000) / 1000, Price: def.Price * 3 });
    varyant.set(id, v);
  }
  return v;
};
const zarla = (rng, l) => {
  let r = rng.Range(0, l.reduce((a, b) => a + b, 0));
  for (let i = 0; i < l.length; i++) if ((r -= l[i]) <= 0) return i;
  return 0;
};
/** Zar atıp nitelik seçer. tur: av, patron, olay, pazar */
export const nitelikSec = (veri, def, rng, tur) => nitelikli(veri, def, zarla(rng, SANS[tur]));
window.eldoria.nitelikSec = nitelikSec; // pazar.js önce yüklenir
window.eldoria.nitelikli = nitelikli;
window.eldoria.$sinifEf = (c) => SINIF_EF(c); // zindan.js nitelikten önce yüklenir
export { kademe };
export const kokId = (def) => def?.Kok ?? def?.Id;

/* "x~n", "class_weapon_12~d", "k40_ikinci" (sınıfına göre) ve efsaneviler kimliğiyle bulunur */
const G = E.GameData.prototype;
yontem(E.GameData, "Item", function (eski, id) {
  if (typeof id !== "string") return eski(id);
  const i = id.indexOf("~");
  if (i < 0) return eski(id);
  const d = eski(id.slice(0, i));
  const ek = id.slice(i);
  if (ek === "~k") return d?.Efsane ? kadimli(this, d) : d;
  return d ? nitelikli(this, d, ek === "~g" ? 1 : Math.max(0, NITELIK.findIndex((n) => n.ek === ek))) : null; // ~g: 3.4.0 ve öncesinin Gelişmiş eşyası artık Nadir
});
G.ResolveItem = function (id, sinif) {
  const i2 = /^(k\d\d|ef)_ikinci(~\w)?$/.exec(id ?? "");
  if (i2) return this.Item(`${i2[1]}_ikinci_${sinif.Id}${i2[2] ?? ""}`);
  const m = /^class_weapon_(\d+)(~\w)?$/.exec(id ?? "");
  if (!m) return this.Item(id);
  const l = ((this.$silah ??= {})[sinif.Id] ??= [...this.Items.Values].filter((d) => d.Type === 0 && d.ClassId === sinif.Id && !d.Efsane && !d.Alt).sort((a, b) => a.Level - b.Level)), d = l[+m[1] - 1] ?? null;
  return d && m[2] ? this.Item(d.Id + m[2]) : d;
};
/** Silahın aynı kademedeki öteki çeşidi (kılıç ↔ balta, hançer ↔ çift bıçak); yoksa kendisi */
export const oteki = (veri, def) => {
  if (def?.Type !== 0) return def;
  const kok = def.Kok ?? def.Id, ek = def.Kok ? def.Id.slice(kok.length) : "";
  return veri.Item((def.Alt ? kok.slice(0, -2) : kok + "_b") + ek) ?? def;
};
/* ---------- Takımın karakterin üstündeki görünüşü: insan.js'teki MADEN sırası ---------- */
const KADEME_SV = [1, 3, 6, 10, 15, 19, 30, 40, 50, 60, 70, 80];
export const svKademe = (L) => L >= 90 ? 16 : KADEME_SV.reduce((a, s, i) => (L >= s ? i + 1 : a), 1);
const GORUNUS = { linen_robe: 1, leather_armor: 2, ruin_plate: 3, war_armor: 14, ember_plate: 15 };
const gorunus = (def) => (!def ? 1 : def.Efsane ? 13 : GORUNUS[def.Kok ?? def.Id] ?? svKademe(def.Level));
/** kos: giyili kostüm; varsa zırhın yerine o görünür, silah yine kendi madeninde kalır */
window.eldoria.takimRengi = (c, kos) => `z:${kos ?? c.Faction.Id}:${kos ? 0 : gorunus(c.Equip[2]?.Def)}:${gorunus(c.Equip[0]?.Def)}${c.Equip[0]?.Def.Alt ? "b" : ""}:${c.Equip[1] ? gorunus(c.Equip[1].Def) : 1}`;
/** Yapay zekâ oyuncuların ve nöbetçilerin takımı; alt: elinde öteki silah var */
window.eldoria.svRengi = (f, sv, alt) => {
  const t = svKademe(sv);
  return `z:${f}:${/^k\d$/.test(f) ? 0 : t}:${t}${alt ? "b" : ""}:${t}`;
};
/* ---------- Her eşyanın kendi simgesi: tek dosyada gelir, gelene kadar türünün simgesi durur ---------- */
const simgele = (esya) => {
  const u = window.eldoria.assets.urls;
  for (const i of esya) if (TIP.includes(i.type) && i.icon) (u["UI/Icons/" + i.id] ??= u["UI/Icons/" + i.icon]), (i.icon = i.id);
  /* Giriş ekranını bekletmesin: ekran açılınca iner */
  const acildi = () => new Promise((ok) => { const b = () => (document.body.classList.contains("ready") || location.hash === "#test" ? ok() : setTimeout(b, 150)); b(); });
  acildi().then(() => fetch(u["UI/ikon9"])).then((r) => r.json()).then((o) => {
    for (const k in o) u["UI/Icons/" + k] = "data:image/webp;base64," + o[k];
    E.Art.icons.Clear();
    const h = window.eldoria.root?.Hud;
    if (h) h.skillKey = null; // yetenek düğmelerinin simgesi de bu dosyadan
  }).catch(() => {});
};
/* ---------- Veri ---------- */
KAYNAK.push([/^k(30|40|50|60|70|80|90)_/, "Kendi seviyesindeki yaratıklar ve bosslar"], [/^ef_/, "Dünya bossları, 70. seviyenin üstündeki bosslar, Efsane Parçası"], [/^efsane_parcasi$/, "Dünya bossları, 70. seviyenin üstündeki bosslar, en üst seviyede av"]);
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const esya = oku("items"), donanim = new Set();
  for (const i of esya) {
    if (!TIP.includes(i.type)) continue;
    donanim.add(i.id);
    ESKI[i.id] = i.rarity;
    if (!i.honor) i.rarity = "common"; // renk artık eşyadan değil, düşerken gelen nitelikten
  }
  /* Eski sabit parçalar: zırhın bir bölümü pantolona, yüzüğün bir bölümü ikinci ekipmana geçti; yüzükler bilezik oldu */
  for (const i of esya) {
    const y = YENI_AD_[i.id];
    if (y) (i.name = y[0]), y[1] && (i.desc = y[1]);
    if (i.honor || (i.level ?? 1) >= 21) continue;
    const k = i.type === "armor" && i.level > 1 ? 0.69 : i.type === "ring" ? 0.46 : 0; // 3.5.0: bilekliğin bir bölümü yüzüğe geçti
    if (k) for (const o of ["atk", "def", "hp", "mp"]) if (i[o]) i[o] = Math.max(1, Math.round(i[o] * k));
    if (k && i.crit) i.crit = +(i.crit * k).toFixed(3);
  }
  const ekle = (o) => (esya.push({ rarity: "common", ...o }), donanim.add(o.id));
  for (const [i, [s, id, ad, ...soz]] of KADEME.entries()) {
    const p = parcalar(s), f = 2000 + 45 * s, koy = (ek, tur, isim, carpan, desc, q) => ekle({ id: `${id}_${ek}`, name: adla(ad, isim, s), type: tur, level: s, price: Math.round(f * carpan), desc, ...q });
    p.silah.forEach((q, n) => koy(q.cls, "weapon", SILAH[n][1], 1, soz[0], q));
    p.silah2.forEach((q, n) => koy(q.cls + "_b", "weapon", SILAH2[q.cls][0], 1, (n ? BICAK : BALTA)[i], q));
    koy("migfer", "helm", "Miğfer", 0.8, soz[1], p.migfer);
    koy("zirh", "armor", "Zırh", 1.05, soz[2], p.zirh);
    koy("yuzuk", "ring", "Bileklik", 1.1, soz[3], p.yuzuk);
    YENI.forEach((x, n) => koy(x, TIP[4 + n], YENI_AD[n], 0.7, YENI_SOZ[s][n], p[x]));
    koy("pantolon", "pants", "Pantolon", 0.8, PANT_SOZ[i + 4], p.pantolon);
    koy("halka", "band", "Yüzük", 0.75, HALKA_SOZ[i + 4], p.halka);
    for (const [cls, [isim, icon, , ks]] of Object.entries(IKINCI)) koy("ikinci_" + cls, "offhand", isim, 0.9, ks[i + 4], { cls, icon, ...p.ikinci[cls] });
  }
  for (const [n, [s, id, f, ...l]] of ILK.entries()) {
    const q = yeniler(s * 0.98, s / 20);
    YENI.forEach((x, i) => ekle({ id: `${id}_${x}`, name: l[i][0], type: TIP[4 + i], level: s, price: f, desc: l[i][1], ...q[x] }));
    ekle({ id: id + "_pantolon", name: PANT_AD[n], type: "pants", level: s, price: f, desc: PANT_SOZ[n], ...q.pantolon });
    ekle({ id: id + "_halka", name: HALKA_AD[n], type: "band", level: s, price: f, desc: HALKA_SOZ[n], ...q.halka });
    for (const [cls, [, icon, adlar, ks]] of Object.entries(IKINCI)) ekle({ id: `${id}_ikinci_${cls}`, name: adlar[n], type: "offhand", cls, icon, level: s, price: Math.round(f * 1.1), desc: ks[n], ...q.ikinci[cls] });
  }
  /* 3-19. seviyelerin baltaları ve çift bıçakları */
  for (const [es, name, desc] of ILK_CESIT) {
    const a = esya.find((x) => x.id === es), balta = a.cls === "warrior";
    ekle({ id: es + "_b", name, type: "weapon", cls: a.cls, icon: a.icon, level: a.level, price: a.price, desc, atk: Math.max(a.atk + 1, Math.round(balta ? a.atk + (a.def ?? 0) * 0.8 : a.atk * 1.05)), ...(balta && a.def > 4 ? { def: Math.round(a.def * 0.17) } : {}), ...(a.crit ? { crit: +(a.crit * (balta ? 1 : 0.55)).toFixed(3) } : {}), ...(a.hp ? { hp: a.hp } : {}) });
  }
  /* Efsaneviler: 100. seviyenin 1,4 katı */
  const p = parcalar(AYAR.tavan), kat = (q) => Object.fromEntries(Object.entries(q).map(([a, b]) => [a, typeof b !== "number" ? b : a === "crit" ? Math.round(b * 1500) / 1000 : Math.round(b * 1.4)]));
  for (const [id, name, desc, type, yer, no] of EFSANE) {
    const q = no === undefined ? p[yer] : p[yer][no], ks = yer === "ikinci" ? { cls: no, icon: IKINCI[no][1] } : {};
    esya.push({ id, name, type, level: AYAR.tavan, rarity: "legendary", price: 90000, desc, ...ks, ...kat(q) });
  }
  esya.push({ id: PARCA, name: "Efsane Parçası", type: "material", level: 1, rarity: "legendary", price: 1500, icon: PARCA, stack: 999, desc: "Altmış tanesi demircinin elinde bir efsaneye döner." });
  /* Beş nadirlik: eski altıncı renk (Kadim) Efsanevi'ye katıldı */
  for (const i of esya) if (i.rarity === "ancient") i.rarity = "legendary";
  yaz("rarities", RENK.map(([id, color, mark], i) => ({ id, name: NADIRLIK[i], color, mark })));
  simgele(esya);
  yaz("items", esya);
  /* Sıradan yaratıklardan daha az ama nitelikli eşya düşer */
  const mon = oku("monsters");
  for (const m of mon) {
    if (!(m.drops ?? []).some((d) => donanim.has(d.item) || /^class_weapon_/.test(d.item))) continue;
    yeniKademe(m.level).forEach((item) => m.drops.push({ item, chance: m.boss ? 0.14 : 0.01, min: 1, max: 1 }));
  }
  for (const m of mon) for (const d of m.drops ?? []) if (!m.boss && (donanim.has(d.item) || /^class_weapon_/.test(d.item))) d.chance = +(d.chance * 0.75).toFixed(4);
  yaz("monsters", mon);
  /* Görev ödülleri sabittir: eski rengine denk nitelikte verilir */
  const ek = (id) => { const m = /^class_weapon_(\d)$/.exec(id), r = m ? ["", "common", "rare", "epic", "epic", "legendary", "ancient"][+m[1]] : ESKI[id]; return !r || r === "common" ? id : id + (r === "rare" ? "~n" : "~d"); };
  const gorev = oku("quests");
  for (const q of gorev) for (const o of q.rewards?.items ?? []) if (o.item) o.item = ek(o.item);
  /* Ana hikâye yeni yuvaları tanıtır */
  const HEDIYE = { "06": "k04_eldiven", "07": "k04_cizme", "08": "k04_kolye", "09": "k04_pantolon", 10: "k04_kupe", 11: "k04_ikinci", 12: "k09_eldiven", 13: "k09_pantolon", 14: "k09_cizme", 15: "k09_kolye", 16: "k09_kupe", 17: "k09_ikinci" };
  for (const q of gorev) { const h = HEDIYE[/^(?:fire|ice|shadow)_(\d\d)$/.exec(q.id)?.[1]]; if (h) (q.rewards.items ??= []).push({ item: h + "~n", n: 1 }); }
  yaz("quests", gorev);
};
export const PARCA = "efsane_parcasi";

/* ---------- Efsaneviler havuzlardan çıkmaz ---------- */
sar(E.GameData, "Load", (eski, oku) => {
  const v = eski(oku);
  for (const id of EFSANE_ID) { const d = v.Items.get_Item(id); if (d) d.Efsane = true; }
  for (const d of v.Items.Values) if (d.Type === 0 && d.Id.endsWith("_b")) d.Alt = true;
  v.$silah = null; // sınıf silahlarının sırası bu işaretler konmadan çıkarılmış olabilir: baltalar kademeyi kaydırıyordu
  return v;
});

/* ---------- Düşme ---------- */
export const SINIF_EF = (c) => ["ef_" + c.Class.Id, ...(SILAH2[c.Class.Id] ? [`ef_${c.Class.Id}_b`] : []), "ef_ikinci_" + c.Class.Id, "ef_migfer", "ef_zirh", "ef_eldiven", "ef_pantolon", "ef_cizme", "ef_kolye", "ef_kupe", "ef_yuzuk", "ef_halka"];
/** Yaratığın türü: 0 normal, 1 güçlü, 2 elit, 3 boss, 4 dünya bossu (tur.js doldurur) */
export const TUR_KEY = ["av", "guclu", "elit", "patron", "dunya"];
const turu = (d) => TUR_KEY[d.Tur ?? (d.Boss ? 3 : 0)];
yontem(E.World, "RollLoot", function (eski, p, m) {
  const once = this.loot.Count;
  eski(p, m);
  const tur = turu(m.Def), L = m.Def.Level;
  for (let i = once; i < this.loot.Count; i++) {
    const k = this.loot.a[i];
    for (const s of k.Items.a) if (s.Def.IsEquipment && !s.Def.Kok && !s.Def.Efsane) this.Nitele(s, tur, p);
  }
  if (m.Sinama || L < EFSANE_SV) return;
  const k = this.loot.Count > once ? this.loot.a[this.loot.Count - 1] : null;
  if (!k) return;
  if (this.rng.Chance(EFSANE_SANS[tur])) {
    const l = SINIF_EF(p.C);
    k.Items.Add(this.EfsaneVer(l[this.rng.Int(0, l.length - 1)], p));
  }
  if (m.Def.Boss) k.Items.Add(new E.ItemStack().$ctor(this.Data.Item(PARCA), this.rng.Int(2, 4), 0));
});
/** Efsanevi eşya üç özellikle doğar */
W.EfsaneVer = function (id, p) {
  return Object.assign(new E.ItemStack().$ctor(this.Data.Item(id), 1, 0), { Ef: this.EfsunAt(3, [], p) });
};
/* Nadirliğe göre eşyanın kaç özellikle düştüğü: [en az, bir fazlasının şansı] */
const OZELLIK = [[0, 0], [1, 0.15], [2, 0.35]];
/** Eldeki sıradan eşyaya nadirlik ve rastgele özellik verir; silahsa aynı kademenin öteki silahı da çıkabilir */
W.Nitele = function (s, tur, p) {
  if (s.Def.Type === 0 && !s.Def.Alt && !s.Def.Efsane && this.rng.Chance(0.45)) s.Def = oteki(this.Data, s.Def);
  s.Def = nitelikSec(this.Data, s.Def, this.rng, tur);
  if (s.Def.Honor || s.Ef?.length || s.Def.Level < 6) return s;
  const [en, sans] = OZELLIK[Math.min(2, s.Def.Rarity.Index)], adet = en + (this.rng.Chance(sans) ? 1 : 0);
  if (adet) s.Ef = this.EfsunAt(adet, [], p);
  return s;
};
/* Etkinlik ödülleri: kimliğinde nitelik yazmıyorsa zar atılır */
yontem(E.World, "Ver", function (eski, p, id, n, arti = 0) {
  const d = this.Data.ResolveItem(id, p.C.Class);
  if (!d?.IsEquipment || d.Kok || d.Honor || d.Efsane) return eski(p, id, n, arti);
  const s = this.Nitele(new E.ItemStack().$ctor(d, 1, arti), "olay", p), i = p.C.Bag.findIndex((q) => q == null);
  if (i >= 0) (p.C.Bag[i] = s), this.Emit(olay({ T: "loot", S: s.Def.Id, N: 1, OnlyFor: p.Id }));
  else {
    const k = Object.assign(new E.Loot(), { Id: this.nextId++, Owner: p.Id, Pos: p.Pos.$c(), ExpiresAt: this.Time + 180 });
    k.Items.Add(s);
    this.loot.Add(k);
  }
  p.Touch();
});
W.KapOdul = function (p) { this.Ver(p, PARCA, 1); };

/* ---------- Kuşanma: efsanevi yalnız en üst seviyede ---------- */
yontem(E.Character, "EquipProblem", function (eski, s) {
  if (s?.Def?.Efsane && this.Level < AYAR.tavan && !(s.Def.ClassId && s.Def.ClassId !== this.Class.Id)) return `Efsanevi eşya ${AYAR.tavan}. seviyede kuşanılır.`;
  return eski(s);
});
/* Takım gücü: iki efsanevi can, üç efsanevi saldırı, dördü birden yıldırım */
export const efsaneSay = (c) => c.Equip.reduce((a, s) => a + (s?.Def.Efsane ? 1 : 0), 0);
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), n = efsaneSay(this);
  this.$efs = n;
  if (n >= 2) s.Hp = Math.trunc(s.Hp * 1.08);
  if (n >= 3) s.Atk = Math.round(s.Atk * 1.08);
  return s;
});
yontem(E.World, "Hit", function (eski, p, h, ...a) {
  eski(p, h, ...a);
  if (!(p.C?.$efs >= 4) || !(h instanceof E.Monster) || this.Time < (p.$yld ?? 0) || !this.rng.Chance(0.09)) return;
  p.$yld = this.Time + 1.2;
  this.Emit(olay({ T: "sfr", S: "yildirim", X: h.Pos.X, Z: h.Pos.Z }));
  for (const m of [...this.monsters.a]) if (!m.Dead && Math.hypot(m.Pos.X - h.Pos.X, m.Pos.Z - h.Pos.Z) < 3.4 && this.CanHit(p, m)) this.DamageMonster(p, m, Math.max(1, Math.round((p.Stats.Atk * 1.2 * 60) / (60 + m.Def.Def * 2.2))), 0);
});

/* ---------- Eski kayıtlar: eşyanın gücü düşmez, eski rengine denk niteliği alır ---------- */
let goc = false;
sar(E.Character, "StackFrom", (eski, veri, j) => {
  const s = eski(veri, j);
  if (goc && s?.Def.IsEquipment && !s.Def.Kok && !s.Def.Honor && !s.Def.Efsane) s.Def = nitelikli(veri, s.Def, { rare: 1, epic: 2, legendary: 2, ancient: 2 }[ESKI[s.Def.Id]] ?? 0);
  return s;
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  let var_ = 0;
  try { const h = j.$get$String("ek"); var_ = h.IsNull ? 0 : JSON.parse(h.ToString()).nt ?? 0; } catch {}
  goc = !var_;
  try {
    const c = eski(veri, j);
    if (c) c.Ek.nt = 1;
    return c;
  } finally {
    goc = false;
  }
});
sar(E.Character, "Create", (eski, ...a) => {
  const c = eski(...a);
  if (c) c.Ek.nt = 1;
  return c;
});

/* ---------- Demirci: Efsane Parçası'ndan efsanevi eşya ---------- */
export const PARCA_GEREK = 60, DOVME_ALTIN = 250000;
KOMUT.efd = function (p, k) {
  const l = SINIF_EF(p.C);
  if (!l[k.N] || this.NearNpc(p, "smith") == null) return;
  if (p.C.CountOf(PARCA) < PARCA_GEREK) return this.Fail(p, `${PARCA_GEREK} Efsane Parçası gerekiyor.`);
  if (p.C.Gold < DOVME_ALTIN) return this.Fail(p, "Altının yetmiyor.");
  if (!p.C.Bag.includes(null)) return this.Fail(p, "Çantanda yer aç.");
  p.C.RemoveItem(PARCA, PARCA_GEREK);
  p.C.Gold -= DOVME_ALTIN;
  const s = this.EfsaneVer(l[k.N], p);
  p.C.Bag[p.C.Bag.indexOf(null)] = s;
  p.Touch();
  this.Emit(olay({ T: "loot", S: s.Def.Id, N: 1, OnlyFor: p.Id }));
};
yontem(E.Panels, "Smith", function (eski) {
  eski();
  const c = this.s.Self, n = c.CountOf(PARCA);
  if (!n && c.Level < EFSANE_SV) return;
  const once = this.body.el.children.length;
  this.body.Add(Text(`Efsane döv · ${n}/${PARCA_GEREK} parça`, "section"));
  SINIF_EF(c).forEach((id, i) => {
    const d = this.s.Data.Item(id), b = Btn("Döv", "btn small" + (n >= PARCA_GEREK && c.Gold >= DOVME_ALTIN ? " primary" : ""), () => this.s.Request("efd", 0, i, ""));
    b.SetEnabled(n >= PARCA_GEREK && c.Gold >= DOVME_ALTIN);
    this.body.Add(this.Row(d, d.Name, `${E.ItemText.RarityText(d)} ${E.Panels.TypeName(d)} · Seviye ${d.Level}`, b));
  });
  this.body.Add(Text(`Bir efsanevi eşya ${PARCA_GEREK} parça ve ${DOVME_ALTIN.toLocaleString("tr-TR")} altın ister. Parçalar 70. seviyenin üstündeki bosslardan ve en üst seviyede avdan gelir.`, "text muted"));
  /* Efsane bölümü üstte dursun */
  if (n >= PARCA_GEREK) { const l = [...this.body.el.children], ilk = l[0]; for (const x of l.slice(once)) this.body.el.insertBefore(x, ilk); }
});

/* ---------- Ganimet oranları penceresi: nitelik şansı ---------- */
yontem(E.Panels, "Drops", function (eski) {
  eski();
  const m = this.monster, s = SANS[turu(m)], t = s.reduce((a, b) => a + b, 0), y = (x) => "%" + (Math.round((x / t) * 1000) / 10).toLocaleString("tr-TR");
  this.body.Add(Text("Düşen eşyanın nadirliği", "section"));
  s.forEach((n, i) => n && this.body.Add(E.Panels.Stat(NADIRLIK[i], y(n), "")));
  if (m.Level >= EFSANE_SV) this.body.Add(E.Panels.Stat("Efsanevi", "%" + (EFSANE_SANS[turu(m)] * 100).toLocaleString("tr-TR"), ""));
});

/* ---------- Eski kayıt: yeni yuvalar boş kalmasın ----------
   1.19.0'dan önce başlayan karakter eldiven, çizme, kolye ve küpeyi; 2.2.0'dan önce başlayan pantolonu ve ikinci ekipmanı kuşanmış bulur.
   Pantolon zırhın, ikinci ekipman bileziğin nadirliğini ve artısını alır: gücü o parçalardan ayrıldı, toplamı değişmez. */
const YENI_SV = [4, 9, 14, 19, 30, 40, 50, 60, 70, 80, 90];
const kademesi = (L) => "k" + String(YENI_SV.reduce((a, s) => (L >= s ? s : a), 4)).padStart(2, "0");
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j);
  if (!c) return c;
  let v = 0;
  try {
    v = +JSON.parse(j.$get$String("ek").ToString()).yv || 0;
  } catch {}
  c.Ek.yv = 3;
  for (const s of [...c.Equip, ...c.Bag]) if (s?.Plus > 9) s.Plus = 9;
  if (v >= 3 || c.Level < 4) return c;
  if (!v) YENI.forEach((x, i) => {
    const d = veri.Item(`${kademesi(c.Level)}_${x}`);
    if (d && !c.Equip[6 + i]) c.Equip[6 + i] = new E.ItemStack().$ctor(d, 1, Math.min(5, c.Equip[2]?.Plus ?? 0));
  });
  for (const [yuva, kaynak, ek] of [...(v >= 2 ? [] : [[10, 2, "pantolon"], [11, 3, "ikinci_" + c.Class.Id]]), [12, 3, "halka"]]) {
    if (c.Equip[yuva]) continue;
    const s = c.Equip[kaynak], k = s?.Def, d = veri.Item(k?.Efsane ? "ef_" + ek : `${kademesi(Math.min(c.Level, Math.max(4, k?.Level ?? c.Level)))}_${ek}`);
    if (d) c.Equip[yuva] = new E.ItemStack().$ctor(k?.Efsane ? d : nitelikli(veri, d, k ? Math.min(2, k.Honor ? 2 : k.Rarity.Index) : 0), 1, s?.Plus ?? 0);
  }
  c.$hediye = v >= 2 ? 2 : 1;
  return c;
});
sar(E.Character, "Create", (eski, ...a) => {
  const c = eski(...a);
  if (c) c.Ek.yv = 3;
  return c;
});
yontem(E.Hud, "Begin", function (eski, s) {
  eski(s);
  if (!s.Self?.$hediye) return;
  const yeni = s.Self.$hediye === 2;
  s.Self.$hediye = false;
  setTimeout(() => this.Banner?.(yeni ? "Yeni yuva: Yüzük" : "Yeni yuvalar", yeni ? "Yüzüğün kuşanıldı, gücün değişmedi" : `Pantolon, ${IKINCI[s.Self.Class.Id][0]} ve yüzük kuşanıldı, gücün değişmedi`, 4), 2500);
});

/* ---------- Eşya ayrıntısı: hangi ekipman grubundan ---------- */
yontem(E.Panels, "Detail", function (eski, s, e) {
  const d = eski(s, e);
  if (!s.Def.IsEquipment) return d;
  const [ad, a, b] = GRUP[grupNo(s.Def.Level)], y = document.createElement("div");
  y.className = "text ekip-grup";
  y.textContent = `${ad} ekipmanı · ${a}–${b}. seviye`;
  d.el.querySelector(".detail-sub")?.after(y);
  /* Üstündeki eşya kendisiyle karşılaştırılmaz */
  if (s === e) for (const x of d.el.querySelectorAll(".stat-line > *")) if (x.textContent.endsWith("(+0)")) x.textContent = x.textContent.replace(/\s*\(\+0\)$/, "");
  return d;
});
