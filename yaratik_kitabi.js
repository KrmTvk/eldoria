// ELDORIA 3.4.0: Yaratık Kitabı ve yaratıklara özgü ganimet.
//   Her yaratığın kendi portresi, dövüşü, ganimet listesi, yaşadığı yer, nadir türü ve bir hatırası vardır.
//   Kayıt: Ek.yk = [hatırası bulunan yaratıkların DEFTER sırası]
import { yontem, sar, olay, Text, Btn, Icon, tam, oyun } from "./yenilikler.js";
import { PENCERE, KAYNAK, DEFTER, PATRONLAR, defterToplam, defterDurum } from "./yasam.js";
import { KESE, keseye } from "./gelisim.js";
import { DIYARLAR } from "./diyar.js";
import { davranisYazi } from "./davranis.js";
import { ZINDAN } from "./zindan.js";
import { AKIN } from "./akin.js";
import { YUZ, SUTUN } from "./yaratik_yuz.js";
import { NADIRLIK } from "./nitelik.js";
const { U, E, assets } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const asilAd = (id) => id.replace(/^nd_/, "");

/* ================================================================ Üretim malzemeleri: kesede durur */
const MALZEME = [
  ["yaban_postu", "Yaban Postu", "common", 14, "Kalın kışlık post. Zırhçılar astara, denizciler yelkene diker."],
  ["yirtici_disi", "Yırtıcı Dişi", "common", 18, "Kopup elinde kalmış bir diş. Kolyeye de olur, bıçağa da."],
  ["zehir_kesesi", "Zehir Kesesi", "common", 20, "Patlatmadan taşımak hüner ister. Simyacıların baş malzemesi."],
  ["kitin_plaka", "Kitin Plaka", "common", 20, "Demirden hafif, deriden sert kabuk parçası."],
  ["kemik_tozu", "Kemik Tozu", "common", 16, "Bir zamanlar biriydi. Şimdi iksirin dibinde çöken tortu."],
  ["lanetli_bez", "Lanetli Kumaş", "common", 20, "Dokusunda hâlâ bir dua okunuyor. Tersten."],
  ["golem_cekirdegi", "Golem Çekirdeği", "rare", 34, "Taşı ayakta tutan şey. Elinde ağır ağır atıyor."],
  ["kadim_recine", "Kadim Reçine", "common", 22, "Yürüyen ağaçların kanı. Donunca kehribar gibi parlar."],
  ["ruh_tozu", "Ruh Tozu", "rare", 30, "Şişenin kapağını açma. Dışarı çıkmak istiyor."],
  ["pul_parcasi", "Ejder Pulu Parçası", "rare", 36, "Kırık bir pul. Ateşe tutunca ısınmıyor."],
  ["savas_hurdasi", "Savaş Hurdası", "common", 15, "Kırık kılıç, kopuk zincir, ezik levha. Demirci hepsini eritir."],
  ["kor_ozu", "Kor Özü", "rare", 48, "Sönmeyen bir köz. Ateşli toprakların yaratıklarından çıkar."],
  ["buz_ozu", "Buz Özü", "rare", 48, "Avucunda erimeyen buz. Karlı toprakların yaratıklarından çıkar."],
  ["isik_ozu", "Işık Özü", "rare", 48, "Karanlıkta sıcak bir sarı. Güneşin değdiği toprakların yaratıklarından çıkar."],
  ["golge_kristali", "Gölge Kristali", "rare", 48, "Işığı yutar, geri vermez. Lanetli toprakların yaratıklarından çıkar."],
];
export const YARATIK_MALZEME = MALZEME.map((m) => m[0]);
/* İskeletine göre: [asıl, ikincil] */
const SOY = {
  wolf: ["yaban_postu", "yirtici_disi"], tazi: ["yirtici_disi", "yaban_postu"], boar: ["yaban_postu", "yirtici_disi"], ayi: ["yaban_postu", "yirtici_disi"], kaplan: ["yaban_postu", "yirtici_disi"], aslan: ["yaban_postu", "yirtici_disi"], golge_parsi: ["yaban_postu", "yirtici_disi"], yeti: ["yaban_postu", "yirtici_disi"], minotor: ["yaban_postu", "savas_hurdasi"],
  spider: ["zehir_kesesi", "kitin_plaka"], bocek: ["kitin_plaka", "zehir_kesesi"], akrep: ["zehir_kesesi", "kitin_plaka"], arachna: ["zehir_kesesi", "lanetli_bez"], yengec: ["kitin_plaka", "savas_hurdasi"], kertenkele: ["kitin_plaka", "pul_parcasi"],
  skeleton: ["kemik_tozu", "savas_hurdasi"], mumya: ["lanetli_bez", "kemik_tozu"], scout: ["kemik_tozu", "savas_hurdasi"], guardian: ["golem_cekirdegi", "savas_hurdasi"],
  orc: ["savas_hurdasi", "yirtici_disi"], goblin: ["savas_hurdasi", "yirtici_disi"], soldier: ["savas_hurdasi", "lanetli_bez"], captain: ["savas_hurdasi", "lanetli_bez"], warrior: ["savas_hurdasi", "lanetli_bez"], ninja: ["savas_hurdasi", "zehir_kesesi"], archer: ["savas_hurdasi", "yaban_postu"], vordak: ["kemik_tozu", "lanetli_bez"], npc_kral: ["savas_hurdasi", "ruh_tozu"],
  agac: ["kadim_recine", "ruh_tozu"], bitki: ["kadim_recine", "zehir_kesesi"], hayalet: ["ruh_tozu", "lanetli_bez"], goz: ["ruh_tozu", "kitin_plaka"], morvax: ["ruh_tozu", "lanetli_bez"], mage: ["lanetli_bez", "ruh_tozu"], shaman: ["lanetli_bez", "ruh_tozu"], ejder: ["lanetli_bez", "pul_parcasi"], kum_krali: ["lanetli_bez", "ruh_tozu"], azhur: ["ruh_tozu", "pul_parcasi"],
  dragon: ["pul_parcasi", "yirtici_disi"], ejder_insan: ["pul_parcasi", "savas_hurdasi"],
};
/* Toprağın özü */
const OZ = { ayaz: "buz_ozu", buz: "buz_ozu", gunes: null, tac: "isik_ozu", col: "isik_ozu", kizil: "kor_ozu", taht: "kor_ozu", kor: "kor_ozu", yayla: "kor_ozu", lanet: "golge_kristali", kuf: "golge_kristali", harabe: "golge_kristali", gok: "golge_kristali", batak: "golge_kristali" };
/* Türe göre [asıl olasılık, en az, en çok, ikincil olasılık, en az, en çok, öz olasılığı, en az, en çok] */
const PAY = [[0.3, 1, 1, 0.12, 1, 1, 0.05, 1, 1], [0.6, 1, 2, 0.26, 1, 1, 0.12, 1, 1], [1, 2, 4, 0.7, 1, 2, 0.5, 1, 2], [1, 4, 7, 1, 2, 4, 1, 2, 3], [1, 6, 10, 1, 4, 6, 1, 3, 5]];
const YER = new Map();
for (const d of DIYARLAR) for (const m of [...d.canavar, d.dev]) if (m) YER.set(m[0], d);
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  yaz("items", [...oku("items"), ...MALZEME.map(([id, name, rarity, price, desc]) => keseye({ id, name, rarity, price, icon: id, desc }))]);
  const mon = oku("monsters");
  for (const m of mon) {
    const id = asilAd(m.id), s = SOY[(m.model ?? "").replace(/_k$/, "")], nadir = id !== m.id, d = YER.get(id);
    if (!s || !m.drops?.length || (!d && !/^(sc_|ks_)/.test(id))) continue;
    const t = m.boss ? (/^(yy_bork|bt_ana|gk_ejder|ss_nerath|km_zaruk)$/.test(id) ? 4 : 3) : /^(Elit|Seçkin)$/.test(m.title ?? "") ? 2 : m.behavior === "brute" ? 1 : 0, p = PAY[nadir ? Math.max(2, t) : t], oz = OZ[d?.id];
    const l = [{ item: s[0], chance: p[0], min: p[1], max: p[2] }, { item: s[1], chance: p[3], min: p[4], max: p[5] }, ...(oz ? [{ item: oz, chance: p[6], min: p[7], max: p[8] }] : [])];
    m.drops = [...l, ...m.drops];
  }
  yaz("monsters", mon);
  const u = assets.urls, yedek = { yaban_postu: "boar_hide", yirtici_disi: "fang", zehir_kesesi: "spirit", kitin_plaka: "ore", kemik_tozu: "skull", lanetli_bez: "scroll", golem_cekirdegi: "ore", kadim_recine: "flame", ruh_tozu: "spirit", pul_parcasi: "ejder_ozu", savas_hurdasi: "ore", kor_ozu: "flame", buz_ozu: "spirit", isik_ozu: "spirit", golge_kristali: "spirit" };
  for (const k in yedek) u["UI/Icons/" + k] ??= u["UI/Icons/" + yedek[k]];
};
KAYNAK.push([/^(yaban_postu|yirtici_disi|zehir_kesesi|kitin_plaka|kemik_tozu|lanetli_bez|golem_cekirdegi|kadim_recine|ruh_tozu|pul_parcasi|savas_hurdasi)$/, "Yaratıklar"], [/^(kor_ozu|buz_ozu|isik_ozu|golge_kristali)$/, "Bölge yaratıkları"]);

/* ================================================================ Kitabın sayfaları */
DEFTER.$zindan = DEFTER.length; // buradan sonrakiler zindan yaratıkları: daha az güç verir
for (const z of ZINDAN) for (const id of z.kadro ?? []) if (!DEFTER.includes(id)) DEFTER.push(id);
for (const z of ZINDAN) if (z.dev) PATRONLAR.add(z.dev);
for (const a of AKIN) { for (const id of a.kadro) if (id !== "ak_cekirdek" && !DEFTER.includes(id)) DEFTER.push(id); for (const id of a.dev) PATRONLAR.add(id); }
const SAYFA = [...DIYARLAR.map((d) => ({ id: d.id, ad: d.ad, l: [...d.canavar.map((m) => m[0]), d.dev?.[0]].filter(Boolean), d })), ...ZINDAN.filter((z) => z.kadro).map((z) => ({ id: "z_" + z.id, ad: z.ad, l: z.kadro, z })), ...AKIN.map((a) => ({ id: "a_" + a.id, ad: a.ad, l: a.kadro.filter((id) => id !== "ak_cekirdek"), a }))];
const HEPSI = [...new Set(SAYFA.flatMap((s) => s.l))];
const SAYFASI = new Map(SAYFA.flatMap((s) => s.l.map((id) => [id, s])));
const TURU = ["Normal", "Güçlü", "Elit", "Bölge lideri", "Boss"];
/** Belgedeki beş sınıf: normal, güçlü, elit, bölge lideri, boss */
export const sinifi = (m) => { const s = SAYFASI.get(asilAd(m.Id)); if (m.Tur === 4 || (s?.z && s.z.dev === asilAd(m.Id)) || s?.a?.dev.includes(asilAd(m.Id))) return 4; return m.Boss ? 3 : m.Tur ?? 0; };
/* Hatıra olasılığı (yüzde): Normal, Güçlü, Elit, Bölge lideri, Boss */
const HATIRA = [2, 3, 8, 20, 30];
const hatiralar = (c) => (c.Ek.yk ??= []);
const hatirasi = (c, id) => !!c.Ek.yk?.includes(DEFTER.indexOf(id));
const tamSayfa = (c) => SAYFA.filter((s) => s.l.every((id) => hatirasi(c, id))).length;
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString());
    if (Array.isArray(o.yk)) c.Ek.yk = [...new Set(o.yk.filter((n) => Number.isInteger(n) && n >= 0 && n < DEFTER.length))];
  } catch {}
  return c;
});
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), n = this.Ek.yk?.length ?? 0;
  if (n) (s.Hp = Math.trunc(s.Hp * (1 + n * 0.0005))), (s.Atk = Math.round(s.Atk * (1 + tamSayfa(this) * 0.005)));
  return s;
});
yontem(E.World, "RollLoot", function (eski, p, m) {
  eski(p, m);
  const id = asilAd(m.Def.Id), i = DEFTER.indexOf(id), c = p.C;
  if (i < 0 || m.$yavru || !SAYFASI.has(id) || hatirasi(c, id)) return;
  const k = HATIRA[sinifi(this.Data.Monster(id))] * (id !== m.Def.Id ? 5 : 1);
  if (!this.rng.Chance((window.eldoria.$hatira ?? k) / 100)) return;
  hatiralar(c).push(i);
  p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "htr", S: id, N: c.Ek.yk.length, Flag: SAYFASI.get(id).l.every((x) => hatirasi(c, x)) ? 1 : 0, OnlyFor: p.Id }));
});
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "htr") return eski(o);
  const ad = this.session.Data.Monster(o.S).Name;
  this.hud.Toast(`Yaratık Kitabı: ${ad} hatırası bulundu (${o.N}/${HEPSI.length})`, true);
  if (o.Flag) setTimeout(() => this.hud.Toast(`${SAYFASI.get(o.S).ad} sayfası tamam: saldırı kalıcı +%0,5`, true), 1700);
  this.sound.Play("quest", 0.9, 0, o.Flag ? 0.85 : 1.1);
});

/* ================================================================ Portreler: tek dosya, gerektikçe kesilir */
const ADRES = new URL("./assets/ui/yaratik.webp", import.meta.url).href, KARE = 112, no = new Map(YUZ.map((id, i) => [id, i]));
let resim = null;
const yukle = () => { if (resim) return resim; resim = new Image(); resim.crossOrigin = "anonymous"; resim.src = ADRES; return resim; };
/** Portresi hazırsa simge adı, değilse null */
export const portre = (id) => {
  id = asilAd(id);
  const i = no.get(id), ad = "UI/Icons/yz_" + id;
  if (i === undefined) return null;
  if (assets.urls[ad]) return "yz_" + id;
  const r = yukle();
  if (!r.complete || !r.naturalWidth) return null;
  const t = document.createElement("canvas");
  t.width = t.height = KARE;
  t.getContext("2d").drawImage(r, (i % SUTUN) * KARE, Math.floor(i / SUTUN) * KARE, KARE, KARE, 0, 0, KARE, KARE);
  assets.urls[ad] = t.toDataURL("image/webp", 0.92);
  return "yz_" + id;
};
const eskiYuz = window.eldoria.canavarYuz;
window.eldoria.canavarYuz = (m) => (m && portre(m.Id)) || eskiYuz(m);
yontem(E.WorldRenderer, "Begin", function (eski, ...a) { setTimeout(yukle, 9000); return eski(...a); });
/* Hedef çerçevesi: her yaratığın kendi yüzü */
yontem(E.Hud, "Target", function (eski, t, l) {
  const once = this.$hedefNo;
  eski(t, l);
  const n = t.Latest.TargetId;
  if (!n || (n === once && this.$yzNo === n) || !this.$hedefYuz) return;
  const g = l.a.find((x) => x.Snap.Id === n), m = g?.Snap.Kind === 1 ? t.Data.Monsters.a[g.Snap.Def] : null, ad = m && portre(m.Id);
  if (ad) (this.$hedefYuz.style.backgroundImage = `url(${assets.urls["UI/Icons/" + ad]})`), (this.$yzNo = n);
  else if (!m || !no.has(asilAd(m.Id))) this.$yzNo = n;
});
const kareYuz = (id, sinif) => {
  const e = el("i", sinif), i = no.get(id);
  if (i === undefined) return Icon(window.eldoria.canavarYuz(oyun().Session.Data.Monster(id)), sinif).el;
  const s = Math.ceil(YUZ.length / SUTUN);
  e.style.backgroundImage = `url("${ADRES}")`;
  e.style.backgroundSize = `${SUTUN * 100}% ${s * 100}%`;
  e.style.backgroundPosition = `${((i % SUTUN) / (SUTUN - 1)) * 100}% ${(Math.floor(i / SUTUN) / Math.max(1, s - 1)) * 100}%`;
  return e;
};

/* ================================================================ Pencereler */
const GUC = ["can", "saldırı", "savunma"], yuzde = (n, k = 1) => n.toLocaleString("tr-TR", { maximumFractionDigits: k });
PENCERE.defter = function () {
  const c = this.s.Self, D = this.s.Data, t = defterToplam(c), f = this.$yf ?? -1, gor = (id) => c.Ek.d?.[DEFTER.indexOf(id)] ?? 0;
  this.title.text = "Yaratık Kitabı";
  this.note.text = `${HEPSI.filter(gor).length}/${HEPSI.length} yaratık`;
  const B = this.body.el, n = c.Ek.yk?.length ?? 0;
  B.append(el("div", "yk-ust", el("span", "", el("b", "", `+%${yuzde(t[0] + n * 0.05)}`), " can"), el("span", "", el("b", "", `+%${yuzde(t[1] + tamSayfa(c) * 0.5)}`), " saldırı"), el("span", "", el("b", "", `+%${yuzde(t[2])}`), " savunma"), el("span", "", el("b", "", `${n}/${HEPSI.length}`), " hatıra")));
  const sec = el("div", "seg yk-seg");
  ["Hepsi", "Normal", "Güçlü", "Elit", "Lider", "Boss"].forEach((ad, i) => sec.append(Btn(ad, "seg-btn" + (i - 1 === f ? " on" : ""), () => ((this.$yf = i - 1), this.Rebuild())).el));
  B.append(sec);
  const acik = (this.$dfAcik ??= SAYFA.find((s) => s.id === window.eldoria.diyarNo?.(this.s.SelfPos))?.id ?? SAYFA[0].id);
  for (const s of SAYFA) {
    const l = s.l.filter((id) => f < 0 || sinifi(D.Monster(id)) === f);
    if (!l.length) continue;
    const ac = acik === s.id, b = Btn("", "df-bolge" + (ac ? " on" : ""), () => ((this.$dfAcik = ac ? "yok" : s.id), this.Rebuild())), h = s.l.filter((id) => hatirasi(c, id)).length;
    b.el.append(el("b", "", s.ad), el("span", "", `${s.l.filter(gor).length}/${s.l.length}${h ? ` · ${h} hatıra` : ""}`));
    this.body.Add(b);
    if (!ac) continue;
    const g = el("div", "yk-izgara");
    for (const id of l) {
      const m = D.Monster(id), k = sinifi(m), q = defterDurum(c, id), x = el("button", `yk-kart t${k}${q.n ? "" : " yeni"}`, kareYuz(id, "yk-yuz"), el("b", "", m.Name), el("span", "", s.z || s.a ? `${TURU[k]}` : `Sv ${m.Level}`), el("em", "", "★".repeat(q.k) + "☆".repeat(3 - q.k)));
      if (hatirasi(c, id)) x.append(el("u", "", ""));
      x.addEventListener("click", () => ((this.$yr = id), this.Go("yaratik")));
      g.append(x);
    }
    B.append(g);
  }
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
const ETKI = { poison: "Vuruşu zehirler", burn: "Vuruşu yakar", slow: "Vuruşu yavaşlatır" };
PENCERE.yaratik = function () {
  const id = this.$yr ?? HEPSI[0], c = this.s.Self, D = this.s.Data, m = D.Monster(id), k = sinifi(m), s = SAYFASI.get(id), q = defterDurum(c, id), B = this.body.el, nd = s.d && D.Monster("nd_" + id);
  this.title.text = m.Name;
  this.note.text = s.z || s.a ? s.ad : `Seviye ${m.Level}`;
  const bas = el("div", `yk-bas t${k}`, kareYuz(id, "yk-buyuk"));
  const y = s.d?.plan?.yer, sp = !s.z && !s.a && D.Zone.Spawns.a.find((x) => x.MonsterId === id);
  let kamp = "";
  if (sp && y) { let u = 1e9; y.forEach(([x, z], i) => { const w = Math.hypot(s.d.x + x - sp.Center.X, s.d.z + z - sp.Center.Z); if (w < u && w < 40) (u = w), (kamp = s.d.yerler?.[i] ?? ""); }); }
  bas.append(el("div", "yk-kim", el("b", "", TURU[k]), el("span", "", s.ad + (kamp ? `, ${kamp}` : "")), ...(s.z ? [el("span", "", s.z.hafta ? "Haftalık zindan" : `Zindan, seviye ${s.z.sv[0]}–${s.z.sv[1]}`), el("span", "", "Gücü zorluğa ve seviyene göre")] : s.a ? [el("span", "", `Akın, seviye ${s.a.sv}+`), el("span", "", "Gücü seviyene göre")] : [el("span", "", `Can ${this.Num(m.Hp)} · Saldırı ${this.Num(m.Atk)}`), el("span", "", `Savunma ${this.Num(m.Def)} · Deneyim ${this.Num(m.Xp)}`)])));
  B.append(bas);
  const l = [...davranisYazi(m), ETKI[m.OnHit]].filter(Boolean);
  if (s.z?.dev === id) l.unshift(s.z.ipucu);
  if (s.a?.dev.includes(id)) l.unshift(...(s.a.dev.length > 1 ? [s.a.bilgi[s.a.dev.indexOf(id)]] : s.a.bilgi));
  if (l.length) { this.body.Add(Text("Dövüşü", "section")); B.append(el("div", "yk-dovus", ...l.map((x) => el("span", "", x)))); }
  const dr = (m.Drops.a ?? m.Drops).filter((x) => D.ResolveItem(x.Item, c.Class));
  this.body.Add(Text("Ganimeti", "section"));
  const gn = el("div", "yk-ganimet"), gorulen = new Set();
  const ekle = (i, oran) => { const d = D.ResolveItem(i, c.Class); if (!d || gorulen.has(d.Id)) return; gorulen.add(d.Id); const e = el("div", "", Icon(d.Icon, "slot-icon").el, el("span", "", d.Name), el("em", "", oran)); e.style.setProperty("--renk", d.Rarity.Color); gn.append(e); };
  if (s.z) { for (const i of [...(s.z.dev === id ? ["boss_sandigi_" + s.z.sandik] : []), ...s.z.dusen]) ekle(i, s.z.dev === id ? "Zindan sonunda" : "Zindanda"); }
  else if (s.a) for (const i of ["meclis_nisani", "boss_sandigi_4", s.a.malzeme, "efsane_parcasi"]) ekle(i, "Akın sonunda");
  else for (const x of [...dr].sort((a, b) => b.Chance - a.Chance).slice(0, 12)) ekle(x.Item, "%" + yuzde(Math.min(100, x.Chance * 100)));
  B.append(gn);
  this.body.Add(Text("Senin avın", "section"));
  const e = q.esik[q.k];
  B.append(el("div", "yk-av", el("b", "", "★".repeat(q.k) + "☆".repeat(3 - q.k)), el("span", "", e ? `${q.n}/${e} av · sıradaki yıldız ${GUC[q.i % 3]} +%${yuzde(q.guc, 2)}` : `${q.n} av · bütün yıldızlar senin`)));
  B.append(el("div", "yk-av" + (hatirasi(c, id) ? " var" : ""), el("b", "", "Hatıra"), el("span", "", hatirasi(c, id) ? "Kitabında: can kalıcı +%0,05" : `Her avda %${HATIRA[k]} olasılıkla bulursun`)));
  if (nd) B.append(el("div", "yk-av", el("b", "", "Nadir"), el("span", "", `${nd.Name}: daha güçlü, ganimeti daha değerli`)));
  this.foot.Add(Btn("Kitap", "btn", () => this.Go("defter")));
  if (s.a) this.foot.Add(Btn("Akına bak", "btn primary", () => ((this.$ai = AKIN.indexOf(s.a)), this.Go("akin1"))));
  if (s.z) this.foot.Add(Btn("Zindana bak", "btn primary", () => ((this.$zi = ZINDAN.indexOf(s.z)), (this.$zz = 0), this.Go("zindan1"))));
  else if (sp) { const acik = c.Level >= (s.d.ac ?? 1); const b = Btn(acik ? "Yanına git" : `${s.d.ac}. seviyede`, "btn primary", () => { const b = this.s.SelfPos, z = D.Zone.Spawns.a.filter((x) => x.MonsterId === id).sort((p, r) => Math.hypot(p.Center.X - b.X, p.Center.Z - b.Z) - Math.hypot(r.Center.X - b.X, r.Center.Z - b.Z))[0]; oyun().$yereGit(z.Center.X, z.Center.Z); }); b.SetEnabled(acik); this.foot.Add(b); }
};
/* Kesede malzemeler */
const eskiKese = PENCERE.kese;
PENCERE.kese = function () {
  const once = this.body.el.childElementCount;
  eskiKese.call(this);
  const c = this.s.Self, l = YARATIK_MALZEME.filter((id) => c.CountOf(id));
  if (!l.length) return;
  [...this.body.el.children].find((x) => /^Kesen boş/.test(x.textContent))?.remove();
  this.body.Add(Text("Yaratık malzemeleri", "section"));
  for (const id of l) { const d = this.s.Data.Item(id), n = c.CountOf(id); this.body.Add(this.Row(d, `${d.Name} ×${n}`, d.Desc, Btn(`Sat (${Math.max(1, Math.floor(d.Price * 0.35))})`, "btn small", () => this.s.Request("kst", 0, Math.min(n, 10), id)))); }
};
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.yk-ust{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:0 0 8px;text-align:center;font-size:12px;color:#b9ab95}
.yk-ust b{display:block;color:#ffd98a;font:400 16px/19px 'AlegreyaSans-ExtraBold',sans-serif}
.yk-seg{margin:0 0 8px}.yk-seg .seg-btn{padding:0 2px;font-size:13px;min-width:0}
.yk-izgara{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:6px 0 10px}
.yk-kart{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;padding:0 3px 5px;background:#171115;border:0;box-shadow:inset 0 0 0 1px var(--cr,#4a3626);color:#e9dcc6;text-align:center;font-family:inherit}
.yk-kart .yk-yuz{display:block;width:calc(100% + 6px);aspect-ratio:1;margin:0 -3px 4px;background-repeat:no-repeat;box-shadow:inset 0 0 0 1px var(--cr,#4a3626),inset 0 -14px 16px -10px #000}
.yk-kart b{font:400 13.5px/15px 'AlegreyaSans-ExtraBold',sans-serif;min-height:30px;display:flex;align-items:center}
.yk-kart span{font-size:12px;line-height:14px;color:#b9ab95}.yk-kart em{font-style:normal;font-size:12px;line-height:14px;color:#ffcf5a;letter-spacing:1px}
.yk-kart.yeni .yk-yuz{filter:grayscale(.85) brightness(.55)}.yk-kart.yeni b{color:#a5988a}
.yk-kart u{position:absolute;right:4px;top:4px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#fff2c0,#e8a63a 46%,#7a4a10);box-shadow:0 0 0 1px #2a1808,0 0 7px #ffb84a99}
.t1{--cr:#7a6a4a}.t2{--cr:#7e54b8}.t3{--cr:#c8862e}.t4{--cr:#c23a2a}
.yk-bas{display:flex;gap:11px;align-items:stretch;margin:0 0 4px}
.yk-bas .yk-buyuk{flex:0 0 132px;height:132px;background-repeat:no-repeat;box-shadow:0 0 0 1px #000,0 0 0 2px var(--cr,#8a6334)}
.yk-kim{display:flex;flex-direction:column;justify-content:center;gap:4px;min-width:0;font-size:14px;line-height:17px;color:#cdbda6}
.yk-kim b{align-self:flex-start;padding:2px 9px;background:var(--cr,#6a4c2a);color:#fff3dc;font:400 13px/17px 'AlegreyaSans-ExtraBold',sans-serif}
.yk-dovus{display:flex;flex-direction:column;gap:4px}.yk-dovus span{padding:5px 10px;background:#1a1317;box-shadow:inset 3px 0 0 #a4412a;color:#ecdfc9;font-size:14px;line-height:18px}
.yk-ganimet{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.yk-ganimet>div{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 3px 5px;background:#171115;box-shadow:inset 0 0 0 1px #3a2a20;text-align:center;font-size:11.5px;line-height:13px;color:var(--renk,#e6d6bb)}
.yk-ganimet .slot-icon{width:40px;height:40px;position:static}.yk-ganimet em{font-style:normal;color:#b9ab95;margin-top:auto}
.yk-av{display:flex;gap:10px;align-items:center;padding:6px 10px;margin:0 0 4px;background:#171115;box-shadow:inset 0 0 0 1px #3a2a20;font-size:14px;line-height:17px;color:#cdbda6}
.yk-av b{flex:0 0 58px;color:#ffcf5a;font:400 14px/17px 'AlegreyaSans-ExtraBold',sans-serif}.yk-av span{flex:1;min-width:0;white-space:normal}.yk-av.var{box-shadow:inset 0 0 0 1px #8a6326}
@media (orientation:landscape){.yk-izgara{grid-template-columns:repeat(6,minmax(0,1fr))}.yk-ganimet{grid-template-columns:repeat(6,minmax(0,1fr))}}` }));
window.eldoria.kitap = { HEPSI, SAYFA, sinifi, portre };
