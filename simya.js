// ELDORIA 1.13.0: Ejder Taşı simyası. Ejder Özü'nden taş çıkar, altı yuvaya dizilir, üçü birleşip daha saf bir taşa dönüşür.
import { yontem, sar, olay, Box, Text, Btn, Icon, KOMUT, tam } from "./yenilikler.js";
import { PENCERE, MENU_EK } from "./yasam.js";
import { keseye } from "./gelisim.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
export const OZ = "ejder_ozu";
const OZ_GEREK = 10, SANDIK = 40;
const KADEME = ["", "Ham", "Kesilmiş", "Parlak", "Soylu", "Ejder"];
const SANS = [0, 0.75, 0.6, 0.45, 0.35], UCRET = [0, 200, 500, 1200, 2800];
/* Her taşın iki gücü vardır; ikincisi Parlak kademede açılır. Değer: kademe × taban × saflık */
export const TAS = [
  { id: "elmas", ad: "Elmas", g: [["Atk", 1.4], ["Crit", 0.5]] },
  { id: "yakut", ad: "Yakut", g: [["Hp", 1.6], ["Leech", 0.25]] },
  { id: "yesim", ad: "Yeşim", g: [["Def", 1.8], ["Dodge", 0.35]] },
  { id: "safir", ad: "Safir", g: [["Mp", 3], ["Cool", 0.8]] },
  { id: "lal", ad: "Lal", g: [["Yar", 1.8], ["Altin", 2]] },
  { id: "oniks", ad: "Oniks", g: [["Pat", 2.4], ["CritPower", 2.5]] },
];
const YAZI = { Atk: "Saldırı", Crit: "Kritik", Hp: "Can", Leech: "Can çalma", Def: "Savunma", Dodge: "Kaçınma", Mp: "Öz", Cool: "Yetenek hızı", Yar: "Yaratıklara güç", Altin: "Altın", Pat: "Bosslara güç", CritPower: "Kritik gücü" };
/* Taş: [tür, kademe, saflık 1, saflık 2] */
const deger = ([t, k, a, b], i) => (i && k < 3 ? 0 : +(TAS[t].g[i][1] * k * (0.55 + 0.45 * ((i ? b : a) / 100))).toFixed(1));
const gucu = (s) => TAS[s[0]].g.map(([k], i) => [k, deger(s, i)]).filter(([, v]) => v > 0);
const yaz = (s) => gucu(s).map(([k, v]) => `${YAZI[k]} +%${v.toLocaleString("tr-TR")}`).join(", ");
const kota = (s) => gucu(s).reduce((a, [, v]) => a + v, 0);

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/items"] = JSON.stringify([...JSON.parse(metin["Data/items"]), keseye({ id: OZ, name: "Ejder Özü", rarity: "epic", price: 45, icon: "ejder_ozu", desc: "On tanesi bir ejder taşına dönüşür. Damarlardan, bosslardan ve zindanlardan çıkar." })]);
};

/* ---------- Kayıt: Ek.sm = { t: [altı yuva], d: [taşlar] } ---------- */
const oku = (s) => (Array.isArray(s) && TAS[s[0]] && s[1] >= 1 && s[1] <= 5 ? [tam(s[0], 0, 5), tam(s[1], 1, 5), tam(s[2], 0, 100), tam(s[3], 0, 100)] : null);
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).sm;
    if (o) c.Ek.sm = { t: TAS.map((_, i) => { const s = oku(o.t?.[i]); return s && s[0] === i ? s : 0; }), d: (o.d ?? []).map(oku).filter(Boolean).slice(0, SANDIK) };
  } catch {}
  return c;
});
const simya = (c) => (c.Ek.sm ??= { t: [0, 0, 0, 0, 0, 0], d: [] });
/** Yalnız ejder taşlarının gücü */
const taslar = (c) => {
  const t = {};
  for (const s of c.Ek.sm?.t ?? []) if (s) for (const [k, v] of gucu(s)) t[k] = (t[k] ?? 0) + v;
  /* Altı yuva da en az aynı kademedeyse uyum: her kademe için bütün güçler +%2 */
  const l = c.Ek.sm?.t?.filter(Boolean) ?? [];
  t.uyum = l.length === 6 ? Math.min(...l.map((s) => s[1])) : 0;
  return t;
};
const toplam = (c) => {
  const t = taslar(c);
  const ek = window.eldoria.$setGuc?.(c); // set.js: takım, birleşim ve Kadim güçleri
  for (const k in ek) t[k] = (t[k] ?? 0) + ek[k];
  return t;
};
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski();
  if (!this.Ek.sm && !window.eldoria.$setGuc?.(this)) return (this.$sm = null), s;
  const t = (this.$sm = toplam(this)), u = t.uyum * 2, y = (k) => (t[k] ?? 0) / 100;
  s.Atk = Math.round(s.Atk * (1 + y("Atk") + u / 100));
  s.Hp = Math.trunc(s.Hp * (1 + y("Hp") + u / 100));
  s.Def = Math.round(s.Def * (1 + y("Def") + u / 100));
  s.Mp = Math.trunc(s.Mp * (1 + y("Mp")));
  s.Crit += y("Crit");
  s.CritPower += y("CritPower");
  s.Dodge = (s.Dodge || 0) + y("Dodge");
  return s;
});
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  const t = p.C?.$sm;
  if (!t) return eski(p, m, n, i);
  if (m.Def.Boss && t.Pat) n *= 1 + t.Pat / 100;
  else if (t.Yar && m.Def.Faction < 0) n *= 1 + t.Yar / 100;
  n = Math.round(n);
  if (t.Leech && !p.Dead && p.Hp < p.MaxHp && i < 2) p.Hp = Math.min(p.MaxHp, p.Hp + Math.max(1, Math.round((Math.min(n, m.Hp) * t.Leech) / 100)));
  eski(p, m, n, i);
});
yontem(E.Character, "SkillAt", function (eski, veri, i) {
  const s = eski(veri, i), t = this.$sm?.Cool;
  if (!s || !t) return s;
  const k = (this.$smK ??= new Map()), a = s.Id + "|" + t + "|" + (s.$r ?? 0);
  let y = k.get(a);
  if (y?.$ust !== s) k.set(a, (y = Object.assign(Object.create(Object.getPrototypeOf(s)), s, { Cooldown: s.Cooldown * (1 - t / 100), $ust: s })));
  return y;
});
yontem(E.World, "Emit", function (eski, o) {
  if (o.T === "gold" && o.OnlyFor && o.Flag !== 9 && o.N > 0) {
    const p = this.FindPlayer(o.OnlyFor), t = p?.C.$sm?.Altin, ek = t ? Math.floor((o.N * t) / 100) : 0;
    if (ek > 0) (p.C.Gold = E.World.AddGold(p.C.Gold, ek)), (o.N += ek);
  }
  eski(o);
});

/* ---------- Komutlar ---------- */
W.TasAt = function (k = 1, tur = -1) {
  return [tur >= 0 ? tur : this.rng.Int(0, 5), k, this.rng.Int(5, 100), this.rng.Int(5, 100)];
};
KOMUT.smc = function (p) {
  const c = p.C, s = simya(c);
  if (s.d.length >= SANDIK) return this.Fail(p, "Taş kutun dolu, birleştir ya da ez.");
  if (!c.RemoveItem(OZ, OZ_GEREK)) return this.Fail(p, `${OZ_GEREK} Ejder Özü gerekiyor.`);
  const t = this.TasAt(this.rng.Chance(0.12) ? 2 : 1);
  s.d.push(t);
  p.Touch();
  this.Emit(olay({ T: "smy", N: t[0], Flag: t[1], S: "cikti", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/** N: kutudaki sıra; kendi türünün yuvasına oturur, yerindeki kutuya döner */
KOMUT.smt = function (p, k) {
  const s = simya(p.C), t = s.d[k.N];
  if (!t) return;
  const once = s.t[t[0]];
  s.t[t[0]] = t;
  if (once) s.d[k.N] = once;
  else s.d.splice(k.N, 1);
  p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "smy", N: t[0], Flag: t[1], S: "takildi", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
KOMUT.sms = function (p, k) {
  const s = simya(p.C);
  if (!s.t[k.N] || s.d.length >= SANDIK) return;
  s.d.push(s.t[k.N]);
  s.t[k.N] = 0;
  p.RefreshStats();
  p.Touch();
};
/** N: tür, Id: kademe. Üç taştan bir üst kademe; tutmazsa biri kırılır. */
KOMUT.smb = function (p, k) {
  const c = p.C, s = simya(c), kd = tam(k.Id, 1, 5), l = s.d.map((t, i) => [t, i]).filter(([t]) => t[0] === k.N && t[1] === kd).sort((a, b) => a[0][2] + a[0][3] - b[0][2] - b[0][3]).slice(0, 3);
  if (kd >= 5 || l.length < 3) return;
  if (c.Gold < UCRET[kd]) return this.Fail(p, "Altının yetmiyor.");
  c.Gold -= UCRET[kd];
  const oldu = this.rng.Chance(SANS[kd]);
  const at = new Set((oldu ? l : l.slice(0, 1)).map(([, i]) => i)), ort = (i) => Math.round(l.reduce((a, [t]) => a + t[i], 0) / 3);
  s.d = s.d.filter((_, i) => !at.has(i));
  if (oldu) s.d.push([k.N, kd + 1, Math.min(100, Math.max(ort(2), this.rng.Int(5, 100))), Math.min(100, Math.max(ort(3), this.rng.Int(5, 100)))]);
  p.Touch();
  this.Emit(olay({ T: "smy", N: k.N, Flag: oldu ? kd + 1 : 0, S: oldu ? "birlesti" : "kirildi", X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/** N: kutudaki sıra; taşı ezip özünü geri al */
KOMUT.sme = function (p, k) {
  const s = simya(p.C), t = s.d[k.N];
  if (!t) return;
  s.d.splice(k.N, 1);
  this.Ver(p, OZ, 3 * 2 ** (t[1] - 1));
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "smy");

/* ---------- Öz nereden çıkar ---------- */
yontem(E.World, "RollLoot", function (eski, p, m) {
  const once = this.loot.Count;
  eski(p, m);
  if (m.Sinama || m.Def.Faction >= 0) return;
  const gok = m.Def.Id === "gok_tasi", n = m.Def.Boss ? this.rng.Int(2, 5) : gok ? this.rng.Int(1, 3) : m.Def.Level >= 8 && this.rng.Chance(0.03) ? 1 : 0;
  if (!n) return;
  const son = this.loot.Count > once ? this.loot.a[this.loot.Count - 1] : null;
  if (son && son.Owner === p.Id) son.Items.Add(new E.ItemStack().$ctor(this.Data.Item(OZ), n, 0));
  else this.Ver(p, OZ, n);
});
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef) {
  eski(p, tip, hedef);
  const n = tip === "zindan" ? (hedef === "in" ? 8 : 5) : tip === "kale" ? 6 : tip === "kopru" ? (hedef ? 3 : 1) : 0;
  if (n) this.Ver(p, OZ, n);
});
const kaz = KOMUT.kaz;
KOMUT.kaz = function (p, k) {
  const once = p.C.Ek.md?.[1] ?? 0;
  kaz.call(this, p, k);
  if ((p.C.Ek.md?.[1] ?? 0) > once && this.rng.Chance(0.4)) this.Ver(p, OZ, this.rng.Int(1, 2));
};

/* ---------- Görünüm ---------- */
const RENK = [[0.8, 0.92, 1], [1, 0.25, 0.2], [0.25, 0.95, 0.5], [0.3, 0.55, 1], [1, 0.6, 0.2], [0.6, 0.4, 1]];
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "smy") return eski(o);
  const y = this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), r = new U.Color(...RENK[o.N]), t = TAS[o.N].ad;
  if (o.S === "kirildi") {
    this.fx.Sparks(new U.Vector3(y.x, y.y + 1.2, y.z), new U.Color(0.6, 0.6, 0.65), 14, 3);
    this.hud.Toast("Birleşme tutmadı, bir taş kırıldı", false);
    this.sound.Play("slam", 0.5, 0, 1.6);
    return;
  }
  this.fx.Column(y, r);
  this.sound.Play(o.S === "takildi" ? "quest" : "levelup", 0.8, 0, 1 + 0.08 * o.Flag);
  if (o.S === "birlesti") this.hud.Banner(`${KADEME[o.Flag]} ${t}`, "Taşlar birleşti", 2.4);
  else if (o.S === "cikti") this.hud.Toast(`${KADEME[o.Flag]} ${t} çıktı`, true);
});
PENCERE.simya = function () {
  const c = this.s.Self, s = c.Ek.sm ?? { t: [0, 0, 0, 0, 0, 0], d: [] }, n = c.CountOf(OZ), t = taslar(c);
  this.title.text = "Simya";
  this.note.text = `${n} Ejder Özü`;
  const halka = document.createElement("div");
  halka.className = "simya-halka";
  TAS.forEach((q, i) => {
    const y = s.t[i], b = document.createElement("button");
    b.type = "button";
    b.className = "simya-yuva" + (y ? "" : " bos");
    b.style.setProperty("--a", i * 60 + "deg");
    b.append(Icon("tas_" + q.id, "simya-tas").el, Object.assign(document.createElement("span"), { textContent: y ? KADEME[y[1]] : q.ad }));
    if (y) b.addEventListener("click", () => this.s.Request("sms", 0, i, ""));
    halka.append(b);
  });
  const orta = document.createElement("div");
  orta.className = "simya-orta";
  orta.innerHTML = `<b>${s.t.filter(Boolean).length}/6</b><span>${t.uyum ? `Uyum +%${t.uyum * 2}` : "uyum için altısı"}</span>`;
  halka.append(orta);
  this.body.el.append(halka);
  const l = Object.entries(t).filter(([k]) => k !== "uyum");
  if (l.length) this.body.Add(Text(l.map(([k, v]) => `${YAZI[k]} +%${v.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`).join(" · "), "text gold"));
  else this.body.Add(Text("On Ejder Özü'nden bir taş çıkar. Her taş kendi yuvasına oturur; Parlak kademeden sonra ikinci gücü açılır.", "text muted"));
  const b = Btn(`Taş çıkar (${n}/${OZ_GEREK})`, "btn primary", () => this.s.Request("smc", 0, 0, ""));
  b.SetEnabled(n >= OZ_GEREK && s.d.length < SANDIK);
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(b);
  /* Birleştirilebilecekler */
  const grup = new Map();
  for (const q of s.d) grup.set(q[0] * 10 + q[1], (grup.get(q[0] * 10 + q[1]) ?? 0) + 1);
  const bir = [...grup].filter(([k, m]) => m >= 3 && k % 10 < 5).sort((x, y) => y[0] % 10 - (x[0] % 10));
  if (bir.length) this.body.Add(Text("Birleştir", "section"));
  for (const [k, m] of bir) {
    const tur = Math.floor(k / 10), kd = k % 10, d = Btn(this.Num(UCRET[kd]), "btn small primary", () => this.s.Request("smb", kd, tur, ""));
    d.SetEnabled(c.Gold >= UCRET[kd]);
    this.Satir("tas_" + TAS[tur].id, `${KADEME[kd]} ${TAS[tur].ad} ×${m}`, `Üçü ${KADEME[kd + 1]} olur · şans %${Math.round(SANS[kd] * 100)}, tutmazsa biri kırılır`, d);
  }
  if (s.d.length) this.body.Add(Text(`Taş kutusu ${s.d.length}/${SANDIK}`, "section"));
  s.d.map((q, i) => [q, i]).sort((x, y) => y[0][1] - x[0][1] || x[0][0] - y[0][0] || kota(y[0]) - kota(x[0])).forEach(([q, i]) => {
    const y = s.t[q[0]], iyi = !y || kota(q) > kota(y);
    const sag = Box("simya-dugme", [Btn("Tak", "btn small" + (iyi ? " primary" : ""), () => this.s.Request("smt", 0, i, "")), Btn("Ez", "btn small", () => this.s.Request("sme", 0, i, ""))]);
    this.Satir("tas_" + TAS[q[0]].id, `${KADEME[q[1]]} ${TAS[q[0]].ad}`, `${yaz(q)} · saflık %${q[2]}${q[1] >= 3 ? `/%${q[3]}` : ""}`, sag);
  });
  this.body.Add(Text("Öz damarlardan, bosslardan, gök taşından, zindanlardan, hisardan ve köprüden gelir. Ezilen taş özünün bir kısmını geri verir.", "text muted"));
};
MENU_EK.push(["simya", "Simya", "simya", (c) => c.CountOf(OZ) >= OZ_GEREK]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.simya-halka { position: relative; width: 250px; height: 236px; margin: 4px auto 6px; border-radius: 50%; background: radial-gradient(circle, #3a1d1080 0 28%, transparent 60%); }
.simya-halka::before { content: ""; position: absolute; inset: 34px 41px; border-radius: 50%; border: 1.5px solid #a87a3c88; box-shadow: 0 0 18px #d9893c33, inset 0 0 18px #d9893c33; }
.simya-yuva { position: absolute; left: 50%; top: 50%; width: 66px; height: 74px; margin: -37px 0 0 -33px; padding: 0; border: 0; background: none; transform: rotate(var(--a)) translateY(-84px) rotate(calc(-1 * var(--a))); }
.simya-yuva.bos .simya-tas { filter: grayscale(1) brightness(.4); opacity: .75; }
.simya-tas { width: 56px; height: 56px; margin: 0 auto; filter: drop-shadow(0 2px 4px #000b); }
.simya-yuva span { display: block; font: 800 11px/13px 'AlegreyaSans-ExtraBold', sans-serif; color: #f0dcb0; text-shadow: 0 1px 2px #000; }
.simya-orta { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 92px; text-align: center; }
.simya-orta b { display: block; font: 700 24px/28px 'Cinzel-Bold', serif; color: #ffe0a0; } .simya-orta span { font: 500 11px/13px 'AlegreyaSans-Medium', sans-serif; color: #c9b48d; }
.simya-dugme { display: flex; flex-direction: column; gap: 4px; }` }));
