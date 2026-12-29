// ELDORIA 1.1.0 giriş ekranı: başkent meydanında duran kahramanlar, arkada çarşı, kale ve uçan Vorath.
import { yontem, Box, Text, Btn, Icon, V, adli } from "./yenilikler.js";
import { dunyaPuruz } from "./insan.js";
import { kur, yurut, kalabalikSil, kroki, KENT_UZAK } from "./sehir.js"; // sahnenin ölçüsü meydanla büyümez
import { modelAdi } from "./kadin.js";
/* Taçkent'te sahne çeşmenin önünde değil, saray yolunun üstünde durur: arkada kale görünsün */
const yerlestir = (f, x, z) => kroki(f, x, z - (KENT_UZAK[f] ? 19 : 0));
/* Bağlanacak sunucu yok: yarım kalan çevrim içi sayfaları hiç açılmasın */
Object.defineProperty(window.eldoria.E.GameSettings, "OnlineAllowed", { get: () => false, set() {}, configurable: true });
const { U, E, assets } = window.eldoria;

/* ---------- Sahne ---------- */
const VITRIN = 6.1; // kahramanların meydandaki yeri (kapı yönünde)
/* İki başkentte dört karakterden üçer yol durur */
const UCLU = {
  1: [["warrior", 0, 0], ["ejder_k", -1.12, -0.85], ["archer", 1.12, -0.85]],
  2: [["rune", 0, 0], ["shaman_k", -1.12, -0.85], ["ninja", 1.12, -0.85]],
};
const DEGIS = 15; // giriş ekranı kaç saniyede bir öteki başkente geçer
const KANAT = ["wing1L", "wing1R", "wing2L", "wing2R", "wing3L", "wing3R"];
const BACAK = ["fupL", "fupR", "bupL", "bupR"];
const yil = (n) => U.Vector3.op_Subtraction(n[1], n[0]);

const yikSahne = (o) => {
  const s = o.$sahne;
  if (!s) return;
  o.$sahne = null;
  kalabalikSil();
  for (const k of s.k) U.Object.Destroy(k.v.gameObject);
  for (const g of s.g) U.Object.Destroy(g);
  U.Object.Destroy(s.ejder.v.gameObject);
};
const kurSahne = (o) => {
  let kayit = null;
  try {
    kayit = o.Front.HasSave ? o.Saved() : null;
  } catch {}
  const f = kayit ? kayit.Faction.Index : (o.$girisF ??= 1);
  const s = (o.$sahne = { f, k: [], g: [], kayit });
  const siniflar = kayit ? [[modelAdi(kayit.Class, kayit.Ek.c), 0, 0], ...UCLU[f].filter(([m]) => m.replace("_k", "") !== kayit.Class.Model).slice(0, 2).map(([m], i) => [m, i ? 1.12 : -1.12, -0.9])] : (window.eldoria.$dortlu?.[f] ?? UCLU[f]);
  s.eksik = false;
  for (const [m, x, z] of siniflar) {
    if (assets.models[m]?.$yok) {
      s.eksik = true; // ikinci aşamada iner, inince sahne yeniden kurulur
      continue;
    }
    const v = E.Art.Spawn(m, o.transform).GetComponent(E.EntityVisual);
    v.Setup(1, f, U.Color.white);
    const arti = !x && kayit ? (kayit.Equip[0]?.Plus ?? 0) : 0;
    if (arti >= 7) window.eldoria.isikVer?.(v, arti >= 9 ? 3 : arti >= 8 ? 2 : 1);
    if (!x && kayit) v.GetComponentInChildren(U.Renderer).$giysi?.(window.eldoria.takimRengi(kayit, kayit.Ek.ko?.[1] ? "k" + kayit.Ek.ko[1] : null));
    v.GetComponentInChildren(U.Renderer).$vitrin?.();
    s.k.push({ v, x, z, faz: s.k.length * 1.3 });
  }
  // Kadrajı dolduran iki tezgâh
  const [cx, cz] = yerlestir(f, 0, 0);
  for (const [m, x, z, y] of [["tezgah_meyve", -4.7, 0.2, 48], ["tezgah_silah", 4.7, 0.2, -48]]) {
    const g = assets.spawn(m, o.transform);
    const [X, Z] = yerlestir(f, x, z);
    g.transform.position = new U.Vector3(X, 0, Z);
    g.transform.rotation = U.Quaternion.Euler(0, y + f * 120, 0);
    s.g.push(g);
  }
  kur(f, null, o.transform, [6, 4]);
  const v = E.Art.Spawn("dragon", o.transform).GetComponent(E.EntityVisual);
  v.Setup(1, 3, new U.Color(0.62, 0.5, 0.5));
  const al = (ad) => {
    const k = v.gameObject.$o.getObjectByName(ad);
    return k && [k, k.quaternion.clone()];
  };
  s.ejder = { v, kanat: KANAT.map(al), bacak: BACAK.map(al) };
  s.kim = !!kayit;
  window.eldoria.girisSahne?.(s, o);
};

const perde = (ac) => {
  let p = document.getElementById("giris-perde");
  if (!p) (p = document.createElement("div")).id = "giris-perde", document.getElementById("c").after(p);
  p.classList.toggle("on", ac);
};
let islendi = 0;
yontem(E.GameRoot, "IdleCamera", function (eski, dt) {
  if (islendi < 3) {
    islendi++;
    dunyaPuruz();
  }
  const dik = U.Screen.height > U.Screen.width;
  const n = U.Time.unscaledTime;
  const olustur = this.Front.Creating;
  const f = olustur ? this.Front.PreviewFaction : (this.$sahne?.f ?? 1);
  const ev = this.Data.Zone.Home(f);
  const yer = (x, z, y) => {
    const [X, Z] = yerlestir(f, x, z);
    return new U.Vector3(X, y, Z);
  };
  const cek = (d, b, fov) => {
    this.rig.Camera.fieldOfView = fov;
    this.rig.transform.SetPositionAndRotation(d, U.Quaternion.LookRotation(U.Vector3.op_Subtraction(b, d)));
  };
  /* Seçim ekranındaki kahraman da sahnenin durduğu yerde görünür */
  this.Preview(olustur, f, KENT_UZAK[f] ? { Center: V(...yerlestir(f, 0, 0)), SpawnYaw: ev.SpawnYaw } : ev, dt);
  this.air.Tick(ev.Center, this.Data.Zone, this.effects, yer(0, 6, 2), dt);
  this.sound.Music(E.Art.Factions[f], dt);
  if (olustur) {
    perde(false);
    if (this.$sahne) yikSahne(this);
    if (this.preview && !U.$dead(this.preview) && !this.preview.$vitrin) {
      this.preview.$vitrin = true;
      this.preview.GetComponentInChildren(U.Renderer).$vitrin?.();
    }
    const s = Math.sin(n * 0.4);
    if (dik) cek(yer(s * 0.35, VITRIN + 5.75, 1.3), yer(0, VITRIN, 0.2), 46); // baştan ayağa, pencerenin üstünde
    else cek(yer(s * 0.35, VITRIN + 5, 1.7), yer(-1.75, VITRIN, 1.3), 40);
    return;
  }
  if (this.Session) return;
  if (this.$sahne && this.$sahne.kim !== !!this.Front.HasSave) yikSahne(this);
  /* Kaydı olmayan oyuncuya iki başkent sırayla görünür: perde iner, kamera öteki krallığa geçer */
  if (this.$sahne && !this.$sahne.kim) {
    const g = (this.$sahne.gecen = (this.$sahne.gecen ?? 0) + dt);
    perde(g > DEGIS - 0.8);
    if (g > DEGIS && window.eldoria.dokuHazir?.(UCLU[3 - this.$girisF].map(([m]) => m)) !== false) {
      this.$girisF = 3 - this.$girisF;
      yikSahne(this);
    }
  } else perde(false);
  if (this.$sahne?.yenile) yikSahne(this);
  if (!this.$sahne) kurSahne(this);
  const S = this.$sahne;
  for (const k of S.k) {
    const p = yer(k.x, VITRIN + k.z, 0);
    p.y = this.Data.Zone.Height(p.x, p.z);
    k.v.transform.position = p;
    k.v.transform.rotation = U.Quaternion.Euler(0, ev.SpawnYaw + 180 - k.x * 9 + 5 * Math.sin(n * 0.5 + k.faz), 0);
    k.v.player?.Play("Idle", true, false, 1);
    k.v.player?.Update(dt);
  }
  yurut(dt, this.Data.Zone, null, null);
  const s = Math.sin(n * 0.22);
  if (dik) cek(yer(s * 0.5, VITRIN + 5.6, 1.32), yer(0, VITRIN, 0.86), 56);
  else cek(yer(0.9 + s * 0.4, VITRIN + 5.6, 1.3), yer(-1.35, VITRIN, 1.32), 42);

  // Vorath kalenin ardından geçer
  const { v, kanat, bacak } = S.ejder;
  const t = (n / 14) % 1;
  const x = 40 - t * 84, z = -58 - Math.sin(t * Math.PI) * 6, y = 27 + Math.sin(t * Math.PI) * 6 + Math.sin(n * 2.4) * 0.8;
  v.player?.Play("Idle", true, false, 1);
  v.player?.Update(dt);
  const p0 = yer(x, z, y), p1 = yer(x - 1, z, y);
  v.transform.position = p0;
  const d = yil([p0, p1]);
  v.transform.rotation = U.Quaternion.Euler(-6 + t * 10, (Math.atan2(d.x, d.z) * 180) / Math.PI, Math.sin(n * 1.2) * 5);
  kanat.forEach((k, i) => {
    if (!k) return;
    k[0].quaternion.copy(k[1]);
    k[0].rotateZ((i % 2 ? -1 : 1) * Math.sin(n * 4.2 - (i >> 1) * 0.75) * (i >> 1 ? 0.32 : 0.62));
  });
  for (const k of bacak)
    if (k) {
      k[0].quaternion.copy(k[1]);
      k[0].rotateX(1);
    }
  window.eldoria.girisKare?.(S, this, dt, yer);
});
/* Oluşturma ekranındaki kahraman çeşmenin önünde dursun. */
yontem(E.GameRoot, "Preview", function (eski, t, f, ev, dt) {
  const yaw = ev.SpawnYaw + (t ? (this.Front.$don ?? 0) : 0); // parmakla çevirme
  const c = E.Vec2.FromYaw(ev.SpawnYaw + 180), d = E.Vec2.FromYaw(yaw + 180);
  const sahte = Object.assign(Object.create(ev), {});
  Object.defineProperty(sahte, "SpawnYaw", { value: yaw });
  Object.defineProperty(sahte, "Center", { value: V(ev.Center.X + c.X * VITRIN - d.X * 4, ev.Center.Z + c.Z * VITRIN - d.Z * 4) });
  eski(t, f, sahte, dt);
});
yontem(E.GameRoot, "StartSession", function (eski, s) {
  perde(false);
  yikSahne(this);
  eski(s);
});

/* ---------- Ekran ---------- */
export const HABERLER = [
  ["auto", "OTO ve denge düzeltmeleri", "OTO vurulamayan hedefin yanında beklemez; istila ya da karakol bitince kendi av yerine döner. Sürüler üstüne hep birden çullanmaz. Balık sürüsü varken de adaya çıkılır."],
  ["merkez", "Lonca merkezi", "Loncanın surla çevrili arazisi: Büyük Salon ve beş bina. Malzeme getir, binaları büyüt; güçleri hep seninle. Katıldığın loncanın merkezi zaten kurulu. Lonca penceresinde Merkez'e bas."],
  ["savunma", "Merkez baskını ve şölen", "Günde bir kez boruyu çal, lonca arkadaşlarınla kapıya dayananları kov. Günde bir şölen bir saat güç verir. Kuklada hasarını ölç, üyelerle yarış. Kupaların meydana dikilir."],
  ["kalp_kristali", "Ejderha Kalbi, son bölüm", "İki krallığın yarıları ortak topraklarda buluşuyor. Bekçiyi geçince Kalbin nerede atacağına sen karar verirsin. Kararın bir unvan ve küçük bir güç bırakır."],
  ["istila", "Yaratık istilaları", "Kırk dakikada bir yaratıklar bölgendeki ocağa yürür. Dört dalgayı durdur. Ocak ne kadar sağlam kalırsa ödülün o kadar büyür."],
  ["savunma", "Sınır savunması", "İki saatte bir düşman krallığın savaşçıları sınır ocağına dayanır. Beş dalga, sonunda komutanları gelir."],
  ["hikaye", "Kalbin Yankıları", "Üç günde bir bölgende eski bir ses uyanır. Dinle, peşine düşen yaratığı durdur, son sözü sen seç. Sekiz ses var."],
  ["pano", "Görev Panosu", "Haftalık, krallık, dünya, zindan ve karakterine özel görevler tek yerde. Krallık görevleri itibar kazandırır."],
  ["sezon", "İlk sezon: Ejderha Nefesi", "Sekiz hafta, otuz basamak. Puan oynadıkça gelir, satılan bir şey yok. Yirminci basamakta yalnız bu sezonda kazanılan kostüm var."],
  ["arkadas", "Arkadaşlar ve mesajlar", "Sohbette bir ada dokun: profiline bak, ekle, mesaj at, gruba çağır ya da engelle. Grup penceresinde Grup Bul da açıldı. Öteki oyuncular yapay zekâdır."],
  ["ittifak", "Lonca ittifakı", "Loncan iki loncayla ittifak kurar, haftalık ortak hedefleri birlikte doldurur, Kırık Taht'ta yan yana savaşır."],
  ["ev", "Kendi evin", "20. seviyede evini al. Otuz mobilya, depo, boss vitrini, yoldaş bahçesi ve misafirler. Ateşinin başında dinlenince bir saat fazla deneyim gelir."],
  ["koleksiyon", "Koleksiyonlar ve profil", "Dokuz koleksiyon, yirmiden çok yeni başarım. Yarısını toplayınca küçük bir güç açılır. Hepsi profilinde görünür."],
  ["k50_halka", "On bir ekipman yuvası", "Yüzük yuvası geldi; bilek takısının adı artık Bileklik. Eski karakterine seviyesine uygun bir yüzük hediye edildi."],
  ["k80_zirh", "Takım güçleri", "Aynı takımdan 3, 6 ve 9 parça birer güç açar. On da nadir birleşim var. Karakterinin altındaki Takım düğmesinden bak."],
  ["ef_zirh", "Kadim eşya", "Beş nadirlik: Sıradan, Nadir, Destansı, Efsanevi, Kadim. +9 yaptığın Efsanevi eşyayı demircide uyandırırsan Kadim olur."],
  ["at", "Dört binek", "At, Ejderha, Akrep ve Anka Kuşu. Her türün inişte çalışan ayrı bir gücü var. Binek eğitimi 30. seviyeye kadar sürer."],
  ["orak", "Dokuz meslek", "Madencilik, bitki toplama, balıkçılık, silah, zırh, mücevher, simya, iksir ve yemek. Her biri kendi seviyesiyle büyür. Menü, Meslekler."],
  ["iksir_ejder", "Yeni iksirler ve yemekler", "Yedi iksir ve beş yemek. Aynı anda bir iksir ve bir yemek etki eder. Otlar bölgelerde biter, küçük haritada yeşil nokta olur."],
  ["pazar", "Pazar büyüdü", "İlan panosunda ara, süz ve satın al. Tezgâhında fiyatı kendin belirle, kesendeki malzemeyi de sat. Alıcıların istekleri ve ticaret geçmişin de burada."],
  ["yoldas", "Yoldaş seviyesi 1–50", "Yoldaşının seviyesi artık 50'ye kadar sayılır; gücü ve aşaması değişmedi. Her seviyesi yeteneklerini biraz daha güçlendirir."],
  ["meclis_nisani", "Akın dengesi", "Ejderha Meclisi ve Barhun'un canı azaldı, akınlar çeyrek saat sürüyor. Sen düşünce ejderhalar artık iyileşmiyor."],
  ["basarim", "Balıkçı başarımları", "Geçen sürümde karışan balıkçı başarımları yerine oturdu."],
  ["kum", "Paket sayacı", "Sıradaki paketin tahmini süresi giriş ekranında. Üstüne dokununca bütün paketler açılır."],
  ["defter", "Yaratık Kitabı", "221 yaratığın resmi, dövüşü, ganimeti ve yeri. Artık her biri kendi hamleleriyle dövüşür: kimi sürüsünü çağırır, kimi toprağa girer, kimi ikiye bölünür. Avlarken hatıralarını da topla."],
  ["c_arachna", "Sekiz zindan", "Kurt Mağarası, Kırık Kule, Lanetli Mahzen, Ejderha Yuvası, Karanlık Taht, Kadim Tapınak, Mühür Yarığı ve Ejderha Kalbi Odası. Kapıları bölgelerde. Hepsinin Normal, Zor ve Usta hâli var."],
  ["orumcek", "Haftalık zindan", "Örümcek Yuvası artık seviyene göre ayarlanır ve her hafta başka bir lanet taşır. Üç zorluğun da ödülü haftada birdir."],
  ["meclis_nisani", "Akınlar", "On savaşçıyla iki büyük savaş: üç ejderhanın toplandığı Ejderha Meclisi ve dağın altından kalkan Barhun. Haftalık ödülü ve kendi dükkânı var."],
  ["guild", "Lonca bossu: Harkon", "Zincirli Dev'in canı bütün hafta loncanla birlikte iner. Zincirler gevşeyince halkaya koş ve ger. Can indikçe dört ödül açılır."],
  ["patron", "Krallık bossu", "Yarım saatte bir meydana inen deve artık krallığın savaşçılarıyla birlikte vurursun. En çok vuran en iyi ödülü alır."],
  ["sword", "Savaşçının silahları", "Düşen ve dövülen silahların kademesi düzeldi: savaşçı seviyesinin altında silah buluyordu."],
  ["map", "Ortak Dünya", "İki krallığın da girebildiği beş büyük bölge: Sisli Sınır (30–45), Kayıp Krallık (45–60), Ejderha Vadisi (60–75), Kadim Tapınak (75–90) ve Mühür Yarığı (90–100). Her birinde dokuz av yeri ve yeni yan görevler var."],
  ["c_dragon", "Elli yeni yaratık, beş dünya bossu", "Nerath, Morvax, Ignar, Zaruk ve Azhur kendi bölgelerinde bekliyor. Sisin Efendisi Nerath ile Kum Hükümdarı Zaruk yeni; malzemelerinden Destansı silah ve zırh dövülür."],
  ["yarik", "Ortak Yarık", "Yarım saatte bir, seviyene uygun ortak bölgede bir yarık açılır. İki krallığın savaşçılarıyla üç dalgayı yen, savunmasız kalınca yarığa vur."],
  ["defter", "Nadir yaratıklar", "Küçük haritadaki yıldız, adı bilinen bir nadiri gösterir; yarım saatte bir değişir. Sürü avlarken de seyrek çıkarlar. Ganimetleri her zaman bir eşya verir."],
  ["gemi", "Ayaz Limanı", "İki krallığın ortak limanı karlar içinde. Gemiler, tersane, balıkçılık ve deniz görevleri burada."],
  ["arena", "Savaş Arenası", "Arena kendi yerine taşındı. Bire birin yanına üçe üç geldi: yanında grubundan ya da krallığından iki savaşçı dövüşür, puanı ayrıdır."],
  ["kupa", "Kırık Taht", "Yediye yedi lonca savaşı, iki saatte bir. Tahtı ve iki mührü tut. Tahta oturan lonca bölge kaynaklarını yarı katı fazla toplar."],
  ["kale", "Kuşatma Alanı", "Ona on krallık savaşı, üç saatte bir. Karşı ordunun iki mancınığını yık, kalkanı düşen komutanı devir. Lonca kuşatması da burada."],
  ["shield", "PVP dengesi", "Oyunculara karşı hasar, savunma, iyileştirme ve sersemletme ayrı ölçülür. Kural iki taraf için aynıdır."],
  ["arma_shadow", "Noxar", "Drakonia'nın yeni başkenti. Karanlık Kale, Oyuncu Pazarı, Ustalar Meydanı, lonca merkezi, görev komutanlığı, depo, ruh evi, ahır ve ışınlanma noktası. Ortasında eski bir ejder anıtı yükseliyor."],
  ["harita_eski", "Drakonia'nın altı bölgesi", "Karaçalık, Kırık Taç Havzası, Kanlı Vadi, Lanetli Orman, Kızıl Çoraklık ve Ejderha Tahtı. 1'den 100. seviyeye kapılarla birbirine bağlı; her birinde dokuz av yeri ve bir bölge lideri var."],
  ["hikaye", "Kalbin öteki yarısı", "Valtheria parçaları gömüp unuttu, Drakonia onlarla başka bir şey yaptı. Drakonia'nın hikâyesi baştan yazıldı: altı bölüm, elliden fazla görev, yeni kişiler. Kahramanın seviyesine uyan bölümden başlar."],
  ["c_dragon", "Altmış yaratık daha", "Akrepler, etobur sarmaşıklar, yürüyen ağaçlar, minotorlar, ejder muhafızları ve altı bölge lideri. En sonunda Kül, Tahtın Ejderi bekliyor."],
  ["cevher_ay", "Kızıl Çoraklık'ın cevheri", "Bu bölgenin yaratıkları altın ve ay cevheri de düşürür. Ejderha Tapınağı'nın kapısı da burada açılır."],
  ["arma_ice", "Taçkent", "Valtheria'nın yeni başkenti. Kraliyet kalesi, Oyuncu Pazarı, zanaat mahallesi, lonca ve görev merkezi, depo, şifahane, ahır. Haritada bir yere dokun, kahramanın oraya yürüsün."],
  ["map", "Altı büyük bölge", "Yeşilova, Kuzey Geçidi, Gümüşhisar, Ayaz Dağları, Güneş Tacı ve Kraliyet Harabeleri. 1'den 100. seviyeye kapılarla birbirine bağlı; her birinde dokuz av yeri ve bir bölge lideri var."],
  ["scroll", "Ejderha Kalbi", "Valtheria'nın hikâyesi baştan yazıldı: altı bölüm, elliden fazla görev, yeni kişiler. Kahramanın seviyesine uyan bölümden başlar, öncekileri Hikâye penceresinde okursun."],
  ["skull", "Altmış yeni yaratık", "Boz ayı, kar kaplanı, yeti, güneş aslanı, Buz Ejderi Kırağı, Düşmüş Kral Theodar ve ötekiler. Elitler daha dişli, ödülleri daha büyük."],
  ["harita_eski", "Dört ayrı harita", "Dünya haritasında Valtheria, Drakonia, Ortak Dünya ve PVP ayrı durur. Drakonia'nın yeni bölgeleri sırada."],
  ["kale", "Onarılanlar", "Zindan bosslarının halkaları, kale kuşatması ve bölge karakolları bir süredir çalışmıyordu, düzeldi. Görev bitince kahraman artık sürünün ortasında kalmaz, avı bırakıp yola çıkar."],
  ["yuz_rune", "Dört kahraman, sekiz yol", "Varkhan, Nyrak, Azrakar ve Elyndra. Her birinin iki gelişim yolu var; dördünü de iki krallıkta seçebilirsin."],
  ["yuz_zihin", "Üç yepyeni yol", "Zihinsel Savaşçı iç enerjisiyle uzaktan biçer. Büyülü Silah Sura rün kılıcıyla zırh söker. Ejderha Gücü şamanı ejder çağırır."],
  ["enerji_patlamasi", "48 beceri, on beceri seviyesi", "Beceriler baştan yazıldı. Beceri seviyesi ona çıkıyor; 2, 4, 7 ve 10. seviyede yeni bir özellik açılıyor."],
  ["k50_rune", "Yeni silahlar", "Büyük kılıç, rün kılıcı ve ejder asası geldi. Yanlarında enerji muskası, rün levhası ve ejder tılsımı."],
  ["yuz_mage", "Eski kahramanın yerinde", "Savaşçı Varkhan oldu; Ninja, Okçu ve Kuzgun Nyrak; Büyücü Azrakar; Şaman Elyndra. Seviyen, eşyaların ve altının duruyor."],
  ["yuz_ejder", "Yolunu değiştir", "Başkentteki Savaşçı Eğitmeni'nde öteki yola ya da başka bir kahramana geç. Silahın eşine döner, beceri puanların geri gelir."],
  ["arma_ice", "Başkentler büyüdü", "Asteron ve Noxar'ın meydanı genişledi, surlar dışarı açıldı. Depocu, eğitmen, silah ustası, tezgâhlar ve ötekiler artık kendi köşesinde duruyor. Dokuz bölgedeki kamplar da ferahladı."],
  ["talk", "Tezgâhtarlar konuşuyor", "Tezgâhın önünde dur, düğme satıcının adını söylesin. Yazı yazarken alan artık klavyenin altında kalmaz. Limandaki ilk tekne görevinde kahraman artık kızağa takılmaz. Görev alırken ve verirken binekten iner, konuşanlar birbirine bakar."],
  ["pusula", "Dümen sende", "Gemini artık sen sürüyorsun. Çubukla dön, yelkeni aç, deniz haritasında bir yere dokun, gemi oraya gitsin. Kamera arkandan bütün gemiyi gösterir."],
  ["gemi", "Beş deniz", "Krallığının körfezi, Sisli Deniz, Kanlı Okyanus, Ejderha Denizi ve Kadim Derinlikler. Yirmi sekiz yer, denizler arası geçitler. Gittikçe haritan dolar."],
  ["arrow", "Deniz savaşları", "Kaçakçılar, korsanlar, hayalet gemi, düşman donanması, Kara Yelken, Su Ejderi, Derinlerin Bekçisi. Gemiyi yan çevir, yaylım aç. Kaptanın varsa dövüşü ona bırak."],
  ["skull", "Karaya çık", "Fener Adası, Fısıltı Adası, Kanca Adası, Köz Adası, Batık Taht. Her adanın bir beyi, bir işi, bir sandığı var."],
  ["harita_eski", "Kayıp Ada", "Denizde oltana bir şişe takılabilir. İçindeki ıslak haritayı aç, kırmızı işaretin izini sür."],
  ["gemi", "Dört yeni gemi", "Balıkçı Teknesi, Tüccar Gemisi, Savaş Gemisi, Kadim Gemi. Hepsi baştan çizildi; hızı, ambarı, gövdesi ve işi ayrı. Eski gemin yeni türüne geçti."],
  ["ors", "Tersane", "Yelken, gövde, ambar, balık donanımı ve balista beşer kademe gelişir. Gemin denizde yıpranır, limanda tamir edersin. Yelkeninin rengini ve bayrağını sen seçersin."],
  ["dn_dumen", "Mürettebat", "Kaptan, balıkçı, tamirci, gözcü, denizci. Güvertede çalışırken görürsün. Kaptanın varsa gemin sen yokken de sefere çıkar."],
  ["depo", "Ticaret ve ambar", "Altı saatte bir üç yük. Alışını öde, yolda koru, varışta sat. Ambarın eşyanı da saklar."],
  ["arma_shadow", "İki krallığın limanı", "Valtheria da Drakonia da Ayaz Limanı'ndan denize açılır."],
  ["altin_koi", "Balıkçılık bir meslek oldu", "Yetmiş beş seviye, beş rütbe: Acemi, Çırak, Usta, Uzman, Efsanevi. Yaratık kesmeden de seviye atlarsın. Her gün üç sipariş altın ve malzeme verir."],
  ["yem_parlak", "Takım, yem, nokta", "Beş takım, altı yem, üç nokta. Su nerede kaynıyorsa oraya at. Doğru yem doğru balığı çağırır, vuruşu tam zamanında yakalarsan balık yarı yola gelir."],
  ["kadim_ejder", "Yirmi balık", "Altın Koi, Mavi Ruh Balığı, Ateş Balığı ve Kadim Ejderha Balığı geldi. Yeşilova'dan lav göllerine beş yeni av yeri, altmış yıldızlık koleksiyon."],
  ["yemek_koi", "Mutfak", "Tuttuğun balıktan beş yeni yemek, Kor İksiri, yoldaşına mama, gemine yağ. İstersen olta günde kırk balığı kendiliğinden tutar."],
  ["pt_demir_pence", "Sınıfının yoldaşı", "Altı sınıfın altı yoldaşı: Demir Pençe, Ayışığı Baykuşu, Gümüş Şahin, Gölge Parsı, Ruh Kartalı, Gece Ejderi. 10. seviyede başkentteki bakıcıyla konuş, yumurtanı al, avlandıkça ısıt."],
  ["pt_gece_ejderi", "Beş gelişim aşaması", "Yavru, Genç, Olgun, Kadim, Efsanevi. Yoldaşın seninle birlikte seviye atlar, zırhını kuşanır, üç yeteneğini sırayla açar. Büyütmek için Yoldaş Özü gerekir."],
  ["yoldas_mamasi", "Bakım ve bağ", "Besle, tımar et, oyna. Tok ve neşeli yoldaşın yetenekleri tam çalışır. Bağınız güçlendikçe yeni renkler açılır. Geziye yollarsan öz, taş ve deri getirir."],
  ["c_vordak", "Beş zindan", "Örümcek Yuvası, Unutulmuş Mahzen, Ejderha Tapınağı, Karanlık Uçurum ve Kadim Mühür. Beş boss: Arachna, Vordak, Ignar, Morvax, Azhur. Her zindanın Normal ve Zor hâli, üçer görevi ve kendi ganimeti var. En çok beş kişiyle girilir."],
  ["c_arachna", "Oyun bilen kazanır", "Bosslar tavana çekilir, büyü okur, gruptan birini lanetler. Yazıyı izle: halkaya gir, mühürleri aynı anda tut, büyüyü becerilerinle boz."],
  ["sinir", "Kanlı Sınır", "Her gün dört savaş görevi ve bir savaş sandığı. Haftalık krallık sıralamasının ödülü pazartesi dağıtılır, haftayı kazanan krallık %4 fazla deneyim alır."],
  ["guild", "Lonca baştan kuruldu", "Armanı kendin çiz, rütbe ver, üye kabul et. Lonca görevleri, ortak depo, dükkân ve seçtiğin rakibe karşı lonca savaşı geldi. Eski loncan yerinde duruyor."],
  ["kale", "Haftalık kale savaşı", "Kara Hisar'ın savaşı Salı, Perşembe ve Cumartesi 20.00'de, Pazar 15.00'te. Yedi aşamayı geçen lonca bir sonraki savaşa kadar kalenin sahibidir. Arada talim yapabilirsin."],
  ["hakimiyet", "Bölge hâkimiyeti", "Altı bölgede birer karakol var, dört saatte bir el değiştirir. Elimizdeki bölge kaynak, özel görev ve %5 deneyim verir. İtibarın sekize varınca bölgenin kostümünü alırsın."],
  ["coin", "Dört para birimi", "Altın, Krallık Madalyası, Kadim Kristal ve Lonca Puanı. Hepsi Cüzdan'da: nereden kazanılır, nerede harcanır yazar. Şerefin olduğu gibi madalyaya döndü."],
  ["ocak", "Zindan ocağı", "Örümcek ipeğinden Kadim Mühür parçasına, her zindanın malzemesinden silah, zırh ve takı döv."],
  ["kos_15", "On bir yeni kostüm", "Madalyayla, lonca puanıyla, Zor zindanlarla ve bölge itibarıyla kazanılır."],
  ["sancak_andi", "Altı beceri, beş kademe", "Her sınıfın altı becerisi var. Her beceri beş kademe gelişir, beşincide ustalaşır. Yanında sınıfının üç pasifi. Menü, Beceriler."],
  ["k60_ikinci_warrior", "On ekipman yuvası", "Pantolon ve sınıfının ikinci ekipmanı geldi: kalkan, büyü kitabı, ok kesesi, ikinci hançer, tılsım, enerji cıvatası. Yüzükler bilezik oldu."],
  ["k80_warrior_b", "Balta ve çift bıçak", "Savaşçı baltayla, ninja çift bıçakla da dövüşür. Gücü kılıçla ve hançerle eşit, vuruşu başka."],
  ["boss_sandigi_5", "Beş yaratık türü", "Normal yaratık Yangın Otu ve deri, güçlüsü silah, zırh ve Geliştirme Taşı, eliti kendine özel bir ekipman, boss ise Boss Sandığı düşürür."],
  ["ef_ikinci_archer", "Beş nadirlik", "Sıradan, Gelişmiş, Nadir, Epik, Efsanevi. Nadirlik arttıkça eşya daha güçlü olur ve daha çok özellikle düşer."],
  ["ors", "+9'a kadar geliştir", "+5'te değerler 1,5 katına, +9'da 2,2 katına çıkar. Kadim Örs kapandı; +10, +11 ve +12 eşyaların +9 oldu, gücü düşmedi."],
  ["map", "On bölge, tek harita", "Yeşilova, Kuzey Geçidi, Lanetli Orman, Kara Vadi, Kanlı Sınır, Kadim Tapınak, Ejderha Tahtı ve Mühür Yarığı baştan kuruldu. Harita'da bölgeye dokun, yaratıklarını ve seviyesini gör, Git de."],
  ["c_morvax", "Üç dünya bossu", "Ateş Dağı'nda Ignar, Kara Vadi'nin dibinde Morvax, Mühür Yarığı'nda Azhur. Dövüş başlayınca çevredeki yapay zekâ savaşçılar yardımına koşar."],
  ["hikaye", "Hikâyenin altı bölümü", "Her krallığın kendi gözünden, Yeşilova'dan Azhur'un karşısına kadar. Okuduğun bütün sahneler Menü, Hikâye'de."],
  ["k90_warrior", "En yüksek seviye 100", "Yirmi yeni seviye ve 90. seviyenin kendi takımı. Efsanevi eşya artık 100. seviyede kuşanılır."],
  ["ejder_ozu", "Bossun malzemesi", "Beş Ejderha Pulu bir Destansı silah, beş Karanlık Zırh Parçası bir Destansı zırh eder. Dünya Bossları penceresinden dövdür."],
  ["scroll", "Yeni yan görevler", "Her bölgede yeni görevler, seçkin yaratıklar ve gizli sandıklar. Eski diyarların görevleri yerini bunlara bıraktı."],
  ["arma_ice", "İki Krallığın Mirası", "Eldoria baştan yazıldı. Batıda Valtheria, kuzeydoğuda Drakonia. Krallığını seç ve başla."],
  ["arma_shadow", "Asteron ve Noxar", "İki yeni başkent. Asteron ak taşlı ve güneşli, Noxar mor ışıkların altında. Kraliyet Sarayı'nda Kral Aldric, Karanlık Saray'da Hükümdar Velmora seni bekliyor."],
  ["scroll", "Birinci bölüm: Yeni Bir Miras", "Hükümdarından emir al, ilk avına çık, silahını ve zırhını kazan, bir elit yen. Altı bölümlük hikâyenin ilk halkası."],
  ["power_ice", "Kanlı Sınır", "Güneydeki eski topraklar artık kimsenin değil. İki krallık üç taş için burada savaşıyor. 25. seviyede açılır."],
  ["basarim", "Eski kahramanın yerinde", "Seviyen, eşyaların ve altının duruyor. Kahramanın kendi krallığına taşındı."],
  ["k70_warrior", "Her kademenin kendi biçimi", "Silah ve miğfer kademe atladıkça yalnız renk değil biçim de değiştiriyor. Dokuz kostümün de kendi pelerini ve sırtlığı var."],
  ["skull", "Daha diri bir dünya", "Yaratıklar ve bosslar sertleşti, ilk yirmi seviye ağırlaştı. Tüccar seviyene uyan takım satıyor; Kor Kulesi seninle birlikte büyüyor."],
  ["auto", "OTO artık durmuyor", "Süre sınırı kalktı. Düşersen günde üç kez yerinde bedava kalkarsın. Oyun kapalıyken de kahramanın avlanır, kazandığını dönünce görürsün."],
  ["cry", "Yeni müzikler ve sesler", "Beş yeni müzik. Denizin, yağmurun, gecenin ve her diyarın kendi sesi var."],
  ["sohbet", "Renkli sohbet", "Genel, Krallık, Lonca, Grup, Ticaret ve Fısıltı kanalları ayrıldı. Birinin adına dokun, ona fısılda."],
  ["izgara", "Toplu menü", "Menü dört sekmeye ayrıldı, başarım ödülleri tek dokunuşla alınıyor. Konuşurken kamera karşındakine yaklaşıyor."],
  ["depo", "Kaydın yedekte", "Oyun her gün kendiliğinden yedek alıyor. Ayarlar, Kayıt'tan eski bir güne dön ya da kaydını dosya olarak sakla."],
  ["kum", "Çabuk açılış", "Giriş ekranı eskisinin yarısı kadar dosyayla açılıyor, gerisi sen oynarken iniyor. Hepsi inince ana ekrandaki oyun internetsiz de çalışıyor."],
  ["ef_warrior", "Efsanevi eşyalar", "Yalnız en yüksek seviyede kuşanılır. Dünya bosslarından ve 70. seviyenin üstündeki bosslardan düşer ya da 60 Efsane Parçası'yla demircide dövülür."],
  ["gemi", "Ayaz Limanı ve Yakamoz", "Yirmi beş kişilik ortak gemi her saat başı ve buçukta kalkar. Açık denizde sürü, enkaz, korsan, fırtına ve dipte bir şey seni bekler."],
  ["dn_dumen", "Kendi gemin", "10. seviyede limandaki gemi ustasından ilk teknen, sonra daha büyükleri. Partini, loncanı ya da davet ettiklerini yanına al."],
  ["bl_kilic", "Büyük balığa büyük olta", "On üç balık türü, on balık seviyesi, on olta. Balığın seviyesi boyundan gelir, oltan yetmezse misina kopar."],
  ["scroll", "Göreve dokun, gitsin", "Görev kutusuna ya da Görevler penceresindeki bir göreve dokun: karakterin oraya yürür, gerekirse diyar değiştirir, varınca işe başlar."],
  ["pusula", "Teslime kendisi yürür", "Görev bitince ganimeti toplar ve ödülünü verecek kişiye gider. İstemezsen Ayarlar, Kontrol'den kapat."],
  ["izgara", "Sade ekran", "Çanta, Karakter, Görevler, Sohbet, Buyruklar ve Menü altta kutucuklu tek çubukta. Yetenekler küçüldü, yazılar azaldı, sağ taraf boşaldı."],
  ["gear", "Ayarlar haritanın köşesinde", "Netlik, gölge, çimen, görüş uzaklığı, isimler, düğme boyutu, solak düzeni ve daha fazlası tek pencerede."],
  ["potion_mp", "Tek iksir düğmesi", "Hangisi gerekiyorsa onu içer: can mı azaldı, mana mı? İstersen Ayarlar'dan kendiliğinden içmesini aç."],
  ["simya", "Simya", "On Ejder Özü'nden bir taş çıkar. Altı yuvayı doldur, üç taşı birleştirip Ejder kademesine kadar yükselt."],
  ["donusum", "Dönüşüm küresi", "Kurt, golem ya da ejder ol: on dakika boyunca yaratığın gövdesini ve gücünü alırsın."],
  ["kostum", "Kostüm ve kuşak", "Yirmi kostüm, on kademeli kuşak. Kimi altınla alınır, kimi zindanda, köprüde ve hisarda kazanılır."],
  ["ova", "Kızıl Ova", "Herkesin herkese karşı olduğu serbest dövüş yeri. Serin beşe varınca başına ödül konur, peşine avcı düşer."],
  ["takas", "Takas ve gönül bağı", "Yapay zekâ oyuncularla mal değiş tokuş et. Biriyle yakınlaş, çeşme başında nikâh kıy, eşin yanında dövüşsün."],
  ["grup", "Grup", "Yapay zekâ oyunculardan dört kişi seninle yürür, dövüşür, seni iyileştirir. Menü'den Grup'u aç, Hızlı grup kur'a dokun."],
  ["kopru", "Kızıl Köprü", "Her saat başı altıya altı savaş. Ortadaki sancağın çevresini tutan taraf puan toplar."],
  ["ruh_alp", "Ruh taşı", "Silahına ve zırhına yedi çeşit ruh taşı tak. Üç taş birleşince bir üst taş olur. Çantada eşyana dokun, Ruh taşı de."],
  ["kazma", "Madencilik", "Haritadaki 43 damardan demir, gümüş, altın ve ay cevheri kaz; demircide eritip güçlendirme malzemesine çevir."],
  ["bilge", "Bilge, depo ve binek eğitimi", "Bilgenin on iki araştırması kalıcı güç verir. Depocu kırk eşyanı saklar. Bineğin de artık seviye atlıyor."],
  ["bag", "Yerdeki ganimet", "Düşen eşya artık kendisi gibi yatıyor: kılıç, miğfer, iksir, altın. Adı üstünde yazıyor; epik ve efsanevi olanın üstünden ışık yükseliyor."],
  ["pazar", "Yeni pazar ve eşyalar", "Tezgâhlarda gerçek meyve, cam iksir, balık, çelik ve kumaş var. Sandık, mezar taşı, kristal, mantar, saman, lav kayası ve ejder kafatası da baştan yapıldı."],
  ["sword", "Gerçek hareketler", "Duruş, koşu ve vuruşların hepsi baştan yapıldı. Her sınıfın kendi kombosu, her yeteneğin kendi hareketi var; pelerin savruluyor, düşman darbeyle sarsılıyor. Kurtlar ve domuzlar da artık gerçekten koşup saldırıyor."],
  ["ors", "Parlayan silahlar", "+7 silah mavi, +8 altın, +9 mor ışıldıyor. Güçlü yapay zekâ oyuncuların silahı da öyle."],
  ["power_fire", "Yeni dövüş efektleri", "33 yeteneğin hepsi yeniden çizildi: gerçek alev ve patlama, buz dikenleri, şimşek, kılıç izi ve Orhun yazılı büyü çemberleri. Büyüler çevresini aydınlatıyor."],
  ["kartal", "Yeni binekler ve yoldaşlar", "Kuzgun, kartal, anka ve Krallık Ejderi tüy tüy, pul pul yeniden yapıldı; açılan kanatlarıyla gerçekten çırparak uçuyorlar. Tilki ile baykuş da yenilendi."],
  ["ay", "Geceler ve yağmur", "Gece meşaleler, fenerler ve kristaller çevresini aydınlatıyor. Yağmurda taşlar ıslanıyor, su birikintileri göğü yansıtıyor."],
  ["takla", "Gerçek takla", "Kaçış düğmesine basınca karakterin toplanıp yerde yuvarlanıyor."],
  ["izgara", "Yeni arayüz", "Yüzden fazla simge baştan çizildi. Sol üstte karakterinin yüzü, çantada kuşandıklarıyla kendisi duruyor; parmağınla çevir."],
];
const kutucuk = (b, ikon, yazi) => {
  b.el.className = "giris-kutu";
  b.el.replaceChildren(Icon(ikon, "giris-kutu-ikon").el, Object.assign(document.createElement("span"), { textContent: yazi }));
  return b.el;
};
yontem(E.FrontScreens, "Start", function (eski) {
  eski();
  const el = this.body.el;
  el.classList.add("giris");
  const btn = [...el.querySelectorAll(":scope > .btn")];
  const bul = (r) => btn.find((b) => r.test(b.textContent));
  const devam = bul(/^Devam/), yeni = bul(/^(Yeni oyun|Eski kayıt|Oyna)/), kod = bul(/^Kayıt kodum/);
  const ana = devam ?? yeni;
  const yazilar = [...el.querySelectorAll(":scope > .Label.muted, :scope > .muted")];
  for (const y of yazilar) y.remove();
  ana.classList.add("giris-ana");
  if (ana === yeni) ana.textContent = "Maceraya başla";
  if (devam) {
    ana.textContent = "Devam et";
    const c = (this.$kayit ??= (() => {
      try {
        return E.GameRoot.Instance?.Saved();
      } catch {}
    })());
    if (c) {
      const k = document.createElement("div");
      k.className = "giris-kahraman " + c.Faction.Id;
      const b = document.createElement("div");
      b.append(Object.assign(document.createElement("b"), { textContent: c.Name }), Object.assign(document.createElement("span"), { textContent: `Sv ${c.Level} ${c.Class.Name} · ${c.Faction.Kingdom}` }));
      k.append(Icon("class_" + c.Class.Id, "giris-sinif").el, b);
      ana.before(k);
    }
  }
  if (yeni && yeni !== ana && this.eraseArmed) return;
  const satir = document.createElement("div");
  satir.className = "giris-satir";
  const ekle = (b, ikon, yazi) => b && satir.append(kutucuk({ el: b }, ikon, yazi));
  if (yeni !== ana) ekle(yeni, "sword", "Yeni oyun");
  ekle(kod, "scroll", "Kayıt kodu");
  ekle(Btn("", "btn", () => this.Page("haber")).el, "chest", "Yenilikler");
  ana.after(satir);
  const alt = document.createElement("p");
  alt.className = "giris-alt";
  alt.textContent = "İndirme yok · Reklam yok · Satın alma yok";
  el.append(alt);
  if (!this.logo.el.querySelector(".giris-soz")) this.logo.el.append(Object.assign(document.createElement("p"), { className: "giris-soz", textContent: "İki Krallık. Dört Kahraman. Tek Kader." }));
});
yontem(E.FrontScreens, "Build", function (eski) {
  this.body.el.classList.remove("giris");
  eski();
  this.safe.EnableInClassList("haber-mode", this.page === "haber" || this.page === "kod");
  if (this.page !== "haber") return;
  this.logo.EnableInClassList("compact", true);
  this.body.Add(Text("Bu sürümde yeni", "section first"));
  for (const [ikon, ad, yazi] of HABERLER) {
    const s = Box("haber", [Icon(ikon, "haber-ikon"), Box("haber-yazi", [Text(ad, "item-row-title"), Text(yazi, "item-row-sub")])]);
    this.body.Add(s);
  }
  this.body.Add(Btn("Geri", "btn", () => this.Page("start")));
});
sarKayit();
function sarKayit() {
  // Oyundan dönünce kart tazelensin
  yontem(E.FrontScreens, "ShowStart", function (eski, t) {
    this.$kayit = null;
    eski(t);
  });
}
