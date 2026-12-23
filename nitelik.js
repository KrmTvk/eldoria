// ELDORIA 1.18.0: eşya nitelikleri ve yeni kademeler. Aynı eşya Sıradan, Nadir ya da Destansı düşer; niteliği arttıkça değerleri yükselir.
// Efsanevi eşya yalnız 80. seviyenin eşyasıdır: bulunur, saklanır, en üst seviyede kuşanılır.
import { sar, yontem, V, olay, Text, Btn, KOMUT, TOZ, AYAR, oyun, tam, kademe } from "./yenilikler.js";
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
  [30, "k30", "Kızılçelik", "Kanlı Yayla'nın demiri kırmızı akar. Su verilirken buhar yerine pas kokar.", "İçinde eski sahibinin saç teli kalmış.", "Üç kez delinmiş, üç kez dövülmüş.", "Parmağı sıkar, nabzını dinler gibi."],
  [40, "k40", "Zehirdamar", "Damarlarında yeşil bir şey yürüyor. Yalama.", "Takınca ormanın sesi yaklaşır.", "Mantar kokusu çıkmıyor, alışıyorsun.", "Taşın içindeki böcek ölü. Büyük ihtimalle."],
  [50, "k50", "Tuzkıran", "Tuz her demiri yer. Bunu yiyememiş.", "Gözlüğü camdan değil, tuzdan yontulmuş.", "Beyaz lekeler ter değil.", "Dile değince üç gün su içilir."],
  [60, "k60", "Ayaz", "Kınından çıkınca nefesin görünür.", "Buzdan sanırsın, buz ondan çekinir.", "Giyen üşümez, yanındakiler üşür.", "Parmağından çıkarmak için ateş gerekir."],
  [70, "k70", "Tutulma", "Gölgesi kendinden önce vurur.", "Gün ortasında yıldız gösterir.", "Işığı içine çeker, geri vermez.", "İçindeki halka hiç kapanmadı."],
  [80, "k80", "Hükümdar", "Üç krallığın üçü de sahip çıktı. Hiçbirinin değil.", "Baş eğmeyenler için dökülmüş.", "Omuzları bir ordu taşımış.", "Mührü basılan söz geri alınmaz."],
];
/* Takım adından sonra gelen söz: Kızılçelik Kılıç, ötekilerde Zehirdamar Kılıcı */
const IYELIK = { Kılıç: "Kılıcı", Hançerler: "Hançerleri", Değnek: "Değneği", Asa: "Asası", Yay: "Yayı", Pala: "Palası", Miğfer: "Miğferi", Zırh: "Zırhı", Yüzük: "Yüzüğü" };
const SILAH = [
  ["warrior", "Kılıç", "sword", 1, { def: 0.55 }, 0.07],
  ["ninja", "Hançerler", "dagger", 0.98, {}, 0.13],
  ["shaman", "Değnek", "staff", 1, { hp: 3, mp: 4 }, 0.05],
  ["mage", "Asa", "staff", 1.06, { mp: 4.5 }, 0.08],
  ["archer", "Yay", "bow", 1, {}, 0.11],
  ["yalaz", "Pala", "falchion", 1.02, { hp: 3.5 }, 0.06],
];
/* Efsaneviler: hepsi 80. seviye, her birinin adı ve sahibi var */
const EFSANE = [
  ["ef_warrior", "Alazan", "Kırk kişinin en önünde taşınan kılıç. Kırk birinci sen oldun."],
  ["ef_ninja", "Gecenin İki Dişi", "Biri sessizlik için, öteki sessizliği bozanlar için."],
  ["ef_shaman", "Ulu Kayının Dalı", "Dikersen tutar. Vurursan unutmaz."],
  ["ef_mage", "Uyumayan Göz", "Sen kapatınca o bakmaya devam eder."],
  ["ef_archer", "Yedi Kirişli Yay", "Altısı gevşek görünür. Yedincisini duyan olmadı."],
  ["ef_yalaz", "Cehennemin Ağzı", "Konuşmaz. Isırır."],
  ["ef_migfer", "Boynuzlu Taç", "Takan son üç kişi kral oldu. Kısa sürdü."],
  ["ef_zirh", "Kırkların Zırhı", "Kırk ayrı zırhtan kalan kırk parça."],
  ["ef_yuzuk", "Kağan Mührü", "Bastığı yerde söz biter."],
];
export const EFSANE_ID = EFSANE.map((x) => x[0]);
const olcu = (s) => s * (1 + 0.002 * (s - 20));
const parcalar = (s) => {
  const o = olcu(s), y = Math.round;
  return {
    silah: SILAH.map(([cls, , icon, k, ek, crit]) => ({ cls, icon, atk: y(2.4 * o * k), crit, ...Object.fromEntries(Object.entries(ek).map(([a, b]) => [a, y(b * o)])) })),
    migfer: { icon: "helm", def: y(1.12 * o), hp: y(7.6 * o), crit: 0.03 },
    zirh: { icon: "armor", def: y(1.92 * o), hp: y(12.8 * o) },
    yuzuk: { icon: "ring", atk: y(1.42 * o), def: y(0.66 * o), hp: y(9.6 * o), mp: y(4 * o), crit: 0.09 },
  };
};
const TIP = ["weapon", "helm", "armor", "ring"];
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
export const svKademe = (L) => KADEME_SV.reduce((a, s, i) => (L >= s ? i + 1 : a), 1);
const GORUNUS = { linen_robe: 1, leather_armor: 2, ruin_plate: 3, war_armor: 14, ember_plate: 15 };
const gorunus = (def) => (!def ? 1 : def.Efsane ? 13 : GORUNUS[def.Kok ?? def.Id] ?? svKademe(def.Level));
/** kos: giyili kostüm; varsa zırhın yerine o görünür, silah yine kendi madeninde kalır */
window.eldoria.takimRengi = (c, kos) => `z:${kos ?? c.Faction.Id}:${kos ? 0 : gorunus(c.Equip[2]?.Def)}:${gorunus(c.Equip[0]?.Def)}`;
window.eldoria.svRengi = (f, sv) => `z:${f}:${svKademe(sv)}:${svKademe(sv)}`;
/* ---------- Her eşyanın kendi simgesi: tek dosyada gelir, gelene kadar türünün simgesi durur ---------- */
const simgele = (esya) => {
  const u = window.eldoria.assets.urls;
  for (const i of esya) if (TIP.includes(i.type) && !i.honor && i.icon) (u["UI/Icons/" + i.id] ??= u["UI/Icons/" + i.icon]), (i.icon = i.id);
  fetch(u["UI/ikon9"]).then((r) => r.json()).then((o) => {
    for (const k in o) u["UI/Icons/" + k] = "data:image/webp;base64," + o[k];
    E.Art.icons.Clear();
  }).catch(() => {});
};
/* ---------- Veri ---------- */
KAYNAK.push([/^k(30|40|50|60|70|80)_/, "Kendi seviyesindeki yaratıklar ve patronlar"], [/^ef_/, "70. seviyenin üstündeki patronlar, Efsane Parçası"], [/^efsane_parcasi$/, "70. seviyenin üstündeki patronlar, en üst seviyede av"]);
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
  /* Efsaneviler: Hükümdar takımının 1,55 katı */
  const p = parcalar(80), kat = (q) => Object.fromEntries(Object.entries(q).map(([a, b]) => [a, typeof b !== "number" ? b : a === "crit" ? Math.round(b * 1500) / 1000 : Math.round(b * 1.55)]));
  EFSANE.forEach(([id, name, desc], i) => esya.push({ id, name, type: i < 6 ? "weapon" : TIP[i - 5], level: AYAR.tavan, rarity: "legendary", price: 90000, desc, ...kat(i < 6 ? p.silah[i] : p[["migfer", "zirh", "yuzuk"][i - 6]]) }));
  esya.push({ id: PARCA, name: "Efsane Parçası", type: "material", level: 1, rarity: "legendary", price: 1500, icon: PARCA, stack: 999, desc: "Altmış tanesi demircinin elinde bir efsaneye döner." });
  simgele(esya);
  yaz("items", esya);
  /* Sıradan yaratıklardan daha az ama nitelikli eşya düşer */
  const mon = oku("monsters");
  for (const m of mon) for (const d of m.drops ?? []) if (!m.boss && (donanim.has(d.item) || /^class_weapon_/.test(d.item))) d.chance = +(d.chance * 0.75).toFixed(4);
  yaz("monsters", mon);
  /* Görev ödülleri sabittir: eski rengine denk nitelikte verilir */
  const ek = (id) => { const m = /^class_weapon_(\d)$/.exec(id), r = m ? ["", "common", "rare", "epic", "epic", "legendary", "ancient"][+m[1]] : ESKI[id]; return !r || r === "common" ? id : id + (r === "rare" ? "~n" : "~d"); };
  const gorev = oku("quests");
  for (const q of gorev) for (const o of q.rewards?.items ?? []) if (o.item) o.item = ek(o.item);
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
const SINIF_EF = (c) => ["ef_" + c.Class.Id, "ef_migfer", "ef_zirh", "ef_yuzuk"];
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
    k.Items.Add(new E.ItemStack().$ctor(this.Data.Item(l[this.rng.Int(0, 3)]), 1, 0));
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
  this.body.Add(Text(`Bir efsanevi eşya ${PARCA_GEREK} parça ve ${DOVME_ALTIN.toLocaleString("tr-TR")} altın ister. Parçalar 70. seviyenin üstündeki patronlardan ve en üst seviyede avdan gelir.`, "text muted"));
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
