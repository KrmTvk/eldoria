// ELDORIA 1.16.0: altı sınıfın altı hikâyesi. Burada yalnız yazılar ve adımların sırası durur; hikaye.js oynatır.
//   Satır: "kim: söz", "ben: söz" ya da "- anlatım".  {ad} oyuncunun adı; {S} başkent, {Sde} başkentte, {Sye} başkente, {Snin} başkentin
//   İz: [yer, başlık, yazı, model, bakış [x, z, yükseklik, uzaklık]]
//   Yer: ev(x, z) kendi ülkende, dy(diyar, x, z) bir diyarda, [x, z] bulunulan yerin ortasına göre
const ev = (x, z) => ({ ev: [x, z] });
const dy = (d, x, z) => ({ d, k: [x, z] });
/* Adımlar */
const K = (...s) => ({ t: "usta", s });
const G = (ad, alt, gece) => ({ t: "gir", ad, alt, gece });
const S = (k, ...s) => ({ t: "sahne", k, s });
const Y = (y, yazi, k, s, o) => ({ t: "git", y, yazi, k, s, ...o });
const I = (yazi, nokta, o) => ({ t: "iz", yazi, nokta, ...o });
const D = (yazi, dalga, o) => ({ t: "savas", yazi, dalga, ...o });
const A = (yazi, tas, son, dalga, o) => ({ t: "ayin", yazi, nokta: tas, son, dalga, ...o });
const B = (kim, yazi, o) => ({ t: "duello", kim, yazi, ...o });
const H = (yazi, nokta, nobet, o) => ({ t: "sessiz", yazi, nokta, nobet, ...o });
const Q = () => ({ t: "secim" });
const GECE10 = "On yıl önce, Sönen Gece";

/* Bölümlerin açıldığı seviyeler */
export const SV = [2, 5, 8, 11, 14, 17];
/* Ülke dışındaki yerler: kamp ve ev */
const KIR = ev(-36, 70), TEPE = ev(12, 52), UZAK = ev(32, 72), YOL = ev(-16, 44), YOL2 = ev(-24, 63), ARKA = ev(-28, -32), DUZ = ev(16, 36), YOL3 = ev(32, 61);
const KAMP = dy("bozkir", -36, -52), KULUBE = dy("bozkir", 28, 58), SU = dy("batak", 36, -54), KERVAN = dy("col", 36, -50), ISSIZ = dy("col", -32, -56);
const cadir = [["tent", -6, 5, 130, 1], ["tent", 6.4, 5.6, 226, 1], ["brazier", 0, 5.4, 0, 0.9], ["crate", -3.4, 7.2, 20, 1], ["barrel", 3.6, 7.6, 0, 1], ["barricade", -7.4, -3.4, 60, 1], ["barricade", 7.6, -3.2, -60, 1]];

export const HIKAYE = {
  /* ================================================================ SAVAŞÇI */
  warrior: {
    ad: "Kırık Kalkan",
    giris: [
      "- On yıl önce bir gece, üç krallığın sancak ateşleri aynı anda söndü.",
      "- O gece Kartal Geçidi'nde kırk nöbetçi vardı. Kapı içeriden açıldı.",
      "- Sabah kar yağdı. Kırk kişiden bir tek sen ayağa kalktın.",
      "- Elinde yarım bir kalkan vardı. Kapıyı kimin açtığını hâlâ bilmiyorsun.",
    ],
    kisi: { usta: ["Yağız Usta", "Kalkan ustası", "npc_smith"], kutay: ["Kutay", "Geçit nöbetçisi", "warrior"], sungur: ["Sungur Bey", "Geçit komutanı", "captain"] },
    soz: ["usta: Kayışını sıkı tut. Kalkan kolundan önce gevşer.", "usta: Çelik iyi günde herkesi korur. Ben kötü gün için döverim."],
    parca: ["Kapı", "Sungur Bey geçidin kapısını açtı."],
    secim: [
      ["Gerçeği meydanda anlat", "Kutay'ın adı temize çıkar. Ama saklandığı yer de, komutanın utancı da herkesçe bilinir."],
      ["Kutay'ın sırrını sakla", "Yaşadığını yalnız sen ve babası bilirsiniz. Kapıyı kimin açtığını soranlara susarsın."],
    ],
    bolum: [
      ["Kırk Kişi", "Öbür yarısı bulunan kalkan, Kartal Geçidi'ndeki geceyi geri getirdi. Kapı içeriden açılmıştı.", [
        K(
          "usta: Gel, {ad}. Elindeki yarım kalkanı yıllardır onarmıyorum, kızıyorsun bana.",
          "usta: Dün bir çerçi geldi. Heybesinden bunu çıkardı. Öbür yarısını.",
          "ben: O, Kartal Geçidi'nde kalmıştı.",
          "usta: Kenarına bak. Kırılmamış, kesilmiş. Kayışı da içeriden kesilmiş.",
          "usta: Oğlum Kutay da o gece oradaydı. Bana hiç anlatmadın, ben de hiç sormadım. Şimdi soruyorum.",
        ),
        G("Kartal Geçidi", GECE10, 1),
        S({ kutay: [1.7, 1] },
          "kutay: Üşüdün mü? Ben üşüdüm. Sungur Bey yine tek mangal yaktırdı.",
          "kutay: Bak, {Snin} sancak ateşi. Buradan avuç içi kadar görünüyor.",
          "- Uzaktaki ışık titredi ve söndü. Ardından öbür ikisi.",
          "kutay: Üçü birden mi? {ad}, kalkanını al. Bir şey geliyor."),
        D("Kapıyı tut", ["akin*3", "akin*4", "akin*3 akinbas*1"], { dost: "kutay", yon: 180 }),
        S({ kutay: [1.7, 1] },
          "kutay: Sabaha kadar tutarız, duydun mu beni? Sabaha kadar!",
          "- Arkanda bir gıcırtı. Sürgü kalkıyor.",
          "ben: Kutay, kapı! Kapı açılıyor!"),
        S({}, "- Döndüğünde Kutay yanında değildi.", "- Sonra karanlık, sonra kar."),
        K(
          "usta: Demek kapı içeriden açıldı.",
          "ben: Kimin açtığını görmedim. Kutay da yanımda değildi. Bunu sana söyleyemedim.",
          "usta: Otuz yıldır kalkan döverim. Hiçbiri sahibine yalan söylemedi.",
          "usta: İki yarıyı perçinliyorum. Sen de bir gün geçide dön, bu kez gündüz gözüyle bak.",
        ),
      ]],
      ["Kapının Dili", "Sürgü kırılmamış, yağlanmıştı. Eşikte çocuk izleri vardı ve birileri geçitten sağ çıkanı arıyordu.", [
        K(
          "usta: Kapılar konuşur, {ad}. Sürgüsüne, kilidine, eşiğine bak. Ne dediklerini birlikte anlayalım.",
          "usta: Yalnız gitme demeyeceğim. Kırk kişiyle de gidildi.",
        ),
        G("Kartal Geçidi", "Bugün", 0),
        I("Kapıyı incele", [
          [[-2.4, 6.2], "Sürgü", "Kırık değil. Yağlanmış, sonra kaldırılmış. Aceleyle kapı açan biri sürgü yağlamaz.", "", [-3.05, 8.2, 1.4, 3]],
          [[2.4, 6.2], "Kilit", "İçinde paslanmış bir anahtar kalmış. Sapında geçit komutanının mührü var.", "", [3.2, 8.2, 1.1, 2.5]],
          [[0, 7.6], "Eşik", "Donmuş çamurda küçük ayak izleri. Onlarca. Hepsi içeri doğru, hepsi çocuk ayağı.", "ayak_izi"],
        ]),
        S({}, "ben: Düşman, çocukla gelmez.", "- Kayaların arkasında bir yay gerildi."),
        D("Pusuyu boz", ["kul*3 kulok*1", "kul*3 kulok*2"], { yon: 180 }),
        I("Düşenlerin üstünü ara", [[[0, -5], "Külyüzün kesesi", "Bir ferman: \"Geçitten sağ çıkanı bulun, konuşmadan susturun.\" Altında imza yerine altı çentik.", "loot_bag"]]),
        K(
          "usta: Altı çentik. Bu mühür değil, imza. Altı kişi.",
          "usta: Sen on yıldır {Sde} ortadasın, adın bilinir. Seni arasalar bulurlardı.",
          "ben: Aradıkları ben değilim. Başka biri daha kurtulmuş.",
          "usta: Git mezarları say, {ad}. Ben sayamadım.",
        ),
      ]],
      ["Kırk Mezar", "Kutay'ın mezarı boş çıktı. İçinde on yedi çift çocuk ayakkabısı vardı.", [
        K(
          "usta: Kırk mezar kazdık, birine girmedin. Otuz dokuzuna da kandil bırak, adlarını söyle.",
          "usta: Adını duyan ölü rahat yatar. Yatmayan olursa, işte onu anlarız.",
        ),
        A("Kandilleri yak", [
          [[-4.4, 3], "Korkut", "Nöbette hep aynı türküyü söylerdi. Sonunu bir türlü getiremezdi.", "", [-4.4, 4.2, 0.7]],
          [[-1.6, 4.6], "Adem ile Kadir", "İki kardeş. Yan yana yatmak istemişler, yan yana yatıyorlar.", "", [-1.6, 5.8, 0.7]],
          [[1.6, 4.6], "Aşçı Hamza", "Kılıç tutmayı bilmezdi. Kapıya elinde kepçeyle koşmuştu.", "", [1.6, 5.8, 0.7]],
          [[4.4, 3], "Kutay", "Taşı soğuk, toprağı yumuşak. Burada kimse yatmıyor.", "", [4.4, 4.2, 0.7]],
        ], "Uyanan nöbetçileri yatır", ["olu*3", "olu*4", "olu*3 olubas*1"], {
          y: TEPE, fiil: "Yak", isik: 1,
          dekor: [["grave", -4.4, 4.2, 180, 1], ["grave", -2.4, 5.8, 180, 1], ["grave", -0.9, 5.8, 180, 1], ["grave", 1.6, 5.8, 180, 1], ["grave", 4.4, 4.2, 180, 1], ["grave", -6.6, 1.4, 150, 1], ["grave", 6.6, 1.4, 210, 1], ["grave", -3.4, 8.2, 180, 1], ["grave", 0.2, 8.6, 180, 1], ["grave", 3.4, 8.2, 180, 1], ["dead_tree", -7.6, 7.4, 0, 1], ["fener", 7.4, 6, 200, 1]],
        }),
        S({}, "- Kutay'ın mezarında kemik yok. Tahta bir sandık var, içi çocuk ayakkabısı dolu.", "ben: On yedi çift."),
        K(
          "usta: Oğlumun mezarı boş, öyle mi?",
          "ben: Boş. Ama biri oraya on yedi çift çocuk ayakkabısı gömmüş.",
          "usta: On yıl o taşla konuştum ben. On yıl.",
          "usta: Kapıyı Kutay açtıysa bunu senden duyayım, başkasından değil.",
        ),
      ]],
      ["Çentikli Ferman", "Külyüzlerin kampındaki mektubu yazan kişi, kapının emirle kapalı tutulduğunu biliyordu: Sungur Bey.", [
        K(
          "usta: Çerçiyi buldum. Kalkanı ona satanlar kırda konaklıyormuş. Yüzlerine kül sürüyor, hiç ateş yakmıyorlarmış.",
          "usta: Ateş yakmayan adamdan korkarım ben. Görülmek istemiyor demektir.",
        ),
        D("Külyüzlerin kampını bas", ["kul*3 kulok*2", "kul*3 kuliri*1", "yuzbasi*1 kul*2"], { y: KIR, dekor: cadir }),
        I("Kampı ara", [
          [[-3.6, 3.4], "Kılıç yığını", "Otuz sekiz kılıç, kabzalarında geçidin kartalı. Toplamışlar, saymışlar. İkisi eksik.", "loot_silah"],
          [[3.4, 3.6], "Harita", "Kulübeler işaretlenmiş, hepsinin üstü çizilmiş. Çizilmeyen tek kulübe Altın Bozkır'da.", "crate"],
          [[1.9, 7.9], "Mektup", "\"Kapı benim emrimle kapalıydı, bunu bilen tek kişi o. Kış bitmeden bulun.\" Altında tek çentik.", "chest"],
        ]),
        K(
          "ben: Mektubu yazan, kapının emirle kapalı tutulduğunu biliyor.",
          "usta: O emri kim verebilirdi?",
          "ben: Komutan. Sungur Bey. Ama o da öldü.",
          "usta: Kutay'a da öldü demiştik.",
        ),
      ]],
      ["Kulübedeki Işık", "Kutay yaşıyor. Kapıyı dışarıda donan çocuklar için açmış, on yıldır kendini bağışlamıyor.", [
        K(
          "usta: Üstü çizilmeyen kulübeye önce sen var, onlar değil.",
          "usta: Şu eldiveni de götür. Bıraktığımda on dokuz yaşındaydı, küçük gelir şimdi.",
        ),
        Y(KULUBE, "Altın Bozkır'daki kulübeyi bul", { kutay: [0, 3.4] }, [
          "kutay: Eskiden kapıya habersiz yaklaşanı vururdum. Elim varmadı.",
          "ben: Kutay.",
          "kutay: Kalkanını onarmışlar.",
          "ben: Kapıyı kim açtı?",
          "kutay: Ben açtım.",
          "kutay: Dışarıda köylüler vardı, {ad}. Kar dizlerindeydi. Sungur Bey \"Açmayın\" dedi. Bir kadın çocuğunu kapıya kaldırdı.",
          "kutay: Sürgüyü kaldırdım. Çocuklar girdi. Arkalarından da onlar.",
          "kutay: Kayışını ben kestim, kalkanın altında kalmıştın. Seni çekip çıkardım. Ötekilere yetişemedim.",
          "- Otların arasında ayak sesleri.",
          "kutay: İçeride o gecenin çocukları var. Bu kapıyı kimseye açtırmam.",
        ], { dekor: [["house_b", 0, 9.4, 180, 1.1], ["saman", -5.6, 6.4, 30, 1], ["fener", 3.6, 5.6, 200, 1], ["cart", 6.8, 6.6, 60, 1], ["barrel", -3.4, 6.4, 0, 1], ["log", -6.4, 1.8, 40, 0.9]] }),
        D("Kutay'la birlikte kulübeyi koru", ["kul*4", "kul*3 kulok*2", "kuliri*2 kul*2"], { dost: "kutay", yon: 180 }),
        S({ kutay: [1.4, 2.4] },
          "kutay: Bu kez yanımdaydın.",
          "ben: O gece de yanındaydım.",
          "kutay: Babam nasıl?",
          "ben: Eldivenini yolladı. Küçük gelir dedi.",
          "- Kutay eldiveni giydi. Parmakları yarısına kadar girdi. Çıkarmadı."),
        K(
          "usta: Yaşıyor mu?",
          "ben: Yaşıyor. On yedi çocuk da yaşıyor. Biri geçen ay evlenmiş.",
          "usta: Otur yanıma biraz. Konuşma, otur.",
        ),
      ]],
      ["Son Nöbet", ["Sungur Bey yenildi. Gerçeği meydanda anlattın, Kutay'ın adı temize çıktı.", "Sungur Bey yenildi. Kutay'ın sırrını sakladın, on yedi çocuk huzur içinde büyüyor."], [
        K(
          "usta: {Sye} haber geldi. Geçit yeniden açılıyormuş, başına da eski komutanı koymuşlar. Sungur Bey'i.",
          "usta: On yıl dağda esir kalmış, öyle diyor.",
          "ben: Esir değil. Altı çentikten biri.",
          "usta: O zaman bu gece nöbet senin.",
        ),
        G("Kartal Geçidi", "Bu gece", 1),
        S({ sungur: [0, 5.4] },
          "sungur: Kırkıncı nöbetçi. Geç kaldın.",
          "ben: Sürgüyü sen yağladın.",
          "sungur: Elbette ben yağladım. Kapı gece yarısı sessizce açılacaktı. Oğlan bir saat erken açtı, acıdığı için.",
          "sungur: Altı kişiydik o sofrada. Bana kapı düştü, ötekilere başka işler.",
          "ben: Otuz sekiz kişi öldü.",
          "sungur: Saymayı bırak, {ad}. Ben bıraktım, rahatladım."),
        B("sungur", "Sungur Bey'i yen"),
        S({ kutay: [1.6, 3] },
          "kutay: Yağ mı? Sürgü elime öyle hafif gelmişti ki, şaşırmıştım.",
          "ben: Sen açmasan da açılacaktı. Sen yalnız on yedi çocuk için bir saat erken açtın.",
          "- Kutay ilk kez kapıya baktı ve gözünü kaçırmadı.",
          "kutay: Peki şimdi ne diyeceğiz onlara?"),
        Q(),
        {
          t: "usta",
          a: [
            "- Meydanda otuz sekiz ad okundu. Kapıyı kimin açtığını Kutay kendi ağzıyla söyledi.",
            "usta: Kimse yuhalamadı, {ad}. Ben yuhalarlar sanmıştım.",
            "usta: Kalabalıktan genç bir kadın çıktı, oğlumun elini öptü. Kapıya kaldırılan çocuk oymuş.",
          ],
          b: [
            "usta: Soran olursa ne diyeceğim?",
            "ben: Oğlum geçitte kaldı dersin. Yalan da sayılmaz.",
            "usta: Kış gelince yukarı odun taşıyorum. Yaşlı adam kırda ne arar diyorlar. Hava alıyorum diyorum.",
          ],
          s: [
            "usta: Kalkanı sökerken derisinin altında bir damga buldum. Üç kuş, tek yuva. Sen doğmadan önceki işlerden.",
            "usta: Bu kalkan sana nereden geldi, {ad}?",
            "ben: Beni bulduklarında üstüme örtülüymüş.",
          ],
        },
      ]],
    ],
  },

  /* ================================================================ BÜYÜCÜ */
  mage: {
    ad: "Yanık Kitap",
    giris: [
      "- On yıl önce bir gece, üç krallığın sancak ateşleri aynı anda söndü.",
      "- Aynı anda Kırk Raf Kitaplığı tutuştu. Avucunda yarım kalmış bir ateş büyüsü vardı.",
      "- Herkes kaza dedi. Sen hiçbir zaman öyle demedin.",
      "- O yangından kurtarabildiğin tek şey, yarısı yanık bir sayfa.",
    ],
    kisi: { usta: ["Elvan Hatun", "Kitaplığın son kâtibi", "npc_healer"], sirac: ["Siraç", "Kırk Raf'ın hocası", "mage"] },
    soz: ["usta: Sesli oku, {ad}. Kitap da duymak ister.", "usta: Gözüm görmüyor diye fısıldayanlar var. Kulağım sapasağlam."],
    parca: ["Yazı", "Siraç, dördüncü sancağın bütün yazılarını yaktı."],
    secim: [
      ["Kitabı yak", "O ad bir daha yazılamaz. Ama içindeki bütün adlar da gider, kimsenin hatırlamadığı ölülerinki bile."],
      ["Kitabı mühürle", "Adın kilit olur. Kitap durur, bekçisi sen olursun. Adını bir daha hiçbir yere yazamazsın."],
    ],
    bolum: [
      ["Küllenen Raf", "Kitaplığı kendi ateşinin yaktığını sanıyordun. O gece dumanın içinde hocan Siraç duruyordu, alevler ona dokunmuyordu.", [
        K(
          "usta: Yaklaş, {ad}. Kokundan tanıdım. On yıldır her gelişinde kül kokuyorsun. Suçluluk da böyle kokar.",
          "usta: Gözlerim o gece gitti ama burnum kaldı. Sana hiç söylemediğim bir şey var.",
          "usta: Kitap yanınca önce mürekkep kokar, kâğıt sonra. O gece hiç mürekkep kokusu almadım.",
          "ben: Bu ne demek?",
          "usta: Ateş kitaplara dışarıdan gelmemiş demek. Bana o geceyi anlat, adım adım.",
        ),
        G("Kırk Raf Kitaplığı", GECE10, 1),
        S({},
          "- On dört yaşındasın. Bu saatte burada olmaman gerekiyor.",
          "ben: Küçücük bir alev. Avucumda dursa yeter.",
          "- Durdu. Aynı anda pencerede üç uzak ateş birden söndü.",
          "- Arkandaki raf tutuştu. Sonra yanındaki. Sonra hepsi."),
        I("Alevleri söndür", [
          [[-8.6, 7.4], "Yıldız Cetvelleri", "Alev kapaktan değil, sayfaların arasından çıkıyor.", "", [-11.95, 7.0, 1.7, 4.4]],
          [[-2.8, 9.4], "Şifa Kitapları", "Üstüne su döktün. Alev bir an durdu, sonra kaldığı satırdan devam etti.", "", [-4.68, 13.05, 1.7, 4.4]],
          [[8.6, 7.4], "Krallık Defterleri", "Harfler yanarken tek tek parlıyor. Sanki biri okuyor.", "", [12.0, 6.86, 1.7, 4.4]],
        ], { fiil: "Söndür", yanik: 1 }),
        D("Harflerden çıkan gölgeleri yen", ["golge*3", "golge*4"]),
        S({ sirac: [0, 6] },
          "- Dumanın içinde biri duruyor. Kaçmıyor, öksürmüyor, eteği bile tutuşmuyor.",
          "sirac: Çok güzel, {ad}. Şimdi koş.",
          "ben: Hocam?",
          "- Kapıyı Elvan Hatun açtı. Seni dışarı itti, kendisi içeride kaldı."),
        K(
          "usta: Siraç öksürmüyordu, öyle mi?",
          "ben: Dumandan yanlış gördüm sanmıştım.",
          "usta: Duman yalan söylemez, {ad}. İnsan dumanın arkasından yalan söyler.",
          "usta: Kurtardığın yarım sayfayı iyi sakla. O gecenin tek tanığı o.",
        ),
      ]],
      ["Uçan Sayfalar", "Rüzgâra karışan sayfalarda hep aynı yazı vardı. Senin yazın.", [
        K(
          "usta: O gece bazı sayfalar rüzgâra karıştı. Yağmurda erimiyorlar, köylüler onlardan korkuyor.",
          "usta: Üçünü kırda görmüşler. Getir bana, parmaklarım okur.",
        ),
        I("Uçan sayfaları topla", [
          [YOL, "Birinci sayfa", "\"Alev önce harfte uyur.\" Gerisi yanmış."],
          [TEPE, "İkinci sayfa", "\"Harfi yazan uyandırır.\" Mürekkep hâlâ ılık."],
          [UZAK, "Üçüncü sayfa", "\"El, yazdığını bilmez.\" G harflerinin kuyruğu hep sola yatık. Sen de g'yi böyle yazarsın."],
        ], { fiil: "Al", kagit: 1 }),
        D("Sayfadan çıkan gölgeleri yen", ["golge*4", "golge*3 golgeiri*1"], { y: UZAK }),
        K(
          "usta: Üç sayfa, tek el. Acemi bir el, kalemi çok bastırıyor.",
          "ben: Benim elim.",
          "usta: Bu cümle yalnız bunlarda değilmiş. Kitaplığın her kitabına, her sayfanın altına yazılmış.",
          "ben: Ben böyle bir şey yazmadım.",
          "usta: Yazmadın demiyorum. Hatırlamıyorsun diyorum.",
        ),
      ]],
      ["Mürekkebin Hafızası", "Siraç seni kırk gece uykunda yazdırmış. Ateşi sen yazdın, o yaktı.", [
        K(
          "usta: Mürekkep su gibidir, içine düşeni saklar. Üç mangal yak, sayfaları ortaya koy. Duman sana o geceleri gösterir.",
          "usta: Gölgeler de dumanı görür. Halkadan çıkma.",
        ),
        A("Mangalları yak", [
          [[-4.6, 2.6], "Birinci mangal", "Sayfanın ucu kıvrıldı ama yanmadı."],
          [[4.6, 2.6], "İkinci mangal", "Duman göğe değil, sana doğru eğildi."],
          [[0, -4.8], "Üçüncü mangal", "Dumanın içinden kalem sesi geliyor."],
        ], "Halkada kal, gölgeleri durdur", ["golge*3", "golge*4", "golge*2 golgeiri*1"], { y: DUZ, fiil: "Yak", mangal: 1, halka: 9 }),
        S({ sirac: [0, 4] },
          "- Duman bir odaya dönüştü. Gece. Masada uyuyan bir çocuk, elinde kalem.",
          "sirac: Yaz, {ad}. Uykunda elin benimkinden düzgün yazıyor.",
          "sirac: Sabah parmağın mürekkepli olacak. Derse çok çalıştığını sanacaksın.",
          "- Çocuk sensin. Kalem kımıldıyor."),
        K(
          "ben: Ateşi ben yazmışım. Kırk gece, kırk raf.",
          "usta: Kalem suç işlemez, {ad}. Kalemi tutan eli kim tutuyordu, ona bak.",
          "usta: Bir adam koca kitaplığı niye yakar? Tek bir kitabı çaldığı anlaşılmasın diye.",
        ),
      ]],
      ["Kırk Birinci Raf", "Gizli rafı buldun. Siraç'ın çaldığı kitap, doğan herkesin adını taşıyan Adlar Kitabı.", [
        K(
          "usta: Adı Kırk Raf'tı. Ama kâtipler aralarında fısıldardı: kırk bir.",
          "usta: Bilmecesi şuydu: Önce doğan uyanır, sonra düşen, en son duran. Güneş, yağmur, taş.",
        ),
        G("Kırk Raf Kitaplığı", "Bugün", 0),
        A("Taşları sırayla uyandır: güneş, yağmur, taş", [
          [[-7.4, 1], "Güneş taşı", "Tamga ısındı. Önce doğan uyandı.", "", [-8.8, 1, 1.3]],
          [[7.4, 1], "Yağmur taşı", "Taşın üstünden su sızdı. Sonra düşen uyandı.", "", [8.8, 1, 1.3]],
          [[0, 7], "Duran taş", "Döşeme yarıldı. Kırk birinci raf hep ayağının altındaymış.", "", [0, 8.6, 1.3]],
        ], "Raf Bekçisi'ni yen", ["bekci*1"], { fiil: "Uyandır", sira: 1, dekor: [["muhur_tasi", -8.8, 1, 90, 0.8], ["muhur_tasi", 8.8, 1, 270, 0.8], ["muhur_tasi", 0, 8.6, 180, 0.8]] }),
        I("Gizli rafı ara", [
          [[-2.6, 3.6], "Boş kürsü", "Tozun ortasında kalın bir kitabın izi var. Etiketi duruyor: Adlar Kitabı.", "crate"],
          [[2.8, 3.8], "Kazınmış yazı", "\"Adı yazılan çağrılır, adı silinen unutulur.\" Altına altı çentik atılmış.", "column_broken"],
        ]),
        K(
          "usta: Adlar Kitabı. Dedem ondan söz ederken kapıyı kapatırdı.",
          "usta: Doğan herkesin adı içine kendiliğinden yazılırmış. Bir de toprağın altındaki sesin adı.",
          "ben: Siraç onu çaldı, eksikliği anlaşılmasın diye gerisini bana yaktırdı.",
          "usta: O adı bilen, sesi çağırır. Siraç'ın derdi kitap değil, o ad.",
        ),
      ]],
      ["Aynadaki El", "Siraç senden tek bir kelime istedi. Kendi yansımanı yendin, elini geri aldın.", [
        K(
          "usta: Dün gece su testim konuştu. Senin sesinle, Siraç'ın sözleriyle. Seni Zümrüt Bataklık'taki durgun suya çağırıyor.",
          "usta: Gideceksen ona kızmak için git, inanmak için değil.",
        ),
        Y(SU, "Zümrüt Bataklık'taki durgun suya git", { sirac: [0, 4] }, [
          "sirac: Büyümüşsün. Kalemi hâlâ çok bastırıyor musun?",
          "ben: Bana ne yazdırdığını biliyorum.",
          "sirac: Yarısını biliyorsun. O adı ben yazamıyorum. Denedim, mürekkep kurudu. Ancak ateşi yazan el yazabilir.",
          "sirac: Tek kelime yaz. Karşılığında yanan her kitabı geri vereyim. Elvan'ın gözlerini de.",
          "ben: Hayır.",
          "sirac: Sormadım ki. Elin yazacak, sen yine uyuyacaksın.",
        ], { dekor: [["nilufer", -4.4, 5, 0, 1.2], ["nilufer", 4.8, 4.4, 60, 1.1], ["saz", -6, 6.4, 0, 1.2], ["saz", 6.2, 6.8, 90, 1.2], ["muhur_tasi", 0, 8.4, 180, 0.9]] }),
        B("yansi", "Yansımanı yen"),
        S({},
          "- Yansıman suya dağıldı. Çamurda tek bir harf kaldı, g. Kuyruğu sağa yatık.",
          "ben: Bu benim elim değil. Elimi artık ben tutuyorum."),
        K(
          "usta: Gözlerimi sana teklif etti, değil mi?",
          "ben: Etti.",
          "usta: Söylediğin iyi oldu. Bu gece kötü uyurum. Ama yalnız bu gece.",
        ),
      ]],
      ["Adın Yazıldığı Gece", ["Siraç yenildi. Adlar Kitabı'nı yaktın; bildiğiniz adları Elvan Hatun'la her gece sesli sayıyorsunuz.", "Siraç yenildi. Kitabı kendi adınla kilitledin, bekçisi oldun."], [
        K(
          "usta: Siraç kitabı yandığı yere geri götürmüş. İnsan suç işlediği odayı özler.",
          "usta: O gece kapıyı ben açmıştım. Bu kez sen aç.",
        ),
        G("Kırk Raf Kitaplığı", "Bu gece", 1),
        S({ sirac: [0, 5] },
          "sirac: Kitap burada, kalem burada. Eksik olan tek şey senin elin.",
          "ben: Altı kişiydiniz.",
          "sirac: Altı kişiydik. Biri kapıyı açtı, biri ateşleri söndürdü. Unutturmak bana düştü, en zoru oydu.",
          "sirac: Dördüncü sancağın bütün yazıları bu raflardaydı. Şimdi soran, cevabını bulamıyor.",
          "ben: Yazıyorum hocam. Senin adını yazıyorum."),
        B("sirac", "Siraç'ı yen"),
        S({},
          "- Kitap açık kaldı. Son sayfada iki ad var. Birini okurken dişlerin sızlıyor. Öbürü senin adın.",
          "ben: Bu kitap durdukça biri onu arayacak."),
        Q(),
        {
          t: "usta",
          a: [
            "- Bu ateşi bilerek yazdın. Kısa sürdü.",
            "usta: Mürekkep kokusu alıyorum. Demek bu kez gerçekten bir kitap yandı.",
            "usta: Bildiğim adları her gece yüksek sesle sayıyorum. Sen de sayarsan unutulmazlar.",
          ],
          b: [
            "usta: Şu deftere adını yazıver. Neden durdun?",
            "ben: Yazamıyorum.",
            "usta: Olsun. Ben seni kokundan tanırım. Artık kül kokmuyorsun.",
          ],
          s: [
            "usta: O yarım sayfayı da ver. Arkasını hiç yoklamamışım. Soğuk damga var: üç kuş, tek yuva.",
            "usta: Bu kâğıt kitaplığın değil, {ad}. Seni kapımıza bıraktıklarında kundağına iliştirilmişti.",
          ],
        },
      ]],
    ],
  },

  /* ================================================================ NİNJA */
  ninja: {
    ad: "Adsız",
    giris: [
      "- On yıl önce bir gece, üç krallığın sancak ateşleri aynı anda söndü.",
      "- Sabah Adsızlar Evi'nde otuz yeni çocuk vardı. Hiçbiri nereden geldiğini bilmiyordu.",
      "- Sana On Dokuz dediler. {ad} adını sen kendin uydurdun, kimseye söylemeden.",
      "- Ya da öyle sanıyorsun.",
    ],
    kisi: { usta: ["İdris Kâhya", "Adsızlar Evi'nin kâhyası", "npc_merchant"], ondort: ["On Dört", "Adsız", "ninja"], safir: ["Safir Hanım", "Adsızlar Evi'nin sahibesi", "ninja_k"], ses: ["Bir kadın sesi"] },
    soz: ["usta: Ayak sesini duydum. Demek duymamı istedin.", "usta: Hesap tutar her şeyi, On Dokuz. Bir tek insanı tutamaz."],
    parca: ["Tanık", "Safir Hanım, geride kalan çocukları toplayıp adlarını sildi."],
    secim: [
      ["Evi dağıt", "Kapılar açılır, herkes kendi yoluna gider. Kimseye borçları kalmaz. Bazılarının gidecek yeri de yoktur."],
      ["Evi devral", "Ev kalır, kuralı değişir: Kapıdan giren önce adını söyler. Sen de o kapıya bağlanırsın."],
    ],
    bolum: [
      ["On Dokuz", "O gece kapınıza vurup sizi götürenler, kurtarmaya gelenler değilmiş.", [
        K(
          "usta: Geç kaldın, On Dokuz. Gölgen senden önce geldi.",
          "ben: Dışarıda adım {ad}.",
          "usta: Dışarıda. Safir Hanım duyarsa ikimizi de kapının önüne koyar.",
          "usta: Yine o geceyi soracaksın. Bu kez cevap yerine ödev vereyim: Masanın altında ne duyduğunu hatırla.",
        ),
        G("Bir köy", GECE10, 1),
        S({},
          "- Bir masanın altındasın. Küçüksün, dizlerin çenene değiyor.",
          "- Önce ışık gitti. Sonra köpekler sustu.",
          "- Biri kapıya üç kez vurdu. Kapıya vuran düşman olmaz, diye düşünmüştün."),
        H("Fenerlere görünmeden kuyuya ulaş", [[-9.4, 3.4], [-5.4, -6.4], [4.6, -0.8]], [[-10, -2.4, 1, -2.4], [-1.6, 5, -1.6, -9], [9, -7, 9, 3]], { bas: [0, 8] }),
        S({},
          "- Kuyunun arkasından evinizi gördün. Kapıda, elinde fenerle bir kadın duruyordu.",
          "ses: Kaç tane?",
          "- Bir adam parmağıyla saydı. On dokuz, dedi.",
          "ses: Güzel. Adlarını sormayın. Adını söyleyen çocuk geri dönmek ister."),
        K(
          "usta: Ne duydun?",
          "ben: Kapımıza vuran, bizi kurtarmaya gelmemiş.",
          "usta: Ben bir şey demedim. Kâhya dediğin hesap tutar, gerisini bilmez.",
          "usta: Hesap defteri de mahzende durur. Bunu da demedim.",
        ),
      ]],
      ["Damdaki İzler", "On Dört evden kaçtı, seni peşine taktılar. Onu buldun ve yolundan çekildin.", [
        K(
          "usta: Evden biri kaçtı. On Dört. Safir Hanım onu senin bulmanı istiyor.",
          "usta: Bulunca ne yapacağını söylemedi. Söylenmeyen işte karar senindir, öyle öğretmedim mi?",
        ),
        I("On Dört'ün izini sür", [
          [YOL, "Kırık kiremit", "Damdan atlarken solunu kollamış. On Dört'ün sol dizi sakattır.", "rubble"],
          [YOL2, "Islak kül", "Ateş yakmış, sonra üstüne su dökmüş. Bunu ikinize de aynı kişi öğretti.", "log"],
          [KIR, "Tahta at", "Kulakları kırık, eski bir oyuncak. On Dört bunu yıllarca yastığında saklamış demek.", "stump"],
        ]),
        D("On Dört'ü kurtar", ["adsiz*3", "adsiz*3 adsizusta*1"], { y: KIR, dost: "ondort" }),
        S({ ondort: [1.4, 2.4] },
          "ondort: On Dokuz. Seni göndereceklerini biliyordum.",
          "ben: Niye kaçtın?",
          "ondort: Rüyamda annem bana seslendi. Adımla. Uyandım, adı duydum ama tutamadım.",
          "ondort: Mahzende bir defter var. Adlarımız orada. Ya vur ya da yolumdan çekil.",
          "- Çekildin."),
        K("ben: Bulamadım.", "usta: Bulamamışsın. Kolunda onun sargısı var. Çıkar da öyle bulama."),
      ]],
      ["Kör Defter", "Mahzendeki defterde adların yeri bıçakla oyulmuştu. Senin sayfanda tek bir köy yazıyordu: Kızılpınar.", [
        K(
          "usta: Bu gece avluda üç nöbetçi var. Fenerin ışığına basma. Mahzenin kilidi paslıdır, kaldırarak çevir.",
          "usta: Bunları sana değil, duvara söylüyorum.",
        ),
        H("Avluyu görünmeden geç", [[-5.6, -2], [4.8, 0.6], [0, 6.4]], [[-8, -4.6, 1.4, -4.6], [0, -2, 0, 3.6], [6.4, 4.4, -2.4, 4.4]], { y: ARKA, bas: [0, -8.4], dekor: [["house_b", 0, 10, 180, 1.1], ["crate", -6.8, -1.2, 10, 1], ["barrel", -6.6, -3, 0, 1], ["crate", 6, 1.4, 30, 1], ["saman", 6.6, -0.6, 80, 1], ["barrel", -2.2, 7.4, 0, 1], ["fener", 3.4, 7.2, 200, 1]] }),
        I("Mahzeni ara", [
          [[-1.4, 6.2], "Kör Defter", "Her sayfada bir sayı, bir köy, bir tarih. Adların yeri bıçakla oyulmuş.", "chest"],
          [[1.6, 6.2], "On dokuzuncu sayfa", "Kızılpınar. Aynı köyden üç çocuk yazılmış: on yedi, on sekiz, on dokuz. İlk ikisinin yanında birer çarpı.", "", [-1.4, 6.2, 0.5, 2.3]],
        ]),
        D("Nöbetçileri atlat", ["adsiz*4", "adsiz*3 adsizusta*1"]),
        K(
          "ben: Adları sen mi oydun?",
          "usta: Ben yazdım, ben oydum. Elim titremedi sanıyordum. Bak, titremiş.",
          "usta: Safir Hanım \"Ezberinde mi?\" diye sordu. \"Hayır\" dedim. Hayatımdaki tek yalan odur.",
          "ben: Adım ne, İdris?",
          "usta: Benden duyarsan yine ben vermiş olurum. Kızılpınar'a git. Kendin bul.",
        ),
      ]],
      ["Kızılpınar", "Eski evinin kapı pervazında üç kardeşin boy çizgileri duruyordu. En altta {ad} yazıyordu.", [
        K("usta: Yolu unutan ayak olmaz. Sen yürü, gerisi gelir."),
        G("Kızılpınar", "Bugün", 0),
        I("Eski evini ara", [
          [[4.2, 0], "Kuyu", "Kenarında üç küçük çentik. Susayınca sıraya girerdiniz.", "", [5.2, 1.6, 0.9]],
          [[-3, 7.6], "Masa", "Altına eğildin. Dizlerin artık sığmıyor.", "crate"],
          [[0, 7.8], "Kapı pervazı", "Boy çizgileri. En üstte Doğan, altında Elif. En altta, eğri bir yazıyla: {ad}.", "", [0, 9.3, 1.3, 3.6]],
        ]),
        S({},
          "- Uydurduğunu sanmıştın. Annen her sabah seni bu adla uyandırırdı.",
          "ben: {ad}. Benim adım bu.",
          "- Arkandaki otlar ezildi. Adsızlar pervazı yakmaya gelmişler."),
        D("Pervazı koru", ["adsiz*4", "adsiz*4 adsizusta*1"], { yon: 180 }),
        K(
          "ben: Adımı buldum. Zaten biliyormuşum.",
          "usta: {ad}. On yıldır ilk kez sesli söylüyorum. Bağışla, içimden her gece söyledim.",
          "ben: Defterdeki çarpılar. Kardeşlerim öldü mü?",
          "usta: Çarpı, evden çıktı demek. Biri doğuya, biri denize. İzleri soğuk, ama iz.",
        ),
      ]],
      ["On Dört", "Dokuz çocuğu taşıyan kervanı On Dört'le durdurdunuz. Adlarını tek tek sordunuz.", [
        K(
          "usta: Safir Hanım dokuz yeni çocuk getirtiyor. Numaralarını yazmam için defteri önüme koydu.",
          "usta: Yazmadım. Arabalar Kızıl Çöl'den geçecek, On Dört orada seni bekliyor. Çabuk ol.",
        ),
        Y(KERVAN, "Kızıl Çöl'de On Dört'ü bul", { ondort: [0, 3] }, [
          "ondort: Adını bulmuşsun. Yürüyüşün değişmiş.",
          "ben: {ad}.",
          "ondort: Ben benimkini bulamadım. Olsun. Gelen dokuz çocuğunki daha silinmedi.",
        ], { dekor: [["cart", -3.4, 7, 80, 1.25], ["cart", 3.2, 7.4, 100, 1.25], ["crate", 0, 8, 10, 1], ["barrel", 6.4, 6, 0, 1], ["torch", -6.4, 5.4, 0, 1], ["torch", 6.8, 4, 0, 1]] }),
        D("Kervanı durdur", ["adsiz*4", "adsiz*3 adsizusta*1", "adsizusta*2 adsiz*2"], { dost: "ondort" }),
        I("Arabayı aç", [[[-3.2, 4.8], "Arabanın kilidi", "Kilidi kaldırarak çevirdin. İçeriden dokuz çift göz baktı.", "", [-3.4, 6.6, 1]]], { fiil: "Aç" }),
        S({ ondort: [1.6, 2.6] },
          "ondort: Adlarını soralım mı?",
          "ben: Soralım. Hepsini, tek tek.",
          "- Dokuz çocuk, dokuz ad. En küçüğü iki kez söyledi, belki duymamışsınızdır diye."),
        K("ben: Dokuz ad getirdim.", "usta: Söyle, yazayım. Bu sefer oymayacağım."),
      ]],
      ["Adını Söyle", ["Safir Hanım yenildi. Evin kapılarını açtın, otuz bir kişi aynı sabah kendi yoluna gitti.", "Safir Hanım yenildi. Ev artık senin; kapıdan giren önce adını söylüyor."], [
        K(
          "usta: Safir Hanım Kızılpınar'da seni bekliyor, tek başına. Huyudur, işi başladığı yerde bitirir.",
          "usta: Dikkatli ol, {ad}. Bunu duvara değil, sana söylüyorum.",
        ),
        G("Kızılpınar", "Bu gece", 1),
        S({ safir: [0, 5] },
          "safir: On Dokuz. En iyi çocuğum.",
          "ben: Adım {ad}.",
          "safir: Biliyorum. O gece bana sen söyledin. Karşıma dikildin, korkmadan. Seni o yüzden seçtim.",
          "safir: Altı kişiydik. Ötekiler yaktı, yıktı, susturdu. Ben topladım. Tanığı olmayan gece hiç olmamış sayılır, çocuk da büyürken unutur.",
          "ben: Unutmadım.",
          "safir: O zaman bir daha söyle. Mezar taşına doğru yazsınlar."),
        B("safir", "Safir Hanım'ı yen"),
        S({ safir: [0, 4, 1] },
          "safir: O evi kapatırsan nereye gidecekler? Dışarıda kış var, kurt var. Ben hiçbirini aç yatırmadım.",
          "- Bunda haklı. En ağırı da bu."),
        Q(),
        {
          t: "usta",
          a: [
            "- Otuz bir kişi aynı sabah yola çıktı. Kimse koşmadı, kimse arkasına da bakmadı.",
            "usta: Ev çok sessiz. Defteri yaktım, sıcağında çay içtim.",
            "usta: On Dört mektup yollamış. İmza yerine \"Adımı arıyorum\" yazmış.",
          ],
          b: [
            "usta: Yeni levhayı astık: \"Adını söyle, öyle gir.\"",
            "usta: Dün gece bir çocuk levhanın önünde yarım saat düşündü. Sonra adını söyledi, sesi titreyerek.",
            "usta: On Dört mutfakta. Adını bulamamış, kendine bir tane seçmiş. Söyleyince kızarıyor.",
          ],
          s: [
            "usta: Pervazı söktürüp getirdim. Arkasında damga var: üç kuş, tek yuva. Köy marangozu böyle şey bilmez.",
            "usta: Sizi o köye biri saklamış, {ad}.",
          ],
        },
      ]],
    ],
  },

  /* ================================================================ ŞAMAN */
  shaman: {
    ad: "Susan Davul",
    giris: [
      "- On yıl önce bir gece, üç krallığın sancak ateşleri aynı anda söndü.",
      "- Ninen Ayzıt sabaha kadar davul çaldı. Şafakta davulun derisi yırtıldı, ninen sustu.",
      "- O günden beri ruhlar seninle konuşmuyor.",
      "- Davul da konuşmuyor.",
    ],
    kisi: { usta: ["Boz Dede", "Davul ustası", "npc_trainer"], nine: ["Ayzıt Nine", "Ninen", "shaman_k"], ses: ["Davuldan gelen ses"], ulas: ["Karakam Ulaş", "Ruh bağlayan", "shaman"], gulce: ["Gülce", "Ulaş'ın kızı", "npc_healer"] },
    soz: ["usta: Çay koydum. Demli. Ayzıt'a söyleme.", "usta: Ruh dediğin komşu gibidir. Selam verirsen selam alırsın."],
    parca: ["Ölüler", "Karakam Ulaş, o gece ölenleri susturdu."],
    secim: [
      ["Nineni uğurla", "Ötekilerle birlikte gitsin. Davul bir daha konuşmaz."],
      ["Kalmasını iste", "Halkasız, kendi isteğiyle. Kapıyı bundan sonra ikiniz beklersiniz."],
    ],
    bolum: [
      ["Ninenin Davulu", "Ninen son nefesinde \"Davul susarsa sen de sus\" demişti. Davul bozulmamış, saklanıyormuş.", [
        K(
          "usta: Davulu getirdin mi? Ver bakayım. On yıldır aynı delik, aynı inat.",
          "usta: Deriyi üç kez değiştirdim, üçünde de sustu. Davul bozuk olsa anlarım. Bu davul susuyor, {ad}.",
          "ben: Ninem o gece bana bir şey söylemişti.",
          "usta: Ne söylemişti? Gel, baştan hatırla.",
        ),
        G("Ata Halkası", GECE10, 1),
        S({ nine: [0, 1.4] },
          "nine: Yanımda dur. Korkarsan davulu dinle, kalbin onun peşinden gider.",
          "- Uzakta üç ateş söndü. Halkadaki taşlar terlemeye başladı.",
          "nine: Geliyorlar. Kızma onlara, {ad}. Biri onları sürüyor."),
        D("Ninenle halkayı koru", ["ruh*3", "ruh*4", "ruh*3 ruhiri*1"], { dost: "nine" }),
        S({ nine: [0, 1.4] },
          "nine: Şimdi beni iyi dinle. Davul susarsa sen de sus.",
          "ben: Ne zamana kadar?",
          "nine: O konuşana kadar.",
          "- Tokmak son kez indi. Deri yırtıldı, gece yırtılmadı."),
        K(
          "usta: \"Davul susarsa sen de sus.\" Ayzıt boş konuşmazdı.",
          "usta: Demek bu davul bozulmadı, susturulmadı da. Saklanıyor.",
          "usta: Tokmak sende kalsın. Derisiz davul olur, tokmaksız şaman olmaz.",
        ),
      ]],
      ["Dilsiz Ruhlar", "Biri ruhların boynuna demir halka takıyor. Kırdığın üç halkadan sonra ruhlar konuştu.", [
        K(
          "usta: Kırda üç ruh dolaşıyor. Dost ruhlar, çocukluğundan bilirsin. Ağızlarını açıyorlar, ses çıkmıyor.",
          "usta: Boyunlarında bir şey parlıyormuş. Git bak.",
        ),
        D("Geyik Ruhu'nun halkasını kır", ["halka*1 ruh*2"], { y: YOL, son: ["- Halka çatladı. Geyik Ruhu'nun ilk sözü şu oldu: \"Demir soğuktu.\""] }),
        D("Değirmenci Ruhu'nun halkasını kır", ["halka*1 ruh*3"], { y: TEPE, son: ["- \"Kızını arıyor\" dedi değirmenci. \"Kızını bizim aramızda arıyor.\""] }),
        D("Yolcu Ruhu'nun halkasını kır", ["halka*1 ruh*2 ruhiri*1"], { y: UZAK, son: ["- \"Ninene selam söyle\" dedi yolcu. \"Yakınında duruyor.\""] }),
        K(
          "ben: Boyunlarında demir halka vardı. Kırınca konuştular.",
          "usta: Ruhu demirle bağlamak eski ve ayıp bir iştir. Bilen iki kişi vardı. Biri ninendi.",
          "ben: Öbürü?",
          "usta: Adını anmıyoruz, andıkça yaklaşır. Ulaş. Bak, andım işte.",
        ),
      ]],
      ["Dört Yel", "Davulun içinden ninenin sesi geldi. Kendini davula kendi eliyle bağlamış, seni saklamak için.", [
        K(
          "usta: Dört taşı güneşin yürüdüğü sırayla uyandır: doğu, güney, batı, en son kuzey.",
          "usta: Halka kapanınca ortada dur, ne gelirse gelsin çıkma. Bu kez davul sensin.",
        ),
        G("Ata Halkası", "Bugün", 0),
        A("Taşları sırayla uyandır: doğu, güney, batı, kuzey", [
          [[9.6, 0], "Doğu taşı", "Taş ılık. Sabah kokusu geldi.", "", [12.4, 0, 1.5]],
          [[0, -9.6], "Güney taşı", "Otlar tek yana yattı.", "", [0, -12.4, 1.5]],
          [[-9.6, 0], "Batı taşı", "Gölgen bir an iki tane oldu.", "", [-12.4, 0, 1.5]],
          [[0, 9.8], "Kuzey taşı", "Dört yel aynı anda kesildi. Halka kapandı.", "", [0, 12.4, 1.5]],
        ], "Halkada kal, ruhları karşıla", ["ruh*4", "ruh*3 ruhiri*1", "ruhiri*2"], { fiil: "Uyandır", sira: 1, halka: 10 }),
        S({},
          "- Davula kimse dokunmuyor. Ama titriyor.",
          "ses: Erken geldin.",
          "ben: Nine?",
          "ses: Sus. O da dinliyor."),
        K(
          "usta: Kendini bağlamış. Kendi davuluna, kendi eliyle.",
          "usta: O gece Ulaş bütün ruhları topladı, bir tek Ayzıt'ı bulamadı. On yıldır onu arıyor.",
          "ben: Davul bana küs değilmiş.",
          "usta: Küs olur mu? Seni saklıyormuş.",
        ),
      ]],
      ["Demir Halka", "İlk halka Ulaş'ın kendi kızı için dövülmüş. Onu bırakamadığı için bütün ruhları eşikte tutuyor.", [
        K("usta: Bu halkaları döven bir ocak olmalı. Altın Bozkır'da her gece aynı yerden duman çıkıyormuş.", "usta: Demir yer altından gelir, dumanı yer üstüne çıkar. Git bul onu."),
        D("Halka ocağını bas", ["demirkam*3", "demirkam*2 kul*3", "demirusta*1 demirkam*2"], { y: KAMP, dekor: [["forge", 0, 7, 180, 1.1], ["crate", -4, 6.6, 20, 1], ["barrel", 3.8, 6.8, 0, 1], ["tent", -7, 4.4, 120, 1], ["brazier", 5.8, 4.6, 0, 1], ["muhur_tasi", 7.4, 1.2, 270, 0.6]] }),
        I("Ocağı ara", [
          [[0, 4.8], "Örs", "Üstünde yüzlerce yarım halka. Hepsi boyun ölçüsünde.", "", [1.25, 6.3, 0.9, 2.7]],
          [[-3.6, 4.8], "Küçük halka", "Ötekilerden ince, içi keçe kaplı. Bir çocuğu incitmesin diye.", "crate"],
          [[4, 4.4], "Defter", "\"Gülce, ilk halka. Onuncu yıl. Bu sabah da gülmedi.\"", "chest"],
        ]),
        K(
          "ben: İlk halkayı kızı için dövmüş.",
          "usta: Gülce. Sekiz yaşındaydı, humma aldı. Taziyeye gittik, sofrada üç tabak vardı. Kızın tabağı doluydu.",
          "usta: Sonra bir ses ona demiş ki, kapı açık kaldıkça giden döner. Kapı kapanmasın diye bütün ruhları eşikte tutuyor.",
        ),
      ]],
      ["Davul Konuşunca", "Davulu çaldın, ninen çıktı ve yan yana dövüştünüz. Ulaş artık yerinizi biliyor.", [
        K(
          "usta: Yeni deri hazır. Bu gece çalarsan ninen çıkar. Ulaş da duyar.",
          "usta: Çal ya da çalma, karar senin. Ben olsam çalardım. Ama ben zaten Ayzıt'ın sözünü hiç dinlemezdim.",
        ),
        I("Tepeye çık, davulu çal", [[[0, 1.6], "Ninenin davulu", "Üç kez vurdun. İlkinde deri, ikincide toprak, üçüncüde biri ses verdi.", "", [0, 3.6, 1.6]]], { y: TEPE, fiil: "Çal", dekor: [["davul", 0, 3.6, 180, 0.9], ["brazier", -4.6, 3, 0, 0.9], ["brazier", 4.6, 3, 0, 0.9], ["bones", 5.4, -2, 30, 1]] }),
        S({ nine: [0, 1.2] },
          "nine: Boyun uzamış. Omuzların hâlâ düşük. Dik dur.",
          "ben: Seni on yıl bekledim nine.",
          "nine: Biliyorum. Her vuruşunu duydum. Deriye değil, kendine vuruyordun.",
          "nine: Geldiler. Eskisi gibi, sen önde, ben arkada."),
        D("Ninenle birlikte dayan", ["ruh*4", "demirkam*3 ruh*2", "ruhiri*2 demirkam*2"], { dost: "nine" }),
        S({ nine: [0, 1.2] },
          "nine: Ulaş artık yerimi biliyor. Olsun, ben de onunkini biliyorum.",
          "nine: Kızını gördüm, {ad}. Halkanın içinde oturuyor. Babası üzülmesin diye ses çıkarmıyor."),
        K(
          "usta: Sesini duydum. Kapının arkasından dinledim, ayıp ettim.",
          "usta: Bana bir şey dedi mi?",
          "ben: \"Boz'a söyle, çayı hâlâ çok demli yapıyor\" dedi.",
          "usta: Öyle yapıyorum.",
        ),
      ]],
      ["Uğurlama", ["Ulaş halkayı kendi eliyle açtı. Nineni ötekilerle birlikte uğurladın, davul bir daha konuşmadı.", "Ulaş halkayı kendi eliyle açtı. Ninen kendi isteğiyle davulda kaldı, kapıyı birlikte bekliyorsunuz."], [
        K(
          "usta: Ulaş bütün ruhları Ata Halkası'na topladı. Kapı bu gece sonuna kadar açılacak.",
          "usta: Onu yenmen yetmez, {ad}. Gülce kalkmadan babası kalkmaz.",
        ),
        G("Ata Halkası", "Bu gece", 1),
        S({ ulas: [0, 1.6] },
          "ulas: Ayzıt'ın torunu. Davulu getirmişsin. İçindekini ver, seninle işim yok.",
          "ben: O gece altı kişiydiniz.",
          "ulas: Altı kişiydik. Bana ölüleri susturmak düştü. O gece ölenler konuşsaydı sabaha üç krallık ayağa kalkardı.",
          "ulas: Karşılığında kızım kaldı. Hangi baba hayır derdi?",
          "ben: Kızına sordun mu?"),
        B("ulas", "Karakam Ulaş'ı yen"),
        S({ ulas: [-1.5, 1.6, 1], gulce: [1, 2] },
          "gulce: Baba. On yıldır sekiz yaşındayım. Bırak artık.",
          "ulas: Biraz daha, Gülce. Biraz daha kal.",
          "- Kız elini halkaya koydu. Ulaş onu kendi elleriyle açtı.",
          "ses: Sıra bende, {ad}. Kapı açık. Ne dersin?"),
        Q(),
        {
          t: "usta",
          a: [
            "- Şafağa kadar çaldın. Ninen giderken arkasına bakmadı, sen de istemedin.",
            "usta: Ses kesildi ama içim rahat. Böylesi ilk kez başıma geliyor.",
            "usta: Davul artık yalnızca davul. İstediğin gibi vur, kimse incinmez.",
          ],
          b: [
            "ses: Sen kal dedin diye kaldım sanma. Şu ihtiyarın çayını özledim.",
            "usta: Duydum!",
            "usta: Kapıyı iki kişi bekleyince gece kısa sürüyor.",
          ],
          s: [
            "usta: Yırtık deriyi atmaya kıyamadım. Kasnağın içinde damga var: üç kuş, tek yuva. Ayzıt bunu kimseye göstermemiş.",
            "usta: Sen onun torunu değildin, {ad}. Kucağına bırakılmıştın. Bu hiçbir şeyi değiştirmez, ama bil.",
          ],
        },
      ]],
    ],
  },

  /* ================================================================ OKÇU */
  archer: {
    ad: "Dönmeyen Ok",
    giris: [
      "- On yıl önce bir gece, üç krallığın sancak ateşleri aynı anda söndü.",
      "- Ormandan dev bir hayvan çıktı. Ablan Sunay yayını alıp peşine düştü.",
      "- \"Yüze kadar say, dönerim\" dedi. Yüzden sonra da saydın.",
      "- O günden beri her yıl aynı gece kapında mavi tüylü bir ok buluyorsun.",
    ],
    kisi: { usta: ["Nergis Usta", "Kiriş ustası", "npc_trainer_k"], sunay: ["Sunay", "Ablan", "archer_k"], balaban: ["Balaban Bey", "Kralların av beyi", "archer"], karayele: ["Karayele", "Ormanın gözü", "wolf"] },
    soz: ["usta: Kirişi ıslak bırakma. Islak kiriş küser.", "usta: İyi okçu çok atan değil, az arayandır."],
    parca: ["Yollar", "Balaban Bey hayvanlarını salıp yolları kapattı."],
    secim: [
      ["Eve götür", "Sunay eve döner. Karayele ormanda kalır, sizi sınıra kadar uğurlar."],
      ["Koruda bırak", "Sunay ve Karayele burada kalır. Her ay o yolu sen yürürsün."],
    ],
    bolum: [
      ["Mavi Tüy", "Bu yılki mavi tüylü okun sapında kan vardı. Ablan o gece \"Yavaş say\" demişti.", [
        K(
          "usta: Bu yılınki geldi, {ad}. Eşiğinde buldum, sen uyanmadan aldım.",
          "usta: Tüyü mavi, sargısı benim sargım. On yıl önce ablana yirmi ok sarmıştım, bu onuncusu.",
          "usta: Ama bu yıl sapında kan var.",
          "ben: Kimin kanı?",
          "usta: Onu bilmem. Bana o geceyi anlat, okun nereden çıktığını bulalım.",
        ),
        G("Sessiz Koru", GECE10, 1),
        S({ sunay: [1.7, 0] }, "sunay: Omzun yukarıda. Kirişi çekme, gövdeni aç. Hadi, üç hedef."),
        D("Üç hedefi vur", ["hedef*3"], { yerler: [[-4.6, 9.6], [0, 11], [4.6, 9.6]] }),
        S({ sunay: [1.7, 0] },
          "sunay: Üçte üç. Senin yaşında ben birini ıskalardım. Anneme söyleme.",
          "- Ağaçların üstünde üç ışık söndü. Kuşlar gece vakti havalandı.",
          "- Bir gölge geçti. Attan büyük, sessiz.",
          "sunay: Burada kal. Yüze kadar say, dönerim.",
          "ben: Ya dönmezsen?",
          "sunay: O zaman yavaş say."),
        S({}, "- Doksan yedi, doksan sekiz. Çalıların arasında başka gözler yandı."),
        D("Saymayı bırakma, dayan", ["tazi*3", "tazi*4"]),
        K(
          "usta: \"Yavaş say\" demiş. Ah Sunay.",
          "usta: On yıldır ok geliyorsa atan biri var demektir. Kan da varsa vakit az demektir.",
          "usta: Bu oku sadağına koy, ama atma. O yolu biliyor.",
        ),
      ]],
      ["Yüz Adım", "Sunay sana yol bırakmış, çocuk boyuna göre. Yolun sonunda tasma taşıyan avcılar bekliyordu.", [
        K(
          "usta: Oku ipe astım, ucu hep aynı yöne döndü. Eski avcı numarası. Oku bırakan, yolunu da bırakır.",
          "usta: Ormanın kenarından başla. Yere değil, ağaçlara bak.",
        ),
        I("Mavi okları izle", [
          [YOL, "Birinci ok", "Gövdeye saplanmış. Senin on yaşındaki göz hizanda.", "oklu_agac", [0, 0, 1.18, 2.7]],
          [YOL2, "İkinci ok", "Yanına küçük bir sayı kazınmış: 34. Adım sayısı.", "oklu_agac", [0, 0, 1.18, 2.7]],
          [KIR, "Üçüncü ok", "Sayı 100. Toprakta dev pençe izleri var. Okun önünde durmuş, dışarı bakmış.", "oklu_agac", [0, 0, 1.18, 2.7]],
        ]),
        D("Av kolunu durdur", ["avci*3", "tazi*3 avci*2"], { y: KIR }),
        I("Avcıların üstünü ara", [[[0, 2.6], "Avcının kemeri", "Kemerde demir tasmalar asılı. Kurt için fazla büyük.", "loot_bag"]]),
        K(
          "ben: Sunay bana yol bırakmış. Çocuk boyuma göre.",
          "usta: Hemen ardından gelirsin sanmış. Kimse sana git demedi, {ad}. Ben de demedim. Bunu kendime sakladım.",
          "usta: Tasmalı hayvan yabani değildir. Onu biri salmış.",
        ),
      ]],
      ["Karayele", "Karayele'yi vurdun. Üstüne atılabilirdi, atılmadı; sadağındaki mavi tüye baktı ve gitti.", [
        K(
          "usta: Hayvan yine görüldü. Omuzu adam boyu, rengi gece. Karayele diyorlar.",
          "usta: Ablanı aldıysa hesabını sor. Ama önce gözüne bak. Avcı önce göze bakar.",
        ),
        I("Karayele'nin izini sür", [
          [DUZ, "Pençe izi", "Dört parmak, biri eksik. Eski bir yara.", "pence_tasi"],
          [TEPE, "Kırık dallar", "İçeriden dışarı kırılmış. Kaçmıyor, çevreyi kolluyor.", "log"],
          [YOL3, "Geyik", "Avını yememiş. Sürükleyip götürmüş, sanki birine taşır gibi.", "bones"],
        ]),
        B("karayele", "Karayele'yi durdur", { y: UZAK, dur: 0.42 }),
        S({ karayele: [0, 4.4] },
          "- Okun omzuna saplandı. Üstüne atılabilirdi. Atılmadı.",
          "- Sana değil, sadağındaki mavi tüye baktı. Sonra ormana döndü."),
        K(
          "usta: Vurdun mu?",
          "ben: Vurdum. Keşke vurmasaydım. Boynunda tasma izi vardı.",
          "usta: Böyle diyen avcıdan korkmam. O tasmayı döveni de tanıyorum. Balaban Bey, kralların av beyi.",
        ),
      ]],
      ["Av Beyi", "O gece hayvanları Balaban Bey salmış, sonra korumak için üç krallıktan da para almış.", [
        K(
          "usta: Balaban Bey'in av konağı Altın Bozkır'da. On yıldır kimseyi ava çağırmıyor, ama et arabaları hiç durmuyor.",
          "usta: Neyi besliyormuş, git bak.",
        ),
        D("Av konağını bas", ["avci*3 tazi*2", "avci*3 tazi*3", "avcibasi*1 avci*2"], { y: KAMP, dekor: [["tent", -6.4, 5, 130, 1.1], ["palisade", 5.4, 6.6, 0, 1], ["palisade", 8.4, 5.2, 50, 1], ["palisade", 2.4, 7.4, 0, 1], ["cart", -2.6, 7.6, 70, 1], ["crate", -7.2, 1.4, 20, 1], ["bones", 5.6, 4.2, 10, 1], ["brazier", 0, 5.2, 0, 0.9]] }),
        I("Konağı ara", [
          [[5, 4.4], "Kafesler", "Otuz kafes. Kapıları dışarıdan, hepsi aynı gece açılmış.", "", [5.4, 6.4, 1.1, 4.6]],
          [[-3.4, 4.6], "Av defteri", "\"Sönen Gece: otuz baş salındı, yollar kesildi. Üç krallık da benden avcı istedi, üçü de ödedi.\"", "crate"],
          [[1.6, 6], "En büyük tasma", "Künyesinde \"Karayele\" yazıyor. Altında tek kelime: \"itaatsiz\".", "loot_tas"],
        ]),
        K(
          "usta: Hayvanları kendi salmış, sonra korumak için para almış.",
          "ben: Karayele'yi geri tutamamış. Sunay da onun peşinden gitti.",
          "usta: Belki de o, Sunay'ın peşinden gitti.",
        ),
      ]],
      ["Yüz", "Sunay yaşıyor. Gözleri o gece gitmiş, on yıldır Karayele onun gözü olmuş.", [
        K(
          "usta: Geyikleri taşıdığı yönleri haritaya çizdim. Hepsi aynı yerde buluşuyor: Sessiz Koru.",
          "usta: Yayını ger ama kolunu yumuşak tut. Ne bulacağını bilmiyorsun.",
        ),
        G("Sessiz Koru", "Bugün", 0),
        S({ sunay: [0, 3.4] },
          "sunay: Doksan yedi, doksan sekiz. Geç kaldın.",
          "ben: Sunay?",
          "sunay: Sesin değişmiş. Yaklaş, yüzüne dokunayım. Gözlerim o gece gitti, {ad}. Kafeslerde kireç vardı.",
          "ben: On yıl! Neden dönmedin?",
          "sunay: Döndüm. Her yıl eşiğine kadar. İçeride ışık vardı. Arkamda da Balaban'ın adamları.",
          "sunay: Karayele olmasa ilk kışı çıkaramazdım. Gözüm odur. Geçenlerde topallayarak geldi, omzunda ok vardı.",
          "ben: O oku ben attım.",
          "sunay: Biliyorum. Yayının sesini tanıdı, o yüzden sana dokunmadı."),
        I("Karayele'nin yarasını sar", [[[3, 4.4], "Karayele", "Okun ucunu çıkardın. Dişlerini gösterdi, ısırmadı.", "", [3.6, 5.8, 1.25, 4.7]]], { fiil: "Sar", k: { karayele: [3.6, 5.8], sunay: [-1.4, 3.8] } }),
        D("Sunay'ı ve Karayele'yi koru", ["avci*3 tazi*2", "avci*4", "avcibasi*1 avci*2"], { dost: "karayele", k: { sunay: [0, 5.6] } }),
        S({ sunay: [0, 3.4], karayele: [2.6, 4.6] }, "sunay: Yüz. Tamam, saymayı bırakabilirsin."),
        K(
          "ben: Buldum.",
          "usta: Yayı sağlam mı? Kirişi?",
          "ben: Sağlam. Yedi oku kalmış.",
          "usta: Yedi yeter. Yedi bana yeter.",
        ),
      ]],
      ["Dönen Ok", ["Balaban Bey yenildi. Sunay eve döndü; geceleri pencereyi açıp Karayele'ye sayıyor.", "Balaban Bey yenildi. Sunay koruda kaldı; her ay o yolu sen yürüyorsun."], [
        K("usta: Balaban Bey koruyu yakacakmış. \"Ya hayvan çıkar ya kadın\" demiş.", "usta: Koşabildiğin kadar koş."),
        G("Sessiz Koru", "Bu gece", 1),
        S({ balaban: [0, 6.4], sunay: [-2.2, 0.6] },
          "balaban: Güzel atıyormuşsun. Soydan gelir. Ablan da o gece otuz hayvanımın yirmisini tek başına durdurmuştu.",
          "ben: O gece yolları sen kapattın.",
          "balaban: Altı kişiydik, bana yollar düştü. Hayvanları saldım, kimse köyünden çıkıp yardıma gidemedi. Bir gecelik iş, on yıllık kazanç.",
          "sunay: {ad}, rüzgâr soldan. İki parmak."),
        B("balaban", "Balaban Bey'i yen", { dost: "sunay" }),
        S({ sunay: [0, 3] },
          "- Okun Balaban'ın yayını elinden aldı, ağaca çaktı.",
          "sunay: Bitti mi?",
          "ben: Bitti. Eve gidebilirsin.",
          "sunay: Burada her ağacın yerini ezbere biliyorum. Orada kapıyı bile bulamam. Sen ne dersin?"),
        Q(),
        {
          t: "usta",
          a: [
            "usta: Kapının eşiğine dokundu, \"Küçülmüş\" dedi. Eşik aynı eşik.",
            "- Geceleri ormandan bir uluma geliyor. Sunay pencereyi açıp yüze kadar sayıyor, hayvan susuyor.",
          ],
          b: [
            "usta: Bu ay ne götürüyorsun?",
            "ben: Ekmek, tuz, altı tüy.",
            "usta: Yedi götür. Biri benden.",
            "- Artık kapında ok bulmuyorsun. Oku sen bırakıyorsun.",
          ],
          s: [
            "usta: Eski yayını onarırken kabzasının derisini soydum. Altında damga var: üç kuş, tek yuva.",
            "usta: Sunay'a sordum. \"O yay {ad} ile birlikte geldi\" dedi. Gerisini sana kendisi anlatacakmış.",
          ],
        },
      ]],
    ],
  },

  /* ================================================================ YALAZ */
  yalaz: {
    ad: "Sönmeyen Yemin",
    giris: [
      "- On yıl önce bir gece, üç krallığın sancak ateşleri aynı anda söndü.",
      "- Büyük Ocak da sönüyordu. Sen içine atladın, herkes böyle anlatır.",
      "- Sabah ocağın kenarında oturuyordun, göğsünde bir korla.",
      "- Kor on yıldır sıcak. Bu kış ilk kez konuştu.",
    ],
    kisi: { usta: ["Kadife Hanım", "Ocak bakıcısı", "npc_merchant_k"], kulbaba: ["Kül Baba", "Büyük Ocağın rahibi", "mage"], oteki: ["Öteki Sen", "Alevden doğan", "yalaz"], kor: ["Göğsündeki kor"] },
    soz: ["usta: Sobanın yanında durma, soba seni kıskanıyor.", "usta: Elini suya sokma, su kaynıyor sonra. Dün çayı öyle demledim."],
    parca: ["Ateş", "Kül Baba üç sancak ateşini tek gecede söndürdü."],
    secim: [
      ["Koru ocağa ver", "On bir çocuk evine döner, ateş herkesin olur. Sen ilk kez üşürsün."],
      ["Koru taşı", "Yemin sürer. On birini sen taşırsın, adlarıyla."],
    ],
    bolum: [
      ["Ocağın Çocuğu", "O gece ocağa atladığını anlatıyordun. Kül Baba'nın eli omzundaydı.", [
        K(
          "usta: Elini ver. Yanıyorsun yine. Başkasında ateşi çıkmış derdim, sende bu sağlık demek.",
          "usta: Dün gece uykunda konuştun. Kendi sesinle değil. \"Bizi say\" dedin, on bir kere.",
          "usta: On yıldır sormadım, şimdi soruyorum. O ocağa nasıl düştün?",
        ),
        G("Büyük Ocak", GECE10, 1),
        S({ kulbaba: [1.7, 0.6] },
          "- Bin yıldır yanan ocağın alevi diz boyuna inmişti.",
          "kulbaba: Üç sancak söndü! Meşaleyi al {ad}, küçük mangalları yak! Koş!"),
        I("Meşale sönmeden mangalları yak", [
          [[-9.4, -4.4], "Birinci mangal", "Alev aldı, meşalen biraz daha kısaldı."],
          [[0, -11], "İkinci mangal", "Rüzgâr içeriden esiyor. Ocağın içinden."],
          [[9.4, -4.4], "Üçüncü mangal", "Üçü de yandı. Arkanda ocak yine söndü."],
        ], { fiil: "Yak", mangal: 1, sure: 45, kisa: 1 }),
        D("Kül gölgelerini durdur", ["kulgolge*3", "kulgolge*4"]),
        S({ kulbaba: [1.2, 1.4] },
          "- Kül Baba arkanda durdu, elini omzuna koydu.",
          "kulbaba: Ateş kap ister, çocuk. Kap sağlamsa ateş yaşar.",
          "- Bundan sonrasını herkese \"atladım\" diye anlattın."),
        K(
          "usta: Elini omzuna koydu. Sonra?",
          "ben: Sonra atladım.",
          "usta: Omzundaki el ne yapıyordu, {ad}?",
          "- Cevap vermedin. Kor, göğsünde bir kez attı.",
        ),
      ]],
      ["Göğsündeki Ses", "Kor seni sönmüş ocaklara götürdü. İçinde tek bir ateş değil, on bir ses vardı.", [
        K("usta: Geceleri kalkıp yürüyorsun, ayakların küllü dönüyor.", "usta: Bu gece uyanık yürü. Seni nereye götürdüğüne bak."),
        I("Sönmüş ocakları yak", [
          [YOL, "Birinci ocak", "Kor elinden taşa geçti. İçinden bir ses: \"Adım Yusuf. Yedi yaşındaydım.\""],
          [TEPE, "İkinci ocak", "\"Adım Dilan. Ateşten korkmazdım, karanlıktan korkardım.\""],
          [UZAK, "Üçüncü ocak", "\"Ben adımı unuttum\" dedi üçüncüsü. \"Ocağın duvarında elim var.\""],
        ], { fiil: "Yak", mangal: 1 }),
        D("Kül keşişlerini durdur", ["kesis*3", "kesis*3 kesisusta*1"], { y: UZAK }),
        K(
          "ben: Göğsümdeki tek bir kor değil. Kalabalık.",
          "usta: Yılda bir gün beni ocağa almazlardı, temizlik var derlerdi. Kaç kişi?",
          "ben: On bir.",
        ),
      ]],
      ["On Bir El", "Büyük Ocağın isli duvarında on bir küçük el izi vardı. Adlarını tek tek söyledin.", [
        K("usta: Anahtar hep bendeydi. Kimse istemedi, ben de sormadım.", "usta: Ocağın arka duvarına bak, isin altına."),
        G("Büyük Ocak", "Bugün", 0),
        I("Ocağın duvarını incele", [
          [[-6, 5.4], "İsli duvar", "İsi sildin. Altında küçük bir el izi, sonra bir tane daha. On bir tane, hepsi çocuk boyunda.", "", [-6.4, 7.6, 1.15, 3.2]],
          [[-4.6, 5.2], "Boş yer", "Sıranın sonunda düz bırakılmış bir yer var. Altında bir tarih: Sönen Gece.", "", [-5.3, 7.4, 1.05, 2.2]],
          [[5.6, 5], "Rahibin asası", "Duvara yaslanmış. Ucunda altı küçük çentik.", "loot_silah"],
        ]),
        A("Kandilleri yak, adlarını söyle", [
          [[-4.4, 0.6], "İlk dördü", "Yusuf, Dilan, Harun, Zeliha."],
          [[0, 2.2], "Sonraki dördü", "Musa, Gonca, İlyas, Nar."],
          [[4.4, 0.6], "Son üçü", "Ferhat, Mina. Bir de adını unutan."],
        ], "Kandiller sönmesin, keşişleri durdur", ["kesis*4", "kulgolge*4 kesisusta*1"], { fiil: "Yak", isik: 1, yon: 180 }),
        S({}, "- Ellerini duvardaki izlere tek tek koydun. Her biri sıcaktı.", "kor: Say bizi. Arada bir say, yeter."),
        K(
          "usta: On bir çocuk. Ben o külü her sabah süpürdüm.",
          "ben: Bilmiyordun.",
          "usta: Sormadığım için bilmiyordum. İkisi aynı şey değil.",
        ),
      ]],
      ["Kül Baba'nın Evi", "Defterde on bir satırın sonunda \"Tutmadı\" yazıyordu. Senin satırında \"Tuttu\".", [
        K(
          "usta: Kül Baba kıra çekilmiş, inzivada diyorlar. Altın Bozkır'daki evine ayda üç araba odun gidiyor.",
          "usta: İnziva dediğin bu kadar ısınmaz.",
        ),
        D("Kül Baba'nın evini bas", ["kesis*4", "kesis*3 kesisusta*1", "kesisusta*2 kesis*2"], { y: KAMP, dekor: [["house_a", 0, 9.6, 180, 1], ["log", -5.6, 5.4, 10, 1], ["log", -5.4, 6.4, 14, 1], ["log", -5.8, 7.4, 6, 1], ["brazier", 7, 3.2, 0, 1], ["brazier", -5.2, 2.6, 0, 1], ["crate", 5.6, 6.4, 20, 1], ["statue", 7.4, 2.6, 250, 0.8]] }),
        I("Evi ara", [
          [[4.4, 4.8], "Aday defteri", "\"Öksüz, sağlıklı, ateşten korkmayan.\" On bir satırın sonunda aynı söz: \"Tutmadı.\"", "crate"],
          [[1.2, 5.8], "Son satır", "\"{ad}. Tuttu.\" Kalem öyle bastırılmış ki kâğıt delinmiş.", "", [4.4, 4.8, 0.6, 2.4]],
          [[-2.4, 6], "Mektup", "\"Sancaklar söndüğü gece ocak da sönecek. Yeni ateşi sen taşıyacaksın, üç krallık senden ısınacak.\" Altında altı çentik.", "chest"],
        ]),
        K(
          "ben: Atlamamışım. İtmiş beni.",
          "usta: Bir parçan hep biliyordu, değil mi?",
          "ben: Korla dönünce bana kahraman dediler. O da alkışladı.",
          "usta: Ateşi kendi taşıyacaktı. Ateş seni seçti. On yıldır sana gülümseyişi ondandır.",
        ),
      ]],
      ["Öteki Sen", "Korun öfkesi karşına senin yüzünle çıktı. Adlarını sayınca duruldu.", [
        K(
          "usta: Dün {Sde} üç dam kendiliğinden tutuştu. Kor kızıyor, {ad}. Haklı, ama yanlış kapıyı çalıyor.",
          "usta: Kızıl Çöl'de, kimsenin olmadığı bir yerde konuş onlarla.",
        ),
        Y(ISSIZ, "Kızıl Çöl'de ıssız bir yer bul", { oteki: [0, 4.4] }, [
          "- Kor göğsünden taştı. Karşında, alevden, sen duruyorsun.",
          "oteki: On yıl. Bizi göğsünde taşıdın, alkışı sen aldın.",
          "ben: Bilmiyordum.",
          "oteki: Şimdi biliyorsun ve hâlâ yürümüyorsun. Çekil, biz yürüyelim. Önümüze kim çıkarsa yansın.",
        ], { dekor: [["lava_rock", -7, 6, 0, 1], ["lava_rock", 7.4, 5, 60, 0.9], ["vent", -5.4, -5, 0, 0.8], ["vent", 6.4, -4.4, 0, 0.8], ["dead_tree", 0, 9, 0, 1.2]] }),
        B("oteki", "Öteki Sen'i yen"),
        S({ oteki: [0, 3.4, 1] },
          "ben: Siz yakmak istemiyordunuz. \"Bizi say\" demiştiniz.",
          "ben: Yusuf. Dilan. Harun. Zeliha. Musa. Gonca. İlyas. Nar. Ferhat. Mina.",
          "oteki: Halil. Benim adım Halil'di. Şimdi hatırladım.",
          "- Alev küçüldü, göğsüne döndü. İlk kez yakmadı."),
        K(
          "usta: Damlar söndü. Ne dedin onlara?",
          "ben: Adlarını.",
          "usta: Pencereye on bir kandil koydum. Her gece yakarım. Sen de uyurken rahat dur.",
        ),
      ]],
      ["Sönmeyen Yemin", ["Kül Baba yenildi. Koru ocağa verdin, on bir çocuk evine döndü. O kış ilk kez üşüdün.", "Kül Baba yenildi. Yemini sürdürdün, on birini adlarıyla sen taşıyorsun."], [
        K(
          "usta: Kül Baba ocağa dönmüş. Yeni bir çocuk seçmiş. \"Eski ateş bozuldu, yenisini yakacağız\" diyor.",
          "usta: Al anahtarı. Kapıda ben duracağım. Bu kez kimse arkamdan temizlik yapamaz.",
        ),
        G("Büyük Ocak", "Bu gece", 1),
        S({ kulbaba: [0, 2.8] },
          "kulbaba: On ikinci. O gün seni iterken elim titremedi, çünkü inanıyordum.",
          "ben: Neye?",
          "kulbaba: Ateşin bir sahibi olmalı. Altı kişiydik, bana sancakları söndürmek düştü. Üçünü tek nefeste söndürdüm.",
          "kulbaba: Yenisini ben yakacaktım. Sonra sen çıktın ocağın içinden, göğsünde benim ateşimle.",
          "kor: Onu da say, {ad}. Sayacak kimsesi yok."),
        B("kulbaba", "Kül Baba'yı yen"),
        S({},
          "- Ocak açık. Kor, göğsünden ona doğru eğiliyor.",
          "kor: Eve geldik. Bırakırsan gideriz, bırakmazsan kalırız. Bu kez soran var."),
        Q(),
        {
          t: "usta",
          a: [
            "usta: Elini ver. Serin. İlk kez serin.",
            "ben: Üşüyorum, Kadife Hanım.",
            "usta: Al hırkamı. İnsan üşür, üşüyünce birinin yanına sokulur. Öğrenirsin.",
            "- O kış üç krallık ateşini Büyük Ocak'tan aldı. Kimse karşılığında bir şey ödemedi.",
          ],
          b: [
            "usta: Hâlâ sıcaksın.",
            "ben: Kalabalığız.",
            "usta: Sofraya on iki tabak koydum. Gülme. Dün biri benimle konuştu, Nar'dı galiba. Pilavı beğenmiş.",
          ],
          s: [
            "usta: Seni ocağın kapısında bulduğumuzda sarılı olduğun battaniyeyi saklamıştım. Köşesine işlemişler: üç kuş, tek yuva.",
            "usta: Kül Baba onu da yaktırmak istemişti, vermedim. Neden istediğini şimdi merak ediyorum.",
          ],
        },
      ]],
    ],
  },
};

/* Altı hikâyenin altı parçası birleşince okunur */
export const SONEN_GECE = [
  "Altı kişi bir sofraya oturdu ve Eldoria'dan bir şeyi silmeye karar verdi: dördüncü sancağın son altı çocuğunu.",
  "Kapı açıldı, yazılar yandı, tanıklar toplandı, ölüler sustu, yollar kapandı, ateşler söndü. Hepsi aynı gecede.",
  "Çocukları bulamadıklarını sandılar. Oysa altısı da karşılarında büyüdü: nöbetçi, çırak, adsız, torun, kardeş, kor taşıyan.",
  "Damga hep oradaydı. Üç kuş, tek yuva. O altı çocuk sizsiniz.",
];
