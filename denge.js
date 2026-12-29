// ELDORIA 1.19.0: denge. Daha ağır yükselen ilk yirmi seviye, dişli yaratık ve patron, seviyene göre mal satan tüccar, süresiz OTO.
import { yontem, sar, Text, Btn, AYAR, OZEL, oyun } from "./yenilikler.js";
const { E } = window.eldoria;
const W = E.World.prototype;
const ara = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

/* ---------- Yükselme hızı ----------
   İlk seviyeler yine çabuk geçer; onuncudan sonra her seviye birkaç dakikalık iştir. Yirminci seviye bir oturumda değil, bir akşamda gelir. */
const eskiXp = E.GameData.XpForNext;
const yavas = (n) => (n < 20 ? 1.2 + 2.6 * ara(n, 1, 14) ** 0.8 : 1 + 0.8 * Math.max(0, 1 - (n - 20) / 9));
E.GameData.XpForNext = (n) => Math.round((eskiXp(n) * yavas(n)) / 5) * 5;

/* ---------- Zorluk ---------- */
const zorluk = (m) => {
  const s = ara(m.level, 4, 12);
  /* Vorath'ın canı zaten çoktu: öteki patronlardan az büyür, dövüş üç dakikaya uzamaz */
  if (m.id === "ash_dragon") return { hp: 2.3, atk: 2.7 };
  if (m.boss) return m.level < 24 && !m.yeni ? { hp: 1 + 2.1 * s, atk: 1 + 1.9 * s } : { hp: 1.75, atk: 2.5 };
  /* Sıradan yaratığın dişi on dördüncü seviyeye dek kademe kademe keskinleşir */
  return { hp: 1 + 0.25 * s, atk: 1 + 0.9 * ara(m.level, 5, 14) };
};
/* ---------- Sürü ----------
   Sürü birden yüklenmez: aynı anda en çok bu kadarı üstüne gelir, biri düşünce sıradaki katılır. Seviyece çok altta kalan yaratıklarda sınır yoktur; vurduğun yaratık her zaman karşılık verir. */
const suruSinir = (sv) => (sv <= 5 ? 2 : sv <= 20 ? 3 : sv <= 40 ? 4 : 5);
yontem(E.World, "Aggro", function (eski, m, kim, n, yay) {
  if (n === 1 && m.State === 0 && !m.Def.Boss && !m.Sinama && !m.$er && !m.$ist && !m.$yk && !this.sinama) {
    const p = this.FindPlayer(kim);
    if (p && p.C.Level < m.Def.Level + 8) {
      let c = 0;
      for (const k of this.monsters.a) if (k !== m && !k.Dead && k.State !== 0 && k.State !== 5 && k.Target === kim) c++;
      if (c >= suruSinir(m.Def.Level)) return;
    }
  }
  return eski(m, kim, n, yay);
});
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const mon = oku("monsters");
  for (const m of mon) {
    if (m.faction || m.behavior === "pet" || /^(er_|arena_|rakip_|hk_|dz_|kale_|kopru_|ova_)/.test(m.id)) continue;
    const etkinlik = OZEL.test(m.id), z = etkinlik ? (m.boss ? { hp: 1.3, atk: 1.3 } : { hp: 1.05, atk: 1.15 }) : zorluk(m);
    m.hp = Math.round(m.hp * z.hp);
    m.atk = Math.round(m.atk * z.atk);
    /* İksir bol düşünce ölüm tehlikesi kalmıyordu */
    if (m.level >= 5) for (const d of m.drops ?? []) if (d.item === "health_potion" || d.item === "mana_potion") d.chance = +(d.chance * 0.4).toFixed(3);
  }
  yaz("monsters", mon);
  /* Yaratıklar sertleşince ince zırhlı sınıflar geride kalıyordu */
  const DAYANIM = { mage: { hp: 120, hpPerLevel: 20.4, def: 3.7, defPerLevel: 0.98 }, archer: { hp: 122, hpPerLevel: 19.5, defPerLevel: 1 }, ninja: { hp: 128, hpPerLevel: 20.5, defPerLevel: 1.1 }, shaman: { hpPerLevel: 21.5 } };
  yaz("classes", oku("classes").map((c) => {
    const d = DAYANIM[c.id];
    if (!d) return c;
    for (const k in d) if (!(k in c)) throw new Error("sınıf alanı yok: " + k);
    return { ...c, ...d };
  }));
  yaz("items", oku("items").map((i) => (i.id === "health_potion" ? { ...i, heal: 0.32, desc: "Canının %32'sini yeniler." } : i)));
  /* Ana hikâyenin ödülleri yeni eğriyle birlikte büyür */
  const q = oku("quests");
  for (const g of q) if (/^(fire|ice|shadow)_(\d\d|r\d)$/.test(g.id) && g.rewards?.xp) g.rewards.xp = Math.round(g.rewards.xp * (1 + (yavas(Math.max(1, g.minLevel)) - 1) * 0.8));
  yaz("quests", q);
};

/* ---------- OTO yerdeki kırmızı halkadan çoğu zaman çekilir (oyuncunun eli kadar iyi değil) ---------- */
yontem(E.World, "Emit", function (eski, o) {
  if (o.T === "tc" && o.R > 0) {
    const l = (this.$halka = (this.$halka ?? []).filter((h) => h.t > this.Time));
    l.push({ x: o.X, z: o.Z, r: o.R, t: this.Time + (o.Dur || 0.8), kac: this.rng.Chance(0.62) });
  }
  eski(o);
});
yontem(E.World, "StepAutoHunt", function (eski, p) {
  const l = this.$halka;
  if (l?.length && this.Time <= p.AutoUntil && !p.Stunned && !p.$gok) {
    const h = l.find((x) => x.kac && x.t > this.Time + 0.12 && Math.hypot(p.Pos.X - x.x, p.Pos.Z - x.z) < x.r + 0.5);
    if (h) {
      let dx = p.Pos.X - h.x, dz = p.Pos.Z - h.z, u = Math.hypot(dx, dz);
      if (u < 0.3) (dx = Math.sin((p.Yaw + 180) * 0.01745)), (dz = Math.cos((p.Yaw + 180) * 0.01745)), (u = 1); // tam ortadaysa geriye
      E.World.ClearIntent(p);
      p.AutoMove = true;
      this.WalkTo(p, this.Zone.Resolve(new E.Vec2().$ctor(h.x + (dx / u) * (h.r + 1.6), h.z + (dz / u) * (h.r + 1.6)), 0.42), p.Speed, 0.42, 0.3);
      return;
    }
  }
  eski(p);
});

/* ---------- OTO: süre sınırı yok, sen kapatana kadar sürer ---------- */
yontem(E.World, "SetAutoHunt", function (eski, p, ac) {
  eski(p, ac);
  if (p.AutoHunt) p.AutoUntil = 1e12;
});

/* ---------- Tüccar: iksirler ve seviyene uyan takım ---------- */
const IKSIR = ["health_potion", "mana_potion"];
export const fiyat = (d, c) => {
  const L = c.Level;
  if (IKSIR.includes(d.Id)) return Math.round(d.Price * (1 + 0.12 * (L - 1)));
  return d.IsEquipment ? Math.round((d.Price * (1 + Math.min(2.2, Math.max(0, L - 4) / 11))) / 5) * 5 : d.Price;
};
const SIRA = [0, 1, 2, 6, 7, 8, 9, 3];
export const mal = (veri, c) => {
  const en = new Map();
  for (const d of veri.Items.Values) {
    if (!d.IsEquipment || d.Honor || d.Efsane || d.Ozel || d.Kok || d.Level > c.Level || (d.Level >= 16 && d.Level <= 20) || (d.ClassId && d.ClassId !== c.Class.Id) || /^ember_/.test(d.Id)) continue;
    if (!en.has(d.Type) || en.get(d.Type).Level < d.Level) en.set(d.Type, d);
  }
  return [...IKSIR, ...SIRA.map((t) => en.get(t)?.Id).filter(Boolean)];
};
sar(E.GameData, "Load", (eski, oku) => {
  const v = eski(oku);
  for (const n of v.Npcs.a) {
    if (n.Role !== "merchant") continue;
    const asil = n.Shop;
    Object.defineProperty(n, "Shop", { get: () => { const c = oyun()?.Session?.Self; return c ? mal(v, c) : asil; }, configurable: true });
  }
  return v;
});
W.BuyItem = function (p, id, n) {
  const kim = this.NearNpc(p, "merchant"), d = this.Data.Item(id);
  if (!kim || !d || !kim.Shop.includes(id) || !(n >= 1 && n <= 20)) return;
  const f = fiyat(d, p.C) * n;
  if (p.C.Gold < f) return this.Fail(p, "Altının yetmiyor.");
  if (!p.C.AddItem(d, n, 0)) return this.Fail(p, "Çantan dolu.");
  p.C.Gold -= f;
  p.Touch();
  this.Emit(Object.assign(new E.GameEvent(), { T: "loot", S: id, N: n, OnlyFor: p.Id }));
};
/* Dükkân: al ve sat aynı pencerede iki sekme */
const sekme = (P, acik) => {
  const k = document.createElement("div");
  k.className = "mn-sekme";
  for (const [tur, ad] of [["shop", "Satın al"], ["sell", "Sat"]]) {
    const b = Object.assign(document.createElement("button"), { className: "mn-sekme-btn" + (tur === acik ? " on" : ""), textContent: ad });
    b.addEventListener("click", () => tur !== acik && (P.Clicked?.(), P.Go(tur)));
    k.append(b);
  }
  P.body.el.prepend(k);
  P.title.text = P.npc?.Name ?? "Tüccar";
  /* Geri düğmesi konuşmaya dönerdi; köşedeki işaret pencereyi kapatıyor */
  [...P.foot.el.querySelectorAll(".btn")].find((x) => x.textContent.trim() === "Geri")?.remove();
};
E.Panels.prototype.Shop = function () {
  const c = this.s.Self, veri = this.s.Data;
  this.note.text = this.Num(c.Gold) + " altın";
  let bolum = "";
  for (const id of this.npc.Shop) {
    const d = veri.Item(id), f = fiyat(d, c), kutu = E.UiRoot.Box("row", []);
    const b = d.IsEquipment ? "Seviyene uyan takım" : "İksir";
    if (b !== bolum) this.body.Add(Text((bolum = b), "section"));
    for (const n of d.Stack > 1 ? [1, 10] : [1]) {
      const x = Btn(n === 1 ? this.Num(f) : `x${n} ${this.Num(f * n)}`, "btn small", () => this.s.Request("buy", 0, n, id));
      x.style.marginLeft = 4;
      x.SetEnabled(c.Gold >= f * n && c.CanAdd(d, n));
      kutu.Add(x);
    }
    const ust = d.IsEquipment ? c.Equip[d.Type] : null, fark = d.IsEquipment ? new E.ItemStack().$ctor(d, 1, 0).Power - (ust?.Power ?? 0) : 0;
    const r = this.Row(d, d.Name, d.IsEquipment ? `Sv ${d.Level} ${E.Panels.TypeName(d)}${fark > 0 ? ` · üstündekinden iyi` : ""}` : d.Desc, kutu);
    if (fark > 0) r.el.classList.add("iyi-mal");
    this.body.Add(r);
  }
  sekme(this, "shop");
};
yontem(E.Panels, "Sell", function (eski) {
  eski();
  sekme(this, "sell");
});
document.head.append(Object.assign(document.createElement("style"), { textContent: ".iyi-mal .item-row-sub{color:#9fe08a!important}" }));
