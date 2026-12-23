// ELDORIA 1.11.0: karakteri büyüten sistemler (klasik MMORPG'lerden esinlendi, kuralları ve sayıları bize ait).
//   1. Kese            taş, kitap ve cevher çantada yer tutmaz
//   2. Ruh taşı        silaha ve zırha takılır; üçü birleşip bir üst taş olur
//   3. Beceri kitabı   yeteneği Acemi'den Kusursuz'a taşır
//   4. Madencilik      dünyadaki damarlar kazılır, cevher demircide eritilir
//   5. Depo            başkentte kırk gözlük sandık
//   6. Bilge Akça      örnek toplatır, her araştırma kalıcı güç verir
//   7. Binek eğitimi   bindikçe ve besledikçe hızlanır; binekten inerek vuruş sert olur
import { yontem, sar, V, olay, Box, Text, Btn, Icon, Show, KOMUT, TOZ, AYAR, adli, oyun, tam } from "./yenilikler.js";
import { PENCERE, MENU_EK, BALIKLAR, DEFTER } from "./yasam.js";
import { yerlestir } from "./sehir.js";
const { U, E, R } = window.eldoria;
const W = E.World.prototype, P = E.Panels.prototype;
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi";
const sayi = (n) => n.toLocaleString("tr-TR");

/* ---------- Veri ---------- */
/** yer 0: silah, 1: başlık, zırh, yüzük. g: kademe başına yüzde */
export const RUH = {
  alp: { ad: "Alp Taşı", yer: 0, g: [2, 4, 7], yazi: (n) => `Saldırı +%${n}` },
  yirtici: { ad: "Yırtıcı Taşı", yer: 0, g: [1, 2, 4], yazi: (n) => `Kritik +%${n}` },
  avci: { ad: "Avcı Taşı", yer: 0, g: [4, 8, 14], yazi: (n) => `Yaratıklara karşı güç +%${n}` },
  er: { ad: "Er Taşı", yer: 0, g: [4, 8, 14], yazi: (n) => `Asker ve oyunculara karşı güç +%${n}` },
  can: { ad: "Can Taşı", yer: 1, g: [2, 4, 7], yazi: (n) => `Can +%${n}` },
  kaya: { ad: "Kaya Taşı", yer: 1, g: [2, 4, 7], yazi: (n) => `Savunma +%${n}` },
  cevik: { ad: "Çevik Taşı", yer: 1, g: [0.5, 1, 2], yazi: (n) => `Kaçınma +%${n.toLocaleString("tr-TR")}` },
};
const KADEME = ["Çatlak", "Parlak", "Kusursuz"];
export const ruhId = (tur, k) => `ruh_${tur}_${k}`;
const YUVA = [1, 1, 2, 3, 3]; // nadirliğe göre yuva
const SOKME = [0, 150, 500, 1500];
const CEVHER = [
  { id: "cevher_demir", ad: "Demir Cevheri", r: "common", f: 18, sv: 1, m: "maden_demir", desc: "Demircide Kara Cevher'e dönüşür." },
  { id: "cevher_gumus", ad: "Gümüş Cevheri", r: "rare", f: 45, sv: 2, m: "maden_gumus", desc: "Demircide Kadim Toz'a dönüşür." },
  { id: "cevher_altin", ad: "Altın Cevheri", r: "epic", f: 110, sv: 4, m: "maden_altin", desc: "Demircide Efsun Taşı'na dönüşür." },
  { id: "cevher_ay", ad: "Ay Cevheri", r: "legendary", f: 260, sv: 6, m: "maden_ay", desc: "Geceleri kendi kendine parlar. Demircide Parlak ruh taşına dönüşür." },
];
/* [x, z, yön, tür] */
export const DAMAR = [
  [-59.5, -108.9, 45, 0], [-54.4, -82, 292, 0], [37.4, -90.5, 180, 0], [49.4, -121.6, 337, 1], [35, -75.5, 337, 0],
  [-54.4, 78.5, 315, 0], [-65, 105.5, 180, 1], [-97.7, 12.1, 270, 0], [-113.2, -12.9, 225, 1], [-83.7, 5.8, 157, 0],
  [125.6, 4.7, 0, 0], [104.1, -7.4, 157, 0], [60.3, 77.7, 67, 1], [46.8, 68.5, 247, 0],
  [-60.4, -37.1, 90, 1], [-78.5, -39.3, 337, 2], [78.9, -68.8, 202, 1], [115.6, -53.5, 112, 2], [8.4, 121, 292, 2], [-4.9, 113.7, 315, 1],
  [593.6, 16, 0, 1], [555, 32.4, 337, 1], [618, -11.2, 202, 2], [560, -20.2, 0, 1], [582.9, -11.3, 112, 0],
  [-590, 12, 60, 2], [-568, 20, 200, 1], [-628, 6, 100, 2], [-604, 34, 300, 1],
  [19.2, 610.9, 45, 2], [43, 636.5, 0, 2], [27.5, 633.5, 225, 1], [-38.4, 644.8, 0, 3], [51, 580.2, 180, 2], [-49.5, 595.7, 0, 2],
  [10, -595, 135, 2], [22.3, -558.6, 67, 3], [-57.7, -574, 292, 2], [47.3, -600.4, 0, 3], [-32.9, -607.6, 337, 2],
  [574, 612, 90, 3], [628, 596, 270, 3], [590, 632, 200, 3],
];
const OCAK = [
  { al: "cevher_demir", n: 4, ver: "dark_ore", m: 1 },
  { al: "cevher_gumus", n: 4, ver: TOZ, m: 1 },
  { al: "cevher_altin", n: 4, ver: EFSUN, m: 1 },
  { al: "cevher_ay", n: 3, ver: "ruh", m: 1 },
];
/** Bilge'nin araştırmaları: hangi yaratıktan, kaç örnek, kaçıncı seviyede; g: kalıcı güç [can, saldırı, savunma, kritik] */
const ARASTIRMA = [
  { ad: "Yaban Azısı", kim: ["wild_boar", "snow_boar", "bz_domuz"], n: 10, sv: 3, g: [2, 0, 0, 0], soz: "Domuzların dişi her kış uzuyor. Nedenini bulmam için on azı getir." },
  { ad: "Kurt Pençesi", kim: ["ash_wolf", "frost_wolf", "alpha_wolf", "storm_wolf", "bz_kurt"], n: 12, sv: 5, g: [0, 1.5, 0, 0], soz: "Kurtlar aynı gece uluyor, üç krallıkta birden. Pençelerinde bir iz olmalı." },
  { ad: "Goblin Tılsımı", kim: ["ember_goblin", "bog_goblin", "goblin_chief", "bt_goblin", "kr_goblin"], n: 12, sv: 7, g: [0, 0, 3, 0], soz: "Goblinler bunları kendileri yapmıyor. Birinden alıyorlar. Kimden?" },
  { ad: "Zehir Kesesi", kim: ["ice_spider", "night_spider", "crystal_spider", "void_spider", "bt_orumcek", "cl_orumcek"], n: 14, sv: 9, g: [3, 0, 0, 0], soz: "Panzehiri bulacağım. Dikkat et, keseyi delme." },
  { ad: "Yazılı Kemik", kim: ["skeleton", "bone_archer", "bone_knight", "cl_iskelet", "gk_iskelet"], n: 14, sv: 11, g: [0, 2, 0, 0], soz: "Kemiklerin üstünde Orhun yazısı var. Hepsini yan yana dizince bir cümle çıkacak." },
  { ad: "Taş Yürek", kim: ["magma_golem", "stone_golem", "obsidian_golem", "bt_golem", "cl_golem", "kr_golem", "gk_golem"], n: 12, sv: 13, g: [0, 0, 4, 0], soz: "Golemin yüreği durduktan sonra bir saat daha atıyor. Sıcakken getir." },
  { ad: "Lanetli Mühür", kim: ["cursed_knight", "bone_knight", "cl_iskelet"], n: 15, sv: 15, g: [0, 0, 0, 1], soz: "Mühürlerin hepsinde aynı el var. Bu şövalyeleri biri çağırdı." },
  { ad: "Balbal Tozu", kim: ["bz_muhafiz", "bz_haydut", "bz_okcu"], n: 16, sv: 16, g: [4, 0, 0, 0], soz: "Bozkırın taşları konuşurmuş. Tozunu suya katınca ne dediklerini duyacağım." },
  { ad: "Batak Sazı Kökü", kim: ["bt_ork", "bt_golem", "bt_ruh", "bt_goblin"], n: 16, sv: 17, g: [0, 2, 0, 0], soz: "Orkların kemerinde kurumuş kökler var. Batağın zehri onlara işlemiyor." },
  { ad: "Gömülü Sikke", kim: ["cl_iskelet", "cl_okcu", "cl_golem"], n: 18, sv: 18, g: [0, 0, 5, 0], soz: "Sikkelerin tarihi yok. Çöl, krallıklardan eski." },
  { ad: "Kor Damlası", kim: ["kr_goblin", "kr_golem", "kr_ork", "kr_okcu", "kr_kurt"], n: 18, sv: 19, g: [0, 3, 0, 1], soz: "Kor damlası sönmüyor. Vorath'ın soluğu hâlâ içinde." },
  { ad: "Yıldız Kırığı", kim: ["gk_kurt", "gk_golem", "gk_iskelet", "gk_okcu", "gk_orumcek"], n: 20, sv: 20, g: [5, 2, 3, 1], soz: "Son parça bu. Bütün izler göğe çıkıyordu." },
];
const ORNEK_SANS = 0.45;

const NPC = [
  { on: "bilge_", role: "bilge", name: "Bilge Akça", title: "Araştırmacı", model: "npc_healer", x: 14.9, z: -1.4, lines: ["Her yaratığın bir hikâyesi var. Ben sonunu değil, başını merak ediyorum.", "Defterim doldu, bana yeni sayfa getir.", "Bildiğim kadar yaşarım, bilmediğim kadar yürürüm."] },
  { on: "depocu_", role: "depocu", name: "Depocu Rıza", title: "Eşyana gözü gibi bakar", model: "npc_merchant", x: -14.9, z: 1.6, lines: ["Kırk göz, kırk kilit. Anahtarı bende, eşyası sende.", "Sandığa giren çıkar ama eksilmez.", "Kılıcını bana bırak, uykunu rahat uyu."] },
];
const onceki = window.eldoria.hazirla;
/** Kesede duran eşyalar: kimlik -> kayıt */
export const KESE = new Map();
export const keseye = (o) => (KESE.set(o.id, o), { type: "material", level: 1, stack: 9999, ...o });
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, v) => (metin["Data/" + ad] = JSON.stringify(v));
  yaz("items", [
    ...oku("items"),
    ...Object.entries(RUH).flatMap(([t, r]) => [1, 2, 3].map((k) => keseye({ id: ruhId(t, k), name: `${KADEME[k - 1]} ${r.ad}`, rarity: ["rare", "epic", "legendary"][k - 1], price: [60, 240, 900][k - 1], icon: "ruh_" + t, desc: `${r.yer ? "Başlığa, zırha ya da yüzüğe" : "Silaha"} takılır: ${r.yazi(r.g[k - 1])}.${k < 3 ? " Üçü birleşince bir üst taş olur." : ""}` }))),
    keseye({ id: KITAP, name: "Beceri Kitabı", rarity: "epic", price: 180, icon: "beceri_kitabi", desc: "Okudukça bir yeteneğin ustalaşır: daha sert vurur, daha çabuk dolar." }),
    ...CEVHER.map((c) => keseye({ id: c.id, name: c.ad, rarity: c.r, price: c.f, icon: c.id, desc: c.desc })),
  ]);
  const z = oku("zone"), koy = oku("npcs");
  for (const c of CEVHER) (z.colliders[c.m] = { t: "c", a: 0.85, b: 0 }), z.solid?.push?.(c.m);
  DAMAR.forEach(([x, y, r, t]) => z.props.push({ m: CEVHER[t].m, x, z: y, r, s: 1, f: 3 }));
  ["fire", "ice", "shadow"].forEach((f, i) => {
    const ornek = koy.find((n) => n.id === "healer_" + f);
    for (const n of NPC) {
      const [x, y] = yerlestir(i, n.x, n.z), id = n.on + f;
      koy.push({ ...ornek, id, name: n.name, title: n.title, role: n.role, model: n.model, lines: n.lines });
      z.npcs.push({ id, x: +x.toFixed(2), z: +y.toFixed(2), yaw: +((((Math.atan2(-n.x, -n.z) * 180) / Math.PI + i * 120) % 360) + 360).toFixed(1) % 360 });
    }
  });
  yaz("zone", z);
  yaz("npcs", koy);
};

/* ---------- Kese ---------- */
const kese = (c) => (c.Ek.ks ??= {});
yontem(E.Character, "CanAdd", (eski, d, n) => (d && KESE.has(d.Id) ? true : eski(d, n)));
yontem(E.Character, "AddItem", function (eski, d, n, arti) {
  if (!d || !KESE.has(d.Id)) return eski(d, n, arti);
  if (n <= 0) return false;
  kese(this)[d.Id] = Math.min(9999, (kese(this)[d.Id] ?? 0) + n);
  return true;
});
yontem(E.Character, "CountOf", function (eski, id) {
  return KESE.has(id) ? (kese(this)[id] ?? 0) : eski(id);
});
yontem(E.Character, "RemoveItem", function (eski, id, n) {
  if (!KESE.has(id)) return eski(id, n);
  const k = kese(this), v = k[id] ?? 0;
  if (n <= 0 || v < n) return false;
  if (v === n) delete k[id];
  else k[id] = v - n;
  return true;
});

/* ---------- Kayıt ---------- */
export const DEPO = 40;
Object.defineProperty(E.Character.prototype, "Depo", {
  get() {
    return (this.$depo ??= Array(DEPO).fill(null));
  },
});
const ruhOku = (s) => String(s ?? "").split("_").map((x) => x.split(".")).filter(([t, k], i, l) => Object.hasOwn(RUH, t) && +k >= 1 && +k <= 3 && l.findIndex(([q]) => q === t) === i).map(([t, k]) => [t, +k]).slice(0, 3);
sar(E.Character, "StackJson", (eski, s) => {
  const j = eski(s);
  return s?.Rt?.length ? j.Set$String$String("r", s.Rt.map((e) => e.join(".")).join("_")) : j;
});
sar(E.Character, "StackFrom", (eski, veri, j) => {
  const s = eski(veri, j), r = s?.Def.IsEquipment ? j.$get$String("r") : null;
  if (r && !r.IsNull) s.Rt = ruhOku(r.Str("")).filter(([t]) => RUH[t].yer === (s.Def.Type === 0 ? 0 : 1)).slice(0, yuva(s));
  return s;
});
yontem(E.Character, "ToJson", function (eski) {
  const j = eski();
  if (!this.$depo?.some(Boolean)) return j;
  const l = E.Json.Arr();
  for (const s of this.Depo) l.Add$Json(E.Character.StackJson(s));
  return j.Set$String$Json("depo", l);
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j);
  if (!c) return c;
  const d = j.$get$String("depo");
  if (!d.IsNull) for (let i = 0; i < DEPO; i++) c.Depo[i] = E.Character.StackFrom(veri, d.$get$Int32(i));
  const ham = j.$get$String("ek");
  if (ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()), e = c.Ek;
    if (o.ks) for (const id of KESE.keys()) if (o.ks[id] > 0) kese(c)[id] = tam(o.ks[id], 1, 9999);
    if (Array.isArray(o.bc)) e.bc = [0, 1, 2, 3, 4].map((i) => tam(o.bc[i], 0, 10));
    if (Array.isArray(o.bs)) e.bs = [0, 1, 2, 3, 4].map((i) => tam(o.bs[i], 0, 9));
    if (Array.isArray(o.md)) e.md = [tam(o.md[0], 0, 1e6), tam(o.md[1], 0, 1e6)];
    if (Array.isArray(o.bi)) e.bi = [tam(o.bi[0], 0, ARASTIRMA.length), tam(o.bi[1], 0, 99)];
    if (o.be) e.be = tam(o.be, 0, 1e6);
  } catch {}
  return c;
});

/* ---------- Ruh taşı ---------- */
export const yuva = (s) => YUVA[s.Def.Rarity.Index] ?? 1;
const yeri = (p, k) => (k.S[0] === "e" ? p.C.Equip[k.N] : p.C.Bag[k.N]);
KOMUT.rth = function (p, k) {
  const s = yeri(p, k), [t, kd] = (k.S.split(":")[1] ?? "").split("."), r = RUH[t];
  if (!s?.Def.IsEquipment || !r || !(+kd >= 1 && +kd <= 3)) return;
  const l = (s.Rt ??= []);
  if (r.yer !== (s.Def.Type === 0 ? 0 : 1)) return this.Fail(p, r.yer ? "Bu taş silaha takılmaz." : "Bu taş yalnız silaha takılır.");
  if (l.length >= yuva(s)) return this.Fail(p, "Boş yuva kalmadı.");
  if (l.some(([q]) => q === t)) return this.Fail(p, "Aynı taştan ikincisi takılmaz.");
  if (!p.C.RemoveItem(ruhId(t, kd), 1)) return;
  l.push([t, +kd]);
  if (k.S[0] === "e") p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "rth", N: 1, S: this.Data.Item(ruhId(t, kd)).Name, OnlyFor: p.Id }));
};
/** Id: kaçıncı yuva */
KOMUT.rts = function (p, k) {
  const s = yeri(p, k), r = s?.Rt?.[k.Id];
  if (!r) return;
  if (p.C.Gold < SOKME[r[1]]) return this.Fail(p, "Altının yetmiyor.");
  p.C.Gold -= SOKME[r[1]];
  s.Rt.splice(k.Id, 1);
  this.Ver(p, ruhId(...r), 1);
  if (k.S[0] === "e") p.RefreshStats();
  p.Touch();
};
/** S: tür, N: kademe. Üç taş bir üstü olur. */
KOMUT.rbr = function (p, k) {
  if (!Object.hasOwn(RUH, k.S) || !(k.N === 1 || k.N === 2) || !p.C.RemoveItem(ruhId(k.S, k.N), 3)) return;
  this.Ver(p, ruhId(k.S, k.N + 1), 1);
  this.Emit(olay({ T: "rth", N: 2, S: this.Data.Item(ruhId(k.S, k.N + 1)).Name, OnlyFor: p.Id }));
};
W.RuhAt = function (kd = 1) {
  const l = Object.keys(RUH);
  return ruhId(l[this.rng.Int(0, l.length - 1)], kd);
};
const guc = Object.getOwnPropertyDescriptor(E.ItemStack.prototype, "Power").get;
Object.defineProperty(E.ItemStack.prototype, "Power", {
  configurable: true,
  get() {
    return Math.trunc(guc.call(this) * (1 + (this.Rt ?? []).reduce((a, [, k]) => a + k * 0.012, 0)));
  },
});
const birikim = (c) => ARASTIRMA.slice(0, c.Ek.bi?.[0] ?? 0).reduce((t, a) => t.map((x, i) => x + a.g[i]), [0, 0, 0, 0]);
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), t = Object.fromEntries(Object.keys(RUH).map((k) => [k, 0]));
  for (const e of this.Equip) for (const [k, n] of e?.Rt ?? []) t[k] += RUH[k].g[n - 1];
  this.$rt = t;
  const b = birikim(this), bn = binekSv(this.Ek.be ?? 0) - 1;
  s.Hp = Math.trunc(s.Hp * (1 + (t.can + b[0] + bn * 0.3) / 100));
  s.Atk = Math.round(s.Atk * (1 + (t.alp + b[1]) / 100));
  s.Def = Math.round(s.Def * (1 + (t.kaya + b[2]) / 100));
  s.Crit += (t.yirtici + b[3]) / 100;
  s.Dodge = (s.Dodge || 0) + t.cevik / 100;
  return s;
});
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  const t = p.C?.$rt;
  if (t) n *= 1 + (m.Def.Faction >= 0 || /^(rakip_|arena_|baskin_|ova_|er_|kale_)/.test(m.Def.Id) ? t.er : t.avci) / 100;
  if (p.$akin) {
    if (this.Time < p.$akin) {
      n *= 1 + 0.03 * binekSv(p.C.Ek.be ?? 0);
      this.Emit(olay({ T: "akn", X: m.Pos.X, Z: m.Pos.Z, OnlyFor: p.Id }));
    }
    p.$akin = 0;
  }
  eski(p, m, Math.round(n), i);
});

/* ---------- Beceri kitabı ---------- */
export const RUTBE = (r) => (r <= 0 ? "Acemi" : r < 5 ? "Usta M" + r : r < 10 ? "Büyük Usta G" + (r - 4) : "Kusursuz P");
const KISA = (r) => (r <= 0 ? "" : r < 5 ? "M" + r : r < 10 ? "G" + (r - 4) : "P");
const kitapGerek = (r) => 1 + Math.floor(r / 3);
const kitapSans = (r, s) => Math.min(1, (r < 4 ? 1 : r < 9 ? 0.7 : 0.45) + s * 0.15);
const ustaca = new Map();
yontem(E.Character, "SkillAt", function (eski, veri, i) {
  const s = eski(veri, i), r = this.Ek.bc?.[i] ?? 0;
  if (!s || !r) return s;
  const k = s.Id + r;
  let t = ustaca.get(k);
  if (t?.$asil !== s) {
    t = Object.assign(Object.create(Object.getPrototypeOf(s)), s, { Power: s.Power * (1 + 0.04 * r), Shield: s.Shield * (1 + 0.04 * r), Cooldown: s.Cooldown * (1 - 0.015 * r), $asil: s, $r: r });
    if (s.Type === "buff" && s.StatusVal) t.StatusVal = s.StatusVal * (1 + 0.02 * r);
    ustaca.set(k, t);
  }
  return t;
});
KOMUT.kit = function (p, k) {
  const i = k.N, s = i >= 0 && i < 5 ? p.C.SkillAt(this.Data, i) : null;
  if (!s) return;
  if (p.C.Level < E.Character.UnlockLevel(i, s)) return this.Fail(p, "Bu yetenek henüz açılmadı.");
  const e = p.C.Ek, r = (e.bc ??= [0, 0, 0, 0, 0]), b = (e.bs ??= [0, 0, 0, 0, 0]);
  if (r[i] >= 10) return;
  if (!p.C.RemoveItem(KITAP, kitapGerek(r[i]))) return this.Fail(p, `${kitapGerek(r[i])} Beceri Kitabı gerekiyor.`);
  const oldu = this.rng.Chance(kitapSans(r[i], b[i]));
  if (oldu) r[i]++, (b[i] = 0);
  else b[i] = Math.min(9, b[i] + 1);
  p.Touch();
  this.Emit(olay({ T: "kit", N: r[i], Flag: oldu ? 1 : 0, S: s.Name, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};

/* ---------- Ganimet ---------- */
yontem(E.World, "RollLoot", function (eski, p, m) {
  const once = this.loot.Count;
  eski(p, m);
  if (m.Sinama || m.Def.Faction >= 0) return;
  const gok = m.Def.Id === "gok_tasi", L = m.Def.Level, son = this.loot.Count > once ? this.loot.a[this.loot.Count - 1] : null;
  const at = (id) => (son && son.Owner === p.Id ? son.Items.Add(new E.ItemStack().$ctor(this.Data.Item(id), 1, 0)) : this.Ver(p, id, 1));
  const z = () => this.rng.Range(0, 1);
  if (gok ? z() < 0.8 : m.Def.Boss ? z() < 0.55 : L >= 4 && z() < 0.009) at(this.RuhAt((gok || m.Def.Boss) && z() < 0.25 ? 2 : 1));
  if (m.Def.Boss ? z() < 0.45 : gok ? z() < 0.35 : L >= 6 && z() < 0.007) at(KITAP);
});

/* ---------- Madencilik ---------- */
const madenSv = (xp) => Math.min(10, 1 + Math.floor(Math.sqrt(xp / 25)));
export const damarYakin = (pos, pay = 3.1) => DAMAR.findIndex(([x, z]) => Math.hypot(x - pos.X, z - pos.Z) < pay);
const DINLEN = 240;
/** Tek kazma darbesi: görüntü ve ses */
KOMUT.kzv = function (p, k) {
  const d = DAMAR[k.N];
  if (!d || p.Binek || this.Time < p.CombatUntil || Math.hypot(d[0] - p.Pos.X, d[1] - p.Pos.Z) > 4) return;
  this.Face(p, V(d[0], d[1]));
  p.Play(2, this.Time + 0.5);
  this.Emit(olay({ T: "kzv", Src: p.Id, X: d[0], Z: d[1], N: d[3], Flag: k.Id }));
};
/** N: damar, Id: üç vuruşun toplam isabeti (0-6) */
KOMUT.kaz = function (p, k) {
  const d = DAMAR[k.N], c = d && CEVHER[d[3]], m = (p.$mdn ??= new Map());
  if (!d || Math.hypot(d[0] - p.Pos.X, d[1] - p.Pos.Z) > 4 || this.Time < (p.$kaz ?? 0)) return;
  const kalan = (m.get(k.N) ?? 0) - this.Time, sv = madenSv(p.C.Ek.md?.[0] ?? 0), is = tam(k.Id, 0, 6);
  if (kalan > 0) return this.Fail(p, `Damar tükendi, ${Math.ceil(kalan / 60)} dakikada dolar.`);
  if (sv < c.sv) return this.Fail(p, `Bu damar için madencilik ${c.sv}. seviye gerekir.`);
  p.$kaz = this.Time + 1.5;
  m.set(k.N, this.Time + DINLEN);
  const e = (p.C.Ek.md ??= [0, 0]);
  const n = 1 + Math.floor(is / 2) + (this.rng.Chance(0.06 * sv) ? 1 : 0);
  e[0] = Math.min(1e6, e[0] + 3 + is + d[3] * 2);
  e[1] = Math.min(1e6, e[1] + n);
  this.Ver(p, c.id, n);
  if (this.rng.Chance(0.05 + 0.02 * is)) this.Ver(p, this.RuhAt(d[3] === 3 && this.rng.Chance(0.4) ? 2 : 1), 1);
  this.GainXp(p, Math.round(6 + p.C.Level * 2.2));
  p.Touch();
  const yeni = madenSv(e[0]);
  this.Emit(olay({ T: "mdn", N: k.N, Dur: DINLEN, Flag: yeni > sv ? yeni : 0, OnlyFor: p.Id }));
};
/** N: ocak sırası */
KOMUT.erit = function (p, k) {
  const o = OCAK[k.N];
  if (!o || this.NearNpc(p, "smith") == null) return;
  if (!p.C.RemoveItem(o.al, o.n)) return this.Fail(p, "Cevherin yetmiyor.");
  this.Ver(p, o.ver === "ruh" ? this.RuhAt(2) : o.ver, o.m);
  this.Emit(olay({ T: "ert", OnlyFor: p.Id }));
};
/** Kesedekini sat. S: eşya, N: adet */
KOMUT.kst = function (p, k) {
  const d = KESE.has(k.S) ? this.Data.Item(k.S) : null, n = tam(k.N, 1, 9999);
  if (!d || !p.C.RemoveItem(d.Id, n)) return;
  const al = Math.max(1, Math.floor(d.Price * 0.35)) * n;
  p.C.Gold = E.World.AddGold(p.C.Gold, al);
  p.Touch();
  this.Emit(olay({ T: "gold", N: al, Flag: 9, OnlyFor: p.Id }));
};

/* ---------- Depo ---------- */
/** Id 0: çantadan koy, 1: depodan al. N: göz */
KOMUT.dep = function (p, k) {
  if (!this.Zone.InSafeZone(p.Pos)) return this.Fail(p, "Depo yalnız başkentte açılır.");
  const [a, b] = k.Id ? [p.C.Depo, p.C.Bag] : [p.C.Bag, p.C.Depo], s = a[k.N];
  if (!s) return;
  if (s.Def.Stack > 1)
    for (const y of b)
      if (y && y.Def === s.Def && y.Plus === s.Plus && s.Count > 0) {
        const n = Math.min(s.Count, y.Def.Stack - y.Count);
        y.Count += n;
        s.Count -= n;
      }
  if (s.Count > 0) {
    const bos = b.findIndex((x) => x == null);
    if (bos < 0) return p.Touch(), this.Fail(p, k.Id ? "Çantan dolu." : "Depo dolu.");
    b[bos] = s;
  }
  a[k.N] = null;
  p.Touch();
};

/* ---------- Bilge Akça ---------- */
const arastirma = (c) => ARASTIRMA[c.Ek.bi?.[0] ?? 0];
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef) {
  eski(p, tip, hedef);
  if (tip !== "kill") return;
  const a = arastirma(p.C);
  if (!a || p.C.Level < a.sv || !a.kim.includes(hedef)) return;
  const e = (p.C.Ek.bi ??= [0, 0]);
  if (e[1] >= a.n || !this.rng.Chance(ORNEK_SANS)) return;
  e[1]++;
  p.Touch();
  this.Emit(olay({ T: "orn", N: e[1], Flag: a.n, S: a.ad, OnlyFor: p.Id }));
});
KOMUT.byo = function (p) {
  const a = arastirma(p.C), e = p.C.Ek.bi;
  if (!a || !e || e[1] < a.n) return;
  const no = ++e[0];
  e[1] = 0;
  p.RefreshStats();
  const L = p.C.Level;
  this.Odullendir(p, { altin: 80 + L * 20, xp: L < 20 ? Math.round(E.GameData.XpForNext(L) * 0.12) : 600, esya: [[KITAP, 1 + Math.floor(no / 4)], [this.RuhAt(no > 5 ? 2 : 1), 1]] });
  this.Emit(olay({ T: "byo", N: no, S: a.ad, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};

/* ---------- Binek eğitimi ---------- */
const binekUst = (s) => 40 * s * (s + 1); // s. seviyeyi bitirmek için toplam
export function binekSv(xp) {
  let s = 1;
  while (s < 20 && xp >= binekUst(s)) s++;
  return s;
}
const YEM = [20, 60, 180];
W.BinekXp = function (p, n) {
  const e = p.C.Ek, once = binekSv(e.be ?? 0);
  e.be = Math.min(binekUst(19), (e.be ?? 0) + n);
  const sv = binekSv(e.be);
  if (sv > once) {
    p.RefreshStats();
    p.Touch();
    this.Emit(olay({ T: "bsv", N: sv, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  }
};
/** N 0-2: bineği balıkla besle */
KOMUT.yem = function (p, k) {
  if (!(k.N >= 0 && k.N <= 2) || binekSv(p.C.Ek.be ?? 0) >= 20 || !p.C.RemoveItem(BALIKLAR[k.N], 1)) return;
  this.BinekXp(p, YEM[k.N]);
  p.Touch();
};
yontem(E.World, "StepPlayer", function (eski, p) {
  const bindi = p.Binek, x = p.Pos.X, z = p.Pos.Z;
  eski(p);
  if (!bindi) return;
  if (p.Binek) {
    const u = Math.hypot(p.Pos.X - x, p.Pos.Z - z);
    if (u < 3) p.$byol = (p.$byol ?? 0) + u;
    if (p.$byol > 100) (p.$byol -= 100), this.BinekXp(p, 10);
  } else if (this.Time < p.CombatUntil && !p.Dead) p.$akin = this.Time + 4;
});
yontem(E.World, "Spend", function (eski, p, n, y) {
  const b = p.Binek && !p.$gok;
  eski(p, n, y);
  if (b) p.$akin = this.Time + 4;
});
const hiz = Object.getOwnPropertyDescriptor(E.Player.prototype, "Speed").get;
Object.defineProperty(E.Player.prototype, "Speed", {
  configurable: true,
  get() {
    return hiz.call(this) * (this.Binek ? 1 + 0.01 * (binekSv(this.C.Ek.be ?? 0) - 1) : 1);
  },
});

/* ---------- Olaylar ---------- */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  const h = this.hud, b = () => this.fx.Ground(V(o.X, o.Z)), ust = (y) => U.Vector3.op_Addition(b(), new U.Vector3(0, y, 0)), renk = (...a) => new U.Color(...a);
  switch (o.T) {
    case "rth":
      this.sound.Play(o.N === 2 ? "levelup" : "buff", 0.9, 0, o.N === 2 ? 1.2 : 0.95);
      return h.Toast(o.N === 2 ? `Taşlar birleşti: ${o.S}` : `${o.S} takıldı`, true);
    case "kit":
      this.sound.Play(o.Flag ? "levelup" : "hurt", 0.9, 0, 1.1);
      if (!o.Flag) return h.Toast("Okudun ama kavrayamadın. Şansın arttı.", false);
      this.fx.Column(b(), renk(0.45, 0.7, 1));
      return h.Banner(o.S, `Artık ${RUTBE(o.N)}`, 2.6);
    case "kzv": {
      const t = [renk(0.8, 0.8, 0.85), renk(0.9, 0.95, 1), renk(1, 0.8, 0.35), renk(0.5, 0.85, 1)][o.N];
      const v = () => {
        this.fx.Sparks(ust(0.75), t, 10 + o.Flag * 8, 3 + o.Flag);
        this.sound.Play("anvil", 0.55 + 0.2 * o.Flag, E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos), 1.25 - 0.12 * o.Flag);
      };
      return void setTimeout(v, 230);
    }
    case "mdn":
      (h.$mdn ??= new Map()).set(o.N, U.Time.unscaledTime + o.Dur);
      if (o.Flag) h.Banner("Madencilik " + o.Flag, CEVHER.some((c) => c.sv === o.Flag) ? CEVHER.find((c) => c.sv === o.Flag).ad.replace(" Cevheri", "") + " damarını artık kazabilirsin" : "Daha çok cevher çıkarıyorsun", 2.6);
      return;
    case "ert":
      return this.sound.Play("anvil", 0.9, 0, 0.85);
    case "orn":
      this.sound.Play("loot", 0.7, 0, 1.3);
      return h.Toast(`Örnek: ${o.S} ${o.N}/${o.Flag}${o.N >= o.Flag ? " · Bilge Akça bekliyor" : ""}`, true);
    case "byo":
      this.fx.Column(b(), renk(0.5, 1, 0.6));
      this.sound.Play("levelup", 1, 0, 1.05);
      return h.Banner(`${o.N}. araştırma bitti`, "Gücün kalıcı olarak arttı", 3);
    case "bsv":
      this.fx.Column(b(), renk(1, 0.8, 0.35));
      this.sound.Play("levelup", 0.9, 0, 0.9);
      return h.Banner("Bineğin " + o.N + ". seviye", "Daha hızlı, inerken vuruşun daha sert", 2.4);
    case "akn":
      this.fx.Burst(V(o.X, o.Z), 3.2, renk(1, 0.75, 0.3), false);
      return this.sound.Play("slam", 0.7, 0, 1.25);
  }
  eski(o);
});

/* ---------- Ekran: kazma düğmesi ve kazı ---------- */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const b = adli(Btn("", "interact olta kazma hidden", () => this.$kazBasla()), "kazma");
  b.Add(Icon("kazma", "interact-icon"));
  b.Add(adli(Text("Kaz", "interact-text"), "kazma-yazi"));
  kok.Q("interact").el.after(b.el);
  this.$kazma = { b, yazi: b.Q("kazma-yazi") };
  return this;
});
yontem(E.Hud, "Begin", function (eski, s) {
  this.$kazi?.kapat();
  this.$mdn = new Map();
  eski(s);
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const n = U.Time.unscaledTime, i = s.Latest.Dead || this.$kazi || this.$balik || this.$sinama || window.eldoria.havada?.(s) ? -1 : damarYakin(s.SelfPos);
  Show(this.$kazma.b, i >= 0 && !oyun().interactKind);
  if (i >= 0) {
    const k = (this.$mdn?.get(i) ?? 0) - n, c = CEVHER[DAMAR[i][3]];
    this.$kazma.no = i;
    const y = k > 0 ? `Damar dolar: ${Math.floor(k / 60)}:${String(Math.floor(k % 60)).padStart(2, "0")}` : madenSv(s.Self.Ek.md?.[0] ?? 0) < c.sv ? `${c.ad}: madencilik ${c.sv}` : `${c.ad.replace(" Cevheri", "")} damarını kaz`;
    if (this.$kazma.yazi.text !== y) this.$kazma.yazi.text = y;
    this.$kazma.b.EnableInClassList("sonuk", k > 0);
  }
  this.$kazi?.kare(n, s);
});
/* Üç vuruş: ibre parlak dilimdeyken dokun. */
E.Hud.prototype.$kazBasla = function () {
  const o = oyun(), s = o.Session, no = this.$kazma.no;
  if (this.$kazi || !s || s.Latest.InCombat || (this.$mdn?.get(no) ?? 0) > U.Time.unscaledTime) return;
  if (madenSv(s.Self.Ek.md?.[0] ?? 0) < CEVHER[DAMAR[no][3]].sv) return this.Toast(`Madencilik ${CEVHER[DAMAR[no][3]].sv}. seviye gerekir`, false);
  o.StopRoute();
  const el = document.createElement("div");
  el.className = "balik-kutu kazi-kutu";
  el.dataset.faz = "cek";
  el.innerHTML = `<p class="balik-yazi"></p><div class="balik-cubuk"><i class="balik-hedef"></i><i class="balik-usta"></i><i class="balik-ibre"></i></div><div class="kazi-nokta"><i></i><i></i><i></i></div><div class="balik-alt"><button type="button" class="Button btn small">Bırak</button></div>`;
  this.root.el.append(el);
  const q = (c) => el.querySelector("." + c), nk = el.querySelectorAll(".kazi-nokta i");
  const k = { vurus: 0, isabet: 0, yer: s.SelfPos.$c(), bekle: 0 };
  const kur = () => {
    k.bas = U.Time.unscaledTime;
    k.hiz = 2.5 + k.vurus * 0.55 + Math.random() * 0.6;
    k.hedef = 0.2 + Math.random() * 0.6;
    q("balik-hedef").style.left = (k.hedef - 0.14) * 100 + "%";
    q("balik-usta").style.left = (k.hedef - 0.045) * 100 + "%";
    q("balik-yazi").textContent = "Parlak çatlağa vur";
  };
  kur();
  k.kapat = () => (el.remove(), (this.$kazi = null));
  k.kare = (n, ses) => {
    if (E.Vec2.Distance(ses.SelfPos, k.yer) > 0.8 || ses.Latest.Dead || ses.Latest.InCombat || o.Panels.Open) return k.kapat();
    if (k.bekle) {
      if (n > k.bekle) (k.bekle = 0), k.vurus >= 3 ? (s.Request("kaz", k.isabet, no, ""), k.kapat()) : kur();
      return;
    }
    k.x = 0.5 + 0.5 * Math.sin((n - k.bas) * k.hiz);
    q("balik-ibre").style.left = (k.x * 100).toFixed(1) + "%";
  };
  k.dokun = () => {
    if (k.bekle) return;
    const u = Math.abs((k.x ?? 0) - k.hedef), i = u < 0.045 ? 2 : u < 0.14 ? 1 : 0;
    nk[k.vurus].dataset.i = i;
    k.isabet += i;
    k.vurus++;
    q("balik-yazi").textContent = ["Boşa gitti", "İyi vuruş", "Tam çatlağa!"][i];
    s.Request("kzv", i, no, "");
    k.bekle = U.Time.unscaledTime + 0.75;
  };
  el.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    if (!e.target.closest("button")) k.dokun();
  });
  el.querySelector("button").addEventListener("click", (e) => (e.stopPropagation(), k.kapat()));
  this.$kazi = k;
};
/* Yetenek düğmesinde ustalık rozeti */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const im = (s.Self.Ek.bc ?? []).join() + s.Self.Spec;
  if (this.$bcIm === im && this.$bcSes === s) return;
  this.$bcIm = im;
  this.$bcSes = s;
  for (let i = 0; i < 5; i++) {
    const d = this.root.Q("skill-" + i)?.el;
    if (!d) continue;
    let r = d.querySelector(".beceri-rozet");
    const y = KISA(s.Self.Ek.bc?.[i] ?? 0);
    if (!y) r?.remove();
    else {
      if (!r) d.append((r = Object.assign(document.createElement("i"), { className: "beceri-rozet" })));
      r.textContent = y;
      r.dataset.k = y[0];
    }
  }
});

/* ---------- Pencereler ---------- */
const menuye = (p) => p.foot.Add(Btn("Menü", "btn", () => p.Go("menu")));
const cubuk = (n, t) => {
  const b = Box("gel-cubuk", []);
  b.el.innerHTML = `<i style="width:${Math.min(100, (n / Math.max(1, t)) * 100).toFixed(1)}%"></i>`;
  return b;
};
/* Eşya ayrıntısı: yuvalar */
yontem(E.Panels, "Detail", function (eski, s, e) {
  const d = eski(s, e);
  if (!s.Def.IsEquipment) return d;
  for (const [t, k] of s.Rt ?? []) d.Add(Text(`◆ ${KADEME[k - 1]} ${RUH[t].ad}: ${RUH[t].yazi(RUH[t].g[k - 1])}`, "text ruh k" + k));
  const bos = yuva(s) - (s.Rt?.length ?? 0);
  if (bos > 0) d.Add(Text("◇ ".repeat(bos).trim() + ` ${bos} boş ruh taşı yuvası`, "text ruh bos"));
  return d;
});
yontem(E.Panels, "Bag", function (eski) {
  eski();
  const c = this.s.Self, kus = this.equipSlot >= 0, i = kus ? this.equipSlot : this.bagSlot, s = i < 0 ? null : kus ? c.Equip[i] : c.Bag[i];
  if (!s) {
    const n = Object.values(c.Ek.ks ?? {}).reduce((a, b) => a + b, 0);
    const b = Btn(`Kese${n ? ` (${sayi(n)})` : ""}`, "btn", () => this.Go("kese"));
    this.foot.el.insertBefore(b.el, this.foot.el.firstChild);
    return;
  }
  if (!s.Def.IsEquipment) return;
  const b = Btn("Ruh taşı", "btn", () => {
    this.$is = { i, kus };
    this.Go("ruh");
  });
  this.foot.el.insertBefore(b.el, this.foot.el.lastChild);
});
const taslar = (c) => Object.keys(RUH).flatMap((t) => [3, 2, 1].map((k) => [t, k, c.CountOf(ruhId(t, k))])).filter(([, , n]) => n > 0);
PENCERE.ruh = function () {
  const s = this.$Is(), c = this.s.Self, yk = this.$is?.kus ? "e:" : "b:";
  this.title.text = "Ruh taşı";
  this.note.text = this.Num(c.Gold) + " altın";
  this.foot.Add(Btn("Geri", "btn", () => this.Go("bag")));
  if (!s?.Def.IsEquipment) return;
  this.body.Add(this.Detail(s, s));
  (s.Rt ?? []).forEach(([t, k], i) => {
    const d = this.s.Data.Item(ruhId(t, k)), b = Btn(`Sök (${sayi(SOKME[k])})`, "btn small", () => this.s.Request("rts", i, this.$is.i, yk));
    b.SetEnabled(c.Gold >= SOKME[k]);
    this.body.Add(this.Row(d, d.Name, RUH[t].yazi(RUH[t].g[k - 1]), b));
  });
  const uyar = taslar(c).filter(([t]) => RUH[t].yer === (s.Def.Type === 0 ? 0 : 1) && !(s.Rt ?? []).some(([q]) => q === t));
  const dolu = (s.Rt?.length ?? 0) >= yuva(s);
  this.body.Add(Text(dolu ? "Bütün yuvalar dolu" : "Takılabilecek taşların", "section"));
  if (!dolu)
    for (const [t, k, n] of uyar) {
      const d = this.s.Data.Item(ruhId(t, k));
      this.body.Add(this.Row(d, `${d.Name} ×${n}`, RUH[t].yazi(RUH[t].g[k - 1]), Btn("Tak", "btn small primary", () => this.s.Request("rth", 0, this.$is.i, `${yk}${t}.${k}`))));
    }
  if (!dolu && !uyar.length) this.body.Add(Text(`Bu eşyaya uyan taşın yok. ${s.Def.Type === 0 ? "Silaha Alp, Yırtıcı, Avcı ve Er" : "Başlık, zırh ve yüzüğe Can, Kaya ve Çevik"} taşları takılır.`, "text"));
  this.body.Add(Text("Taşlar gök taşından, patronlardan, damarlardan ve arada sıradan yaratıklardan düşer. Nadir eşyanın yuvası daha çoktur.", "text muted"));
};
PENCERE.kese = function () {
  const c = this.s.Self, l = taslar(c);
  this.title.text = "Kese";
  this.note.text = this.Num(c.Gold) + " altın";
  this.body.Add(Text("Ruh taşların, kitapların ve cevherin burada durur, çantanda yer tutmaz.", "text muted"));
  const sat = (d, n) => Btn(`Sat (${sayi(Math.max(1, Math.floor(d.Price * 0.35)))})`, "btn small", () => this.s.Request("kst", 0, 1, d.Id));
  if (l.length) this.body.Add(Text("Ruh taşları", "section"));
  for (const [t, k, n] of l) {
    const d = this.s.Data.Item(ruhId(t, k));
    const b = k < 3 && n >= 3 ? Btn("Birleştir", "btn small primary", () => this.s.Request("rbr", 0, k, t)) : sat(d, n);
    this.body.Add(this.Row(d, `${d.Name} ×${n}`, RUH[t].yazi(RUH[t].g[k - 1]) + (k < 3 && n < 3 ? ` · üst taş için ${3 - n} daha` : ""), b));
  }
  const diger = [KITAP, ...CEVHER.map((q) => q.id)].filter((id) => c.CountOf(id));
  if (diger.length) this.body.Add(Text("Kitap ve cevher", "section"));
  for (const id of diger) {
    const d = this.s.Data.Item(id), n = c.CountOf(id);
    this.body.Add(this.Row(d, `${d.Name} ×${n}`, d.Desc, id === KITAP ? Btn("Oku", "btn small primary", () => this.Go("beceri")) : sat(d, n)));
  }
  if (!l.length && !diger.length) this.body.Add(Text("Kesen boş. Gök taşı kır, damar kaz, patron avla.", "text"));
  menuye(this);
};
PENCERE.beceri = function () {
  const c = this.s.Self, n = c.CountOf(KITAP);
  this.title.text = "Beceriler";
  this.note.text = n + " kitap";
  this.body.Add(Text("Her basamak yeteneği %4 güçlendirir, %1,5 çabuk doldurur. Kitap yaratıklardan, patronlardan ve Bilge Akça'dan gelir.", "text muted"));
  for (let i = 0; i < 5; i++) {
    const s = c.SkillAt(this.s.Data, i);
    if (!s) {
      this.Satir("lock", "Uzmanlık yeteneği", "10. seviyede uzmanlığını seçince açılır", Text("", "text"));
      continue;
    }
    const r = c.Ek.bc?.[i] ?? 0, sv = E.Character.UnlockLevel(i, s), g = kitapGerek(r), sans = Math.round(kitapSans(r, c.Ek.bs?.[i] ?? 0) * 100);
    const b = r >= 10 ? Text("En üst", "text gold") : Btn(`Oku (${g})`, "btn small" + (n >= g ? " primary" : ""), () => this.s.Request("kit", 0, i, ""));
    if (r < 10) b.SetEnabled(n >= g && c.Level >= sv);
    const alt = c.Level < sv ? `${sv}. seviyede açılır` : `${RUTBE(r)}${r ? ` · güç +%${r * 4}` : ""}${r < 10 ? ` · sonraki ${KISA(r + 1)}, şans %${sans}` : ""}`;
    const satir = Box("item-row", [Icon(s.Icon, "slot-icon"), Box("item-row-body", [Text(s.Name, "item-row-title"), Text(alt, "item-row-sub"), cubuk(r, 10)]), b]);
    this.body.Add(satir);
  }
  menuye(this);
};
PENCERE.depo = function () {
  const c = this.s.Self, acik = this.s.Data.Zone.InSafeZone(this.s.SelfPos), dolu = c.Depo.filter(Boolean).length;
  this.title.text = "Depo";
  this.note.text = `${dolu}/${DEPO}`;
  this.body.Add(Text(acik ? "Dokunduğun eşya yer değiştirir: üstteki depo, alttaki çantan." : "Depon güvende. Eşya koyup almak için başkente dön.", "text " + (acik ? "muted" : "gold")));
  const kutu = (l, id) => {
    const w = Box("wrap", []);
    l.forEach((s, i) => w.Add(this.Slot(s, false, null, () => s && acik && this.s.Request("dep", id, i, ""))));
    this.body.Add(w);
  };
  kutu(c.Depo, 1);
  this.body.Add(Text(`Çanta ${c.Bag.filter(Boolean).length}/24`, "section"));
  kutu(c.Bag, 0);
  menuye(this);
};
const gucYaz = (g) => [g[0] && `can +%${g[0]}`, g[1] && `saldırı +%${sayi(g[1])}`, g[2] && `savunma +%${g[2]}`, g[3] && `kritik +%${g[3]}`].filter(Boolean).join(", ");
PENCERE.bilge = function () {
  const c = this.s.Self, [no, n] = c.Ek.bi ?? [0, 0], a = ARASTIRMA[no], t = birikim(c);
  this.title.text = "Bilge Akça";
  this.note.text = `${no}/${ARASTIRMA.length} araştırma`;
  if (a) {
    const adlar = [...new Set(a.kim.map((id) => this.s.Data.Monster(id)?.Name).filter(Boolean))];
    this.body.Add(Text(`${no + 1}. araştırma: ${a.ad}`, "section first"));
    this.body.Add(Text(a.soz, "text"));
    if (c.Level < a.sv) this.body.Add(Text(`${a.sv}. seviyede başlar.`, "text gold"));
    else {
      this.body.Add(E.Panels.Stat("Örnek", `${n}/${a.n}`, n >= a.n ? "up" : ""));
      this.body.Add(cubuk(n, a.n));
      this.body.Add(Text("Şunlardan çıkar: " + adlar.join(", ") + ".", "text muted"));
    }
    this.body.Add(Text(`Ödül: kalıcı ${gucYaz(a.g)}; ayrıca Beceri Kitabı ve ruh taşı.`, "text"));
    const b = Btn("Örnekleri ver", "btn primary", () => this.s.Request("byo", 0, 0, ""));
    b.SetEnabled(n >= a.n);
    menuye(this);
    this.foot.Add(b);
  } else {
    this.body.Add(Text("Bütün araştırmalar bitti. Defterimin son sayfasına senin adını yazdım.", "text"));
    menuye(this);
  }
  if (no) this.body.Add(Text(`Şimdiye kadar kazandığın: ${gucYaz(t)}.`, "text gold"));
};
PENCERE.maden = function () {
  const c = this.s.Self, [xp, top] = c.Ek.md ?? [0, 0], sv = madenSv(xp), alt = 25 * (sv - 1) ** 2, ust = 25 * sv ** 2, h = oyun().Hud, n0 = U.Time.unscaledTime, ben = this.s.SelfPos;
  this.title.text = "Madencilik";
  this.note.text = "Seviye " + sv;
  this.body.Add(E.Panels.Stat("Sonraki seviye", sv >= 10 ? "en üst" : `${xp - alt}/${ust - alt}`, ""));
  this.body.Add(cubuk(sv >= 10 ? 1 : xp - alt, sv >= 10 ? 1 : ust - alt));
  this.body.Add(Text(`Şimdiye kadar ${sayi(top)} cevher çıkardın. Damar dört dakikada dolar.`, "text muted"));
  this.body.Add(Text("Yakındaki damarlar", "section"));
  DAMAR.map((d, i) => ({ d, i, u: Math.hypot(d[0] - ben.X, d[1] - ben.Z) })).filter((q) => q.u < 260).sort((a, b) => a.u - b.u).slice(0, 6).forEach(({ d, i, u }) => {
    const q = CEVHER[d[3]], k = (h.$mdn?.get(i) ?? 0) - n0, b = Btn("Git", "btn small" + (k > 0 || sv < q.sv ? "" : " primary"), () => (this.Close(), oyun().WalkTo(V(d[0] + Math.sin((d[2] * Math.PI) / 180) * 1.7, d[1] + Math.cos((d[2] * Math.PI) / 180) * 1.7), 0)));
    this.Satir(q.id, `${q.ad.replace(" Cevheri", "")} damarı · ${Math.round(u)} m`, k > 0 ? `${Math.ceil(k / 60)} dakikada dolar` : sv < q.sv ? `Madencilik ${q.sv} gerekir` : "Hazır", b);
  });
  this.body.Add(Text("Cevherini demircide erit: demir Kara Cevher, gümüş Kadim Toz, altın Efsun Taşı, ay cevheri Parlak ruh taşı olur.", "text muted"));
  menuye(this);
};
yontem(E.Panels, "Smith", function (eski) {
  eski();
  const c = this.s.Self;
  this.body.Add(Text("Cevher ocağı", "section"));
  OCAK.forEach((o, i) => {
    const d = this.s.Data.Item(o.al), v = o.ver === "ruh" ? "Parlak ruh taşı" : this.s.Data.Item(o.ver).Name, n = c.CountOf(o.al);
    const b = Btn("Erit", "btn small" + (n >= o.n ? " primary" : ""), () => this.s.Request("erit", 0, i, ""));
    b.SetEnabled(n >= o.n);
    this.body.Add(this.Row(d, `${o.n} ${d.Name}`, `${o.m} ${v} olur (sende ${n})`, b));
  });
});
const eskiBinek = PENCERE.binek;
PENCERE.binek = function () {
  eskiBinek.call(this);
  const c = this.s.Self, xp = c.Ek.be ?? 0, sv = binekSv(xp), alt = sv > 1 ? binekUst(sv - 1) : 0, ust = binekUst(sv);
  this.body.Add(Text(`Binek eğitimi · Seviye ${sv}`, "section"));
  this.body.Add(Text(`Bütün bineklerin için geçerli. Hız +%${sv - 1}, can +%${sayi(+((sv - 1) * 0.3).toFixed(1))}, inerek ilk vuruş +%${sv * 3}.`, "text"));
  this.body.Add(E.Panels.Stat("Sonraki seviye", sv >= 20 ? "en üst" : `${xp - alt}/${ust - alt}`, ""));
  this.body.Add(cubuk(sv >= 20 ? 1 : xp - alt, sv >= 20 ? 1 : ust - alt));
  if (sv < 20)
    BALIKLAR.forEach((id, i) => {
      const n = c.CountOf(id), b = Btn("Besle", "btn small" + (n ? " primary" : ""), () => this.s.Request("yem", 0, i, ""));
      b.SetEnabled(n > 0);
      this.body.Add(this.Row(this.s.Data.Item(id), `${this.s.Data.Item(id).Name} ×${n}`, `+${YEM[i]} eğitim`, b));
    });
  this.body.Add(Text("Bindikçe de gelişir: her 100 metre 10 eğitim.", "text muted"));
};
yontem(E.Panels, "Npc", function (eski) {
  eski();
  const r = this.npc.Role;
  if (r === "bilge") this.foot.Add(Btn("Araştırmalar", "btn primary", () => this.Go("bilge")));
  else if (r === "depocu") this.foot.Add(Btn("Depoyu aç", "btn primary", () => this.Go("depo")));
});
sar(E.Hud, "Mark", (eski, s, n) => (n.Role === "bilge" && bilgeHazir(s.Self) ? "?" : eski(s, n)));
const bilgeHazir = (c) => {
  const a = arastirma(c);
  return !!a && (c.Ek.bi?.[1] ?? 0) >= a.n;
};
const kitapHazir = (c) => [0, 1, 2, 3, 4].some((i) => (i !== 3 || c.Spec) && (c.Ek.bc?.[i] ?? 0) < 10 && c.CountOf(KITAP) >= kitapGerek(c.Ek.bc?.[i] ?? 0));
MENU_EK.push(
  ["beceri_kitabi", "Beceriler", "beceri", kitapHazir],
  ["ruh_alp", "Kese", "kese", (c) => taslar(c).some(([, k, n]) => k < 3 && n >= 3)],
  ["bilge", "Bilge", "bilge", bilgeHazir],
  ["kazma", "Madenler", "maden"],
  ["depo", "Depo", "depo"],
);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ruh { color: #9fd0ff; } .ruh.k2 { color: #c79bff; } .ruh.k3 { color: #ffb84d; } .ruh.bos { color: #8d8478; }
.gel-cubuk { height: 6px; margin: 3px 0 4px 0; background: rgba(0,0,0,.55); border: 1px solid rgba(200,146,63,.4); border-radius: 3px; overflow: hidden; width: 100%; }
.gel-cubuk i { display: block; height: 100%; background: linear-gradient(180deg,#ffe19a,#d6892c 60%,#8f4e14); }
.kazma.sonuk { opacity: .62; }
.kazi-nokta { display: flex; justify-content: center; gap: 9px; margin: 8px 0 2px; }
.kazi-nokta i { width: 11px; height: 11px; transform: rotate(45deg); background: #241a12; border: 1px solid #8a6a38; }
.kazi-nokta i[data-i="0"] { background: #5a1c14; } .kazi-nokta i[data-i="1"] { background: #d99a34; } .kazi-nokta i[data-i="2"] { background: #8fe3ff; box-shadow: 0 0 8px #5cc8ff; }
.beceri-rozet { position: absolute; right: -3px; top: -4px; min-width: 15px; padding: 0 3px; height: 14px; line-height: 14px; font: 800 9.5px/14px 'AlegreyaSans-ExtraBold', sans-serif; text-align: center; color: #fff4d8; background: #28405e; border: 1px solid #86a9d0; border-radius: 7px; pointer-events: none; z-index: 3; }
.beceri-rozet[data-k="G"] { background: #5a2a78; border-color: #c79bff; } .beceri-rozet[data-k="P"] { background: #a3560e; border-color: #ffd36e; box-shadow: 0 0 7px #ff9a2a; }` }));
