// ELDORIA 2.0.0: İki Krallığın Mirası. Valtheria ve Drakonia, sınıfların krallığa bağlanması, Kanlı Sınır, birinci bölüm, eski kayıtların taşınması.
//   İç kimlikler: "ice" = VALTHERIA (1, batı), "shadow" = DRAKONIA (2, kuzeydoğu), "fire" = kimsenin krallığı değil (0, güney: Kanlı Sınır).
//   En son yüklenir: öteki dosyaların kurduğu veriyi burada iki krallığa çevirir.
import { sar, yontem, V, olay, Text, tasiGuc, xpTaban, oyun, TOZ } from "./yenilikler.js";
import { yerlestir, bak } from "./sehir.js";
import { SINIF_SIRA } from "./oyuncular.js";
import { DEFTER } from "./yasam.js";
import { EK_CANAVAR } from "./diyar.js";
import { anaId, ANA_ZINCIR, bolumGorevleri } from "./gorev.js";
const { U, E } = window.eldoria;

/* ================================================================ Krallıklar */
export const KRALLIK = {
  ice: {
    no: 1, ad: "Valtheria", tur: "İnsan Krallığı", baskent: "Asteron", saray: "Kraliyet Sarayı", yon: "Batı toprakları", renk: "#4C8DF0", vurgu: "#F2C65A",
    soz: "Onur, cesaret ve birlik!",
    yemin: "Son kalemiz düşse bile krallığımız yaşayacak. Çünkü Valtheria'nın gücü, halkının yüreğindedir!",
    yazi: "Eldoria'nın batı topraklarında kurulmuş güçlü bir insan krallığı. Halkı, özgürlüğün ve adaletin her şeyden üstün olduğuna inanır.",
    sinif: ["warrior", "mage", "archer"], hukumdar: "Kral Aldric",
  },
  shadow: {
    no: 2, ad: "Drakonia", tur: "Karanlık Krallığı", baskent: "Noxar", saray: "Karanlık Saray", yon: "Kuzeydoğu toprakları", renk: "#A855F7", vurgu: "#D9B8FF",
    soz: "Gücün hükmü, karanlığın mirası!",
    yemin: "Bizi karanlığa mahkûm edenlere boyun eğmeyeceğiz. Eldoria'nın gerçek gücü bizimle yükselecek!",
    yazi: "Eldoria'nın kuzeydoğu topraklarında kurulmuş karanlık bir imparatorluk. Halkı, büyünün sınırlarını aşmak ve Kadim Çekirdek'in gerçek gücünü ortaya çıkarmak ister.",
    sinif: ["ninja", "shaman", "raven"], hukumdar: "Hükümdar Velmora",
  },
};
export const krallikId = (sinif) => (KRALLIK.shadow.sinif.includes(sinif) ? "shadow" : "ice");

/* Sınıfların yazısı tasarımdan */
export const SINIFLAR = {
  warrior: { rol: ["Yakın dövüş", "Savunma", "Fiziksel hasar"], silah: "Kılıç, kalkan ve balta", yazi: "Valtheria'nın en güçlü ön cephe savaşçılarındandır. Kılıç, kalkan ve balta kullanır. Dayanıklılığı ve fiziksel gücüyle düşmanlarının karşısında durur." },
  mage: { rol: ["Büyü", "Alan hasarı", "Uzak saldırı"], silah: "Asa", yazi: "Kadim büyü sanatlarında uzmanlaşmış savaşçıdır. Ateş, yıldırım ve gizemli büyülerle düşmanlarına güçlü saldırılar gerçekleştirir." },
  archer: { rol: ["Uzak saldırı", "Kritik hasar", "Saldırı hızı"], silah: "Yay", yazi: "Keskin nişan alma ve hızlı saldırılarıyla tanınır. Yay kullanarak düşmanlarını uzaktan etkisiz hâle getirir." },
  ninja: { rol: ["Yakın dövüş", "Çeviklik", "Kritik hasar"], silah: "Hançer ve çift bıçak", yazi: "Gölgenin içinde hareket eden çevik savaşçıdır. Hançer ve çift bıçak kullanır. Hızlı saldırıları ve ani hamleleriyle düşmanlarını alt eder." },
  shaman: { rol: ["Büyü", "İyileştirme", "Destek"], silah: "Ruh asası", yazi: "Karanlık enerjiyi ve ruhani güçleri kontrol eder. İyileştirme, lanet, destek ve büyü yetenekleriyle savaşın seyrini değiştirebilir." },
  raven: { rol: ["Uzak saldırı", "Saldırı hızı", "Kritik hasar"], silah: "Karanlık enerjili arbalet", yazi: "Karanlık enerjiyle güçlendirilmiş özel arbalet kullanan uzak mesafe savaşçısıdır. Hızlı atışları ve ölümcül isabetleriyle tanınır." },
};

/* ================================================================ Yer adları */
export const TOPRAK = "İki Krallığın Toprakları";
const YER = {
  "Üç Krallığın Sınırı": TOPRAK, "Karakule": "Asteron", "Sisorman": "Noxar", "Korhisar": "Kanlı Kale",
  "Buz Cephesi": "Valtheria Cephesi", "Gölge Cephesi": "Drakonia Cephesi", "Ateş Cephesi": "Yıkık Köprübaşı", "Savaş Meydanı": "Kanlı Sınır Meydanı",
  "Donmuş Ova": "Buğday Tarlaları", "Uluyan Çamlık": "Kurt Korusu", "Ağlı Geçit": "Goblin Geçidi", "Buzul Dili": "Kaya Yamacı",
  "Fener Bataklığı": "Fısıltı Bataklığı", "Ağ Ormanı": "Gölge Korusu", "Eski Mezarlar": "Örümcekli Mezarlar", "Lanetli Karakol": "Lanetli Karakol",
  "Yanık Tarla": "Leş Tarlası", "Kül Koruluğu": "Kırık Sancaklar", "Köz Kampı": "Yağmacı Kampı", "Kor Yamacı": "Kemik Siperler",
};
const TAS = ["Şafak Taşı", "Kan Taşı", "Gece Taşı"]; // Valtheria yakası, orta, Drakonia yakası (sırası motorda: güneybatı, kuzey, güneydoğu)
/* Metinlerdeki eski adlar: yalın hâl ve ekleri */
const SOZ = [
  [/Korhisar'a\b/g, "Asteron'a"], [/Korhisar'da/g, "Asteron'da"], [/Korhisar/g, "Asteron"], [/Karakule'ye/g, "Asteron'a"], [/Karakule'de/g, "Asteron'da"], [/Karakule'nin/g, "Asteron'un"], [/Karakule/g, "Asteron"],
  [/Sisorman'ın/g, "Noxar'ın"], [/Sisorman/g, "Noxar"], [/Ateş Krallığı/g, "Valtheria"], [/Buz Krallığı/g, "Valtheria"], [/Gölge Krallığı/g, "Drakonia"],
  [/Ateş Sancağı/g, "Valtheria"], [/Buz Sancağı/g, "Valtheria"], [/Gölge Sancağı/g, "Drakonia"], [/Üç krallığın/g, "İki krallığın"], [/üç krallığın/g, "iki krallığın"], [/Üç krallık/g, "İki krallık"], [/üç krallık/g, "iki krallık"], [/Üç Krallığın/g, "İki Krallığın"],
];
export const cevir = (s) => SOZ.reduce((a, [k, y]) => a.replace(k, y), s);

/* ================================================================ Kişiler */
const KISI = {
  ice: {
    hukumdar: { name: "Kral Aldric", title: "Valtheria Kralı", model: "npc_kral", lines: ["Onur, cesaret ve birlik. Bu üç söz surlarımızdan önce dikildi.", "Son kalemiz düşse bile krallığımız yaşayacak."] },
    trainer: { name: "Rowan", title: "Savaşçı Eğitmeni", model: "npc_trainer", lines: ["Kılıcı önce ayakların tutar, sonra elin.", "Asteron'un surları taştan. Bizi ayakta tutan taş değil."] },
    smith: { name: "Garrick", title: "Silah Ustası", model: "npc_smith", lines: ["Çeliğin sesini dinle. Yalan söyleyeni hemen anlarsın."] },
    zirhci: { name: "Brenna", title: "Zırh Ustası", model: "npc_zirhci_k", lines: ["İyi zırh ağır gelmez. Ağır geliyorsa ölçün yanlıştır.", "Getir bakayım, nereden yemişsin darbeyi?"] },
    merchant: { name: "Mira", title: "Tüccar", model: "npc_merchant_k", lines: ["İksirsiz yola çıkan geri dönmez.", "Yeşilova'nın balı, kuzeyin kürkü. Hepsi bende."] },
    healer: { name: "Elowen", title: "Şifacı", model: "npc_healer", lines: ["Otur biraz. Yaran kapanana kadar seni bırakmam."] },
    officer: { name: "Komutan Cedric", title: "Sınır Komutanı", model: "captain", lines: ["Kanlı Sınır'da üç taş var. Kimin elindeyse yol da onundur.", "Yirmi beşinci seviyeye gelmeden seni oraya göndermem."] },
    bilge: { name: "Bilge Orin", title: "Araştırmacı" }, depocu: { name: "Tobin", title: "Depocu" },
  },
  shadow: {
    hukumdar: { name: "Hükümdar Velmora", title: "Drakonia Hükümdarı", model: "npc_kralice", lines: ["Karanlık bizim düşmanımız değil, gücümüzdür.", "Bizi mahkûm ettiler. Biz hükmetmeyi öğrendik."] },
    trainer: { name: "Kael", title: "Savaşçı Eğitmeni", model: "npc_trainer", lines: ["Gölgene bak. O senden önce hareket ediyorsa hazırsın.", "Noxar'da ilk ders sessizliktir. İkincisi de."] },
    smith: { name: "Draven", title: "Silah Ustası", model: "npc_smith", lines: ["Demiri mor ateşte döverim. Kıvılcımın rengi yalan söylemez."] },
    zirhci: { name: "Morgrim", title: "Zırh Ustası", model: "npc_zirhci", lines: ["Zırhın içi de dışı kadar kara olmalı. Işık ele verir.", "Bu ezik bir golemin yumruğu. Öbürü ne, sormuyorum."] },
    merchant: { name: "Zephra", title: "Karanlık Pazar Tüccarı", model: "npc_merchant_k", lines: ["Ne aradığını bilmiyorsan, büyük ihtimalle bende var.", "Fısıltıyla pazarlık edersen indirim yaparım."] },
    healer: { name: "Isra", title: "Ruh Şifacısı", model: "npc_healer", lines: ["Ruhun yorulmuş. Dur, onu da sarayım."] },
    officer: { name: "Komutan Varek", title: "Sınır Komutanı", model: "captain", lines: ["Taşların gölgesi bize düşmeli.", "Yirmi beşinci seviyeye gelmeden Kanlı Sınır'ın lafını bile etme."] },
    bilge: { name: "Bilge Sylas", title: "Araştırmacı" }, depocu: { name: "Grim", title: "Depocu" },
  },
};
/* Başkentteki yerleri (krokide, meydanın ortasına göre) */
export const HUKUMDAR = [0, -14.4], ZIRHCI = [-10.28, 12.26], EGITMEN = [-17.6, 4.6];

/* ================================================================ Yaratıklar */
/* Eski kimlik -> yeni hâli. Kimlik değişmez ki defter, ganimet ve görevler bozulmasın. */
const YARATIK = {
  /* Asteron çevresi (Sv 1-10) */
  snow_boar: { name: "Yaban Domuzu", level: 2 },
  frost_wolf: { name: "Bozkır Kurdu", level: 3, tint: [1.12, 1.0, 0.82] },
  storm_wolf: { name: "Bozkır Kurtbaşı", title: "Elit", level: 6, tint: [1.2, 1.02, 0.78] },
  ice_spider: { name: "Orman Goblini", level: 8, model: "goblin", tint: [0.86, 1.08, 0.76], scale: 1 },
  glacier_orc: { name: "Kaya Orku", level: 10, tint: [1, 0.95, 0.86] },
  /* Noxar çevresi (Sv 1-10) */
  bog_goblin: { name: "Bataklık Goblini", level: 2, tint: [0.72, 0.7, 0.95] },
  night_spider: { name: "Gölge Kurdu", level: 3, model: "wolf", tint: [0.42, 0.36, 0.62], scale: 1 },
  goblin_chief: { name: "Gölge Sürüsünün Başı", title: "Elit", level: 6, model: "wolf", tint: [0.36, 0.28, 0.58], scale: 1.5 },
  skeleton: { name: "Lanetli Örümcek", level: 9, model: "spider", tint: [0.72, 0.5, 1.1], scale: 1 },
  cursed_knight: { name: "Lanetli Asker", level: 10, tint: [0.72, 0.66, 0.9] },
};
/* Kanlı Sınır (Sv 25-50): [kimlik, ad, model, gücünün kökü, seviye, boy, renk, unvan] */
const SINIR = [
  ["ks_sirtlan", "Leş Sırtlanı", "wolf", "ash_wolf", 26, 1.12, [1.25, 0.72, 0.6]],
  ["ks_firari", "Firari Asker", "soldier", "glacier_orc", 30, 1.02, [1, 1, 1]],
  ["ks_okcu", "Firari Okçu", "scout", "bone_archer", 31, 1, [0.9, 0.72, 0.64]],
  ["ks_yagmaci", "Sınır Yağmacısı", "orc", "glacier_orc", 35, 1.08, [1.2, 0.74, 0.62]],
  ["ks_hortlak", "Siper Hortlağı", "skeleton", "cursed_knight", 40, 1.06, [1.1, 0.78, 0.7]],
  ["ks_golem", "Kan Taşı Golemi", "guardian", "stone_golem", 47, 0.9, [1.35, 0.55, 0.48]],
  ["ks_avci", "Kan Avcısı", "captain", "glacier_orc", 42, 1.32, [1, 1, 1], "Elit"],
];
EK_CANAVAR.push(...SINIR);
window.eldoria.defterEk = [["sinir", "Kanlı Sınır", SINIR.map((m) => m[0])]];
/* Sınırda düşenler seviyeye göre: 35'e kadar 30'luk, sonrası 40'lık takım */
const SINIR_ESYA = (lv, elit) => {
  const k = lv < 36 ? 30 : 40, s = elit ? 9 : 1, o = (item, chance, min = 1, max = 1) => ({ item, chance: Math.min(1, +(chance * s).toFixed(3)), min, max });
  return [{ item: "dark_ore", chance: elit ? 1 : 0.5, min: 1, max: elit ? 4 : 2 }, { item: "health_potion", chance: 0.05, min: 1, max: 1 }, { item: "mana_potion", chance: 0.04, min: 1, max: 1 }, o(`class_weapon_${k === 30 ? 7 : 8}`, 0.022), o(`k${k}_migfer`, 0.022), o(`k${k}_zirh`, 0.02), o(`k${k}_yuzuk`, 0.013), ...["eldiven", "cizme", "kolye", "kupe", "pantolon", "ikinci"].map((x) => o(`k${k}_${x}`, 0.009)), ...(elit ? [{ item: TOZ, chance: 0.6, min: 1, max: 2 }] : [])];
};
/* Güneydeki eski sürülerin yerine kim geçer */
const SINIR_YER = { wild_boar: ["ks_sirtlan"], ash_wolf: ["ks_firari", "ks_firari", "ks_okcu"], ember_goblin: ["ks_yagmaci"], magma_golem: ["ks_hortlak", "ks_golem", "ks_hortlak"], alpha_wolf: ["ks_avci"] };

/* ================================================================ Birinci bölüm: Yeni Bir Miras */
export const ZINCIR = 6;
export const adimId = (k, n) => `${k}_s0${n}`;
const BOLUM1 = {
  ice: [
    { name: "Kralın Çağrısı", giver: "", turnin: "hukumdar_ice", text: "Kral Aldric yeni savaşçıları sarayın önünde bekliyor.", done: "Demek sıradaki sensin. Dinle: Drakonia kuzey sınırımızı aştı, köylerimiz sahipsiz kaldı. Bir orduyu ayakta tutan şey, tarlasına çıkabilen halktır. İlk emrin bu: Asteron'un çevresini temizle.", o: ["talk", "hukumdar_ice", 1, "Kral Aldric'ten emir al"], sv: 1 },
    { name: "İlk Av", giver: "hukumdar_ice", turnin: "trainer_ice", text: "Kurt Korusu'nda bozkır kurtları sürü tutmuş. Beşini avla, sonra eğitim alanında Rowan'ı bul.", done: "Beş kurt, bir çizik. Fena başlangıç değil. Ama o pas tutmuş demirle çok uzağa gidemezsin.", o: ["kill", "frost_wolf", 5, "Bozkır Kurdu avla"], sv: 1 },
    { name: "İlk Silah, İlk Zırh", giver: "trainer_ice", turnin: "smith_ice", text: "Garrick'in ocağı yanıyor ama derisi bitti. Buğday Tarlaları'ndaki yaban domuzlarından dört post getir. Kılıç ondan, zırh Brenna'dan.", done: "Postlar sağlam. Al, bu silah senin; ilk kez senin elinde ses verecek. Zırhını da Brenna dikti, düğmesine kadar dua etti.", o: ["collect", "boar_hide", 4, "Domuz postu topla"], sv: 2, esya: [["class_weapon_2~n", 1], ["leather_armor~n", 1], ["health_potion", 3]] },
    { name: "Sürünün Başı", giver: "smith_ice", turnin: "trainer_ice", text: "Yeni çelik sınanmadan çelik değildir. Korunun ucunda sürüyü yöneten iri bir kurtbaşı var. Elittir, sıradan bir kurt sanma.", done: "", o: ["kill", "storm_wolf", 1, "Bozkır Kurtbaşı'nı yen"], sv: 3, oto: 1, esya: [["leather_cap~n", 1], ["k04_eldiven~n", 1]] },
    { name: "Eğitmene Dönüş", giver: "smith_ice", turnin: "trainer_ice", text: "Kurtbaşının boynunda kararmış bir taş parçası buldun. Sıcak değil, soğuk da değil. Onu Savaşçı Eğitmeni Rowan'a göster.", done: "Bu taşı daha önce gördüm. Kuzeyde, bir köyün küllerinin arasında. Kimseye anlatma. Kralın bilmesi yeter.", o: ["talk", "trainer_ice", 1, "Savaşçı Eğitmeni Rowan'a dön"], sv: 3, esya: [["k04_cizme~n", 1], ["mana_potion", 3]] },
    { name: "İlk Krallık Görevi", giver: "trainer_ice", turnin: "hukumdar_ice", text: "Goblinler o taşlardan topluyor. Goblin Geçidi'ndeki orman goblinlerinden altısını yen, ne bulduysan Kral'a götür. Bu artık bir av değil, krallık görevi.", done: "İki parça daha. Kadim Çekirdek'ten koptuklarını söyleyen bilginler var; susmalarını isteyenler de. Sen artık Valtheria'nın savaşçısısın. Kayıp topraklara gidecek adam arıyordum, buldum.", o: ["kill", "ice_spider", 6, "Orman Goblini yen"], sv: 4, esya: [["scout_helm~n", 1], ["k04_kolye~n", 1], ["ash_ring~n", 1], [TOZ, 2]], seref: 40 },
  ],
  shadow: [
    { name: "Hükümdarın Emri", giver: "", turnin: "hukumdar_shadow", text: "Hükümdar Velmora yeni savaşçıları Karanlık Saray'ın önünde bekliyor.", done: "Yaklaş. Valtheria bizi karanlığa mahkûm etti, biz karanlığı kendimize ev yaptık. Ama ev bile başıboş kalınca dişlerini gösterir. İlk emrin: Noxar'ın çevresindeki sürüyü sustur.", o: ["talk", "hukumdar_shadow", 1, "Hükümdar Velmora'dan emir al"], sv: 1 },
    { name: "İlk Av", giver: "hukumdar_shadow", turnin: "trainer_shadow", text: "Gölge Korusu'nda gölge kurtları sürü tutmuş. Beşini avla, sonra eğitim alanında Kael'i bul.", done: "Beşini de duymadan indirdin. Ben duydum, o başka. Elindeki demir ise sana yakışmıyor.", o: ["kill", "night_spider", 5, "Gölge Kurdu avla"], sv: 1 },
    { name: "İlk Silah, İlk Zırh", giver: "trainer_shadow", turnin: "smith_shadow", text: "Draven'in mor ateşi yanıyor, eksiği deri. Fısıltı Bataklığı'ndaki goblinlerin sırtında dolaşan çalıntı postlardan dördünü getir. Silah ondan, zırh Morgrim'den.", done: "Postlar bizimmiş zaten, damgası duruyor. Al, bu silah karanlıkta bile seni bulur. Zırhın da hazır; Morgrim gülümsedi, bu iyiye işarettir.", o: ["collect", "boar_hide", 4, "Çalıntı post topla"], sv: 2, esya: [["class_weapon_2~n", 1], ["leather_armor~n", 1], ["health_potion", 3]] },
    { name: "Sürünün Başı", giver: "smith_shadow", turnin: "trainer_shadow", text: "Yeni silah kan tanımadan senin olmaz. Korunun ucunda sürüyü yöneten iri bir gölge var. Elittir, gözlerine bakma.", done: "", o: ["kill", "goblin_chief", 1, "Gölge Sürüsünün Başı'nı yen"], sv: 3, oto: 1, esya: [["leather_cap~n", 1], ["k04_eldiven~n", 1]] },
    { name: "Eğitmene Dönüş", giver: "smith_shadow", turnin: "trainer_shadow", text: "Canavarın göğsünde mor ışık saçan bir taş parçası buldun. Işığı nabız gibi atıyor. Onu Savaşçı Eğitmeni Kael'e göster.", done: "Bu ışık göğümüzdekiyle aynı. Bilginler buna gücün doğuşu diyor. Ben bir şeyin uyandığını düşünüyorum. Bunu yalnız Hükümdar bilsin.", o: ["talk", "trainer_shadow", 1, "Savaşçı Eğitmeni Kael'e dön"], sv: 3, esya: [["k04_cizme~n", 1], ["mana_potion", 3]] },
    { name: "İlk Krallık Görevi", giver: "trainer_shadow", turnin: "hukumdar_shadow", text: "Lanetli örümcekler o taşların çevresine ağ örüyor. Örümcekli Mezarlar'da altısını yen, ne bulduysan Hükümdar'a götür. Bu artık bir av değil, krallık görevi.", done: "İki parça daha, demek her yere dağılmışlar. Kadim Çekirdek bizi çağırıyor. Sen artık Drakonia'nın savaşçısısın. Kayıp topraklara gidecek birini arıyordum; karanlık seni seçti.", o: ["kill", "skeleton", 6, "Lanetli Örümcek yen"], sv: 4, esya: [["scout_helm~n", 1], ["k04_kolye~n", 1], ["ash_ring~n", 1], [TOZ, 2]], seref: 40 },
  ],
};
const ODUL = [[60, 40], [170, 60], [260, 90], [900, 110], [800, 90], [1000, 220]]; // [deneyim, altın]

/* ================================================================ Verinin iki krallığa çevrilmesi */
const donuk = (n, i) => Math.abs(Math.sin(n * 12.9898 + i * 78.233) * 43758.5453) % 1;
const kesim = (x, z) => {
  if (Math.hypot(x, z) < 47) return "orta";
  const a = (Math.atan2(x, z) * 180) / Math.PI, d = (b) => Math.abs(((a - b + 540) % 360) - 180);
  return d(180) < 60 ? "S" : d(60) < 60 ? "KD" : "KB";
};
const zemin = (z, veri) => {
  const sinirDisi = (p) => Math.abs(p.x) > 200 || Math.abs(p.z) > 200;
  z.name = TOPRAK;
  for (const r of z.regions) if (YER[r.name] && !sinirDisi(r)) r.name = YER[r.name];
  z.stones.forEach((t, i) => (t.name = TAS[i]));
  /* Güneyin güvenli bölgesi kalmadı: haritanın dışına, görünmeyen bir noktaya taşınır (motor üç krallık bekler) */
  Object.assign(z.safe.find((s) => s.f === 0), { x: 0, z: -9000, r: 0.5, sx: 0, sz: -9000 });

  /* ---- Eşyalar ---- */
  const yeni = [], ekle = (m, x, y, r = 0, s = 1, f = 0) => yeni.push({ m, x: +x.toFixed(2), z: +y.toFixed(2), r: +(((r % 360) + 360) % 360).toFixed(1), s: +s.toFixed(2), f });
  const KENT = /^(tezgah_|kiraz|saksi|bank|cesme|bayrak_ip|house_|cart|forge|dummy|saman|fener|gecit|crate|barrel|iskele|well|tent|torch|banner_|monument)/;
  z.props.forEach((p, i) => {
    if (sinirDisi(p)) return void yeni.push(p);
    const b = kesim(p.x, p.z), q = donuk(i, 1), kr = Math.hypot(p.x, p.z + 108);
    if (b === "KB") {
      /* Valtheria: kar kalktı, çayır ve meşe geldi */
      if (p.m === "pine_snow") p.m = q < 0.45 ? "oak" : q < 0.8 ? "pine_a" : "pine_b";
      else if (p.m === "rock_snow") p.m = "rock_a";
      else if (p.m === "ice_spike") return void yeni.push({ ...p, m: "bush", s: +(p.s * 1.25).toFixed(2) }, { ...p, m: "flowers", x: p.x + 0.9 });
      else if (p.m === "dead_tree") p.m = q < 0.75 ? "oak" : "stump";
      else if (p.m === "castle_ice") p.m = "castle_ice";
      else if (p.m === "peak") p.m = "mountain";
      else if (p.m === "bones" || p.m === "ribs") return;
    } else if (b === "S") {
      if (kr < 32) {
        /* Eski kent: Kanlı Kale'nin yıkıntısı */
        if (KENT.test(p.m)) {
          if (/^house_/.test(p.m)) return ekle("wall_ruin", p.x, p.z, p.r, 1.05), ekle("rubble", p.x + 1.4, p.z - 0.8, p.r + 40, 1.4), ekle("log", p.x - 1.6, p.z + 1.2, p.r + 70, 1);
          if (/^tezgah_/.test(p.m)) return q < 0.6 ? ekle("barricade", p.x, p.z, p.r) : ekle("rubble", p.x, p.z, p.r, 1.5);
          if (/^kiraz/.test(p.m)) return ekle("dead_tree", p.x, p.z, p.r, p.s);
          if (p.m === "monument") return ekle("column_broken", p.x, p.z, 30, 1.5), ekle("rubble", p.x + 1.6, p.z + 0.6, 0, 1.6);
          if (p.m === "torch") return ekle("brazier", p.x, p.z, p.r);
          if (/^banner_/.test(p.m)) return ekle(q < 0.5 ? "banner_ice" : "banner_shadow", p.x, p.z, p.r + 20 * (q - 0.5), 1, q < 0.5 ? 1 : 2);
          if (p.m === "crate" || p.m === "barrel") return q < 0.4 ? ekle("rubble", p.x, p.z, p.r) : undefined;
          return;
        }
        if (p.m === "wall" && q < 0.42) return ekle("wall_ruin", p.x, p.z, p.r, 1.1), ekle("rubble", p.x, p.z + 1.2, p.r, 1.5);
        if (p.m === "flowers" || p.m === "bush") return q < 0.4 ? ekle("rubble", p.x, p.z, p.r) : undefined;
      } else if (Math.hypot(p.x - 82, p.z + 102) > 22) {
        if (p.m === "oak_red") p.m = q < 0.52 ? "dead_tree" : "oak_red";
        else if (p.m === "pine_a") p.m = q < 0.6 ? "dead_tree" : "stump";
        else if (p.m === "flowers") return q < 0.5 ? ekle("bones", p.x, p.z, p.r, 0.9) : undefined;
        else if (p.m === "fern") return ekle("rubble", p.x, p.z, p.r);
        else if (p.m === "bush") p.m = q < 0.5 ? "bush" : "rock_c";
        else if (/^(house_|tent|banner_fire|barrel|crate|log|saman)/.test(p.m) && p.m !== "log" && q < 0.5) return ekle("barricade", p.x, p.z, p.r);
      }
    } else if (b === "orta" && Math.hypot(p.x, p.z + 48) < 12) {
      /* Eski güney kampı */
      if (p.m === "tent") return ekle("wall_ruin", p.x, p.z, p.r);
      if (p.m === "banner_fire") return ekle("skull", p.x, p.z, p.r, 0.6);
    } else if (p.m === "banner_fire") p.m = q < 0.5 ? "banner_ice" : "banner_shadow";
    if (p.m === "gecit" && b === "S") return;
    yeni.push(p);
  });
  /* Kuşatmadan kalanlar: iki krallık da bu kaleyi almak ister */
  for (const [m, x, y, r, s, f] of [
    ["mancinik", -9.5, 37, 188, 1, 1], ["mancinik", 11, 40, 172, 1, 2], ["kocbasi", 0.6, 30.5, 182, 1, 1], ["barricade", -5.6, 33, 12, 1, 1], ["barricade", 6.2, 34.6, -14, 1, 2], ["barricade", -13, 44, 30, 1, 1], ["barricade", 15.4, 46, -24, 1, 2],
    ["banner_ice", -12.4, 40.6, 8, 1.05, 1], ["banner_shadow", 14.2, 43.4, -10, 1.05, 2], ["ribs", -25, 38, 40, 1.1, 0], ["skull", 27, 36, -30, 0.9, 0], ["grave", -19, 47, 10, 1, 0], ["grave", -17.2, 48.4, -8, 1, 0], ["grave", -21, 49, 22, 1, 0], ["grave", 20, 50, 14, 1, 0], ["grave", 22.2, 49.2, -12, 1, 0],
    ["brazier", -3.6, 20.4, 0, 1, 0], ["brazier", 3.6, 20.4, 0, 1, 0], ["statue", 0, 0, 180, 1.2, 0],
  ]) { const [X, Z] = yerlestir(0, x, y); ekle(m, X, Z, r, s, f); }
  /* Sarayların önü: hükümdarın iki yanında sancak ve ateş */
  for (const k of [1, 2]) {
    const koy = (m, x, y, r = 0, s = 1) => { const [X, Z] = yerlestir(k, x, y); ekle(m, X, Z, r + k * 120, s, k); };
    for (const s of [1, -1]) koy("brazier", 2.7 * s, -14.8), koy(k === 1 ? "banner_ice" : "banner_shadow", 3.9 * s, -15.2, 0, 1.1);
    koy("dummy", -20.4, 9.4, 115); koy("dummy", -18.6, 11.0, 130); koy("saman", -16.8, 10.4, 140);
    if (k === 2) for (const [x, y, s] of [[-7.2, 17.6, 1.1], [9, -8.6, 1], [-17.1, -5.6, 1.15], [11.3, 15.3, 1.2]]) koy("crystal", x, y, x * 20, s);
  }
  z.props = yeni;

  /* ---- Yaratık yerleri ---- */
  const say = {};
  for (const s of z.spawns) {
    if (sinirDisi(s)) continue;
    const l = kesim(s.x, s.z) === "S" ? SINIR_YER[s.monster] : null;
    if (l) (say[s.monster] = (say[s.monster] ?? -1) + 1), (s.monster = l[say[s.monster] % l.length]);
  }
  /* Kale avlusu */
  for (const [m, x, y, r, n] of [["ks_firari", -8, 4, 3.5, 3], ["ks_okcu", 9, 6, 3, 2], ["ks_golem", 0, -10, 3, 2]]) { const [X, Z] = yerlestir(0, x, y); z.spawns.push({ monster: m, x: +X.toFixed(2), z: +Z.toFixed(2), r, count: n }); }

  /* ---- Kişiler ve bölgeler ---- */
  z.npcs = z.npcs.filter((n) => !/_fire$/.test(n.id));
  z.objects = z.objects.filter((o) => o.id !== "chest_fire");
  for (const [k, f] of [["ice", 1], ["shadow", 2]]) {
    const koy = (id, [x, y], yaw) => { const [X, Z] = yerlestir(f, x, y), e = { id, x: +X.toFixed(2), z: +Z.toFixed(2), yaw: +((yaw + f * 120 + 360) % 360).toFixed(1) }, var_ = z.npcs.find((n) => n.id === id); var_ ? Object.assign(var_, e) : z.npcs.push(e); };
    koy("hukumdar_" + k, HUKUMDAR, 0);
    koy("zirhci_" + k, ZIRHCI, bak(...ZIRHCI));
    koy("trainer_" + k, EGITMEN, bak(...EGITMEN));
    /* Kentin içindeki yerler: adı haritanın altında yazar */
    for (const [ad, x, y, r] of [[KRALLIK[k].saray, 0, -21, 8.5], ["Eğitim Alanı", -19.2, 7.2, 5.4]]) { const [X, Z] = yerlestir(f, x, y); z.regions.unshift({ name: ad, x: +X.toFixed(2), z: +Z.toFixed(2), r }); }
  }
  /* Güneyin tamamı */
  z.regions.push({ name: "Kanlı Sınır", x: 0, z: -104, r: 78 });
  void veri;
  return z;
};

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  /* Krallıklar: ikisi de aynı güçte */
  const ESIT = { atk: 0.04, def: 0.05, crit: 0, speed: 0, passive: "Saldırı +%4, savunma +%5" };
  yaz("factions", oku("factions").map((f) => {
    const k = KRALLIK[f.id];
    if (!k) return { ...f, ...ESIT, name: "Sahipsiz", kingdom: "Kanlı Sınır", capital: "Kanlı Kale", theme: "İki krallığın kavgalı toprağı", color: "#B8452E", desc: "Kimsenin toprağı." };
    return { ...f, ...ESIT, name: k.ad, kingdom: k.ad, capital: k.baskent, theme: k.tur, color: k.renk, accent: k.vurgu, desc: k.yazi };
  }));
  /* Sınıflar: önce Valtheria'nın üçü, sonra Drakonia'nın üçü */
  const cl = oku("classes");
  yaz("classes", SINIF_SIRA.map((id) => { const c = cl.find((x) => x.id === id), y = SINIFLAR[id]; return { ...c, role: y.rol.join(", "), desc: y.yazi }; }));
  yaz("skills", oku("skills").map((s) => (s.id === "ice_shield" ? { ...s, name: "Onur Kalkanı", desc: "Çevrendekileri sersemletir ve canının %35'i kadar kalkan verir. Sana vuran yavaşlar." } : s.id === "night_veil" ? { ...s, name: "Karanlığın Örtüsü" } : s)));

  /* Yaratıklar */
  const mon = oku("monsters"), bul = Object.fromEntries(mon.map((m) => [m.id, m]));
  for (const [id, y] of Object.entries(YARATIK)) {
    const m = bul[id], g = y.level === m.level ? null : tasiGuc(m.level, y.level);
    if (g) Object.assign(m, { hp: Math.round(m.hp * g.hp), atk: Math.round(m.atk * g.atk), def: Math.round(m.def * g.def), xp: Math.round(m.xp * (y.level / m.level) ** 1.25) });
    Object.assign(m, y);
    if (id === "storm_wolf" || id === "goblin_chief") Object.assign(m, { hp: Math.round(m.hp * 1.35), xp: Math.round(m.xp * 1.2) });
  }
  /* Drakonia'nın ilk görevindeki postlar goblinlerden çıkar */
  for (const id of ["snow_boar", "bog_goblin"]) { const d = (bul[id].drops ??= []), p = d.find((x) => x.item === "boar_hide"); p ? (p.chance = Math.max(p.chance, 0.7)) : d.push({ item: "boar_hide", chance: 0.7, min: 1, max: 1 }); }
  /* Kurt tılsımı kurttan düşsün */
  for (const id of ["night_spider", "goblin_chief"]) for (const x of bul[id].drops ?? []) if (/_tilsimi$/.test(x.item)) x.item = "kurt_tilsimi";
  for (const [id, , , , lv, , , elit] of SINIR) {
    const m = bul[id];
    m.drops = SINIR_ESYA(lv, !!elit);
    if (elit) Object.assign(m, { hp: Math.round(m.hp * 4.2), atk: Math.round(m.atk * 1.35), xp: m.xp * 6, gold: m.gold.map((v) => v * 8), respawn: 120 });
  }
  /* Defterde en sona: sıra eski kayıtlardaki sayılarla eşleşir */
  DEFTER.push(...SINIR.map((m) => m[0]));
  /* Cephe askerleri Kanlı Sınır'ın seviyesinde; üçüncü krallığın askeri yok */
  const ASKER = { ice_soldier: ["Valtheria Askeri", 28], ice_captain: ["Valtheria Komutanı", 32], shadow_soldier: ["Drakonia Askeri", 28], shadow_captain: ["Drakonia Komutanı", 32] };
  for (const [id, [name, lv]] of Object.entries(ASKER)) {
    const m = bul[id], g = tasiGuc(m.level, lv);
    Object.assign(m, { name, level: lv, hp: Math.round(m.hp * g.hp * 1.4), atk: Math.round(m.atk * g.atk * 1.9), def: Math.round(m.def * g.def), xp: Math.round(m.xp * g.xp), gold: m.gold.map((v) => Math.round((v * lv) / 12)) });
  }
  yaz("monsters", mon.filter((m) => m.faction !== "fire"));

  /* Kişiler */
  const koy = oku("npcs");
  for (const k of ["ice", "shadow"])
    for (const [rol, y] of Object.entries(KISI[k])) {
      const id = `${rol}_${k}`, var_ = koy.find((n) => n.id === id);
      if (var_) Object.assign(var_, y);
      else koy.push({ ...koy.find((n) => n.id === (rol === "zirhci" ? "smith_" : "trainer_") + k), id, role: rol === "zirhci" ? "smith" : "quest", ...y });
    }
  yaz("npcs", koy);

  /* Görevler: eski ana görevler kalkar, yerine birinci bölüm gelir */
  const q = oku("quests").filter((g) => g.faction !== "fire" && !/^(ice|shadow)_\d\d$/.test(g.id)).map((g) => (/_r\d$/.test(g.id) ? { ...g, minLevel: 25 } : g));
  const bolum = Object.entries(BOLUM1).flatMap(([k, l]) => l.map((a, i) => ({
    id: adimId(k, i + 1), faction: k, name: a.name, giver: a.giver, turnin: a.turnin, minLevel: a.sv, text: a.text, done: a.done || a.text, objective: { type: a.o[0], target: a.o[1], count: a.o[2], label: a.o[3] },
    rewards: { xp: ODUL[i][0], gold: ODUL[i][1], ...(a.seref ? { honor: a.seref } : {}), items: (a.esya ?? [["health_potion", 2]]).map(([item, n]) => ({ item, n })) }, next: i + 1 < l.length ? adimId(k, i + 2) : anaId(k, 2, 1),
  })));
  /* Motor her krallıkta sahipsiz bir ilk görev arar */
  const bos = { ...bolum[0], id: "fire_s01", faction: "fire", next: "" };
  yaz("quests", [...bolum, bos, ...q]);
  yaz("zone", zemin(oku("zone"), mon));
  yaz("items", oku("items").map((e) => (e.id === "mana_potion" ? { ...e, name: "Mana İksiri", ...(e.desc ? { desc: e.desc.replace(/\b[Öö]z\b/g, "mana") } : {}) } : e)));
  /* Kalan eski adlar */
  for (const ad in metin) if (ad.startsWith("Data/")) metin[ad] = cevir(metin[ad]);
};

/* ================================================================ Karakter: krallık sınıftan gelir */
sar(E.Character, "Create", (eski, veri, ad, k, sinif) => {
  const c = eski(veri, ad, krallikId(sinif), sinif);
  if (c) c.Ek.v2 = 1;
  return c;
});
/* 1.x kaydı: krallık sınıfa göre belirlenir, Yalaz artık Savaşçı'dır; seviye, altın, eşya ve geçmiş kalır */
const PALA = { iron_falchion: "rusty_sword", ember_falchion: "village_sword", hell_fang: "ash_fang", oath_breaker: "banner_blade", doom_falchion: "dragon_cleaver", gok_pala: "gok_kiran", ef_yalaz: "ef_warrior", ...Object.fromEntries([30, 40, 50, 60, 70, 80].map((n) => [`k${n}_yalaz`, `k${n}_warrior`])) };
const gez = (o, f) => (Array.isArray(o) ? o.map((x) => gez(x, f)) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, gez(v, f)])) : f(o));
export const kayitTasi = (o) => {
  const eskiSinif = o.class;
  if (o.class === "yalaz") {
    o.class = "warrior";
    o.spec = { destroyer: "berserker", oathblood: "guardian" }[o.spec] ?? "";
    for (const a of ["bag", "equip", "depo"]) if (o[a]) o[a] = gez(o[a], (v) => { if (typeof v !== "string") return v; const [id, ...n] = v.split("~"); return PALA[id] ? [PALA[id], ...n].join("~") : v; });
  }
  const k = krallikId(o.class), once = o.faction;
  o.faction = k;
  const ad = (id) => id.replace(/^(fire|ice|shadow)_/, k + "_");
  if (o.quests) o.quests = Object.fromEntries(Object.entries(o.quests).map(([id, n]) => [ad(id), n]));
  if (Array.isArray(o.done)) o.done = [...new Set(o.done.map(ad))];
  /* Eski yer artık başka bir ülke olabilir: başkentte uyanır */
  delete o.x;
  delete o.z;
  return { o, eskiSinif, once };
};
sar(E.Character, "FromJson", (eski, veri, j) => {
  let tasindi = null, ek = {};
  try {
    const h = j.$get$String("ek");
    ek = h.IsNull ? {} : JSON.parse(h.ToString());
    if (!ek.v2) {
      tasindi = kayitTasi(JSON.parse(j.ToString()));
      j = E.Json.Parse(JSON.stringify(tasindi.o));
    }
  } catch (e) {
    console.warn("Kayıt taşınamadı", e);
  }
  const c = eski(veri, j);
  if (!c) return c;
  c.Ek.v2 = 1;
  if (tasindi) c.$tasindi = tasindi;
  const ilk = adimId(c.Faction.Id, 1);
  if (![...Array(ZINCIR)].some((_, i) => c.Completed.Contains(adimId(c.Faction.Id, i + 1)) || c.Quests.ContainsKey(adimId(c.Faction.Id, i + 1)))) c.Quests.set_Item(ilk, 0);
  return c;
});
yontem(E.World, "AddPlayer", function (eski, c) {
  const p = eski(c);
  if (c.$tasindi) (p.$tasindi = c.$tasindi), (c.$tasindi = null), (p.$tasiHaber = this.Time + 2.5);
  /* Yeni eklenen bölümün ilk adımı, eski kayıtta da kutuda hazır dursun */
  siradaki(this, p);
  return p;
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (p.$tasiHaber && this.Time > p.$tasiHaber) {
    p.$tasiHaber = 0;
    this.Emit(olay({ T: "tsn", S: p.$tasindi.eskiSinif, OnlyFor: p.Id }));
  }
});
sar(E.RoomHost, "Must", (eski, t) => t === "tsn" || eski(t));

/* ================================================================ Zincirin akışı: her adım bir öncekinin bittiği yerde başlar */
const OTO = /_s04$/;
const bolumu = (k, id) => [1, 2, 3, 4, 5, 6].find((b) => bolumGorevleri(k, b).at(-1) === id) ?? 0;
const serbest = (w, fn) => { const y = w.NearNpcId; w.NearNpcId = () => true; try { fn(); } finally { Object.hasOwn(w, "NearNpcId") ? delete w.NearNpcId : (w.NearNpcId = y); } };
const siradaki = (w, p) => {
  const id = ANA_ZINCIR[p.C.Faction.Id]?.find((x) => !p.C.Completed.Contains(x)), g = id && w.Data.Quest(id);
  if (g && !p.C.Quests.ContainsKey(id) && p.C.CanAccept(w.Data, g)) serbest(w, () => w.AcceptQuest(p, g));
};
yontem(E.World, "TurnInQuest", function (eski, p, g) {
  const once = p.C.Completed.Contains(g.Id);
  eski(p, g);
  const k = p.C.Faction.Id;
  if (once || !ANA_ZINCIR[k]?.includes(g.Id) || !p.C.Completed.Contains(g.Id)) return;
  /* Zincirin verdiği takım verildiği anda kuşanılır; elindeki daha iyiyse çantada kalır */
  for (const o of g.Items) {
    const d = this.Data.ResolveItem(o.Item, p.C.Class), i = d?.IsEquipment ? p.C.Bag.findIndex((b) => b?.Def.Id === d.Id) : -1, b = p.C.Bag[i];
    if (b && (!p.C.Equip[b.Def.Type] || p.C.Equip[b.Def.Type].Def.Level < b.Def.Level) && p.C.EquipProblem(b) == null) this.EquipItem(p, i);
  }
  const s = g.Next && this.Data.Quest(g.Next);
  /* Sonraki adımı veren kişi bu değilse de görev kutusunda hemen görünsün */
  if (s && p.C.CanAccept(this.Data, s)) serbest(this, () => this.AcceptQuest(p, s));
  const b = bolumu(k, g.Id);
  if (b) this.Emit(olay({ T: "blm", N: b, S: k, OnlyFor: p.Id }));
});
yontem(E.World, "QuestProgress", function (eski, p, tur, ne) {
  eski(p, tur, ne);
  if (tur !== "kill") return;
  const g = this.Data.Quest(adimId(p.C.Faction.Id, 4));
  if (g && OTO.test(g.Id) && p.C.Quests.ContainsKey(g.Id) && p.C.QuestReady(g)) serbest(this, () => this.TurnInQuest(p, g));
});
/* Seviyesi yeten adım kendiliğinden başlar */
yontem(E.World, "GainXp", function (eski, p, n) {
  const L = p.C.Level;
  eski(p, n);
  if (p.C.Level === L) return;
  siradaki(this, p);
});
/** Zincirin kaçıncı adımındayız (0-6; 6 bitti) */
export const bolum1 = (c) => { let n = 0; while (n < ZINCIR && c.Completed.Contains(adimId(c.Faction.Id, n + 1))) n++; return n; };

/* ================================================================ Yer adları ve yazılar */
sar(E.Hud, "RegionNote", (eski, veri, ad) => {
  if (ad === "Kanlı Sınır" || ad === "Kanlı Sınır Meydanı") return "İki krallık burada savaşır · Sv 25-50";
  if (ad === "Kanlı Kale") return "Onu tutan yolu tutar";
  return eski(veri, ad);
});
/* Kentin içindeki küçük yerler büyük yazıyla duyurulmaz */
const IC = new Set([KRALLIK.ice.saray, KRALLIK.shadow.saray, "Eğitim Alanı"]);
yontem(E.Hud, "Banner", function (eski, ad, ...a) {
  if (!IC.has(ad)) eski(ad, ...a);
});
/* İki krallığın renkleri */
{
  const renk = (h) => new U.Color(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
  E.Hud.SideColors[0] = renk("#B8452E");
  E.Hud.SideColors[1] = renk(KRALLIK.ice.renk);
  E.Hud.SideColors[2] = renk(KRALLIK.shadow.renk);
}
export { V, Text, oyun, xpTaban };
