// ELDORIA 3.6.0: Kalbin Yankıları. Ejderha Kalbi'nin kırıldığı geceden kalan sekiz ses.
//   [ad, kimin sesi, dinlerken geçen satırlar, kararın sorusu, [seçenek, son satırlar] × 2]
//   Satır: ["", anlatım] ya da ["y", yankının sözü]
export const YANKI = [
  ["Davulcu Çocuk", "On iki yaşında", [
    ["", "Toprağın altından bir davul sesi geliyor. Yavaş, düzenli, yorulmuş."],
    ["y", "Kralım elini kaldırana kadar çal, dediler."],
    ["y", "Kaldırmadı. Ben de durmadım."],
  ], "Davul senin adımlarına uyuyor.", ["Elini kaldır", [
    ["", "Elini kaldırıyorsun. Davul bir vuruşun ortasında susuyor."],
    ["y", "Kollarım ağrıyordu."],
  ]], ["Onunla yürü", [
    ["", "Otuz adım yan yana yürüyorsunuz. Otuz birincide ses yok."],
    ["", "Yerde küçük bir tokmak kalıyor. Sapı bir çocuğun eline göre."],
  ]]],
  ["Fırıncının Kapısı", "Kapısını kapatmayan kadın", [
    ["", "Taze ekmek kokusu alıyorsun. Kırk adım çevrede tek bir baca yok."],
    ["y", "O gece iki asker geldi. Biri sizden, biri onlardan. İkisinin de ayağı çıplaktı."],
    ["y", "Tek ekmeğim vardı, ortadan böldüm. Kavga büyük parça yüzünden çıktı."],
  ], "Koku biraz daha yaklaşıyor.", ["Büyük parçayı sor", [
    ["y", "İkisi de karşısındakine uzattı. Ekmek sabaha kadar masada kaldı."],
    ["", "Bir an gülüyor. Koku rüzgârla dağılıyor."],
  ]], ["Kapıyı sor", [
    ["y", "Kilidi yoktu. Kilit parasına un almıştım."],
    ["", "Avucunda bir tutam un kalıyor. Hâlâ ılık."],
  ]]],
  ["Haritacının Son Sayfası", "On bir yıl çizdi", [
    ["", "Havada sayfa hışırtısı var. Rüzgâr yok."],
    ["y", "On bir yıl çizdim bu ülkeyi. Kalp kırıldığı gece nehir yatağını değiştirdi."],
    ["y", "Sabah haritam yanlıştı. Ben aynı bendim, dünya kaymıştı."],
  ], "Boş bir sayfa önünde duruyor.", ["“O günün doğrusuydu”", [
    ["", "Sayfa kendi kendine katlanıyor. İnce, düzgün, eski bir alışkanlıkla."],
    ["y", "O zaman tarihini atayım."],
  ]], ["Kendi haritanı göster", [
    ["", "Uzun uzun bakıyor. Nehrin yeni yatağını parmağıyla izliyor."],
    ["y", "Güzel kıvrım. Ben olsam çizmeye kıyamazdım."],
  ]]],
  ["Terzinin İpliği", "İki krala da dikti", [
    ["", "Çalının üstünde ince bir iplik asılı. Bir ucu mavi, bir ucu kızıl."],
    ["y", "İki kral da benden sancak istedi. Kumaş aynı toptandı, boyası farklı."],
    ["y", "Savaşta yan yana düştüler. Yağmur yağınca ikisinin boyası da aktı."],
  ], "İplik parmaklarının arasında.", ["İpliği kes", [
    ["", "İki uç iki yana düşüyor."],
    ["y", "Makas da bir karardır. Ben veremedim."],
  ]], ["İki ucu bağla", [
    ["", "Düğüm çirkin oluyor ama tutuyor."],
    ["y", "Ben de öyle yapardım. Ters yüzüne getirirsin, kimse görmez."],
  ]]],
  ["Ejderin Gölgesi", "Altı yaşındaydı", [
    ["", "Güneş tepende. Yine de üstünden büyük bir gölge geçiyor."],
    ["y", "Uçtuğunu gören son kişi bendim. Altı yaşındaydım, kimse inanmadı."],
    ["y", "Yorgundu. Kanadının biri ötekinden yavaştı. Vadiye indi, bir daha kalkmadı."],
  ], "Gölge başının üstünde bekliyor.", ["İnandığını söyle", [
    ["", "Dört yüz yıl geç kalmış iki kelime. Gölge üstünden çekiliyor."],
    ["y", "Annem de böyle deseydi keşke."],
  ]], ["Ne renkti, diye sor", [
    ["y", "Bunu kimse sormadı."],
    ["", "Uzun bir sessizlik."],
    ["y", "Şafak rengiydi. Pulları kapanınca hava kararırdı."],
  ]]],
  ["Geç Kalan Ulak", "Cebinde ateşkes vardı", [
    ["", "Yolda nal izi var. Taze. Atı yok."],
    ["y", "Cebimde ateşkes mektubu taşıyordum. İki gün önce yazılmıştı."],
    ["y", "Köprü yıkıktı, dolandım. Vardığımda iki kral çoktan vurmuştu."],
  ], "Sana mühürlü bir zarf uzatıyor.", ["Mektubu al", [
    ["", "Mühür sağlam. Açmıyorsun, çantana koyuyorsun."],
    ["y", "Biri götürürse geç sayılmaz, değil mi?"],
  ]], ["Köprüyü sor", [
    ["y", "Bizimkiler yıkmış. Düşman geçmesin diye."],
    ["", "Bir süre ikiniz de bir şey söylemiyorsunuz. At uzakta kişniyor."],
  ]]],
  ["Taş Ustası", "O satırı kazıyan el", [
    ["", "Kayanın üstünde yeni açılmış bir çizgi var. Tozu sıcak."],
    ["y", "Tapınağın duvarındaki satırı ben kazıdım. Dört yüz yıldır onu konuşuyorsunuz."],
    ["y", "Harfin birinin neden eğri olduğunu soran çıkmadı."],
  ], "Keskisi hâlâ elinde.", ["Eğri harfi sor", [
    ["y", "Elim titriyordu. Dışarıda dövüşüyorlardı."],
    ["", "Kayadaki çizgi bu kez düz iniyor."],
  ]], ["Satırı ona oku", [
    ["", "Yüksek sesle okuyorsun. İlk kez başkasının ağzından duyuyor."],
    ["y", "Uzunmuş. Daha kısa yazmalıydım."],
  ]]],
  ["Bekçinin Sayısı", "Eldrakh'ın eski sesi", [
    ["", "Toprak iki kez atıyor. Sonra uzun bir ara."],
    ["y", "Kırıldığında sayıyordum. Dört milyonuncu atıştı, belki beş. Orada karıştırdım."],
    ["y", "O günden beri baştan başlıyorum. Her gece biri bölüyor."],
  ], "Yeniden başlamak üzere: bir.", ["Onunla say", [
    ["", "Yüze kadar birlikte sayıyorsunuz."],
    ["y", "Yüz bir."],
    ["", "Sesi uzaklaşıyor. Yüz iki. Yüz üç."],
  ]], ["Sessiz kal", [
    ["", "Hiç konuşmuyorsun. Bu gece kimse bölmüyor."],
    ["", "Şafağa doğru sayı duyulmaz oluyor. Durduğu için değil, uzağa gittiği için."],
  ]]],
];
/** Yankının belirdiği yer: bölge merkezine göre x, z (tools/alan_bul.mjs; istila ocağından uzak, düz açıklık) */
export const YANKI_YER = { bozkir: [-64, 27], ayaz: [-79, -12], gumus: [80, 6], buz: [5, 33], tac: [59, 57], harabe: [-25, 54], kuf: [-55, -48], gunes: [-52, -45], kanli: [56, -48], lanet: [-55, 51], kizil: [-67, -48], taht: [68, 15] };
