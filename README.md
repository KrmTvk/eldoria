# ELDORIA: Üç Krallığın Mirası

Telefonda dokunarak oynanan, tarayıcıda çalışan 3 boyutlu rol yapma oyunu prototipi.

**Oyna:** https://krmtvk.github.io/eldoria/

**2D sürüm:** https://krmtvk.github.io/eldoria/2d/

- Kurulum gerekmez. iPhone'da Safari ile açıp Paylaş > Ana Ekrana Ekle denince tam ekran çalışır.
- Bir kez açıldıktan sonra internetsiz de oynanır. Kayıt, oynandığı cihazda durur; Ayarlar'daki kayıt koduyla başka yere taşınır.
- Bu depo üretilmiş web sürümüdür. `game.js` ana oyun, öbür `.js` dosyaları üstüne eklenen bölümlerdir (`main.js` sırayla yükler).
- Oyundaki öbür oyuncular yapay zekâdır.
- `2d/` klasörü ELDORIA 2D'dir: aynı oyunun tepeden görünen piksel çizim sürümü. Kendi başına çalışır ve kaydı 3D oyununkinden ayrıdır; kahraman, kayıt koduyla birinden öbürüne taşınır. 3D oyun güncellenirken bu klasör silinmez. Üst çerçevesi (altın çizgi ve yakutlu çentik) 3D oyununkiyle aynıdır, `2d/index.html` içindeki `#ust-serit` kuralındadır; yeni 2D sürüm hazırlanırken korunur.

Kullanılanlar: three.js (MIT), Cinzel ve Alegreya Sans yazı tipleri (SIL Open Font License), insan gövdesi, yüz ve saçlar için MakeHuman (CC0).
