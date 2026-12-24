// ELDORIA 2.3.0: lonca. Kendi loncanı kur ya da krallığının loncalarından birine katıl.
//   Ad ve amblem, seviye, sohbet, üyeler ve beş rütbe, görevler, depo, lonca savaşı, sıralama, Lonca Puanı dükkânı.
//   Öteki üyeler ve rakip loncalar yapay zekâdır.
//   Kayıt: Ek.l = { a: ad, v: seviye, x: deneyim, y: yoldaş, z: kazanılan savaş, g: [gün, bugünkü savaş], e: amblem [kalkan, renk, renk, desen, simge],
//          r: rütben (0 lider .. 4 aday), t: katıldığın lonca (0: kendi loncan), p: Lonca Puanı, k: katkın, pr: prestij, u: [[oyuncu, rütbe, katkı]...],
//          q: [gün, senin payın x3, alınan (bit)], c: [gün, depodan aldığın], d: [hafta, dükkândan aldıkların...], o: sıralama ödülü alınan hafta, w: son girdiğin gün }
import { yontem, sar, olay, Box, Text, Btn, Icon, Show, adli, oyun, KOMUT, ETKINLIK, AYAR, TOZ, tam, bugun, xpTaban } from "./yenilikler.js";
import { kadro, hal, soyle, LONCA } from "./oyuncular.js";
import { simdi, sureYaz } from "./yasam.js";
import { el, sayi, kar, gunNo, haftaNo, haftaKalan } from "./cuzdan.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;

const sandikNo = (sv) => (sv < 25 ? 0 : sv < 40 ? 1 : sv < 61 ? 2 : sv < 80 ? 3 : 4), KRALLIK_AD = ["", "Valtheria", "Drakonia"];
const LONCA_SEVIYE = 7, SAVAS_SEVIYE = 10, KURMA = 500, TAVAN = 10;
const gerek = (v) => 150 + 130 * v;
export const RUTBE = ["Lonca lideri", "Komutan", "Subay", "Üye", "Aday"];
/* Katıldığın loncada rütben katkınla yükselir */
const RUTBE_KATKI = [12000, 4000, 1200, 250, 0];
const KAPASITE = (v) => 10 + v, DEPO_N = (v) => 20 + 2 * v;
const CEKME = [999, 12, 6, 3, 0]; // günde depodan kaç eşya alınır
const YOLDASLAR = [
  null,
  { id: "yoldas_savasci", ad: "Savaşçı muhafız", seviye: 1, ikon: "class_warrior", yazi: "Yanında dövüşür." },
  { id: "yoldas_okcu", ad: "Okçu muhafız", seviye: 3, ikon: "class_archer", yazi: "Uzaktan ok atar." },
  { id: "yoldas_saman", ad: "Şaman muhafız", seviye: 5, ikon: "class_shaman", yazi: "Canın azalınca seni iyileştirir." },
];

/* ================================================================ Amblem: beş kalkan, on renk, altı desen, on iki simge; hepsi çizgiyle */
export const ARMALAR = ["guild", "wolf", "flame", "skull", "frost", "spirit"]; // eski kayıtların arması
const KALKAN = ["M32 3 L59 10 V34 C59 52 46 63 32 69 C18 63 5 52 5 34 V10 Z", "M6 6 H58 V40 L32 69 L6 40 Z", "M32 3 C44 10 52 11 59 10 C61 34 54 58 32 69 C10 58 3 34 5 10 C12 11 20 10 32 3 Z", "M32 3 A31 33 0 1 1 31.9 3 Z", "M8 5 H56 L60 18 L52 34 L56 52 L32 69 L8 52 L12 34 L4 18 Z"];
const RENKLER = ["#8c1f22", "#1f3f86", "#4c2378", "#1f5a35", "#b0852e", "#22242c", "#c9c2b2", "#7a3b14", "#17606b", "#5d1536"];
const DESEN = [null, "M32 0 H64 V72 H32 Z", "M0 0 H64 L0 72 Z", "M22 0 H42 V72 H22 Z", "M0 46 L32 22 L64 46 V66 L32 42 L0 66 Z", "M32 0 H64 V34 H32 Z M0 34 H32 V72 H0 Z"];
const SIMGE = [
  "M32 14 L35 20 V40 H42 V44 H34.5 V54 H29.5 V44 H22 V40 H29 V20 Z", // kılıç
  "M20 54 V30 H17 V20 H22 V24 H27 V20 H37 V24 H42 V20 H47 V30 H44 V54 H36 V44 A4 4 0 0 0 28 44 V54 Z", // kule
  "M40 16 A20 20 0 1 0 40 54 A16 16 0 1 1 40 16 Z", // hilal
  "M32 14 L35.5 27 L47 20 L40 31.5 L53 35 L40 38.5 L47 50 L35.5 43 L32 56 L28.5 43 L17 50 L24 38.5 L11 35 L24 31.5 L17 20 L28.5 27 Z", // yıldız
  "M33 13 C36 23 47 27 45 41 C44 51 38 56 32 56 C24 56 18 50 19 41 C20 34 25 32 25 25 C29 27 30 31 30 34 C34 30 35 21 33 13 Z", // alev
  "M15 48 L12 24 L23 34 L32 18 L41 34 L52 24 L49 48 Z M16 51 H48 V55 H16 Z", // taç
  "M16 16 L22 17 L48 47 L52 45 L46 53 L44 49 L18 20 Z M48 16 L42 17 L16 47 L12 45 L18 53 L20 49 L46 20 Z", // çapraz kılıç
  "M10 36 C18 24 46 24 54 36 C46 48 18 48 10 36 Z M32 28.5 A7.5 7.5 0 1 0 32.1 28.5 Z M32 32.5 A3.5 3.5 0 1 1 31.9 32.5 Z", // göz
  "M10 52 L25 24 L32 36 L38 27 L54 52 Z M25 24 L29 31 L25 33 L21 31 Z", // dağ
  "M32 13 C42 13 48 21 45 29 C50 35 45 43 37 42 V56 H27 V42 C19 43 14 35 19 29 C16 21 22 13 32 13 Z", // ağaç
  "M32 15 A20 20 0 1 0 32.1 15 Z M32 23 A12 12 0 1 1 31.9 23 Z M32 30 A5 5 0 1 0 32.1 30 Z", // halka
  "M12 26 C20 22 26 26 32 34 C38 26 44 22 52 26 C48 34 42 38 38 39 L42 50 L32 44 L22 50 L26 39 C22 38 16 34 12 26 Z", // açık kanat
];
let amNo = 0;
export const amblem = (e, sinif = "") => {
  const [k, a, b, d, s] = e ?? [0, 0, 4, 0, 0], no = "am" + amNo++, acik = [4, 6].includes(d ? b : a) && !(d === 0);
  const g = el("i", "amblem " + sinif);
  g.innerHTML = `<svg viewBox="-1 0 66 72"><defs><clipPath id="${no}"><path d="${KALKAN[k % 5]}"/></clipPath><linearGradient id="${no}g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".46"/></linearGradient><linearGradient id="${no}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${acik ? "#3a2a18" : "#fff3cf"}"/><stop offset="1" stop-color="${acik ? "#160e08" : "#d29a45"}"/></linearGradient></defs><g clip-path="url(#${no})"><rect width="64" height="72" fill="${RENKLER[a % 10]}"/>${DESEN[d % 6] ? `<path d="${DESEN[d % 6]}" fill="${RENKLER[b % 10]}"/>` : ""}<rect width="64" height="72" fill="url(#${no}g)"/></g><path d="${KALKAN[k % 5]}" fill="none" stroke="#1a1008" stroke-width="5"/><path d="${KALKAN[k % 5]}" fill="none" stroke="#d9a94e" stroke-width="2.4"/><path d="${SIMGE[s % 12]}" fill="url(#${no}s)" stroke="#140c08" stroke-width="1.6" fill-rule="evenodd"/></svg>`;
  return g;
};
const amblemUret = (n) => [Math.floor(kar(n * 7 + 1) * 5), Math.floor(kar(n * 11 + 3) * 10), Math.floor(kar(n * 13 + 5) * 10), Math.floor(kar(n * 17 + 7) * 6), Math.floor(kar(n * 19 + 2) * 12)];

/* ================================================================ Yapay zekâ loncaları */
const LONCA_GUN = 20811; // sıralama yarışının başladığı gün
export const yzLonca = (veri, f, i) => {
  const ad = LONCA[f][i], n = f * 10 + i, uye = kadro(veri).filter((o) => o.f === f && o.lonca === ad).sort((a, b) => hal(b).sv - hal(a).sv);
  const guc = uye.slice(0, 8).reduce((t, o) => t + hal(o).sv, 0), gun = Math.max(0, simdi() / 86400 - LONCA_GUN);
  return { no: i + 1, f, ad, e: amblemUret(n * 31 + 9), uye, sv: Math.max(2, Math.min(TAVAN, 3 + Math.round(kar(n * 41) * 5 + gun * 0.02))), pr: Math.round(1400 + guc * 3.2 + kar(n * 53 + 2) * 900 + gun * (16 + 22 * kar(n * 61)) + 40 * Math.sin(gun * 1.7 + n)) };
};
export const loncalar = (veri, f) => (f ? [f] : [1, 2]).flatMap((k) => LONCA[k].map((_, i) => yzLonca(veri, k, i)));
/** Bütün loncalar prestije göre; kendi loncan da listede */
export const loncaSira = (veri, c) => {
  const l = c.Ek.l, r = loncalar(veri).filter((x) => !(l?.t && x.f === c.Faction.Index && x.no === l.t)).map((x) => ({ ad: x.ad, e: x.e, f: x.f, sv: x.sv, uye: x.uye.length, pr: x.pr }));
  if (l) r.push({ ben: true, ad: l.a, e: l.e, f: c.Faction.Index, sv: l.v, uye: l.u.length + 1, pr: l.pr });
  return r.sort((a, b) => b.pr - a.pr);
};
export const loncaUyeleri = (veri, c) => (c.Ek.l?.u ?? []).map(([no]) => kadro(veri)[no]).filter(Boolean);

/* ================================================================ Veri */
const yoldas = (id, name, model, o) => ({ id, name, model, level: 10, hp: 500, atk: 28, def: 9, xp: 0, gold: [0, 0], speed: 7.4, aggro: 6, leash: 22, behavior: "pet", range: 2.2, interval: 1.7, windup: 0.3, radius: 0.45, respawn: 18, scale: 0.96, boss: false, drops: [], ...o });
const rakip = (id, name, model, o) => ({ id, name, model, level: 12, hp: 420, atk: 31, def: 11, xp: 150, gold: [0, 0], speed: 4.9, aggro: 12, leash: 30, behavior: "pack", range: 2.3, interval: 1.7, windup: 0.5, radius: 0.5, respawn: 600, scale: 1, boss: false, drops: [], ...o });
const YARATIKLAR = [
  yoldas("yoldas_savasci", "Savaşçı Muhafız", "warrior", {}),
  yoldas("yoldas_okcu", "Okçu Muhafız", "archer", { range: 9, interval: 1.9 }),
  yoldas("yoldas_saman", "Şaman Muhafız", "shaman", { range: 7, interval: 2.2 }),
  /* arena.js ve gokavi.js bunları kök olarak kullanır */
  rakip("rakip_savasci", "Lonca Savaşçısı", "warrior", { hp: 560, def: 15, behavior: "brute", speed: 4.2 }),
  rakip("rakip_ninja", "Lonca Ninjası", "ninja", { hp: 330, atk: 34, speed: 5.6, onHit: "poison" }),
  rakip("rakip_okcu", "Lonca Okçusu", "archer", { hp: 320, behavior: "ranged", range: 9, shot: "arrow" }),
  rakip("rakip_buyucu", "Lonca Büyücüsü", "mage", { hp: 300, atk: 35, behavior: "ranged", range: 9, shot: "ember", onHit: "burn" }),
  rakip("rakip_kuzgun", "Lonca Kuzgunu", "raven", { hp: 320, atk: 32, behavior: "ranged", range: 9, shot: "civata" }),
  rakip("rakip_bey", "Lonca Beyi", "warrior", { hp: 2300, atk: 40, def: 16, xp: 700, behavior: "boss", range: 3, interval: 2.3, windup: 0.95, radius: 0.8, scale: 1.3, boss: true, title: "Rakip lonca" }),
];
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), ...YARATIKLAR]);
};

/* ================================================================ Kayıt */
const say = (a, n, t) => Array.from({ length: n }, (_, i) => tam(a?.[i], 0, t));
Object.defineProperty(E.Character.prototype, "LoncaDepo", { get() { return (this.$ldepo ??= []); } });
yontem(E.Character, "ToJson", function (eski) {
  const j = eski();
  if (!this.Ek.l || !this.$ldepo?.some(Boolean)) return j;
  const l = E.Json.Arr();
  for (const s of this.$ldepo) if (s) l.Add$Json(E.Character.StackJson(s));
  return j.Set$String$Json("ldepo", l);
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek").$get$String("l");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString());
    if (!E.Character.ValidName(o.a)) return c;
    const v = tam(o.v, 1, TAVAN), eskiMi = !Array.isArray(o.u);
    c.Ek.l = { a: o.a, v, x: tam(o.x, 0, gerek(v)), y: tam(o.y, 0, 3), z: tam(o.z, 0, 9999), g: [tam(o.g?.[0], 0, 1e6), tam(o.g?.[1], 0, 99)],
      e: Array.isArray(o.e) ? [tam(o.e[0], 0, 4), tam(o.e[1], 0, 9), tam(o.e[2], 0, 9), tam(o.e[3], 0, 5), tam(o.e[4], 0, 11)] : [0, [0, 5, 0, 5, 1, 2][tam(o.s, 0, 5)], 4, 0, [5, 0, 4, 7, 3, 10][tam(o.s, 0, 5)]],
      r: eskiMi ? 0 : tam(o.r, 0, 4), t: tam(o.t, 0, 9), p: eskiMi ? 40 * v : tam(o.p, 0, 1e7), k: eskiMi ? 200 * v : tam(o.k, 0, 1e8), pr: eskiMi ? 500 + 260 * v + 30 * tam(o.z, 0, 9999) : tam(o.pr, 0, 1e7),
      u: eskiMi ? [] : o.u.slice(0, 24).map((x) => [tam(x[0], 0, 61), tam(x[1], 0, 4), tam(x[2], 0, 1e7)]).filter((x, i, l) => l.findIndex((y) => y[0] === x[0]) === i),
      q: say(o.q, 5, 1e6), c: say(o.c, 2, 1e6), d: say(o.d, 8, 1e6), o: tam(o.o, 0, 1e5), w: eskiMi ? 0 : tam(o.w, 0, 1e6) };
    if (eskiMi) c.Ek.l.$yeni = true; // 2.2.0 loncası: üyeleri dünyaya girince gelir
    const d = j.$get$String("ldepo");
    if (!d.IsNull) for (let i = 0; i < DEPO_N(v); i++) { const s = E.Character.StackFrom(veri, d.$get$Int32(i)); if (s) c.LoncaDepo.push(s); }
  } catch {}
  return c;
});
yontem(E.Character, "ComputeStats", function (eski) {
  const s = eski(), v = this.Ek.l?.v ?? 0;
  if (v) (s.Atk = Math.round(s.Atk * (1 + 0.01 * v))), (s.Hp = Math.trunc(s.Hp * (1 + 0.01 * v)));
  if ((this.Ek.ls ?? 0) > simdi()) (s.Atk = Math.round(s.Atk * 1.05)), (s.Hp = Math.trunc(s.Hp * 1.05)); // Lonca sancağı
  return s;
});
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), h = j.$get$String("ek");
  try { const n = c && !h.IsNull ? JSON.parse(h.ToString()).ls : 0; if (n > simdi() && n < simdi() + 7300) c.Ek.ls = Math.floor(n); } catch {}
  return c;
});

/* ================================================================ Gün dönümü: üyelerin katkısı, depoya koydukları */
const BAGIS_MAL = [["dark_ore", 5], ["boar_hide", 6], ["health_potion", 6], ["mana_potion", 5], ["wolf_fang", 5], ["ruin_stone", 5], ["yangin_otu", 6], [TOZ, 1], ["efsun_tasi", 1]];
const depoyaKoy = (c, s) => {
  const d = c.LoncaDepo, v = c.Ek.l.v;
  if (s.Def.Stack > 1) for (const y of d) if (y && y.Def === s.Def && y.Plus === s.Plus) { const n = Math.min(s.Count, y.Def.Stack - y.Count); (y.Count += n), (s.Count -= n); if (!s.Count) return true; }
  if (d.length >= DEPO_N(v)) return false;
  d.push(s);
  return true;
};
const uyeBul = (veri, c, haric = []) => kadro(veri).filter((o) => o.f === c.Faction.Index && !c.Ek.l.u.some((x) => x[0] === o.no) && !haric.includes(o.no));
W.LoncaGun = function (p) {
  const c = p.C, l = c.Ek.l, g = gunNo();
  if (!l) return;
  if (l.$yeni) {
    delete l.$yeni;
    const a = uyeBul(this.Data, c).sort((x, y) => Math.abs(hal(x).sv - c.Level) - Math.abs(hal(y).sv - c.Level)).slice(0, Math.min(8, 3 + l.v));
    l.u = a.map((o, i) => [o.no, i === 0 ? 1 : i < 3 ? 2 : 3, 60 + Math.round(kar(o.no * 5) * 300)]);
  }
  if (l.w === g) return;
  const gun = l.w ? Math.min(3, g - l.w) : 0;
  l.w = g;
  if (!gun) return;
  let xp = 0;
  for (const u of l.u) { const n = Math.round((6 + hal(kadro(this.Data)[u[0]]).sv * 0.22) * gun); u[2] += n; xp += n; }
  this.LoncaDeneyim(p, xp * 0.5);
  l.pr += Math.round(xp * 0.12);
  for (let i = 0; i < Math.min(4, 1 + Math.floor(l.u.length / 3)) * gun; i++) { const m = BAGIS_MAL[this.rng.Int(0, BAGIS_MAL.length - 1)], d = this.Data.Items.get_Item(m[0]); if (d) depoyaKoy(c, new E.ItemStack().$ctor(d, m[1], 0)); }
  /* Üyeler de rütbe alır */
  if (l.r > 0) for (const u of l.u) if (u[1] > 2 && u[2] > 900 * u[1] && l.u.filter((x) => x[1] === u[1] - 1).length < 4) u[1]--;
  p.Touch();
};
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 100 === 37 && p.C.Ek.l) this.LoncaGun(p);
});
W.LoncaDeneyim = function (p, n) {
  const l = p.C.Ek.l;
  if (!l || l.v >= TAVAN || n <= 0) return;
  l.x += Math.round(n);
  while (l.v < TAVAN && l.x >= gerek(l.v)) {
    l.x -= gerek(l.v);
    l.v++;
    p.RefreshStats();
    this.Toast(p, `${l.a} ${l.v}. seviyeye çıktı. Saldırı ve canın arttı.`, 1);
  }
  if (l.v >= TAVAN) l.x = 0;
};
/** Lonca için yaptığın her iş: lonca deneyimi, katkı, Lonca Puanı ve biraz prestij */
W.LoncaKazan = function (p, n) {
  const l = p.C.Ek.l;
  if (!l || n <= 0) return;
  this.LoncaDeneyim(p, n);
  l.k += Math.round(n);
  l.p += Math.max(1, Math.round(n * 0.3));
  l.pr += Math.round(n * 0.12);
  if (l.t && l.r > 0 && l.k >= RUTBE_KATKI[l.r - 1]) {
    l.r--;
    this.Toast(p, l.r ? `Loncada artık ${RUTBE[l.r]} rütbesindesin` : `${l.a} liderliği sana geçti`, 1);
  }
  p.Touch();
};
W.LoncaPrestij = function (p, n) {
  const l = p.C.Ek.l;
  if (l) l.pr = Math.max(0, l.pr + n);
};

/* ================================================================ Lonca görevleri: üyelerle birlikte */
/* [ölçü, ad, hedef, senin en az payın, ödül çarpanı] */
const GOREV = [
  ["av", "Loncaca yaratık avlayın", 420, 40, 1], ["zindan", "Loncaca zindan bitirin", 9, 1, 1.4], ["tas", "Kanlı Sınır'da savaş taşı alın", 12, 1, 1.4], ["asker", "Düşman askeri yenin", 90, 8, 1.2],
  ["bolge", "Bölge karakolu alın ya da savunun", 8, 1, 1.3], ["bagis", "Loncaya bağış yapın", 40, 5, 0.9], ["patron", "Boss yenin", 24, 2, 1.2],
];
const loncaGorev = (c, g = gunNo()) => GOREV.map((x, i) => [kar(g * 37 + i * 11 + 4), x]).filter(([, x]) => !(/tas|asker/.test(x[0]) && c.Level < 25) && !(x[0] === "zindan" && c.Level < 15) && !(x[0] === "bolge" && c.Level < 15)).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
const gorevHal = (l) => { const g = gunNo(); if (l.q[0] !== g) l.q = [g, 0, 0, 0, 0]; return l.q; };
/** Üyelerin o saate kadar getirdiği pay */
const uyePayi = (l, x, i) => { const t = ((simdi() + 10800) % 86400) / 86400; return Math.floor(x[2] * Math.min(0.72, (0.3 + 0.045 * l.u.length)) * Math.pow(t, 0.8) * (0.85 + 0.3 * kar(gunNo() * 3 + i))); };
W.LoncaIlerle = function (p, tip, n = 1) {
  const l = p.C.Ek.l;
  if (!l) return;
  const q = gorevHal(l);
  loncaGorev(p.C).forEach((x, i) => {
    if (x[0] !== tip) return;
    const once = q[i + 1] >= x[3] && q[i + 1] + uyePayi(l, x, i) >= x[2];
    q[i + 1] += n;
    if (!once && q[i + 1] >= x[3] && q[i + 1] + uyePayi(l, x, i) >= x[2]) this.Toast(p, `Lonca görevi tamam: ${x[1]}`, 1), p.Touch();
  });
};
yontem(E.World, "QuestProgress", function (eski, p, tip, hedef) {
  eski(p, tip, hedef);
  if (!p.C.Ek.l) return;
  if (tip === "trial") this.LoncaKazan(p, 5);
  else if (tip === "capture") this.LoncaKazan(p, 10), this.LoncaIlerle(p, "tas");
  else if (tip === "soldier") this.LoncaIlerle(p, "asker");
  else if (tip === "zindan" || tip === "bolge") this.LoncaIlerle(p, tip);
  else if (tip === "kill") {
    this.LoncaIlerle(p, "av");
    if (this.Data.Monster(hedef)?.Boss) this.LoncaIlerle(p, "patron"), this.sinama || this.LoncaKazan(p, 25);
  }
});
const gun = KOMUT.gun;
KOMUT.gun = function (p, k) {
  const once = p.C.Ek.g?.o.slice();
  gun.call(this, p, k);
  if (once && p.C.Ek.g.o[k.N] !== once[k.N]) this.LoncaKazan(p, k.N === 3 ? 60 : 25);
};
KOMUT.lgr = function (p, k) {
  const c = p.C, l = c.Ek.l, x = l && loncaGorev(c)[k.N];
  if (!x) return;
  const q = gorevHal(l);
  if ((q[4] >> k.N) & 1 || q[k.N + 1] < x[3] || q[k.N + 1] + uyePayi(l, x, k.N) < x[2]) return;
  q[4] |= 1 << k.N;
  this.Odullendir(p, { altin: Math.round((140 + c.Level * 16) * x[4]), xp: Math.round(xpTaban(c.Level) * 0.02 * x[4]), esya: [[TOZ, 2]] });
  l.p += Math.round(45 * x[4]);
  this.LoncaKazan(p, Math.round(70 * x[4]));
};

/* ================================================================ Komutlar */
const yeniKayit = (ad, e, o) => ({ a: ad, v: 1, x: 0, y: 1, z: 0, g: [0, 0], e, r: 0, t: 0, p: 0, k: 0, pr: 200, u: [], q: [gunNo(), 0, 0, 0, 0], c: [0, 0], d: say([haftaNo()], 8, 1e6), o: haftaNo(), w: gunNo(), ...o });
KOMUT.lkur = function (p, k) {
  const [ad, arma] = k.S.split("|"), e = String(arma ?? "").split(".").map(Number);
  if (p.C.Ek.l) return;
  if (p.C.Level < LONCA_SEVIYE) return this.Fail(p, `Lonca ${LONCA_SEVIYE}. seviyede kurulur.`);
  if (!E.Character.ValidName(ad)) return this.Fail(p, "Lonca adı 2-16 karakter olmalı; harf ve rakam kullan.");
  if (LONCA.flat().includes(ad)) return this.Fail(p, "Bu adda bir lonca var.");
  if (p.C.Gold < KURMA) return this.Fail(p, "Altının yetmiyor.");
  p.C.Gold -= KURMA;
  const l = (p.C.Ek.l = yeniKayit(ad, [tam(e[0], 0, 4), tam(e[1], 0, 9), tam(e[2], 0, 9), tam(e[3], 0, 5), tam(e[4], 0, 11)], {}));
  l.u = uyeBul(this.Data, p.C).sort((x, y) => Math.abs(hal(x).sv - p.C.Level) - Math.abs(hal(y).sv - p.C.Level)).slice(0, 3).map((o) => [o.no, 3, 0]);
  p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "lon", Src: p.Id, S: ad, N: 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/** N: krallığındaki loncanın sırası (1-5) */
KOMUT.lkat = function (p, k) {
  const c = p.C, f = p.Side;
  if (c.Ek.l || !LONCA[f][k.N - 1]) return;
  if (c.Level < LONCA_SEVIYE) return this.Fail(p, `Loncaya ${LONCA_SEVIYE}. seviyede katılırsın.`);
  const y = yzLonca(this.Data, f, k.N - 1);
  c.Ek.l = yeniKayit(y.ad, y.e, { v: y.sv, r: 4, t: y.no, pr: y.pr, u: y.uye.slice(0, KAPASITE(y.sv) - 1).map((o, i) => [o.no, i === 0 ? 0 : i < 3 ? 1 : i < 6 ? 2 : 3, 400 + Math.round(hal(o).sv * 22 * (0.6 + kar(o.no * 3)))]) });
  p.RefreshStats();
  p.Touch();
  this.Emit(olay({ T: "lon", Src: p.Id, S: y.ad, N: 1, Dst: y.uye[0]?.no ?? 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
/** N 1: 100 altın, 2: 1 Kadim Kristal, 3: 1000 altın, 4: 10.000 altın */
KOMUT.lbag = function (p, k) {
  const l = p.C.Ek.l;
  if (!l) return;
  if (k.N === 2) {
    if (!p.C.RemoveItem(TOZ, 1)) return this.Fail(p, "Kadim Kristalin yok.");
    this.LoncaIlerle(p, "bagis", 3);
    return this.LoncaKazan(p, 20);
  }
  const altin = { 1: 100, 3: 1000, 4: 10000 }[k.N];
  if (!altin) return;
  if (p.C.Gold < altin) return this.Fail(p, "Altının yetmiyor.");
  p.C.Gold -= altin;
  this.LoncaIlerle(p, "bagis", { 1: 1, 3: 4, 4: 12 }[k.N]);
  this.LoncaKazan(p, { 1: 10, 3: 60, 4: 260 }[k.N]);
};
KOMUT.lyol = function (p, k) {
  const l = p.C.Ek.l;
  if (!l || !(k.N >= 0 && k.N <= 3) || (k.N && l.v < YOLDASLAR[k.N].seviye)) return;
  l.y = k.N;
  p.YoldasAt = 0;
  p.Touch();
};
KOMUT.ldagit = function (p) {
  const l = p.C.Ek.l;
  if (!l) return;
  /* Kendi loncanı dağıtırken depodakiler çantana döner */
  if (!l.t) {
    const d = p.C.LoncaDepo.filter(Boolean);
    if (d.length > p.C.Bag.filter((x) => !x).length) return this.Fail(p, "Önce lonca deposundaki eşyalarını al, çantanda yer yok.");
    for (const s of d) p.C.Bag[p.C.Bag.indexOf(null)] = s;
  }
  p.C.$ldepo = [];
  delete p.C.Ek.l;
  p.RefreshStats();
  p.Touch();
  this.Toast(p, l.t ? `${l.a} loncasından ayrıldın.` : "Loncan dağıldı.", 0);
};
/** N: üye; S yuk | in | at | al (al: başvuruyu kabul et) */
KOMUT.luye = function (p, k) {
  const l = p.C.Ek.l;
  if (!l) return;
  const u = l.u.find((x) => x[0] === k.N);
  if (k.S === "al") {
    if (l.r > 2) return this.Fail(p, "Başvuruları subaylar ve üstü kabul eder.");
    if (l.u.length + 1 >= KAPASITE(l.v)) return this.Fail(p, "Loncada yer yok. Seviye atladıkça kapasitesi büyür.");
    if (u || !basvurular(this.Data, p.C).some((o) => o.no === k.N)) return;
    l.u.push([k.N, 4, 0]);
    this.Emit(olay({ T: "luy", S: "geldi", N: k.N, OnlyFor: p.Id }));
  } else if (u) {
    if (l.r > 1) return this.Fail(p, "Rütbeyi lider ve komutan verir.");
    if (u[1] <= l.r) return this.Fail(p, "Senden üst rütbedekine karışamazsın.");
    if (k.S === "at") l.u = l.u.filter((x) => x !== u), this.Emit(olay({ T: "luy", S: "gitti", N: k.N, OnlyFor: p.Id }));
    else if (k.S === "yuk" && u[1] - 1 > l.r) u[1]--, this.Emit(olay({ T: "luy", S: "yukseldi", N: k.N, OnlyFor: p.Id }));
    else if (k.S === "in" && u[1] < 4) u[1]++;
  }
  p.Touch();
};
KOMUT.lamb = function (p, k) {
  const l = p.C.Ek.l, e = k.S.split(".").map(Number);
  if (!l || l.r) return;
  l.e = [tam(e[0], 0, 4), tam(e[1], 0, 9), tam(e[2], 0, 9), tam(e[3], 0, 5), tam(e[4], 0, 11)];
  p.Touch();
};
/* Her gün üç başvuru */
const basvurular = (veri, c) => { const g = gunNo(); return uyeBul(veri, c).filter((o) => hal(o).sv <= c.Level + 12).map((o) => [kar(o.no * 23 + g * 7), o]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]); };
/** Depo. Id 0: çantadan koy, 1: depodan al. N: göz */
KOMUT.ldep = function (p, k) {
  const c = p.C, l = c.Ek.l;
  if (!l) return;
  const d = c.LoncaDepo, g = gunNo();
  if (l.c[0] !== g) l.c = [g, 0];
  if (k.Id) {
    const s = d[k.N];
    if (!s) return;
    if (l.c[1] >= CEKME[l.r]) return this.Fail(p, l.r === 4 ? "Adaylar depodan eşya alamaz." : "Bugünlük hakkın doldu, rütben yükselince artar.");
    if (!c.CanAdd(s.Def, s.Count)) return this.Fail(p, "Çantanda yer aç.");
    const i = c.Bag.indexOf(null);
    if (s.Def.Stack > 1) c.AddItem(s.Def, s.Count, 0); else if (i >= 0) c.Bag[i] = s; else return this.Fail(p, "Çantan dolu.");
    d.splice(k.N, 1);
    l.c[1]++;
  } else {
    const s = c.Bag[k.N];
    if (!s) return;
    const deger = Math.min(12, Math.round((s.Def.Price ?? 0) * s.Count / 400));
    if (!depoyaKoy(c, s)) return this.Fail(p, "Lonca deposu dolu.");
    c.Bag[k.N] = null;
    if (deger) l.k += deger;
  }
  p.Touch();
};
/* [eşya, adet, Lonca Puanı, haftalık sınır, en düşük lonca seviyesi] */
const DUKKAN = [[TOZ, 3, 40, 6, 1], ["efsun_tasi", 1, 45, 5, 1], ["beceri_kitabi", 2, 60, 4, 2], ["dark_ore", 20, 35, 6, 1], ["sandik", 1, 160, 2, 4], ["efsane_parcasi", 1, 230, 2, 7]];
KOMUT.ldk = function (p, k) {
  const c = p.C, l = c.Ek.l;
  if (!l) return;
  if (k.S === "sancak") {
    if (l.p < 60) return this.Fail(p, "Lonca Puanın yetmiyor.");
    l.p -= 60;
    c.Ek.ls = Math.floor(simdi()) + 3600;
    p.RefreshStats();
    this.Toast(p, "Lonca sancağı bir saat arkanda: saldırı ve can +%5", 1);
    return p.Touch();
  }
  const m = DUKKAN[k.N];
  if (!m) return;
  if (l.r === 4) return this.Fail(p, "Adaylar dükkândan alamaz. Katkın 250 olunca Üye olursun.");
  if (l.v < m[4]) return this.Fail(p, `Lonca ${m[4]}. seviyede açılır.`);
  if (l.d[0] !== haftaNo()) l.d = say([haftaNo()], 8, 1e6);
  if (l.d[k.N + 1] >= m[3]) return this.Fail(p, "Bu haftalık hakkın doldu.");
  if (l.p < m[2]) return this.Fail(p, "Lonca Puanın yetmiyor.");
  const id = m[0] === "sandik" ? "boss_sandigi_" + (sandikNo(c.Level) + 1) : m[0], d = this.Data.Item(id);
  if (!c.CanAdd(d, m[1])) return this.Fail(p, "Çantanda yer aç.");
  l.p -= m[2];
  l.d[k.N + 1]++;
  this.Ver(p, id, m[1]);
  p.Touch();
};
/* Sıralama ödülü: her hafta */
const SIRA_ODUL = [[1, 220, 14], [3, 150, 9], [6, 100, 6], [99, 60, 3]];
KOMUT.lsr = function (p) {
  const c = p.C, l = c.Ek.l;
  if (!l || l.o >= haftaNo()) return;
  const y = loncaSira(this.Data, c).findIndex((x) => x.ben) + 1, o = SIRA_ODUL.find((x) => y <= x[0]);
  l.o = haftaNo();
  l.p += o[1];
  this.Odullendir(p, { altin: 0, xp: 0, seref: o[1] / 2, esya: [[TOZ, o[2]]] });
  this.Toast(p, `${l.a} haftayı ${y}. sırada bitirdi`, 1);
};
KOMUT.lsavas = function (p, k) {
  const l = p.C.Ek.l;
  if (!l) return;
  if (p.C.Level < SAVAS_SEVIYE) return this.Fail(p, `Lonca savaşı ${SAVAS_SEVIYE}. seviyede açılır.`);
  if (!this.sinama && l.r > 3) return this.Fail(p, "Adaylar savaş açamaz. Katkın 250 olunca Üye olursun.");
  const suren = this.sinama?.tur === "lonca";
  this.EtkinligeGir(p, "lonca");
  if (this.sinama?.tur !== "lonca" || suren) return;
  const f = 3 - p.Side, i = k.N >= 1 && k.N <= 5 ? k.N - 1 : this.rng.Int(0, 4);
  Object.assign(this.sinama, { rakip: LONCA[f][i], taraf: f, rno: i });
  this.Toast(p, "Rakibin: " + LONCA[f][i], 1);
};

/* ================================================================ Muhafız */
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (this.Tick % 10 !== 3) return;
  const y = p.Dead ? 0 : (p.C.Ek.l?.y ?? 0), m = p.Yoldas ? this.FindMonster(p.Yoldas) : null, var_ = m && !m.Dead && m.ExpireAt > this.Time;
  if (var_ && (!y || m.Def.Id !== YOLDASLAR[y].id || m.Def.Level !== p.C.Level)) {
    m.ExpireAt = 0;
    p.Yoldas = 0;
    p.YoldasAt = this.Time + 0.3;
    return;
  }
  if (!y || var_ || this.Time < (p.YoldasAt ?? 0)) return;
  const asil = this.Data.Monster(YOLDASLAR[y].id), L = p.C.Level;
  const d = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, { Level: L, Hp: 200 + L * 45 });
  const grup = Object.assign(new E.SpawnGroup(), { MonsterId: d.Id, Center: E.Vec2.op_Addition(p.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(p.Yaw + 140), 1.8)), Radius: 0.1, Count: 1 });
  const n = this.AddMonster(d, grup);
  n.Owner = p.Id;
  n.OwnerSide = p.Side;
  this.PlaceMonster(n);
  n.ExpireAt = 1e12;
  n.Yaw = p.Yaw;
  n.Yoldas = y;
  p.Yoldas = n.Id;
  p.YoldasAt = this.Time + 6;
  this.Emit(olay({ T: "smn", Src: p.Id, Dst: n.Id, X: n.Pos.X, Z: n.Pos.Z }));
});
/* Şamanın kurt ruhu muhafızı göndermesin. */
yontem(E.World, "Summon", function (eski, p, y) {
  eski(p, y);
  const m = p.Yoldas ? this.FindMonster(p.Yoldas) : null;
  if (m && !m.Dead) m.ExpireAt = 1e12;
});
yontem(E.World, "StepPet", function (eski, m) {
  if (m.Yoldas === 2 && m.State === 2 && this.Time >= m.StateUntil) {
    const h = this.FindActor(m.Target);
    if (h && !h.Dead) this.Emit(olay({ T: "prj", Src: m.Id, Dst: h.Id, X: m.Pos.X, Z: m.Pos.Z, X2: h.Pos.X, Z2: h.Pos.Z, Dur: 0.18, S: "arrow" }));
  } else if (m.Yoldas === 3) {
    const p = this.FindPlayer(m.Owner);
    if (p && !p.Dead && p.Hp < p.MaxHp * 0.7 && this.Time >= (m.Sifa ?? 0)) {
      m.Sifa = this.Time + 9;
      m.Play(3, this.Time + 0.6);
      this.HealPlayer(p, Math.trunc(p.MaxHp * 0.12));
      this.Emit(olay({ T: "skl", Src: m.Id, S: "healing_wave", X: p.Pos.X, Z: p.Pos.Z, R: 4 }));
    } else if (m.State === 2 && this.Time >= m.StateUntil) {
      const h = this.FindActor(m.Target);
      if (h && !h.Dead) this.Emit(olay({ T: "prj", Src: m.Id, Dst: h.Id, X: m.Pos.X, Z: m.Pos.Z, X2: h.Pos.X, Z2: h.Pos.Z, Dur: 0.25, S: "spirit" }));
    }
  }
  eski(m);
});

/* ================================================================ Lonca savaşı: rakip loncanın üyelerine karşı üç tur, üyelerin yanında */
const KADRO = [[4, 0], [5, 0], [4, 1]];
ETKINLIK.lonca = {
  no: 2, alan: AYAR.meydan,
  yazi: {
    dalga: (n) => n + ". tur",
    basla: (n) => [n === 3 ? "Son tur" : n + ". tur", n === 3 ? "Rakip loncanın lideri meydana indi" : "Rakip lonca saldırıyor"],
    gecti: (n) => [n === 3 ? "Zafer!" : n + ". tur senin", n === 3 ? "Rakip lonca dağıldı" : "Rakip yeniden toplanıyor"],
    son: (n, kazandi) => (kazandi ? ["Lonca savaşı kazanıldı", "Sancağın meydanda dalgalanıyor"] : ["Lonca savaşı kaybedildi", n ? n + " tur aldın" : "Üyelerin seni bekliyor"]),
  },
  kur(burada, s) {
    const L = Math.max(...burada.map((p) => p.C.Level)), p = burada[0], m = AYAR.meydan, [er, bey] = KADRO[s.dalga - 1], n = p.Grup?.length ?? 0;
    const yok = (o) => this.monsters.a.some((x) => x.$er?.o === o && !x.Dead);
    const uye = kadro(this.Data).filter((o) => o.f === s.taraf && !yok(o)).sort((a, b) => (a.lonca === s.rakip ? 0 : 1) - (b.lonca === s.rakip ? 0 : 1) || hal(b).sv - hal(a).sv);
    const koy = (o, i, kac, bas) => { const a = ((-50 + i * (100 / Math.max(1, kac - 1))) * Math.PI) / 180, k = this.ErKoy(o, { yer: E.Vec2.op_Addition(new E.Vec2().$ctor(m.x, m.z), new E.Vec2().$ctor(Math.sin(a) * 9, Math.cos(a) * 9)), taraf: s.taraf, sv: L + s.dalga - 1, gor: 40, can: (bas ? 4.2 : 1.3) * (1 + 0.2 * n) * (1 + 0.4 * (burada.length - 1)), vur: bas ? 1.25 : 0.85, xp: Math.round((20 + L * 9) * (bas ? 3 : 0.7)), boy: bas ? 1.25 : 1, sinama: true, yaw: 180 }); k.$er.oy = 3.4; s.kalan.add(k.Id); };
    if (bey) koy(uye.shift(), 1.5, 4, true);
    for (let i = 0; i < er; i++) koy(uye[(i * 2 + s.dalga) % Math.min(10, uye.length)], i, er);
    /* Üyelerinden üçü yanında savaşır */
    const l = p.C.Ek.l;
    if (l) for (const [no] of l.u.filter(([no]) => !yok(kadro(this.Data)[no])).slice(0, 3 - (s.dost ?? []).filter((id) => { const k = this.FindMonster(id); return k && !k.Dead; }).length)) {
      const k = this.ErKoy(kadro(this.Data)[no], { yer: E.Vec2.op_Addition(p.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(p.Yaw + 120 + no * 40), 3)), taraf: p.Side, sv: L, ev: new E.Vec2().$ctor(m.x, m.z), gor: 40, can: 0.8, vur: 0.6, sinama: true });
      k.$er.dost = true;
      (s.dost ??= []).push(k.Id);
    }
    return s.dalga === 3;
  },
  gecti(burada, s) {
    const son = s.dalga === 3;
    for (const p of burada) {
      const c = p.C, l = c.Ek.l;
      this.Dinlendir(p, 0.4, 0.6);
      let pay = 1;
      if (son && l) {
        const t = gunNo();
        if (l.g[0] !== t) l.g = [t, 0];
        pay = l.g[1]++ < 3 ? 1 : 0.4; // günde üç savaş tam ödül
        l.z++;
        this.LoncaPrestij(p, Math.round(45 * pay));
      }
      this.Odullendir(p, { altin: Math.round((son ? 60 + c.Level * 14 : 20 + c.Level * 4) * pay), xp: Math.round(xpTaban(c.Level) * (son ? 0.05 : 0.015) * pay), seref: son ? Math.round(40 * pay) : 5, esya: son && pay === 1 ? [[TOZ, 2]] : [] });
      if (son) this.LoncaKazan(p, Math.round(130 * pay));
    }
    return s.dalga < 3;
  },
  bitti(s, kazanildi) {
    if (kazanildi) return;
    for (const id of s.kimler) { const p = this.FindPlayer(id); if (p) this.LoncaKazan(p, 15), this.LoncaPrestij(p, -10); }
  },
};

/* ================================================================ Ekran */
const SOZ = { katildi: ["Aramıza hoş geldin", "Bir şeye ihtiyacın olursa lonca kanalına yaz"], geldi: ["Kabul için sağ olun, hazırım", "Geldim, ilk ava ne zaman çıkıyoruz?"], gitti: ["Yolunuz açık olsun", "Peki, kendime başka ocak bulurum"], yukseldi: ["Bu rütbeyi hak etmeye çalışacağım", "Teşekkür ederim, yüzünüzü kara çıkarmam"] };
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "luy") {
    const k = kadro(this.session.Data)[o.N];
    soyle(this.session, k.ad, SOZ[o.S][o.N % 2], "lonca");
    this.sound.Play("quest", 0.6, 0, 1.2);
    return;
  }
  if (o.T !== "lon") return eski(o);
  this.fx.Column(this.fx.Ground(new E.Vec2().$ctor(o.X, o.Z)), new U.Color(1, 0.8, 0.35));
  this.hud.Banner(o.S, o.N ? "Loncaya aday olarak katıldın" : "Loncan kuruldu", 3);
  this.sound.Play("horn", 1, 0, 1.1);
  if (o.N) { const s = this.session, k = kadro(s.Data)[o.Dst]; SOZ.katildi.forEach((m, i) => setTimeout(() => this.session === s && soyle(s, k.ad, m, "lonca"), 1500 + i * 1800)); }
});
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const b = adli(Btn("", "menu-btn", () => this.MenuPressed?.("lonca")), "btn-lonca");
  b.Add(Icon("guild", "menu-icon"));
  b.el.classList.add("menude"); // Menü'nün içinde durur
  const ayar = kok.Q("btn-settings");
  ayar.el.parentNode.insertBefore(b.el, ayar.el);
  return this;
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  if (this.$lonca === s.SelfVersion) return;
  this.$lonca = s.SelfVersion;
  const c = s.Self;
  this.root.Q("player-name").text = c.Name + (c.Ek.l ? "  ·  " + c.Ek.l.a : "");
  Show(this.root.Q("btn-lonca"), c.Level >= LONCA_SEVIYE);
  this.root.Q("btn-lonca").EnableInClassList("alert", c.Level >= LONCA_SEVIYE && !c.Ek.l && c.Gold >= KURMA);
});
yontem(E.Hud, "Begin", function (eski, s) {
  this.$lonca = -1;
  eski(s);
});
yontem(E.GameRoot, "Menu", function (eski, ad) {
  if (ad !== "lonca") return eski(ad);
  if (!this.Session) return;
  const acik = this.Panels.Open && this.Panels.Kind === ad;
  this.Panels.Close();
  if (!acik) this.Panels.Begin(ad);
});
yontem(E.Panels, "Rebuild", function (eski) {
  eski();
  if (this.kind === "lonca") this.Lonca();
});
const SEKME = ["Genel", "Üyeler", "Görevler", "Depo", "Dükkân", "Savaş", "Sıralama"];
const sekmeler = (P, l, no, sec) => { const d = el("div", "ln-sekme"); l.forEach((ad, i) => { const b = el("button", i === no ? "on" : "", ad); b.type = "button"; b.addEventListener("click", () => (P.Clicked?.(), sec(i))); d.append(b); }); P.body.el.append(d); };
const satir = (sol, baslik, alt, ...sag) => el("div", "ln-satir", sol, el("div", "ln-govde", el("b", "", baslik), el("span", "", alt)), ...sag);
const uyeYuz = (o) => Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "sira-ikon f" + o.f).el;
const BOLUM = [
  function genel(P, c, l) {
    const son = l.v >= TAVAN, B = P.body.el, dolu = el("u");
    dolu.style.width = (son ? 100 : (l.x / gerek(l.v)) * 100) + "%";
    B.append(el("div", "ln-bas", amblem(l.e, "buyuk"), el("div", "ln-bilgi", el("b", "", l.a), el("span", "", `${l.v}. seviye · ${RUTBE[l.r]}`), el("i", "bas-cubuk", dolu), el("span", "", son ? "En üst seviye" : `Lonca deneyimi ${sayi(l.x)} / ${sayi(gerek(l.v))}`))));
    P.body.Add(E.Panels.Stat("Seviye gücü", `saldırı ve can +%${l.v}`, "up"));
    P.body.Add(E.Panels.Stat("Prestij", sayi(l.pr), ""));
    P.body.Add(E.Panels.Stat("Katkın", sayi(l.k) + (l.t && l.r > 0 ? ` · ${RUTBE[l.r - 1]} için ${sayi(RUTBE_KATKI[l.r - 1])}` : ""), ""));
    P.body.Add(E.Panels.Stat("Kazanılan savaş", sayi(l.z), ""));
    P.body.Add(Text("Bağış", "section"));
    const sira = Box("row bagis", []), bag = (yazi, n, olur) => { const b = Btn(yazi, "btn small", () => P.s.Request("lbag", 0, n, "")); b.SetEnabled(olur); sira.Add(b); };
    bag("1.000 altın", 3, c.Gold >= 1000);
    bag("10.000 altın", 4, c.Gold >= 10000);
    bag(`Kristal (${c.CountOf(TOZ)})`, 2, c.CountOf(TOZ) > 0);
    P.body.Add(sira);
    P.body.Add(Text("Bağış, zindan, kale, bölge ve savaşlar loncana deneyim, sana Lonca Puanı kazandırır.", "text muted"));
    P.body.Add(Text("Muhafızın", "section"));
    YOLDASLAR.forEach((y, i) => {
      if (!y) return;
      const acik = l.v >= y.seviye, b = l.y === i ? Btn("Gönder", "btn small", () => P.s.Request("lyol", 0, 0, "")) : Btn("Çağır", "btn small" + (acik ? " primary" : ""), () => P.s.Request("lyol", 0, i, ""));
      b.SetEnabled(acik);
      P.Satir(y.ikon, y.ad, acik ? y.yazi : `Lonca ${y.seviye}. seviyede açılır.`, b);
    });
    if (!l.r) P.body.Add(Btn("Amblemi değiştir", "btn small", () => ((P.$am = [...l.e]), (P.$amAcik = !P.$amAcik), P.Rebuild())));
    if (!l.r && P.$amAcik) amblemSec(P), P.body.Add(Btn("Amblemi kaydet", "btn small primary", () => ((P.$amAcik = false), P.s.Request("lamb", 0, 0, P.$am.join(".")))));
    P.body.Add(Btn(P.$dagit ? "Emin misin?" : l.t ? "Loncadan ayrıl" : "Loncayı dağıt", "btn small" + (P.$dagit ? " danger" : ""), () => { if (!P.$dagit) return (P.$dagit = true), P.Rebuild(); P.$dagit = false; P.s.Request("ldagit", 0, 0, ""); }));
    P.foot.Add(Btn("Sohbet", "btn primary", () => (window.eldoria.$sohbetKanal?.("lonca"), P.Go("chat"))));
  },
  function uyeler(P, c, l) {
    const B = P.body.el, D = P.s.Data, K = kadro(D), yetki = l.r <= 1;
    P.body.Add(Text(`Üye ${l.u.length + 1}/${KAPASITE(l.v)}`, "section first"));
    const liste = [...l.u.map(([no, r, k]) => ({ o: K[no], r, k })), { ben: true, r: l.r, k: l.k }].sort((a, b) => a.r - b.r || b.k - a.k);
    for (const x of liste) {
      const ac = P.$uye === (x.ben ? -1 : x.o.no), s = satir(x.ben ? Icon(window.eldoria.yuz(c.Class.Id, !!c.Ek.c), "sira-ikon f" + c.Faction.Index).el : uyeYuz(x.o), x.ben ? c.Name + " (sen)" : x.o.ad, x.ben ? `Sv ${c.Level} ${c.Class.Name} · katkı ${sayi(x.k)}` : `Sv ${hal(x.o).sv} ${x.o.sinif.Name} · katkı ${sayi(x.k)}`, el("em", "ln-rutbe r" + x.r, RUTBE[x.r]));
      if (x.ben) s.classList.add("ben");
      else if (yetki && x.r > l.r) s.addEventListener("click", () => ((P.$uye = ac ? null : x.o.no), P.Rebuild()));
      B.append(s);
      if (ac && !x.ben && yetki) {
        const d = el("div", "ln-dugme"), is = (ad, kod, olur, renk = "") => { const b = Btn(ad, "btn small" + renk, () => P.s.Request("luye", 0, x.o.no, kod)); b.SetEnabled(olur); d.append(b.el); };
        is("Rütbe ver", "yuk", x.r - 1 > l.r);
        is("Rütbe al", "in", x.r < 4);
        is("Çıkar", "at", true, " danger");
        B.append(d);
      }
    }
    const a = basvurular(D, c);
    P.body.Add(Text("Bugünkü başvurular", "section"));
    for (const o of a) { const b = Btn("Kabul et", "btn small primary", () => P.s.Request("luye", 0, o.no, "al")); b.SetEnabled(l.r <= 2 && l.u.length + 1 < KAPASITE(l.v)); B.append(satir(uyeYuz(o), o.ad, `Sv ${hal(o).sv} ${o.sinif.Name}`, b.el)); }
    if (!a.length) P.body.Add(Text("Bugün başvuran kalmadı.", "text muted"));
    P.body.Add(Text((yetki ? "Rütbe vermek için bir üyeye dokun. " : "") + "Rütbeler: Lonca lideri, Komutan, Subay, Üye, Aday. Üyeler yapay zekâ oyunculardır.", "text muted"));
  },
  function gorevler(P, c, l) {
    const B = P.body.el, q = gorevHal(l);
    P.body.Add(Text("Üyelerin de avlanır, gün ilerledikçe payları artar. Ödül için senin de payın olmalı.", "text muted"));
    loncaGorev(c).forEach((x, i) => {
      const ai = uyePayi(l, x, i), ben = q[i + 1], t = Math.min(x[2], ai + ben), hazir = t >= x[2] && ben >= x[3], al = (q[4] >> i) & 1, a = el("u"), b = el("u", "ben");
      a.style.width = Math.min(100, (ai / x[2]) * 100) + "%";
      b.style.width = Math.min(100 - Math.min(100, (ai / x[2]) * 100), (ben / x[2]) * 100) + "%";
      B.append(el("div", "sn-gorev" + (al ? " bitti" : hazir ? " hazir" : ""), Icon({ av: "fang", zindan: "orumcek", tas: "stone", asker: "sword", bolge: "hakimiyet", bagis: "coin", patron: "patron" }[x[0]], "sn-ikon").el, el("div", "sn-govde", el("b", "", x[1]), el("i", "bas-cubuk ikili", a, b), el("span", "", `${t}/${x[2]} · senin payın ${ben}/${x[3]} · ${Math.round((45 + 21) * x[4])} Lonca Puanı`)), al ? el("em", "", "Alındı") : hazir ? Btn("Al", "btn small primary", () => P.s.Request("lgr", 0, i, "")).el : ""));
    });
    P.body.Add(Text("Yeni görevler her gece yarısı gelir.", "text muted"));
  },
  function depo(P, c, l) {
    const d = c.LoncaDepo, g = l.c[0] === gunNo() ? l.c[1] : 0, hak = CEKME[l.r];
    P.body.Add(Text(hak ? `Üstteki lonca deposu, alttaki çantan. ${hak > 99 ? "" : `Bugün ${Math.max(0, hak - g)} eşya daha alabilirsin.`}` : "Adaylar depoya koyar, alamaz. Katkın 250 olunca Üye olursun.", "text muted"));
    P.body.Add(Text(`Lonca deposu ${d.length}/${DEPO_N(l.v)}`, "section"));
    const kutu = (a, id) => { const w = Box("wrap", []); a.forEach((s, i) => w.Add(P.Slot(s, false, null, () => s && P.s.Request("ldep", id, i, "")))); P.body.Add(w); };
    kutu([...d, ...Array(Math.max(0, DEPO_N(l.v) - d.length)).fill(null)], 1);
    P.body.Add(Text(`Çanta ${c.Bag.filter(Boolean).length}/40`, "section"));
    kutu(c.Bag, 0);
  },
  function dukkan(P, c, l) {
    const D = P.s.Data, w = l.d[0] === haftaNo() ? l.d : [0, 0, 0, 0, 0, 0, 0, 0], kalan = Math.max(0, (c.Ek.ls ?? 0) - simdi());
    P.note.text = `${sayi(l.p)} Lonca Puanı`;
    const s = Btn("60", "btn small" + (l.p >= 60 ? " primary" : ""), () => P.s.Request("ldk", 0, 0, "sancak"));
    s.SetEnabled(l.p >= 60);
    P.Satir("guild", "Lonca sancağı", kalan ? `${sureYaz(Math.ceil(kalan))} daha arkanda` : "Bir saat boyunca saldırı ve can +%5", s);
    DUKKAN.forEach((m, i) => {
      const d = D.Item(m[0] === "sandik" ? "boss_sandigi_" + (sandikNo(c.Level) + 1) : m[0]), hak = m[3] - w[i + 1], acik = l.v >= m[4], b = Btn(hak > 0 ? sayi(m[2]) : "Bitti", "btn small" + (hak > 0 && l.p >= m[2] && acik ? " primary" : ""), () => P.s.Request("ldk", 0, i, ""));
      b.SetEnabled(hak > 0 && l.p >= m[2] && acik && l.r < 4);
      P.body.Add(P.Row(d, `${d.Name}${m[1] > 1 ? ` ×${m[1]}` : ""}`, acik ? `Bu hafta ${hak} kez` : `Lonca ${m[4]}. seviyede açılır`, b));
    });
    window.eldoria.$loncaKostum?.(P);
    P.body.Add(Text(l.r === 4 ? "Adaylar dükkândan alamaz. Katkın 250 olunca Üye olursun." : "Fiyatlar Lonca Puanı'dır; haklar her pazartesi yenilenir.", "text muted"));
  },
  function savas(P, c, l) {
    const B = P.body.el, kalan = l.g[0] === gunNo() ? Math.max(0, 3 - l.g[1]) : 3, f = 3 - c.Faction.Index;
    P.body.Add(Text(`Kadim Meydan'da rakip loncanın üyelerine karşı üç tur. Üç üyen yanında savaşır. Tam ödüllü kalan savaş: ${kalan}/3.`, "text"));
    if (c.Level < SAVAS_SEVIYE) return P.body.Add(Text(SAVAS_SEVIYE + ". seviyede açılır.", "text gold"));
    P.body.Add(Text(`${KRALLIK_AD[f]} loncaları`, "section"));
    for (const x of loncalar(P.s.Data, f).sort((a, b) => b.pr - a.pr)) B.append(satir(amblem(x.e), x.ad, `${x.sv}. seviye · ${x.uye.length} üye · prestij ${sayi(x.pr)}`, Btn("Savaş", "btn small primary", () => (P.Close(), P.s.Request("lsavas", 0, x.no, ""))).el));
    P.body.Add(Text("Kazanınca prestij +45, yenilince −10. Rakipler yapay zekâdır.", "text muted"));
    P.foot.Add(Btn("Kale savaşı", "btn", () => P.Go("kale")));
  },
  function siralama(P, c, l) {
    const B = P.body.el, s = loncaSira(P.s.Data, c), yer = s.findIndex((x) => x.ben) + 1, o = SIRA_ODUL.find((x) => yer <= x[0]);
    P.note.text = `${yer}. sırada`;
    if (l.o < haftaNo()) B.append(el("div", "sn-gorev hazir", Icon("kupa", "sn-ikon").el, el("div", "sn-govde", el("b", "", "Haftanın lonca ödülü"), el("span", "", `${yer}. sıra: ${o[1]} Lonca Puanı, ${o[1] / 2} madalya, ${o[2]} Kadim Kristal`)), Btn("Al", "btn small primary", () => P.s.Request("lsr", 0, 0, "")).el));
    s.forEach((x, i) => { const d = satir(amblem(x.e), x.ad, `${KRALLIK_AD[x.f]} · ${x.sv}. seviye · ${x.uye} üye`, el("strong", "", sayi(x.pr))); d.prepend(el("em", "ln-no", i + 1)); if (x.ben) d.classList.add("ben"); B.append(d); });
    P.body.Add(Text(`Sıra prestije göre. Bir sonraki ödül ${sureYaz(Math.round(haftaKalan()))} sonra.`, "text muted"));
  },
];
E.Panels.prototype.Lonca = function () {
  const c = this.s.Self, l = c.Ek.l;
  if (!l) return this.LoncaKur(c);
  const no = (this.$lnSekme ??= 0);
  this.title.text = l.a;
  this.note.text = `${sayi(l.p)} Lonca Puanı`;
  sekmeler(this, SEKME, no, (i) => ((this.$lnSekme = i), (this.$uye = null), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild()));
  this.foot.Add(Btn("Kapat", "btn", () => this.Close()));
  BOLUM[no](this, c, l);
};
const amblemSec = (P) => {
  const e = (P.$am ??= [0, 0, 4, 0, 0]), B = P.body.el, on = el("div", "ln-onizle", amblem(e, "dev"));
  const yenile = () => on.replaceChildren(amblem(e, "dev"));
  const secim = (ad, i, l, ciz) => {
    const s = el("div", "ln-secim");
    l.forEach((x, k) => { const b = el("button", k === e[i] ? "on" : ""); b.type = "button"; b.append(ciz(x, k)); b.addEventListener("click", () => { e[i] = k; [...s.children].forEach((y, z) => y.classList.toggle("on", z === k)); yenile(); }); s.append(b); });
    B.append(el("div", "ln-secim-ad", ad), s);
  };
  const renk = (h) => { const r = el("i", "ln-renk"); r.style.background = h; return r; };
  B.append(on);
  secim("Kalkan", 0, KALKAN, (_, k) => amblem([k, 5, 4, 0, 0]));
  secim("Simge", 4, SIMGE, (_, k) => amblem([1, 5, 4, 0, k]));
  secim("Desen", 3, DESEN, (_, k) => amblem([1, 1, 6, k, 11]));
  secim("Renk", 1, RENKLER, renk);
  secim("İkinci renk", 2, RENKLER, renk);
};
E.Panels.prototype.LoncaKur = function (c) {
  const kat = !this.$lkKur, B = this.body.el;
  this.title.text = "Lonca";
  this.note.text = c.Level < LONCA_SEVIYE ? `${LONCA_SEVIYE}. seviyede açılır` : "";
  this.foot.Add(Btn("Kapat", "btn", () => this.Close()));
  sekmeler(this, ["Loncaya katıl", "Lonca kur"], kat ? 0 : 1, (i) => ((this.$lkKur = !!i), this.Rebuild()));
  if (kat) {
    this.body.Add(Text("Krallığının loncaları seni aday olarak alır. Katkın arttıkça rütben yükselir.", "text muted"));
    for (const x of loncalar(this.s.Data, c.Faction.Index).sort((a, b) => b.pr - a.pr)) { const b = Btn("Katıl", "btn small primary", () => this.s.Request("lkat", 0, x.no, "")); b.SetEnabled(c.Level >= LONCA_SEVIYE); B.append(satir(amblem(x.e), x.ad, `${x.sv}. seviye · ${x.uye.length} üye · lider ${x.uye[0]?.ad ?? "—"}`, b.el)); }
    this.body.Add(Text("Üyeleri yapay zekâ oyunculardır.", "text muted"));
    return;
  }
  this.body.Add(Text(`Kendi sancağını aç, üyeleri sen seç, rütbeleri sen ver. Ücreti ${KURMA} altın.`, "text"));
  this.body.Add(Text("Adı", "section"));
  const ad = E.FrontScreens.Input("Lonca adı", this.$lad ?? "", false, 16, (v) => (this.$lad = v));
  ad.i.addEventListener("input", () => (this.$lad = ad.value));
  this.body.Add(ad);
  this.body.Add(Text("Amblemi", "section"));
  amblemSec(this);
  const kur = Btn("Loncayı kur", "btn primary", () => {
    const v = (this.$lad ?? "").trim();
    if (!E.Character.ValidName(v)) return oyun().Hud.Toast("Lonca adı 2-16 karakter olmalı", false);
    this.s.Request("lkur", 0, 0, v + "|" + this.$am.join("."));
  });
  kur.SetEnabled(c.Gold >= KURMA && c.Level >= LONCA_SEVIYE);
  this.foot.Add(kur);
};
yontem(E.Panels, "Close", function (eski) {
  this.$dagit = this.$amAcik = false;
  this.$uye = null;
  eski();
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.amblem { display: block; width: 40px; height: 44px; flex: 0 0 40px; }
.amblem svg { display: block; width: 100%; height: 100%; filter: drop-shadow(0 1px 2px #000a); }
.amblem.buyuk { width: 74px; height: 82px; flex: 0 0 74px; }
.amblem.dev { width: 104px; height: 116px; margin: 0 auto; }
.ln-sekme { display: flex; flex-wrap: wrap; gap: 3px; margin: 0 0 8px; flex: 0 0 auto; }
.ln-sekme button { flex: 1 1 22%; padding: 7px 3px 6px; border: 0; background: linear-gradient(180deg, #241a1b, #150f12); box-shadow: inset 0 0 0 1px #4a3524; color: #b9a78c; font: 13.5px/1 'AlegreyaSans-ExtraBold'; cursor: pointer; }
.ln-sekme button.on { background: linear-gradient(180deg, #6d4a22, #3a2512); box-shadow: inset 0 0 0 1px #d9a94e; color: #ffe9bd; }
.ln-bas { display: flex; align-items: center; gap: 12px; margin: 0 0 8px; padding: 9px 11px; background: linear-gradient(90deg, #2a1c14, #150f12); box-shadow: inset 0 0 0 1px #5a4129; }
.ln-bilgi { flex: 1; min-width: 0; }
.ln-bilgi b { display: block; font: 20px/1.15 'Cinzel-Bold', serif; color: #ffe3ab; }
.ln-bilgi span { display: block; font-size: 13px; color: #cbb99c; }
.ln-bilgi .bas-cubuk { display: block; margin: 6px 0 4px; height: 7px; }
.ln-bilgi u, .ikili u { display: block; height: 100%; background: linear-gradient(90deg, #7a5b2a, #f0c45a); }
.bas-cubuk.ikili { display: flex; }
.ikili u.ben { background: linear-gradient(90deg, #4d9a5a, #9ff0a8); }
.ln-satir { display: flex; align-items: center; gap: 9px; padding: 5px 9px; margin: 0 0 5px; min-height: 46px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; }
.ln-satir.ben { box-shadow: inset 0 0 0 1px #c08a3c; background: linear-gradient(90deg, #2a1c10, #171115); }
.ln-govde { flex: 1; min-width: 0; }
.ln-govde b { display: block; font: 15px/1.2 'AlegreyaSans-ExtraBold'; color: #f2e3c4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ln-govde span { display: block; font-size: 12.5px; line-height: 1.2; color: #a89679; }
.ln-satir strong { font: 15px/1 'AlegreyaSans-ExtraBold'; color: #ffd778; }
.ln-no { width: 20px; text-align: center; font: 15px/1 'AlegreyaSans-ExtraBold'; font-style: normal; color: #d8c49a; }
.ln-rutbe { font: 12.5px/1 'AlegreyaSans-ExtraBold'; font-style: normal; color: #a89679; }
.ln-rutbe.r0 { color: #ffcf5a; } .ln-rutbe.r1 { color: #f09a5a; } .ln-rutbe.r2 { color: #8fc8ff; } .ln-rutbe.r3 { color: #cbb99c; }
.ln-dugme { display: flex; gap: 6px; margin: -1px 0 7px; }
.ln-dugme .btn { flex: 1; }
.ln-onizle { padding: 6px 0 2px; }
.ln-secim-ad { margin: 7px 0 4px; font: 13px/1 'AlegreyaSans-ExtraBold'; color: #cbb99c; }
.ln-secim { display: flex; flex-wrap: wrap; gap: 5px; }
.ln-secim button { display: grid; place-items: center; width: 44px; height: 46px; padding: 0; border: 0; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; cursor: pointer; }
.ln-secim button.on { box-shadow: inset 0 0 0 2px #e0b052; }
.ln-secim .amblem { width: 34px; height: 38px; }
.ln-renk { width: 30px; height: 30px; border-radius: 50%; box-shadow: inset 0 0 0 1px #0008, 0 0 0 1px #6d5030; }` }));
