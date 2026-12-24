// ELDORIA 2.0.0: ana senaryo. Altı bölümlük Hikâye penceresi, birinci bölümün konuşma sahneleri, bölüm kartları, eski kahramana karşılama.
import { yontem, Btn, KOMUT, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK } from "./yasam.js";
import { sahne, sahneOynat, perdeAc, sonra } from "./sahne.js";
import { KRALLIK, adimId, bolum1, ZINCIR } from "./krallik.js";
const { U, E } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const resim = (ad) => new URL(`./assets/ui/${ad}.webp`, import.meta.url).href;

/* ================================================================ Altı bölüm (tasarım dosyasından) */
export const BOLUMLER = [
  ["Yeni Bir Miras", "Krallığının genç savaşçılarından biri olarak yola çık. Hükümdarından emir al, ilk avını yap, silahını ve zırhını kazan.", 1],
  ["Kayıp Topraklar", "Yeni bölgeler keşfedilir. Yaratıklar, nadir eşyalar ve güçlü canavarlar seni bekler.", 10],
  ["Unutulmuş Tapınak", "Kadim Çekirdek'in geçmişine dair ilk bilgiler ortaya çıkar. İlk büyük zindanlar açılır.", 30],
  ["İki Krallığın Savaşı", "Valtheria ve Drakonia ortak savaş bölgelerinde karşı karşıya gelir. Krallık savaşları ve bölge hâkimiyeti başlar.", 40],
  ["Karanlığın Uyanışı", "Kadim Mühür zayıflar. Yeni yaratıklar, dünya patronları ve tehlikeli zindanlar ortaya çıkar.", 60],
  ["İki Krallığın Mirası", "İki krallığın geçmişindeki gerçek ortaya çıkar. Eldoria'nın geleceği için büyük mücadele başlar.", 80],
];
const ACIK = 1; // şimdilik oynanabilen bölüm sayısı

/* ================================================================ Birinci bölümün sahneleri. "ben" oyuncu, "o" karşısındaki, "" anlatıcı */
const SAHNE = {
  ice_s01: [
    ["o", "Demek sıradaki sensin, {ad}. Yaklaş."],
    ["o", "Drakonia kuzey sınırlarımızı aştı. Birçok şehrimiz düştü, ağır kayıplar verdik. Ama teslim olmadık."],
    ["ben", "Emrinizi bekliyorum."],
    ["o", "Bir orduyu ayakta tutan şey, tarlasına çıkabilen halktır. Köylüler Kurt Korusu'ndan geçemiyor."],
    ["o", "İlk emrin bu: Asteron'un çevresini temizle. Onur, cesaret ve birlik!"],
  ],
  ice_s05: [
    ["ben", "Kurtbaşının boynunda bunu buldum."],
    ["", "Taş ne sıcak ne soğuk. Avucunda, sanki içinde bir şey dinliyormuş gibi duruyor."],
    ["o", "Bunu daha önce gördüm. Kuzeyde, bir köyün küllerinin arasında."],
    ["ben", "Nedir bu?"],
    ["o", "Yaşlılar Kadim Çekirdek'ten kopmuş der. Kimseye anlatma. Kralın bilmesi yeter."],
  ],
  ice_s06: [
    ["o", "İki parça daha. Demek doğruymuş, Çekirdek'in parçaları her yere dağılmış."],
    ["ben", "Goblinler bunları birine götürüyordu, efendim."],
    ["o", "Drakonia'ya. Hükümdarları bu gücü tek başına istiyor. Kontrolsüz kalırsa bütün Eldoria'yı yok eder."],
    ["o", "Bu yüzden parçaları önce biz bulacağız. Sen artık Valtheria'nın savaşçısısın, {ad}."],
    ["", "Son kalemiz düşse bile krallığımız yaşayacak. Çünkü Valtheria'nın gücü, halkının yüreğindedir."],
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
  const g = s.Data.Quests.a.find((q) => SAHNE[q.Id] && q.TurnIn === n.Id && c.QuestReady(q));
  if (!g || s.Latest.InCombat) return eski(n);
  const bul = bulucu(s, n), o = bul("o");
  oyun().StopRoute();
  sahne.kisiler = () => ({ a: bul("o") });
  sahneOynat({ satir: satirla(c, n, SAHNE[g.Id]), bul, bak: o ? { x: o.x, z: o.z } : null, son: () => s.Request("qturn", 0, 0, g.Id) });
});

const COGUL = { warrior: "Savaşçılar", mage: "Büyücüler", archer: "Okçular", ninja: "Ninjalar", shaman: "Şamanlar", raven: "Kuzgunlar" };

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
  this.$snKok = el("div", "sn-perde");
  for (const o of ["pointerdown", "pointermove", "pointerup", "touchstart", "touchmove", "wheel"]) this.$snKok.addEventListener(o, (e) => e.stopPropagation(), { passive: true });
  kok.el.append(this.$snKok);
  return this;
});
/** Bölüm açılırken ekran kararır, adı yazar */
export const bolumKarti = (i, son) => perdeAc(BOLUMLER[i][0], `${i + 1}. Bölüm`, () => {}, son, 2);

yontem(E.WorldRenderer, "Handle", function (eski, e) {
  const o = oyun(), c = o?.Session?.Self;
  if (e.T === "tsn" && c) {
    const k = c.Faction.Id, K = KRALLIK[k], yalaz = e.S === "yalaz";
    return void sonra(0.6, () => kart({
      arma: k, ust: "Eldoria artık iki krallık", baslik: `Hoş geldin, ${c.Name}`,
      yazi: [
        yalaz ? "Yalazların yolu burada bitti. Kahramanın artık Savaşçı, palası da aynı kademeden bir kılıç oldu." : `${COGUL[c.Class.Id]} ${K.ad}'nın yanında savaşıyor. Kahramanın başkent ${K.baskent}'da uyandı.`,
        "Seviyen, eşyaların, altının ve loncan seninle geldi. Yeni hikâyenin ilk adımı görev kutunda.",
      ],
    }));
  }
  if (e.T === "blm" && c) {
    const k = c.Faction.Id;
    return void sonra(1.1, () => kart({ arma: k, ust: `${e.N}. bölüm tamamlandı`, baslik: BOLUMLER[e.N - 1][0], yazi: [k === "ice" ? "Artık Valtheria'nın savaşçısısın. Üç taş parçası Kral'da, ama kaç parça daha olduğunu kimse bilmiyor." : "Artık Drakonia'nın savaşçısısın. Üç taş parçası Hükümdar'da, ama kaç parça daha olduğunu kimse bilmiyor.", `Sıradaki bölüm: ${BOLUMLER[e.N][0]}`] }));
  }
  eski(e);
});
const eskiMust = E.RoomHost.Must;
E.RoomHost.Must = (t) => t === "blm" || eskiMust(t);

/* Yeni kahraman oyuna ilk girdiğinde birinci bölümün adı görünür */
KOMUT.snb = (p, k) => {
  p.C.Ek.hb = (p.C.Ek.hb | 0) | (k.N | 0);
  p.Touch();
};
const testte = location.hash.startsWith("#test");
yontem(E.GameRoot, "Update", function (eski) {
  eski();
  const s = this.Session, c = s?.InWorld ? s.Self : null;
  if (!c || this.$bolumSor === s) return;
  this.$bolumSor = s;
  if ((c.Ek.hb | 0) & 1) return;
  s.Request("snb", 0, 1, "");
  if (c.Level === 1 && bolum1(c) === 0 && !testte) bolumKarti(0);
});

/* ================================================================ Hikâye penceresi */
const adimGorev = (s) => { for (let i = 1; i <= ZINCIR; i++) { const q = s.Data.Quest(adimId(s.Self.Faction.Id, i)); if (q && s.Self.Quests.ContainsKey(q.Id)) return q; } return null; };
PENCERE.hikaye = function () {
  const s = this.s, c = s.Self, k = c.Faction.Id, K = KRALLIK[k], B = this.body.el, n = bolum1(c), biten = n >= ZINCIR ? 1 : 0, q = adimGorev(s);
  this.title.text = "Hikâye";
  if (this.$hkOku !== undefined) return oku.call(this, c, k);
  this.note.text = `${biten}/6 bölüm`;
  const kapak = el("div", "hk-kapak sn-kapak", el("div", "hk-kapak-ic", el("em", "", `${K.ad} · ${K.tur}`), el("b", "", "İki Krallığın Mirası")), el("div", "sc-arma " + k));
  kapak.style.backgroundImage = `linear-gradient(180deg, rgba(8,6,12,.05) 0%, rgba(8,6,12,.30) 50%, rgba(8,6,12,.95) 97%), url("${resim(k === "ice" ? "k_valtheria" : "k_drakonia")}")`;
  B.append(kapak);
  if (q) B.append(Btn(c.QuestReady(q) ? "Teslime git" : "Göreve git", "btn primary hk-devam", () => (this.Close(), oyun().$goreveGit(q.Id))).el);
  BOLUMLER.forEach(([ad, ozet, sv], i) => {
    const bitti = i < biten, simdi = i === biten && i < ACIK;
    const alt = simdi ? (q ? `${q.Name}: ${c.QuestReady(q) ? `${s.Data.Npc(q.TurnIn).Name} seni bekliyor` : `${q.Label}${q.Count > 1 ? ` ${c.QuestCount(q)}/${q.Count}` : ""}`}` : ozet) : bitti ? ozet : i < ACIK ? `${sv}. seviyede açılır` : ozet;
    const r = el("button", "hk-bolum" + (bitti ? " biten" : simdi ? " simdi" : " kapali"), el("i", "", bitti ? "✓" : String(i + 1)), el("div", "", el("b", "", ad), el("span", "", alt)));
    r.type = "button";
    if (simdi) r.append(el("em", "", `${n}/${ZINCIR}`));
    else if (bitti) r.append(el("em", "", "Oku"));
    else r.append(el("em", "", i < ACIK ? "" : "Yakında"));
    if (bitti) r.addEventListener("click", () => ((this.$hkOku = i), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild()));
    else if (simdi && q) r.addEventListener("click", () => (this.Close(), oyun().$goreveGit(q.Id)));
    else r.disabled = true;
    B.append(r);
  });
  const yemin = el("p", "sn-yemin", "“" + K.yemin + "”");
  B.append(yemin);
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Görevler", "btn", () => this.Go("quest")));
};
const oku = function (c, k) {
  const B = this.body.el, veri = this.s.Data;
  this.title.text = BOLUMLER[0][0];
  this.note.text = "1. bölüm";
  for (let i = 1; i <= ZINCIR; i++) {
    const id = adimId(k, i), g = veri.Quest(id), l = SAHNE[id];
    B.append(el("h4", "hk-yer", g.Name, ...(l ? [el("span", "", BASLIK[id.slice(-3)])] : [])));
    if (!l) { B.append(el("p", "hk-anlat", g.Text)); continue; }
    for (const x of satirla(c, veri.Npc(g.TurnIn), l)) B.append(x.ad ? el("p", "hk-soz" + (x.kim === "ben" ? " ben" : ""), el("b", "", x.ad), " " + x.yazi) : el("p", "hk-anlat", x.yazi));
  }
  this.foot.Add(Btn("Geri", "btn", () => ((this.$hkOku = undefined), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())));
};
/* Menüdeki adı artık tek hikâye */
{
  const m = MENU_EK.find((x) => x[0] === "hikaye");
  if (m) (m[1] = "Hikâye"), (m[3] = (c) => bolum1(c) < ZINCIR && c.Level < 12);
}
