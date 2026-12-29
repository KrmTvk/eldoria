// ELDORIA 2.2.0: beş yaratık türü ve her birinin ne düşürdüğü.
//   Normal       Yangın Otu, deri, bir alt kademenin ekipmanı
//   Güçlü        silah, zırh, Geliştirme Taşı
//   Elit         nadir malzeme (Kadim Kristal, Efsun Taşı) ve kendine özel, sabit özellikli bir ekipman
//   Boss         Boss Sandığı ve en az Nadir takı
//   Dünya bossu  efsanevi malzeme ve özel ganimet (dunya_boss.js), sandığı daha bol
// Yangın Otu'ndan şifacı iksir kaynatır; Boss Sandığı çantadan açılır.
import { yontem, sar, olay, Text, Btn, Icon, KOMUT, TOZ, oyun } from "./yenilikler.js";
import { KAYNAK, PENCERE } from "./yasam.js";
import { PARCA, NADIRLIK, nitelikli } from "./nitelik.js";
import { RUH, ruhId } from "./gelisim.js";
const { E } = window.eldoria;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };

export const TUR_AD = ["Normal", "Güçlü", "Elit", "Boss", "Dünya bossu"];
const TUR_YAZI = ["Yangın Otu, deri ve bir alt kademenin ekipmanını düşürür", "Silah, zırh ve Geliştirme Taşı düşürür", "Nadir malzeme ve yalnız onda bulunan bir ekipman düşürür", "Boss Sandığı ve en az Nadir takı düşürür", "Efsanevi malzeme ve özel ganimet düşürür"];
/* Her bölgenin ağır ve zırhlı yaratıkları */
const GUCLU = new Set("bz_ayi ay_muhafiz gm_muhafiz gm_golem gm_hortlak bu_dev bu_yeti bu_golem ta_muhafiz ta_golem ta_olu ha_hayalet ha_sovalye ha_gargoyl glacier_orc cursed_knight stone_golem obsidian_golem bone_knight void_spider bz_muhafiz bz_domuz kc_agac kc_akrep kt_muhafiz kt_golem kt_parali kv_minotor kv_golem kv_savasci lo_agac lo_bocek kz_muhafiz kz_golem kz_olu et_muhafiz et_sovalye et_savasci et_obsidyen ay_dev ay_bekci ks_yagmaci ks_hortlak ks_golem ss_agac ss_trol kk_golem kk_asker ev_pars ev_golem km_golem km_cakal my_muhafiz my_savasci".split(" "));
const DUNYA = new Set(["yy_bork", "bt_ana", "gk_ejder", "ss_nerath", "km_zaruk"]);
const turBul = (m) => (DUNYA.has(m.id) ? 4 : /^(Elit|Seçkin)$/.test(m.title ?? "") ? 2 : m.boss ? 3 : GUCLU.has(m.id) ? 1 : 0);
const TURLER = {};

/* ---------- Yeni eşyalar ---------- */
export const OT = "yangin_otu", DERI = "boar_hide", TAS = "dark_ore";
export const SANDIK = [
  { id: "boss_sandigi_1", ad: "Çırak Boss Sandığı", sv: 14, k: ["k14", "k19"], tas: [3, 5], kristal: [1, 1] },
  { id: "boss_sandigi_2", ad: "Savaşçı Boss Sandığı", sv: 30, k: ["k30"], tas: [4, 7], kristal: [1, 2] },
  { id: "boss_sandigi_3", ad: "Usta Boss Sandığı", sv: 50, k: ["k40", "k50"], tas: [5, 8], kristal: [2, 3] },
  { id: "boss_sandigi_4", ad: "Kadim Boss Sandığı", sv: 70, k: ["k60", "k70"], tas: [6, 9], kristal: [2, 4] },
  { id: "boss_sandigi_5", ad: "Efsanevi Boss Sandığı", sv: 90, k: ["k80", "k90"], tas: [7, 11], kristal: [3, 5] },
];
/** Bu seviyedeki bossun sandığı */
export const sandikNo = (sv) => (sv < 25 ? 0 : sv < 40 ? 1 : sv < 61 ? 2 : sv < 80 ? 3 : 4);
/* Elitlerin kendine özel ekipmanı: [yaratık, kimlik, ad, tür, seviye, değerler, sabit özellikler, söz] */
const OZEL_ESYA = [
  ["bz_suru", "oz_kurtbasi", "Kurtbaşı Kürkü", "armor", 5, { def: 9, hp: 48 }, [[0, 4]], "Sürünün başı bunu kendi rızasıyla vermedi."],
  ["kc_suru", "oz_golge", "Kara Yele Pençesi", "gloves", 5, { atk: 4, def: 3, crit: 0.012 }, [[3, 1]], "Gölgesi elinden bir an sonra kapanır."],
  ["bz_han", "oz_tasdev", "Taş Dev'in Dizliği", "pants", 16, { def: 14, hp: 92 }, [[2, 4], [0, 4]], "Diz çökünce yer de çöker."],
  ["kc_ana", "oz_golem", "Kök Ana'nın Yüreği", "necklace", 17, { atk: 9, hp: 128, mp: 70 }, [[0, 4], [11, 5]], "Otuz iki ses, tek kalp. Bazen tartışıyorlar."],
  ["ay_han", "oz_sovalye", "Kara Şövalye'nin Miğferi", "helm", 27, { def: 40, hp: 270, crit: 0.04 }, [[2, 5], [12, 5]], "Siperliği hiç kalkmadı. İçinde kim vardı bilinmiyor."],
  ["kt_general", "oz_muhafiz", "Taçsız General'in Göğüslüğü", "armor", 28, { def: 47, hp: 315 }, [[0, 5], [12, 5]], "Tacı kayboldu. Ağırlığı kaldı."],
  ["ks_avci", "oz_avci", "Kan Avcısı'nın Bilekliği", "ring", 40, { atk: 53, def: 25, hp: 351, mp: 146, crit: 0.078 }, [[6, 2], [4, 5]], "Her av için bir çentik. Sonuncusu yarım."],
];
const OZEL = new Map(OZEL_ESYA.map((o) => [o[1], o]));
const AVI = new Map(OZEL_ESYA.map((o) => [o[0], o[1]]));

/* ---------- Bir alt kademenin ekipmanı ---------- */
const SIRA = ["k04", "k09", "k14", "k19", "k30", "k40", "k50", "k60", "k70", "k80", "k90"];
const ESKI_ALT = { gok_migfer: "dragon_helm", gok_zirh: "dragon_plate", gok_muhur: "ancient_seal", dragon_helm: "knight_helm", dragon_plate: "knight_plate", ancient_seal: "guardian_heart", k30_migfer: "gok_migfer", k30_zirh: "gok_zirh", k30_yuzuk: "gok_muhur" };
const alt = (id) => {
  if (ESKI_ALT[id]) return ESKI_ALT[id];
  let m = /^class_weapon_(\d+)$/.exec(id);
  if (m) return "class_weapon_" + Math.max(1, +m[1] - 1);
  m = /^(k\d\d)_(.+)$/.exec(id);
  return m && SIRA.indexOf(m[1]) > 0 ? `${SIRA[SIRA.indexOf(m[1]) - 1]}_${m[2]}` : id;
};

/* ---------- Veri ---------- */
KAYNAK.push([/^boss_sandigi/, "Bosslar"], [/^yangin_otu$/, "Normal yaratıklar"]);
const TAKI = /yuzuk|halka|kolye|kupe|ring|seal|muhur|heart|band/, GIYIM = new Set(["weapon", "helm", "armor", "ring", "gloves", "boots", "necklace", "earring", "pants", "offhand", "band"]);
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const esya = oku("items"), bul = Object.fromEntries(esya.map((i) => [i.id, i]));
  Object.assign(bul[TAS], { name: "Geliştirme Taşı", icon: "gelistirme_tasi", desc: "Silah, zırh, miğfer ve takıları geliştirmek için gerekir. Güçlü yaratıklardan, elitlerden ve bosslardan düşer." });
  Object.assign(bul[DERI], { desc: "Eldiven, ayakkabı ve pantolonu geliştirmek için gerekir. Normal yaratıklardan düşer." });
  Object.assign(bul[TOZ], { icon: "kadim_kristal" });
  for (const [k, i] of [["ejderha_pulu", "ejderha_pulu"], ["karanlik_plaka", "karanlik_plaka"]]) if (bul[k]) bul[k].icon = i;
  esya.push(
    { id: OT, name: "Yangın Otu", type: "material", level: 1, rarity: "common", price: 9, icon: OT, stack: 99, desc: "Külün üstünde ilk biten ot. Şifacı üç tanesinden bir iksir kaynatır." },
    ...SANDIK.map((s, i) => ({ id: s.id, name: s.ad, type: "material", level: s.sv, rarity: i > 3 ? "legendary" : i > 1 ? "epic" : "rare", price: 300 + 240 * i, icon: s.id, stack: 99, desc: "Açınca içinden altın, malzeme ve en az Nadir bir takı çıkar. Çantandan açabilirsin." })),
    ...OZEL_ESYA.map(([, id, name, type, level, d, , desc]) => ({ id, name, type, level, rarity: "epic", price: 900 + 160 * level, icon: id, desc, ...d })),
  );
  yaz("items", esya);
  /* Kendi simgesi inene kadar yerine geçen */
  const u = window.eldoria.assets.urls, yerine = { gelistirme_tasi: "ore", kadim_kristal: "spirit", [OT]: "flame", ejderha_pulu: "ejder_ozu", karanlik_plaka: "ore", ...Object.fromEntries(SANDIK.map((s) => [s.id, "chest"])), ...Object.fromEntries(OZEL_ESYA.map((o) => [o[1], { armor: "armor", helm: "helm" }[o[3]] ?? "ring"])) };
  for (const k in yerine) u["UI/Icons/" + k] ??= u["UI/Icons/" + yerine[k]];
  const mon = oku("monsters");
  for (const m of mon) {
    const t = (TURLER[m.id] = turBul(m)), L = m.level;
    if (m.title === "Seçkin") m.title = "Elit";
    if (!m.drops?.length) continue;
    const don = (d) => /^class_weapon_|_ikinci$/.test(d.item) || GIYIM.has(bul[d.item]?.type), carp = (d, k, en = 1) => ({ ...d, chance: Math.min(en, +(d.chance * k).toFixed(4)) });
    let l = m.drops;
    const iri = { item: L >= 9 ? TAS : "ruin_stone", min: 1, max: 3 };
    if (t === 0) {
      l = l.filter((d) => d.item !== TAS && d.item !== TOZ).map((d) => (don(d) ? carp(L >= 15 ? { ...d, item: alt(d.item) } : d, 0.8) : d));
      l.unshift({ item: OT, chance: 0.24, min: 1, max: 2 });
      if (L >= 6 && !l.some((d) => d.item === DERI)) l.unshift({ item: DERI, chance: 0.34, min: 1, max: 2 });
    } else if (t === 1) {
      l = l.filter((d) => d.item !== iri.item).map((d) => (don(d) ? carp(d, TAKI.test(d.item) ? 0.9 : 1.9) : d));
      l.unshift({ ...iri, chance: 0.95 });
      m.hp = Math.round(m.hp * 1.08);
      m.xp = Math.round(m.xp * 1.14);
      m.gold = m.gold.map((n) => Math.round(n * 1.15));
    } else if (t === 2) {
      l = l.filter((d) => d.item !== iri.item && d.item !== TOZ).map((d) => (don(d) ? carp(d, m.boss ? 1 : 1.5, 0.4) : d));
      l.unshift({ ...iri, min: 3, max: 6, chance: 1 }, { item: TOZ, chance: L >= 9 ? 1 : 0.5, min: 1, max: m.boss ? 3 : 2 });
      if (!l.some((d) => d.item === "efsun_tasi")) l.unshift({ item: "efsun_tasi", chance: 0.5, min: 1, max: 1 });
      if (AVI.has(m.id)) l.unshift({ item: AVI.get(m.id), chance: L < 10 ? 0.35 : 0.12, min: 1, max: 1 });
    } else {
      l = l.map((d) => (don(d) && TAKI.test(d.item) ? { ...d, chance: Math.max(d.chance, 0.32) } : d));
      l.unshift({ item: SANDIK[sandikNo(L)].id, chance: 1, min: t === 4 ? 2 : 1, max: t === 4 ? 3 : 1 });
    }
    m.drops = l;
  }
  yaz("monsters", mon);
};
sar(E.GameData, "Load", (eski, okur) => {
  const v = eski(okur);
  for (const m of v.Monsters.a) m.Tur = TURLER[m.Id] ?? (m.Boss ? 3 : 0);
  for (const [id] of OZEL) { const d = v.Items.get_Item(id); if (d) d.Ozel = true; }
  return v;
});

/* ---------- Geliştirme malzemesi: deri işleri deriyle, gerisi taşla ---------- */
const DERILI = new Set([6, 7, 10]);
sar(E.World, "UpgradeMaterial", (eski, d) => (d.Level >= 9 && DERILI.has(d.Type) ? DERI : eski(d)));

/* ---------- Düşen eşya: takıda en az Nadir (boss), özel ekipmanda sabit özellikler ---------- */
const TAKI_TUR = new Set([3, 8, 9, 12]);
yontem(E.World, "Nitele", function (eski, s, tur, p) {
  if (s.Def.Ozel) {
    s.Ef = OZEL.get(s.Def.Id)[6].map((e) => [...e]);
    return s;
  }
  eski(s, tur, p);
  if ((tur === "patron" || tur === "dunya") && TAKI_TUR.has(s.Def.Type) && s.Def.Rarity.Index < 1) s.Def = nitelikli(this.Data, s.Def, 1);
  return s;
});

/* ---------- Boss Sandığı ---------- */
const TAKI_AD = { k14: ["ancient_seal", "k14_kolye", "k14_kupe"], k19: ["gok_muhur", "k19_kolye", "k19_kupe"] };
const SILAH_NO = { k14: 5, k19: 6, k30: 7, k40: 8, k50: 9, k60: 10, k70: 11, k80: 12, k90: 13 };
const GERI = { k14: ["dragon_helm", "dragon_plate"], k19: ["gok_migfer", "gok_zirh"] };
KOMUT.bsd = function (p, k) {
  const s = SANDIK.find((x) => x.id === k.S), c = p.C, r = this.rng;
  if (!s || !c.CountOf(s.id)) return;
  if (c.Bag.filter((x) => !x).length < 4) return this.Fail(p, "Sandığı açmak için çantanda dört boş yer aç.");
  c.RemoveItem(s.id, 1);
  const l = [], koy = (x) => { c.Bag[c.Bag.indexOf(null)] = x; l.push([x.Def.Id, 1]); }, ver = (id, n) => { c.AddItem(this.Data.Item(id), n, 0); l.push([id, n]); };
  const uyan = s.k.filter((x) => +x.slice(1) <= c.Level), kd = uyan.length ? uyan[r.Int(0, uyan.length - 1)] : s.k[0];
  const altin = Math.round((90 + 46 * s.sv) * r.Range(0.85, 1.25));
  c.Gold = E.World.AddGold(c.Gold, altin);
  /* En az Nadir bir takı */
  const t = (TAKI_AD[kd] ?? [`${kd}_yuzuk`, `${kd}_kolye`, `${kd}_kupe`])[r.Int(0, 2)], e = this.Nitele(new E.ItemStack().$ctor(this.Data.Item(t), 1, 0), "patron", p);
  if (r.Chance(0.3)) e.Def = nitelikli(this.Data, e.Def, 2);
  koy(e);
  /* Yarı yarıya bir de silah ya da zırh */
  if (r.Chance(0.5)) {
    const h = ["class_weapon_" + SILAH_NO[kd], `${kd}_ikinci`, ...(GERI[kd] ?? [`${kd}_migfer`, `${kd}_zirh`]), `${kd}_pantolon`, `${kd}_eldiven`, `${kd}_cizme`, `${kd}_halka`];
    koy(this.Nitele(new E.ItemStack().$ctor(this.Data.ResolveItem(h[r.Int(0, h.length - 1)], c.Class), 1, 0), "patron", p));
  }
  ver(TAS, r.Int(...s.tas));
  ver(TOZ, r.Int(...s.kristal));
  if (c.Bag.includes(null)) {
    const z = r.Range(0, 1), ruh = Object.keys(RUH);
    if (s.sv >= 70 && z < 0.4) ver(PARCA, r.Int(1, 2));
    else if (z < 0.65) ver("efsun_tasi", r.Int(1, 2));
    else ver(ruhId(ruh[r.Int(0, ruh.length - 1)], s.sv >= 50 && r.Chance(0.4) ? 2 : 1), 1);
  }
  p.Touch();
  this.Emit(olay({ T: "bsd", S: JSON.stringify({ s: s.id, a: altin, l }), OnlyFor: p.Id }));
};

/* ---------- Şifacı: ottan iksir ---------- */
export const OT_GEREK = 3;
KOMUT.ot = function (p, k) {
  if (this.NearNpc(p, "healer") == null) return;
  const d = this.Data.Item(k.N === 1 ? "mana_potion" : "health_potion"), n = Math.min(10, Math.floor(p.C.CountOf(OT) / OT_GEREK));
  if (!n) return this.Fail(p, `${OT_GEREK} Yangın Otu gerekiyor.`);
  if (!p.C.CanAdd(d, n)) return this.Fail(p, "Çantan dolu.");
  p.C.RemoveItem(OT, n * OT_GEREK);
  p.C.AddItem(d, n, 0);
  p.Touch();
  this.Emit(olay({ T: "loot", S: d.Id, N: n, OnlyFor: p.Id }));
};
yontem(E.Panels, "Npc", function (eski) {
  eski();
  if (this.npc.Role !== "healer" || this.foot.el.querySelectorAll(".btn").length > 2) return;
  const n = this.s.Self.CountOf(OT), D = this.s.Data, kac = Math.min(10, Math.floor(n / OT_GEREK));
  this.body.Add(Text(`İksir kaynat · ${n} Yangın Otu`, "section"));
  ["health_potion", "mana_potion"].forEach((id, i) => {
    const d = D.Item(id), b = Btn(kac ? `×${kac} kaynat` : "Ot yok", "btn small" + (kac ? " primary" : ""), () => (this.s.Request("ot", 0, i, ""), setTimeout(() => this.Kind === "npc" && this.Rebuild(), 160)));
    b.SetEnabled(kac > 0);
    this.body.Add(this.Row(d, d.Name, `Tanesi ${OT_GEREK} Yangın Otu`, b));
  });
  this.body.Add(Text("Yangın Otu normal yaratıklardan düşer.", "text muted"));
});

/* ---------- Ekran ---------- */
yontem(E.Panels, "Bag", function (eski) {
  eski();
  const s = this.bagSlot >= 0 && this.equipSlot < 0 ? this.s.Self.Bag[this.bagSlot] : null;
  if (!s || !SANDIK.some((x) => x.id === s.Def.Id)) return;
  this.foot.Add(Btn("Aç", "btn primary", () => ((this.bagSlot = -1), this.s.Request("bsd", 0, 0, s.Def.Id))));
});
PENCERE.sandik = function () {
  const o = this.$sandik, D = this.s.Data, c = this.s.Self, s = SANDIK.find((x) => x.id === o?.s);
  this.title.text = s?.ad ?? "Boss Sandığı";
  this.foot.Add(Btn("Çanta", "btn", () => this.Go("bag")));
  if (!s) return;
  const kutu = el("div", "snd-kutu" + (o.yeni ? " yeni" : ""), el("i", "snd-isik"), Icon(s.id, "snd-resim").el);
  this.body.el.append(kutu, el("div", "snd-altin", `+${this.Num(o.a)} altın`));
  const l = el("div", "snd-liste");
  o.l.forEach(([id, n], i) => {
    const d = D.Item(id), k = el("div", "snd-parca" + (o.yeni ? " yeni" : ""), Icon(d.Icon, "slot-icon").el, el("b", "", d.Name + (n > 1 ? ` ×${n}` : "")), el("span", "", d.IsEquipment ? `${NADIRLIK[d.Rarity.Index]} ${E.Panels.TypeName(d)}` : "Malzeme"));
    k.style.setProperty("--renk", d.Rarity.Color);
    k.style.setProperty("--no", i);
    l.append(k);
  });
  this.body.el.append(l);
  o.yeni = false;
  const n = c.CountOf(s.id), b = Btn(n ? `Bir tane daha aç (${n})` : "Sandığın kalmadı", "btn primary", () => this.s.Request("bsd", 0, 0, s.id));
  b.SetEnabled(n > 0);
  this.foot.Add(b);
};
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "bsd") return eski(o);
  const g = oyun();
  g.Panels.$sandik = { ...JSON.parse(o.S), yeni: true };
  this.sound.Play("open", 1, 0, 0.9);
  setTimeout(() => this.sound.Play("levelup", 0.7, 0, 1.25), 520);
  if (g.Panels.Kind === "sandik") g.Panels.Rebuild();
  else g.Panels.Open ? g.Panels.Go("sandik") : g.Panels.Begin("sandik");
});
/* Türün adı: hedef çerçevesinde, ganimet penceresinde */
globalThis.$turYazi = (d) => (d?.Id.startsWith("nd_") ? " · Nadir" : d?.Tur ? " · " + TUR_AD[d.Tur] : "");
yontem(E.Panels, "Drops", function (eski) {
  eski();
  const t = this.monster.Tur ?? 0;
  this.note.text = `${TUR_AD[t]} · Seviye ${this.monster.Level}`;
  this.body.el.prepend(el("div", "text gold", TUR_YAZI[t] + "."));
});
yontem(E.Panels, "Detail", function (eski, s, e) {
  const d = eski(s, e);
  if (s.Def.Ozel) d.el.querySelector(".ekip-grup")?.after(el("div", "text ozel-esya", `${this.s.Data.Monster([...AVI].find(([, x]) => x === s.Def.Id)[0]).Name} bırakır, özellikleri sabittir`));
  return d;
});
const st = document.createElement("style");
st.textContent = `
.ozel-esya{color:#c9a6ff;font-size:13px}
.snd-kutu{position:relative;width:150px;height:132px;margin:2px auto 4px}
.snd-kutu .snd-resim{position:absolute!important;inset:0;width:100%!important;height:100%!important;margin:0!important;background-size:contain;background-position:center;background-repeat:no-repeat;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))}
.snd-isik{position:absolute;inset:-22px;background:radial-gradient(closest-side,rgba(255,206,110,.5),rgba(255,150,40,.16) 55%,transparent);border-radius:50%}
.snd-kutu.yeni .snd-resim{animation:sndSars .5s ease-in-out}.snd-kutu.yeni .snd-isik{animation:sndAc .9s .35s ease-out backwards}
@keyframes sndSars{0%,100%{transform:none}20%{transform:rotate(-5deg) scale(1.02)}40%{transform:rotate(5deg)}60%{transform:rotate(-4deg) scale(1.04)}80%{transform:rotate(3deg)}}
@keyframes sndAc{from{opacity:0;transform:scale(.2)}40%{opacity:1;transform:scale(1.35)}to{opacity:1;transform:none}}
.snd-altin{text-align:center;color:#ffd98a;font:400 17px 'AlegreyaSans-ExtraBold',sans-serif;margin-bottom:8px}
.snd-liste{display:grid;grid-template-columns:repeat(auto-fit,minmax(142px,1fr));gap:7px}
.snd-parca{position:relative;display:grid;grid-template-columns:44px 1fr;grid-template-rows:auto auto;column-gap:8px;align-items:center;padding:6px 8px;border:1px solid var(--renk);background:linear-gradient(90deg,color-mix(in srgb,var(--renk) 16%,transparent),rgba(12,9,8,.65))}
.snd-parca .slot-icon{grid-row:1/3;position:relative!important;left:auto!important;top:auto!important;width:42px!important;height:42px!important;margin:0!important}
.snd-parca b{color:var(--renk);font:400 14px/16px 'AlegreyaSans-ExtraBold',sans-serif;align-self:end}.snd-parca span{color:#b9ab95;font-size:12.5px;align-self:start}
.snd-parca.yeni{animation:sndGel .34s calc(.6s + var(--no)*.14s) ease-out backwards}
@keyframes sndGel{from{opacity:0;transform:translateY(14px) scale(.9)}}
.landscape .card-body:has(>.snd-kutu){display:grid;grid-template-columns:170px minmax(0,1fr);grid-auto-rows:max-content;column-gap:16px;align-content:start}
.landscape .card-body>.snd-kutu{grid-column:1;grid-row:1}.landscape .card-body>.snd-altin{grid-column:1;grid-row:2}.landscape .card-body>.snd-liste{grid-column:2;grid-row:1/span 3}
@media (prefers-reduced-motion:reduce){.snd-kutu.yeni *,.snd-parca.yeni{animation:none}}
`;
document.head.append(st);
