// ELDORIA 3.6.0: Ejderha Kalbi hikâye zinciri, yedinci bölüm. İki krallığın yarıları ortak topraklarda buluşur; Kalbin nerede atacağına oyuncu karar verir.
//   Görev biçimi senaryo_metin.js'teki gibidir. "zindan" türünün hedefi zindanın kimliğidir.
const G = "hkm", KR = "yol_kor", MR = "yol_batak", DG = "yol_yayla", AL = "yol_col", IL = "yol_gok";
export const BOLUM7 = {
  ice: [
    ["Karşı Kıyının Feneri", G, KR, 99, "talk", KR, 1, "Ragna ile konuş", "Kalbin yarısı bende, yarısı Velmora'da. Elçi göndersem sınırda vurulur. Sisli Sınır'da bir fenerci varmış, karşı kıyıdakiyle yirmi yıldır selamlaşırmış. Ragna'yı bul. İlk mektubu ışık taşısın.", "Üç kez söndürdüm, üç kez söndürdü. Yirmi yıldır ilk kez bir şey söylemiş olduk. Bu gece sisin ortasında birini bekliyoruz."],
    ["Sisin Ortasında", KR, KR, 99, "kill", "ss_yuzbasi", 6, "Unutulmuş Yüzbaşı yen", "Buluşma yerini Unutulmuş Yüzbaşılar tutuyor. Savaşın bittiğini duymamışlar, iki armayı da vuruyorlar. Altısını yatır, yol açılsın.", "", [
      ["", "Sisin içinden bir fener yaklaşıyor. Arkasında mor pelerinli bir kadın var, elinde kapalı bir sandık."],
      ["", "Adım Kessa, diyor. Kırk yıldır ejder avlarım, bir tane bile öldürmedim. Sandıkta altı taş var."],
      ["ben", "Bende de altı tane."],
      ["o", "İkiniz de elinizi kılıca götürmediniz. Demek ki olacak."],
      ["", "Sandık açılınca on iki taş birden susuyor. Sis bir an için dağılıyor."],
      ["o", "Taşlar anlaştı. Sıra insanlarda. Batık şehre gidin, iki halkın son kez anlaştığı yere."],
    ]],
    ["Aynı Çeşme", KR, MR, 99, "open", "sandik_batak", 1, "Antlaşmayı bul", "Kayıp Krallık'ta Maera nöbet tutar. Orada iki halk aynı çeşmeden içermiş, antlaşma da o çeşmenin başında yazılmış. Yoldaki sandığı bulun.", "Antlaşma iki sayfaymış, ikincisi ıslanmış. İlkinde şu yazıyor: Kalbi iki el tutar. Bir el bırakırsa ikisi de düşer."],
    ["Yarım Kalan Cümle", MR, MR, 99, "kill", "kk_golge", 5, "Kraliçenin Gölgesi yen", "İkinci sayfayı Kraliçenin Gölgeleri okuyor. Her gece, yüksek sesle, sonuna gelemeden. Beşini dinlendir, cümleyi biz bitirelim.", "Cümle şuymuş: Kalp iyileşince bekçisi uyanır, bekçi kimin dostu olduğunu sormaz. Bunu aklından çıkarma."],
    ["Vadinin Nefesi", MR, DG, 99, "talk", DG, 1, "Dagan ile konuş", "Kalbin sahibini arıyorsan Ejderha Vadisi'ne git. Dagan vadinin nefesini sayar. Kaçta kaldığını sor.", "Dün dakikada iki nefesti, bugün üç. Bu tepeler tepe değil. Sağındaki sırt, onun sırtı. Eldoria'nın üstünde duruyorsun."],
    ["Uykusunu Bölenler", DG, DG, 99, "kill", "ev_rahip", 8, "Pul Rahibi yen", "Pul Rahipleri kulağının dibinde davul çalıyor. Kalpsiz uyanırsa ne dost bilir ne düşman, yalnız acıyı bilir. Sekizini sustur, biraz daha uyusun.", "Nefesi yine ikiye indi. Size zaman kazandırdım. Siz de bana."],
    ["Kazınmış Satır", DG, AL, 99, "open", "sandik_col", 1, "Alaric'in sandığını bul", "Kalbin nasıl kırıldığı Kadim Tapınak'ın duvarında yazılı. Alaric o duvarı temizliyor, bir satırını ise sandıkta saklıyor. Söyle ona, artık saklamasın.", "Satır şöyle: İki kral birlikte vurdu, iki çocuk birlikte bağlayacak. Kralın çocuğu demiyor. Çocuk diyor. Yani siz."],
    ["Beş Kelime", AL, AL, 99, "kill", "km_muhafiz", 5, "Hükümdarın Muhafızı yen", "Bağlama sözünü Zaruk'un muhafızları ezbere bilir, ama yalnız kendilerini yenene söyler. Beşini geç, her biri sana bir kelime verecek.", "Tut. Say. Bırakma. Affet. Bekle. Dört yüz yıldır büyü sanıyordum, nasihatmiş."],
    ["Mührün Dibi", AL, IL, 99, "kill", "my_savasci", 10, "Yarık Savaşçısı yen", "Ejderha Kalbi Odası Mühür Yarığı'nın dibinde. Kapısını Ilyra bilir. Önünde ise yarıktan çıkanlar var, onunu indir.", "Kapı göründü. Kessa bir saattir önünde oturuyor, seni bekledi. İki yarıyı da içeriye sen götüreceksin. O istedi, ben karışmadım."],
    ["Kalbin Odası", IL, IL, 100, "zindan", "kalp", 1, "Ejderha Kalbi Odası'nı bitir", "Eldrakh Kalbin bekçisi. Kötü değil, dört yüz yıldır tek başına. Damarlarını kesince yere iner, o zaman seni dinler. Yanına adam al.", "", [
      ["", "Eldrakh başını yere koyuyor. Göğsündeki ateş ilk kez sakin."],
      ["", "İki yarıyı getirdin, diyor. Kimin adına?"],
      ["ben", "İkisinin de."],
      ["", "On iki taş odanın ortasında birbirini buluyor. Yalnız bir çatlak kalıyor, parmak kadar."],
      ["o", "O çatlak kapanmaz. Kapanmasın da. Nereden kırıldığını görürlerse bir daha oradan vurmazlar."],
      ["ben", "Şimdi ne olacak?"],
      ["o", "Şimdi biri karar verecek. Krallar değil. Onu buraya getiren."],
    ]],
    ["Kalbin Kararı", IL, G, 100, "talk", G, 1, "Kral Aldric ile konuş", "Kalp atıyor, ama nerede atacağı belli değil. Kralına git ve konuş. Sonra içinden geçeni söyle.", "", [
      ["o", "Velmora'dan mektup geldi, {ad}. Tek satır: Ben senin yaptığını yaparım."],
      ["o", "Benim ne yapacağımı ise kimse bilmiyor. Ben de."],
      ["ben", "Taşları ben taşıdım, efendim. Kararı da ben taşırım."],
      ["o", "O zaman söyle. Ne dersen, iki taht da altına imza atacak."],
    ]],
  ],
  shadow: [
    ["Işıkla Yazılan", G, KR, 99, "talk", KR, 1, "Ragna ile konuş", "Kalbin yarısı bende, yarısı Aldric'te. Ona asker göndersem savaş çıkar, mektup göndersem inanmaz. Sisli Sınır'da bir fenerci karşı kıyıyla selamlaşırmış. Ragna'yı bul. Karanlık bir kez de ışıkla konuşsun.", "Karşıdaki fener üç kez söndü. Adam yazı bilmez ama ben anladım: geliyor."],
    ["Sisin Ortasında", KR, KR, 99, "kill", "ss_yuzbasi", 6, "Unutulmuş Yüzbaşı yen", "Unutulmuş Yüzbaşılar tam buluşma yerinde. Yarısı bizim, yarısı onların. Öldüklerini bilmedikleri için taraf da tutmuyorlar. Altısını yatır.", "", [
      ["", "Sisin içinden yaşlı bir adam çıkıyor. Zırhı parlak, adımları yorgun. Göğsünde bir çıkın taşıyor."],
      ["", "Adım Alden, diyor. Dört yüz yıldır nöbet tutarım. İlk kez yerimi bıraktım."],
      ["ben", "Neden bıraktın?"],
      ["", "Kralım gülümsedi, diyor. Çıkını açıyor. İçinde altı taş var."],
      ["", "Seninkilerle yan yana gelince on iki taş birden susuyor. Sis bir an için dağılıyor."],
      ["o", "Taşlar anlaştı. Sıra insanlarda. Batık şehre gidin, iki halkın son kez anlaştığı yere."],
    ]],
    ["Aynı Çeşme", KR, MR, 99, "open", "sandik_batak", 1, "Antlaşmayı bul", "Kayıp Krallık'ta Maera nöbet tutar. İki halk orada aynı çeşmeden içermiş, sonra biri suyu kesmiş. Kimin kestiği yoldaki sandıkta yazıyor.", "İkisi de kesmiş. Aynı gece, birbirinden habersiz. Altında tek cümle var: Kalbi iki el tutar. Bir el bırakırsa ikisi de düşer."],
    ["Yarım Kalan Cümle", MR, MR, 99, "kill", "kk_golge", 5, "Kraliçenin Gölgesi yen", "Kraliçenin Gölgeleri antlaşmanın sonunu okuyor, her gece yarım kalıyor. Sen gölgeden anlarsın. Beşini dinlendir.", "Cümle şuymuş: Kalp iyileşince bekçisi uyanır, bekçi kimin dostu olduğunu sormaz. Bunu aklından çıkarma."],
    ["Üstünde Yürüdüğün", MR, DG, 99, "talk", DG, 1, "Dagan ile konuş", "Ejderha Vadisi'ne git. Sana Eldoria üstünde yürüdüğün şeyin adı demişler. Dagan neresinde yürüdüğünü de söyler.", "Sağındaki sırt, onun sırtı. Bastığın yer omzu. Yavaş yürü, uykusu hafif."],
    ["Uykusunu Bölenler", DG, DG, 99, "kill", "ev_rahip", 8, "Pul Rahibi yen", "Pul Rahipleri onu kendi adlarıyla uyandırmak istiyor. Kalpsiz uyanırsa ne dost bilir ne düşman, yalnız acıyı bilir. Sekizini sustur.", "Nefesi dakikada ikiye indi. Duydun mu? Sana teşekkür etti sayılır."],
    ["Kazınmış Satır", DG, AL, 99, "open", "sandik_col", 1, "Alaric'in sandığını bul", "Morvax'ın pişmanlığı tek satırdı. Theodar'ınki de tek satırmış. İkisi Kadim Tapınak'ta aynı duvara kazınmış, Alaric kopyasını sandıkta saklıyor.", "İki kral birlikte vurdu, iki çocuk birlikte bağlayacak. Kralın çocuğu demiyor. Çocuk diyor. Yani siz."],
    ["Beş Kelime", AL, AL, 99, "kill", "km_muhafiz", 5, "Hükümdarın Muhafızı yen", "Bağlama sözünü Zaruk'un muhafızları ezbere bilir, ama yalnız kendilerini yenene söyler. Beşini geç, her biri sana bir kelime verecek.", "Tut. Say. Bırakma. Affet. Bekle. Dört yüz yıldır büyü sanıyordum, nasihatmiş."],
    ["Mührün Dibi", AL, IL, 99, "kill", "my_savasci", 10, "Yarık Savaşçısı yen", "Ejderha Kalbi Odası Mühür Yarığı'nın dibinde. Kapısını Ilyra bilir. Önünde ise yarıktan çıkanlar var, onunu indir.", "Kapı göründü. Alden önünde nöbete durmuş, eski alışkanlık. İki yarıyı da içeriye sen götüreceksin. O istedi, ben karışmadım."],
    ["Kalbin Odası", IL, IL, 100, "zindan", "kalp", 1, "Ejderha Kalbi Odası'nı bitir", "Eldrakh Kalbin bekçisi. Kötü değil, dört yüz yıldır tek başına. Damarlarını kesince yere iner, o zaman seni dinler. Yanına adam al.", "", [
      ["", "Eldrakh başını yere koyuyor. Göğsündeki ateş ilk kez sakin."],
      ["", "İki yarıyı getirdin, diyor. Kimin adına?"],
      ["ben", "Bunu bana ilk kez biri sordu. İkisinin de."],
      ["", "On iki taş odanın ortasında birbirini buluyor. Yalnız bir çatlak kalıyor, parmak kadar."],
      ["o", "O çatlak kapanmaz. Kapanmasın da. Nereden kırıldığını görürlerse bir daha oradan vurmazlar."],
      ["ben", "Şimdi ne olacak?"],
      ["o", "Şimdi biri karar verecek. Krallar değil. Onu buraya getiren."],
    ]],
    ["Kalbin Kararı", IL, G, 100, "talk", G, 1, "Hükümdar Velmora ile konuş", "Kalp atıyor, ama nerede atacağı belli değil. Hükümdarına git ve konuş. Sonra içinden geçeni söyle.", "", [
      ["o", "Aldric'ten mektup geldi, {ad}. Tek satır: Ben senin yaptığını yaparım."],
      ["o", "Yıllardır herkes benden önce davrandı. Şimdi herkes beni bekliyor."],
      ["ben", "Taşları ben taşıdım, Hükümdarım. Kararı da ben taşırım."],
      ["o", "O zaman söyle. Ne dersen, iki taht da altına imza atacak."],
    ]],
  ],
};
/* Son karar: [kimlik, ad, kısa yazı, güç (set.js anahtarları), unvan, son sahne] */
export const KARAR = [
  ["ver", "Sahibine geri ver", "Kalp vadiye, Eldoria'nın göğsüne döner. Dünya onun nefesiyle uyanır.", { Hp: 3, Zirh: 1 }, "Eldoria'nın Sesi", [
    "Kalp Ejderha Vadisi'nde toprağın altına iniyor. Üç gün boyunca iki krallıkta da kimse rüzgâr duymuyor.",
    "Dördüncü sabah tepeler bir kez yükselip iniyor. Dagan saymayı bırakıyor.",
    "Çocuklara artık şöyle anlatıyorlar: Eldoria uyuyor, ama bu kez rüya görüyor.",
  ]],
  ["bekle", "Kapısında bekle", "Kalp odasında kalır. Eldrakh artık tek başına değildir, ikinci bekçi sensin.", { Def: 4, Dodge: 1 }, "Kalbin Bekçisi", [
    "Kalp yerinde kalıyor. Odanın kapısına iki krallığın mührü yan yana basılıyor, altına senin adın yazılıyor.",
    "Eldrakh'ın başını koyduğu yerde artık bir ateş yanıyor. Yanında da bir iskemle duruyor.",
    "Her yıl iki tahttan birer mektup geliyor. İkisinde de aynı soru: Hâlâ atıyor mu?",
  ]],
  ["bol", "İki krallıkta sakla", "Yarısı Taçkent'te, yarısı Noxar'da durur. Biri vurursa ikisi de söner.", { Atk: 2, Altin: 6 }, "İki Krallığın Elçisi", [
    "Kalp iki şehrin meydanına, üstü açık birer kürsüye konuyor. Aynı anda atıyorlar, herkes görüyor.",
    "Sınırda bir yıl kılıç çekilmiyor. Kimse öteki yarının sönüp sönmediğini sormak zorunda kalmak istemiyor.",
    "Barış demiyorlar buna. Alışkanlık diyorlar. İlki de böyle başlamıştı.",
  ]],
];
