// ELDORIA 1.13.0: dönüşüm küreleri, kostümler ve kuşak.
import { yontem, sar, olay, Box, Text, Btn, Icon, KOMUT, TOZ, tam, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, DEFTER } from "./yasam.js";
import { KESE, keseye } from "./gelisim.js";
import { zindanSayi } from "./zindan.js";
import { kaleSayi } from "./kale.js";
import { giysiEkle } from "./insan.js";
import { diyar } from "./diyar.js";
import { kadro } from "./oyuncular.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const SURE = 600;
const yz = (n) => Math.round(n * 100).toLocaleString("tr-TR");

/* ---------- Küreler ---------- */
const TUR = ["wolf", "boar", "spider", "skeleton", "orc", "guardian", "dragon"];
export const KURE = [
  { id: "kurt", ad: "Kurt", model: "wolf", boy: 1.2, r: "rare", sans: 0.006, g: { Speed: 0.12, Crit: 0.05 } },
  { id: "domuz", ad: "Yaban Domuzu", model: "boar", boy: 1.2, r: "rare", sans: 0.006, g: { Hp: 0.18, Def: 0.1 } },
  { id: "orumcek", ad: "Örümcek", model: "spider", boy: 1.05, r: "epic", sans: 0.006, g: { Atk: 0.1, Dodge: 0.06 } },
  { id: "iskelet", ad: "Kemik Savaşçı", model: "skeleton", boy: 1.1, r: "epic", sans: 0.006, g: { Atk: 0.15, Crit: 0.02 } },
  { id: "ork", ad: "Ork", model: "orc", boy: 1.05, r: "epic", sans: 0.006, g: { Atk: 0.12, Hp: 0.12 } },
  { id: "golem", ad: "Golem", model: "guardian", boy: 0.74, r: "epic", sans: 0.006, g: { Def: 0.35, Hp: 0.15, Speed: -0.05 } },
  { id: "ejder", ad: "Ejder", model: "dragon", boy: 0.36, r: "legendary", sans: 0, g: { Atk: 0.22, Hp: 0.15, Crit: 0.05 } },
];
const ADI = { Atk: "saldırı", Hp: "can", Def: "savunma", Speed: "hız", Crit: "kritik", Dodge: "kaçınma" };
const yaz = (g) => Object.entries(g).map(([k, v]) => `${ADI[k]} ${v > 0 ? "+" : "−"}%${yz(Math.abs(v))}`).join(", ");
export const donusuk = (c) => (c?.Ek.dn && c.Ek.dn[1] > simdi() ? KURE[c.Ek.dn[0]] : null);
const uygula = (s, g, k = 1) => {
  if (g.Atk) s.Atk = Math.round(s.Atk * (1 + g.Atk * k));
  if (g.Hp) s.Hp = Math.trunc(s.Hp * (1 + g.Hp * k));
  if (g.Def) s.Def = Math.round(s.Def * (1 + g.Def * k));
  if (g.Crit) s.Crit += g.Crit * k;
  if (g.Speed) s.Speed += g.Speed * k;
  if (g.Dodge) s.Dodge = (s.Dodge || 0) + g.Dodge * k;
};

/* ---------- Kostümler: kumaşın ve metalin rengi ---------- */
const kosul = (olcu, n, yazi) => ({ olcu, n, yazi });
export const KOSTUM = [
  null,
  { ad: "Gece Süvarisi", renk: [0.018, 0.018, 0.026], metal: [0.36, 0.37, 0.42], g: { Atk: 0.02 }, altin: 6000 },
  { ad: "Akdoğan", renk: [0.7, 0.67, 0.6], metal: [1.25, 0.92, 0.42], g: { Hp: 0.03 }, altin: 9000 },
  { ad: "Zümrüt Yemin", renk: [0.015, 0.17, 0.075], metal: [0.95, 0.68, 0.38], g: { Def: 0.04 }, altin: 9000 },
  { ad: "Gün Batımı", renk: [0.62, 0.15, 0.02], metal: [1.2, 0.84, 0.42], g: { Crit: 0.02 }, altin: 16000 },
  { ad: "Köprü Eri", renk: [0.3, 0.02, 0.015], metal: [0.52, 0.44, 0.42], g: { Atk: 0.02, Hp: 0.01 }, kosul: kosul((c) => c.Ek.kp?.[3] ?? 0, 5, "Kızıl Köprü'de 5 galibiyet") },
  { ad: "Ağ Dokuyan", renk: [0.13, 0.12, 0.17], metal: [0.72, 0.56, 1.0], g: { Dodge: 0.02 }, kosul: kosul((c) => zindanSayi(c, 0), 5, "Örümcek Yuvası'nı 5 kez temizle") },
  { ad: "Hisar Beyi", renk: [0.1, 0.02, 0.19], metal: [1.3, 0.96, 0.44], g: { Atk: 0.02, Def: 0.03 }, kosul: kosul((c) => kaleSayi(c), 3, "Kara Hisar'ı 3 kez fethet") },
  { ad: "Ejder Pulu", renk: [0.02, 0.022, 0.055], metal: [0.36, 0.46, 0.92], g: { Atk: 0.03, Crit: 0.01 }, kosul: kosul((c) => zindanSayi(c, 2), 3, "Ejderha Yuvası'nı 3 kez temizle") },
  { ad: "Ay Işığı", renk: [0.3, 0.36, 0.5], metal: [0.92, 1.0, 1.2], g: { Hp: 0.02, Atk: 0.02 }, cevher: ["cevher_ay", 6] },
  /* 2.3.0: Kanlı Sınır, lonca, zindan ve bölge kostümleri */
  { ad: "Kan Sancağı", renk: [0.34, 0.012, 0.02], metal: [0.62, 0.60, 0.66], g: { Atk: 0.03 }, madalya: 900 },
  { ad: "Sınır Beyi", renk: [0.045, 0.045, 0.06], metal: [1.25, 0.52, 0.28], g: { Atk: 0.02, Hp: 0.02 }, madalya: 2200 },
  { ad: "Lonca Kaftanı", renk: [0.02, 0.11, 0.17], metal: [1.12, 0.86, 0.46], g: { Hp: 0.03 }, loncaPuani: 800 },
  { ad: "Vordak'ın Mirası", renk: [0.035, 0.10, 0.085], metal: [0.66, 0.52, 0.28], g: { Def: 0.04 }, kosul: kosul((c) => zindanSayi(c, 1, true), 3, "Lanetli Mahzen'i Zor'da 3 kez bitir") },
  { ad: "Mühür Muhafızı", renk: [0.50, 0.47, 0.58], metal: [1.25, 1.0, 0.55], g: { Hp: 0.03, Def: 0.03 }, kosul: kosul((c) => zindanSayi(c, 4), 3, "Mühür Yarığı'nı 3 kez bitir") },
  { ad: "Azhur'un Işığı", renk: [0.15, 0.055, 0.34], metal: [1.2, 1.05, 1.5], g: { Atk: 0.03, Crit: 0.015 }, kosul: kosul((c) => zindanSayi(c, 4, true), 3, "Mühür Yarığı'nı Zor'da 3 kez bitir") },
  { ad: "Kor Yürüyüşçüsü", renk: [0.30, 0.07, 0.018], metal: [0.55, 0.36, 0.28], g: { Atk: 0.02, Hp: 0.01 }, kosul: kosul((c) => c.Ek.bh?.n[1] ?? 0, 8, "Ejderha Vadisi itibarı") },
  { ad: "Kum Bekçisi", renk: [0.46, 0.35, 0.19], metal: [1.1, 0.85, 0.5], g: { Def: 0.02, Hp: 0.02 }, kosul: kosul((c) => c.Ek.bh?.n[2] ?? 0, 8, "Kadim Tapınak itibarı") },
  { ad: "Dip Karanlığı", renk: [0.045, 0.028, 0.105], metal: [0.5, 0.42, 0.8], g: { Dodge: 0.015, Atk: 0.01 }, kosul: kosul((c) => c.Ek.bh?.n[3] ?? 0, 8, "Kayıp Krallık itibarı") },
  { ad: "Taht Muhafızı", renk: [0.19, 0.018, 0.018], metal: [1.25, 0.8, 0.3], g: { Hp: 0.02, Atk: 0.02 }, kosul: kosul((c) => c.Ek.bh?.n[4] ?? 0, 8, "Sisli Sınır itibarı") },
  { ad: "Yarık Gezgini", renk: [0.23, 0.15, 0.44], metal: [0.95, 0.9, 1.25], g: { Crit: 0.02, Hp: 0.01 }, kosul: kosul((c) => c.Ek.bh?.n[5] ?? 0, 8, "Mühür Yarığı itibarı") },
  /* 3.6.0: sezon kostümleri; yalnız kendi sezonunun 20. basamağında kazanılır (sezon.js) */
  { ad: "Ejderha Nefesi", renk: [0.26, 0.035, 0.012], metal: [1.45, 0.62, 0.2], g: { Atk: 0.02, Hp: 0.02 }, sezon: 0, kosul: kosul((c) => window.eldoria.$sezonKostum?.(c, 0) ?? 0, 1, "Ejderha Nefesi sezonu, 20. basamak") },
  { ad: "Kan Yemini", renk: [0.19, 0.004, 0.02], metal: [0.92, 0.9, 0.98], g: { Atk: 0.03, Crit: 0.01 }, sezon: 1, kosul: kosul((c) => window.eldoria.$sezonKostum?.(c, 1) ?? 0, 1, "Kan Yemini sezonu, 20. basamak") },
  { ad: "Buz Sessizliği", renk: [0.12, 0.24, 0.42], metal: [0.85, 1.05, 1.4], g: { Hp: 0.02, Def: 0.03 }, sezon: 2, kosul: kosul((c) => window.eldoria.$sezonKostum?.(c, 2) ?? 0, 1, "Buz Sessizliği sezonu, 20. basamak") },
  { ad: "Sönen Taç", renk: [0.05, 0.04, 0.03], metal: [1.5, 1.08, 0.36], g: { Atk: 0.02, Def: 0.03 }, sezon: 3, kosul: kosul((c) => window.eldoria.$sezonKostum?.(c, 3) ?? 0, 1, "Sönen Taç sezonu, 20. basamak") },
];
KOSTUM.forEach((k, i) => k && giysiEkle("k" + i, k.renk, k.metal));
/* ---------- Kuşak ---------- */
const KUSAK = ["Kuşak yok", "Keten Kuşak", "Örgü Kuşak", "Deri Kuşak", "Tokalı Kuşak", "Demir Tokalı Kuşak", "Gümüş Kuşak", "Alp Kuşağı", "Bey Kuşağı", "Han Kuşağı", "Ejder Kuşağı"];
const kusakGerek = (n) => ({ altin: Math.round((200 * Math.pow(n + 1, 1.65)) / 50) * 50, mal: n < 3 ? ["boar_hide", 5 + n * 4] : n < 6 ? ["cevher_demir", 6 + (n - 3) * 5] : n < 8 ? ["cevher_gumus", 6 + (n - 6) * 5] : ["cevher_altin", 5 + (n - 8) * 5] });

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/items"] = JSON.stringify([
    ...JSON.parse(metin["Data/items"]),
    ...KURE.map((k) => keseye({ id: "kure_" + k.id, name: `Dönüşüm Küresi: ${k.ad}`, rarity: k.r, price: k.r === "legendary" ? 900 : 160, icon: "dn_" + k.id, desc: `On dakika ${k.ad} olursun: ${yaz(k.g)}.` })),
  ]);
};

/* ---------- Kayıt: Ek.dn = [küre, bitiş], Ek.ko = [sahip olunanlar, giyilen], Ek.ku = kuşak ---------- */
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString());
    if (Array.isArray(o.dn)) { const a = [tam(o.dn[0], 0, KURE.length - 1), tam(o.dn[1], 0, 1e11)]; if (a[1] > simdi() && a[1] < simdi() + SURE + 60) c.Ek.dn = a; }
    if (Array.isArray(o.ko)) { const m = tam(o.ko[0], 0, 2 ** KOSTUM.length - 1) & ~1, g = tam(o.ko[1], 0, KOSTUM.length - 1); c.Ek.ko = [m, m & (1 << g) ? g : 0]; }
    if (o.ku) c.Ek.ku = tam(o.ku, 0, 10);
  } catch {}
  return c;
});
const say = (n) => { let t = 0; for (; n; n &= n - 1) t++; return t; };
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), d = donusuk(this), ko = this.Ek.ko, ku = this.Ek.ku ?? 0;
  if (d) uygula(s, d.g);
  if (ko) {
    if (ko[1]) uygula(s, KOSTUM[ko[1]].g);
    s.Hp = Math.trunc(s.Hp * (1 + 0.005 * Math.min(12, say(ko[0])))); // on iki kostüme kadar her biri dolapta dururken de biraz can verir
  }
  if (ku) s.Hp = Math.trunc(s.Hp * (1 + 0.01 * ku));
  return s;
});
yontem(E.World, "UseItem", function (eski, p, ...a) {
  this.$iksir = p;
  eski(p, ...a);
  this.$iksir = null;
});
yontem(E.World, "HealPlayer", function (eski, p, n) {
  eski(p, this.$iksir === p && p.C.Ek.ku ? Math.round(n * (1 + 0.04 * p.C.Ek.ku)) : n);
});

/* ---------- Komutlar ---------- */
/** N: küre; -1: eski hâline dön. */
KOMUT.dns = function (p, k) {
  const c = p.C;
  if (k.N < 0) {
    if (!c.Ek.dn) return;
    delete c.Ek.dn;
  } else {
    const q = KURE[k.N];
    if (!q) return;
    if (p.$gok) return this.Fail(p, "Havadayken dönüşemezsin.");
    if (!c.RemoveItem("kure_" + q.id, 1)) return this.Fail(p, "Bu küreden yok.");
    c.Ek.dn = [k.N, Math.floor(simdi()) + SURE];
    p.Binek = false;
  }
  const oran = p.Hp / p.MaxHp;
  p.RefreshStats();
  p.Hp = Math.max(1, Math.round(p.MaxHp * oran));
  p.Touch();
  this.Emit(olay({ T: "dns", Src: p.Id, N: k.N, X: p.Pos.X, Z: p.Pos.Z }));
};
const binmek = KOMUT.bin;
KOMUT.bin = function (p, k) {
  if (!p.Binek && donusuk(p.C)) return k.N === 2 || this.Fail(p, "Dönüşmüşken binemezsin.");
  binmek.call(this, p, k);
};
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 20 === 9 && p.C.Ek.dn && !donusuk(p.C)) KOMUT.dns.call(this, p, { N: -1 });
});
/** N: giyilecek kostüm, 0 kendi sancağının rengi */
KOMUT.kos = function (p, k) {
  const a = (p.C.Ek.ko ??= [0, 0]);
  if (k.N !== 0 && !(KOSTUM[k.N] && a[0] & (1 << k.N))) return;
  a[1] = k.N;
  p.RefreshStats();
  p.Touch();
};
/** N: alınacak kostüm */
KOMUT.kal = function (p, k) {
  const c = p.C, q = KOSTUM[k.N], a = (c.Ek.ko ??= [0, 0]);
  if (!q || a[0] & (1 << k.N)) return;
  if (q.kosul && q.kosul.olcu(c) < q.kosul.n) return this.Fail(p, q.kosul.yazi);
  if (q.altin && c.Gold < q.altin) return this.Fail(p, "Altının yetmiyor.");
  if (q.madalya && c.Honor < q.madalya) return this.Fail(p, "Madalyan yetmiyor.");
  if (q.loncaPuani && (c.Ek.l?.p ?? 0) < q.loncaPuani) return this.Fail(p, "Lonca Puanın yetmiyor.");
  if (q.cevher && !c.RemoveItem(...q.cevher)) return this.Fail(p, `${q.cevher[1]} Ay Cevheri gerekiyor.`);
  if (q.altin) c.Gold -= q.altin;
  if (q.madalya) c.Honor -= q.madalya;
  if (q.loncaPuani) c.Ek.l.p -= q.loncaPuani;
  a[0] |= 1 << k.N;
  a[1] = k.N;
  p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "kos", N: k.N, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
KOMUT.ksk = function (p) {
  const c = p.C, n = c.Ek.ku ?? 0;
  if (n >= 10) return;
  const g = kusakGerek(n);
  if (c.Gold < g.altin) return this.Fail(p, "Altının yetmiyor.");
  if (!c.RemoveItem(...g.mal)) return this.Fail(p, `${g.mal[1]} ${this.Data.Item(g.mal[0]).Name} gerekiyor.`);
  c.Gold -= g.altin;
  c.Ek.ku = n + 1;
  p.RefreshStats();
  p.Touch();
  this.Toast(p, `${KUSAK[n + 1]} belinde`, 1);
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "dns" || t === "kos");

/* Küre, kendi türünden yaratıklardan düşer; ejder küresi yalnız patron ejderlerden */
yontem(E.World, "RollLoot", function (eski, p, m) {
  const once = this.loot.Count;
  eski(p, m);
  if (m.Sinama || m.Def.Faction >= 0) return;
  const i = TUR.indexOf(m.Def.Model), q = KURE[i];
  if (!q) return;
  const sans = q.model === "dragon" ? (m.Def.Boss ? 0.12 : 0) : m.Def.Boss ? 0.25 : q.sans;
  if (!this.rng.Chance(sans)) return;
  const son = this.loot.Count > once ? this.loot.a[this.loot.Count - 1] : null;
  if (son && son.Owner === p.Id) son.Items.Add(new E.ItemStack().$ctor(this.Data.Item("kure_" + q.id), 1, 0));
  else this.Ver(p, "kure_" + q.id, 1);
});

/* ---------- Görünüm ---------- */
const eskiModel = E.GameSession.prototype.$model;
E.GameSession.prototype.$model = function (l) {
  const d = l.Id === this.Latest?.SelfId ? donusuk(this.Self) : null;
  return d ? d.model : eskiModel.call(this, l);
};
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, v = this.Find(s.Latest.SelfId);
  if (!v) return;
  const d = donusuk(s.Self), g = d ? null : window.eldoria.takimRengi(s.Self, s.Self.Ek.ko?.[1] ? "k" + s.Self.Ek.ko[1] : null);
  const boy = d && v.name === d.model ? d.boy : 1;
  if (v.$boy !== boy) {
    v.$boy = boy;
    v.scale = boy;
    v.transform.localScale = new U.Vector3(boy, boy, boy);
  }
  if (v.$giysi !== g && !(d && v.name !== d.model)) {
    v.$giysi = g;
    v.GetComponentInChildren(U.Renderer).$giysi?.(g);
  }
});
/* Yapay zekâ oyuncuların da yarısı kostümlü gezer; savaşta taraflarının rengini giyerler */
const dolap = (no) => { const n = (Math.imul(no + 7, 2654435761) >>> 0) / 4294967296; return n < 0.5 ? "k" + (1 + Math.floor(n * 2 * 20)) : null; };
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const y = diyar(this.session.SelfPos)?.id, savas = y === "kale" || y === "kopru";
  for (const g of this.Views.a) {
    if (g.Snap.Kind !== 1) continue;
    const id = this.session.Data.Monsters.a[g.Snap.Def].Id;
    if (!id.startsWith("er_")) continue;
    const v = this.Find(g.Snap.Id), no = +id.slice(3), k = savas ? null : window.eldoria.svRengi(dolap(no) ?? ["fire", "ice", "shadow"][kadro(this.session.Data)[no]?.f] ?? "fire", g.Snap.Level, no % 5 < 2);
    if (v && v.$giysi !== k) (v.$giysi = k), v.GetComponentInChildren(U.Renderer).$giysi?.(k);
  }
});
yontem(E.WorldRenderer, "Park", (eski, v) => {
  if (!U.$dead(v)) {
    if (v.$giysi) v.GetComponentInChildren(U.Renderer).$giysi?.(null);
    v.$giysi = undefined;
    v.$boy = undefined;
  }
  eski(v);
});
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "dns") {
    const y = this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), r = new U.Color(0.75, 0.45, 1);
    this.fx.Column(y, r);
    this.fx.Sparks(new U.Vector3(y.x, y.y + 1, y.z), r, 34, 4.5);
    this.sound.Play("growl", 0.9, 0, o.N < 0 ? 1.4 : 0.8);
    if (o.Src === this.session.Latest.SelfId && o.N >= 0) this.hud.Banner(KURE[o.N].ad, "On dakika bu biçimdesin", 2.4);
    return;
  }
  if (o.T === "kos") {
    this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.85, 0.5));
    this.hud.Banner(KOSTUM[o.N].ad, "Yeni kostümün üstünde", 2.6);
    this.sound.Play("levelup", 0.9, 0, 1.2);
    return;
  }
  eski(o);
});
/* Dönüşüm süresi: ekranda küçük bir rozet */
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const b = document.createElement("button");
  b.type = "button";
  b.className = "don-rozet";
  b.hidden = true;
  b.append(Icon("donusum", "don-ikon").el, document.createElement("span"));
  b.addEventListener("click", () => oyun().Session?.Request("dns", 0, -1, ""));
  kok.el.append(b);
  this.$don = b;
  return this;
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const d = donusuk(s.Self), k = d ? Math.ceil(s.Self.Ek.dn[1] - simdi()) : 0;
  if (this.$donK === k) return;
  this.$donK = k;
  this.$don.hidden = !d;
  if (d) this.$don.lastChild.textContent = `${d.ad} ${Math.floor(k / 60)}:${String(k % 60).padStart(2, "0")} · dön`;
});

/* ---------- Pencereler ---------- */
PENCERE.donusum = function () {
  const c = this.s.Self, d = donusuk(c);
  this.title.text = "Dönüşüm";
  this.note.text = d ? d.ad + " biçimindesin" : "";
  this.body.Add(Text("Küreyi kullanınca on dakika o yaratığa dönüşür, gücünü alırsın. Yeteneklerin çalışmaya devam eder, bineğe binemezsin.", "text muted"));
  KURE.forEach((q, i) => {
    const n = c.CountOf("kure_" + q.id), b = Btn("Dönüş", "btn small" + (n ? " primary" : ""), () => (this.Close(), this.s.Request("dns", 0, i, "")));
    b.SetEnabled(n > 0);
    this.body.Add(this.Row(this.s.Data.Item("kure_" + q.id), `${q.ad} ×${n}`, yaz(q.g).replace(/^./, (h) => h.toLocaleUpperCase("tr")), b));
  });
  this.body.Add(Text("Küreler kendi türünden yaratıklardan arada bir, bosslardan daha sık düşer. Ejder küresi yalnız ejder bosslardan çıkar.", "text muted"));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  if (d) this.foot.Add(Btn("Eski hâline dön", "btn", () => this.s.Request("dns", 0, -1, "")));
};
const css = ([r, g, b], k = 1) => `rgb(${[r, g, b].map((v) => Math.round(255 * Math.min(1, Math.pow(v * k, 1 / 2.2)))).join()})`;
/* Bir kostüm şimdi alınabilir mi, düğmesinde ne yazar */
const kosOlur = (c, k) => (k.kosul ? k.kosul.olcu(c) >= k.kosul.n : k.altin ? c.Gold >= k.altin : k.madalya ? c.Honor >= k.madalya : k.loncaPuani ? (c.Ek.l?.p ?? 0) >= k.loncaPuani : c.CountOf(k.cevher[0]) >= k.cevher[1]);
const kosFiyat = (c, k) => { const n = (x) => x.toLocaleString("tr-TR"); return k.altin ? n(k.altin) : k.madalya ? n(k.madalya) : k.loncaPuani ? n(k.loncaPuani) : k.cevher ? `${k.cevher[1]} Ay` : kosOlur(c, k) ? "Al" : `${Math.min(k.kosul.n, k.kosul.olcu(c))}/${k.kosul.n}`; };
const kosPara = (k) => (k.madalya ? " · Krallık Madalyası" : k.loncaPuani ? " · Lonca Puanı" : k.altin ? " · altın" : "");
/* Madalya ve lonca dükkânının kostüm satırları */
const dukkanKostum = (alan) => (P) => {
  const c = P.s.Self, var_ = c.Ek.ko?.[0] ?? 0;
  KOSTUM.forEach((k, i) => {
    if (!k?.[alan]) return;
    const al = !!(var_ & (1 << i)), b = Btn(al ? "Dolabında" : kosFiyat(c, k), "btn small" + (!al && kosOlur(c, k) ? " primary" : ""), () => P.s.Request("kal", 0, i, ""));
    b.SetEnabled(!al && kosOlur(c, k));
    P.Satir("kos_" + i, `${k.ad} kostümü`, yaz(k.g).replace(/^./, (h) => h.toLocaleUpperCase("tr")), b);
  });
};
window.eldoria.$madalyaKostum = dukkanKostum("madalya");
window.eldoria.$loncaKostum = dukkanKostum("loncaPuani");
PENCERE.kostum = function () {
  const c = this.s.Self, [var_, giy] = c.Ek.ko ?? [0, 0], n = say(var_), ku = c.Ek.ku ?? 0;
  this.title.text = "Kostüm ve kuşak";
  this.note.text = `${n}/${KOSTUM.length - 1} kostüm`;
  /* Vitrin: her kostüm kendi resmiyle durur */
  const raf = Box("kos-raf", []);
  this.body.Add(raf);
  const satir = (renk, resim, ad, alt, dugme, secili, sahip = true) => {
    const k = document.createElement("div");
    k.className = "kos-kare" + (secili ? " secili" : "") + (sahip ? "" : " yok");
    const g = document.createElement("div");
    g.className = "kos-resim";
    g.style.background = `radial-gradient(circle at 50% 38%, ${css(renk, 1.5)}aa, #0d090c 74%)`.replace(/rgb\((\d+),(\d+),(\d+)\)aa/, "rgba($1,$2,$3,.62)");
    g.append(Icon(resim, "kos-simge").el);
    k.append(g, Object.assign(document.createElement("b"), { textContent: ad }), Object.assign(document.createElement("span"), { textContent: alt }), dugme.el);
    raf.el.append(k);
  };
  const S = { fire: [0.6, 0.045, 0.035], ice: [0.055, 0.18, 0.52], shadow: [0.23, 0.07, 0.46] }[c.Faction.Id];
  satir(S, "yuz_" + c.Class.Id, "Krallık üniforması", "Zırhın kendi madeninde görünür", giy ? Btn("Giy", "btn small", () => this.s.Request("kos", 0, 0, "")) : Text("Üstünde", "text gold"), !giy);
  KOSTUM.forEach((k, i) => {
    if (!k) return;
    const sahip = var_ & (1 << i), m = k.kosul ? Math.min(k.kosul.n, k.kosul.olcu(c)) : 0;
    const olur = kosOlur(c, k);
    const b = sahip ? (giy === i ? Text("Üstünde", "text gold") : Btn("Giy", "btn small", () => this.s.Request("kos", 0, i, ""))) : Btn(kosFiyat(c, k), "btn small" + (olur ? " primary" : ""), () => this.s.Request("kal", 0, i, ""));
    if (!sahip) b.SetEnabled(olur);
    satir(k.renk, "kos_" + i, k.ad, yaz(k.g).replace(/^./, (h) => h.toLocaleUpperCase("tr")) + (sahip ? "" : k.kosul ? ` · ${k.kosul.yazi}` : kosPara(k)), b, giy === i, !!sahip);
  });
  this.body.Add(Text(`Dolabındaki her kostüm canını %0,5 artırır${n ? ` (şimdi +%${(n * 0.5).toLocaleString("tr-TR")})` : ""}.`, "text muted"));
  this.body.Add(Text("Kuşak", "section"));
  const g = ku < 10 ? kusakGerek(ku) : null, mal = g && this.s.Data.Item(g.mal[0]);
  const b = g ? Btn("Yükselt", "btn small", () => this.s.Request("ksk", 0, 0, "")) : Text("En üst", "text gold");
  if (g) {
    const olur = c.Gold >= g.altin && c.CountOf(g.mal[0]) >= g.mal[1];
    b.SetEnabled(olur);
    if (olur) b.AddToClassList?.("primary");
  }
  this.Satir("kusak", ku ? KUSAK[ku] : "Kuşağın yok", `${ku ? `Can +%${ku}, iksirler %${ku * 4} daha güçlü. ` : "Can ve iksir gücü verir. "}${g ? `${KUSAK[ku + 1]}: ${g.mal[1]} ${mal.Name} (sende ${c.CountOf(g.mal[0])}) ve ${this.Num(g.altin)} altın` : ""}`, b);
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
const alinir = (c) => KOSTUM.some((k, i) => k?.kosul && !((c.Ek.ko?.[0] ?? 0) & (1 << i)) && k.kosul.olcu(c) >= k.kosul.n);
MENU_EK.push(["donusum", "Dönüşüm", "donusum"], ["kostum", "Kostüm", "kostum", alinir]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.kos-raf { display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin: 0 0 9px; }
.kos-kare { display: flex; flex-direction: column; align-items: center; min-width: 0; padding: 7px 7px 9px; border-radius: 2px; background: linear-gradient(#2a1f21, #120d10); box-shadow: inset 0 0 0 1px #000, inset 0 0 0 2px #6b4b2caa; text-align: center; }
.kos-kare.secili { box-shadow: inset 0 0 0 1px #000, inset 0 0 0 2px #ffd277, 0 0 14px #ffaa3c55; }
.kos-resim { position: relative; width: 100%; height: 124px; margin-bottom: 5px; overflow: hidden; }
.kos-resim .kos-simge { position: absolute; left: 50%; top: 2px; width: 126px; height: 126px; margin-left: -63px; background-size: contain; background-position: center; background-repeat: no-repeat; }
.kos-kare.yok .kos-simge { filter: saturate(.55) brightness(.7); }
.kos-kare b { font: 15px/18px 'AlegreyaSans-ExtraBold', sans-serif; color: #ffe2a8; }
.kos-kare > span { flex: 1; margin: 1px 0 6px; font: 12.5px/15px 'AlegreyaSans-Medium', sans-serif; color: #c9b896; }
.kos-kare .btn { margin: 0; }
.landscape .kos-raf { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.don-rozet { position: absolute; right: 74px; top: 118px; z-index: 2; display: flex; align-items: center; gap: 5px; margin: 0; padding: 3px 9px 3px 4px; border: 0; border-radius: 14px; background: #140c1ee0; box-shadow: inset 0 0 0 1px #000, 0 0 0 1.5px #8d5cd0; font: 800 12px/16px 'AlegreyaSans-ExtraBold', sans-serif; color: #e8d8ff; }
.don-rozet[hidden] { display: none; }
.don-ikon { width: 22px; height: 22px; }` }));
