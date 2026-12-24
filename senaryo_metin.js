// ELDORIA 2.0.0: ana senaryonun 2-6. bölümleri ve on bölgenin yan işleri. İki krallık aynı hikâyeye kendi gözünden katılır.
// Ana görev: [ad, veren, alan, seviye, tür, hedef, adet, hedef yazısı, verirken, bitince, sahne]
//   sahne satırı: ["o" karşısındaki | "ben" oyuncu | "" anlatıcı, söz]. Sahnesi olan görevde "bitince" boş kalabilir.
//   Kısa adlar: hkm hükümdar, kom sınır komutanı, egt eğitmen; ötekiler yol_<diyar>
const G = "hkm", K = "kom", Y = "yol_bozkir", KG = "yol_ayaz", LO = "yol_kuf", KV = "yol_gunes", AD = "yol_yayla", KT = "yol_col", DR = "yol_batak", ET = "yol_kor", MY = "yol_gok";

/* ================================================================ Bölgelerde bekleyenler */
export const KISILER = {
  bozkir: ["Muhtar Harlan", "Yeşilova Muhtarı", "npc_merchant", ["Toprak hatırlar. Kazarsan sana da anlatır.", "Yeşilova'da kapılar eskiden kilitlenmezdi."]],
  ayaz: ["Yüzbaşı Isolde", "Geçit Komutanı", "npc_trainer_k", ["Burada üç şey boldur: kar, haydut ve soru.", "Geçidi tutan, Asteron'u tutar."]],
  kuf: ["Nyra", "Orman Bekçisi", "npc_zirhci_k", ["Ağaçların arasında yürürken arkana bakma. Onlar zaten bakıyor.", "Bu orman eskiden köydü."]],
  gunes: ["Gözcü Thorne", "Kara Vadi Gözcüsü", "captain", ["Vadide ses geri gelmiyorsa dur.", "Karanlık şövalyeler uyumaz. Ben de alıştım."]],
  yayla: ["Dagan", "Ateş Dağı Nöbetçisi", "npc_smith", ["Dağ nefes alıyor. Say, sen de duyarsın.", "İki krallığa da su veririm. Ateşin tarafı olmaz."]],
  col: ["Kâtip Alaric", "Tapınağın Son Kâtibi", "mage", ["Yazı kazınınca kaybolmaz, derinleşir.", "Burada iki krallığın da adı aynı elle yazılmış."]],
  batak: ["Maera", "Derinliklerin Nöbetçisi", "npc_healer", ["Işığını söndürme. Onu sevmezler ama ondan çekinirler.", "Aşağıda zaman ağır akar."]],
  kor: ["Kessa", "Ejder Avcısı", "npc_zirhci_k", ["Ejderhanın uykusu, uyanıklığından tehlikelidir.", "Pul toplayan çok, geri dönen az."]],
  gok: ["Ilyra", "Son Bilgin", "npc_healer", ["Mühür her gece biraz daha inceliyor.", "Adını söyleme. Duymasa bile dinliyor."]],
};

/* ================================================================ VALTHERİA */
const ice = {
  2: [
    ["Yeşilova Yolu", G, Y, 7, "talk", Y, 1, "Muhtar Harlan ile konuş", "Kral parçaların nereden geldiğini öğrenmek istiyor. İzler Yeşilova'ya çıkıyor. Muhtar Harlan'ı bul.", "Kralın adamı mısın? Geç kaldın ama geldin. Goblinler her gece tarlaları kazıyor. Buğday değil, taş arıyorlar."],
    ["Kaçan Kurtlar", Y, Y, 7, "kill", "bz_kurt", 8, "Yeşilova Kurdu avla", "Kurtlar köye kadar iniyor. Sekizini durdur, sonra neyden kaçtıklarına bakarız.", "Aç kurt iner köye. Bunlar aç değildi, korkmuştu."],
    ["Kazılan Tarlalar", Y, Y, 11, "kill", "bz_haydut", 10, "Goblin Yağmacısı yen", "Goblinler gece çalışıyor, gündüz nöbet tutuyor. Goblin bunu kendi aklıyla yapmaz. On tanesini durdur.", "Torbalarında aynı kara taştan var. Biri onlara ne arayacaklarını öğretmiş."],
    ["Haydudun Defteri", Y, Y, 13, "open", "sandik_bozkir", 1, "Haydutların sandığını bul", "Yol haydutları taşları goblinlerden satın alıyor. Sandıkları halka yolun kıyısında olmalı.", "Defterde tek alıcı var, adı kazınmış. Yanına bir ejder çizilmiş. Drakonia."],
    ["Taş Dev", Y, Y, 16, "kill", "bz_han", 1, "Taş Dev'i yen", "Eski Ocak'ta bir taş dev uyandı. Göğsünde o parçalardan biri var, onunla yürüyor.", "", [
      ["o", "Yıkılırken bana baktı. Öfkeli değildi, yorgundu."],
      ["o", "Dedem bu ocağı kimse kazmasın diye taşlarla örmüş. Taşları tek tek kendi dizmiş."],
      ["ben", "Kim istemiş bunu?"],
      ["o", "Ocağın kemerinde Asteron'un mührü var. Bizimkiler."],
      ["", "Parça avucunda ısınıyor. İlk kez bir şey duyuyorsun. Söz değil, nefes."],
    ]],
    ["Kuzeyin Haberi", Y, KG, 16, "talk", KG, 1, "Yüzbaşı Isolde ile konuş", "Parçaların bir kısmı kuzeye gitmiş. Kuzey Geçidi'ni Yüzbaşı Isolde tutuyor. O yalan söylemez.", "Asteron'dan mı? İyi. Haydutlar geçitte bir şey arıyor, askerlerim de aradıklarını görüp susuyor."],
    ["Geçit Haydutları", KG, KG, 20, "kill", "ay_nobetci", 10, "Geçit Haydudu yen", "Kampları devlerin yolunun üstünde. On tanesini indir, birinin üstünden harita çıkar belki.", "Haritada bir sandık işaretli. Kenarında bizim arma var, haydut işi değil."],
    ["Buzdaki Emir", KG, KG, 22, "open", "sandik_ayaz", 1, "Buz tutmuş sandığı bul", "İşaretli yer yol kıyısında. Kırmadan aç, içinde kâğıt varsa sağlam gelsin.", "Kralın dedesinin mührü. Emirde tek satır var: Parçaları gömün, yerini unutun."],
    ["Buzul Golemleri", KG, KG, 25, "kill", "ay_bekci", 8, "Buzul Golemi yen", "Golemler bir şeyi koruyor gibi duruyor. Sekizini geç, neyi koruduklarını göreceğiz.", "Arkalarında bir mezarlık vardı. Taşların hepsi Valtheria askerlerinin."],
    ["Kara Şövalye", KG, KG, 27, "kill", "ay_han", 1, "Kara Şövalye'yi yen", "Mezarlığın başında bir şövalye bekliyor. Kimseye saldırmıyor, yalnız kimseyi geçirmiyor.", "", [
      ["o", "Miğferini açtım. İçinde kimse yoktu."],
      ["o", "Ama zırhın içindeki armayı tanıdım. Bizim armamız."],
      ["ben", "Valtheria'nın şövalyesi miydi?"],
      ["o", "Yüz yıl önce parçaları gömmeye yollanan birlikten. Dönmediler denmişti. Dönmelerine izin verilmemiş."],
      ["o", "Bunu krala götür. Konuşurken gözünün içine bak."],
    ]],
    ["Kralın Sessizliği", KG, G, 27, "talk", G, 1, "Kral Aldric ile konuş", "Kara Şövalye'nin göğüs armasını Kral Aldric'e götür.", "", [
      ["ben", "Kuzeyde bizim armamızı taşıyan bir ölü buldum, efendim."],
      ["o", "O birliği dedem yolladı. Parçaları saklasınlar, yerini de kimse bilmesin diye."],
      ["ben", "Halk neden bilmiyor?"],
      ["o", "Korkan halk ayakta duramaz. Dedem böyle derdi. Ben de yıllarca ona inandım."],
      ["o", "Kanlı Sınır'a git, Komutan Cedric seni bekliyor. Cevabın kalanı orada, toprağın altında."],
    ]],
  ],
  3: [
    ["Sınırın Kapısı", G, K, 28, "talk", K, 1, "Komutan Cedric ile konuş", "Kanlı Sınır'a gidecek birliklerin başında Cedric var. Önce onu gör.", "Kralın mektubu geldi. Sınırda iki savaş var: biri Drakonia'yla, öteki toprağın altından çıkanlarla."],
    ["Firariler", K, K, 29, "kill", "ks_firari", 10, "Firari Asker yen", "İki ordudan da kaçanlar güneyde birleşti. Eskiden bizdendiler, şimdi yolu kesiyorlar. On tanesini durdur.", "Birinin üstünden bir çizim çıktı: kumun içinde sütunlar. Nereden kaçtıklarını şimdi anlıyorum."],
    ["Yağmacının Yükü", K, K, 34, "kill", "ks_yagmaci", 10, "Sınır Yağmacısı yen", "Yağmacılar parçaları güneye taşıyor. Kervanlarını kes, on tanesini indir.", "Yüklerinin hepsi aynı yere gidiyormuş. Kadim Tapınak. O adı en son çocukken duydum."],
    ["Siperdeki Ölüler", K, K, 38, "kill", "ks_hortlak", 10, "Siper Hortlağı yen", "Eski siperlerden ölüler kalkıyor. Zırhları iki krallığın da değil. On tanesini yatır.", "Zırhların üstünde iki arma yan yana. Bir zamanlar aynı ordudaymışız."],
    ["Kan Avcısı", K, K, 40, "kill", "ks_avci", 1, "Kan Avcısı'nı yen", "Tapınağın yolunu tek bir adam tutuyor. Kimin askeri olduğunu bilen yok. Geçmek için onu yen.", "Yol açık. Tapınakta bir kâtip yaşarmış, savaş başlamadan önceki defterleri tutuyormuş. Onu bul."],
    ["Kumun Altındaki Kapı", K, KT, 40, "talk", KT, 1, "Kâtip Alaric ile konuş", "Kadim Tapınak'a git, Kâtip Alaric'i bul.", "Bir Valtherialı daha. Merak etme, Drakonialılar da aynı yüzle geliyor. İkiniz de aynı soruyu soracaksınız."],
    ["Mezar Örümcekleri", KT, KT, 42, "kill", "cl_orumcek", 10, "Mezar Örümceği yen", "Tabletlerin durduğu odayı örümcekler tuttu. On tanesini temizle, yazıyı ağdan çekip alayım.", "Tabletler duruyor. Yalnız bir satır eksik, hepsinde aynı satır."],
    ["Eksik Satır", KT, KT, 44, "open", "sandik_col", 1, "Kum altındaki sandığı bul", "Kopan parça tapınakta bir sandığa konmuş, sandık yol kıyısında kuma gömülü. Bul getir.", "", [
      ["o", "Otur. Bunu ayakta dinleme."],
      ["o", "Kadim Çekirdek bir kalp değil. Bir güç de değil. Kilit."],
      ["ben", "Neyi kilitliyor?"],
      ["o", "Adını her taştan kazımışlar. Bir adı bu kadar uğraşıp silen, onu duymaktan korkuyordur."],
      ["o", "Bilginler kilidi parçaladı, parçaları iki krallığın atalarına emanet etti. Bir araya gelmesin diye."],
      ["", "Çantandaki parçaları düşünüyorsun. Kral onları bir araya getiriyor."],
    ]],
    ["Kilidin Bedeli", KT, G, 44, "talk", G, 1, "Kral Aldric ile konuş", "Tableti Kral Aldric'e götür. Parçalar bir arada durmamalı.", "", [
      ["ben", "Çekirdek bir mühür, efendim. Parçaları birleştirmek onu açmak demek."],
      ["o", "Biliyorum."],
      ["ben", "Biliyor muydunuz?"],
      ["o", "Her kral tacı giydiği gece öğrenir. Biz parçaları topladık, çünkü Drakonia da topluyordu."],
      ["o", "Şimdi iki yarısı iki sarayda duruyor. Savaşı kaybedersek ikisi birleşir. Anlıyor musun neden kazanmak zorundayız?"],
    ]],
  ],
  4: [
    ["Savaş Borusu", G, K, 45, "talk", K, 1, "Komutan Cedric ile konuş", "Drakonia bütün gücüyle sınıra yürüdü. Komutan Cedric'in yanına dön.", "Taşların üçü de çekişmede. Bugün geri adım atarsak yarın Asteron'da savaşırız."],
    ["Cepheyi Tut", K, K, 45, "soldier", "", 8, "Drakonia askeri yen", "Kanlı Sınır Meydanı'nda Drakonia askerlerini durdur. Sekiz asker, sonra nefes al.", "İyi iş. Garip olan şu: esirler de bizim gibi konuşuyor. Onlara da korunmaları gerektiği söylenmiş."],
    ["Üç Taş", K, K, 46, "capture", "", 2, "Savaş taşı ele geçir", "Taşlar kimin elindeyse yol da onun. İki taşı Valtheria'ya kazandır.", "Taşın altında oyma var. İki el, bir halka tutuyor. Biri bizim, biri onların."],
    ["Dağın Nefesi", K, AD, 46, "talk", AD, 1, "Dagan ile konuş", "Ateş Dağı uyandı, güney birliğim geri çekildi. Dağın nöbetçisi Dagan'ı bul, ne istediğini öğren.", "Dağ bir şey istemiyor. İçindeki uyanıyor. Ignar, Çekirdek'in eski koruyucusu. Parçalar yer değiştirince aklını yitirdi."],
    ["Kül Avcıları", AD, AD, 47, "kill", "yy_kement", 10, "Kül Avcısı yen", "Ejderhanın pulunu satmak isteyenler yolu tuttu. On tanesini indir, yoksa onu biz varmadan kızdıracaklar.", "Yol açık. Dinle: yerde kızıl halka görürsen durma. Soluğu oraya iner."],
    ["Ateş Ejderhası", AD, AD, 48, "kill", "yy_bork", 1, "Ignar'ı yen", "Ignar'ı durdur. Çevredeki savaşçılar yardımına koşar. Onu öldürmek istemezdim ama dağ düşerse ova da yanar.", "", [
      ["", "Ignar yere çöktüğünde alevi sönüyor. Gözlerinde öfke değil, tanıma var."],
      ["o", "Seni düşman sanmadı. Taşıdığın parçayı hırsız sandı."],
      ["ben", "Neyi koruyordu?"],
      ["o", "Hepimizi. Üç koruyucu vardı: ateş, gölge ve ses. Ateş sustu."],
    ]],
    ["Düşmanın Elçisi", AD, KT, 50, "talk", KT, 1, "Kâtip Alaric ile konuş", "Kâtip Alaric haber yollamış: tapınakta seni bekleyen biri var. Yalnız gel diyor.", "", [
      ["o", "Kılıcını kınında tut. Karşındaki Komutan Varek, Drakonia'nın sınır komutanı."],
      ["", "Sütunun gölgesinde kara zırhlı bir adam duruyor. Elleri boş."],
      ["o", "Varek diyor ki: askerlerim taşların altındaki oymayı gördü. Bize de yalan söylendi."],
      ["ben", "Neden bana güvensin?"],
      ["o", "Güvenmiyor. Ama Ignar düştü, sıradaki koruyucu Kara Vadi'nin dibinde. O uyanırsa sınırın bir anlamı kalmaz."],
    ]],
    ["Mühür Bekçisi", KT, KT, 57, "kill", "cl_kagan", 1, "Mühür Bekçisi'ni yen", "Tapınağın son rahibi mührün aynasını saklıyor. Vermez, almak zorundasın.", "Aynada mührün bugünkü hâli görünüyor. Bak, çatlaklar parlıyor."],
    ["İki Mektup", KT, G, 57, "talk", G, 1, "Kral Aldric ile konuş", "Aynayı ve Varek'in mektubunu Kral Aldric'e götür.", "", [
      ["o", "Drakonia'nın komutanından bir mektup. Dedem görse seni zindana atardı."],
      ["ben", "Mühür zayıflıyor, efendim. Kimin kazandığının önemi kalmayacak."],
      ["o", "Mektupta ne yazdığını biliyor musun? Velmora da aynı aynaya bakmış."],
      ["o", "Savaşı durduramam, askerim beni dinlemez. Ama seni durdurmam da. Git, dibe in."],
    ]],
  ],
  5: [
    ["Dibe İniş", G, DR, 58, "talk", DR, 1, "Maera ile konuş", "Kara Vadi'nin altındaki derinliklere in. Nöbetçi Maera iki krallıktan da insan geçirir.", "Işığını yakın tut. Aşağıdaki her şey bir zamanlar insandı. Bunu bilerek vur, tereddüt etmeden vur."],
    ["Ruh Avcıları", DR, DR, 61, "kill", "bt_ruh", 12, "Ruh Avcısı yen", "Avcılar gelenlerin sesini çalıyor, sonra o sesle çağırıyorlar. On ikisini sustur.", "Bir tanesi senin adını söyledi, değil mi? Merak etme. Hepimizin adını biliyorlar."],
    ["Uçurum Şövalyeleri", DR, DR, 63, "kill", "bt_ork", 12, "Uçurum Şövalyesi yen", "Şövalyeler efendilerinin kapısını tutuyor. On ikisini geç.", "Kapı aralandı. İçeriden gelen ses öfkeli değil. Sabırlı. Bu daha kötü."],
    ["Gölge Efendisi", DR, DR, 64, "kill", "bt_ana", 1, "Morvax'ı yen", "Morvax ikinci koruyucuydu. Drakonia'nın ilk hükümdarı. Mührün içindeki sesle anlaştı, bedelini halkı ödedi.", "", [
      ["", "Morvax'ın zırhı içeriden çöküyor. Son sözünü sana değil, yere söylüyor."],
      ["o", "Ne dediğini duydun mu?"],
      ["ben", "Bir ad söyledi. Azhur."],
      ["o", "Bir daha söyleme. Yüzyıllardır ilk kez biri onun adını aldı ağzına."],
      ["o", "Morvax kapıyı açmadı. Yalnız adı unutulmasın istedi. Unutulmayan şey geri gelir."],
    ]],
    ["Ejder Avcısı", DR, ET, 65, "talk", ET, 1, "Kessa ile konuş", "Koruyucuların sonuncusu Ejderha Tahtı'nda. Orayı Ejder Avcısı Kessa bilir.", "Tahta yürüyen her kral aynı şeyi söyledi: ben farklıyım. Kemikleri hâlâ orada, birbirinden farkı yok."],
    ["Ejderha Muhafızları", ET, ET, 73, "kill", "kr_ork", 12, "Ejderha Muhafızı yen", "Muhafızlar tahtı insanlardan koruyor, ejderhalardan değil. On ikisini geç.", "Miğferlerinin içinde iki krallığın da parası var. Demek ikisi de satın almayı denemiş."],
    ["Tahtın Sandığı", ET, ET, 75, "open", "sandik_kor", 1, "Yanmayan sandığı bul", "Bilginler mührün nasıl kapatıldığını yazıp buraya saklamış. Lavın kıyısında, yanmayan bir sandıkta.", "Kapatmak için iki yemin gerekirmiş. Birbirine düşman iki halkın yemini. Demek o yüzden düşman kalmamızı istedi."],
    ["Tahtın Bekçisi", ET, ET, 78, "kill", "kr_ejder", 1, "Kızgan'ı yen", "Kızgan üçüncü koruyucunun sesini taşıyor. Onu yenersen mühür sahipsiz kalır, yenmezsen yolu açmaz.", "", [
      ["", "Kızgan düşerken gök bir an kararıyor. Uzakta, bulutların arasında mor bir yarık açılıyor."],
      ["o", "Gördün mü? Kapı artık orada."],
      ["ben", "Kapatmanın yolunu biliyoruz."],
      ["o", "Yolu biliyoruz. Şimdi iki inatçı hükümdarı aynı odaya sokman gerek."],
    ]],
    ["İki Tahtın Arası", ET, G, 79, "talk", G, 1, "Kral Aldric ile konuş", "Mührü ancak iki krallık birlikte kapatabilir. Kral Aldric'i ikna et.", "", [
      ["o", "Yemini Velmora'yla mı edeceğim? Babamı bu savaşta kaybettim ben."],
      ["ben", "O da kardeşini kaybetmiş. Savaşı isteyen biz değildik, efendim. İçeridekiydi."],
      ["o", "Demek yüzyıldır onun kavgasını veriyoruz."],
      ["o", "Haber yolla. Tapınakta, gün doğarken. Kılıçsız geleceğim."],
    ]],
  ],
  6: [
    ["Gün Doğarken", G, KT, 80, "talk", KT, 1, "Kâtip Alaric ile konuş", "İki hükümdar Kadim Tapınak'ta buluşuyor. Sen de orada ol.", "", [
      ["", "Aldric ile Velmora taş masanın iki ucunda duruyor. Aralarında iki yarım mühür var."],
      ["o", "Yazılanı okuyorum: Bu güç kimsenin olmayacak. Ne senin ne benim."],
      ["", "Aldric elini taşa koyuyor. Uzun bir sessizlikten sonra Velmora da."],
      ["o", "Yemin tamam. Ama mühür uzakta, Yarık'ta. Parçaları oraya taşıyacak biri gerek."],
      ["ben", "Ben taşırım."],
    ]],
    ["Mühür Yarığı", KT, MY, 80, "talk", MY, 1, "Ilyra ile konuş", "Parçaları Mühür Yarığı'na götür. Son bilgin Ilyra orada bekliyor.", "Bilginlerin sonuncusuyum. Bizden öncekiler parçaladı, bizden sonrakiler birleştirecek. Ben yalnız kapıyı tuttum."],
    ["Yarık Tazıları", MY, MY, 81, "kill", "gk_kurt", 14, "Yarık Tazısı yen", "Tazılar parçaların kokusunu alıyor. On dördünü durdur, yoksa yolu bulurlar.", "Geri çekildiler. Korktuklarından değil. Çağrıldılar."],
    ["Boşluk Dokuyanlar", MY, MY, 85, "kill", "gk_orumcek", 14, "Boşluk Dokuyan yen", "Çatlakları ağla açık tutuyorlar. On dördünü temizle.", "İki çatlak kapandı. Sesini duydun mu? İlk kez sinirlendi."],
    ["Kadim Muhafızlar", MY, MY, 89, "kill", "gk_iskelet", 14, "Kadim Muhafız yen", "Bizim muhafızlarımızdı bunlar. Yüzyıllar onu bekleyince ona benzediler. On dördünü dinlendir.", "Hepsinin adını biliyorum. Bu gece yazacağım, taşa."],
    ["Bilginin Sandığı", MY, MY, 92, "open", "sandik_gok", 1, "Son bilginlerin sandığını bul", "Mührün son sözü bir sandıkta. Yol kıyısında, kimse açmaya cesaret edemedi.", "Son söz bir ad değil, bir soru: Vazgeçebilir misin? Kapıda sana bunu soracak."],
    ["Enerji Koruyucuları", MY, MY, 96, "kill", "gk_golem", 14, "Enerji Koruyucusu yen", "Koruyucular mührün gücünü ona akıtıyor. On dördünü kır.", "Işık söndü. Şimdi karanlıkta yalnız o var. Bir de sen."],
    ["Kadim Varlık", MY, MY, 98, "kill", "gk_ejder", 1, "Azhur'u yen", "Azhur uyandı. İki ordu da yolda, ama kapıya önce sen varacaksın. Yanındakilere güven.", "", [
      ["", "Azhur sana istediğin her şeyi gösteriyor. Tacı. Zaferi. Kaybettiklerini."],
      ["", "Vazgeçiyorsun. Parçalar avucundan kalkıp yerini buluyor. Yarık kapanıyor."],
      ["o", "Sustu. Duyuyor musun? Dört yüz yıldır ilk kez."],
      ["ben", "Bitti mi?"],
      ["o", "Mühür kapandı. Onu açık tutan şey insanın isteğiydi, o hâlâ burada. Birinin nöbet tutması gerek."],
    ]],
    ["İki Krallığın Mirası", MY, G, 98, "talk", G, 1, "Kral Aldric ile konuş", "Asteron'a dön. Kral seni bekliyor.", "", [
      ["o", "Halk seni kapıda karşılamak istedi. Ben engelledim, önce benim söylemem gereken bir şey vardı."],
      ["o", "Bu sabah meydanda her şeyi anlattım. Gömdüğümüz askerleri, sakladığımız kilidi."],
      ["ben", "Ne dediler?"],
      ["o", "Kızdılar. Sonra surlara çıkıp nöbete durdular. Dedem yanılmış."],
      ["o", "Sınırdaki kavga bir günde bitmez. Ama artık neyin üstünde durduğumuzu biliyoruz. Mirasımız bu, {ad}. İki krallığın da."],
    ]],
  ],
};

/* ================================================================ DRAKONİA */
const shadow = {
  2: [
    ["Ormanın Çağrısı", G, LO, 7, "talk", LO, 1, "Nyra ile konuş", "Hükümdar taşların kaynağını istiyor. İzler Lanetli Orman'a gidiyor. Orman Bekçisi Nyra'yı bul.", "Saraydan mısın? Ağaçlar iki gecedir susmuyor. Taşları toplayan her neyse, benden önce uyanıyor."],
    ["Gölge Avcıları", LO, LO, 7, "kill", "kf_sapka", 8, "Gölge Avcısı avla", "Gölge kurtları patikadan ayrılmıyor. Sekizini indir, yolu görelim.", "Pençelerinde taş tozu var. Bir şeyi kazıp çıkarmışlar."],
    ["Karanlık Ağlar", LO, LO, 10, "kill", "kf_orumcek", 10, "Karanlık Örümcek yen", "Örümcekler taşların çevresine ağ örüyor. On tanesini temizle.", "Ağın içinde bir köy tabelası buldum. Burada orman yokmuş, evler varmış."],
    ["Köyün Defteri", LO, LO, 13, "open", "sandik_kuf", 1, "Köklerin sardığı sandığı bul", "Köyün muhtarı defterini bir sandığa kilitlemiş. Kökler sarmış ama duruyor.", "Son sayfada bir liste: gönüllüler. Yanlarında Noxar'ın mührü var. Bizimkiler gelip onları almış."],
    ["Ruh Golemi", LO, LO, 16, "kill", "kf_ana", 1, "Ruh Golemi'ni yen", "Köy meydanında bir golem yürüyor. Göğsündeki taş nabız gibi atıyor.", "", [
      ["o", "Kırıldığında içinden sesler çıktı. Duydun mu?"],
      ["ben", "Birden fazlaydı."],
      ["o", "Listeyi say. Otuz iki gönüllü. Golemin göğsünde otuz iki çatlak vardı."],
      ["ben", "İlk deneyler burada mı yapılmış?"],
      ["o", "Bize gücün doğuşu diye anlattılar. Doğan şey güç değilmiş."],
    ]],
    ["Vadinin Gözcüsü", LO, KV, 16, "talk", KV, 1, "Gözcü Thorne ile konuş", "Golemin taşı buraya ait değil. Kara Vadi'den getirilmiş. Gözcü Thorne orada nöbet tutar.", "Nyra seni yolladıysa iş ciddi. Vadide şövalyeler dolaşıyor. Bizim zırhımızı giyiyorlar ama emrimizi dinlemiyorlar."],
    ["Karanlık Şövalyeler", KV, KV, 20, "kill", "kg_muhafiz", 10, "Karanlık Şövalye yen", "On tanesini indir. Zırhlarına bak, kimin askeri olduklarını öğrenmek istiyorum.", "Zırhlar en az yüz yıllık. İçlerinde iki krallığın da adı kazılı, bizimki üstte."],
    ["Kuledeki Emir", KV, KV, 22, "open", "sandik_gunes", 1, "Kırık kulenin sandığını bul", "Vadideki kırık kule eskiden deney yeriymiş. Sandığı yol kıyısına düşmüş.", "Emir kısa: Denek kalmazsa muhafızları kullanın. İmza yok, yalnız bir taç çizilmiş."],
    ["Kara Taş Golemleri", KV, KV, 25, "kill", "kg_dev", 8, "Kara Taş Golemi yen", "Golemler kuleyi hâlâ koruyor. Sekizini geç.", "Kulenin altında bir kapı var. Kapıyı içeriden kilitlemişler."],
    ["Lanetli Muhafız", KV, KV, 27, "kill", "kg_zulmet", 1, "Lanetli Muhafız'ı yen", "Kapının önünde biri duruyor. Yüz yıldır nöbette, değişmeye gelen olmamış.", "", [
      ["o", "Düşerken selam verdi. Nöbeti devrettiğini sandı."],
      ["ben", "Kapının arkasında ne var?"],
      ["o", "Aşağı inen bir merdiven. Dibini göremedim. Ama duvarda bir ad okudum: Morvax."],
      ["ben", "İlk hükümdarımız."],
      ["o", "Bize kahraman diye öğrettiler. Hükümdar Velmora'ya sor. Cevap verirken yüzüne bak."],
    ]],
    ["Tahtın Gölgesi", KV, G, 27, "talk", G, 1, "Hükümdar Velmora ile konuş", "Muhafızın mührünü Hükümdar Velmora'ya götür.", "", [
      ["ben", "Lanetli Orman eskiden köymüş, Hükümdarım. İnsanlarını biz almışız."],
      ["o", "Gönüllüydüler."],
      ["ben", "Ne olacaklarını biliyorlar mıydı?"],
      ["o", "Hayır. Bizim kuruluşumuz bir yalanın üstünde duruyor. Her hükümdar bunu ilk gece öğrenir."],
      ["o", "Kanlı Sınır'a git, Varek seni bekliyor. Valtheria da bir şey saklıyor. Bakalım kimin yalanı daha eski."],
    ]],
  ],
  3: [
    ["Sınırın Kapısı", G, K, 28, "talk", K, 1, "Komutan Varek ile konuş", "Kanlı Sınır'daki birlikler Varek'in emrinde. Önce onu gör.", "Hükümdarın mührü sende. Demek işin yalnız savaşmak değil. İyi, savaşacak adamım çok, düşünecek adamım az."],
    ["Firariler", K, K, 29, "kill", "ks_firari", 10, "Firari Asker yen", "İki ordudan da kaçanlar güneyde birleşti. Korktukları düşman değilmiş. On tanesini durdur, neden korktuklarını öğren.", "Birinin üstünde bir çizim var: kuma gömülü sütunlar. Oradan kaçmışlar."],
    ["Yağmacının Yükü", K, K, 34, "kill", "ks_yagmaci", 10, "Sınır Yağmacısı yen", "Yağmacılar parçaları kervanla güneye taşıyor. On tanesini indir, yükü bize kalsın.", "Hepsi Kadim Tapınak'a gidiyormuş. Kitaplarımız orası yok diyor. Kitabı yazan kim, onu merak ettim."],
    ["Siperdeki Ölüler", K, K, 38, "kill", "ks_hortlak", 10, "Siper Hortlağı yen", "Eski siperlerden ölüler kalkıyor. On tanesini yatır.", "Zırhlarında iki arma yan yana. Bize Valtheria bizi sürdü dediler. Sürülmeden önce kardeşmişiz."],
    ["Kan Avcısı", K, K, 40, "kill", "ks_avci", 1, "Kan Avcısı'nı yen", "Tapınağın yolunu tek bir adam tutuyor. Parasını kimin verdiğini bilen yok. Onu geç.", "Yol açık. Tapınakta bir kâtip var, savaştan önceki defterleri tutuyormuş. Sor ona, kitabımızda ne eksik."],
    ["Kumun Altındaki Kapı", K, KT, 40, "talk", KT, 1, "Kâtip Alaric ile konuş", "Kadim Tapınak'a git, Kâtip Alaric'i bul.", "Bir Drakonialı daha. Valtherialılar da aynı yüzle geliyor. İkiniz de aynı soruyu soracaksınız."],
    ["Mezar Örümcekleri", KT, KT, 42, "kill", "cl_orumcek", 10, "Mezar Örümceği yen", "Tabletlerin odasını örümcekler tuttu. On tanesini temizle, yazıyı ağdan çekip alayım.", "Tabletler sağlam. Yalnız bir satır eksik, hepsinde aynı satır."],
    ["Eksik Satır", KT, KT, 44, "open", "sandik_col", 1, "Kum altındaki sandığı bul", "Kopan satır bir sandığa konmuş, sandık yol kıyısında kuma gömülü.", "", [
      ["o", "Bunu duymak istemeyeceksin. Yine de okuyayım."],
      ["o", "Kadim Çekirdek bir güç kaynağı değil. Kilit."],
      ["ben", "Yüz yıldır ondan güç alıyoruz."],
      ["o", "Kilitten değil. Kilidin arkasındakinden. Çektiğiniz her damla onu biraz daha uyandırdı."],
      ["o", "Bilginler kilidi parçaladı, bir araya gelmesin diye iki halka dağıttı. Siz birleştirmeye çalışıyorsunuz."],
      ["", "Göğsündeki mor ışık bir an sönüp yanıyor. Bu kez senin nabzına uymuyor."],
    ]],
    ["Gücün Adı", KT, G, 44, "talk", G, 1, "Hükümdar Velmora ile konuş", "Tableti Hükümdar Velmora'ya götür. Deneyler durmalı.", "", [
      ["ben", "Çekirdek bir mühür, Hükümdarım. İçinde bir şey var."],
      ["o", "Bir ses var. Taht odasında, gece yarısından sonra konuşur."],
      ["ben", "Ne söylüyor?"],
      ["o", "İstediğimi. Hep istediğimi söylüyor. O yüzden ona inanmayı bıraktım."],
      ["o", "Parçaları Valtheria'ya bırakamam. Aldric'in dedesi bir birliği diri diri gömdü. Onlar da masum değil."],
    ]],
  ],
  4: [
    ["Savaş Borusu", G, K, 45, "talk", K, 1, "Komutan Varek ile konuş", "Valtheria sınıra bütün ordusunu yığdı. Varek'in yanına dön.", "Taşların üçü de çekişmede. Bugün kaybedersek yarın Noxar'ın kapısındalar."],
    ["Cepheyi Tut", K, K, 45, "soldier", "", 8, "Valtheria askeri yen", "Kanlı Sınır Meydanı'nda Valtheria askerlerini durdur. Sekizini indir.", "Esirlerden biri bana ne koruduğumuzu sordu. Cevap veremedim. O da bilmiyormuş zaten."],
    ["Üç Taş", K, K, 46, "capture", "", 2, "Savaş taşı ele geçir", "Taşların gölgesi bize düşmeli. İki taşı Drakonia'ya kazandır.", "Taşın altında oyma var. İki el, bir halka tutuyor. Biri bizim, biri onların."],
    ["Dağın Nefesi", K, AD, 46, "talk", AD, 1, "Dagan ile konuş", "Ateş Dağı uyandı, gölgelerimiz bile tutuşuyor. Nöbetçi Dagan'ı bul.", "Dağ bir şey istemiyor. İçindeki uyanıyor. Ignar, Çekirdek'in eski koruyucusu. Parçalar yer değiştirince aklını yitirdi."],
    ["Kül Avcıları", AD, AD, 47, "kill", "yy_kement", 10, "Kül Avcısı yen", "Ejderhanın pulunu satmak isteyenler yolu tuttu. On tanesini indir.", "Yol açık. Yerde kızıl halka görürsen durma. Soluğu oraya iner."],
    ["Ateş Ejderhası", AD, AD, 48, "kill", "yy_bork", 1, "Ignar'ı yen", "Ignar'ı durdur. Çevredeki savaşçılar yardımına koşar. Dağ düşerse iki krallık da yanar.", "", [
      ["", "Ignar yere çöktüğünde alevi sönüyor. Gözlerinde öfke değil, tanıma var."],
      ["o", "Sendeki mor ışığı tanıdı. Yüzyıllardır onu içeride tutmaya çalışıyordu."],
      ["ben", "Biz de onu dışarı çıkarmaya."],
      ["o", "Üç koruyucu vardı: ateş, gölge ve ses. Ateş sustu. Gölge sizin vadinin altında."],
    ]],
    ["Düşmanın Elçisi", AD, KT, 50, "talk", KT, 1, "Kâtip Alaric ile konuş", "Kâtip Alaric haber yollamış: tapınakta seni bekleyen biri var. Yalnız gel diyor.", "", [
      ["o", "Kılıcını kınında tut. Karşındaki Komutan Cedric, Valtheria'nın sınır komutanı."],
      ["", "Sütunun ışığında yaşlı bir asker duruyor. Elleri boş."],
      ["o", "Cedric diyor ki: kuzeyde kendi gömdüğümüz askerleri buldum. Kralıma sordum, inkâr etmedi."],
      ["ben", "Ne istiyor?"],
      ["o", "Ateşkes istemiyor, onu kimse dinlemez. Vadinin altına birinin inmesini istiyor. Yolu yalnız siz biliyorsunuz."],
    ]],
    ["Mühür Bekçisi", KT, KT, 57, "kill", "cl_kagan", 1, "Mühür Bekçisi'ni yen", "Tapınağın son rahibi mührün aynasını saklıyor. Vermez, almak zorundasın.", "Aynada mührün bugünkü hâli görünüyor. Çatlakların rengine bak. Sizin göğünüzün rengi."],
    ["İki Mektup", KT, G, 57, "talk", G, 1, "Hükümdar Velmora ile konuş", "Aynayı ve Cedric'in mektubunu Hükümdar Velmora'ya götür.", "", [
      ["o", "Bir Valtheria mektubu. Bunu taşıdığın için seni asmam gerekir."],
      ["ben", "Mühür zayıflıyor, Hükümdarım. Asacak ip de kalmayacak."],
      ["o", "Aynaya ben de baktım. Ses bu gece ilk kez yalvardı. Yalvaran şey yaklaşıyor demektir."],
      ["o", "Savaşı durduramam. Ama vadinin altındaki kapıyı sana açabilirim. Git, Morvax'la yüzleş. Bizim borcumuz bu."],
    ]],
  ],
  5: [
    ["Dibe İniş", G, DR, 58, "talk", DR, 1, "Maera ile konuş", "Kara Vadi'nin altındaki derinliklere in. Nöbetçi Maera kapıda.", "Aşağıdakilerin çoğu Drakonialı. Senin soyundan olan bile çıkabilir. Tereddüt edersen seni de yanlarına alırlar."],
    ["Ruh Avcıları", DR, DR, 61, "kill", "bt_ruh", 12, "Ruh Avcısı yen", "Avcılar gelenlerin sesini çalıyor. On ikisini sustur.", "Biri seni adınla çağırdı, değil mi? Annenin sesiyle hem de. Hep öyle yaparlar."],
    ["Uçurum Şövalyeleri", DR, DR, 63, "kill", "bt_ork", 12, "Uçurum Şövalyesi yen", "Morvax'ın ilk ordusu bunlar. Yemin ettiler, yeminleri bitmedi. On ikisini dinlendir.", "Kapı aralandı. İçeriden gelen ses öfkeli değil. Sabırlı. Bu daha kötü."],
    ["Gölge Efendisi", DR, DR, 64, "kill", "bt_ana", 1, "Morvax'ı yen", "Morvax ikinci koruyucuydu, ilk hükümdarınızdı. İçerideki sesle anlaştı, bedelini halkı ödedi. Onu uyandıran da sizsiniz, susturacak olan da.", "", [
      ["", "Morvax diz çöküyor. Seni Drakonialı olduğun için tanıyor."],
      ["ben", "Neden yaptın?"],
      ["", "Morvax: Halkım üşüyordu. Bana ateş verdi. Ateşin sahibini sormadım."],
      ["o", "Bir ad söyledi mi?"],
      ["ben", "Azhur."],
      ["o", "Bir daha söyleme. Unutulan şey ölür, adı anılan geri gelir."],
    ]],
    ["Ejder Avcısı", DR, ET, 65, "talk", ET, 1, "Kessa ile konuş", "Koruyucuların sonuncusu Ejderha Tahtı'nda. Orayı Ejder Avcısı Kessa bilir.", "Tahta yürüyen her hükümdar aynı şeyi söyledi: ben farklıyım. Kemikleri hâlâ orada, birbirinden farkı yok."],
    ["Ejderha Muhafızları", ET, ET, 73, "kill", "kr_ork", 12, "Ejderha Muhafızı yen", "Muhafızlar tahtı insanlardan koruyor, ejderhalardan değil. On ikisini geç.", "Miğferlerinin içinde iki krallığın da parası var. Demek ikisi de satın almayı denemiş."],
    ["Tahtın Sandığı", ET, ET, 75, "open", "sandik_kor", 1, "Yanmayan sandığı bul", "Bilginler mührün nasıl kapatıldığını yazıp buraya saklamış. Lavın kıyısında, yanmayan bir sandıkta.", "Kapatmak için iki yemin gerekirmiş. Birbirine düşman iki halkın yemini. Demek o yüzden düşman kalmamızı istedi."],
    ["Tahtın Bekçisi", ET, ET, 78, "kill", "kr_ejder", 1, "Kızgan'ı yen", "Kızgan üçüncü koruyucunun sesini taşıyor. Onu yenersen mühür sahipsiz kalır, yenmezsen yolu açmaz.", "", [
      ["", "Kızgan düşerken gök bir an kararıyor. Noxar'ın üstündeki ışıklar tek bir noktaya akıyor. Bir yarık açılıyor."],
      ["o", "Gördün mü? Kapı artık orada."],
      ["ben", "Göğümüzdeki ışıklar hep oradan geliyormuş."],
      ["o", "Kapatmanın yolunu biliyorsunuz. Şimdi iki inatçı hükümdarı aynı odaya sokman gerek."],
    ]],
    ["İki Tahtın Arası", ET, G, 79, "talk", G, 1, "Hükümdar Velmora ile konuş", "Mührü ancak iki krallık birlikte kapatabilir. Hükümdar Velmora'yı ikna et.", "", [
      ["o", "Mührü kapatırsak ışığımız söner. Noxar karanlıkta kalır, bunu düşündün mü?"],
      ["ben", "Karanlıktan korkmadığımızı söylerdiniz."],
      ["o", "Söylerdim. Kardeşim o ışık için öldü."],
      ["o", "Haber yolla. Tapınakta, gün doğarken. Aldric'e söyle, geç kalırsa vazgeçerim."],
    ]],
  ],
  6: [
    ["Gün Doğarken", G, KT, 80, "talk", KT, 1, "Kâtip Alaric ile konuş", "İki hükümdar Kadim Tapınak'ta buluşuyor. Sen de orada ol.", "", [
      ["", "Velmora ile Aldric taş masanın iki ucunda duruyor. Aralarında iki yarım mühür var."],
      ["o", "Yazılanı okuyorum: Bu güç kimsenin olmayacak. Ne senin ne benim."],
      ["", "Aldric elini taşa koyuyor. Velmora göğsündeki ışığa bakıyor, sonra o da."],
      ["o", "Yemin tamam. Ama mühür uzakta, Yarık'ta. Parçaları oraya taşıyacak biri gerek."],
      ["ben", "Ben taşırım."],
    ]],
    ["Mühür Yarığı", KT, MY, 80, "talk", MY, 1, "Ilyra ile konuş", "Parçaları Mühür Yarığı'na götür. Son bilgin Ilyra orada bekliyor.", "Bir Drakonialı. İyi. Onu uyandıranlardan biri kapatmaya gelmeseydi yemin eksik kalırdı."],
    ["Yarık Tazıları", MY, MY, 81, "kill", "gk_kurt", 14, "Yarık Tazısı yen", "Tazılar göğsündeki ışığın kokusunu alıyor. On dördünü durdur.", "Geri çekildiler. Korktuklarından değil. Çağrıldılar."],
    ["Boşluk Dokuyanlar", MY, MY, 85, "kill", "gk_orumcek", 14, "Boşluk Dokuyan yen", "Çatlakları ağla açık tutuyorlar. On dördünü temizle.", "İki çatlak kapandı. Işığın biraz soldu, fark ettin mi? Bunun bir bedeli var."],
    ["Kadim Muhafızlar", MY, MY, 89, "kill", "gk_iskelet", 14, "Kadim Muhafız yen", "Bizim muhafızlarımızdı bunlar. Yüzyıllar onu bekleyince ona benzediler. On dördünü dinlendir.", "Hepsinin adını biliyorum. Bu gece yazacağım, taşa."],
    ["Bilginin Sandığı", MY, MY, 92, "open", "sandik_gok", 1, "Son bilginlerin sandığını bul", "Mührün son sözü bir sandıkta. Yol kıyısında, kimse açmaya cesaret edemedi.", "Son söz bir ad değil, bir soru: Vazgeçebilir misin? Kapıda sana bunu soracak."],
    ["Enerji Koruyucuları", MY, MY, 96, "kill", "gk_golem", 14, "Enerji Koruyucusu yen", "Koruyucular mührün gücünü ona akıtıyor. On dördünü kır.", "Işık söndü. Şimdi karanlıkta yalnız o var. Bir de sen."],
    ["Kadim Varlık", MY, MY, 98, "kill", "gk_ejder", 1, "Azhur'u yen", "Azhur uyandı. İki ordu da yolda, ama kapıya önce sen varacaksın. Yanındakilere güven.", "", [
      ["", "Azhur sana halkının hiç üşümediği bir Noxar gösteriyor. Morvax'a gösterdiğinin aynısını."],
      ["", "Vazgeçiyorsun. Parçalar avucundan kalkıp yerini buluyor. Yarık kapanıyor."],
      ["o", "Sustu. Duyuyor musun? Dört yüz yıldır ilk kez."],
      ["ben", "Göğsümdeki ışık hâlâ yanıyor."],
      ["o", "O artık onun değil, senin. Demek baştan beri bir kısmı sizinmiş."],
    ]],
    ["İki Krallığın Mirası", MY, G, 98, "talk", G, 1, "Hükümdar Velmora ile konuş", "Noxar'a dön. Hükümdar seni bekliyor.", "", [
      ["o", "Bütün gece göğe baktım. Işıklar azaldı ama sönmedi."],
      ["o", "Bu sabah Lanetli Orman'daki köyün adını taşa yazdırdım. Otuz iki kişinin de."],
      ["ben", "Halk ne dedi?"],
      ["o", "Sustular. Sonra her biri bir taş getirip yanına koydu."],
      ["o", "Sınırdaki kavga bir günde bitmez. Ama artık kimin için savaştığımızı biz seçeceğiz. Mirasımız bu, {ad}. İki krallığın da."],
    ]],
  ],
};
export const ANA = { ice, shadow };

/* ================================================================ Bölgelerin yan işleri
   [tür, hedef, adet, seviye, ad, verirken, bitince, hedef yazısı]; av: yen, bul: yenince her seferinde çıkmaz, ac: ikinci sandık, sec: seçkin yaratık */
export const SECKIN = {
  bozkir: ["Boz Yeleli", "bz_kurt", 10], ayaz: ["Beyaz Suskun", "ay_dev", 27], kuf: ["Dokuz Göz", "kf_orumcek", 12], gunes: ["Kapı Nöbetçisi", "kg_muhafiz", 27],
  yayla: ["Kor Yeleli", "yy_kurt", 47], col: ["Yürüyen Kumul", "cl_golem", 59], batak: ["Yankı", "bt_ruh", 68], kor: ["Kömür Gözlü", "kr_kurt", 68], gok: ["Adsız", "gk_okcu", 97],
};
export const YAN = {
  bozkir: [
    ["bul", "bz_domuz", 6, 9, "Kalın Post", "Kışa az kaldı, çocuklara çizme dikeceğiz. Azılı domuzlardan altı sağlam post gerek.", "Altısı da sağlam. Birinden senin için eldiven astarı çıkar.", "Sağlam post bul"],
    ["sec", 0, 1, 10, "Boz Yeleli", "Bir kurt var, sürüsünü bırakmış, köyü izliyor. Avlanmıyor, bekliyor.", "Boynunda eski bir tasma varmış. Demek sahibini bekliyormuş.", "Boz Yeleli'yi yen"],
    ["av", "bz_muhafiz", 10, 17, "Ova Orkları", "Orklar değirmen yolunu kesti, un gelmiyor. On tanesini uzaklaştır.", "Değirmen dönüyor. Sesini özlemişim.", "Ova Orku yen"],
  ],
  ayaz: [
    ["av", "ay_kurt", 10, 16, "İz Sürenler", "Buz kurtları devriyelerimin izini sürüyor. Onunu eksilt.", "Bu gece devriye tam döndü.", "Buz Kurdu avla"],
    ["bul", "ay_orumcek", 6, 19, "Donmuş İplik", "Buz örümceğinin ipi soğukta kopmaz, halat yapacağım. Altı makara bul.", "Köprünün ipleri bununla kışı çıkarır.", "Donmuş iplik bul"],
    ["ac", 0, 1, 23, "Kayıp Devriye", "Bir devriyem dönmedi. Çantalarını yol kıyısına bırakmış olmalılar.", "Son sayfada adları var. Ailelerine ben yazacağım.", "Devriyenin çantasını bul"],
    ["sec", 0, 1, 27, "Beyaz Suskun", "Tipide yürüyen bir dev var, ses çıkarmıyor. Onu durdur.", "Demek gerçekmiş. Yıllardır askerlerime hayal görüyorsunuz diyordum.", "Beyaz Suskun'u yen"],
  ],
  kuf: [
    ["bul", "kf_goblin", 6, 12, "Kara Boncuk", "Lanetli goblinler boyunlarına kara boncuk takıyor. Lanet onlarla yayılıyor. Altı tane topla.", "Bunları bu gece yakacağım. Dumanına bakma.", "Kara boncuk bul"],
    ["sec", 0, 1, 12, "Dokuz Göz", "Örümceklerin en yaşlısının dokuz gözü var. Dokuzuncusu hiç kapanmıyor.", "Kapandı mı? İyi. Artık arkama bakmadan yürürüm.", "Dokuz Göz'ü yen"],
    ["av", "kf_kok", 10, 17, "Yürüyen Kökler", "Kökler kampın altından geçiyor, sabah çadırım yerinde olmuyor. Onunu devir.", "Bu sabah çadır yerindeydi. Şaşırdım.", "Kök Yürüyen yen"],
  ],
  gunes: [
    ["av", "kg_tazi", 10, 16, "Vadi Tazıları", "Tazılar kampın ışığını sayıyor, her gece bir meşale eksiliyor. Onunu indir.", "Bu gece meşalelerin hepsi yandı.", "Vadi Tazısı avla"],
    ["bul", "kg_yiyen", 6, 19, "Taş Zehri", "Taş kemirenlerin zehri zırhı yumuşatır. Altı kese getir, silahlara süreriz.", "Dikkatli taşımışsın. Son getirenin çizmesi erimişti.", "Zehir kesesi bul"],
    ["ac", 0, 1, 23, "Deney Defteri", "Kuleden bir defter daha düşmüş. Yol kıyısında bir sandıkta olmalı.", "Okudum. Keşke okumasaydım.", "Deney defterini bul"],
    ["sec", 0, 1, 27, "Kapı Nöbetçisi", "Şövalyelerden biri ötekilerden iri. Kuleden ayrılmıyor.", "Zırhında rütbe var. Yüz yıl önce yüzbaşıymış.", "Kapı Nöbetçisi'ni yen"],
  ],
  yayla: [
    ["bul", "yy_nine", 6, 45, "Sönmeyen Kor", "Lav golemlerinin göğsündeki kor sönmez. Altı tane getir, ocağım onunla yanar.", "Bir ömür yeter. İki ömür belki.", "Sönmeyen kor bul"],
    ["av", "yy_domuz", 12, 44, "Alev Domuzları", "Domuzlar kaynağın başını tuttu, suyum kesildi. On ikisini uzaklaştır.", "Su geldi. Kaynar ama geldi.", "Alev Domuzu yen"],
    ["sec", 0, 1, 47, "Kor Yeleli", "Sırtlanların başında biri var, yelesi gündüz de yanıyor.", "Yelesi hâlâ sıcak. Elini sürme.", "Kor Yeleli'yi yen"],
  ],
  col: [
    ["av", "cl_kurt", 12, 43, "Tapınak Çakalları", "Çakallar mezarları kazıyor. On ikisini durdur.", "Ölüler sana borçlu. Merak etme, istemezler.", "Tapınak Çakalı avla"],
    ["bul", "cl_okcu", 8, 53, "Mühür Okları", "Okçuların okunda bilginlerin yazısı var. Sekiz ok bul, kalanını ben tamamlarım.", "Yazı bir uyarıymış: Geri dön.", "Yazılı ok bul"],
    ["ac", 0, 1, 50, "Rahibin Sandığı", "Son rahibin eşyası yol kıyısında bir sandıkta. Kimse açmadı.", "İçinden iki yüzük çıktı. Biri mavi, biri mor.", "Rahibin sandığını bul"],
    ["sec", 0, 1, 59, "Yürüyen Kumul", "Kumullardan biri yer değiştiriyor. Kumul yürümez.", "Altından golem çıktı demek. Şaşırmadım.", "Yürüyen Kumul'u yen"],
  ],
  batak: [
    ["av", "bt_orumcek", 14, 61, "Karanlık Dokuyanlar", "Ağları ışığı tutuyor. On dördünü temizle.", "Fenerim iki adım daha uzağı gösteriyor.", "Karanlık Dokuyan yen"],
    ["bul", "bt_golem", 8, 66, "Suskun Taş", "Uçurum golemlerinin içindeki taş ses yutar. Sekiz tane getir, uyuyacağım yere dizeceğim.", "Bu gece ilk kez kendi nefesimi duydum.", "Suskun taş bul"],
    ["sec", 0, 1, 68, "Yankı", "Ruh avcılarından biri çalmıyor, tekrarlıyor. Ne söylersen geri söylüyor.", "Son sözü neydi? Dur, söyleme.", "Yankı'yı yen"],
  ],
  kor: [
    ["av", "kr_golem", 14, 69, "Magma Golemleri", "Golemler yolu kapatıyor. On dördünü kır.", "Yol açık. Soğumasını bekle, sonra yürü.", "Magma Golemi yen"],
    ["bul", "kr_goblin", 8, 66, "Ejder Pulu", "Yavruların dökülen pulundan kalkan olur. Sekiz tane bul, yavruları boşuna incitme.", "İnce ama sağlam. Büyüyünce böyle olmuyorlar.", "Dökülmüş pul bul"],
    ["ac", 0, 1, 72, "Avcının Emaneti", "Ustam son avına çıkmadan sandığını yol kıyısına bırakmış.", "Bıçağı duruyor. Demek geri dönmeyi düşünmemiş.", "Ustanın sandığını bul"],
    ["sec", 0, 1, 68, "Kömür Gözlü", "Köpeklerin hepsi ateşe koşar, biri ateşten kaçıyor. Kaçanı daha tehlikelidir.", "Bir gözü körmüş. Yine de seni görmüş.", "Kömür Gözlü'yü yen"],
  ],
  gok: [
    ["av", "gk_okcu", 14, 93, "Mühür Gözcüleri", "Gözcüler kimi gördüyse ona haber veriyor. On dördünü indir.", "Artık bizi yalnız duyuyor.", "Mühür Gözcüsü yen"],
    ["bul", "gk_iskelet", 8, 90, "Kadim Nişan", "Muhafızların göğsünde bilginlerin nişanı var. Sekizini getir, adları unutulmasın.", "Sekiz ad daha yazdım. Teşekkür ederim.", "Kadim nişan bul"],
    ["ac", 0, 1, 88, "Kırık Ayna", "Mührün ikinci aynası kırılmış, parçaları bir sandıkta.", "Her parçada başka bir gün görünüyor. Hiçbiri bugün değil.", "Aynanın sandığını bul"],
    ["sec", 0, 1, 97, "Adsız", "Gözcülerin başında biri var. Adını sordum, senin adını söyledi.", "Adını geri aldın mı? Güzel. Kimseye verme.", "Adsız'ı yen"],
  ],
};
