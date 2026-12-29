// ELDORIA 1.17.0: olta. Olta elde görünür, misina suya iner; balık vurunca çekiş başlar. Balığın seviyesi boyundan gelir, oltanın seviyesi yetmezse misina dayanmaz.
import { yontem, sar, V, olay, Box, Text, Btn, Icon, Show, KOMUT, TOZ, oyun, adli, xpTaban, tam } from "./yenilikler.js";
import { YUMURTA, goller, BALIKLAR, GUVEC, simdi } from "./yasam.js";
import { diyar, DIYARLAR } from "./diyar.js";
import { LIMAN, DENIZ, GEMILER, BALIK, BALIK_ID, OLTA, balikSeviye, kiloHesap, boyYaz, kiloYaz, denizHal, denizYaz, ustalik, guverteYari, oltaYerleri, balikNadir, TAKIM, YEM, NOKTA, AVLAK, TATLI, yemUygun, kaynayan, diyarSuyu, rutbe, RUTBE } from "./deniz_veri.js";
import { deniz, suYuk } from "./deniz_yer.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;
const W = E.World.prototype;

/* ---------- Nerede tutulur? ---------- */
/* Kanlı Sınır'ın gölleri kor rengindedir: orada su değil lav vardır */
const sular = (zone) => (zone.$su ??= goller(zone).map((g) => { const q = zone.Props.a.find((x) => x.Model === "pool" && x.X === g.x && x.Z === g.z); return { ...g, lav: q?.Palette === 0, h: 0.34 }; }).concat(zone.Props.a.filter((q) => q.Model === "lav_gol").map((q) => ({ x: q.X, z: q.Z, r: 2.6 * q.Scale, lav: true, h: 0.44 * q.Scale }))).concat(DIYARLAR.filter((d) => d.b?.plan.su).flatMap((d) => d.plan.engel.filter((q) => q[2] > 1.5).map(([x, z, r]) => ({ x: d.x + x, z: d.z + z, r, lav: false, h: -0.42 - zone.Height(d.x + x, d.z + z) }))))); // 3.1.0: ırmaklar ve göller
/** Bu noktadan olta atılabiliyorsa { b: avlanma bölgesi, k: suyun kendisi, yon: suya bakan yön, y: su yüksekliği, u: küçük suda ortaya uzaklık, r: yarıçap } */
export const suYeri = (zone, p) => {
  const d = diyar(p)?.id;
  if (d === "deniz") {
    const g = GEMILER[deniz.gemi], x = p.X - DENIZ.x, z = p.Z - DENIZ.z, y = guverteYari(g, z);
    if (!g.otur && y - Math.abs(x) > 1.9 && z < g.z1 - 1.2) return null;
    return { b: deniz.bolge ?? "acik", k: deniz.bolge ?? "acik", yon: z > g.z1 - 1.2 && Math.abs(x) < 0.8 ? 0 : x >= 0 ? 90 : 270, y: () => suYuk(p.X, p.Z), h: suYuk, gemi: g };
  }
  if (d === "liman") {
    const x = p.X - LIMAN.x, z = p.Z - LIMAN.z, su = () => LIMAN.su + suYuk(p.X, p.Z), h = (a, b) => LIMAN.su + suYuk(a, b);
    for (const [a, , , son] of [[0, 0, 0, 47.5], [-26, 0, 0, 32.5], [27, 0, 0, 32.5]]) if (z > 6.4 && Math.abs(x - a) < 2.7) return { b: "liman", k: "liman" + a, yon: z > son - 2 ? 0 : a === 0 ? 90 : x >= a ? 90 : 270, y: su, h };
    if (Math.abs(x) < 45 && z > 3) return { b: "liman", k: "kumsal", yon: 0, y: su, h };
    return x < -46 && z > -1.8 ? { b: "liman", k: "burun", yon: 0, y: su, h } : null;
  }
  const b0 = diyarSuyu(d);
  if (!b0) return null;
  const g = sular(zone).find((q) => Math.hypot(q.x - p.X, q.z - p.Z) < q.r + 3.4), b = g?.lav ? "lav" : b0;
  return g ? { b, k: b + Math.round(g.x), r: g.r, yon: (Math.atan2(g.x - p.X, g.z - p.Z) * 180) / Math.PI, y: () => zone.Height(g.x, g.z) + g.h, u: Math.max(1.6, Math.hypot(g.x - p.X, g.z - p.Z) - 0.4) } : null;
};

/** En yakın olta suyunun kıyısı: önce bulunduğun bölge, yoksa krallığının ilk ırmağı */
window.eldoria.suBul = (zone, c, p) => {
  const burada = diyar(p), ev = DIYARLAR.find((q) => q.b?.plan.su && q.k === c.Faction.Index), d = burada?.b?.plan.su ? burada : ev;
  if (!d) return null;
  const q = d === burada ? p : { X: d.x + d.plan.kamp[0], Z: d.z + d.plan.kamp[1] };
  let en = null, u = 1e9;
  for (const g of sular(zone)) {
    if (g.lav || diyar({ X: g.x, Z: g.z }) !== d) continue;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6, x = g.x + Math.sin(a) * (g.r + 1.5), z = g.z + Math.cos(a) * (g.r + 1.5), k = Math.hypot(x - q.X, z - q.Z);
      if (k >= u || !suYeri(zone, { X: x, Z: z })) continue;
      const t = d.b.coz(zone, V(x, z), 0.5);
      if (Math.hypot(t.X - x, t.Z - z) < 0.1) (u = k), (en = { x, z });
    }
  }
  return en;
};

/* ---------- Sunucu ----------
   blk N 4: suya dön · 3: vurdu (balık burada seçilir) · 1: tuttu · 2: ustaca tuttu · 0: kaçtı · 5: kendiliğinden tutma
   olk S "takım,yem,nokta": olta kurulumu */
const balikYeri = (y) => y.b !== "gol" && y.b !== "liman" && !y.r;
export const OTO_GUN = 40, OTO_ARA = 11;
export const bugunNo = () => Math.floor((simdi() + 10800) / 86400);
/** Koleksiyon yıldızları: her on yıldız balıkçılık deneyimini ve satışı %3 artırır (balikci.js) */
export const yildizlar = (h) => Object.values(h.kl).reduce((a, n) => a + n, 0);
export const yildizKat = (h) => 1 + 0.03 * Math.floor(yildizlar(h) / 10);
/** Seçili kurulum bu suda geçerli mi? Geçmeyen yem yerine ekmek içi takılır; lavda ekmek olmaz. */
export const kurulum = (c, y) => {
  const h = denizHal(c), u = ustalik(h.x).n, a = AVLAK[y.b];
  if (a?.sv > u) return { red: `${a.ad} ${a.sv}. balıkçılık seviyesinde açılır` };
  let [t, e, n] = h.ku;
  if (!(h.tk & (1 << t))) t = 0;
  if (!(u >= (NOKTA[n]?.usta ?? 0))) n = 1;
  if (e && (!yemUygun(e, y.b) || u < YEM[e].usta || !c.CountOf(YEM[e].id))) e = 0;
  if (!yemUygun(e, y.b)) return { t, e, n, h, u, red: y.b === "lav" ? "Lavda yalnız Kor Yemi ve Ejder Yemi erimez" : "Bu suya uygun yemin yok" };
  return { t, e, n, h, u };
};
W.BalikSec = function (p, y, q) {
  const { h, u } = q, b = y.b, tk = TAKIM[q.t], ym = YEM[q.e], nk = NOKTA[q.n], sinir = h.o + (tk.sv ?? 0), l = BALIK_ID.filter((id) => BALIK[id].yer[b]), suru = balikYeri(y) && deniz.suru, yagmur = window.eldoria.yagmur?.(this.Zone, p.Pos), sicak = kaynayan(y.k, simdi()) === q.n;
  const agir = (id) => {
    const n = balikNadir(id), tn = tk.nadir ?? 1;
    return BALIK[id].yer[b] * (n ? 1 + u * 0.012 : 1) * nk.ag[n] * ym.f(id, n) * (n > 1 ? tn : n ? (1 + tn) / 2 : 1) * (sicak ? [0.75, 1.3, 1.8, 1.8][n] : 1) * (n && suru ? 1.5 : 1) * (n && yagmur ? 1.2 : 1) * (n > 1 && u >= 51 ? 1.25 : 1);
  };
  const cek = () => {
    let t = 0;
    for (const id of l) t += agir(id);
    let r = this.rng.Range(0, t), id = l[0];
    for (const z of l) { id = z; if ((r -= agir(z)) <= 0) break; }
    const [a, z] = BALIK[id].boy, us = Math.max(0.9, 2.5 - u * 0.018 - (suru ? 0.5 : 0) - (ym.iri ?? 0) - (q.n === 2 ? 0.35 : q.n ? 0 : -0.4));
    const cm = Math.round(a + (z - a) * Math.pow(this.rng.Range(0, 1), us));
    return { id, cm, sv: balikSeviye(cm) };
  };
  let k = cek();
  /* Oltanın taşıyamayacağı balık arada bir vurur: neyin eksik olduğunu gösterir */
  for (let i = 0; i < 7 && k.sv > sinir && !this.rng.Chance(0.16); i++) k = cek();
  if (q.oto) for (let i = 0; i < 24 && (k.sv > sinir || balikNadir(k.id) > 1); i++) k = cek();
  return k;
};
/** Vuran balık yemi alır; uzman balıkçının yemi arada bir sağlam çıkar */
W.YemHarca = function (p, q) {
  const y = YEM[q.e];
  if (!y.id || (q.u >= 36 && this.rng.Chance(0.25))) return;
  p.C.RemoveItem(y.id, 1);
  if (!p.C.CountOf(y.id)) this.Toast(p, `${y.ad} bitti`, 0);
};
W.BalikTut = function (p, a, usta, oto) {
  const c = p.C, d = denizYaz(c), L = c.Level, n = balikNadir(a.id), eski = d.f[a.id] ?? [0, 0], rekor = !oto && a.cm > eski[1], u = ustalik(d.x).n;
  const adet = !oto && u >= 21 && n < 2 && this.rng.Chance(0.08) ? 2 : 1;
  d.f[a.id] = [eski[0] + adet, oto ? eski[1] || a.cm : Math.max(eski[1], a.cm)];
  d.x += Math.round((6 + 7 * Math.pow(a.sv, 1.55)) * (1 + 0.35 * n) * (usta ? 1.3 : 1) * (eski[0] ? 1 : 2) * (oto ? 0.4 : 1) * yildizKat(d));
  const sonra = ustalik(d.x).n, kg = kiloHesap(a.id, a.cm);
  const e = c.Ek.u;
  if (e) (e[1] = Math.min(1e6, e[1] + adet)), (e[2] = Math.min(999, Math.max(e[2], Math.round(Math.min(99, kg) * 10))));
  this.Ver(p, a.id, adet);
  if (!oto) {
    if (TATLI.includes(a.b) && (c.Ek.y?.[0] & 30) !== 30 && this.rng.Chance(usta ? 0.03 : 0.012)) this.Ver(p, YUMURTA, 1);
    if (!TATLI.includes(a.b) && a.b !== "lav" && this.rng.Chance(0.06)) this.Ver(p, "dn_kereste", this.rng.Int(1, 2));
    if (this.rng.Chance(a.n === 2 ? 0.032 : 0.022)) this.BatikSandik(p, u, a.b);
  }
  /* Kahraman da olta başında yetişir: yaratık kesmeden de seviye atlanır, avdan yavaştır */
  this.GainXp(p, Math.max(oto ? 1 : 6, Math.round(xpTaban(L) * 0.006 * (0.6 + 0.16 * a.sv) * Math.min(1, (8 + u * 1.4) / L) * (oto ? 0.35 : 1))));
  this.YoldasXp?.(p, 2);
  this.SeferAv?.(p, a, kg);
  this.QuestProgress(p, "fish", a.id);
  this.Emit(olay({ T: "bly", S: a.id, N: a.cm, Flag: a.sv, R: (rekor ? 1 : 0) + (adet > 1 ? 2 : 0) + (oto ? 4 : 0), Dur: usta ? 1 : 0, OnlyFor: p.Id }));
  if (sonra > u) {
    this.Emit(olay({ T: "bls", N: sonra, OnlyFor: p.Id }));
    if (rutbe(sonra) > rutbe(u)) this.Ver(p, "yem_parlak", 5 * rutbe(sonra));
  }
  p.Touch();
};
/** Denizin dibinden gelen sandık */
W.BatikSandik = function (p, u, b) {
  const L = p.C.Level, r = this.rng, deniz_ = !TATLI.includes(b) && b !== "lav", l = [deniz_ ? ["dn_civi", r.Int(2, 5)] : ["dark_ore", r.Int(2, 5)], r.Chance(0.5) ? [TOZ, r.Int(1, 3)] : ["yem_parlak", r.Int(2, 4)]];
  if (L >= 10 && r.Chance(0.4)) l.push(["yoldas_ozu", 1]);
  this.Odullendir(p, { altin: Math.round((120 + L * 22 + u * 30) * r.Range(0.8, 1.4)), xp: 0, esya: l });
  this.Toast(p, "Oltana batık bir sandık takıldı", 1);
};
KOMUT.olk = function (p, k) {
  const d = denizYaz(p.C), [t, e, n] = String(k.S).split(",").map(Number), u = ustalik(d.x).n;
  d.ku = [d.tk & (1 << tam(t, 0, 4)) ? tam(t, 0, 4) : 0, u >= (YEM[tam(e, 0, 6)].usta ?? 0) ? tam(e, 0, 6) : 0, u >= (NOKTA[tam(n, 0, 2)].usta ?? 0) ? tam(n, 0, 2) : 1];
  p.Touch();
};
KOMUT.blk = function (p, k) {
  const y = suYeri(this.Zone, p.Pos);
  if (!y || p.Dead) return;
  if (k.N === 4) return E.World.ClearIntent(p), void (p.Yaw = y.yon); // suya döner
  if (k.N === 3 || k.N === 5) {
    if (this.Time < (p.$blk ?? 0)) return;
    const q = kurulum(p.C, y), oto = k.N === 5;
    if (q.red) return this.Emit(olay({ T: "blv", S: "", OnlyFor: p.Id })), this.Fail(p, q.red);
    if (oto) {
      const d = denizYaz(p.C);
      if (q.u < 11 || this.Time < p.CombatUntil) return;
      if (d.ot[0] !== bugunNo()) d.ot = [bugunNo(), 0];
      if (d.ot[1] >= OTO_GUN) return this.Emit(olay({ T: "blv", S: "", OnlyFor: p.Id }));
      d.ot[1]++;
    }
    p.$blk = this.Time + (oto ? OTO_ARA - 1 : 1);
    const a = { ...this.BalikSec(p, y, { ...q, oto }), at: this.Time, b: y.b, n: q.n };
    this.YemHarca(p, q);
    if (oto) return a.sv > q.h.o + (TAKIM[q.t].sv ?? 0) ? this.Emit(olay({ T: "blv", S: "-", OnlyFor: p.Id })) : this.BalikTut(p, a, false, true);
    p.$balik = { ...a, sinir: q.h.o + (TAKIM[q.t].sv ?? 0) };
    p.Touch();
    return this.Emit(olay({ T: "blv", S: a.id, N: a.cm, Flag: a.sv, OnlyFor: p.Id }));
  }
  const a = p.$balik;
  p.$balik = null;
  if (!a || !(k.N === 1 || k.N === 2) || this.Time - a.at > 80) return;
  if (a.sv > a.sinir || this.Time - a.at < 0.4 + a.sv * 0.2) return;
  this.BalikTut(p, a, k.N === 2, false);
};
KOMUT.gvc = (() => {
  const eski = KOMUT.gvc;
  return function (p, k) {
    if (BALIKLAR.reduce((a, id) => a + p.C.CountOf(id), 0) >= 3) return eski.call(this, p, k);
    /* Deniz balığı da tencereye girer: en küçüklerden üç tane */
    const l = BALIK_ID.filter((id) => p.C.CountOf(id) && balikNadir(id) < 2);
    if (l.reduce((a, id) => a + p.C.CountOf(id), 0) < 3) return this.Fail(p, "Güveç için üç balık gerekir.");
    let n = 3;
    for (const id of l) { const al = Math.min(n, p.C.CountOf(id)); if (al) p.C.RemoveItem(id, al); n -= al; }
    this.Ver(p, GUVEC, 1);
  };
})();
/** Olta yükselt */
KOMUT.olt = function (p) {
  const d = denizYaz(p.C), o = OLTA[d.o + 1];
  if (!o) return this.Fail(p, "Oltan en üst seviyede.");
  if (ustalik(d.x).n < o.usta) return this.Fail(p, `${o.usta}. balıkçılık seviyesi gerekiyor.`);
  if (p.C.Gold < o.altin) return this.Fail(p, "Altının yetmiyor.");
  for (const [id, n] of Object.entries(o.mal)) if (p.C.CountOf(id) < n) return this.Fail(p, `${n} ${this.Data.Item(id).Name} gerekiyor.`);
  for (const [id, n] of Object.entries(o.mal)) p.C.RemoveItem(id, n);
  p.C.Gold -= o.altin;
  d.o++;
  p.Touch();
  this.Emit(olay({ T: "olt", N: d.o, OnlyFor: p.Id }));
};
/** Bütün balıkları sat (S: yalnız bu tür) */
KOMUT.bls = function (p, k) {
  let t = 0, n = 0;
  for (const id of BALIK_ID) {
    if (k.S && k.S !== id) continue;
    const a = p.C.CountOf(id);
    if (!a) continue;
    if (!k.S && (balikNadir(id) > 1 || id === "altin_koi") && !(k.N & 1)) continue; // değerli balık toplu satışta elde kalır
    t += Math.round(a * this.Data.Item(id).SellPrice * yildizKat(denizHal(p.C)));
    n += a;
    p.C.RemoveItem(id, a);
  }
  if (!n) return;
  p.C.Gold = E.World.AddGold(p.C.Gold, t);
  this.Emit(olay({ T: "gold", N: t, Flag: 9, OnlyFor: p.Id }));
  this.Toast(p, `${n} balık sattın`, 1);
  p.Touch();
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "blv" || t === "bly" || t === "bls" || t === "olt");

/* ---------- Elde olta, suda misina ---------- */
const eksen = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
const oltaTak = (v) => {
  if (v.$kamis) return v.$kamis;
  const k = v.gameObject.$o, el = k.getObjectByName("handR"), pr = k.getObjectByName("propR"), pl = k.getObjectByName("propL");
  if (!el || !pr) return null;
  const n = assets.spawn("olta_el", oyun().transform), o = n.$o ?? n.gameObject.$o, kap = new T.Object3D();
  o.parent?.remove(o);
  o.position.set(0, 0, 0);
  o.quaternion.copy(eksen);
  kap.add(o);
  el.add(kap);
  return (v.$kamis = { n, kap, o, pr, pl, uc: new T.Vector3() });
};
export const oltaCikar = (v) => {
  const k = v.$kamis;
  v.$olta = null;
  if (!k) return;
  k.kap.removeFromParent();
  k.pr.scale.setScalar(1);
  k.pl?.scale.setScalar(1);
  U.Object.Destroy(k.n.gameObject ?? k.n);
  v.$kamis = null;
};
/** Oltayı ele yerleştirir, ucunun dünya yerini verir (three) */
const oltaKare = (v) => {
  const k = oltaTak(v);
  if (!k) return null;
  k.kap.position.copy(k.pr.position);
  k.kap.quaternion.copy(k.pr.quaternion);
  k.pr.scale.setScalar(0.001);
  k.pl?.scale.setScalar(0.001);
  k.o.updateWorldMatrix(true, false);
  return k.uc.set(0, 0.44, 2.62).applyMatrix4(k.o.matrixWorld);
};
/* Misinalar: hepsi tek ağda, kameraya dönük ince şerit */
const Ip = { m: null, n: 0 };
const EN = 28, DIS = 9;
const ipKur = () => {
  const g = new T.BufferGeometry(), I = [];
  g.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(EN * (DIS + 1) * 6), 3));
  for (let i = 0; i < EN; i++) for (let j = 0; j < DIS; j++) { const a = (i * (DIS + 1) + j) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setIndex(I);
  Ip.m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xe9eef0, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false }));
  Ip.m.frustumCulled = false;
  Ip.m.renderOrder = 4;
  R.scene.add(Ip.m);
};
const kp = new T.Vector3(), sg = new T.Vector3(), yn = new T.Vector3();
const ipCiz = (a, b, sark) => {
  if (Ip.n >= EN) return;
  const cam = R.kamera?.() ?? R.camera, P = Ip.m.geometry.attributes.position, o = Ip.n++ * (DIS + 1) * 2;
  if (cam?.isCamera) cam.getWorldPosition(kp);
  sg.subVectors(b, a);
  for (let j = 0; j <= DIS; j++) {
    const t = j / DIS, x = a.x + sg.x * t, y = a.y + sg.y * t - sark * 4 * t * (1 - t), z = a.z + sg.z * t, u = Math.hypot(kp.x - x, kp.y - y, kp.z - z);
    yn.set(kp.x - x, kp.y - y, kp.z - z).cross(sg).normalize().multiplyScalar(Math.max(0.0035, u * 0.00085));
    P.setXYZ(o + j * 2, x - yn.x, y - yn.y, z - yn.z);
    P.setXYZ(o + j * 2 + 1, x + yn.x, y + yn.y, z + yn.z);
  }
};
const manKur = () => {
  const g = new T.SphereGeometry(0.085, 12, 9), c = [], p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); c.push(...(y > 0.012 ? [0.75, 0.06, 0.04] : y > -0.012 ? [0.06, 0.05, 0.05] : [0.92, 0.9, 0.84])); }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  g.scale(0.8, 1.35, 0.8);
  const m = new T.InstancedMesh(g, new T.MeshLambertMaterial({ vertexColors: true }), EN);
  m.frustumCulled = false;
  R.scene.add(m);
  return m;
};
let mantar = null;
const mat = new T.Matrix4();
/* ---------- Suyun üstü: nokta halkaları, kaynayan su, balığın gölgesi, sudan sıçrayan balık ---------- */
const Su = { kap: null, zip: null, doku: new Map() };
const suKur = () => {
  const yat = (g) => g.rotateX(-Math.PI / 2), duz = (renk, op) => new T.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }), kap = (Su.kap = new T.Group());
  const h1 = yat(new T.RingGeometry(0.46, 0.525, 44)), h2 = yat(new T.RingGeometry(0.17, 0.2, 30));
  Su.halka = [0, 1, 2].map(() => { const m = duz(0xffdf9a, 0.8), g = new T.Group(); g.add(new T.Mesh(h1, m), new T.Mesh(h2, m)); g.$m = m; kap.add(g); return g; });
  Su.kab = new T.InstancedMesh(yat(new T.RingGeometry(0.05, 0.078, 14)), duz(0xf4fcff, 0.75), 26);
  const s = new T.Shape();
  s.moveTo(0.5, 0); s.bezierCurveTo(0.4, 0.11, 0.12, 0.16, -0.18, 0.06); s.lineTo(-0.33, 0.025); s.lineTo(-0.5, 0.15); s.lineTo(-0.44, 0); s.lineTo(-0.5, -0.15); s.lineTo(-0.33, -0.025); s.lineTo(-0.18, -0.06); s.bezierCurveTo(0.12, -0.16, 0.4, -0.11, 0.5, 0);
  Su.golge = new T.Mesh(yat(new T.ShapeGeometry(s, 10)), duz(0x03151d, 0));
  Su.balik = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false }));
  Su.balik.visible = false;
  for (const m of [Su.kab, Su.golge, Su.balik]) (m.frustumCulled = false), (m.renderOrder = 4), kap.add(m);
  R.scene.add(kap);
};
const NOKTA_ACI = [[-0.3, -0.12, -0.17], [-0.3, 0.02, 0.27]]; // açık su, gölet
/** Üç noktanın yeri (three): kıyı, açık, derin */
const noktalar = (p, y) => NOKTA.map((_, i) => {
  const a = (y.yon * Math.PI) / 180 + (y.r ? NOKTA_ACI[1][i] : NOKTA_ACI[0][i] * (y.yon === 90 ? 1 : -1)), u = y.r ? [Math.max(1.5, y.u - y.r * 0.42), y.u, y.u + y.r * 0.42][i] : y.gemi?.otur ? [3, 5, 7.6][i] : [4.4, 7.2, 10.4][i];
  return { x: -(p.X + Math.sin(a) * u), z: p.Z + Math.cos(a) * u, sicak: kaynayan(y.k, simdi()) === i };
});
const suCiz = (dt, b) => {
  const n = U.Time.time, z = Su.zip;
  if (!b?.nok && !z) { if (Su.kap) Su.kap.visible = false; return; }
  if (!Su.kap) suKur();
  Su.kap.visible = true;
  const su = b?.nok ? b.su() : 0, yuk = (q) => (b.dalga ? b.dalga(-q.x, q.z) + 0.05 : su);
  Su.halka.forEach((g, i) => {
    const q = b?.nok?.[i], on = b?.n === i;
    if (!(g.visible = !!q && !!b.hazir && !b.kapaliNokta?.(i))) return;
    g.position.set(q.x, yuk(q) + 0.06, q.z);
    g.scale.setScalar(on ? 1.12 + 0.08 * Math.sin(n * 4.2) : 0.78);
    g.$m.opacity = on ? 0.95 : 0.4;
    g.$m.color.setHex(q.sicak ? 0xffab4a : on ? 0xffe6a8 : 0xdfeaee);
  });
  const si = b?.nok ? b.nok.findIndex((q) => q.sicak) : -1, kb = Su.kab;
  if ((kb.visible = si >= 0 && (b.hazir ? !b.kapaliNokta?.(si) : b.n === si))) {
    const q = b.nok[si], hq = yuk(q);
    for (let i = 0; i < 26; i++) {
      const f = (i * 0.618 + n * (0.55 + (i % 5) * 0.09)) % 1, a = i * 2.4 + Math.floor(i * 0.618 + n * (0.55 + (i % 5) * 0.09)) * 1.7, r = 0.62 * Math.sqrt(((i * 0.37) % 1) + 0.02), o = Math.sin(f * 3.1416) * (0.7 + (i % 3) * 0.45);
      kb.setMatrixAt(i, mat.makeScale(o, 1, o).setPosition(q.x + Math.cos(a) * r, hq + 0.05, q.z + Math.sin(a) * r));
    }
    kb.instanceMatrix.needsUpdate = true;
  }
  /* Gölge şamandıranın çevresinde döner, sonra yaklaşır */
  const g = Su.golge, m = g.material;
  if (b?.samandira && b.gol) {
    const o = b.gol, q = b.yer, cek = b.faz === "cek", vur = b.faz === "vur" || b.faz === "bak", bek = b.faz === "bekle";
    let hx = o.x, hz = o.z, op = 0, hiz = 5;
    if (bek) {
      const kal = Math.max(0, b.vur - U.Time.unscaledTime), w = n * 0.8 + o.f, r = b.on ? 0.42 * Math.min(1, kal) : 0.75 + 1.1 * Math.min(1, kal / 4);
      (hx = q.x + Math.cos(w) * r), (hz = q.z + Math.sin(w) * r), (op = Math.min(0.56, (n - o.t) * 0.4)), (hiz = b.on ? 6 : 3.2);
    } else if (vur || cek) (hx = q.x + (cek ? Math.sin(n * 2.3) * 0.12 : 0)), (hz = q.z), (op = 0.62), (hiz = 14);
    else if (b.faz === "son") (hx = o.x + Math.cos(o.a) * 6), (hz = o.z + Math.sin(o.a) * 6), (hiz = 1.2);
    const vx = hx - o.x, vz = hz - o.z, u = Math.hypot(vx, vz), e = 1 - Math.exp(-hiz * dt);
    (o.x += vx * e), (o.z += vz * e);
    if (u > 0.02) { const y_ = cek ? Math.atan2(q.z - b.p0.Z, q.x + b.p0.X) + (b.guclu ? 0 : 3.1416) + Math.sin(n * 9) * 0.25 : Math.atan2(vz, vx); o.a += Math.atan2(Math.sin(y_ - o.a), Math.cos(y_ - o.a)) * (1 - Math.exp(-7 * dt)); }
    o.op += (op - o.op) * (1 - Math.exp(-(b.faz === "tuttu" ? 20 : 5) * dt));
    const L = b.b ? Math.max(0.45, Math.min(2.8, (b.b.cm / 100) * 1.05)) : 0.9;
    o.L += (L - o.L) * (1 - Math.exp(-6 * dt));
    g.visible = o.op > 0.01;
    m.opacity = o.op;
    m.color.setHex(b.lav ? 0x160200 : 0x03151d);
    g.position.set(o.x, yuk(o) + 0.035, o.z);
    g.rotation.y = -o.a;
    g.scale.set(o.L, 1, o.L * (1 + 0.12 * Math.sin(n * 11)));
  } else g.visible = false;
  /* Tutulan balık kahramana sıçrar */
  const s = Su.balik;
  if (z) {
    const u = (U.Time.unscaledTime - z.t) / 0.72;
    if (u >= 1) (Su.zip = null), (s.visible = false);
    else {
      s.visible = true;
      s.position.set(z.a.x + (z.b.x - z.a.x) * u, z.a.y + (z.b.y - z.a.y) * u + Math.sin(u * 3.1416) * 1.35, z.a.z + (z.b.z - z.a.z) * u);
      s.scale.setScalar(z.s * (1 - 0.35 * u * u));
      s.material.rotation = 0.5 - 1.5 * u;
      s.material.opacity = Math.min(1, (1 - u) * 5);
    }
  }
};
const zipla = (k, id, cm) => {
  const v = k.v, url = assets.urls["UI/Icons/" + id];
  if (!url || !v || U.$dead(v)) return;
  if (!Su.kap) suKur();
  let d = Su.doku.get(id);
  if (!d) (d = new T.TextureLoader().load(url)), (d.colorSpace = T.SRGBColorSpace), Su.doku.set(id, d);
  Su.balik.material.map = d;
  Su.balik.material.needsUpdate = true;
  const p = v.transform.position;
  Su.zip = { t: U.Time.unscaledTime, a: k.yer.clone(), b: new T.Vector3(-p.x, p.y + 1.15, p.z), s: Math.max(0.6, Math.min(2.4, (cm / 100) * 1.3)) };
};
/** Öteki balıkçılar: { v: görünüm, yon, y: su, u: uzaklık } listesi her kare verilir */
export const balikcilar = { l: [] };
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const b0 = oyun().Hud?.$balik, b = b0?.samandira ? b0 : null, ben = b && this.Find(this.session.Latest.SelfId), L = balikcilar.l;
  suCiz(dt, b0);
  for (const v of this.$oltali ?? []) if (v !== ben && !L.some((q) => q.v === v)) oltaCikar(v);
  this.$oltali = [];
  if (!b && !L.length) {
    if (Ip.m?.visible) (Ip.m.visible = false), (mantar.visible = false);
    return;
  }
  if (!Ip.m) ipKur(), (mantar = manKur());
  Ip.m.visible = mantar.visible = true;
  Ip.n = 0;
  let k = 0;
  const n = U.Time.time;
  if (ben && !U.$dead(ben)) {
    ben.$olta ??= {};
    this.$oltali.push(ben);
    const uc = oltaKare(ben);
    if (uc) {
      const s = b.samandira(n, uc);
      ipCiz(uc, s, b.gerginlik);
      if (b.gor) mantar.setMatrixAt(k++, mat.makeTranslation(s.x, s.y, s.z));
    }
  }
  for (const q of L) {
    if (U.$dead(q.v)) continue;
    q.v.$olta ??= {};
    this.$oltali.push(q.v);
    const uc = oltaKare(q.v);
    if (!uc) continue;
    const a = (q.yon * Math.PI) / 180, x = uc.x - Math.sin(a) * q.u, z = uc.z + Math.cos(a) * q.u, y = q.y(-x, z) + 0.05 + 0.03 * Math.sin(n * 2 + x);
    ipCiz(uc, sg.clone().set(x, y, z), 0.5);
    if (k < EN) mantar.setMatrixAt(k++, mat.makeTranslation(x, y, z));
  }
  const P = Ip.m.geometry;
  P.setDrawRange(0, Ip.n * DIS * 6);
  P.attributes.position.needsUpdate = true;
  mantar.count = k;
  mantar.instanceMatrix.needsUpdate = true;
});
yontem(E.WorldRenderer, "Park", (eski, v) => (!U.$dead(v) && v.$kamis && oltaCikar(v), eski(v)));
yontem(E.WorldRenderer, "End", function (eski) {
  for (const v of this.$oltali ?? []) if (!U.$dead(v)) oltaCikar(v);
  this.$oltali = [];
  balikcilar.l = [];
  if (Ip.m) (Ip.m.visible = false), (mantar.visible = false);
  if (Su.kap) (Su.kap.visible = false), (Su.zip = null);
  eski();
});

/** Güvertede düşman varken olta toplanır */
const baskin = () => !!deniz.dev || (!!deniz.korsan && !deniz.korsan.git);
/* ---------- Ekran: çek düğmesi, gerginlik halkası, balığın uzaklığı ---------- */
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const PH = E.Hud.prototype;
PH.$oltaAt = function () {
  const o = oyun(), s = o.Session, y = s && suYeri(s.Data.Zone, s.SelfPos);
  if (this.$balik || !y || s.Latest.InCombat || s.Latest.Dead || (y.gemi && baskin())) return;
  o.StopRoute();
  this.$oltaHazirla(y);
};
/** Olta, yem ve nokta seçimi; son seçilen hatırlanır */
PH.$oltaHazirla = function (y) {
  const o = oyun(), s = o.Session, kutu = el("div", "oh"), p0 = s.SelfPos.$c(), q0 = kurulum(s.Self, y), k = { hazir: true, faz: "hazir", p0, nok: noktalar(p0, y), su: () => y.y(), dalga: y.h, yer: new T.Vector3(), n: q0.n ?? 1, ku: [q0.t ?? 0, q0.e ?? 0, q0.n ?? 1], yazi: "" };
  const yolla = () => s.Request("olk", 0, 0, k.ku.join()), yerKoy = () => { const q = k.nok[k.n]; k.yer.set(q.x, k.su(), q.z); };
  k.kapaliNokta = (i) => ustalik(denizHal(s.Self).x).n < (NOKTA[i].usta ?? 0);
  k.kapat = () => { kutu.remove(); this.root.el.classList.remove("oltada", "olhazir"); if (this.$balik === k) this.$balik = null; };
  const ciz = () => {
    const c = s.Self, h = denizHal(c), u = ustalik(h.x).n, a = AVLAK[y.b], kap = el("button", "oh-x", "✕");
    kap.type = "button";
    kap.addEventListener("click", k.kapat);
    k.imza = [u, c.Gold, ...YEM.map((e) => (e.id ? c.CountOf(e.id) : 0)), h.tk].join();
    kutu.replaceChildren(el("div", "oh-bas", el("b", "", a.ad), el("span", "", `Balıkçılık ${u} · ${RUTBE[rutbe(u)][1]}`), kap));
    if (a.sv > u) return void kutu.append(el("p", "oh-kapali", `Bu su ${a.sv}. balıkçılık seviyesinde açılır. ${AVLAK.gol.ad} ve ${AVLAK.liman.ad} her seviyeye açıktır.`));
    const sira = (ad, l) => { const d = el("div", "oh-sira"); for (const x of l) d.append(x); kutu.append(el("div", "oh-satir", el("em", "", ad), d)); };
    const cip = (i, j, ad, ek, ikon, kapali) => {
      const b = el("button", "oh-c" + (k.ku[i] === j ? " on" : "") + (kapali ? " kapali" : ""), ...(ikon ? [Icon(ikon, "oh-i").el] : []), el("span", "", ad), ...(ek !== "" ? [el("small", "", ek)] : []));
      b.type = "button";
      return b;
    };
    const sec = (i, j, yazi) => () => { k.ku[i] = j; if (i === 2) (k.n = j), yerKoy(); k.yazi = yazi; o.sound?.Play("click", 0.5); yolla(); ciz(); };
    const tk = TAKIM.map((x, i) => [x, i]).filter(([, i]) => h.tk & (1 << i));
    if (tk.length > 1) sira("Takım", tk.map(([x, i]) => { const b = cip(0, i, x.ad, ""); b.addEventListener("click", sec(0, i, x.yazi)); return b; }));
    sira("Yem", YEM.map((x, i) => [x, i]).filter(([x, i]) => yemUygun(i, y.b) && u >= (x.usta ?? 0)).map(([x, i]) => {
      const n = x.id ? c.CountOf(x.id) : 1, b = cip(1, i, x.ad, x.id ? (n ? "×" + n : x.fiyat ? `10 al · ${x.fiyat * 10}` : "yok") : "", x.id ?? "azik", !n && !x.fiyat);
      b.addEventListener("click", n ? sec(1, i, x.yazi) : x.fiyat ? () => { k.ku[1] = i; k.yazi = x.yazi; s.Request("urt", 0, 1, x.id); yolla(); } : () => { k.yazi = `${x.yazi}. Balıkçılık penceresinde yaparsın`; ciz(); });
      return b;
    }));
    sira("Nokta", NOKTA.map((x, i) => {
      const ac = u >= (x.usta ?? 0), b = cip(2, i, x.ad, ac ? (k.nok[i].sicak ? "kaynıyor" : "") : `Sv ${x.usta}`, null, !ac);
      if (k.nok[i].sicak && ac) b.classList.add("sicak");
      b.addEventListener("click", ac ? sec(2, i, k.nok[i].sicak ? "Su burada kaynıyor: balık çabuk vurur, nadiri çok" : x.yazi) : () => { k.yazi = `Derin nokta ${x.usta}. balıkçılık seviyesinde açılır`; ciz(); });
      return b;
    }));
    const q = kurulum(c, y), at = el("button", "btn primary", "Oltayı at"), alt = el("div", "oh-alt");
    kutu.append(el("p", "oh-yazi", q.red ?? (k.yazi || YEM[k.ku[1]].yazi)));
    at.type = "button";
    at.disabled = !!q.red;
    at.addEventListener("click", () => { if (kurulum(s.Self, y).red) return; k.kapat(); this.$oltaBasla(y, k.ku, false); });
    const pen = el("button", "btn", "Balıkçılık");
    pen.type = "button";
    pen.addEventListener("click", () => { k.kapat(); const P = o.Panels; P.$bkSekme = "yem"; P.Begin("balikcilik"); });
    alt.append(pen);
    if (u >= 11) {
      const kal = Math.max(0, OTO_GUN - (h.ot[0] === bugunNo() ? h.ot[1] : 0)), b = el("button", "btn", el("span", "", "Kendiliğinden"), el("small", "", kal ? `${kal} balık` : "yarın yine"));
      b.type = "button";
      b.disabled = !!q.red || !kal;
      b.addEventListener("click", () => { k.kapat(); this.$oltaBasla(y, k.ku, true); });
      alt.append(b);
    }
    alt.append(at);
    kutu.append(alt);
  };
  k.kare = (n, ses) => {
    if (E.Vec2.Distance(ses.SelfPos, p0) > 0.9 || ses.Latest.Dead || ses.Latest.InCombat || o.Panels.Open || (y.gemi && baskin())) return k.kapat();
    if (n > (k.yok ?? 0)) { k.yok = n + 0.5; const c = ses.Self, h = denizHal(c); if (k.imza !== [ustalik(h.x).n, c.Gold, ...YEM.map((e) => (e.id ? c.CountOf(e.id) : 0)), h.tk].join()) ciz(); }
  };
  for (const ad of ["pointerdown", "touchstart"]) kutu.addEventListener(ad, (e) => e.stopPropagation());
  k.bas = () => kutu.querySelector(".btn.primary")?.click(); // boşluk tuşu
  yerKoy();
  ciz();
  this.root.el.append(kutu);
  this.root.el.classList.add("oltada", "olhazir");
  this.$balik = k;
  s.Request("blk", 0, 4, "");
  if (o.rig) (o.rig.$don = { yaw: y.yon + (y.yon === 90 ? -15 : 15), t: U.Time.unscaledTime + 1.2 });
};
PH.$oltaBasla = function (y, ku, oto) {
  const o = oyun(), s = o.Session;
  if (this.$balik || !s || s.Latest.InCombat || s.Latest.Dead) return;
  const d = denizHal(s.Self), kutu = el("div", "ol" + (oto ? " oto" : "")), yazi = el("p", "ol-yazi"), cek = el("button", "ol-cek"), topla = el("button", "ol-topla", "Oltayı topla"), degis = el("button", "ol-topla degis", "Değiştir"), bar = el("div", "ol-mesafe", el("i"), el("b")), halka = el("span", "ol-halka"), nisan = el("span", "ol-nisan");
  cek.type = topla.type = degis.type = "button";
  cek.append(nisan, halka, Icon("olta", "ol-ikon").el);
  kutu.append(el("div", "ol-ust", yazi, bar), cek, topla, degis);
  this.root.el.append(kutu);
  this.root.el.classList.add("oltada");
  const a = (y.yon * Math.PI) / 180, an = () => U.Time.unscaledTime, p0 = s.SelfPos.$c(), nok = noktalar(p0, y), tk = TAKIM[ku[0]], nk = NOKTA[ku[2]], sinir = d.o + (tk.sv ?? 0);
  s.Request("blk", 0, 4, "");
  const k = { faz: "at", t: an(), basili: false, gerilim: 0, yol: 1, gor: false, gerginlik: 0.7, hiz: 0, h: { x: nok[ku[2]].x, z: nok[ku[2]].z }, uc: new T.Vector3(), yer: new T.Vector3(), p0, nok, n: ku[2], su: () => y.y(), dalga: y.h, lav: y.b === "lav", gol: { x: nok[ku[2]].x + 2, z: nok[ku[2]].z + 1, a: 0, f: Math.random() * 6, t: 0, op: 0, L: 0.9 } };
  const v = o.world.Find(s.Latest.SelfId);
  if (v) (v.$olta = { at: true }), (k.v = v);
  const faz = (f) => ((k.faz = f), (k.t = an()), (kutu.dataset.faz = f));
  const bekle = () => {
    const sr = y.b !== "gol" && y.b !== "liman" && deniz.suru && Math.sign(p0.X - DENIZ.x || 1) === Math.sign(deniz.suru.x);
    const q = kurulum(s.Self, y), sicak = kaynayan(y.k, simdi()) === ku[2], h = denizHal(s.Self), kal = OTO_GUN - (h.ot[0] === bugunNo() ? h.ot[1] : 0);
    if (q.red) return void (this.Toast(q.red, false), k.kapat());
    nok.forEach((z, i) => (z.sicak = kaynayan(y.k, simdi()) === i));
    faz("bekle");
    Object.assign(k.gol, { t: U.Time.time, f: Math.random() * 6, x: k.h.x + (Math.random() - 0.5) * 5, z: k.h.z + 1 + Math.random() * 2, op: 0 });
    k.b = null;
    if (oto) return (k.vur = an() + OTO_ARA + Math.random() * 2.2), void (yazi.textContent = `Kendiliğinden, bugün ${kal} balık daha`);
    k.vur = an() + (1.8 + Math.random() * 4.6) * (sr ? 0.42 : 1) * (1 - 0.006 * Math.min(40, q.u)) * (tk.bek ?? 1) * (YEM[q.e].bek ?? 1) * nk.bek * (sicak ? 0.8 : 1);
    yazi.textContent = sr ? "Sürünün üstündesin" : sicak ? "Su kaynıyor, gözünü ayırma" : q.e !== ku[1] ? `${YEM[ku[1]].ad} bitti, ekmekle devam` : "Şamandırayı izle";
  };
  k.kapat = () => {
    kutu.remove();
    this.root.el.classList.remove("oltada");
    this.$balik = null;
    if (k.v && !U.$dead(k.v)) oltaCikar(k.v);
    if (k.faz === "cek") s.Request("blk", 0, 0, "");
  };
  /** Şamandıranın yeri (three) */
  k.samandira = (n, uc) => {
    k.uc.copy(uc);
    const t = an() - k.t, su = y.y(), q = k.yer;
    if (k.faz === "at") {
      const u = Math.max(0, Math.min(1, (t - 0.5) / 0.55));
      k.gor = t > 0.45;
      k.gerginlik = 0.2 + 0.5 * u;
      return q.set(uc.x + (k.h.x - uc.x) * u, uc.y + (su - uc.y) * u * u + Math.sin(u * 3.14) * 1.5, uc.z + (k.h.z - uc.z) * u);
    }
    const cek = k.faz === "cek", yk = cek ? 0.32 + 0.68 * Math.max(0, k.yol) : 1, sal = cek ? Math.sin(n * 2.3) * 0.9 * Math.min(1, k.yol + 0.2) : 0;
    k.gerginlik += ((cek ? 0.03 + 0.25 * (1 - Math.min(1, k.gerilim * 2)) : k.faz === "vur" ? 0.12 : 0.55) - k.gerginlik) * 0.2;
    const dy = k.faz === "vur" ? -0.22 + 0.1 * Math.sin(n * 24) : cek ? -0.1 + 0.05 * Math.sin(n * 17) : 0.03 + 0.03 * Math.sin(n * 2.1) + (k.on && Math.sin(n * 13) > 0.6 ? -0.05 : 0);
    return q.set(-p0.X + (k.h.x + p0.X) * yk + Math.cos(a) * sal, su + dy, p0.Z + (k.h.z - p0.Z) * yk + Math.sin(a) * sal);
  };
  const sicrat = (g = 1) => o.fx?.Sparks(new U.Vector3(-k.yer.x, y.y() + 0.12, k.yer.z), new U.Color(0.8, 0.92, 1), Math.round(7 * g), 1.7 * g);
  k.kare = (n, ses) => {
    if (E.Vec2.Distance(ses.SelfPos, p0) > 0.9 || ses.Latest.Dead || ses.Latest.InCombat || (o.Panels.Open && k.faz !== "cek")) return k.kapat();
    const dt = Math.min(0.1, n - (k.son ?? n)), t = n - k.t;
    k.son = n;
    if (k.v) {
      if (U.$dead(k.v)) k.v = null;
      else if (k.v.$olta) k.v.$olta.cek = k.faz === "cek" && k.basili;
    }
    if (k.faz === "at") {
      if (t > 1.05) sicrat(0.7), o.sound?.Play("ice", 0.35, 0, 0.7), bekle();
    } else if (k.faz === "bekle") {
      k.on = k.vur - n < 1.1;
      if (n > k.vur && oto) (k.on = false), faz("bak"), sicrat(1.2), s.Request("blk", 0, 5, "");
      else if (n > k.vur) {
        faz("vur");
        yazi.textContent = "Vurdu! Çek!";
        sicrat(1.2);
        o.sound?.Play("ice", 0.75, 0, 1.4);
        try { navigator.vibrate?.(45); } catch {}
      }
    } else if (k.faz === "vur" && t > 1.5) k.bitir("Kaçtı");
    else if (k.faz === "bak" && t > 1.6) k.bitir(oto ? "" : "Kaçtı");
    else if (k.faz === "cek") {
      const b = k.b, fark = b.sv - sinir, nd = balikNadir(b.id); // olta ne kadar fazlaysa o kadar kolay; nadir balık daha sık direnir
      if (n > k.donum) {
        k.guclu = !k.guclu;
        k.donum = n + (k.guclu ? 0.55 + Math.random() * (0.35 + 0.09 * b.sv) : (0.9 + Math.random() * 1.5) * (1 - 0.13 * nd));
        if (k.guclu) sicrat(0.8 + 0.12 * b.sv), o.sound?.Play("ice", 0.4, 0, 0.9);
        kutu.classList.toggle("guclu", k.guclu);
        yazi.textContent = k.guclu ? "Direniyor, bırak!" : "Yoruldu, çek!";
      }
      const asil = (0.3 + 0.045 * b.sv) * (1 + 0.09 * fark) * (k.guclu ? 2.5 : 1) * (tk.ger ?? 1);
      k.gerilim = Math.max(0, k.gerilim + (k.basili ? asil : -0.95) * dt);
      k.yol += (k.basili ? (-(k.guclu ? 0.02 : 1) * (tk.cek ?? 1)) / (1.7 + 0.72 * b.sv) : (k.guclu ? 0.13 : 0.05) * (0.6 + 0.08 * b.sv)) * dt;
      if (k.gerilim > 0.5 && k.gerilim < 0.9) k.iyi += dt;
      k.top += dt;
      halka.style.setProperty("--g", Math.min(1, k.gerilim).toFixed(3));
      kutu.classList.toggle("gergin", k.gerilim > 0.82);
      bar.firstChild.style.width = Math.max(0, Math.min(1, 1 - k.yol)) * 100 + "%";
      if (k.gerilim >= 1) return k.bitir("Misina koptu");
      if (k.yol > 1.3) return k.bitir("Oltadan kurtuldu");
      if (k.yol <= 0) {
        s.Request("blk", 0, k.iyi / Math.max(0.1, k.top) > 0.42 ? 2 : 1, "");
        sicrat(1.6);
        faz("tuttu");
        yazi.textContent = "";
      }
    } else if ((k.faz === "son" && t > 1.5) || (k.faz === "tuttu" && t > 0.9 && !(kart.acik && n < kart.son))) {
      faz("at");
      yazi.textContent = "";
      kutu.classList.remove("guclu", "gergin");
      if (k.v?.$olta) k.v.$olta.at = true;
    }
  };
  /** Sunucu balığı seçti */
  k.vurdu = (id, cm, sv) => {
    if (k.faz !== "bak") return;
    if (!id) return k.kapat();
    if (id === "-") return k.bitir("Kaçtı");
    k.b = { id, cm, sv };
    if (sv > sinir) {
      sicrat(2);
      o.sound?.Play("break", 0.6, 0, 1.3);
      return k.bitir(`Çok büyüktü, misina dayanmadı. Sv ${sv} balık, Sv ${sv} olta ister`, 2.9);
    }
    Object.assign(k, { gerilim: k.tam ? 0.05 : 0.25, yol: k.tam ? 0.78 : 1, iyi: 0, top: 0, guclu: false, donum: an() + 0.8 + Math.random() });
    faz("cek");
    bar.lastChild.textContent = `Sv ${sv}`;
    yazi.textContent = k.tam ? "Kusursuz vuruş, yarı yola geldi" : "Basılı tut, gerilince bırak";
  };
  /** Sunucu balığı verdi */
  k.tutuldu = (id, cm) => {
    if (oto && k.faz === "bak") (k.b = { id, cm, sv: 1 }), sicrat(1.5), faz("tuttu"), (yazi.textContent = `${BALIK[id].ad} · ${boyYaz(cm)}`);
    zipla(k, id, cm);
  };
  k.bitir = (soz, sure = 1.5) => {
    s.Request("blk", 0, 0, "");
    faz("son");
    k.t += sure - 1.5;
    k.basili = false;
    yazi.textContent = soz;
    kutu.classList.remove("guclu", "gergin");
  };
  k.bas = () => {
    if (k.faz === "bekle") return k.on ? k.bitir("Erken çektin") : undefined;
    if (k.faz === "vur") { const t = an() - k.t; k.tam = t > 0.52 && t < 0.82; if (k.tam) sicrat(2.2); faz("bak"), s.Request("blk", 0, 3, ""); }
    k.basili = true;
  };
  const birak = () => (k.basili = false);
  cek.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); try { cek.setPointerCapture(e.pointerId); } catch {} k.bas(); });
  for (const ad of ["pointerup", "pointercancel", "lostpointercapture"]) cek.addEventListener(ad, birak);
  for (const [b, is] of [[topla, () => k.kapat()], [degis, () => (k.kapat(), this.$oltaHazirla(y))]]) b.addEventListener("pointerdown", (e) => e.stopPropagation()), b.addEventListener("click", (e) => (e.stopPropagation(), is()));
  kutu.dataset.faz = "at";
  this.$balik = k;
  /* Kamera suya döner */
  if (o.rig) (o.rig.$don = { yaw: y.yon + (y.yon === 90 ? -15 : 15), t: an() + 1.2 });
};
yontem(E.CameraRig, "Follow", function (eski, t, zone, hareket, dt) {
  if (this.$don) {
    if (U.Time.unscaledTime > this.$don.t) this.$don = null;
    else this.yaw += U.Mathf.DeltaAngle(this.yaw, this.$don.yaw) * (1 - Math.exp(-6 * dt));
  }
  /* Balık tutarken kadraj kahramanla şamandıranın arasına kayar: ikisi de görünür */
  const k = oyun()?.Hud?.$balik;
  if (k?.yer) this.$sam = k.yer;
  this.$oltada = U.Mathf.Lerp(this.$oltada ?? 0, k ? 1 : 0, 1 - Math.exp(-3.4 * dt));
  if (this.$oltada > 0.01 && this.$sam) {
    const b = this.$oltada * Math.min(0.42, 3 / Math.max(1, Math.hypot(-this.$sam.x - t.x, this.$sam.z - t.z)));
    this.$oltaH = U.Mathf.Lerp(this.$oltaH ?? 0, k?.hazir ? 1 : 0, 1 - Math.exp(-5 * dt)); // seçim kutusu altta dururken su yukarı kayar
    t = new U.Vector3(t.x + (-this.$sam.x - t.x) * b, t.y + 0.1 * this.$oltada - 1.7 * this.$oltaH * this.$oltada, t.z + (this.$sam.z - t.z) * b);
    const p = this.pitch;
    this.pitch = U.Mathf.Lerp(p, Math.max(p, 21 + 11 * this.$oltaH), this.$oltada);
    eski(t, zone, hareket, dt);
    this.pitch = p;
    return;
  }
  eski(t, zone, hareket, dt);
});
/* Boşluk tuşu ile de çekilir */
const boslukta = () => { const h = oyun()?.Hud?.$balik; return h && !oyun().Typing ? h : null; };
addEventListener("keydown", (e) => { if (e.code === "Space" && !e.repeat) { const h = boslukta(); if (h) e.preventDefault(), e.stopImmediatePropagation(), h.bas(); } }, true);
addEventListener("keyup", (e) => { if (e.code === "Space") { const h = boslukta(); if (h) h.basili = false; } }, true);

yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  /* yasam.js yalnız gölleri bilir; burada bütün sular */
  const olta = this.$y8?.olta;
  if (!olta) return;
  const y = !s.Latest.Dead && !s.Latest.InCombat && !window.eldoria.havada?.(s) && !this.$balik && !oyun().interactKind && suYeri(s.Data.Zone, s.SelfPos);
  Show(olta, !!y && !(y.gemi && baskin()));
});

/** Bu balıkçılık seviyesinde ne açıldı? */
export const yeniAcilan = (n) => {
  const a = Object.values(AVLAK).find((x) => x.sv === n && n > 1), y = YEM.find((x) => x.usta === n && n > 1), t = TAKIM.find((x) => x.usta === n), o = OLTA.find((x) => x?.usta === n), l = [a?.ad, y?.ad, t && t.ad + " takım", o?.ad].filter(Boolean);
  return l.length ? l.join(" ve ") : null;
};
/* ---------- Tutulan balığın kartı ---------- */
const kart = { acik: false };
export const balikKarti = (h, id, cm, sv, rekor, usta, cift) => {
  document.querySelector(".bk")?.remove();
  const b = BALIK[id], k = el("div", "bk n" + balikNadir(id) + (rekor ? " rekor" : ""), el("div", "bk-resim", Icon(id, "bk-ikon").el), el("div", "bk-yazi", el("em", "", `Sv ${sv}${["", " · Nadir", " · Destansı", " · Efsanevi"][balikNadir(id)]}`), el("b", "", b.ad), el("span", "", `${boyYaz(cm)} · ${kiloYaz(kiloHesap(id, cm))}`), ...(rekor || usta || cift ? [el("i", "", cift ? "Çift geldi" : rekor ? "Yeni rekorun" : "Ustaca")] : [])));
  h.root.el.append(k);
  kart.acik = true;
  const sure = balikNadir(id) > 1 ? 3.6 : rekor ? 2.6 : 1.9;
  kart.son = U.Time.unscaledTime + sure;
  const kapat = () => (k.classList.add("git"), (kart.acik = false), setTimeout(() => k.remove(), 260));
  k.addEventListener("pointerdown", (e) => (e.stopPropagation(), kapat()));
  setTimeout(() => k.isConnected && !k.classList.contains("git") && kapat(), sure * 1000);
};
yontem(E.Panels, "Begin", function (eski, ...a) { document.querySelector(".bk")?.remove(); kart.acik = false; return eski(...a); });
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  const h = this.hud;
  if (o.T === "blv") return void h.$balik?.vurdu?.(o.S, o.N, o.Flag);
  if (o.T === "loot" && BALIK[o.S]) { h.Banner = () => {}; try { eski(o); } finally { delete h.Banner; } return; } // balığın kendi kartı var
  if (o.T === "bly") {
    const rekor = !!(o.R & 1), n = balikNadir(o.S);
    h.$balik?.tutuldu?.(o.S, o.N);
    if (o.R & 4) return void this.sound.Play("loot", 0.5, 0, 1.2);
    setTimeout(() => balikKarti(h, o.S, o.N, o.Flag, rekor, !!o.Dur, !!(o.R & 2)), 430);
    return void this.sound.Play(n > 1 ? "levelup" : rekor ? "quest" : "loot", 0.8, 0, 1.1);
  }
  if (o.T === "bls") {
    const r = RUTBE.find(([n]) => n === o.N);
    h.Banner(r && o.N > 1 ? r[1] : "Balıkçılık " + o.N, r && o.N > 1 ? r[2] : yeniAcilan(o.N) ? yeniAcilan(o.N) + " açıldı" : "Suyu daha iyi okuyorsun", r ? 3.6 : 2.4);
    return void this.sound.Play("levelup", 0.8, 0, r ? 0.9 : 1.2);
  }
  if (o.T === "olt") {
    h.Banner(OLTA[o.N].ad, `Artık Sv ${o.N} balığa kadar çekebilirsin`, 3);
    return void this.sound.Play("levelup", 0.9, 0, 1);
  }
  eski(o);
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ol{position:absolute;inset:0;pointer-events:none;z-index:4}
.oltada [data-n="actions"],.oltada .interact{visibility:hidden!important}
.ol-ust{position:absolute;left:50%;top:284px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:7px;width:270px}
.landscape .ol-ust{top:108px}
.interact.olta .interact-icon{width:32px;height:32px;filter:brightness(1.3)}
.ol-yazi{margin:0;min-height:20px;font-size:16px;line-height:20px;color:#fff3d6;text-align:center;text-shadow:0 1px 3px #000,0 0 8px #000a}
.ol[data-faz="vur"] .ol-yazi{font-size:23px;line-height:25px;color:#ffd77a}
.ol.guclu .ol-yazi{color:#ff9a7a}
.ol-mesafe{position:relative;width:190px;height:9px;border:1px solid #8a6a3c;border-radius:2px;background:#0d0a0bcc;opacity:0;transition:opacity .2s}
.ol[data-faz="cek"] .ol-mesafe{opacity:1}
.ol-mesafe i{display:block;height:100%;width:0;background:linear-gradient(180deg,#8fd6ef,#2f7fa6)}
.ol-mesafe b{position:absolute;right:-42px;top:-5px;font-size:14px;color:#ffe2a6;text-shadow:0 1px 2px #000}
.ol-cek{position:absolute;right:26px;bottom:calc(var(--ust, 90px) + 22px);width:112px;height:112px;padding:0;border:0;border-radius:50%;background:none;pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent}
.ol-cek::before{content:"";position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle at 50% 34%,#3c6f86,#10242e 72%);box-shadow:inset 0 0 0 2px #c79a55,0 3px 12px #000b}
.ol-cek:active::before{filter:brightness(1.25)}
.ol-halka{position:absolute;inset:0;border-radius:50%;--g:0;background:conic-gradient(from 210deg,#7ec46a 0,#e7c04c calc(var(--g)*200deg),#e2472e calc(var(--g)*300deg),#0008 0 300deg,#0000 0);-webkit-mask:radial-gradient(circle,#0000 46px,#000 47px);mask:radial-gradient(circle,#0000 46px,#000 47px)}
.ol-ikon{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px}
.ol:not([data-faz="cek"]) .ol-halka{opacity:.35}
.ol[data-faz="vur"] .ol-cek{animation:olVur .32s infinite alternate}
@keyframes olVur{to{transform:scale(1.1);filter:brightness(1.4)}}
.ol.gergin .ol-cek{animation:olTit .09s infinite alternate}
@keyframes olTit{from{transform:translate(-1.5px,1px)}to{transform:translate(1.5px,-1px)}}
.ol-nisan{position:absolute;inset:0;border-radius:50%;border:4px solid #fff2c4;box-shadow:0 0 10px #ffd77a;opacity:0;pointer-events:none}
.ol[data-faz="vur"] .ol-nisan{animation:olNisan .9s linear forwards}
@keyframes olNisan{from{transform:scale(2.25);opacity:.15}58%{opacity:1;border-color:#fff2c4}62%{border-color:#7dff8a}90%{border-color:#7dff8a}to{transform:scale(.82);opacity:0;border-color:#ff8a6a}}
.ol.oto .ol-cek,.ol.oto .ol-mesafe{display:none}
.ol-topla.degis{right:34px;bottom:calc(var(--ust, 90px) + 184px)}
.ol.oto .ol-topla{bottom:calc(var(--ust, 90px) + 30px)}.ol.oto .ol-topla.degis{bottom:calc(var(--ust, 90px) + 70px)}
.interact.olta:not(.hidden)~.interact.olta:not(.hidden),.interact:not(.olta):not(.hidden)~.interact.olta:not(.hidden){margin-bottom:46px}
.olhazir [data-n="stick"],.olhazir .takla{visibility:hidden!important}
.oh{position:absolute;left:10px;right:10px;bottom:calc(var(--ust, 90px) + 12px);z-index:5;padding:10px 12px 11px;border:1px solid #8a6a3c;background:linear-gradient(180deg,#1c1518f5,#0f0b0df8);box-shadow:0 6px 26px #000c,inset 0 0 0 3px #0a0709,inset 0 0 0 4px #4a3826;pointer-events:auto;user-select:none;-webkit-user-select:none}
.landscape .oh{left:auto;right:calc(env(safe-area-inset-right, 0px) + 14px);bottom:14px;width:400px}
.oh-bas{display:grid;grid-template-columns:1fr auto;column-gap:10px;margin:0 0 7px;padding:0 0 7px;border-bottom:1px solid #4a3826}
.oh-bas b{font:19px/1.15 'Cinzel-Bold',serif;color:#ffe7b4}.oh-bas span{grid-column:1;font-size:13.5px;color:#8fd0ea}
.oh-x{grid-column:2;grid-row:1/3;width:40px;height:40px;margin:-4px -6px 0 0;padding:0;border:0;background:none;color:#d8c4a0;font-size:18px}
.oh-satir{display:flex;align-items:flex-start;gap:8px;margin:0 0 6px}
.oh-satir em{flex:0 0 46px;padding-top:9px;font-style:normal;font-size:13.5px;color:#b9a685}
.oh-sira{flex:1;min-width:0;display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.oh-sira::-webkit-scrollbar{display:none}
.oh-c{flex:0 0 auto;display:flex;align-items:center;gap:5px;min-height:38px;padding:3px 10px;border:1px solid #4d3b29;background:#171115;color:#e6d8ba;font:14.5px 'AlegreyaSans-ExtraBold',sans-serif;white-space:nowrap}
.oh-c small{font:12.5px 'AlegreyaSans-Medium',sans-serif;color:#b8a583}
.oh-c.on{border-color:#ffd98a;background:linear-gradient(180deg,#5a4220,#2e2114);color:#fff0c8}
.oh-c.kapali{opacity:.5}.oh-c.sicak small{color:#ffab4a}
.oh-i{width:28px;height:28px;flex:0 0 28px;margin:-2px 0 -2px -5px;position:static;background-size:contain;background-position:center;background-repeat:no-repeat}
.oh-yazi{margin:2px 0 8px;min-height:18px;font-size:13.8px;line-height:1.3;color:#cdbf9f}.oh-kapali{margin:4px 0;font-size:15px;line-height:1.35;color:#e8d9b8}
.oh-alt{display:flex;gap:7px}.oh-alt .btn{flex:1 1 0;padding:0 4px;white-space:nowrap;min-width:0;margin:0;min-height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:14.5px;line-height:1.1}.oh-alt .btn.primary{flex:1.3 1 0}.oh-alt .btn small{font-size:11.5px;opacity:.8}.oh-alt .btn:disabled{opacity:.45}
.ol-topla{position:absolute;right:34px;bottom:calc(var(--ust, 90px) + 146px);height:32px;padding:0 13px;border:1px solid #7a5c36;border-radius:3px;background:#150f10d9;color:#e8d8b6;font:inherit;font-size:14px;pointer-events:auto}
.bk{position:absolute;left:50%;top:27%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;min-width:236px;padding:9px 18px 9px 10px;border:1px solid #9b7640;border-radius:4px;background:linear-gradient(100deg,#1d3340f2,#140f12f2 62%);box-shadow:0 6px 24px #000a;pointer-events:auto;z-index:6;animation:bkGel .24s ease-out}
@keyframes bkGel{from{opacity:0;transform:translate(-50%,14px)}}
.bk.git{opacity:0;transition:opacity .22s}
.bk-resim{width:92px;height:66px;display:flex;align-items:center;justify-content:center}
.bk-ikon{width:92px;height:92px}
.bk-yazi{display:flex;flex-direction:column;color:#efe2c6}
.bk-yazi em{font-style:normal;font-size:13px;color:#8fd0ea}.bk-yazi b{font-size:19px;line-height:22px;color:#ffe9bd}.bk-yazi span{font-size:14.5px;color:#cdbfa4}.bk-yazi i{font-style:normal;font-size:13.5px;color:#ffc35a}
.bk.n1{border-color:#5aa9ff}.bk.n2{border-color:#b983ff;box-shadow:0 0 24px #b983ff55,0 6px 24px #000a}.bk.n3{border-color:#ffb03a;box-shadow:0 0 34px #ffb03a88,0 6px 24px #000a}
.bk.rekor{border-color:#ffcf6a;box-shadow:0 0 26px #ffb84a66,0 6px 24px #000a}
` }));
