// ELDORIA 3.4.0: akınlar. On savaşçı girer; tam ödül haftada bir.
//   Ejderha Meclisi: Pyrrax (ateş), Glasir (buz), Umbrael (gölge) sırayla iner, sonunda üçü birden kalkar.
//   Barhun'un Uyanışı: taş muhafızlar, birbirine bağlı iki kol, sonra dağ kadar bir taş dev.
//   Yanındaki savaşçılar yapay zekâdır (önce loncandan gelirler); grubundaki gerçek oyuncular da sayılır.
//   Kayıt: Ek.ak = { y: [ödülün yenileneceği an], n: [kaç kez], h: [en hızlı], g: [gün, bugünkü tekrar] }
import { yontem, sar, V, olay, Text, Btn, Icon, KOMUT, ETKINLIK, TOZ, tam, oyun, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, KAYNAK } from "./yasam.js";
import { sandikNo } from "./tur.js";
import { kadro } from "./oyuncular.js";
import { uz, ER } from "./er.js";
import { loncaUyeleri } from "./lonca.js";
import { PLAN } from "./ekplan.js";
import { PALET } from "./diyar.js";
import { haftaNo, haftaBitis, silahId, parcaId, ZIRH, TAKI, sureYaz2, kart } from "./zindan.js";
const { U, E, R, assets } = window.eldoria;
const W = E.World.prototype;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const sayi = (n) => Math.round(n ?? 0).toLocaleString("tr-TR");
const buyu = (L) => 1 + Math.max(0, L - 20) / 18;
export const NISAN = "meclis_nisani";
const PARCA = "efsane_parcasi", KITAP = "beceri_kitabi", EFSUN = "efsun_tasi", TEKRAR = 2;

/* ================================================================ İki akın */
export const AKIN = [
  { id: "akin_meclis", no: 22, ad: "Ejderha Meclisi", sv: 40, gorsel: "meclis", kadro: ["ak_yavru", "ak_golge", "ak_pyrrax", "ak_glasir", "ak_umbrael"], dev: ["ak_pyrrax", "ak_glasir", "ak_umbrael"], malzeme: "kalp_kristali",
    asama: [["Pyrrax", "Kor Nefesi göğü yardı"], ["Glasir", "Buz Örtüsü meydana iniyor"], ["Umbrael", "Gece Kanadı ışığı yuttu"], ["Üç ejderha birden", "Biri düştükçe ötekiler öfkelenir"]],
    yazi: "Çağlar önce kalplerini Eldrakh'a adayan üç ejderha her hafta bu düzlükte toplanır.",
    bilgi: ["Pyrrax kor yağdırınca yeşil halkaya sığın.", "Glasir'in fırtınası şerit şerit eser, mavi boşluğa geç; donan yoldaşının buzunu kır.", "Umbrael ışığı söndürünce sarı halkaya gir; gölgeleri düşmeden ona dokunulmaz."] },
  { id: "akin_barhun", no: 23, ad: "Barhun'un Uyanışı", sv: 60, gorsel: "barhun", kadro: ["ak_muhafiz", "ak_kol", "ak_cekirdek", "ak_barhun"], dev: ["ak_barhun"], malzeme: "zaman_kumu",
    asama: [["Taş muhafızlar", "Devin uykusunu bekliyorlar"], ["Barhun'un kolları", "İkisini birlikte düşürün"], ["Barhun", "Dağ ayağa kalktı"]],
    yazi: "Dağın altında uyuyan taş dev kıpırdadı. Uyanırsa iki krallık da ayakta kalmaz.",
    bilgi: ["Kolları birbirini onarır, ikisini aynı anda düşürün.", "Turuncu halkaya ne kadar çok kişi girerse darbe o kadar hafifler.", "Taş kesilince çevresindeki çekirdekleri kır, dev sersemler."] },
];
const NO = Object.fromEntries(AKIN.map((a, i) => [a.id, i]));

/* ================================================================ Veri */
const er = (id, name, model, level, o) => ({ id, name, model, level, hp: 400, atk: 26, def: 10, xp: 90, gold: [0, 0], speed: 5, aggro: 13, leash: 60, behavior: "pack", range: 2.2, interval: 1.6, windup: 0.45, radius: 0.55, respawn: 1e9, scale: 1, boss: false, drops: [], ...o });
const dev = (id, name, model, o) => er(id, name, model, 18, { hp: 21000, atk: 70, def: 31, xp: 6200, behavior: "boss", scale: 1.55, range: 4, interval: 2.1, windup: 0.95, radius: 1.15, speed: 4.4, aggro: 60, boss: true, ...o });
const ejder = (id, name, tint, title, o) => dev(id, name, "dragon", { behavior: "dragon", scale: 1.5, range: 5.8, interval: 2.3, windup: 1.1, radius: 3, tint, title, ...o });
const YARATIK = [
  er("ak_yavru", "Meclis Yavrusu", "dragon", 18, { hp: 900, atk: 34, scale: 0.42, radius: 0.8, range: 2.6, speed: 5.4, tint: [2.1, 0.7, 0.36] }),
  er("ak_golge", "Umbrael'in Gölgesi", "golge_parsi", 18, { hp: 1500, atk: 38, scale: 1.7, radius: 0.8, range: 2.6, speed: 6, tint: [0.62, 0.5, 1] }),
  ejder("ak_pyrrax", "Pyrrax", [2.3, 0.62, 0.3], "Kor Nefesi", { onHit: "burn" }),
  ejder("ak_glasir", "Glasir", [1.02, 1.28, 1.7], "Buz Örtüsü", { scale: 1.46 }),
  ejder("ak_umbrael", "Umbrael", [0.92, 0.84, 1.2], "Gece Kanadı", { scale: 1.6 }),
  er("ak_muhafiz", "Taş Muhafız", "guardian", 18, { hp: 2600, atk: 44, def: 20, xp: 420, behavior: "brute", scale: 1.25, range: 3.2, windup: 0.7, radius: 1, speed: 4.2, title: "Elit" }),
  dev("ak_kol", "Barhun'un Kolu", "guardian", { hp: 11000, atk: 56, scale: 1.7, radius: 1.35, range: 3.8, title: "Koparılmış kaya" }),
  er("ak_cekirdek", "Kadim Çekirdek", "run_sutunu", 18, { hp: 1500, atk: 0, def: 12, xp: 160, speed: 0, aggro: 0, radius: 1.1, scale: 0.8 }),
  er("ak_buz", "Buz Mezarı", "dikit", 18, { hp: 1100, atk: 0, def: 8, xp: 60, speed: 0, aggro: 0, radius: 1.1, scale: 1.15 }),
  dev("ak_barhun", "Barhun", "guardian", { hp: 24000, atk: 76, def: 34, scale: 2.65, radius: 2.3, range: 5.6, interval: 2.5, windup: 1.15, speed: 3.6, title: "Uyanan Dağ" }),
];
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), ...YARATIK]);
  const i = JSON.parse(metin["Data/items"]);
  if (!i.some((x) => x.id === NISAN)) i.push({ id: NISAN, name: "Meclis Nişanı", type: "material", level: 40, rarity: "epic", price: 0, icon: NISAN, desc: "Akından sağ çıkanlara verilir. Akın dükkânında geçer.", stack: 999 });
  metin["Data/items"] = JSON.stringify(i);
  const u = window.eldoria.assets.urls;
  u["UI/Icons/" + NISAN] ??= u["UI/Icons/ejder_ozu"];
};
KAYNAK.push([new RegExp(`^${NISAN}$`), "Akınlar"]);
PALET.set("ak_glasir", "ak");
PALET.set("ak_buz", "ice");
PALET.set("ak_umbrael", "gece");
PALET.set("ak_barhun", "tunc");
PALET.set("ak_kol", "tunc");

/* ================================================================ Kayıt */
const bos = () => ({ y: [0, 0], n: [0, 0], h: [0, 0], g: [0, 0] });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()).ak, al = (a, t) => [0, 1].map((i) => tam(a?.[i], 0, t));
    if (o) c.Ek.ak = { y: al(o.y, 4e9), n: al(o.n, 1e6), h: al(o.h, 1e5), g: al(o.g, 4e9) };
  } catch {}
  return c;
});
const kayit = (c) => (c.Ek.ak ??= bos());
const bugun = () => Math.floor((Date.now() / 1000 - new Date().getTimezoneOffset() * 60) / 86400);
export const akinOdulu = (c, i) => (c.Ek.ak?.y[i] ?? 0) <= simdi(); // haftalık ödül duruyor mu
export const akinSayi = (c, i) => c.Ek.ak?.n[i] ?? 0;
const tekrar = (c) => (c.Ek.ak?.g[0] === bugun() ? TEKRAR - c.Ek.ak.g[1] : TEKRAR);

/* ================================================================ Yanındaki savaşçılar (krallık bossu ve lonca bossu da kullanır) */
export const alanVur = (...a) => alan(...a), halkaVur = (...a) => halka(...a), yagmurVur = (...a) => yagmur(...a);
export const dostlar = (w, s) => (s.dost ?? []).map((i) => w.FindMonster(i)).filter((m) => m && !m.Dead && !m.$yatar);
/** adet kadar yapay zekâ savaşçı: önce oyuncunun loncasından, sonra krallığından. on: ön saf, sifa: şifacı sayısı */
W.DostGetir = function (s, p, adet, { yer = null, can = 3, vur = 0.8, gor = 60, on = 2, sifa = 2, ev = null } = {}) {
  const benim = new Set((p.Grup ?? []).map((g) => this.FindMonster(g.m)?.$er?.o.no)), l = loncaUyeleri(this.Data, p.C).filter((o) => o.f === p.Side);
  const kay = haftaNo() * 5, gerisi = kadro(this.Data).filter((o) => o.f === p.Side && !l.includes(o)), h = [...l, ...gerisi.map((_, i) => gerisi[(i + kay) % gerisi.length])].filter((o) => !benim.has(o.no));
  const sec = [], sif = new Set(), al = (n, f, is) => { for (const o of h) { if (n <= 0 || sec.length >= adet) return; if (!sec.includes(o) && f(ER[o.sinif.Id])) sec.push(o), is?.(o), n--; } };
  al(on, (e) => e.on); al(sifa, (e) => e.tur === "sifa", (o) => sif.add(o)); al(sifa - sif.size, (e) => e.ok, (o) => sif.add(o)); al(99, () => true);
  s.dost ??= [];
  sec.forEach((o, i) => {
    const y = this.Zone.Resolve(yer ? yer(i) : V(p.Pos.X + ((i % 5) - 2) * 2.5, p.Pos.Z - 3 - Math.floor(i / 5) * 2.4), 0.45);
    const m = this.ErKoy(o, { yer: y, taraf: p.Side, sv: Math.max(1, (s.sv ?? p.C.Level) - 1 - (i % 3)), gor, can, vur, sinama: true, yaw: 0, ev: ev ?? y, sira: i });
    m.$er.akin = true;
    if (sif.has(o)) m.$er.s = { ...m.$er.s, yt: "healing_wave", tur: "sifa", guc: 0.13 };
    s.dost.push(m.Id);
  });
  s.katkili = true;
};
const katki = (s, no, ad, n) => { const k = (s.katki ??= {}); (k[no] ??= { ad, n: 0 }).n += n; };
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  const s = this.sinama;
  if (!s?.katkili || !m.Sinama) return eski(p, m, n, i);
  const once = m.Hp, r = eski(p, m, n, i), f = once - Math.max(0, m.Hp);
  if (f > 0) katki(s, "p" + p.Id, p.C.Name, f);
  return r;
});
yontem(E.World, "ErYara", function (eski, h, m, guc) {
  const s = this.sinama;
  if (h.$er?.akin) { // akındaki savaşçı ölmez, bir süre yerde yatar
    const l = h.$er.lider;
    h.$er.lider = -1;
    eski(h, m, guc);
    h.$er.lider = l;
    return;
  }
  if (!s?.katkili || !m.$er?.akin) return eski(h, m, guc);
  const once = h.Hp;
  eski(h, m, guc);
  const f = once - Math.max(0, h.Hp);
  if (f > 0) katki(s, "e" + m.$er.o.no, m.$er.o.ad, f);
});
/* Şifacı yanındaki oyuncuyu da iyileştirir */
yontem(E.World, "ErYetenek", function (eski, m, l) {
  if (!l && m.$er.akin && m.$er.s.tur === "sifa") l = [...this.players.Values].find((p) => !p.Dead && p.Side === m.Side && uz(p.Pos, m.Pos) < 13 && p.Hp < p.MaxHp * 0.7) ?? null;
  return eski(m, l);
});
/* Bağlı ikizlerde canı çok olana, buz mezarı varsa üçte biri buza vurur */
yontem(E.World, "ErHedef", function (eski, m, l) {
  const s = this.sinama;
  if (!m.$er.akin || !s) return eski(m, l);
  const z = s.mezar?.length && m.$er.sira % 3 === 0 ? this.FindMonster(s.mezar[0].b) : null;
  if (z && !z.Dead) return z;
  for (const k of s.ikiz ?? []) {
    const q = k.bitti ? [] : k.id.map((i) => this.FindMonster(i)).filter((x) => x && !x.Dead && this.ErDusman(m, x));
    if (q.length === 2) return q.sort((a, b) => b.Hp / b.MaxHp - a.Hp / a.MaxHp)[0];
  }
  return eski(m, l);
});
/* Akın bossları ön safa da yüklenir */
yontem(E.World, "PickTarget", function (eski, m) {
  if (!m.$akin || !this.sinama?.dost) return eski(m);
  if (this.Time > (m.$akT ?? 0)) {
    m.$akT = this.Time + this.rng.Range(3.5, 6);
    const l = dostlar(this, this.sinama).filter((k) => uz(k.Pos, m.Pos) < 28), on = l.filter((k) => k.$er.s.on), z = this.rng.Next(), sec = z < 0.56 && on.length ? on : z < 0.72 ? l : [];
    m.$akH = sec.length ? sec[this.rng.Int(0, sec.length - 1)].Id : 0;
  }
  let k = m.$akH ? this.FindMonster(m.$akH) : null;
  if (!k || k.Dead || k.$yatar) {
    const o = eski(m);
    if (o) return o;
    /* Oyuncu düşünce dev yuvasına dönüp iyileşmesin: ayakta kalan savaşçılarla dövüşü sürer */
    k = dostlar(this, this.sinama).filter((x) => !x.$yatar && !x.Dead).sort((x, y) => uz(x.Pos, m.Pos) - uz(y.Pos, m.Pos))[0];
    if (!k) return null;
    m.$akH = k.Id;
  }
  m.Target = k.Id;
  return k;
});
/** Akın devlerinin yakması doğrudan vuruşunu geçmesin */
yontem(E.World, "HurtPlayer", function (eski, p, n, m, t) { return eski(p, t && m?.$akin ? n * 0.5 : n, m, t); });
/** Kim ne kadar vurdu: büyükten küçüğe [ad, hasar, sen mi] */
export const siralama = (s, p) => Object.entries(s.katki ?? {}).map(([k, v]) => [v.ad, Math.round(v.n), k === "p" + p.Id ? 1 : 0]).sort((a, b) => b[1] - a[1]);

/* ================================================================ Meydan ve ortak hamleler */
const YER = PLAN.meclis;
const O = (a = 0, u = 0) => { const t = (a * Math.PI) / 180; return V(YER.x + Math.sin(t) * u, YER.z + Math.cos(t) * u); };
const yon = (a) => E.Vec2.FromYaw(a);
const dunya = (y) => ({ x: y.X, z: y.Z });
const koy = (w, id, sv, yer, o = {}) => {
  const m = w.EtkinlikDusmani(w.Data.Monster(id), { seviye: sv, yer, xp: 0.3, ...o, hasar: (o.hasar ?? 1) * 2.3, ozel: { Aggro: 70, Leash: 90, ...o.ozel } });
  if (o.sabit) (m.$sabit = true), (m.$hedef = true), (m.Yaw = o.yaw ?? w.rng.Range(0, 360)), (m.Pos = yer.$c());
  if (m.Def.Boss) m.$akin = true;
  return m;
};
const oldur = (w, m) => { if (m && !m.Dead) (m.$bosa = true), (m.$kilit = false), (m.$kalkan = null), (m.Hp = 0), w.KillMonster(m); };
const canli = (w, l) => l.some((i) => { const m = w.FindMonster(i); return m && !m.Dead; });
/** Canın altına indiği eşikleri sırayla bir kez bildirir */
const esik = (m, l) => { const n = (m.$esikN ??= 0); return l[n] && m.Hp / m.MaxHp < l[n] ? (m.$esikN = n + 1) : 0; };
/** Yanındaki herkesi (kendi grubun ve öteki savaşçılar) bir yere yollar */
const yolla = (w, s, burada, yer, sure) => {
  const l = [...dostlar(w, s), ...burada.flatMap((p) => (p.Grup ?? []).map((g) => w.FindMonster(g.m)).filter((m) => m && !m.Dead && !m.$yatar))];
  l.forEach((m, i) => { const y = yer(i, m); if (y) m.$er.git = { no: -1, X: y.X + w.rng.Range(-1.2, 1.2), Z: y.Z + w.rng.Range(-1.2, 1.2), R: 1.2, bit: w.Time + sure }; });
};
const alan = (w, m, y, Rr, t, guc) => { w.TeleCircle(m, y, Rr, t); w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + t, MonsterId: m.Id, Center: y, Radius: Rr, Power: guc })); };
const halka = (w, m, o, adet, uzak, t, Rr, guc, kay = 0) => { for (let i = 0; i < adet; i++) { const u = yon((i / adet) * 360 + kay); alan(w, m, V(o.X + u.X * uzak, o.Z + u.Z * uzak), Rr, t, guc); } };
const yagmur = (w, s, m, burada, adet, Rr, guc, sac) => {
  for (const p of [...burada, ...dostlar(w, s).filter(() => w.rng.Chance(0.35))]) for (let i = 0; i < (p.C ? adet : 1); i++) alan(w, m, i ? V(p.Pos.X + w.rng.Range(-sac, sac), p.Pos.Z + w.rng.Range(-sac, sac)) : p.Pos.$c(), Rr, 1.3 + i * 0.22, guc);
};
/** Sığınak: süre dolunca halkaların dışında kalan herkes vurulur */
const siginak = (w, s, d, burada, { adet = 1, Rr = 3.3, sure = 5.4, tur = 3, soz, oran, uzak = 15, karart = false }) => {
  const a = w.rng.Range(0, 360), yer = Array.from({ length: adet }, (_, i) => O(a + (i * 360) / adet, w.rng.Range(uzak * 0.5, uzak)));
  for (const y of yer) w.NoktaKoy(s, { ...dunya(y), R: Rr, sure: 99, tur, bit: sure, herkes: true, isaret: true });
  yolla(w, s, burada, (i) => yer[i % yer.length], sure);
  s.sig = { at: w.Time + sure, yer, Rr, oran, d: d.Id };
  w.Uyar(s, soz, sure);
  if (karart) for (const p of burada) w.Emit(olay({ T: "krn", Dur: sure, OnlyFor: p.Id }));
};
/** Fırtına: yedi şeritten beşi eser, ikisi boş kalır */
const firtina = (w, s, d, burada) => {
  const a = w.rng.Range(0, 180), u = yon(a), v = yon(a + 90), en = 8.4, i1 = w.rng.Int(-3, -1), i2 = w.rng.Int(1, 3), bosluk = [i1, i2], sure = 3.4, m = (k, t) => V(YER.x + v.X * k * en + u.X * t, YER.z + v.Z * k * en + u.Z * t);
  for (let k = -3; k <= 3; k++) if (!bosluk.includes(k)) { const b = Math.sqrt(Math.max(60, 33 * 33 - (k * en) ** 2)), p1 = m(k, -b), p2 = m(k, b); w.Emit(olay({ T: "tl", Src: d.Id, X: p1.X, Z: p1.Z, X2: p2.X, Z2: p2.Z, R: en * 0.98, Dur: sure })); }
  for (const k of bosluk) for (const t of [-11, 11]) { const y = m(k, t); w.NoktaKoy(s, { ...dunya(y), R: 3, sure: 99, tur: 4, bit: sure, herkes: true, isaret: true }); }
  yolla(w, s, burada, (i) => m(bosluk[i % 2], (i % 5) * 5 - 10), sure);
  s.serit = { at: w.Time + sure, v, en, bosluk, d: d.Id };
  w.Uyar(s, "Fırtına esiyor, mavi boşluğa geç!", sure);
};
const beklenen = (w, s, burada) => {
  const g = s.sig, f = s.serit;
  if (g && w.Time >= g.at) {
    s.sig = null;
    w.NoktaSil(s, (n) => n.isaret);
    const d = w.FindMonster(g.d), ic = (o, k) => g.yer.some((y) => uz(o.Pos, y) <= g.Rr + k);
    if (d && !d.Dead) w.Kiyim(s, d, g.oran, { yer: O(), R: 70, haric: (p) => ic(p, 0.5), erHaric: (e) => ic(e, 1.6) });
  }
  if (f && w.Time >= f.at) {
    s.serit = null;
    w.NoktaSil(s, (n) => n.isaret);
    const d = w.FindMonster(f.d), bosta = (o) => { const k = ((o.Pos.X - YER.x) * f.v.X + (o.Pos.Z - YER.z) * f.v.Z) / f.en; return f.bosluk.some((b) => Math.abs(k - b) < 0.56) || Math.abs(k) > 3.5; };
    if (!d || d.Dead) return;
    for (const p of burada) if (!bosta(p) && w.Time >= p.SafeUntil) { w.HurtPlayer(p, Math.round(p.MaxHp * 0.4), d, 0); w.AddStatus(p, 1, 3, 0.5, d.Id, false); }
    for (const k of dostlar(w, s)) if (!bosta(k)) k.Hp = Math.max(1, Math.round(k.Hp - k.MaxHp * 0.3));
    w.Emit(olay({ T: "imp", Src: d.Id, S: "frost_nova", X: YER.x, Z: YER.z, R: 9 }));
  }
};
const mesgul = (s, d) => !!s.buyu || !!s.sig || !!s.serit || !!d.$asili || d.State === 2 || d.$sersem > s.simdi;

/* ---------- Üç ejderha ---------- */
const EJDER = {
  ak_pyrrax(w, s, d, burada, tek) {
    const t = w.Time;
    if (tek && esik(d, [0.68, 0.34])) {
      for (let i = 0; i < 4; i++) koy(w, "ak_yavru", s.sv, O(45 + i * 90, 14), { can: 2, xp: 0.1 });
      w.Uyar(s, "Pyrrax yavrularını çağırdı!", 2.6);
    }
    if (t >= (d.$sig ??= t + 13) && !mesgul(s, d)) (d.$sig = t + 27), siginak(w, s, d, burada, { adet: 2, soz: "Kor yağıyor, yeşil halkaya sığın!", oran: 0.5 });
    if (t >= (d.$hal ??= t + 7) && d.State !== 2) (d.$hal = t + 12), halka(w, d, d.Pos, 9, 7.4, 1.5, 2.6, 1, w.rng.Range(0, 40)), yagmur(w, s, d, burada, 2, 2.3, 0.85, 5);
  },
  ak_glasir(w, s, d, burada) {
    const t = w.Time;
    if (t >= (d.$fir ??= t + 11) && !mesgul(s, d)) return void ((d.$fir = t + 24), firtina(w, s, d, burada));
    if (t >= (d.$mez ??= t + 18)) {
      d.$mez = t + 26;
      const l = dostlar(w, s), k = l[w.rng.Int(0, l.length - 1)];
      if (k) {
        const b = koy(w, "ak_buz", s.sv, k.Pos.$c(), { sabit: true, can: 1.6, xp: 0 });
        w.AddStatus(k, 0, 15, 1, d.Id, false);
        (s.mezar ??= []).push({ b: b.Id, k: k.Id, bit: t + 14 });
        w.Uyar(s, `${k.$er.o.ad} buza gömüldü, buzu kır!`, 4);
      }
    }
    if (t >= (d.$hal ??= t + 6) && d.State !== 2) (d.$hal = t + 13), halka(w, d, d.Pos, 8, 6.4, 1.4, 2.6, 0.95), halka(w, d, d.Pos, 12, 11.4, 2.1, 2.6, 0.95, 15);
  },
  ak_umbrael(w, s, d, burada, tek) {
    const t = w.Time;
    if (d.$kalkan) { if (!canli(w, d.$kalkan)) (d.$kalkan = null), w.Sersemlet(s, d, 6), w.Uyar(s, "Gölgeler dağıldı, Umbrael sersemledi!", 3.2, 1); }
    else if (tek && esik(d, [0.7, 0.4])) {
      d.$kalkan = Array.from({ length: 4 }, (_, i) => koy(w, "ak_golge", s.sv, O(30 + i * 90, 13), { can: 2, xp: 0.1 }).Id);
      return void w.Uyar(s, "Umbrael gölgelerine sığındı, dördünü düşürün!", 4);
    }
    if (t >= (d.$gece ??= t + 12) && !mesgul(s, d)) (d.$gece = t + 26), siginak(w, s, d, burada, { adet: 1, Rr: 4.2, tur: 0, sure: 5, soz: "Karanlık çöküyor, ışığa gir!", oran: 0.55, uzak: 13, karart: true });
    if (t >= (d.$hal ??= t + 8) && d.State !== 2) {
      d.$hal = t + 13;
      const p = burada[w.rng.Int(0, Math.max(0, burada.length - 1))] ?? d, a = (Math.atan2(p.Pos.X - d.Pos.X, p.Pos.Z - d.Pos.Z) * 180) / Math.PI;
      for (const k of [a, a + 120, a + 240]) for (let j = 0; j < 6; j++) { const u = yon(k); alan(w, d, V(d.Pos.X + u.X * (4 + j * 3.4), d.Pos.Z + u.Z * (4 + j * 3.4)), 2.1, 1.1 + j * 0.16, 0.95); }
    }
  },
};
/* Buz mezarları: kırılınca içindeki kurtulur, süresi dolarsa yere serilir */
const mezarAdim = (w, s) => {
  if (!s.mezar?.length) return;
  s.mezar = s.mezar.filter((q) => {
    const b = w.FindMonster(q.b), k = w.FindMonster(q.k);
    if (b && !b.Dead && w.Time < q.bit) return true;
    k?.Statuses.Clear();
    if (b && !b.Dead) { oldur(w, b); if (k) w.ErYara(k, w.FindMonster(s.dev?.Id) ?? k, 999); }
    return false;
  });
};
/* ---------- Barhun ---------- */
const BARHUN = (w, s, d, burada) => {
  const t = w.Time;
  if (d.$kalkan) {
    if (!canli(w, d.$kalkan)) (d.$kalkan = null), (s.tas = 0), w.Sersemlet(s, d, 7, 1.6), w.Uyar(s, "Çekirdekler kırıldı, Barhun sersemledi!", 3.4, 1);
    else if (t >= s.tas) { for (const i of d.$kalkan) oldur(w, w.FindMonster(i)); (d.$kalkan = null), (s.kacti = (s.kacti ?? 0) + 1), w.Uyar(s, "Barhun yeri yerinden oynattı!", 2.6), w.Kiyim(s, d, 0.5, { yer: O(), R: 70 }); }
    else if (t >= (s.dus ?? 0)) (s.dus = t + 3.2), yagmur(w, s, d, burada, 2, 2.4, 0.8, 6);
    return;
  }
  if (s.pay && t >= s.pay.at) {
    const q = s.pay;
    s.pay = null;
    w.NoktaSil(s, (n) => n.isaret);
    const ic = (o) => uz(o.Pos, q.y) <= q.R + 0.5, kac = burada.filter(ic).length * 3 + dostlar(w, s).filter(ic).length;
    for (const p of burada) if (w.Time >= p.SafeUntil && (kac < 7 || ic(p))) w.HurtPlayer(p, Math.round(p.MaxHp * (kac < 7 ? 0.5 : 0.14)), d, 0);
    for (const k of dostlar(w, s)) k.Hp = Math.max(1, Math.round(k.Hp - k.MaxHp * (kac < 7 ? 0.3 : 0.08)));
    w.Emit(olay({ T: "imp", Src: d.Id, S: "burst", X: q.y.X, Z: q.y.Z, R: 7 }));
    w.Uyar(s, kac < 7 ? "Darbeyi paylaşan az kaldı!" : "Darbeyi birlikte karşıladınız!", 2.4, kac < 7 ? 0 : 1);
  }
  if (esik(d, [0.76, 0.5, 0.25])) {
    s.tas = t + 24;
    s.dus = t + 3;
    d.$kalkan = [0, 120, 240].map((a) => koy(w, "ak_cekirdek", s.sv, O(a + 30, 15), { sabit: true, can: 2.6, xp: 0.1 }).Id);
    return void w.Uyar(s, "Barhun taş kesildi, üç çekirdeği kırın!", 5);
  }
  if (t >= (d.$pay ??= t + 14) && !mesgul(s, d) && !s.pay) {
    d.$pay = t + 25;
    const y = O(w.rng.Range(0, 360), 9), R1 = 4.4, sure = 5;
    s.pay = { at: t + sure, y, R: R1 };
    w.NoktaKoy(s, { ...dunya(y), R: R1, sure: 99, tur: 1, bit: sure, herkes: true, isaret: true });
    yolla(w, s, burada, (i) => (i % 9 < 5 ? y : null), sure);
    return void w.Uyar(s, "Dev yumruğunu kaldırdı, halkaya girip darbeyi paylaşın!", sure);
  }
  if (t >= (d.$hal ??= t + 7) && d.State !== 2) {
    d.$hal = t + (d.Enraged ? 11 : 15);
    halka(w, d, d.Pos, 8, 6, 1.4, 2.7, 1); halka(w, d, d.Pos, 13, 11, 2, 2.7, 1, 12); halka(w, d, d.Pos, 18, 16.4, 2.6, 2.7, 1, 6);
  }
  if (t >= (d.$kaya ??= t + 11) && d.State !== 2) (d.$kaya = t + 17), yagmur(w, s, d, burada, 3, 2.3, 0.85, 6);
};

/* ================================================================ Aşamalar */
const YUVA = [0, 120, 240];
const KUR = {
  akin_meclis: [
    (w, s) => { s.dev = koy(w, "ak_pyrrax", s.sv, O(YUVA[0], 19), { can: 1.2 }); },
    (w, s) => { s.dev = koy(w, "ak_glasir", s.sv, O(YUVA[1], 19), { can: 1.2 }); },
    (w, s) => { s.dev = koy(w, "ak_umbrael", s.sv, O(YUVA[2], 19), { can: 1.2 }); },
    (w, s) => { s.uclu = AKIN[0].dev.map((id, i) => koy(w, id, s.sv, O(YUVA[i], 17), { can: 0.55 }).Id); s.dev = w.FindMonster(s.uclu[0]); s.ayakta = 3; },
  ],
  akin_barhun: [
    (w, s) => { for (let i = 0; i < 6; i++) koy(w, "ak_muhafiz", s.sv, O(i * 60, 12), { can: 4 }); },
    (w, s) => { const l = [O(300, 12), O(60, 12)], kur = (i) => koy(w, "ak_kol", s.sv, l[i], { can: 2.2 }), a = kur(0), b = kur(1); (s.ikiz ??= []).push({ id: [a.Id, b.Id], kur, sure: 14 }); },
    (w, s) => { s.dev = koy(w, "ak_barhun", s.sv, O(0, 14), { can: 2.9 }); },
  ],
};
const tanim = (i) => {
  const A = AKIN[i], son = A.asama.length;
  return {
    no: A.no, ek: "meclis", hak: 5, sabir: 30, ara: 8, akin: true, alan: { x: YER.x, z: YER.z, r: 74 },
    yazi: {
      dalga: (n) => A.asama[Math.min(son, n) - 1]?.[0] ?? A.ad,
      basla: (n) => A.asama[n - 1],
      gecti: (n) => (n === son ? [A.ad, "Akın tamamlandı!"] : [`${A.asama[n - 1][0]} düştü`, "Toparlanın, sıradaki geliyor"]),
      son: (n, kazandi) => (kazandi ? [A.ad, "Zafer on savaşçının"] : ["Akın dağıldı", n ? `${n} aşama geçtiniz` : "Toparlanıp yeniden deneyin"]),
    },
    kur(burada, s) {
      const p = burada[0];
      s.sv = Math.min(103, Math.max(A.sv, Math.max(...burada.map((q) => q.C.Level))) + 2);
      s.bas ??= this.Time;
      s.dev = null;
      s.uclu = null;
      s.ikiz = [];
      if (!s.dost && p) {
        const biz = burada.reduce((t, q) => t + 1 + (q.Grup?.length ?? 0), 0);
        this.DostGetir(s, p, Math.max(3, 10 - biz), { ev: O(), vur: 3.4, can: 5 });
      }
      for (const k of dostlar(this, s)) k.$er.gor = 70;
      KUR[A.id][s.dalga - 1](this, s);
      return true;
    },
    adim(burada, s) {
      s.simdi = this.Time;
      this.AkilAdim(s, burada);
      if (s.faz !== "savas" || !burada.length) return;
      mezarAdim(this, s);
      beklenen(this, s, burada);
      if (s.uclu) {
        const l = s.uclu.map((n) => this.FindMonster(n)).filter((m) => m && !m.Dead);
        if (l.length < s.ayakta && l.length) {
          s.ayakta = l.length;
          for (const m of l) (m.Enraged = true), (m.Def.Atk = Math.round(m.Def.Atk * 1.12));
          this.Uyar(s, l.length === 1 ? `${l[0].Def.Name} tek kaldı, öfkeden köpürüyor!` : "Kardeşinin düştüğünü gören ejderhalar öfkelendi!", 3.4);
        }
        s.dev = l[0] ?? null;
        for (const m of l) EJDER[m.Def.Id](this, s, m, burada, false);
        return;
      }
      const d = s.dev;
      if (!d) return;
      if (d.Dead) {
        if (!s.dagildi) { s.dagildi = true; this.NoktaSil(s); s.sig = s.serit = s.pay = s.buyu = null; for (const n of [...s.kalan]) oldur(this, this.FindMonster(n)); }
        return;
      }
      s.dagildi = false;
      if (i === 0) EJDER[d.Def.Id](this, s, d, burada, true);
      else BARHUN(this, s, d, burada);
    },
    gecti(burada, s) {
      this.NoktaSil(s);
      s.sig = s.serit = s.pay = null;
      for (const q of s.mezar ?? []) this.FindMonster(q.k)?.Statuses.Clear();
      s.mezar = [];
      for (const n of s.dost ?? []) { const m = this.FindMonster(n); if (m) (m.$yatar = 0), (m.Hp = m.MaxHp); }
      const bitti = s.dalga >= son, sure = Math.round(this.Time - s.bas);
      for (const p of burada) {
        this.Dinlendir(p, 0.7, 0.8);
        if (bitti) this.AkinOdul(p, i, s, sure);
      }
      return !bitti;
    },
    bitti(s) { this.NoktaSil(s); },
    otoYer: (s, p) => (uz(p.Pos, O()) > 25 ? O() : null),
  };
};
AKIN.forEach((a, i) => (ETKINLIK[a.id] = tanim(i)));

/* ================================================================ Ödül */
const KADEME = [19, 30, 40, 50, 60, 70, 80, 90];
W.AkinOdul = function (p, i, s, sure) {
  const c = p.C, L = c.Level, r = this.rng, a = kayit(c), A = AKIN[i], tamOdul = akinOdulu(c, i), sira = siralama(s, p), yer = sira.findIndex((x) => x[2]) + 1, ilk3 = yer > 0 && yer <= 3;
  a.n[i]++;
  const rekor = !a.h[i] || sure < a.h[i];
  if (rekor) a.h[i] = sure;
  let esya = [], k = 0;
  if (tamOdul) {
    a.y[i] = haftaBitis();
    k = 4;
    const kd = KADEME.filter((x) => x <= L).pop() ?? 19, q = "k" + String(kd).padStart(2, "0"), hepsi = [silahId(kd), `${q}_ikinci`, ...[...ZIRH, ...TAKI].map(([ad]) => parcaId(q, ad))];
    esya = [["boss_sandigi_" + (sandikNo(L) + 1), 3], [NISAN, 8 + (ilk3 ? 2 : 0)], [TOZ, 14], [KITAP, 3], [EFSUN, 4], [PARCA, L >= 40 ? 5 : 2], [A.malzeme, 3]];
    for (let n = 0; n < 2; n++) esya.push([hepsi[r.Int(0, hepsi.length - 1)] + "~d", 1]);
  } else if (tekrar(c) > 0) {
    a.g = a.g[0] === bugun() ? [a.g[0], a.g[1] + 1] : [bugun(), 1];
    k = 1;
    esya = [["boss_sandigi_" + sandikNo(L), 1], [NISAN, 2 + (ilk3 ? 1 : 0)], [TOZ, 4]];
  }
  const altin = Math.round((250 + L * 32) * buyu(L) * k), xp = Math.round(xpTaban(L) * [0, 0.12, 0, 0, 0.34][k]);
  this.Odullendir(p, { altin, xp, seref: 60 * k, esya });
  let efsane = null;
  if (tamOdul && L >= 80 && r.Chance(0.22)) { const l = window.eldoria.$sinifEf(c), id = l[r.Int(0, l.length - 1)], b = c.Bag.indexOf(null); if (b >= 0) (c.Bag[b] = this.EfsaneVer(id, p)), (efsane = id); }
  this.LoncaKazan?.(p, 120 * k);
  this.QuestProgress(p, "akin", A.id);
  p.Touch();
  this.Emit(olay({ T: "aks", N: sure, S: JSON.stringify({ i, r: +rekor, h: +tamOdul, a: altin, x: xp, s: sira.slice(0, 10), l: efsane ? [[efsane, 1], ...esya] : esya }), X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/** N 1-2: akın */
KOMUT.akn = function (p, k) {
  const i = k.N - 1, A = AKIN[i];
  if (!A) return;
  if (p.C.Level < A.sv) return this.Fail(p, `${A.ad} ${A.sv}. seviyede açılır.`);
  this.EtkinligeGir(p, A.id);
  if (this.sinama?.tur !== A.id) return;
  this.Isinla(p, YER.x + YER.giris[0], YER.z + YER.giris[1], 0);
  this.Emit(olay({ T: "ekg", S: A.id, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/* Akın dükkânı: [eşya ya da iş, adet, nişan, en az seviye, ad] */
export const DUKKAN = [
  [PARCA, 2, 3, 40], ["zaman_kumu", 2, 2, 60], ["kalp_kristali", 2, 3, 80], [KITAP, 2, 2, 40], [EFSUN, 3, 2, 40],
  [(w, p) => { const c = p.C, kd = KADEME.filter((x) => x <= c.Level).pop() ?? 19, q = "k" + String(kd).padStart(2, "0"), l = [...ZIRH, ...TAKI].sort((a, b) => (c.Equip[a[1]]?.Power ?? 0) - (c.Equip[b[1]]?.Power ?? 0)); return parcaId(q, l[0][0]) + "~d"; }, 1, 12, 40, "Destansı parça", "En zayıf yuvana, kendi kademenden"],
  [(w, p) => { const kd = KADEME.filter((x) => x <= p.C.Level).pop() ?? 19; return silahId(kd) + "~d"; }, 1, 18, 40, "Destansı silah", "Sınıfına uygun, kendi kademenden"],
  [(w, p) => { const l = window.eldoria.$sinifEf(p.C); return { efsane: l[w.rng.Int(0, l.length - 1)] }; }, 1, 60, 80, "Efsanevi eşya", "Sınıfına uygun, rastgele"],
];
KOMUT.akt = function (p, k) {
  const m = DUKKAN[k.N];
  if (!m) return;
  const [ne, adet, fiyat, sv] = m, c = p.C;
  if (c.Level < sv) return this.Fail(p, `${sv}. seviyede alabilirsin.`);
  if (c.CountOf(NISAN) < fiyat) return this.Fail(p, `${fiyat} Meclis Nişanı gerekiyor.`);
  const b = c.Bag.indexOf(null);
  if (b < 0) return this.Fail(p, "Çantanda yer aç.");
  c.RemoveItem(NISAN, fiyat);
  const x = typeof ne === "function" ? ne(this, p) : ne;
  if (x?.efsane) c.Bag[b] = this.EfsaneVer(x.efsane, p);
  else this.Ver(p, x, adet);
  p.Touch();
  this.Toast(p, "Dükkândan alındı", 1);
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "aks");

/* ================================================================ Ekran */
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "aks") {
    if (o.T === "ekg" && NO[o.S] !== undefined) for (const id of AKIN[NO[o.S]].kadro) { const m = this.session.Data.Monster(id)?.Model; for (const [e, a] of [["_r", { flip: false }], ["_o", { flip: false, srgb: false }]]) if (m && assets.urls["Insan/" + m + e]) R.texture("Insan/" + m + e, a); }
    return eski(o);
  }
  const g = oyun(), s = this.session;
  g.Panels.$akson = { ...JSON.parse(o.S), n: o.N };
  this.sound.Play("levelup", 0.9, 0, 0.8);
  setTimeout(() => { if (oyun().Session === s && s.InWorld && !g.Panels.Open) g.Panels.Begin("akson"); }, 3600);
});
const resim = (ad) => new URL(`./assets/ui/yer_${ad}.webp`, import.meta.url).href;
const gunYaz = (n) => (n >= 86400 ? `${Math.floor(n / 86400)} gün ${Math.floor((n % 86400) / 3600)} sa` : `${Math.floor(n / 3600)} sa ${Math.floor((n % 3600) / 60)} dk`);
/** Hasar sıralaması satırları (krallık bossu ve lonca bossu da kullanır) */
export const siraYaz = (l, yaz = sayi) => {
  const g = el("div", "ak-sira"), en = Math.max(1, ...l.map((x) => x[1]));
  l.forEach(([ad, n, ben], i) => { const e = el("div", ben ? "ben" : "", el("i", "", String(i + 1)), el("b", "", ben ? `${ad} (sen)` : ad), el("span", "", yaz(n))); e.style.setProperty("--oran", (n / en) * 100 + "%"); g.append(e); });
  return g;
};
/** Ganimet listesi */
export const ganimetYaz = (P, l) => {
  const D = P.s.Data, g = el("div", "snd-liste");
  l.forEach(([id, n], k) => {
    const d = D.ResolveItem(id, P.s.Self.Class), e = el("div", "snd-parca yeni", Icon(d.Icon, "slot-icon").el, el("b", "", d.Name + (n > 1 ? ` ×${n}` : "")), el("span", "", d.IsEquipment ? E.Panels.TypeName(d) : /^boss_sandigi/.test(id) ? "Çantandan aç" : "Malzeme"));
    e.style.setProperty("--renk", d.Rarity.Color);
    e.style.setProperty("--no", k);
    g.append(e);
  });
  return g;
};
PENCERE.akin = function () {
  const c = this.s.Self;
  this.title.text = "Akınlar";
  this.note.text = `${sayi(c.CountOf(NISAN))} Meclis Nişanı`;
  this.body.Add(Text("On savaşçıyla girilir. Yanındakileri loncandan ve krallığından yapay zekâ savaşçılar tamamlar.", "text"));
  AKIN.forEach((A, i) => {
    const acik = c.Level >= A.sv, ac = () => ((this.$ai = i), this.Go("akin1")), od = akinOdulu(c, i);
    kart(this, { yan: true, gorsel: A.gorsel, ad: A.ad, sag: `Sv ${A.sv}+`, yazi: A.dev.map((id) => this.s.Data.Monster(id).Name).join(", "), kapali: !acik, tikla: ac, alt: !acik ? `${A.sv}. seviyede açılır` : od ? "Haftalık ödül bekliyor" : `Ödül ${gunYaz(haftaBitis() - simdi())} sonra yenilenir`, dugme: Btn("Bak", "btn small" + (acik && od ? " primary" : ""), ac) }).classList.add("z-kart");
  });
  this.body.Add(Text("Akın dükkânı", "section"));
  const l = el("div", "ak-dukkan");
  DUKKAN.forEach(([ne, adet, fiyat, sv, ad, soz], n) => {
    const d = typeof ne === "string" ? this.s.Data.Item(ne) : null, b = Btn(`${fiyat} nişan`, "btn small", () => this.s.Request("akt", 0, n, ""));
    b.SetEnabled(c.Level >= sv && c.CountOf(NISAN) >= fiyat);
    const e = el("div", "", Icon(d?.Icon ?? ["ring", "sword", "kupa"][n - 5] ?? "kupa", "slot-icon").el, el("div", "", el("b", "", (ad ?? d.Name) + (adet > 1 ? ` ×${adet}` : "")), el("span", "", c.Level < sv ? `${sv}. seviyede açılır` : soz ?? "Malzeme")), b.el);
    if (d) e.style.setProperty("--renk", d.Rarity.Color);
    l.append(e);
  });
  this.body.el.append(l);
  this.foot.Add(Btn("Zindanlar", "btn", () => this.Go("zindan")));
};
PENCERE.akin1 = function () {
  const c = this.s.Self, D = this.s.Data, i = this.$ai ?? 0, A = AKIN[i], a = c.Ek.ak, acik = c.Level >= A.sv, od = akinOdulu(c, i), B = this.body.el;
  this.title.text = A.ad;
  this.note.text = "10 savaşçı";
  const bas = el("div", "z-bas", el("div", "z-ad", el("b", "", A.dev.map((id) => D.Monster(id).Name).join(" · ")), el("span", "", `${sayi(a?.n[i])} kez bitirdin${a?.h[i] ? ` · en hızlı ${sureYaz2(a.h[i])}` : ""}`)));
  bas.style.backgroundImage = `linear-gradient(180deg, rgba(10,7,9,0) 40%, rgba(10,7,9,.92) 100%), url("${resim(A.gorsel)}")`;
  B.append(bas);
  this.body.Add(Text(A.yazi, "text"));
  this.body.Add(Text("Aşamalar", "section"));
  A.asama.forEach(([ad, soz], n) => B.append(el("div", "ak-asama", el("i", "", String(n + 1)), el("b", "", ad), el("span", "", soz))));
  this.body.Add(Text("Bilmen gerekenler", "section"));
  for (const y of A.bilgi) B.append(el("div", "ak-bilgi", y));
  this.body.Add(Text(od ? "Haftalık ödül" : "Bu haftanın ödülünü aldın", "section"));
  const l = el("div", "z-ganimet");
  for (const [id, n] of od ? [["boss_sandigi_" + (sandikNo(c.Level) + 1), 3], [NISAN, 8], [A.malzeme, 3], [PARCA, 5], [TOZ, 14], [KITAP, 3]] : [["boss_sandigi_" + sandikNo(c.Level), 1], [NISAN, 2], [TOZ, 4]]) { const d = D.Item(id), k = el("div", "", Icon(d.Icon, "slot-icon").el, el("span", "", `${d.Name} ×${n}`)); k.style.setProperty("--renk", d.Rarity.Color); l.append(k); }
  B.append(l, el("div", "text muted", od ? `İki Destansı parça da kesin düşer${c.Level >= 80 ? ", Efsanevi eşya şansı %22" : ""}. İlk üçe girersen iki nişan fazla.` : `Bugün ${Math.max(0, tekrar(c))} kez daha küçük ödülle girebilirsin. Büyük ödül pazartesi yenilenir.`));
  this.foot.Add(Btn("Akınlar", "btn", () => this.Go("akin")));
  const gir = Btn(acik ? "Akına gir" : `${A.sv}. seviye`, "btn primary", () => (this.Close(), this.s.Request("akn", 0, i + 1, "")));
  gir.SetEnabled(acik);
  this.foot.Add(gir);
};
PENCERE.akson = function () {
  const o = this.$akson;
  if (!o) return this.Go("akin");
  const A = AKIN[o.i] ?? { ad: o.ad, gorsel: o.g }, B = this.body.el;
  this.title.text = A.ad;
  this.note.text = o.not ?? (o.h ? "Haftalık ödül" : "Tekrar");
  const bas = el("div", "z-bas z-son", el("div", "z-ad", el("b", "", o.bas ?? "Akın tamamlandı"), el("span", "", o.alt ?? `${sureYaz2(o.n)}${o.r ? " · yeni rekorun" : ""}`)));
  bas.style.backgroundImage = `linear-gradient(180deg, rgba(10,7,9,0) 30%, rgba(10,7,9,.92) 100%), url("${resim(A.gorsel)}")`;
  B.append(bas);
  if (o.a) B.append(el("div", "snd-altin", `+${sayi(o.a)} altın · +${sayi(o.x)} deneyim`));
  if (o.l.length) B.append(ganimetYaz(this, o.l));
  else if (!o.ad) B.append(el("div", "text muted", "Bugünkü tekrar ödüllerin bitti."));
  this.body.Add(Text("Kim ne kadar vurdu", "section"));
  B.append(siraYaz(o.s));
  this.foot.Add(Btn("Çanta", "btn", () => this.Go("bag")));
  this.foot.Add(Btn("Krallığına dön", "btn primary", () => (this.Close(), this.s.Request("zcik", 0, 0, ""))));
};
MENU_EK.push([NISAN, "Akınlar", "akin", (c) => AKIN.some((A, i) => c.Level >= A.sv && akinOdulu(c, i))]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ak-sira { display: flex; flex-direction: column; gap: 3px; }
.ak-sira > div { position: relative; display: flex; align-items: center; gap: 9px; padding: 6px 10px; background: linear-gradient(90deg, #5a2320 0 var(--oran), #171115 var(--oran)); box-shadow: inset 0 0 0 1px #3a2a20; font-size: 14px; color: #dccbb0; }
.ak-sira > div.ben { background: linear-gradient(90deg, #8a6427 0 var(--oran), #1d1519 var(--oran)); box-shadow: inset 0 0 0 1px #c99a4c; color: #fff0cf; }
.ak-sira i { font: 13px/1 'Cinzel-Bold', serif; width: 17px; color: #ffcf7a; font-style: normal; }
.ak-sira b { flex: 1; font-weight: 400; text-shadow: 0 1px 2px #000; }
.ak-sira span { font-variant-numeric: tabular-nums; text-shadow: 0 1px 2px #000; }
.ak-asama { display: grid; grid-template-columns: 24px 1fr; column-gap: 8px; padding: 6px 10px; margin: 0 0 4px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; }
.ak-asama i { grid-row: 1 / 3; font: 17px/34px 'Cinzel-Bold', serif; color: #ffcf7a; font-style: normal; }
.ak-asama b { font: 15px/18px 'Cinzel-Bold', serif; color: #f4dfb6; }
.ak-asama span { font-size: 13px; line-height: 16px; color: #b9a588; }
.ak-bilgi { padding: 5px 10px 5px 13px; margin: 0 0 4px; font-size: 14px; line-height: 18px; color: #e0cfb4; box-shadow: inset 3px 0 0 #a4773a; background: #17111580; }
.ak-dukkan { display: flex; flex-direction: column; gap: 5px; }
.ak-dukkan > div { display: flex; align-items: center; gap: 10px; padding: 6px 9px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; }
.ak-dukkan .slot-icon { width: 38px; height: 38px; position: static; flex: 0 0 auto; }
.ak-dukkan > div > div { flex: 1; min-width: 0; }
.ak-dukkan > div > .btn { flex: 0 0 auto; min-width: 84px; }
.ak-dukkan b { display: block; font: 15px/18px 'AlegreyaSans-ExtraBold', sans-serif; color: var(--renk, #ffd98a); }
.ak-dukkan span { font-size: 12.5px; line-height: 15px; color: #a8957a; }` }));
