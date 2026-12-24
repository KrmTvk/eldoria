// ELDORIA 1.18.0: eşya nitelikleri ve yeni kademeler. Aynı eşya Sıradan, Nadir ya da Destansı düşer; niteliği arttıkça değerleri yükselir.
// Efsanevi eşya yalnız en üst seviyenin (100) eşyasıdır: bulunur, saklanır, en üst seviyede kuşanılır.
import { sar, yontem, V, olay, Text, Btn, KOMUT, TOZ, AYAR, oyun, tam, kademe, yeniKademe } from "./yenilikler.js";
import { KAYNAK } from "./yasam.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;

/* ---------- Nitelikler ---------- */
export const NITELIK = [
  { no: 0, ek: "", k: 1, kr: 1, fiyat: 1 },
  { no: 1, ek: "~n", k: 1.14, kr: 1.15, fiyat: 2.2 },
  { no: 2, ek: "~d", k: 1.3, kr: 1.3, fiyat: 5 },
];
/* Şanslar: [sıradan, nadir, destansı]. Efsanevi ayrı zardır. */
const SANS = { av: [70, 25, 5], patron: [22, 48, 30], olay: [42, 43, 15], pazar: [52, 37, 11] };
export const EFSANE_SV = 70; // bu seviyeden küçük yaratık efsanevi düşürmez
const EFSANE_SANS = { av: 0.0004, patron: 0.035 };

/* ---------- Yeni kademeler: [seviye, kimlik, takım adı, silah, miğfer, zırh ve yüzük sözü] ---------- */
export const KADEME = [
  [30, "k30", "Kızılçelik", "Kanlı Sınır'ın demiri kırmızı akar. Su verilirken buhar yerine pas kokar.", "İçinde eski sahibinin saç teli kalmış.", "Üç kez delinmiş, üç kez dövülmüş.", "Parmağı sıkar, nabzını dinler gibi."],
  [40, "k40", "Zehirdamar", "Damarlarında yeşil bir şey yürüyor. Yalama.", "Takınca ormanın sesi yaklaşır.", "Mantar kokusu çıkmıyor, alışıyorsun.", "Taşın içindeki böcek ölü. Büyük ihtimalle."],
  [50, "k50", "Tuzkıran", "Tuz her demiri yer. Bunu yiyememiş.", "Gözlüğü camdan değil, tuzdan yontulmuş.", "Beyaz lekeler ter değil.", "Dile değince üç gün su içilir."],
  [60, "k60", "Ayaz", "Kınından çıkınca nefesin görünür.", "Buzdan sanırsın, buz ondan çekinir.", "Giyen üşümez, yanındakiler üşür.", "Parmağından çıkarmak için ateş gerekir."],
  [70, "k70", "Tutulma", "Gölgesi kendinden önce vurur.", "Gün ortasında yıldız gösterir.", "Işığı içine çeker, geri vermez.", "İçindeki halka hiç kapanmadı."],
  [80, "k80", "Hükümdar", "İki krallık da sahip çıktı. Hiçbirinin değil.", "Baş eğmeyenler için dökülmüş.", "Omuzları bir ordu taşımış.", "Mührü basılan söz geri alınmaz."],
  [90, "k90", "Kadim", "Bilginler dövdü, adını yazmadı.", "İçinden bakınca dünya bir an eskir.", "Mühür tutmuş, seni de tutar.", "Taşı ısınınca Yarık yakındır."],
];
/* Takım adından sonra gelen söz: Kızılçelik Kılıç, ötekilerde Zehirdamar Kılıcı */
const IYELIK = { Kılıç: "Kılıcı", Hançerler: "Hançerleri", Değnek: "Değneği", Asa: "Asası", Yay: "Yayı", Arbalet: "Arbaleti", Miğfer: "Miğferi", Zırh: "Zırhı", Yüzük: "Yüzüğü", Eldiven: "Eldiveni", Çizme: "Çizmesi", Kolye: "Kolyesi", Küpe: "Küpesi" };
const YENI_AD = ["Eldiven", "Çizme", "Kolye", "Küpe"];
/* Yeni parçaların sözü: eldiven, çizme, kolye, küpe */
const YENI_SOZ = {
  30: ["Tuttuğunu bırakmaz, pas tutar.", "Siperin çamuru çıkmıyor.", "Nabzınla aynı anda atar.", "Kılıç sesini önceden duyurur."],
  40: ["Dikenleri içeriye değil. Genelde.", "Kökler bu çizmeye yol verir.", "Yaprağı hâlâ büyüyor.", "Fısıltıyı yarıya indirir."],
  50: ["Avucunda tuz eksik olmaz.", "Kumda iz bırakmaz, tuzda bırakır.", "Denizi olmayan bir denizden.", "İçinde küçük bir dalga sesi var."],
  60: ["Ateşi tutar, ateş üşür.", "Buzda kaymaz, buz kayar.", "Boynuna değdiği yer hissizleşir.", "Kar yağacağını bir gün önceden söyler."],
  70: ["Gölgeyi bileğinden yakalar.", "Gündüz yürüsen de gece adımı atar.", "İçindeki halka sana bakar.", "Takınca kendi sesin geç gelir."],
  80: ["İki kral bu elle barıştı.", "Önünde diz çöken çizmeyi görür.", "Tacı olmayan da hükmeder.", "Yalanı duyunca ağırlaşır."],
  90: ["Parmak uçlarında eski bir yazı parlar.", "Yarığın kenarında kaymaz.", "Adını unutanı ısıtır.", "Sessizliği duyar."],
};
/* İlk yirmi seviyenin parçaları: [seviye, kimlik, fiyat, [ad, söz] x4] */
const ILK = [
  [4, "k04", 60, ["Deri Eldiven", "İçinde iki parmaklık fazladan yer var."], ["Deri Çizme", "Sol teki daha çok yürümüş."], ["Diş Kolye", "Kimin dişi olduğunu satan da bilmiyor."], ["Bakır Küpe", "Yağmurda kulağı yeşile boyar."]],
  [9, "k09", 380, ["Şövalye Eldiveni", "El sıkışırken çıkarılır."], ["Şövalye Çizmesi", "Geldiğini herkes duyar."], ["Gümüş Kolye", "Arkasında silinmiş bir isim var."], ["Gümüş Küpe", "Rüzgârda ince bir ses çıkarır."]],
  [14, "k14", 1250, ["Ejder Eldiveni", "Parmak uçları hep ılık."], ["Ejder Çizmesi", "Kora basar, iz bırakmaz."], ["Ejder Dişi Kolye", "İki diş, tek ısırık."], ["Kor Küpe", "Yanan kulağın değil, taş."]],
  [19, "k19", 4000, ["Gök Eldiveni", "Bulutun altını yoklamak için."], ["Gök Çizmesi", "Merdiveni yarıya indirir."], ["Gök Kolyesi", "Ay her gece bir kez içine bakar."], ["Gök Küpesi", "Yüksekte uğuldamaz."]],
];
const SILAH = [
  ["warrior", "Kılıç", "sword", 1, { def: 0.55 }, 0.07],
  ["ninja", "Hançerler", "dagger", 0.98, {}, 0.13],
  ["shaman", "Değnek", "staff", 1, { hp: 3, mp: 4 }, 0.05],
  ["mage", "Asa", "staff", 1.06, { mp: 4.5 }, 0.08],
  ["archer", "Yay", "bow", 1, {}, 0.11],
  ["raven", "Arbalet", "raven_1", 0.98, {}, 0.12],
];
/* Efsaneviler: hepsi 100. seviye, her birinin adı ve sahibi var */
const EFSANE = [
  ["ef_warrior", "Alazan", "Kırk kişinin en önünde taşınan kılıç. Kırk birinci sen oldun."],
  ["ef_ninja", "Gecenin İki Dişi", "Biri sessizlik için, öteki sessizliği bozanlar için."],
  ["ef_shaman", "Ulu Kayının Dalı", "Dikersen tutar. Vurursan unutmaz."],
  ["ef_mage", "Uyumayan Göz", "Sen kapatınca o bakmaya devam eder."],
  ["ef_archer", "Yedi Kirişli Yay", "Altısı gevşek görünür. Yedincisini duyan olmadı."],
  ["ef_raven", "Son Kuzgun", "Kundağında tek tüy var. Düşerse gece de düşer derler."],
  ["ef_migfer", "Boynuzlu Taç", "Takan son üç kişi kral oldu. Kısa sürdü."],
  ["ef_zirh", "Kırkların Zırhı", "Kırk ayrı zırhtan kalan kırk parça."],
  ["ef_yuzuk", "Kağan Mührü", "Bastığı yerde söz biter."],
  ["ef_eldiven", "Fırtına Pençesi", "Şimşeği tutmak için yapıldı. Bir kere tuttu."],
  ["ef_cizme", "Yedi Fersah", "Altı fersah yürürsün, yedincisi bedava."],
  ["ef_kolye", "Güneşin Gözyaşı", "Güneş bir kere ağladı. Soğuması bin yıl sürdü."],
  ["ef_kupe", "Kartal Çığlığı", "Takan, düşmanını görmeden duyar."],
];
export const EFSANE_ID = EFSANE.map((x) => x[0]);
const olcu = (s) => s * (1 + 0.002 * (s - 20));
const yeniler = (o, k) => {
  const y = (n) => Math.max(1, Math.round(n));
  return {
    eldiven: { icon: "armor", atk: y(0.55 * o), def: y(0.55 * o), crit: +(0.02 * k).toFixed(3) },
    cizme: { icon: "armor", def: y(0.8 * o), hp: y(4.2 * o) },
    kolye: { icon: "ring", atk: y(0.35 * o), hp: y(5.5 * o), mp: y(3 * o) },
    kupe: { icon: "ring", atk: y(0.7 * o), crit: +(0.04 * k).toFixed(3) },
  };
};
const parcalar = (s) => {
  const o = olcu(s), y = Math.round;
  return {
    silah: SILAH.map(([cls, , icon, k, ek, crit]) => ({ cls, icon, atk: y(2.4 * o * k), crit, ...Object.fromEntries(Object.entries(ek).map(([a, b]) => [a, y(b * o)])) })),
    migfer: { icon: "helm", def: y(1.12 * o), hp: y(7.6 * o), crit: 0.03 },
    zirh: { icon: "armor", def: y(1.92 * o), hp: y(12.8 * o) },
    yuzuk: { icon: "ring", atk: y(1.42 * o), def: y(0.66 * o), hp: y(9.6 * o), mp: y(4 * o), crit: 0.09 },
    ...yeniler(o, s < 20 ? s / 20 : 1),
  };
};
/* 1.19.0: dört yeni yuva. 4 ve 5 numara iksirle malzemenindir */
Object.assign(E.ItemType, { Gloves: 6, Boots: 7, Necklace: 8, Earring: 9 });
Object.defineProperty(E.ItemDef.prototype, "IsEquipment", { get() { return this.Type <= 3 || this.Type >= 6; }, configurable: true });
Object.assign(E.Panels.SlotNames, { 6: "Eldiven", 7: "Çizme", 8: "Kolye", 9: "Küpe" });
E.Panels.SlotSira = [0, 1, 2, 3, 6, 7, 8, 9];
sar(E.Panels, "TypeName", (eski, t) => ({ 6: "eldiven", 7: "çizme", 8: "kolye", 9: "küpe" })[t.Type] ?? eski(t));
const TIP = ["weapon", "helm", "armor", "ring", "gloves", "boots", "necklace", "earring"];
const YENI = ["eldiven", "cizme", "kolye", "kupe"];

/** Eski sistemdeki rengi: kayıttaki eşyalar ve sabit ödüller buna göre nitelik alır */
export const ESKI = {};
const varyant = new Map();
/** def'in no'uncu nitelikteki hâli (0-2). Şeref eşyası ve malzeme değişmez. */
export const nitelikli = (veri, def, no) => {
  const kok = def?.Kok ? veri.Items.get_Item(def.Kok) : def, n = NITELIK[no];
  if (!kok?.IsEquipment || kok.Honor || kok.Efsane || !n || !no) return kok;
  const id = kok.Id + n.ek;
  let v = varyant.get(id);
  if (!v) {
    const b = (x) => Math.round(x * n.k);
    v = Object.assign(Object.create(Object.getPrototypeOf(kok)), kok, { Id: id, Kok: kok.Id, Rarity: veri.Rarities.a[no], Atk: b(kok.Atk), Def: b(kok.Def), Hp: b(kok.Hp), Mp: b(kok.Mp), Crit: Math.round(kok.Crit * n.kr * 1000) / 1000, Price: Math.round(kok.Price * n.fiyat) });
    varyant.set(id, v);
  }
  return v;
};
const zarla = (rng, l) => {
  let r = rng.Range(0, l.reduce((a, b) => a + b, 0));
  for (let i = 0; i < l.length; i++) if ((r -= l[i]) <= 0) return i;
  return 0;
};
/** Zar atıp nitelik seçer. tur: av, patron, olay, pazar */
export const nitelikSec = (veri, def, rng, tur) => nitelikli(veri, def, zarla(rng, SANS[tur]));
window.eldoria.nitelikSec = nitelikSec; // pazar.js önce yüklenir
window.eldoria.nitelikli = nitelikli;
export { kademe };
export const kokId = (def) => def?.Kok ?? def?.Id;

/* "x~n", "class_weapon_12~d" ve efsaneviler kimliğiyle bulunur */
const G = E.GameData.prototype;
yontem(E.GameData, "Item", function (eski, id) {
  if (typeof id !== "string") return eski(id);
  const i = id.indexOf("~");
  if (i < 0) return eski(id);
  const d = eski(id.slice(0, i));
  return d ? nitelikli(this, d, Math.max(0, NITELIK.findIndex((n) => n.ek === id.slice(i)))) : null;
});
G.ResolveItem = function (id, sinif) {
  const m = /^class_weapon_(\d+)(~\w)?$/.exec(id ?? "");
  if (!m) return this.Item(id);
  const l = ((this.$silah ??= {})[sinif.Id] ??= [...this.Items.Values].filter((d) => d.Type === 0 && d.ClassId === sinif.Id && !d.Efsane).sort((a, b) => a.Level - b.Level)), d = l[+m[1] - 1] ?? null;
  return d && m[2] ? this.Item(d.Id + m[2]) : d;
};
/* ---------- Takımın karakterin üstündeki görünüşü: insan.js'teki MADEN sırası ---------- */
const KADEME_SV = [1, 3, 6, 10, 15, 19, 30, 40, 50, 60, 70, 80];
export const svKademe = (L) => L >= 90 ? 16 : KADEME_SV.reduce((a, s, i) => (L >= s ? i + 1 : a), 1);
const GORUNUS = { linen_robe: 1, leather_armor: 2, ruin_plate: 3, war_armor: 14, ember_plate: 15 };
const gorunus = (def) => (!def ? 1 : def.Efsane ? 13 : GORUNUS[def.Kok ?? def.Id] ?? svKademe(def.Level));
/** kos: giyili kostüm; varsa zırhın yerine o görünür, silah yine kendi madeninde kalır */
window.eldoria.takimRengi = (c, kos) => `z:${kos ?? c.Faction.Id}:${kos ? 0 : gorunus(c.Equip[2]?.Def)}:${gorunus(c.Equip[0]?.Def)}:${c.Equip[1] ? gorunus(c.Equip[1].Def) : 1}`;
window.eldoria.svRengi = (f, sv) => {
  const t = svKademe(sv);
  return `z:${f}:${/^k\d$/.test(f) ? 0 : t}:${t}:${t}`;
};
/* ---------- Her eşyanın kendi simgesi: tek dosyada gelir, gelene kadar türünün simgesi durur ---------- */
const simgele = (esya) => {
  const u = window.eldoria.assets.urls;
  for (const i of esya) if (TIP.includes(i.type) && !i.honor && i.icon) (u["UI/Icons/" + i.id] ??= u["UI/Icons/" + i.icon]), (i.icon = i.id);
  /* Giriş ekranını bekletmesin: ekran açılınca iner */
  const acildi = () => new Promise((ok) => { const b = () => (document.body.classList.contains("ready") || location.hash === "#test" ? ok() : setTimeout(b, 150)); b(); });
  acildi().then(() => fetch(u["UI/ikon9"])).then((r) => r.json()).then((o) => {
    for (const k in o) u["UI/Icons/" + k] = "data:image/webp;base64," + o[k];
    E.Art.icons.Clear();
    const h = window.eldoria.root?.Hud;
    if (h) h.skillKey = null; // yetenek düğmelerinin simgesi de bu dosyadan
  }).catch(() => {});
};
/* ---------- Veri ---------- */
KAYNAK.push([/^k(30|40|50|60|70|80|90)_/, "Kendi seviyesindeki yaratıklar ve bosslar"], [/^ef_/, "Dünya bossları, 70. seviyenin üstündeki bosslar, Efsane Parçası"], [/^efsane_parcasi$/, "Dünya bossları, 70. seviyenin üstündeki bosslar, en üst seviyede av"]);
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const esya = oku("items"), donanim = new Set();
  for (const i of esya) {
    if (!TIP.includes(i.type)) continue;
    donanim.add(i.id);
    ESKI[i.id] = i.rarity;
    if (!i.honor) i.rarity = "common"; // renk artık eşyadan değil, düşerken gelen nitelikten
  }
  for (const [s, id, ad, ...soz] of KADEME) {
    const p = parcalar(s), f = 2000 + 45 * s, isim = (x) => `${ad} ${s === 30 ? x : IYELIK[x]}`;
    p.silah.forEach((q, i) => esya.push({ id: `${id}_${q.cls}`, name: isim(SILAH[i][1]), type: "weapon", level: s, rarity: "common", price: f, desc: soz[0], ...q }));
    esya.push({ id: id + "_migfer", name: isim("Miğfer"), type: "helm", level: s, rarity: "common", price: Math.round(f * 0.8), desc: soz[1], ...p.migfer }, { id: id + "_zirh", name: isim("Zırh"), type: "armor", level: s, rarity: "common", price: Math.round(f * 1.05), desc: soz[2], ...p.zirh }, { id: id + "_yuzuk", name: isim("Yüzük"), type: "ring", level: s, rarity: "common", price: Math.round(f * 1.1), desc: soz[3], ...p.yuzuk });
  }
  for (const [s, id, , ] of KADEME) {
    const q = parcalar(s), ad = KADEME.find((k) => k[1] === id)[2], f = 2000 + 45 * s;
    YENI.forEach((x, i) => esya.push({ id: `${id}_${x}`, name: `${ad} ${s === 30 ? YENI_AD[i] : IYELIK[YENI_AD[i]]}`, type: TIP[4 + i], level: s, rarity: "common", price: Math.round(f * 0.7), desc: YENI_SOZ[s][i], ...q[x] }));
  }
  for (const [s, id, f, ...l] of ILK) {
    const q = yeniler(s * 0.98, s / 20);
    YENI.forEach((x, i) => esya.push({ id: `${id}_${x}`, name: l[i][0], type: TIP[4 + i], level: s, rarity: "common", price: f, desc: l[i][1], ...q[x] }));
  }
  YENI.forEach((x) => [...KADEME.map((k) => k[1]), ...ILK.map((k) => k[1])].forEach((k) => donanim.add(`${k}_${x}`)));
  /* Efsaneviler: 100. seviyenin 1,4 katı */
  const p = parcalar(AYAR.tavan), kat = (q) => Object.fromEntries(Object.entries(q).map(([a, b]) => [a, typeof b !== "number" ? b : a === "crit" ? Math.round(b * 1500) / 1000 : Math.round(b * 1.4)]));
  EFSANE.forEach(([id, name, desc], i) => esya.push({ id, name, type: i < 6 ? "weapon" : TIP[i - 5], level: AYAR.tavan, rarity: "legendary", price: 90000, desc, ...kat(i < 6 ? p.silah[i] : p[["migfer", "zirh", "yuzuk", ...YENI][i - 6]]) }));
  esya.push({ id: PARCA, name: "Efsane Parçası", type: "material", level: 1, rarity: "legendary", price: 1500, icon: PARCA, stack: 999, desc: "Altmış tanesi demircinin elinde bir efsaneye döner." });
  simgele(esya);
  yaz("items", esya);
  /* Sıradan yaratıklardan daha az ama nitelikli eşya düşer */
  const mon = oku("monsters");
  for (const m of mon) {
    if (!(m.drops ?? []).some((d) => donanim.has(d.item) || /^class_weapon_/.test(d.item))) continue;
    yeniKademe(m.level).forEach((item) => m.drops.push({ item, chance: m.boss ? 0.16 : 0.012, min: 1, max: 1 }));
  }
  for (const m of mon) for (const d of m.drops ?? []) if (!m.boss && (donanim.has(d.item) || /^class_weapon_/.test(d.item))) d.chance = +(d.chance * 0.75).toFixed(4);
  yaz("monsters", mon);
  /* Görev ödülleri sabittir: eski rengine denk nitelikte verilir */
  const ek = (id) => { const m = /^class_weapon_(\d)$/.exec(id), r = m ? ["", "common", "rare", "epic", "epic", "legendary", "ancient"][+m[1]] : ESKI[id]; return !r || r === "common" ? id : id + (r === "rare" ? "~n" : "~d"); };
  const gorev = oku("quests");
  for (const q of gorev) for (const o of q.rewards?.items ?? []) if (o.item) o.item = ek(o.item);
  /* Ana hikâye yeni yuvaları tanıtır */
  const HEDIYE = { "06": "k04_eldiven", "07": "k04_cizme", "08": "k04_kolye", 10: "k04_kupe", 12: "k09_eldiven", 14: "k09_cizme", 15: "k09_kolye", 16: "k09_kupe" };
  for (const q of gorev) { const h = HEDIYE[/^(?:fire|ice|shadow)_(\d\d)$/.exec(q.id)?.[1]]; if (h) (q.rewards.items ??= []).push({ item: h + "~n", n: 1 }); }
  yaz("quests", gorev);
};
export const PARCA = "efsane_parcasi";

/* ---------- Efsaneviler havuzlardan çıkmaz ---------- */
sar(E.GameData, "Load", (eski, oku) => {
  const v = eski(oku);
  for (const id of EFSANE_ID) { const d = v.Items.get_Item(id); if (d) d.Efsane = true; }
  return v;
});

/* ---------- Düşme ---------- */
const SINIF_EF = (c) => ["ef_" + c.Class.Id, "ef_migfer", "ef_zirh", "ef_yuzuk", ...YENI.map((x) => "ef_" + x)];
yontem(E.World, "RollLoot", function (eski, p, m) {
  const once = this.loot.Count;
  eski(p, m);
  const tur = m.Def.Boss ? "patron" : "av", L = m.Def.Level;
  for (let i = once; i < this.loot.Count; i++) {
    const k = this.loot.a[i];
    for (const s of k.Items.a) if (s.Def.IsEquipment && !s.Def.Kok && !s.Def.Efsane) this.Nitele(s, tur);
  }
  if (m.Sinama || L < EFSANE_SV) return;
  const k = this.loot.Count > once ? this.loot.a[this.loot.Count - 1] : null;
  if (!k) return;
  if (this.rng.Chance(EFSANE_SANS[tur])) {
    const l = SINIF_EF(p.C);
    k.Items.Add(new E.ItemStack().$ctor(this.Data.Item(l[this.rng.Int(0, l.length - 1)]), 1, 0));
  }
  if (m.Def.Boss) k.Items.Add(new E.ItemStack().$ctor(this.Data.Item(PARCA), this.rng.Int(2, 4), 0));
});
/** Eldeki sıradan eşyaya nitelik verir; iyi eşyanın üstünde efsun da olabilir */
W.Nitele = function (s, tur) {
  s.Def = nitelikSec(this.Data, s.Def, this.rng, tur);
  const n = s.Def.Rarity.Index;
  if (s.Def.Honor || s.Ef?.length || !n || s.Def.Level < 6) return s;
  const adet = n === 1 ? (this.rng.Chance(0.35) ? 1 : 0) : this.rng.Chance(0.5) ? 2 : 1;
  if (adet) s.Ef = this.EfsunAt(adet);
  return s;
};
/* Etkinlik ödülleri: kimliğinde nitelik yazmıyorsa zar atılır */
yontem(E.World, "Ver", function (eski, p, id, n, arti = 0) {
  const d = this.Data.ResolveItem(id, p.C.Class);
  if (!d?.IsEquipment || d.Kok || d.Honor || d.Efsane) return eski(p, id, n, arti);
  const s = this.Nitele(new E.ItemStack().$ctor(d, 1, arti), "olay"), i = p.C.Bag.findIndex((q) => q == null);
  if (i >= 0) (p.C.Bag[i] = s), this.Emit(olay({ T: "loot", S: s.Def.Id, N: 1, OnlyFor: p.Id }));
  else {
    const k = Object.assign(new E.Loot(), { Id: this.nextId++, Owner: p.Id, Pos: p.Pos.$c(), ExpiresAt: this.Time + 180 });
    k.Items.Add(s);
    this.loot.Add(k);
  }
  p.Touch();
});
W.KapOdul = function (p) { this.Ver(p, PARCA, 1); };

/* ---------- Kuşanma: efsanevi yalnız en üst seviyede ---------- */
yontem(E.Character, "EquipProblem", function (eski, s) {
  if (s?.Def?.Efsane && this.Level < AYAR.tavan && !(s.Def.ClassId && s.Def.ClassId !== this.Class.Id)) return `Efsanevi eşya ${AYAR.tavan}. seviyede kuşanılır.`;
  return eski(s);
});
/* Takım gücü: iki efsanevi can, üç efsanevi saldırı, dördü birden yıldırım */
export const efsaneSay = (c) => c.Equip.reduce((a, s) => a + (s?.Def.Efsane ? 1 : 0), 0);
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), n = efsaneSay(this);
  this.$efs = n;
  if (n >= 2) s.Hp = Math.trunc(s.Hp * 1.08);
  if (n >= 3) s.Atk = Math.round(s.Atk * 1.08);
  return s;
});
yontem(E.World, "Hit", function (eski, p, h, ...a) {
  eski(p, h, ...a);
  if (!(p.C?.$efs >= 4) || !(h instanceof E.Monster) || this.Time < (p.$yld ?? 0) || !this.rng.Chance(0.09)) return;
  p.$yld = this.Time + 1.2;
  this.Emit(olay({ T: "sfr", S: "yildirim", X: h.Pos.X, Z: h.Pos.Z }));
  for (const m of [...this.monsters.a]) if (!m.Dead && Math.hypot(m.Pos.X - h.Pos.X, m.Pos.Z - h.Pos.Z) < 3.4 && this.CanHit(p, m)) this.DamageMonster(p, m, Math.max(1, Math.round((p.Stats.Atk * 1.2 * 60) / (60 + m.Def.Def * 2.2))), 0);
});

/* ---------- Eski kayıtlar: eşyanın gücü düşmez, eski rengine denk niteliği alır ---------- */
let goc = false;
sar(E.Character, "StackFrom", (eski, veri, j) => {
  const s = eski(veri, j);
  if (goc && s?.Def.IsEquipment && !s.Def.Kok && !s.Def.Honor && !s.Def.Efsane) s.Def = nitelikli(veri, s.Def, { rare: 1, epic: 2, legendary: 2, ancient: 2 }[ESKI[s.Def.Id]] ?? 0);
  return s;
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  let var_ = 0;
  try { const h = j.$get$String("ek"); var_ = h.IsNull ? 0 : JSON.parse(h.ToString()).nt ?? 0; } catch {}
  goc = !var_;
  try {
    const c = eski(veri, j);
    if (c) c.Ek.nt = 1;
    return c;
  } finally {
    goc = false;
  }
});
sar(E.Character, "Create", (eski, ...a) => {
  const c = eski(...a);
  if (c) c.Ek.nt = 1;
  return c;
});

/* ---------- Demirci: Efsane Parçası'ndan efsanevi eşya ---------- */
export const PARCA_GEREK = 60, DOVME_ALTIN = 250000;
KOMUT.efd = function (p, k) {
  if (!(k.N >= 0 && k.N <= 3) || this.NearNpc(p, "smith") == null) return;
  if (p.C.CountOf(PARCA) < PARCA_GEREK) return this.Fail(p, `${PARCA_GEREK} Efsane Parçası gerekiyor.`);
  if (p.C.Gold < DOVME_ALTIN) return this.Fail(p, "Altının yetmiyor.");
  if (!p.C.Bag.includes(null)) return this.Fail(p, "Çantanda yer aç.");
  p.C.RemoveItem(PARCA, PARCA_GEREK);
  p.C.Gold -= DOVME_ALTIN;
  this.Ver(p, SINIF_EF(p.C)[k.N], 1);
};
yontem(E.Panels, "Smith", function (eski) {
  eski();
  const c = this.s.Self, n = c.CountOf(PARCA);
  if (!n && c.Level < EFSANE_SV) return;
  const once = this.body.el.children.length;
  this.body.Add(Text(`Efsane döv · ${n}/${PARCA_GEREK} parça`, "section"));
  SINIF_EF(c).forEach((id, i) => {
    const d = this.s.Data.Item(id), b = Btn("Döv", "btn small" + (n >= PARCA_GEREK && c.Gold >= DOVME_ALTIN ? " primary" : ""), () => this.s.Request("efd", 0, i, ""));
    b.SetEnabled(n >= PARCA_GEREK && c.Gold >= DOVME_ALTIN);
    this.body.Add(this.Row(d, d.Name, `${E.ItemText.RarityText(d)} ${E.Panels.TypeName(d)} · Seviye ${d.Level}`, b));
  });
  this.body.Add(Text(`Bir efsanevi eşya ${PARCA_GEREK} parça ve ${DOVME_ALTIN.toLocaleString("tr-TR")} altın ister. Parçalar 70. seviyenin üstündeki bosslardan ve en üst seviyede avdan gelir.`, "text muted"));
  /* Efsane bölümü üstte dursun */
  if (n >= PARCA_GEREK) { const l = [...this.body.el.children], ilk = l[0]; for (const x of l.slice(once)) this.body.el.insertBefore(x, ilk); }
});

/* ---------- Ganimet oranları penceresi: nitelik şansı ---------- */
yontem(E.Panels, "Drops", function (eski) {
  eski();
  const m = this.monster, s = SANS[m.Boss ? "patron" : "av"], t = s.reduce((a, b) => a + b, 0), y = (x) => "%" + (Math.round((x / t) * 1000) / 10).toLocaleString("tr-TR");
  this.body.Add(Text("Düşen eşyanın niteliği", "section"));
  ["Sıradan", "Nadir", "Destansı"].forEach((ad, i) => this.body.Add(E.Panels.Stat(ad, y(s[i]), "")));
  if (m.Level >= EFSANE_SV) this.body.Add(E.Panels.Stat("Efsanevi", "%" + ((m.Boss ? EFSANE_SANS.patron : EFSANE_SANS.av) * 100).toLocaleString("tr-TR"), ""));
});

/* ---------- Eski kayıt: yeni yuvalar boş kalmasın ----------
   1.19.0'dan önce başlayan karakter, seviyesine uyan dört parçayı hediye olarak kuşanmış bulur. */
const YENI_SV = [4, 9, 14, 19, 30, 40, 50, 60, 70, 80, 90];
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j);
  if (!c) return c;
  let v = 0;
  try {
    v = JSON.parse(j.$get$String("ek").ToString()).yv;
  } catch {}
  c.Ek.yv = 1;
  if (v || c.Level < 4) return c;
  const sv = YENI_SV.reduce((a, s) => (c.Level >= s ? s : a), 4), k = "k" + String(sv).padStart(2, "0");
  YENI.forEach((x, i) => {
    const d = veri.Item(`${k}_${x}`);
    if (d && !c.Equip[6 + i]) c.Equip[6 + i] = new E.ItemStack().$ctor(d, 1, Math.min(5, c.Equip[2]?.Plus ?? 0));
  });
  c.$hediye = true;
  return c;
});
sar(E.Character, "Create", (eski, ...a) => {
  const c = eski(...a);
  c.Ek.yv = 1;
  return c;
});
yontem(E.Hud, "Begin", function (eski, s) {
  eski(s);
  if (!s.Self?.$hediye) return;
  s.Self.$hediye = false;
  setTimeout(() => this.Banner?.("Dört yeni yuva", "Eldiven, çizme, kolye ve küpen çantanda kuşanılı", 4), 2500);
});
