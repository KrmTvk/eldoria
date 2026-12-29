// ELDORIA 0.8.0 pazar: altı tezgâh (yarım saatte bir yeni mal) ve oyuncunun, kendisi yokken de satan tezgâhı.
// Tek kişilik dünyada satıcılar ve alıcılar yapay zekâdır; oyun bunu açıkça söyler.
import { yontem, sar, V, olay, Box, Text, Btn, Icon, KOMUT, TOZ, oyun, tam, esyaHavuzu } from "./yenilikler.js";
import { TEZGAHLAR, tezgahYeri } from "./sehir.js";
import { yontem as yon_, oyun as oy_ } from "./yenilikler.js";
import { PENCERE, GUVEC, BALIKLAR, simdi, sureYaz } from "./yasam.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const EFSUN = "efsun_tasi";
const BLOK = 1800;
export const VERGI = 0.05;
export const KISILER = ["Alper", "Ceren", "Kutlu", "Defne", "Toprak", "Ayça", "Sarp", "Mira", "Çağan", "Nil", "Ilgaz", "Ece", "Şirin", "Atlas", "Pelin", "Gökçe", "Baran", "Umay", "Selcen", "Yaman", "Doruk"];

/* ---------- Mallar: aynı yarım saatte aynı oyuncuya hep aynı liste ---------- */
const blok = () => Math.floor(simdi() / BLOK) % 1e7;
const defter = (c) => {
  const z = (c.Ek.z ??= { s: [], b: [0, 1, 0, 0, 0, 0, 0, 0] });
  const b = blok();
  if (z.b[0] !== b) z.b = [b, c.Level, 0, 0, 0, 0, 0, 0];
  return z;
};
export function mallar(veri, c, no) {
  const z = defter(c), L = z.b[1];
  const anahtar = `${z.b[0]}|${no}|${L}|${c.Class.Id}`;
  const on = (c.$mal ??= {});
  if (on[no]?.anahtar === anahtar) return on[no].l;
  let h = 2166136261;
  for (const k of anahtar + c.Name) h = Math.imul(h ^ k.charCodeAt(0), 16777619);
  const r = new E.Rng().$ctor(h >>> 0);
  const l = [];
  const koy = (id, n = 1, arti = 0, ef = null, kat = r.Range(0.88, 1.3)) => {
    let d = veri.ResolveItem(id, c.Class);
    if (!d) return;
    if (d.IsEquipment) d = window.eldoria.nitelikSec(veri, d, r, "pazar");
    const taban = d.IsEquipment ? d.Price * (1 + 0.35 * arti) * (ef ? 1.45 : 1) : d.Price * n;
    l.push({ d, n, arti, ef, ucuz: kat < 1, fiyat: Math.max(2, Math.round(taban * kat)), kim: KISILER[r.Int(0, KISILER.length - 1)] });
  };
  const ekipman = (turler, adet) => {
    const havuz = esyaHavuzu(veri, c, turler);
    for (let i = 0; i < adet && havuz.length; i++) {
      const d = havuz[r.Int(0, havuz.length - 1)];
      const ef = L >= 6 && r.Chance(0.35) ? W.EfsunAt.call({ rng: r }, r.Int(1, 2), [], { C: c }) : null;
      koy(d.Id, 1, r.Int(1, Math.min(6, 2 + Math.floor(L / 3))), ef, r.Range(0.95, 1.5));
    }
  };
  if (no === 0) {
    koy("health_potion", 5, 0, null, 0.9);
    koy("mana_potion", 5, 0, null, 0.9);
    koy(GUVEC, 1);
    koy(GUVEC, 3, 0, null, 0.95);
  } else if (no === 1) ekipman([0], 4);
  else if (no === 2) ekipman([1, 2, 3], 5);
  else if (no === 3) {
    koy("health_potion", 10, 0, null, 0.82);
    koy("mana_potion", 10, 0, null, 0.82);
    if (L >= 5) koy(EFSUN, 1);
    if (L >= 8) koy(TOZ, 1);
  } else if (no === 4) {
    const m = L >= 9 ? "dark_ore" : L >= 6 ? "ruin_stone" : L >= 3 ? "wolf_fang" : "boar_hide";
    koy(m, 5);
    koy(m, 10, 0, null, r.Range(0.85, 1.1));
    if (L >= 7) koy(TOZ, 2);
    if (L >= 6) koy(EFSUN, 2);
  } else {
    koy(BALIKLAR[0], 3);
    koy(BALIKLAR[1], 1);
    koy(GUVEC, 2);
    if (r.Chance(0.4)) koy(BALIKLAR[2], 1);
  }
  on[no] = { anahtar, l };
  return l;
}
export const cantayaKoy = (w, p, s) => {
  if (!s.Def.IsEquipment) return void w.Ver(p, s.Def.Id, s.Count, 0);
  const i = p.C.Bag.indexOf(null);
  if (i >= 0) p.C.Bag[i] = s;
  else {
    const k = Object.assign(new E.Loot(), { Id: w.nextId++, Owner: p.Id, Pos: p.Pos.$c(), ExpiresAt: w.Time + 300 });
    k.Items.Add(s);
    w.loot.Add(k);
  }
};
/** Id: tezgâh, N: sıra. */
KOMUT.pzr = function (p, k) {
  const c = p.C, no = k.Id, m = TEZGAHLAR[no] && mallar(this.Data, c, no)[k.N];
  if (!m) return;
  if (this.sinama) return this.Fail(p, "Mücadele sürerken pazara bakamazsın.");
  const z = defter(c);
  if (z.b[2 + no] & (1 << k.N)) return this.Fail(p, "Bu mal satıldı.");
  if (c.Gold < m.fiyat) return this.Fail(p, "Altının yetmiyor.");
  if (!c.Bag.includes(null) && !c.CanAdd(m.d, m.n)) return this.Fail(p, "Çantan dolu.");
  c.Gold -= m.fiyat;
  z.b[2 + no] |= 1 << k.N;
  const s = new E.ItemStack().$ctor(m.d, m.n, m.arti);
  if (m.ef) s.Ef = m.ef.map((e) => [...e]);
  cantayaKoy(this, p, s);
  window.eldoria.$pzYaz?.(c, 0, (m.arti ? `+${m.arti} ` : "") + m.d.Name, m.n, m.fiyat, m.kim);
  p.Touch();
  if (m.d.IsEquipment) this.Emit(olay({ T: "loot", S: m.d.Id, N: 1, OnlyFor: p.Id }));
};

/* ---------- Kendi tezgâhın ---------- */
export const YER = (c) => (c.Level >= 70 ? 10 : c.Level >= 40 ? 8 : c.Level >= 15 ? 6 : 4);
export const FIYATLAR = [
  { ad: "Ucuz", kat: 0.8, dk: 5 },
  { ad: "Normal", kat: 1.15, dk: 25 },
  { ad: "Pahalı", kat: 1.6, dk: 110 },
];
export const deger = (s) => Math.max(1, s.Def.Price * 0.5 * s.Count * (s.Def.IsEquipment ? 1 + 0.3 * s.Plus + (s.Ef?.length ?? 0) * 0.12 : 1));
export const satisFiyati = (s, i) => Math.max(2, Math.round(deger(s) * FIYATLAR[i].kat));
/** Fiyat değerinin kaç katıysa satış o kadar sürer (saniye): 0,8 kat 5 dk, 1,15 kat 20 dk, 1,6 kat 2 sa, 2 kat 9 sa, 2,5 kat 2,6 gün */
export const satisBekle = (kat) => 60 * 5 * Math.exp((kat - 0.8) * 3.9);
export const satisSuresi = (kat, rng) => Math.round(satisBekle(kat) * rng.Range(0.6, 1.4));
export const tezgahDefteri = (c) => defter(c);
const yaz = (s) => JSON.parse(E.Character.StackJson(s).ToString());
const oku = (veri, o) => E.Character.StackFrom(veri, E.Json.Parse(JSON.stringify(o)));
/** Id: fiyat, değerin yüzdesi (50–250), N: çanta yeri. */
KOMUT.tzk = function (p, k) {
  const z = defter(p.C), s = p.C.Bag[k.N], kat = tam(k.Id, 0, 250) / 100;
  if (!s || kat < 0.5) return;
  if (z.s.length >= YER(p.C)) return this.Fail(p, "Tezgâhında yer kalmadı.");
  p.C.Bag[k.N] = null;
  z.s.push({ e: yaz(s), c: Math.max(2, Math.round(deger(s) * kat)), t: simdi() + satisSuresi(kat, this.rng) });
  p.Touch();
};
KOMUT.tza = function (p, k) {
  const z = defter(p.C), x = z.s[k.N];
  if (!x) return;
  z.s.splice(k.N, 1);
  const s = oku(this.Data, x.e);
  if (s) cantayaKoy(this, p, s);
  p.Touch();
};
W.TezgahSat = function (p) {
  const z = p.C.Ek.z, n = simdi(), l = [];
  if (!z?.s.length) return l;
  z.s = z.s.filter((x) => {
    if (x.t > n) return true;
    const s = oku(this.Data, x.e);
    const altin = Math.max(1, Math.round(x.c * (1 - VERGI)));
    p.C.Gold = E.World.AddGold(p.C.Gold, altin);
    l.push({ kim: KISILER[(x.t + x.c) % KISILER.length], ad: s ? s.Title + (s.Count > 1 ? " ×" + s.Count : "") : "eşya", altin });
    window.eldoria.$pzSatis?.(p.C, l.at(-1), x.c);
    return false;
  });
  if (l.length) p.Touch();
  return l;
};
yontem(E.World, "AddPlayer", function (eski, c) {
  const p = eski(c);
  if (p.$yok) p.$yok.satis = this.TezgahSat(p);
  return p;
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 100 === 60) for (const x of this.TezgahSat(p)) this.Toast(p, `${x.kim} tezgâhından ${x.ad} aldı: +${x.altin} altın`, 1);
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j);
  const ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const z = JSON.parse(ham.ToString()).z;
    if (z)
      c.Ek.z = {
        s: (Array.isArray(z.s) ? z.s : []).slice(0, 10).filter((x) => x?.e && oku(veri, x.e)).map((x) => ({ e: x.e, c: tam(x.c, 1, 1e9), t: tam(x.t, 0, 4e9) })),
        b: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => tam(z.b?.[i], 0, 1e7)),
      };
  } catch {}
  return c;
});

/* ---------- Pencereler ---------- */
const efsunlu = (m) => (m.ef?.length ? ` · ${m.ef.length} efsun` : "");
PENCERE.pazar = function () {
  const c = this.s.Self, z = defter(c);
  this.title.text = "Pazar";
  this.note.text = this.Num(c.Gold) + " altın";
  this.body.Add(Text(`Yeni mallar ${sureYaz(BLOK - (simdi() % BLOK))} sonra gelir.`, "text muted"));
  TEZGAHLAR.forEach((t, i) => {
    const kalan = mallar(this.s.Data, c, i).filter((_, k) => !(z.b[2 + i] & (1 << k)));
    const ucuz = kalan.filter((m) => m.ucuz).length;
    this.Satir(t.ikon, t.ad, `${t.satici} · ${kalan.length} mal${ucuz ? ` · ${ucuz} ucuz` : ""}`, Btn("Bak", "btn small primary", () => ((this.$tezgah = i), this.Go("tezgah"))));
  });
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
PENCERE.tezgah = function () {
  const c = this.s.Self, i = this.$tezgah ?? 0, t = TEZGAHLAR[i], z = defter(c);
  this.title.text = t.ad;
  this.note.text = this.Num(c.Gold) + " altın";
  this.body.Add(Text(`${t.satici} tezgâhın başında. Yeni mallar ${sureYaz(BLOK - (simdi() % BLOK))} sonra.`, "text muted"));
  mallar(this.s.Data, c, i).forEach((m, k) => {
    const satildi = z.b[2 + i] & (1 << k);
    const ust = m.d.IsEquipment ? c.Equip[m.d.Type] : null;
    const s = new E.ItemStack().$ctor(m.d, 1, m.arti);
    if (m.ef) s.Ef = m.ef;
    const fark = m.d.IsEquipment ? s.Power - (ust?.Power ?? 0) : 0;
    const b = satildi ? Text("Satıldı", "text muted") : Btn(this.Num(m.fiyat), "btn small altinli" + (c.Gold >= m.fiyat ? " primary" : ""), () => this.s.Request("pzr", i, k, ""));
    if (!satildi) b.SetEnabled(c.Gold >= m.fiyat);
    const alt = [m.kim + " satıyor", m.d.IsEquipment ? `Sv ${m.d.Level}` : null, fark > 0 ? "seninkinden iyi" : null, m.ucuz ? "ucuz" : null].filter(Boolean).join(" · ");
    this.body.Add(this.Row(m.d, `${m.arti ? "+" + m.arti + " " : ""}${m.d.Name}${m.n > 1 ? " ×" + m.n : ""}${efsunlu(m)}`, alt, b));
  });
  this.foot.Add(Btn("Pazar", "btn", () => this.Go("pazar")));
};
const sureSoz = (kat) => { const d = satisBekle(kat); return d < 900 ? "çabuk satılır" : d < 3600 ? "yarım saat kadar" : d < 14400 ? "birkaç saat" : d < 72000 ? "yarım gün kadar" : "günler sürebilir"; };
/** Fiyat seçici: sürgü ve üç kısa yol. koy(yüzde) */
const fiyatSec = (P, s, koy) => {
  const kap = document.createElement("div"), n = P.$satK ?? 115, ust = document.createElement("div"), g = Object.assign(document.createElement("input"), { type: "range", min: 50, max: 250, step: 5, value: n });
  kap.className = "fy-sec";
  ust.className = "fy-ust";
  const ciz = () => { const k = P.$satK ?? 115, f = Math.max(2, Math.round((deger(s) * k) / 100)); ust.innerHTML = `<b>${P.Num(f)} altın</b><span>eline ${P.Num(Math.max(1, Math.round(f * (1 - VERGI))))} geçer · ${sureSoz(k / 100)}</span>`; };
  g.addEventListener("input", () => ((P.$satK = +g.value), ciz()));
  g.addEventListener("pointerdown", (e) => e.stopPropagation());
  ciz();
  kap.append(ust, g);
  P.body.el.append(kap);
  const k = Box("fiyat-sec", []);
  FIYATLAR.forEach((f, i) => {
    const b = Btn("", "fiyat", () => ((P.$satK = Math.round(f.kat * 100)), (g.value = P.$satK), ciz()));
    b.Add(Text(f.ad, "fiyat-ad"));
    b.Add(Text(P.Num(satisFiyati(s, i)), "fiyat-altin"));
    b.Add(Text(["hızlı", "yarım saat", "sabırla"][i], "fiyat-sure"));
    k.Add(b);
  });
  P.body.Add(k);
  const z = defter(P.s.Self), dolu = z.s.length >= YER(P.s.Self), d = Btn(dolu ? "Tezgâhın dolu" : "Tezgâha koy", "btn primary dn-genis", () => (koy(P.$satK ?? 115), (P.$sat = -1), (P.$satM = null)));
  d.SetEnabled(!dolu);
  P.body.Add(d);
};
PENCERE.benim = function () {
  const c = this.s.Self, z = defter(c), n = simdi();
  this.body.Add(Text(`Tezgâhında ${z.s.length}/${YER(c)} mal var. Oyunu kapatsan da satış sürer; satılınca altın kendiliğinden gelir. Satış komisyonu %${Math.round(VERGI * 100)}.`, "text muted"));
  z.s.forEach((x, i) => {
    const s = oku(this.s.Data, x.e);
    if (!s) return;
    const k = x.t - n;
    this.body.Add(this.Row(s.Def, s.Title + (s.Count > 1 ? " ×" + s.Count : ""), `${this.Num(x.c)} altın · ${k < 420 ? "alıcı bakıyor" : k < 2700 ? "yakında satılır" : k < 20000 ? "biraz bekler" : "uzun bekler"}`, Btn("Geri al", "btn small", () => this.s.Request("tza", 0, i, ""))));
  });
  const secim = this.$sat ?? -1, s = c.Bag[secim], km = this.$satM, kd = km && c.CountOf(km[0]) ? this.s.Data.Item(km[0]) : null;
  this.body.Add(Text(s || kd ? "Fiyatını seç" : "Çantandan seç", "section"));
  if (s) {
    this.body.Add(this.Row(s.Def, s.Title + (s.Count > 1 ? " ×" + s.Count : ""), `Tüccar ${this.Num(s.Def.SellPrice * s.Count)} altın verir`, Btn("Vazgeç", "btn small", () => ((this.$sat = -1), this.Rebuild()))));
    fiyatSec(this, s, (k) => this.s.Request("tzk", k, secim, ""));
  } else if (kd) {
    const v = c.CountOf(kd.Id), a = Math.min(km[1], v), st = new E.ItemStack().$ctor(kd, a, 0), sec = Box("fiyat-sec", []);
    this.body.Add(this.Row(kd, `${kd.Name} ×${a}`, `Kesende ${this.Num(v)} tane var`, Btn("Vazgeç", "btn small", () => ((this.$satM = null), this.Rebuild()))));
    [...new Set([Math.min(10, v), Math.min(50, v), Math.min(200, v), v])].forEach((q) => sec.Add(Btn(q === v ? `Hepsi (${this.Num(v)})` : String(q), "btn small" + (q === a ? " primary" : ""), () => ((this.$satM = [kd.Id, q]), this.Rebuild()))));
    this.body.Add(sec);
    fiyatSec(this, st, (k) => this.s.Request("tzm", k, a, kd.Id));
  }
  const w = Box("wrap", []);
  c.Bag.forEach((x, i) => x && w.Add(this.Slot(x, i === secim, null, () => ((this.$sat = i), (this.$satM = null), this.Rebuild()))));
  if (c.Bag.some(Boolean)) this.body.Add(w);
  else this.body.Add(Text("Çantan boş.", "text muted"));
  const mal = Object.entries(c.Ek.ks ?? {}).filter(([id, n]) => n > 0 && this.s.Data.Item(id)?.Price > 0);
  if (mal.length) {
    this.body.Add(Text("Kesenden seç", "section"));
    const k = Box("wrap", []);
    for (const [id, n] of mal) k.Add(this.Slot(new E.ItemStack().$ctor(this.s.Data.Item(id), n, 0), kd?.Id === id, null, () => ((this.$satM = [id, Math.min(10, n)]), (this.$sat = -1), this.Rebuild())));
    this.body.Add(k);
  }
};

/* Tezgâh levhasına dokunmak: yakınsan açılır, uzaksan oraya yürürsün. */
E.GameRoot.prototype.$tezgahaGit = function (t) {
  if (!this.Session?.InWorld || this.Session.Latest.Dead) return;
  const f = this.Session.Self.Faction.Index, yer = tezgahYeri(f, t, 2.0);
  const no = TEZGAHLAR.indexOf(t);
  if (E.Vec2.Distance(yer, this.Session.SelfPos) < 3.6) return void this.$tezgahAc(no);
  this.$tzg = null;
  this.WalkTo(yer, null);
  this.$tzg = { no, yer, son: U.Time.unscaledTime + 20 };
};
E.GameRoot.prototype.$tezgahAc = function (no) {
  this.$tzg = null;
  this.Panels.$tezgah = no;
  this.Panels.Begin("tezgah");
};
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const o = oyun(), t = o.$tzg;
  if (!t) return;
  if (U.Time.unscaledTime > t.son || o.Panels.Open) o.$tzg = null;
  else if (E.Vec2.Distance(t.yer, s.SelfPos) < (o.route == null ? 3.4 : 2.2)) {
    o.StopRoute();
    o.$tezgahAc(t.no);
  }
});

/* 2.7.1: tezgâhın önünde durunca düğme satıcıyla konuşturur; bir köylü daha yakındaysa o kalır. Görev yürüyüşünde karışmaz. */
yon_(E.GameRoot, "FindInteraction", function (eski) {
  eski();
  this.$tz = null;
  const s = this.Session, n = performance.now(), p = s.SelfPos;
  if (this.route != null) this.$rotaT = n;
  if (this.Panels.Open || s.Latest.Dead || n - (this.$rotaT ?? -1e9) < 2500 || E.Vec2.Distance(s.Data.Zone.Home(s.Self.Faction.Index).Center, p) > 130) return;
  let u = 3.4, t = null;
  for (const q of TEZGAHLAR) { const d = E.Vec2.Distance(tezgahYeri(s.Self.Faction.Index, q, 1.6), p); if (d < u) (u = d), (t = q); }
  if (!t || (this.interactKind === "npc" && this.world.Views.a.some((v) => v.Snap.Kind === 2 && E.Vec2.Distance(v.Pos, p) < u - 0.2))) return;
  (this.interactKind = "tz"), (this.interactId = 0), (this.$tz = t);
});
yon_(E.GameRoot, "Interact", function (eski) { return this.interactKind === "tz" && this.$tz ? this.$tezgahAc(TEZGAHLAR.indexOf(this.$tz)) : eski(); });
yon_(E.Hud, "Refresh", function (eski, s, ...a) { const o = oy_(); if (o?.interactKind === "tz" && o.$tz) (a[4] = `${o.$tz.satici} ile konuş`), (a[5] = "talk"); eski(s, ...a); });
/* Mavi iksir düğmesi konuşma düğmesinin üstüne binmesin */
document.head.append(Object.assign(document.createElement("style"), { textContent: `.portrait .hud:not(.tek-iksir) [data-n="interact"], .portrait .hud:not(.tek-iksir) [data-n="olta"], .portrait.hud:not(.tek-iksir) [data-n="interact"] { translate: 0 -34px; }` }));
