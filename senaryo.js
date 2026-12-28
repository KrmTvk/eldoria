// ELDORIA 2.0.0: ana senaryo. Altı bölümlük Hikâye penceresi, konuşma sahneleri, bölüm kartları, eski kahramana karşılama.
//   Birinci bölümün sahneleri burada, ötekiler senaryo_metin.js içinde (gorev.js toplar).
import { yontem, Btn, KOMUT, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK } from "./yasam.js";
import { sahne, sahneOynat, perdeAc, sonra } from "./sahne.js";
import { KRALLIK, bolum1 } from "./krallik.js";
import { ANA_SAHNE, ANA_ZINCIR, bolumGorevleri, bolumIlerleme, bitenBolum, anaId } from "./gorev.js";
import { KISILER } from "./senaryo_metin.js";
import { diyar, KENTLER } from "./diyar.js";
const { U, E } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const resim = (ad) => new URL(`./assets/ui/${ad}.webp`, import.meta.url).href;

/* ================================================================ Altı bölüm (tasarım dosyasından) */
export const BOLUMLER = [
  ["Yeni Bir Miras", "Krallığının genç savaşçılarından biri olarak yola çık. Hükümdarından emir al, ilk avını yap, silahını ve zırhını kazan.", 1],
  ["Kayıp Topraklar", "Yeni bölgeler keşfedilir. Yaratıklar, nadir eşyalar ve güçlü canavarlar seni bekler.", 7],
  ["Unutulmuş Tapınak", "Kadim Çekirdek'in geçmişine dair ilk bilgiler ortaya çıkar. İlk büyük zindanlar açılır.", 28],
  ["İki Krallığın Savaşı", "Valtheria ve Drakonia ortak savaş bölgelerinde karşı karşıya gelir. Krallık savaşları ve bölge hâkimiyeti başlar.", 45],
  ["Karanlığın Uyanışı", "Kadim Mühür zayıflar. Yeni yaratıklar, dünya bossları ve tehlikeli zindanlar ortaya çıkar.", 58],
  ["İki Krallığın Mirası", "İki krallığın geçmişindeki gerçek ortaya çıkar. Eldoria'nın geleceği için büyük mücadele başlar.", 80],
];
/* 3.1.0: Valtheria'nın hikâyesi bölge bölge ilerler, her bölümde Ejderha Kalbi'nden bir parça */
const VAL_BOLUM = [
  ["İlk Parça", "Krallığının genç savaşçılarından biri olarak yola çık. Yeşilova'da toprağın altından kararmış taşlar çıkıyor.", 1],
  ["Buzdaki Emir", "Kuzey Geçidi'nde gömülü bir birlik, saray mührü taşıyan bir emir ve uyanmaması gereken bir Taş Kral.", 20],
  ["Gümüş Yalan", "Gümüşhisar bir gecede boşaldı. Tarihçi Maelis, Ejderha Kalbi'ni kimin kırdığını biliyor.", 35],
  ["Eldoria'nın Adı", "Ayaz Dağları'nda göl çatlıyor. Kalbin bir sahibi var ve onu hatırlayanlar hâlâ yaşıyor.", 50],
  ["Soğuk Güneş", "Güneş Tacı'nın rahipleri bir parçaya tapıyor. Işığı beslemek için insanların anılarını yakıyorlar.", 65],
  ["Düşmüş Taç", "Kraliyet Harabeleri'nde dört yüz yıldır tahtından kalkmayan bir kral, son parçayı göğsünde taşıyor.", 80],
];
const VAL_SOZ = [
  "İlk parça elinde. Onu gömdüren askerin miğferinde taç varmış.",
  "İkinci parçayı Taş Kral kendi eliyle verdi. Emri dört yüz yıl önce Kral Theodar yazmış.",
  "Ejderha Kalbi'ni Drakonia kırmadı. Theodar kendi elleriyle kırdı.",
  "Eldoria bir ülkenin adı değil. Kalbin sahibinin adı.",
  "Beşinci parça da sende. Savaşın her çarpışması onları biraz daha ısıtıyor.",
  "Valtheria'nın altı parçası bir arada. Öteki yarısı Noxar'da ve ikisi aynı anda atıyor.",
];
export const bolumleri = (k) => (k === "ice" ? VAL_BOLUM : BOLUMLER);
/* Bölüm bitince söylenen: [Valtheria, Drakonia] */
const SON_SOZ = [
  ["Artık Valtheria'nın savaşçısısın. Üç taş parçası Kral'da, ama kaç parça daha olduğunu kimse bilmiyor.", "Artık Drakonia'nın savaşçısısın. Üç taş parçası Hükümdar'da, ama kaç parça daha olduğunu kimse bilmiyor."],
  ["Kuzeydeki mezarlar bizimmiş. Kralın dedesi, parçaları gömen birliğin dönmesine izin vermemiş.", "Lanetli Orman eskiden bir köymüş. Drakonia'nın gücü otuz iki gönüllünün üstünde duruyor."],
  ["Kadim Çekirdek bir güç değil, bir kilit. Kral bunu baştan beri biliyormuş.", "Kadim Çekirdek bir güç değil, bir kilit. Yüz yıldır kilidin arkasındakinden güç alıyormuşsunuz."],
  ["Ignar düştü, sınır kan içinde. İki komutan gizlice aynı aynaya baktı: mühür zayıflıyor.", "Ignar düştü, sınır kan içinde. İki komutan gizlice aynı aynaya baktı: mühür zayıflıyor."],
  ["Üç koruyucu da sustu. Kapıyı kapatmanın tek yolu iki krallığın ortak yemini.", "Morvax sustu, üçüncü koruyucu da. Kapıyı kapatmanın tek yolu iki krallığın ortak yemini."],
  ["Azhur yeniden mühürlendi. İki krallık artık neyin üstünde durduğunu biliyor.", "Azhur yeniden mühürlendi. Göğsündeki ışık artık onun değil, senin."],
];

/* ================================================================ Birinci bölümün sahneleri. "ben" oyuncu, "o" karşısındaki, "" anlatıcı */
const SAHNE = {
  ice_s01: [
    ["o", "Demek sıradaki sensin, {ad}. Yaklaş."],
    ["o", "Drakonia sınırımızı zorluyor, köylerimiz sahipsiz. Ama bu sabahki haber sınırdan değil, Yeşilova'dan."],
    ["ben", "Emrinizi bekliyorum."],
    ["o", "Kurtlar ormandan kaçıyor. Bir kurdu kaçıran şeyi bilmek isterim."],
    ["o", "Güney kapısından çık, sürüyü seyrelt, kampta Muhtar Harlan'ı bul. Onur, cesaret ve birlik!"],
  ],
  ice_s05: [
    ["ben", "Kurtbaşının boynunda bunu buldum."],
    ["", "Taş ne sıcak ne soğuk. Avucunda, sanki içinde bir şey dinliyormuş gibi duruyor."],
    ["o", "Bunu daha önce gördüm. Kuzeyde, bir köyün küllerinin arasında."],
    ["ben", "Nedir bu?"],
    ["o", "Yaşlılar Ejderha Kalbi'nden koptu der. Kimseye anlatma. Kralın bilmesi yeter."],
  ],
  ice_s06: [
    ["o", "İki kırıntı daha. Demek doğruymuş, toprağın altından çıkıyorlar."],
    ["ben", "Goblinler bunları birine götürüyordu, efendim."],
    ["o", "Ejderha Kalbi dünyayı ayakta tutardı. Kırıldığı gün savaş başladı, parçaları dört bir yana dağıldı."],
    ["o", "Drakonia onları kendi kaderini değiştirmek için istiyor, biz eski düzeni korumak için. Önce biz bulacağız."],
    ["o", "Harlan'a dön. Sen artık Valtheria'nın savaşçısısın, {ad}."],
  ],
  shadow_s01: [
    ["o", "Yaklaş, {ad}. Karanlıktan korkmuyorsun. Güzel."],
    ["o", "Valtheria bizi karanlığa mahkûm etti. Biz karanlığı kendimize ev yaptık."],
    ["ben", "Emrin nedir?"],
    ["o", "Ev bile başıboş kalınca dişlerini gösterir. Noxar'ın çevresinde bir sürü dolaşıyor, bizden korkmuyor."],
    ["o", "İlk emrin bu: sustur onları. Gücün hükmü, karanlığın mirası!"],
  ],
  shadow_s05: [
    ["ben", "Sürünün başının göğsünde bu vardı."],
    ["", "Taşın mor ışığı nabız gibi atıyor. Bir an, seninkiyle aynı ritme giriyor."],
    ["o", "Bu ışık göğümüzdekiyle aynı."],
    ["ben", "Bilginler buna gücün doğuşu diyor."],
    ["o", "Bilginler çok şey der. Ben bir şeyin uyandığını düşünüyorum. Bunu yalnız Hükümdar bilsin."],
  ],
  shadow_s06: [
    ["o", "İki parça daha. Kadim Çekirdek bizi çağırıyor."],
    ["ben", "Örümcekler taşların çevresine ağ örmüştü. Onları koruyorlardı."],
    ["o", "Ya da tadını çıkarıyorlardı. Valtheria bu gücü saklamamızı istiyor, çünkü korkuyor. Korkular dünyanın büyümesini engeller."],
    ["o", "Kalan parçaları biz bulacağız. Sen artık Drakonia'nın savaşçısısın, {ad}."],
    ["", "Bizi karanlığa mahkûm edenlere boyun eğmeyeceğiz. Eldoria'nın gerçek gücü bizimle yükselecek."],
  ],
};
const sahneAl = (id) => SAHNE[id] ?? ANA_SAHNE[id];
/* Pencerede yeniden okurken sahnelerin başlığı */
const BASLIK = { s01: "Saray önünde", s05: "Eğitim alanında", s06: "Hükümdarın huzurunda" };

const bulucu = (s, npc) => (kim) => {
  if (kim === "ben") {
    const p = oyun().world.Find(s.PlayerId ?? s.Latest.SelfId)?.transform.position;
    return { x: p?.x ?? s.SelfPos.X, z: p?.z ?? s.SelfPos.Z, yaw: s.Latest.Yaw };
  }
  const v = kim === "o" ? oyun().world.Views.a.find((x) => x.Snap.Kind === 2 && s.Data.Npcs.a[x.Snap.Def].Id === npc.Id) : null;
  return v ? { x: v.Pos.X, z: v.Pos.Z, yaw: v.Yaw, boy: 1 } : null;
};
const satirla = (c, npc, l) => l.map(([kim, yazi]) => ({ kim, ad: kim === "ben" ? c.Name : kim === "o" ? npc.Name : "", unvan: kim === "o" ? npc.Title : "", yazi: yazi.replaceAll("{ad}", c.Name) }));
/* Teslim edilecek adımın sahnesi varsa konuşma penceresi yerine o oynar, ödül sahnenin sonunda gelir */
yontem(E.Panels, "OpenNpc", function (eski, n) {
  const s = this.s ?? oyun()?.Session, c = s?.Self;
  if (!c || sahne.acik) return eski(n);
  const g = s.Data.Quests.a.find((q) => sahneAl(q.Id) && q.TurnIn === n.Id && c.QuestReady(q));
  if (!g || s.Latest.InCombat) return eski(n);
  /* Ödül çantaya sığmıyorsa sahne boşuna oynamasın */
  if (c.Bag.filter((x) => x == null).length < [...g.Items].length) return oyun().Hud.Toast("Ödül için çantanda yer aç", false), eski(n);
  const bul = bulucu(s, n), o = bul("o");
  oyun().StopRoute();
  sahne.kisiler = () => ({ a: bul("o") });
  sahneOynat({ satir: satirla(c, n, sahneAl(g.Id)), bul, bak: o ? { x: o.x, z: o.z } : null, son: () => s.Request("qturn", 0, 0, g.Id) });
});

const COGUL = { warrior: "Savaşçılar", zihin: "Savaşçılar", ninja: "Ninjalar", archer: "Ninjalar", rune: "Suralar", mage: "Suralar", ejder: "Şamanlar", shaman: "Şamanlar" };

/* ================================================================ Kartlar */
const kart = ({ arma, ust, baslik, yazi, dugme = "Devam", is }) => {
  const kok = oyun().Hud.$snKok;
  kok.replaceChildren();
  const k = el("div", "sn-kart " + arma, el("div", "sc-arma " + arma), el("em", "", ust), el("h3", "", baslik), ...[].concat(yazi).map((y) => el("p", "", y)));
  k.append(Btn(dugme, "btn primary", () => (kok.classList.remove("acik"), oyun()?.Panels?.Clicked?.(), is?.())).el);
  kok.append(k);
  kok.classList.add("acik");
};
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  this.$diril = kok.el.querySelector('[data-n="btn-respawn"]');
  this.$snKok = el("div", "sn-perde");
  for (const o of ["pointerdown", "pointermove", "pointerup", "touchstart", "touchmove", "wheel"]) this.$snKok.addEventListener(o, (e) => e.stopPropagation(), { passive: true });
  kok.el.append(this.$snKok);
  return this;
});
/* Bölgede düşen kampta, krallığında düşen başkentte ayağa kalkar */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const olu = !!s.Latest?.Dead;
  if (olu !== this.$oluydu && this.$diril) (this.$oluydu = olu), olu && (this.$diril.textContent = diyar(s.SelfPos) ? "Kampta diril" : KENTLER.some((k) => k.f === s.Self.Faction.Index) ? "Kalede diril" : "Başkentte diril");
});
/** Bölüm açılırken ekran kararır, adı yazar */
export const bolumKarti = (i, son) => perdeAc(bolumleri(oyun().Session?.Self.Faction.Id)[i][0], `${i + 1}. Bölüm`, () => {}, son, 2);

yontem(E.WorldRenderer, "Handle", function (eski, e) {
  const o = oyun(), c = o?.Session?.Self;
  if (e.T === "tsn" && c) {
    const k = c.Faction.Id, K = KRALLIK[k], yalaz = e.S === "yalaz";
    return void sonra(0.6, () => kart({
      arma: k, ust: "Eldoria artık iki krallık", baslik: `Hoş geldin, ${c.Name}`,
      yazi: [
        yalaz ? "Yalazların yolu burada bitti. Kahramanın artık Savaşçı, palası da aynı kademeden bir kılıç oldu." : `${COGUL[c.Class.Id]} ${K.ad}'nın yanında savaşıyor. Kahramanın başkentte, ${K.baskent} meydanında uyandı.`,
        "Seviyen, eşyaların, altının ve loncan seninle geldi. Yeni hikâyenin ilk adımı görev kutunda.",
      ],
    }));
  }
  if (e.T === "yl3" && c) {
    const Y = c.Class.Yol;
    return void sonra(0.4, () => kart({
      arma: c.Faction.Id, ust: "Kahramanın yenilendi", baslik: `${c.Name}, ${c.Class.Name}`,
      yazi: [`Yolun ${Y.ad}. ${Y.yazi}`, "Seviyen, eşyaların ve altının duruyor. Becerilerin on seviyeli oldu, puanların yenilerine geçti. Öteki yolu ya da başka bir kahramanı başkentteki Savaşçı Eğitmeni'nden seçebilirsin."],
    }));
  }
  if (e.T === "tkt" && c) {
    const b = bitenBolum(c), B = bolumleri(c.Faction.Id)[b];
    const ac = () => (o.Hud.$snKok?.classList.contains("acik") ? sonra(1, ac) : kart({
      arma: c.Faction.Id, ust: "Valtheria yeniden kuruldu", baslik: "Taçkent'e hoş geldin",
      yazi: [
        "Krallığın yeni başkentindesin: saray, Oyuncu Pazarı, zanaat mahallesi, lonca ve görev merkezi. Güney kapısı Yeşilova'ya açılır; oradan Kraliyet Harabeleri'ne kadar altı bölge birbirine bağlı.",
        B ? `Hikâyen yeniden yazıldı. ${b ? `Seviyenin altında kalan ${b} bölümü Hikâye penceresinde okuyabilirsin; senin` : "Senin"} sıran ${b + 1}. bölümde: ${B[0]}.` : "Hikâyen yeniden yazıldı. Altı bölümün hepsini Hikâye penceresinde okuyabilirsin.",
        "Eski kale, sınırda Sınır Kalesi adıyla duruyor. Seviyen, eşyaların ve altının seninle geldi.",
      ],
    }));
    return void sonra(0.5, ac);
  }
  if (e.T === "blm" && c) {
    const k = c.Faction.Id, B = bolumleri(k), s = B[e.N];
    return void sonra(1.1, () => kart({ arma: k, ust: s ? `${e.N}. bölüm tamamlandı` : "Hikâye tamamlandı", baslik: B[e.N - 1][0], yazi: [k === "ice" ? VAL_SOZ[e.N - 1] : SON_SOZ[e.N - 1][1], s ? `Sıradaki bölüm: ${s[0]}${c.Level < s[2] ? ` · ${s[2]}. seviyede` : ""}` : "Dünya bossları, Kanlı Sınır ve efsanevi eşyalar hâlâ seni bekliyor."] }));
  }
  eski(e);
});
const eskiMust = E.RoomHost.Must;
E.RoomHost.Must = (t) => t === "blm" || eskiMust(t);

/* Bir bölümün ilk görevi başlayınca adı görünür; Ek.hb hangi bölümlerin gösterildiğini tutar */
KOMUT.snb = (p, k) => {
  p.C.Ek.hb = (p.C.Ek.hb | 0) | (k.N | 0);
  p.Touch();
};
const testte = location.hash.startsWith("#test");
yontem(E.GameRoot, "Update", function (eski) {
  eski();
  const s = this.Session, c = s?.InWorld ? s.Self : null;
  if (!c) return;
  if (this.$bolumSor !== s) {
    this.$bolumSor = s;
    if (!((c.Ek.hb | 0) & 1)) {
      s.Request("snb", 0, 1, "");
      if (c.Level === 1 && bolum1(c) === 0 && !testte) bolumKarti(0);
    }
    return;
  }
  const n = U.Time.unscaledTime;
  if (n < (this.$bolumBak ?? 0)) return;
  this.$bolumBak = n + 1;
  const b = [2, 3, 4, 5, 6].find((x) => c.Quests.ContainsKey(anaId(c.Faction.Id, x, 1)) && !((c.Ek.hb | 0) & (1 << (x - 1))));
  if (!b || sahne.acik || this.Panels.Open || s.Latest.InCombat || s.Latest.Dead || this.Hud.$snKok?.classList.contains("acik")) return;
  s.Request("snb", 0, 1 << (b - 1), "");
  if (!testte) this.StopRoute(), bolumKarti(b - 1);
});

/* ================================================================ Hikâye penceresi */
const adimGorev = (s) => { const id = ANA_ZINCIR[s.Self.Faction.Id].find((x) => !s.Self.Completed.Contains(x)); return id ? s.Data.Quest(id) : null; };
PENCERE.hikaye = function () {
  const s = this.s, c = s.Self, k = c.Faction.Id, K = KRALLIK[k], B = this.body.el, biten = bitenBolum(c), q = adimGorev(s), aktif = !!q && c.Quests.ContainsKey(q.Id);
  this.title.text = "Hikâye";
  if (this.$hkOku !== undefined) return oku.call(this, c, k, this.$hkOku);
  this.note.text = `${biten}/6 bölüm`;
  const kapak = el("div", "hk-kapak sn-kapak", el("div", "hk-kapak-ic", el("em", "", `${K.ad} · ${K.tur}`), el("b", "", "İki Krallığın Mirası")), el("div", "sc-arma " + k));
  kapak.style.backgroundImage = `linear-gradient(180deg, rgba(8,6,12,.05) 0%, rgba(8,6,12,.30) 50%, rgba(8,6,12,.95) 97%), url("${resim(k === "ice" ? "k_valtheria" : "k_drakonia")}")`;
  B.append(kapak);
  const git = () => (this.Close(), oyun().$goreveGit(q.Id));
  if (q && c.Level >= q.MinLevel) B.append(Btn(aktif && c.QuestReady(q) ? "Teslime git" : "Göreve git", "btn primary hk-devam", git).el);
  bolumleri(k).forEach(([ad, ozet, sv], i) => {
    const bitti = i < biten, simdi = i === biten, boy = bolumGorevleri(k, i + 1).length, n = bolumIlerleme(c, i + 1);
    const alt = !simdi || !q ? ozet : c.Level < q.MinLevel ? `${q.Name} · ${q.MinLevel}. seviyede açılır` : !aktif ? `${q.Name}: ${s.Data.Npc(q.Giver).Name} seni bekliyor` : `${q.Name}: ${c.QuestReady(q) ? `${s.Data.Npc(q.TurnIn).Name} seni bekliyor` : `${q.Label}${q.Count > 1 ? ` ${c.QuestCount(q)}/${q.Count}` : ""}`}`;
    const r = el("button", "hk-bolum" + (bitti ? " biten" : simdi ? " simdi" : " kapali"), el("i", "", bitti ? "✓" : String(i + 1)), el("div", "", el("b", "", ad), el("span", "", alt)));
    r.type = "button";
    r.append(el("em", "", simdi ? `${n}/${boy}` : bitti ? "Oku" : `Sv ${sv}`));
    if (bitti || (simdi && n)) r.addEventListener("click", () => ((this.$hkOku = i), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild()));
    else if (simdi && q && c.Level >= q.MinLevel) r.addEventListener("click", git);
    else r.disabled = true;
    B.append(r);
  });
  const yemin = el("p", "sn-yemin", "“" + K.yemin + "”");
  B.append(yemin);
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Görevler", "btn", () => this.Go("quest")));
};
/* Bitmiş adımlar baştan okunur: sahnesi olanın konuşması, olmayanın kısa anlatımı */
const oku = function (c, k, b) {
  const B = this.body.el, veri = this.s.Data, yer = (npc) => Object.entries(KISILER).find(([d]) => npc === "yol_" + d);
  this.title.text = bolumleri(k)[b][0];
  this.note.text = `${b + 1}. bölüm`;
  for (const id of bolumGorevleri(k, b + 1)) {
    if (!c.Completed.Contains(id)) break;
    const g = veri.Quest(id), l = sahneAl(id), d = l && yer(g.TurnIn), ad = l && (BASLIK[id.slice(-3)] ?? (d ? window.eldoria.diyarlar.find((x) => x.id === d[0]).ad : veri.Npc(g.TurnIn).Name));
    B.append(el("h4", "hk-yer", g.Name, ...(l ? [el("span", "", ad)] : [])));
    if (!l) { B.append(el("p", "hk-anlat", g.Text)); if (g.Done !== g.Text) B.append(el("p", "hk-soz", el("b", "", veri.Npc(g.TurnIn).Name), " " + g.Done)); continue; }
    for (const x of satirla(c, veri.Npc(g.TurnIn), l)) B.append(x.ad ? el("p", "hk-soz" + (x.kim === "ben" ? " ben" : ""), el("b", "", x.ad), " " + x.yazi) : el("p", "hk-anlat", x.yazi));
  }
  this.foot.Add(Btn("Geri", "btn", () => ((this.$hkOku = undefined), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())));
};
/* Menüdeki adı artık tek hikâye */
{
  const m = MENU_EK.find((x) => x[0] === "hikaye");
  if (m) (m[1] = "Hikâye"), (m[3] = (c) => bitenBolum(c) < 6 && c.Level < 12);
}
