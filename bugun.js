// ELDORIA 1.13.0: Rehber'de "Bugün" listesi, yeni eşyaların kaynakları ve yeni sistemler için sohbet konuları.
import { yontem, Text, Btn, oyun, bugun } from "./yenilikler.js";
import { PENCERE, KAYNAK, simdi, sureYaz } from "./yasam.js";
import { KONU, CEVAP } from "./oyuncular.js";
import { arenaDurum } from "./arena.js";
import { zindanBekle, zindanSayi, haftalikBitti, ZINDAN, SIRALI } from "./zindan.js";
import { AKIN, akinOdulu } from "./akin.js";
import { harkonDurum, harkonOdulu } from "./lonca_bossu.js";
import { kaleZaman, kaleBeyi } from "./kale.js";
import { kopruZaman } from "./kopru.js";
import { evDurum } from "./takas.js";
const gunNo = () => Math.floor((simdi() + 10800) / 86400);

KAYNAK.push(
  [/^ruh_/, "Gök taşı, bosslar, damarlar, zindanlar"], [/^beceri_kitabi$/, "Yaratıklar, bosslar, Bilge, zindanlar"], [/^cevher_/, "Dünyadaki damarları kaz"],
  [/^ejder_ozu$/, "Damarlar, bosslar, zindanlar, hisar"], [/^kure_ejder$/, "Ejder bosslar"], [/^kure_/, "Kendi türünden yaratıklar ve bosslar"],
);

/* ---------- Bugün ---------- */
/** [simge, ad, durum, bitti mi, nereye]; sonradan gelen sistemler BUGUN listesine kendi satırını ekler (bugun36.js) */
export const BUGUN = [];
const liste = (c) => {
  const L = c.Level, l = [], g = c.Ek.g, sandik = g?.t === bugun() ? g.o : [0, 0, 0, 0];
  l.push(["chest", "Günün buyrukları", sandik[3] ? "Sandığını açtın" : `${sandik[0] + sandik[1] + sandik[2]}/3 ödül`, !!sandik[3], () => oyun().Menu("etkinlik")]);
  if (L >= ZINDAN[0].sv[0]) l.push(["c_arachna", "Haftanın zindanı", haftalikBitti(c) ? `${haftalikBitti(c)}/3 ödül alındı` : "Bu haftanın ödülü seni bekliyor", haftalikBitti(c) >= 3, "zindan"]);
  AKIN.forEach((A, i) => { if (L >= A.sv) l.push(["meclis_nisani", A.ad, akinOdulu(c, i) ? "Haftalık akın ödülü bekliyor" : "Bu haftanın ödülünü aldın", !akinOdulu(c, i), "akin"]); });
  SIRALI.forEach(([z, i]) => { if (L < z.sv[0] || L > z.sv[1] + 6) return; const b = zindanBekle(c, i, 0); l.push([z.ikon, z.ad, b > 0 ? `Kapı ${sureYaz(Math.ceil(b))} sonra açılır` : zindanSayi(c, i) ? "Kapı açık" : `${z.patron} seni bekliyor`, b > 0, "zindan"]); });
  if (L >= 12) {
    const z = kaleZaman(), v = c.Ek.kb?.v === gunNo();
    if (!c.Ek.l) l.push(["guild", "Lonca", "Kur ya da birine katıl", false, () => oyun().Menu("lonca")]);
    else {
      if (L >= 20) { const h = harkonDurum(c), od = harkonOdulu(c); l.push(["patron", "Lonca bossu", od ? "Lonca ödülü hazır" : h.kalan <= 0 ? "Harkon bu hafta düştü" : `Bugün ${h.hak} girişin var`, !od && (h.kalan <= 0 || !h.hak), () => ((oyun().Panels.$lnSekme = 7), oyun().Menu("lonca"))]); }
      if (kaleBeyi(c)) l.push(["kale", "Hisarın vergisi", v ? "Topladın" : "Toplanmayı bekliyor", v, "kale"]);
      l.push(["kale", "Kale savaşı", z.acik ? `Açık, ${sureYaz(Math.round(z.kalan))} kaldı` : `${z.sonraki}`, !z.acik || c.Ek.kb?.s === z.no, "kale"]);
      const q = c.Ek.l.q?.[0] === gunNo() ? c.Ek.l.q[4] : 0, n = (q & 1) + ((q >> 1) & 1) + ((q >> 2) & 1);
      l.push(["guild", "Lonca görevleri", `${n}/3 ödül`, n >= 3, () => ((oyun().Panels.$lnSekme = 2), oyun().Menu("lonca"))]);
    }
  }
  if (L >= 25) { const s = c.Ek.sn?.g === gunNo() ? c.Ek.sn.o : [0, 0, 0, 0, 0], n = s.slice(0, 4).filter(Boolean).length; l.push(["sinir", "Savaş görevleri", s[4] ? "Sandığı açtın" : `${n}/4 ödül`, !!s[4], "sinir"]); }
  if (L >= 8) {
    const kp = c.Ek.kp?.[0] === gunNo() ? c.Ek.kp[1] : 0, z = kopruZaman();
    l.push(["kopru", "Kızıl Köprü", kp >= 3 ? "Üç tam ödülü aldın" : z.acik ? `Açık, ${sureYaz(z.kalan)} kaldı · ${kp}/3` : `${sureYaz(z.kalan)} sonra · ${kp}/3`, kp >= 3, "kopru"]);
  }
  if (L >= 6) {
    const a = arenaDurum(c), n = a[3] === gunNo() ? a[4] : 0;
    l.push(["arena", "Arena", `${Math.min(5, n)}/5 tam ödüllü maç`, n >= 5, "arena"]);
  }
  if (L >= 10) { const n = c.Ek.ov?.[0] === gunNo() ? c.Ek.ov[1] : 0; l.push(["ova", "Kızıl Ova", `${Math.min(40, n)}/40 devirme`, n >= 40, "ova"]); }
  if (c.Ek.dz?.x) { const m = c.Ek.dz.sp?.[0] === gunNo() ? c.Ek.dz.sp[1] : 0, n = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1); l.push(["olta", "Balıkçı siparişleri", `${n}/3 teslim`, n >= 3, "balikcilik"]); }
  if (L >= 8) { const n = c.Ek.dz?.s?.[0] === gunNo() ? c.Ek.dz.s[1] : 0; l.push(["gemi", "Deniz seferi", `${Math.min(6, n)}/6 tam ödüllü sefer`, n >= 6, "deniz"]); }
  if (L >= 10 && c.Ek.dz?.g) { const m = c.Ek.sy?.d?.[0] === gunNo() ? c.Ek.sy.d[2] : 0, n = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1); l.push(["pusula", "Deniz işleri", `${n}/3 ödül`, n >= 3, () => ((oyun().Panels.$dnSekme = "isler"), oyun().Menu("deniz"))]); }
  const ev = evDurum(c);
  if (ev) l.push(["evlilik", "Hediye", `${ev[4]}/3 hediye`, ev[4] >= 3, "evlilik"]);
  for (const f of BUGUN) { const x = f(c); if (x) l.push(x); }
  return l;
};
const eski = PENCERE.rehber;
PENCERE.rehber = function () {
  eski.call(this);
  const l = liste(this.s.Self), biten = l.filter((x) => x[3]).length, once = this.body.el.children.length;
  this.body.Add(Text(`Bugün · ${biten}/${l.length} tamam`, "section"));
  for (const [ikon, ad, alt, tamam, nereye] of [...l].sort((a, b) => a[3] - b[3])) this.Satir(ikon, ad, alt, tamam ? Text("Tamam", "text muted") : Btn("Git", "btn small primary", () => (typeof nereye === "string" ? this.Go(nereye) : (this.Close(), nereye()))));
  /* Önerilerin hemen altına, av yerlerinin üstüne */
  const bas = [...this.body.el.children].slice(0, once).filter((x) => x.classList.contains("section"))[1];
  if (bas) for (const x of [...this.body.el.children].slice(once)) bas.before(x);
};

/* ---------- Sohbet ---------- */
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Örümcek Yuvası için şifacı arıyoruz", sec(["Geliyorum", "Ben gelirim, iksirim çok", "İki dakika, örsteyim"])],
  () => ["Arachna tavana çekilince önce yumurtaları kırın", "Dün bunu bilmediğim için üç kez düştüm"],
  () => ["Ignar havalanınca iki mancınığa dağılın", "Biz hep aynı mancınığa koşuyormuşuz"],
  () => ["Vordak'ın ikizleri aynı anda düşecek", "Birini yarım bırakıp ötekine dönün"],
  () => ["Karanlık çökünce ışığa girin, ben denedim, dışarısı kötü"],
  () => ["Kara Hisar bu gece kimin?", sec(["Bizim loncanın, vergi güzel", "Yarın almaya geliyoruz", "Sancak hâlâ dikili"])],
  () => ["Koçbaşının yanından ayrılmayın yoksa yürümüyor"],
  () => ["Ortak Yarık açıldı, gelen var mı?", sec(["Yoldayım", "Drakonialılar bile bize yardım ediyor, tuhaf bir his", "Üçüncü dalgada elitler çıkıyor, dikkat"])],
  () => ["Haritada yıldız gördüm, nadir çıkmış", sec(["Bekle geliyorum", "Dün Kehribar Kabuk'tan Destansı eldiven düşürdüm", "Tek başına girme, çok sert vuruyor"])],
  () => ["Kırık Taht'ta kim oturuyor şimdi?", sec(["Bizimkiler, kaynaklar akıyor", "İki saat sonra değişir o", "Mühürleri boş bırakmayın yeter"])],
  () => ["Üçe üç için bir kişi lazım", sec(["Şifacıyım, gelirim", "Bu akşam Altın takıma çıkarız", "Önce ısınma maçı yapalım"])],
  () => ["Ayaz Limanı'nda kar yağarken balık daha mı çok geliyor?", sec(["Bana öyle geldi", "Balığa değil manzaraya gidiyorum", "Eldivenini unutma"])],
  () => ["Köprü saat başı açılıyor, katılan var mı?", sec(["Oradayım", "Bu sefer yüze yüz bitiyordu", "Grubumla geliyorum"])],
  () => ["Kızıl Ova'da sekiz seri yaptım", sec(["Ben de seni düşürecektim", "Helal", "Yarın görüşürüz ovada"])],
  () => ["Simyada Soylu Yakut tutturdum!", sec(["Kaç özü yedi?", "Uğurlu olsun", "Benimki hep kırılıyor"])],
  () => ["Ay damarı nerede var?", "Diyarlarda, madencilik altıncı seviye olunca kazılıyor"],
  () => ["Ruh taşlarını üçer üçer birleştirin, parlağı bambaşka"],
  () => ["Ejder küresiyle köy meydanında dolaştım, herkes kaçtı", "Gördüm, ödüm koptu"],
  () => ["Akdoğan kostümü çok yakışmış herkese", sec(["Altını nereden buluyorsunuz", "Ben Hisar Beyi'ni bekliyorum"])],
  () => ["Takasta iki kitap verdim bir efsun taşı aldım", "Güzel takas"],
  () => ["Bugün çeşme başında nikâh vardı", sec(["Havai fişekleri gördüm", "Mutluluklar", "Davetiye gelmedi bana"])],
);
CEVAP.unshift(
  [/zindan|yuva|mahzen|uçurum|arachna|vordak|kadim mühür/, () => ["Zindanlar Menü'nün Savaş bölümünde. İlki 8, sonuncusu 94. seviyede açılıyor", "Yanına bir ön saf bir şifacı al, rahat edersin", "Bitirince kapı bir süre kapanıyor, o arada ötekine git"]],
  [/kale|hisar|kuşat|vergi/, () => [kaleZaman().acik ? "Kale savaşı şu an açık, Menü'den Kale'ye bas" : `Sıradaki kale savaşı ${kaleZaman().sonraki}. O zamana kadar talim yap`, "Yedi aşama var, ilkinde iki hazırlık seçiyorsun"]],
  [/kanlı sınır|savaş görev|sıralama|madalya/, () => ["Kanlı Sınır'da her gün dört savaş görevi var, hepsi madalya veriyor", "Madalyayı Cüzdan'daki dükkânda harca"]],
  [/bölge|karakol|hâkimiyet|hakimiyet/, () => ["Bölge karakolları dört saatte bir yeniden kapışılıyor. Askerleri yen, sancağın dibinde dur"]],
  [/köprü|kopru/, () => [kopruZaman().acik ? "Köprü şu an açık, Menü'den katıl" : `Köprü ${sureYaz(kopruZaman().kalan)} sonra açılıyor`]],
  [/kızıl ova|\bova\b|pvp|serbest dövüş/, () => ["Kızıl Ova'ya tek başına girersin, orada herkes rakip. Beşlik seride ödül düşüyor"]],
  [/simya|ejder özü|elmas|yakut|safir|oniks/, () => ["On Ejder Özü'nden bir taş çıkıyor. Üç aynı taşı birleştir, altı yuvayı da doldurunca uyum gücü geliyor"]],
  [/ruh taş/, () => ["Çantanda silahına dokun, Ruh taşı de. Üç aynı taş bir üst taş oluyor"]],
  [/kitap|beceri/, () => ["Beceri kitabını Menü'de Beceriler'den oku, önce en çok kullandığın yeteneğe ver"]],
  [/maden|cevher|kazma|damar/, () => ["Menü'de Madenler'i aç, en yakın damara götürüyor. Üç vuruşu da parlak yere denk getir"]],
  [/kostüm|kostum|giysi|kuşak/, () => ["Kostüm Menü'nün Karakter bölümünde. Kimi altınla, kimi zindan ve köprüyle kazanılıyor"]],
  [/dönüş|küre|kurtadam/, () => ["Küreler kendi türünden yaratıklardan düşüyor. Ejder küresi yalnız ejder bosslarda"]],
  [/takas|değiş tokuş/, () => ["Menü'de Takas'a bak, yarım saatte bir yeni teklifler geliyor"]],
  [/evlen|evli|nikah|nikâh|eş\b|gönül/, () => ["Menü'de Evlilik'ten biriyle tanış, hediye ver, birlikte avlan. Sevgi yüz olunca çeşme başında nikâh"]],
  [/depo|sandık/, () => ["Başkentteki depocu kırk eşyanı saklıyor"]],
  [/bilge|araştırma|örnek/, () => ["Başkentteki bilgenin araştırmaları kalıcı güç veriyor, önce azılardan başla"]],
);
