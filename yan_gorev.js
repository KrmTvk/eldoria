// ELDORIA 1.19.0: yan görevler. Her diyarın anlatıcısı kendi hikâyesinin dışında da iş verir; sonuncusu seni sıradaki diyara yollar.
// Türler: av (yaratık yen), bul (yenince her seferinde çıkmaz), ac (ikinci sandık), sec (adı olan seçkin yaratık), haber (öteki diyara git)
import { yontem, sar, TOZ, xpTaban, yeniKademe } from "./yenilikler.js";
import { DIYARLAR, yerleri } from "./diyar.js";
import { HIKAYE_SIRA } from "./gorev.js";
const { E } = window.eldoria;
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi";

/* Seçkinler: [kimlik, ad, hangi yaratıktan, seviye, yanında durduğu sürü] */
const SECKIN = {
  bozkir: [["Boz Yeleli", "bz_kurt", 9]], batak: [["Koca Yosun", "bt_golem", 13]], col: [["Yürüyen Kumul", "cl_golem", 16]], kor: [["Kömür Gözlü", "kr_kurt", 19]], gok: [["Ay Kovalayan", "gk_kurt", 22]],
  yayla: [["Demir Çene", "yy_balta", 29], ["Akşamın Kendisi", "yy_kurt", 32]], kuf: [["Yeşil Nefes", "kf_goblin", 41], ["Dokuz Kollu", "kf_kok", 44]],
  tuz: [["Ayna Kuyruk", "tz_akrep", 53], ["Son Dalga", "tz_sirtlan", 56]], ayaz: [["Yüzbaşı Kırağı", "ay_nobetci", 65], ["Beyaz Suskun", "ay_dev", 68]],
  gunes: [["Dokuzuncu Başrahip", "kg_rahip", 77], ["Öğlenin Bekçisi", "kg_dev", 80]],
};
/* İkinci sandığın yeri (diyarın ortasına göre) ve yönü */
const SANDIK2 = { yayla: [-17, 5, 150], kuf: [-18, 5, 160], tuz: [-17, 5, 140], ayaz: [-18, 4, 170], gunes: [-18, 6, 150] };

/* [tür, hedef, adet, seviye, ad, verirken, bitince, hedef yazısı] */
const YAN = {
  bozkir: [
    ["bul", "bz_kurt", 6, 7, "Diş Kolyeler", "Çocuklar nazara karşı kurt dişi takar, torbam boşaldı. Sarı kurtlardan altı sağlam diş getir, kırık istemem.", "Altısı da sağlam. En küçüğü benim, ötekiler kime denk gelirse.", "Sağlam kurt dişi bul"],
    ["sec", 0, 1, 9, "Boz Yeleli", "Bir kurt var, sürüsünü bırakmış, kervanı izliyor. Avlanmıyor, bekliyor. Neyi beklediğini öğrenmek istemiyorum.", "Boynunda eski bir tasma varmış. Demek gözü birinin yolundaymış. İçim burkuldu.", "Boz Yeleli'yi yen"],
    ["haber", "batak", 1, 9, "Selman'a Selam", "Bataklıkta Selman Dede var, sazcı. Söyle, siparişini unutmadım. Yalnız ne olduğunu hatırlamıyorum.", "Aybike mi dedin? Üç yıldır aynı haberi yolluyor. Otur hele, çorba var.", "Selman Dede ile konuş"],
  ],
  batak: [
    ["av", "bt_goblin", 10, 11, "Kayık Hırsızları", "Goblinler kayığımı çalmış. Kürek çekmeyi bilmiyorlar, oldukları yerde dönüyorlar. Onunu uzaklaştır, kayığı ben alırım.", "Aldım geldim. İçine oturak yapmışlar, güzel de olmuş. Söktürmedim.", "Batak Goblini yen"],
    ["sec", 0, 1, 12, "Koca Yosun", "Bataklıkta bir tepe var, haritada yok. Dün kıyıdaydı, bugün söğüdün yanında.", "Yosununun altından üç kayık, bir de kapı çıktı. Kapıyı eve taktım.", "Koca Yosun'u yen"],
    ["haber", "col", 1, 12, "Kuyuya Saz", "Bu sazı çöldeki Zühre'ye götür. Kuyu ağladıkça çalsın, su sesi duyan susamaz derler.", "Selman'ın sazı mı? Teli eksik, her seferinde eksik. Olsun, sesi su gibi.", "Zühre ile konuş"],
  ],
  col: [
    ["bul", "cl_orumcek", 6, 14, "İpek Merhem", "Kum örümceğinin ipeği yanığa iyi gelir, güneş yanığına daha iyi. Altı yumak bana yeter.", "Merhem oldu. Sana da ayırdım, burnun çoktan soyulmuş.", "İpek yumağı bul"],
    ["sec", 0, 1, 15, "Yürüyen Kumul", "Kampın gölgesi öğleden sonra yer değiştirdi. Kumul yürümez ama bu yürüyor, üstelik bize doğru.", "Dağıldı, ardında yarım bir heykel kaldı. Yüzü yok, eli havada.", "Yürüyen Kumul'u yen"],
    ["haber", "kor", 1, 15, "Soğuk Tulum", "Kürşat kor nöbetinde su içmiyor, buhar oluyor diyor. Bu tulumu götür. İçsin diye değil, baksın diye.", "Zühre'nin tulumu hâlâ soğuk. Bakıyorum, serinliyorum. İçmem, biter.", "Kürşat ile konuş"],
  ],
  kor: [
    ["av", "kr_ork", 12, 17, "Ocak Başı", "Orklar benim ocağımda et pişiriyor, üstüne tuz istiyorlar. On ikisini kaldır oradan.", "Et duruyor, orklar yok. Akşama misafirimsin.", "Kor Orku yen"],
    ["sec", 0, 1, 18, "Kömür Gözlü", "Köpeklerin hepsi ateşe koşar, biri ateşten kaçıyor. Kaçanı daha tehlikelidir, bilirim.", "Gözleri sönünce ne gördüğünü anladım: Kızgan'ın gölgesini. Ondan kaçıyormuş.", "Kömür Gözlü'yü yen"],
    ["haber", "gok", 1, 18, "Yukarıya Kor", "İlay yukarıda üşüyordur. Bu koru götür, sönmez. Yolda kimseye gösterme, herkes istiyor.", "Kürşat'ın koru bu. Yıldızlardan sıcak, onlardan yakın. Teşekkürümü aşağıya rüzgâr götürür.", "İlay ile konuş"],
  ],
  gok: [
    ["bul", "gk_orumcek", 6, 20, "Işık İpliği", "Kristal Dokuyanlar ışığı ip gibi eğiriyor. Altı makara getir, kopan yıldızları bağlayacağım.", "Bağladım. Biri hâlâ sallanıyor ama düşmez.", "Işık makarası bul"],
    ["sec", 0, 1, 21, "Ay Kovalayan", "Her dolunayda bir kurt uçurumun kenarından aya atlıyor. Bir gün tutacak diye korkuyorum.", "Tüylerinde ay tozu varmış. Demek az kalmış.", "Ay Kovalayan'ı yen"],
    ["haber", "yayla", 1, 21, "Erken Batan Güneş", "Kanlı Yayla'da güneş erken batıyormuş. Ilgım'a sor, kaç dakika. Yazacağım.", "Bugün on yedi dakika erken. Yaz oraya. Yazan olunca insan kendini yalnız hissetmiyor.", "Ilgım ile konuş"],
  ],
  yayla: [
    ["av", "yy_kement", 12, 23, "Kemendin Ucu", "Kement atanlar yolcuyu atından indiriyor, sonra atı da yolcuyu da satıyor. On ikisini indir, bu sefer onlar yerde kalsın.", "Kementlerini getirdiler. İp yapacağız, çamaşır ipi.", "Kement Atan yen"],
    ["bul", "yy_domuz", 8, 24, "Kızıl Kıl", "Kızıl yele kılından fırça olur, fırçadan resim. Güneşin eski hâlini çizeceğim. Sekiz tutam yeter.", "Çizdim. Sarı boya bitti, güneş yarım kaldı. Zaten o da yarım.", "Kızıl yele tutamı bul"],
    ["av", "yy_kurt", 14, 26, "Sürü Saati", "Kurtlar akşamı bekler. Akşam erken gelince onlar da erken geldi. On dördünü geri yolla.", "Ağıl sustu. Koyunlar saatini şaşırmış, hâlâ uyumuyor.", "Yayla Kurdu yen"],
    ["ac", "", 1, 27, "Çobanın Kutusu", "Kayıp çobanın kutusu yol kenarında durur, açmaya elim varmadı. Sen yabancısın, sana kolay.", "Bir kaval, bir de not: \"Güneş bugün bana baktı.\" Gerisini yazmamış.", "Çobanın kutusunu bul"],
    ["sec", 0, 1, 28, "Demir Çene", "Baltacıların içinde biri var, baltası yok. Dişiyle kesiyormuş. Görenler çok hızlı anlatıyor.", "Çenesini demirciye yolladım, mengene yapacakmış.", "Demir Çene'yi yen"],
    ["bul", "yy_nine", 6, 30, "Ninelerin Dili", "Taş nineler eskiden konuşurmuş, şimdi vuruyorlar. İçlerinden düşen yazılı taşları topla, altı tane.", "Yan yana dizince okunuyor: \"Işığı verdik, sesimizi aldı.\" Kim aldı, o kısım kırık.", "Yazılı taş bul"],
    ["av", "yy_nine", 14, 31, "Taşın Yorgunluğu", "Madem konuşmuyorlar, dinlensinler. On dördünü yatır.", "Yattılar. Biri yatarken iç geçirdi, taş değilmiş gibi.", "Taş Nine yen"],
    ["sec", 1, 1, 32, "Akşamın Kendisi", "Kurtların sonuncusu gölgesiz geziyor. Sanırım akşam ondan geliyor, ondan önce değil.", "Bugün güneş beş dakika geç battı. Saydım. Beş dakika az değil.", "Akşamın Kendisi'ni yen"],
    ["haber", "kuf", 1, 33, "Mantar Siparişi", "Küf Ormanı'nda Bahri var. Yolladığı mantarlar gece parlıyor. Yiyeyim diye mi yolluyor, ışık olsun diye mi? Sor.", "İkisi de. Önce yersin, sonra kendin parlarsın. Şaka. Galiba şaka.", "Bahri ile konuş"],
  ],
  kuf: [
    ["av", "kf_goblin", 12, 35, "Spor Nezlesi", "Goblinler hapşırınca kampın yarısı yeşile dönüyor. On ikisini rüzgârın öbür yanına geçir.", "Ateşim düştü. Yeşil de yakışmıştı.", "Sporlu Goblin yen"],
    ["bul", "kf_orumcek", 8, 36, "Nemli İplik", "Sepetin dibi çürüdü. Küf örümceğinin ipi çürümez, zaten çürük. Sekiz makara bul.", "Ördüm, sağlam oldu. Sepet geceleri kendi kendine kıpırdıyor, alışırım.", "Nemli iplik bul"],
    ["av", "kf_kok", 14, 38, "Bahçe İşi", "Kökler bahçemin altından geçiyor, havuçları çekiyorlar. On dördünü buda.", "Havuç çıktı. Kollu bacaklı ama havuç.", "Kök Yürüyen yen"],
    ["ac", "", 1, 40, "Eczacının Sandığı", "Eski eczacı ilaçlarını ağaçların arasına saklamış. Etiketleri okunur mu bilmem. Sen getir, ben koklarım.", "Biri uyku, biri uyanıklık, biri de ikisi birden. Üçüncüsünü gömdüm.", "Eczacının sandığını bul"],
    ["sec", 0, 1, 41, "Yeşil Nefes", "Goblinlerin başında biri var, nefesi sisten önce geliyor. Burnunu tutarsan bir elin boşta kalır, hesabını yap.", "Sis kalktı. Meğer burada manzara varmış.", "Yeşil Nefes'i yen"],
    ["bul", "kf_bekci", 8, 42, "Nöbet Nişanı", "Çürük bekçilerin göğsünde eski nişanlar var, adları yazıyor. Sekizini getir, adları unutulmasın.", "Sekiz adı yüksek sesle okudum. Orman dinledi, inan bana.", "Nöbet nişanı bul"],
    ["av", "kf_sapka", 15, 43, "Şapka Çıkarma", "Şapkalılar selam verip vuruyor. Görgüsüzlük. On beşine görgü öğret.", "Şimdi yalnız selam veriyorlar. Ben de veriyorum, ne olur ne olmaz.", "Şapkalı yen"],
    ["sec", 1, 1, 44, "Dokuz Kollu", "Bir ağaç var, dalı değil kolu var. Dokuz tane saydım, onuncusu omzumdaydı.", "Onuncu kol hâlâ omzumda, sağ ol. Tahta oldu, baston yaparım.", "Dokuz Kollu'yu yen"],
    ["haber", "tuz", 1, 45, "Tuzsuz Çorba", "Kaptan Ferhat denizsiz kaldı ama tuzu bol. Ona bu mantarı ver, bana bir avuç tuz yollasın.", "Bahri'nin mantarı ha? Kokusu deniz gibi. Al, avucunu doldur.", "Kaptan Ferhat ile konuş"],
  ],
  tuz: [
    ["av", "tz_sirtlan", 13, 47, "Cam Gülüşü", "Sırtlanlar cam gibi gülüyor, mürettebat uyuyamıyor. Mürettebat benim. On üçünü sustur.", "İlk kez rüyamda dalga duydum.", "Cam Sırtlan yen"],
    ["bul", "tz_akrep", 8, 48, "Zehirden Katran", "Akrep zehri kaynayınca katran olur, gemi su almaz. Suyu yok ama olsun. Sekiz kese lazım.", "Gövdeyi ziftledim. Deniz gelirse hazırım, gelmezse de parlak.", "Zehir kesesi bul"],
    ["av", "tz_avci", 14, 50, "Kumdaki Zıpkın", "Kum avcıları karada zıpkın atıyor. Balık yok, beni hedef alıyorlar. On dördünü indir.", "Zıpkınlarını topladım, direk yapacağım.", "Kum Avcısı yen"],
    ["ac", "", 1, 52, "Dümencinin Hakkı", "Dümenci payını almadan gitti, payı hâlâ sandıkta. Aç, say, eksikse ben tamamlarım.", "Tam çıktı, üstüne bir inci koymuş. Borcunu ödeyen adam, borçlu gider.", "Dümencinin sandığını bul"],
    ["sec", 0, 1, 53, "Ayna Kuyruk", "Bir akrebin kuyruğunda kendi yüzünü görüyormuşsun. Görenler yüzlerini beğenmemiş.", "Kuyruğunu kamarama astım. Haklılarmış.", "Ayna Kuyruk'u yen"],
    ["bul", "tz_asker", 8, 54, "Boş Mataralar", "Askerlerin mataralarını topla, sekiz tane. Su gelirse doldurur yollarım, ayıp olmasın.", "Dizdim güverteye, ağızları göğe bakıyor. Yağmur duası gibi.", "Boş matara bul"],
    ["av", "tz_golem", 15, 55, "Tuz Sütunları", "Tuz golemleri ufku kapatıyor, ben ufuksuz yapamam. On beşini devir.", "Ufuk açıldı. Boş ama açık.", "Tuz Golemi yen"],
    ["sec", 1, 1, 56, "Son Dalga", "Kumların üstünde bir şey köpürerek koşuyor. Dalga sandım, sevindim. Dişleri vardı.", "Yattığı yer nemli. Bir kürek toprakta deniz kokusu var. Yeter bana.", "Son Dalga'yı yen"],
    ["haber", "ayaz", 1, 57, "Çay ve Kar", "Asel'e bu çayı götür, uçurumda donmadan içsin. Karşılığında bir avuç kar yollasın, bardağıma koyacağım.", "Çay yolda donmuş, böyle de güzelmiş. Karı al. Eritmeden götüremezsin, üzülme.", "Asel ile konuş"],
  ],
  ayaz: [
    ["av", "ay_orumcek", 13, 59, "Köprünün İpleri", "Örümcekler köprünün iplerini ağ sanıp onarıyor. Sağlam oluyor da, geçen yapışıyor. On üçünü indir.", "Köprü yine gıcırdıyor. Güzel. Gıcırdayan köprü yerindedir.", "Buz Örümceği yen"],
    ["bul", "ay_kurt", 8, 60, "Kışlık Kürk", "Çocuklara sekiz yelek çıkacak. Ayaz kurdunun kürkü ıslanmaz, ısıtır. Sekiz post getir.", "Dokuzuncu çocuk da varmış, saymayı bilmiyormuşum. Kolları birleştirdim, oldu.", "Ayaz postu bul"],
    ["av", "ay_dev", 14, 62, "Çığ Uykusu", "Kar devleri uykusunda dönünce çığ iniyor. On dördünü uyandırma, kaldır.", "Dağ uslu durdu. Bu gece hepimiz düz yatacağız.", "Kar Devi yen"],
    ["ac", "", 1, 64, "Buzcunun Defteri", "Köprüyü yapan usta hesabını bir sandıkta saklamış. Kaç tahta koydu, bilmem gerek. Biri eksik gibi.", "Eksik değilmiş, biri fazla. Onu kendisi için koymuş, altına adını yazmış.", "Ustanın sandığını bul"],
    ["sec", 0, 1, 65, "Yüzbaşı Kırağı", "Nöbetçilerin komutanı hâlâ yoklama yapıyor. Adını söylersen seni de yazıyor. Söyleme.", "Defterini kapattın. Son satırda dedemin adı varmış.", "Yüzbaşı Kırağı'yı yen"],
    ["bul", "ay_bekci", 8, 66, "Ayna Buzu", "Bekçilerin göğsündeki buz erimiyor. Sekiz parça getir, köprüye fener camı olacak.", "Yandı fenerler, buzun içinde alev. Karşıdan bakan yıldız sanıyor.", "Erimeyen buz bul"],
    ["av", "ay_bekci", 15, 67, "Uçurumun Kapısı", "Bekçiler bizim için mi bekliyor, bize karşı mı? Sordum, vurdular. On beşine sen sor.", "Cevap verdiler sayılır. Yol açık.", "Buzul Bekçisi yen"],
    ["sec", 1, 1, 68, "Beyaz Suskun", "Tipide yürüyen biri var, iz bırakmıyor. Ayak izi olmayanın niyeti de belli olmaz.", "Tipi dindi. Geride tek bir ayak izi bırakmış, seninkinin yanında.", "Beyaz Suskun'u yen"],
    ["haber", "gunes", 1, 69, "On İkinci Işık", "Kara Güneş'te Cemre ışık sayıyor. Ona bu feneri ver, on iki yapsın.", "On iki. Bir daha saydım, on iki. Asel'e söyle, bu gece uyuyacağım.", "Cemre ile konuş"],
  ],
  gunes: [
    ["av", "kg_rahip", 13, 71, "Ters Dualar", "Rahipler güneşe değil, ona sırtını dönenlere dua ediyor. On üçünü sustur, kulağım karışıyor.", "Sessizlik de bir çeşit ışık, onu da saydım.", "Tutulma Rahibi yen"],
    ["bul", "kg_tazi", 8, 72, "Gölge Tutamı", "Tazıların yelesinden kopan gölge yanmıyor. Fitil yapacağım, sönmeyen lamba olur. Sekiz tutam.", "Yandı ama kara yanıyor. Yine de ısıtıyor.", "Gölge tutamı bul"],
    ["av", "kg_dev", 14, 74, "Cam Adımlar", "Obsidyen devler yürüdükçe yer cam oluyor, insan kayıp düşüyor. İnsan dediğim benim. On dördünü durdur.", "Cam kırıldı, altından eski kaldırım çıktı. Burası bir şehirmiş.", "Obsidyen Dev yen"],
    ["ac", "", 1, 75, "Saatçinin Sandığı", "Şehrin saatçisi zamanı bir sandığa kilitlemiş, kararmadan önceki son günü. Aç bakalım, kaçta durmuş.", "On ikiye bir var. Demek her şey öğleye yetişememiş.", "Saatçinin sandığını bul"],
    ["sec", 0, 1, 77, "Dokuzuncu Başrahip", "Başrahipleri her tutulmada değişir, dokuzuncusu gitmemiş. Kendinden sonrakini yemiş diyorlar.", "Cübbesinin içi boşmuş. Sekiz ad işlenmiş, dokuzuncu yer boş duruyor.", "Dokuzuncu Başrahip'i yen"],
    ["bul", "kg_muhafiz", 8, 78, "Kara Mühür", "Muhafızların mührü kapıyı içeriden kilitliyor. Sekizini topla, kapı bir daha kapanmasın.", "Eritince altın çıktı. Kara olan üstüymüş.", "Kara mühür bul"],
    ["av", "kg_yiyen", 16, 79, "Işık Hırsızı", "Işık yiyenler doymuyor, doymayan büyür. On altısını aç bırakma, hiç bırakma.", "On üç ışık. İnanmazsın ama on üç.", "Işık Yiyen yen"],
    ["sec", 1, 1, 80, "Öğlenin Bekçisi", "Son bekçi öğle vaktini tutuyor. Geçsin diye değil, gelmesin diye. Onu da geçersen saat yürür.", "Duydun mu? Tık dedi. Bin yıldır ilk kez tık dedi.", "Öğlenin Bekçisi'ni yen"],
  ],
};
export const yanNo = (f, id, n) => `${f}_z${HIKAYE_SIRA.indexOf(id)}${n}`;
const seckinNo = (id, i) => `sc_${id}${i + 1}`;
/* "bul" görevlerinde yaratık her zaman aradığını taşımaz */
const SANS = new Map();
const BUL_SANS = 0.55;

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const mon = oku("monsters"), z = oku("zone"), q = oku("quests"), yeni = [];
  for (const id of HIKAYE_SIRA) {
    const d = DIYARLAR.find((x) => x.id === id), yer = yerleri(d);
    /* Seçkinler: kendi sürüsünün yanında tek başına gezer */
    SECKIN[id].forEach(([ad, kok, sv], i) => {
      const a = mon.find((m) => m.id === kok), no = d.canavar.findIndex((c) => c[0] === kok), [x, y] = yer[no], k = 1 + (sv - a.level) * 0.03, [dx, dz] = [[-9, -5], [8, 7]][i];
      mon.push({ ...a, id: seckinNo(id, i), name: ad, title: "Seçkin", level: sv, scale: +((a.scale ?? 1) * 1.3).toFixed(2), hp: Math.round(a.hp * 4.6 * k), atk: Math.round(a.atk * 1.3 * k), xp: Math.round(a.xp * 6), gold: [a.gold[0] * 8, a.gold[1] * 9], respawn: 90, aggro: Math.min(7, a.aggro ?? 7), drops: [{ item: TOZ, chance: 0.6, min: 1, max: 2 }, { item: EFSUN, chance: 0.2, min: 1, max: 1 }, ...(a.drops ?? []).filter((o) => /_migfer|_zirh|_helm|_plate|class_weapon/.test(o.item)).map((o) => ({ ...o, chance: Math.min(0.2, o.chance * 7) }))] });
      z.spawns.push({ monster: seckinNo(id, i), x: d.x + x + dx, z: d.z + y + dz, r: 1.2, count: 1 });
    });
    const s2 = SANDIK2[id];
    if (s2) {
      z.objects.push({ id: "sandik2_" + id, name: "Eski Sandık", model: "chest", x: d.x + s2[0], z: d.z + s2[1], yaw: s2[2] });
      z.props = z.props.filter((p) => Math.hypot(p.x - d.x - s2[0], p.z - d.z - s2[1]) > (/grass|flower|fern|mushroom$|rubble|bones/.test(p.m) ? 1.2 : 3.6));
    }
    const l = YAN[id];
    for (const f of ["fire", "ice", "shadow"])
      l.forEach(([tur, hedef, adet, sv, ad, yazi, son, etiket], i) => {
        const no = yanNo(f, id, i + 1), T = yeniKademe(sv), xp = (k) => Math.round(xpTaban(sv) * k), altin = Math.round((70 + sv * 22) * (tur === "sec" ? 2 : 1));
        const objective = { type: { av: "kill", bul: "kill", sec: "kill", ac: "open", haber: "talk" }[tur], target: tur === "sec" ? seckinNo(id, hedef) : tur === "ac" ? "sandik2_" + id : tur === "haber" ? "yol_" + hedef : hedef, count: adet, label: etiket };
        if (tur === "bul") SANS.set(no, BUL_SANS);
        const items = { av: [{ item: "health_potion", n: 3 }, { item: TOZ, n: sv > 22 ? 3 : 1 }], bul: [{ item: T[d.yeni && i > 3 ? 2 : 0] + "~n", n: 1 }], ac: [{ item: EFSUN, n: 2 }, { item: KITAP, n: 1 }], sec: [{ item: T[d.yeni && hedef ? 3 : 1] + (hedef ? "~d" : "~n"), n: 1 }, { item: EFSUN, n: 1 }], haber: [{ item: "health_potion", n: 5 }] }[tur];
        const kim = "yol_" + id;
        yeni.push({ id: no, faction: f, name: ad, giver: kim, turnin: tur === "haber" ? "yol_" + hedef : kim, minLevel: sv, text: yazi, done: son, objective, rewards: { xp: xp({ av: 0.13, bul: 0.15, ac: 0.08, sec: 0.18, haber: 0.05 }[tur]), gold: altin, items }, next: i < l.length - 1 ? yanNo(f, id, i + 2) : "" });
      });
  }
  yaz("monsters", mon);
  yaz("zone", z);
  yaz("quests", [...q, ...yeni]);
};
/* Aradığı çıkmayan görev bu avı saymaz */
yontem(E.World, "QuestProgress", function (eski, p, tur, hedef) {
  if (tur !== "kill") return eski(p, tur, hedef);
  const tut = [];
  for (const [no, sans] of SANS) {
    const q = p.C.Quests.ContainsKey(no) && this.Data.Quest(no);
    if (q && q.Target === hedef && !this.rng.Chance(sans)) (q.$f = q.Faction), (q.Faction = 99), tut.push(q);
  }
  eski(p, tur, hedef);
  for (const q of tut) q.Faction = q.$f;
});
