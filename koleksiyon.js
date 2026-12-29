// ELDORIA 3.6.0: nadir eşya koleksiyonları, başarım dalları ve bu sürümün başarımları.
//   Koleksiyondaki bir eşyayı bir kez elde etmek yeter; harcasan da işareti kalır. Yarısı ve tamamı küçük birer güç açar.
//   Kayıt: Ek.kx = [bulunan eşya bitleri, 30'ar] (eski kayıtlarda "kl" kale verisiydi, o yüzden kx)
import { yontem, sar, olay, tam, Text, Btn, Icon, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK } from "./yasam.js";
import { BASARIM, KALKAN, alindi, hazir } from "./unvan.js";
import { gucYaz } from "./set.js";
import { bolumBitti } from "./gorev.js";
import { KARAR } from "./bolum7.js";
import { yolUnvan } from "./gorev_pano.js";
import { karakterNo } from "./yol.js";
import { SEZON } from "./sezon.js";
import { ittifak } from "./ittifak.js";
import { el } from "./cuzdan.js";
const { U, E } = window.eldoria;

/* ================================================================ Koleksiyonlar: [ad, söz, eşyalar, yarısının gücü, tamamının gücü] · sıra ve eşyalar yalnız sona eklenir */
const uye = (n, i) => (c) => ((c.Ek[n]?.[0] ?? 0) >> i) & 1;
export const KOLEKSIYON = [
  ["Sahipsiz Yadigârlar", "Yedi eşya, yedi eski sahip. Hiçbiri kendi isteğiyle vermedi.", ["oz_kurtbasi", "oz_golge", "oz_tasdev", "oz_golem", "oz_sovalye", "oz_muhafiz", "oz_avci"], { Pat: 2 }, { Pat: 3 }],
  ["Zindan Hatıraları", "Her kapının ardından bir avuç getirdin.", ["ay_tasi", "orumcek_ipegi", "zehir_agzi", "run_parcasi", "kadim_metal", "ejderha_pulu", "golge_ozu", "zaman_kumu", "muhur_parcasi", "kalp_kristali"], { Yar: 2 }, { Yar: 3 }],
  ["Devlerin Ardından", "Dünya bossları giderken arkalarında bir şey bırakır.", ["sis_ozu", "karanlik_plaka", "ates_kristali", "hukumdar_muhru", "ejder_ozu"], { Hp: 1 }, { Hp: 2 }],
  ["Başka Derilerde", "Yedi küre, yedi ayrı bakış. Aynada hâlâ sensin.", ["kure_kurt", "kure_domuz", "kure_orumcek", "kure_iskelet", "kure_ork", "kure_golem", "kure_ejder"], { CritPower: 4 }, { Crit: 1 }],
  ["Göğün Dizginleri", "Binmeden önce anlaşmak gerekir. Bunlar anlaşmanın kanıtı.", [["kuzgun_tuyu", uye("n", 1)], ["kartal_tuyu", uye("n", 2)], ["anka_tuyu", uye("n", 3)], ["ejder_pulu", uye("n", 4)], ["akrep_dizgini", uye("n", 5)]], { Dodge: 1 }, { Cool: 2 }],
  ["Küçük Dostlar", "Dört tılsım, dört ayak izi. Biri uçuyor, onun izi yok.", [["tilki_tilsimi", uye("y", 1)], ["baykus_tilsimi", uye("y", 2)], ["kurt_tilsimi", uye("y", 3)], ["ejder_tilsimi", uye("y", 4)]], { Xp: 2 }, { Xp: 2, Altin: 2 }],
  ["Derin Sular", "Bunları tutmadın, ikna ettin.", ["altin_koi", "bl_orkinos", "bl_kilic", "mavi_ruh", "ates_baligi", "bl_kopek", "kadim_ejder", "bl_derya"], { Altin: 3 }, { Altin: 4 }],
  ["Toprağın Altı", "En değerli şeyler en az ışık görenler.", ["cevher_altin", "cevher_ay", "cevher_kor", "cevher_ejder", "ot_gumus", "ot_kor", "ot_golge", "ot_ejder"], { Def: 1 }, { Def: 2 }],
  ["Efsane Dolabı", "Her birinin adı var. Artık seninkini de biliyorlar.", ["ef_migfer", "ef_zirh", "ef_yuzuk", "ef_halka", "ef_eldiven", "ef_pantolon", "ef_cizme", "ef_kolye", "ef_kupe"], { Atk: 1 }, { Atk: 1, Zirh: 1 }],
];
const DUZ = KOLEKSIYON.flatMap((k, i) => k[2].map((x, j) => ({ id: Array.isArray(x) ? x[0] : x, f: Array.isArray(x) ? x[1] : null, k: i, j })));
const YER = new Map(DUZ.map((x, i) => [x.id, i]));
const SOZCUK = Math.ceil(DUZ.length / 30);
const var_ = (c, i) => ((c.Ek.kx?.[Math.floor(i / 30)] ?? 0) >> i % 30) & 1;
export const kolSay = (c, k) => DUZ.reduce((n, x, i) => n + (x.k === k && var_(c, i) ? 1 : 0), 0);
const yari = (k) => Math.ceil(KOLEKSIYON[k][2].length / 2);
export const kolBiten = (c) => KOLEKSIYON.filter((k, i) => kolSay(c, i) >= k[2].length).length;
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try { const o = JSON.parse(ham.ToString()).kx; if (Array.isArray(o)) c.Ek.kx = Array.from({ length: SOZCUK }, (_, i) => tam(o[i], 0, 2 ** 30 - 1)); } catch {}
  return c;
});
(window.eldoria.$ekGuc ??= []).push((c) => {
  if (!c.Ek.kx) return null;
  const t = {};
  let v = false;
  KOLEKSIYON.forEach((k, i) => { const n = kolSay(c, i); for (const g of [n >= yari(i) && k[3], n >= k[2].length && k[4]]) if (g) { v = true; for (const x in g) t[x] = (t[x] ?? 0) + g[x]; } });
  return v ? t : null;
});
const kok = (d) => d?.Kok ?? d?.Id;
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 40 !== 17) return;
  const c = p.C, l = (c.Ek.kx ??= Array(SOZCUK).fill(0));
  let yeni = -1;
  const isle = (i) => { if (i === undefined || var_(c, i)) return; l[Math.floor(i / 30)] |= 1 << i % 30; yeni = i; };
  for (const s of c.Equip) if (s) isle(YER.get(kok(s.Def)));
  for (const s of c.Bag) if (s) isle(YER.get(kok(s.Def)));
  DUZ.forEach((x, i) => { if (!var_(c, i) && ((x.f && x.f(c)) || c.CountOf(x.id) > 0)) isle(i); });
  if (yeni < 0) return;
  const x = DUZ[yeni], n = kolSay(c, x.k), top = KOLEKSIYON[x.k][2].length;
  if (n >= yari(x.k)) p.RefreshStats();
  /* Eski kayıtta birikmiş olanlar ilk açılışta sessizce yazılır */
  if (this.Time - (p.$klBas ??= this.Time) > 3) this.Emit(olay({ T: "klk2", N: yeni, Flag: n === top ? 2 : n === yari(x.k) ? 1 : 0, S: x.id, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  p.Touch();
});
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "klk2");
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "klk2") return eski(o);
  const x = DUZ[o.N], k = KOLEKSIYON[x.k], c = this.session.Self;
  if (o.Flag === 2) return void (this.hud.Banner(k[0], "Koleksiyon tamamlandı", 3), this.sound.Play("levelup", 0.9, 0, 1.1), this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(0.7, 0.85, 1)));
  this.hud.Toast(o.Flag ? `${k[0]}: yarısı tamam, ${gucYaz(k[3])}` : `Koleksiyona yazıldı: ${this.session.Data.Item(x.id)?.Name ?? ""} (${kolSay(c, x.k)}/${k[2].length})`, true);
});
PENCERE.koleksiyon = function () {
  const c = this.s.Self, D = this.s.Data, B = this.body.el;
  this.title.text = "Koleksiyonlar";
  this.note.text = `${DUZ.filter((_, i) => var_(c, i)).length}/${DUZ.length} eşya`;
  this.body.Add(Text("Bir kez elde ettiğin eşya buraya yazılır, harcasan da silinmez.", "text muted"));
  KOLEKSIYON.forEach(([ad, soz, l, g1, g2], k) => {
    const n = kolSay(c, k), y = yari(k), izgara = el("div", "kol-izgara");
    l.forEach((x) => {
      const id = Array.isArray(x) ? x[0] : x, d = D.Item(id), al = var_(c, YER.get(id)), b = el("button", "kol-goz" + (al ? "" : " yok"), Icon(d?.Icon ?? "chest", "kol-ikon").el);
      b.type = "button";
      b.addEventListener("click", () => oyun().Hud.Toast(al ? d.Name : `${d.Name}: henüz bulmadın`, !!al));
      izgara.append(b);
    });
    B.append(el("div", "kol-kutu" + (n >= l.length ? " tam" : ""), el("div", "kol-bas", el("b", "", ad), el("em", "", `${n}/${l.length}`)), el("span", "kol-soz", soz), izgara, el("div", "kol-guc", el("i", n >= y ? "ok" : "", `${y} eşya: ${gucYaz(g1)}`), el("i", n >= l.length ? "ok" : "", `Tamamı: ${gucYaz(g2)}`))));
  });
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Başarımlar", "btn", () => this.Go("basarim")));
};
MENU_EK.push(["koleksiyon", "Koleksiyon", "koleksiyon"]);
(window.eldoria.$profilEk ??= []).push((P, c, st) => st("Koleksiyon", `${DUZ.filter((_, i) => var_(c, i)).length}/${DUZ.length} eşya`));

/* ================================================================ Bu sürümün başarımları (listenin sonuna) */
const nobet = (c) => (c.Ek.is?.[2] ?? 0) + (c.Ek.is?.[3] ?? 0);
BASARIM.push(
  ["Kalbin Taşıyıcısı", "Hikâyenin yedi bölümünü bitir", "kalp_kristali", (c) => (bolumBitti(c, 7) ? 1 : 0), 1, 200000, 40, "Kalbin Taşıyıcısı"],
  ...KARAR.map((k, i) => ["Kalbin Kararı: " + k[1], "Kalbin nerede atacağına karar ver", "kalp_kristali", (c) => (c.Ek.kh === i + 1 ? 1 : 0), 1, 50000, 20, k[4]]),
  ["Ocak Bekçisi", "10 istila ya da sınır savunmasını kazan", "savunma", nobet, 10, 12000, 10, "Ocak Bekçisi"],
  ["Söndürmeyen", "40 istila ya da sınır savunmasını kazan", "istila", nobet, 40, 60000, 25, "Ateşi Söndürmeyen"],
  ["Kapısı Açık", "Kendi evini al", "ev", (c) => c.Ek.kn?.s ?? 0, 1, 5000, 6, "Ev Sahibi"],
  ["Konak Sahibi", "Evini Konak yap", "ev", (c) => c.Ek.kn?.s ?? 0, 3, 100000, 25, "Konak Beyi"],
  ["Dost Meclisi", "10 arkadaş edin", "arkadas", (c) => c.Ek.ar?.d.length ?? 0, 10, 4000, 5, "Dost Canlısı"],
  ["Sözünde Duran", "Loncanla iki ittifak kur", "ittifak", (c) => ittifak(c).length, 2, 15000, 10, "Elçi"],
  ["Meraklı Koleksiyoncu", "Üç koleksiyonu tamamla", "koleksiyon", kolBiten, 3, 30000, 18, "Koleksiyoncu"],
  ["Müze Bekçisi", "Dokuz koleksiyonun hepsini tamamla", "koleksiyon", kolBiten, 9, 250000, 50, "Müze Bekçisi"],
  ["Krallığın Yüzü", "Krallık itibarında en yüksek basamağa ulaş", "pano", (c) => c.Ek.gp?.i[1] ?? 0, 5, 80000, 25, "Krallığın Yüzü"],
  ...Object.entries(yolUnvan).map(([no, u]) => [u, "Karakterinin altı adımlık yolunu bitir", "scroll", (c) => (karakterNo(c.Class.Id) === no && (c.Ek.gp?.y[0] ?? 0) >= 6 ? 1 : 0), 1, 60000, 25, u]),
  ...SEZON.map((s, i) => [`Sezon: ${s[0]}`, "Bu sezonun 30. basamağının ödülünü al", "sezon", (c) => ((c.Ek.sz?.u ?? 0) >> i) & 1, 1, 20000, 15, s[4]]),
);
/* Seçilmeyen kararlar, başka karakterlerin yolları ve geçmiş sezonlar listede görünmez */
for (const b of [...KARAR.map((k) => "Kalbin Kararı: " + k[1]), ...Object.values(yolUnvan), ...SEZON.map((s) => `Sezon: ${s[0]}`)]) KALKAN.add(b);

/* ================================================================ Başarım dalları */
const DAL = [["hepsi", "Hepsi"], ["pve", "PVE"], ["pvp", "PVP"], ["zindan", "Zindan"], ["boss", "Boss"], ["kesif", "Keşif"], ["meslek", "Meslek"], ["hikaye", "Hikâye"], ["dost", "Topluluk"]];
const S = (d, l) => l.split("|").map((x) => [x, d]);
const DALI = new Map([
  ...S("pvp", "Meydan Okuyan|Altın Kılıç|Arena Efsanesi|Köprüyü Tutan|Ovanın Adı|Taş Fatihi|Sınır Gazisi|Savaş Kurdu|Sınırın Adı|Krallık Şampiyonu|Sancak Diken|Hisar Fatihi|Sancak Bekçisi"),
  ...S("zindan", "Ağ Yırtan|Ejder Avcısı|Kulenin Yarısı|Kulenin Tepesi|Ayakta Kalan|Beş Kapı|Lahit Kıran|Zorun Ustası|Sekiz Kapı|Usta İşi|Meclisi Dağıtan|Dağı Uyutan"),
  ...S("boss", "Büyük Av|Dev Deviren|Ateşi Susturan|Gölgeyi Yaran|Mührü Kapatan|Zincirleri Tutan"),
  ...S("kesif", "Fırtınayı Aşan|Göklerin Hâkimi|Meraklı|Göğe Çıkan|Ejder Binicisi|Yaratık Bilgini|Meraklı Koleksiyoncu|Müze Bekçisi"),
  ...S("hikaye", "Yeni Bir Miras|Savaşın Tanığı|Kendi Hikâyen|Üç Kuş, Tek Yuva|İki Krallığın Mirası|Kalbin Taşıyıcısı"), ...KARAR.map((k) => ["Kalbin Kararı: " + k[1], "hikaye"]), ...Object.values(yolUnvan).map((u) => [u, "hikaye"]),
  ...S("dost", "Sancaktar|Söz Sahibi|Gönül Eri|İlk Dost|Kalabalık Aile|Kapısı Açık|Konak Sahibi|Dost Meclisi|Sözünde Duran|Dolu Dolap|Krallığın Yüzü"), ...SEZON.map((s) => [`Sezon: ${s[0]}`, "dost"]),
  ...S("meslek", "Sabırlı Olta|Göllerin Efendisi|Damar Damar|Simyacı"),
]);
const MESLEK_IKON = /^(olta|kazma|orak|simya|ors|bl_|yemek|iksir|gemi|pusula|dn_|ocak|kolye|zirh|k\d\d_|cevher|ot_|altin_koi|bt_)/;
export const dali = (b) => DALI.get(b[0]) ?? (MESLEK_IKON.test(b[2]) && b[2] !== "ors" ? (/^(gemi|pusula|dn_)/.test(b[2]) ? "kesif" : "meslek") : "pve");
const eskiBasarim = PENCERE.basarim;
PENCERE.basarim = function () {
  eskiBasarim.call(this);
  const B = this.body.el, bas = [...B.querySelectorAll(":scope > .section")][1], sec = (this.$basD ??= "hepsi"), c = this.s.Self;
  if (!bas) return;
  const satir = [...B.querySelectorAll(":scope > .item-row")], ada = new Map(BASARIM.map((b, i) => [b[0], [b, i]])), serit = el("div", "pn-serit bs-serit");
  const goster = () => { for (const r of satir) { const x = ada.get(r.querySelector(".item-row-title")?.textContent); r.style.display = !x || this.$basD === "hepsi" || dali(x[0]) === this.$basD ? "" : "none"; } [...serit.children].forEach((b, i) => b.classList.toggle("on", DAL[i][0] === this.$basD)); };
  for (const [id, ad] of DAL) {
    const l = satir.map((r) => ada.get(r.querySelector(".item-row-title")?.textContent)).filter((x) => x && (id === "hepsi" || dali(x[0]) === id)), b = el("button", "pn-cip", `${ad} ${l.filter((x) => alindi(c, x[1])).length}/${l.length}`);
    b.type = "button";
    if (l.some((x) => hazir(c, x[1]))) b.append(el("i", "bs-nokta"));
    b.addEventListener("click", () => ((this.$basD = id), this.Clicked?.(), goster()));
    serit.append(b);
  }
  bas.after(serit);
  goster();
  this.foot.Add(Btn("Koleksiyon", "btn", () => this.Go("koleksiyon")));
};
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.kol-kutu { padding: 10px 11px; margin: 0 0 8px; border: 1px solid #4c3823; background: linear-gradient(100deg, #221814d9, #120d0ed9); } .kol-kutu.tam { border-color: #d9a94e; } .kol-bas { display: flex; justify-content: space-between; align-items: baseline; } .kol-bas b { font: 18px/1.2 'Cinzel-Bold'; color: #ffe2ab; } .kol-bas em { font: normal 15px 'AlegreyaSans-ExtraBold'; color: #ffcf6a; }
.kol-soz { display: block; margin: 1px 0 7px; font: 14.5px/1.3 'AlegreyaSans-Medium'; color: #bdae95; } .kol-izgara { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; } .landscape .kol-izgara { grid-template-columns: repeat(12, 1fr); }
.kol-goz { position: relative; aspect-ratio: 1; padding: 0; border: 1px solid #7a5a34; background: #171113; } .kol-goz.yok { border-color: #332a24; } .kol-goz.yok .kol-ikon { filter: grayscale(1) brightness(.42); } .kol-ikon.kol-ikon { position: absolute; inset: 9%; width: auto; height: auto; margin: 0; }
.kol-guc { display: flex; flex-wrap: wrap; gap: 2px 14px; margin-top: 7px; } .kol-guc i { font: normal 14.5px 'AlegreyaSans-ExtraBold'; color: #857766; } .kol-guc i.ok { color: #9fdc7c; }
.bs-serit { margin-top: 2px; } .bs-serit .pn-cip { position: relative; } .bs-nokta { position: absolute; right: 3px; top: 3px; width: 8px; height: 8px; border-radius: 50%; background: #d8402a; box-shadow: 0 0 0 1px #000; }
` }));
