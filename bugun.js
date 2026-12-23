// ELDORIA 1.13.0: Rehber'de "Bugün" listesi, yeni eşyaların kaynakları ve yeni sistemler için sohbet konuları.
import { yontem, Text, Btn, oyun, bugun } from "./yenilikler.js";
import { PENCERE, KAYNAK, simdi, sureYaz } from "./yasam.js";
import { KONU, CEVAP } from "./oyuncular.js";
import { arenaDurum } from "./arena.js";
import { zindanDurum, ZINDAN } from "./zindan.js";
import { kaleDurum } from "./kale.js";
import { kopruZaman } from "./kopru.js";
import { evDurum } from "./takas.js";
const gunNo = () => Math.floor((simdi() + 10800) / 86400);

KAYNAK.push(
  [/^ruh_/, "Gök taşı, patronlar, damarlar, zindanlar"], [/^beceri_kitabi$/, "Yaratıklar, patronlar, Bilge Akça, zindanlar"], [/^cevher_/, "Dünyadaki damarları kaz"],
  [/^ejder_ozu$/, "Damarlar, patronlar, zindanlar, hisar"], [/^kure_ejder$/, "Ejder patronlar"], [/^kure_/, "Kendi türünden yaratıklar ve patronlar"],
);

/* ---------- Bugün ---------- */
/** [simge, ad, durum, bitti mi, nereye] */
const liste = (c) => {
  const L = c.Level, l = [], g = c.Ek.g, sandik = g?.t === bugun() ? g.o : [0, 0, 0, 0];
  l.push(["chest", "Günün buyrukları", sandik[3] ? "Sandığını açtın" : `${sandik[0] + sandik[1] + sandik[2]}/3 ödül`, !!sandik[3], () => oyun().Menu("etkinlik")]);
  const zn = zindanDurum(c);
  for (const z of ZINDAN) if (L >= z.ac) l.push([z.ikon, z.ad, `${Math.min(3, zn[z.sira])}/3 tam ödül`, zn[z.sira] >= 3, "zindan"]);
  if (L >= 12) {
    const k = kaleDurum(c);
    if (!c.Ek.l) l.push(["guild", "Lonca kur", "Kuşatma için gerekir", false, () => oyun().Menu("lonca")]);
    else if (k[0]) l.push(["kale", "Hisarın vergisi", k[2] === gunNo() ? (k[3] === gunNo() ? "Topladın, savundun" : "Hisarını savun") : "Toplanmayı bekliyor", k[2] === gunNo() && k[3] === gunNo(), "kale"]);
    else l.push(["kale", "Kara Hisar", `${Math.min(2, k[6])}/2 tam ödüllü kuşatma`, k[6] >= 2, "kale"]);
  }
  if (L >= 8) {
    const kp = c.Ek.kp?.[0] === gunNo() ? c.Ek.kp[1] : 0, z = kopruZaman();
    l.push(["kopru", "Kızıl Köprü", kp >= 3 ? "Üç tam ödülü aldın" : z.acik ? `Açık, ${sureYaz(z.kalan)} kaldı · ${kp}/3` : `${sureYaz(z.kalan)} sonra · ${kp}/3`, kp >= 3, "kopru"]);
  }
  if (L >= 6) {
    const a = arenaDurum(c), n = a[3] === gunNo() ? a[4] : 0;
    l.push(["arena", "Arena", `${Math.min(5, n)}/5 tam ödüllü maç`, n >= 5, "arena"]);
  }
  if (L >= 10) { const n = c.Ek.ov?.[0] === gunNo() ? c.Ek.ov[1] : 0; l.push(["ova", "Kızıl Ova", `${Math.min(40, n)}/40 devirme`, n >= 40, "ova"]); }
  if (L >= 8) { const n = c.Ek.dz?.s?.[0] === gunNo() ? c.Ek.dz.s[1] : 0; l.push(["gemi", "Deniz seferi", `${Math.min(4, n)}/4 tam ödüllü sefer`, n >= 4, "deniz"]); }
  const ev = evDurum(c);
  if (ev) l.push(["evlilik", "Hediye", `${ev[4]}/3 hediye`, ev[4] >= 3, "evlilik"]);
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
  () => ["Örümcek Mağarası için şifacı arıyoruz", sec(["Geliyorum", "Ben gelirim, iksirim çok", "İki dakika, örsteyim"])],
  () => ["Bingöz yavrularını çağırınca önce yumurtaları kırın", "Dün bunu bilmediğim için üç kez düştüm"],
  () => ["Zifir'in alevi başlayınca yanına geçin, önünde durmayın"],
  () => ["Kara Hisar bu gece kimin?", sec(["Bizim loncanın, vergi güzel", "Yarın almaya geliyoruz", "Sancak hâlâ dikili"])],
  () => ["Koçbaşının yanından ayrılmayın yoksa yürümüyor"],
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
  [/zindan|mağara|magara|bingöz|zifir|ejder ini/, () => ["Zindanlar Menü'nün Savaş bölümünde. Mağara 9, Ejder İni 17. seviyede açılıyor", "Yanına bir ön saf bir şifacı al, rahat edersin"]],
  [/kale|hisar|kuşat|vergi/, () => ["Kara Hisar için lonca ve 12. seviye gerekiyor. Koçbaşının yanında durunca kapıya yürüyor", "Hisarı alınca her gün vergini toplamayı unutma"]],
  [/köprü|kopru/, () => [kopruZaman().acik ? "Köprü şu an açık, Menü'den katıl" : `Köprü ${sureYaz(kopruZaman().kalan)} sonra açılıyor`]],
  [/kızıl ova|\bova\b|pvp|serbest dövüş/, () => ["Kızıl Ova'ya tek başına girersin, orada herkes rakip. Beşlik seride ödül düşüyor"]],
  [/simya|ejder özü|elmas|yakut|safir|oniks/, () => ["On Ejder Özü'nden bir taş çıkıyor. Üç aynı taşı birleştir, altı yuvayı da doldurunca uyum gücü geliyor"]],
  [/ruh taş/, () => ["Çantanda silahına dokun, Ruh taşı de. Üç aynı taş bir üst taş oluyor"]],
  [/kitap|beceri/, () => ["Beceri kitabını Menü'de Beceriler'den oku, önce en çok kullandığın yeteneğe ver"]],
  [/maden|cevher|kazma|damar/, () => ["Menü'de Madenler'i aç, en yakın damara götürüyor. Üç vuruşu da parlak yere denk getir"]],
  [/kostüm|kostum|giysi|kuşak/, () => ["Kostüm Menü'nün Karakter bölümünde. Kimi altınla, kimi zindan ve köprüyle kazanılıyor"]],
  [/dönüş|küre|kurtadam/, () => ["Küreler kendi türünden yaratıklardan düşüyor. Ejder küresi yalnız ejder patronlarda"]],
  [/takas|değiş tokuş/, () => ["Menü'de Takas'a bak, yarım saatte bir yeni teklifler geliyor"]],
  [/evlen|evli|nikah|nikâh|eş\b|gönül/, () => ["Menü'de Evlilik'ten biriyle tanış, hediye ver, birlikte avlan. Sevgi yüz olunca çeşme başında nikâh"]],
  [/depo|sandık/, () => ["Başkentte Depocu Rıza kırk eşyanı saklıyor"]],
  [/bilge|araştırma|örnek/, () => ["Bilge Akça'nın araştırmaları kalıcı güç veriyor, önce domuz dişinden başla"]],
);
