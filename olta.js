// ELDORIA 1.17.0: olta. Olta elde görünür, misina suya iner; balık vurunca çekiş başlar. Balığın seviyesi boyundan gelir, oltanın seviyesi yetmezse misina dayanmaz.
import { yontem, sar, V, olay, Box, Text, Btn, Icon, Show, KOMUT, oyun, adli } from "./yenilikler.js";
import { YUMURTA, goller, BALIKLAR, GUVEC } from "./yasam.js";
import { diyar } from "./diyar.js";
import { LIMAN, DENIZ, GEMILER, BALIK, BALIK_ID, OLTA, balikSeviye, kiloHesap, boyYaz, kiloYaz, denizHal, denizYaz, ustalik, guverteYari, oltaYerleri } from "./deniz_veri.js";
import { deniz, suYuk } from "./deniz_yer.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;
const W = E.World.prototype;

/* ---------- Nerede tutulur? ---------- */
/** Bu noktadan olta atılabiliyorsa { b: bölge, yon: suya bakan yön, y: su yüksekliği } */
export const suYeri = (zone, p) => {
  const d = diyar(p)?.id;
  if (d === "deniz") {
    const g = GEMILER[deniz.gemi], x = p.X - DENIZ.x, z = p.Z - DENIZ.z, y = guverteYari(g, z);
    if (!g.otur && y - Math.abs(x) > 1.9 && z < g.z1 - 1.2) return null;
    return { b: deniz.bolge ?? "acik", yon: z > g.z1 - 1.2 && Math.abs(x) < 0.8 ? 0 : x >= 0 ? 90 : 270, y: () => suYuk(p.X, p.Z), gemi: g };
  }
  if (d === "liman") {
    const x = p.X - LIMAN.x, z = p.Z - LIMAN.z, su = () => LIMAN.su + suYuk(p.X, p.Z);
    for (const [a, , , son] of [[0, 0, 0, 47.5], [-26, 0, 0, 32.5], [27, 0, 0, 32.5]]) if (z > 6.4 && Math.abs(x - a) < 2.7) return { b: "liman", yon: z > son - 2 ? 0 : a === 0 ? 90 : x >= a ? 90 : 270, y: su };
    if (Math.abs(x) < 45 && z > 3) return { b: "liman", yon: 0, y: su };
    return x < -46 && z > -1.8 ? { b: "liman", yon: 0, y: su } : null;
  }
  if (d) return null;
  const g = goller(zone).find((q) => Math.hypot(q.x - p.X, q.z - p.Z) < q.r + 3.4);
  return g ? { b: "gol", yon: (Math.atan2(g.x - p.X, g.z - p.Z) * 180) / Math.PI, y: () => zone.Height(g.x, g.z) + 0.34, u: Math.max(1.6, Math.hypot(g.x - p.X, g.z - p.Z) - 0.4) } : null;
};

/* ---------- Sunucu ----------
   blk N 4: suya dön · 3: vurdu (balık seçilir) · 1: tuttu · 2: ustaca tuttu · 0: kaçtı */
W.BalikSec = function (p, b) {
  const h = denizHal(p.C), u = ustalik(h.x).n, l = BALIK_ID.filter((id) => BALIK[id].yer[b]), suru = b !== "gol" && b !== "liman" && deniz.suru, yagmur = window.eldoria.yagmur?.(this.Zone, p.Pos);
  const cek = () => {
    let t = 0;
    const agir = (id) => { const q = BALIK[id], sv = balikSeviye(q.boy[0]); return q.yer[b] * (sv > 1 ? 1 + u * 0.02 + (suru ? 0.5 : 0) + (yagmur ? 0.2 : 0) : 1); };
    for (const id of l) t += agir(id);
    let r = this.rng.Range(0, t), id = l[0];
    for (const q of l) { id = q; if ((r -= agir(q)) <= 0) break; }
    const [a, z] = BALIK[id].boy, us = Math.max(1, 2.5 - u * 0.025 - (suru ? 0.5 : 0));
    const cm = Math.round(a + (z - a) * Math.pow(this.rng.Range(0, 1), us));
    return { id, cm, sv: balikSeviye(cm) };
  };
  let k = cek();
  /* Oltanın taşıyamayacağı balık arada bir vurur: neyin eksik olduğunu gösterir */
  for (let i = 0; i < 7 && k.sv > h.o && !this.rng.Chance(0.16); i++) k = cek();
  return k;
};
KOMUT.blk = function (p, k) {
  const y = suYeri(this.Zone, p.Pos);
  if (!y || p.Dead) return;
  if (k.N === 4) return E.World.ClearIntent(p), void (p.Yaw = y.yon); // suya döner
  if (k.N === 3) {
    if (this.Time < (p.$blk ?? 0)) return;
    p.$blk = this.Time + 1;
    const a = (p.$balik = { ...this.BalikSec(p, y.b), at: this.Time, b: y.b });
    return this.Emit(olay({ T: "blv", S: a.id, N: a.cm, Flag: a.sv, OnlyFor: p.Id }));
  }
  const a = p.$balik;
  p.$balik = null;
  if (!a || !(k.N === 1 || k.N === 2) || this.Time - a.at > 70) return;
  const d = denizYaz(p.C);
  if (a.sv > d.o || this.Time - a.at < 0.4 + a.sv * 0.25) return;
  const usta = k.N === 2, L = p.C.Level, eski = d.f[a.id] ?? [0, 0], rekor = a.cm > eski[1];
  d.f[a.id] = [eski[0] + 1, Math.max(eski[1], a.cm)];
  const once = ustalik(d.x).n;
  d.x += Math.round((6 + 7 * Math.pow(a.sv, 1.55)) * (usta ? 1.3 : 1) * (eski[0] ? 1 : 2));
  const sonra = ustalik(d.x).n, kg = kiloHesap(a.id, a.cm), adet = 1;
  const e = p.C.Ek.u;
  if (e) (e[1] = Math.min(1e6, e[1] + 1)), (e[2] = Math.min(999, Math.max(e[2], Math.round(Math.min(99, kg) * 10))));
  this.Ver(p, a.id, adet);
  if (y.b === "gol" && (p.C.Ek.y?.[0] & 30) !== 30 && this.rng.Chance(usta ? 0.03 : 0.012)) this.Ver(p, YUMURTA, 1);
  if (y.b !== "gol" && this.rng.Chance(0.06)) this.Ver(p, "dn_kereste", this.rng.Int(1, 2));
  this.GainXp(p, Math.round((4 + L * 1.6) * (0.7 + 0.45 * a.sv)));
  this.YoldasXp?.(p, 2);
  this.SeferAv?.(p, a, kg);
  this.QuestProgress(p, "fish", a.id);
  this.Emit(olay({ T: "bly", S: a.id, N: a.cm, Flag: a.sv, R: rekor ? 1 : 0, Dur: usta ? 1 : 0, OnlyFor: p.Id }));
  if (sonra > once) this.Emit(olay({ T: "bls", N: sonra, OnlyFor: p.Id }));
  p.Touch();
};
KOMUT.gvc = (() => {
  const eski = KOMUT.gvc;
  return function (p, k) {
    if (BALIKLAR.reduce((a, id) => a + p.C.CountOf(id), 0) >= 3) return eski.call(this, p, k);
    /* Deniz balığı da tencereye girer: en küçüklerden üç tane */
    const l = BALIK_ID.filter((id) => p.C.CountOf(id));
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
    t += a * this.Data.Item(id).SellPrice;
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
/** Öteki balıkçılar: { v: görünüm, yon, y: su, u: uzaklık } listesi her kare verilir */
export const balikcilar = { l: [] };
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const b = oyun().Hud?.$balik, ben = b && this.Find(this.session.Latest.SelfId), L = balikcilar.l;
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
  const d = denizHal(s.Self), kutu = el("div", "ol"), yazi = el("p", "ol-yazi"), cek = el("button", "ol-cek"), topla = el("button", "ol-topla", "Oltayı topla"), bar = el("div", "ol-mesafe", el("i"), el("b")), halka = el("span", "ol-halka");
  cek.type = topla.type = "button";
  cek.append(halka, Icon("olta", "ol-ikon").el);
  kutu.append(el("div", "ol-ust", yazi, bar), cek, topla);
  this.root.el.append(kutu);
  this.root.el.classList.add("oltada");
  const a = (y.yon * Math.PI) / 180, an = () => U.Time.unscaledTime, p0 = s.SelfPos.$c(), uz = y.u ?? 6.2 + Math.random() * 1.6;
  s.Request("blk", 0, 4, "");
  const k = { faz: "at", t: an(), basili: false, gerilim: 0, yol: 1, gor: false, gerginlik: 0.7, hiz: 0, suru: 0, h: { x: -(p0.X + Math.sin(a) * uz), z: p0.Z + Math.cos(a) * uz }, uc: new T.Vector3(), yer: new T.Vector3() };
  const v = o.world.Find(s.Latest.SelfId);
  if (v) (v.$olta = { at: true }), (k.v = v);
  const faz = (f) => ((k.faz = f), (k.t = an()), (kutu.dataset.faz = f));
  const bekle = () => {
    const sr = y.b !== "gol" && y.b !== "liman" && deniz.suru && Math.sign(p0.X - DENIZ.x || 1) === Math.sign(deniz.suru.x);
    faz("bekle");
    k.vur = an() + (1.8 + Math.random() * 4.6) * (sr ? 0.42 : 1) * (1 - 0.006 * ustalik(denizHal(s.Self).x).n);
    yazi.textContent = sr ? "Sürünün üstündesin" : "Şamandırayı izle";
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
      if (n > k.vur) {
        faz("vur");
        yazi.textContent = "Vurdu! Çek!";
        sicrat(1.2);
        o.sound?.Play("ice", 0.75, 0, 1.4);
        try { navigator.vibrate?.(45); } catch {}
      }
    } else if (k.faz === "vur" && t > 1.5) k.bitir("Kaçtı");
    else if (k.faz === "bak" && t > 1.6) k.bitir("Kaçtı");
    else if (k.faz === "cek") {
      const b = k.b, fark = b.sv - d.o; // olta ne kadar fazlaysa o kadar kolay
      if (n > k.donum) {
        k.guclu = !k.guclu;
        k.donum = n + (k.guclu ? 0.55 + Math.random() * (0.35 + 0.09 * b.sv) : 0.9 + Math.random() * 1.5);
        if (k.guclu) sicrat(0.8 + 0.12 * b.sv), o.sound?.Play("ice", 0.4, 0, 0.9);
        kutu.classList.toggle("guclu", k.guclu);
        yazi.textContent = k.guclu ? "Direniyor, bırak!" : "Yoruldu, çek!";
      }
      const asil = (0.3 + 0.045 * b.sv) * (1 + 0.09 * fark) * (k.guclu ? 2.5 : 1);
      k.gerilim = Math.max(0, k.gerilim + (k.basili ? asil : -0.95) * dt);
      k.yol += (k.basili ? -(k.guclu ? 0.02 : 1) / (1.7 + 0.72 * b.sv) : (k.guclu ? 0.13 : 0.05) * (0.6 + 0.08 * b.sv)) * dt;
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
    k.b = { id, cm, sv };
    if (sv > d.o) {
      sicrat(2);
      o.sound?.Play("break", 0.6, 0, 1.3);
      return k.bitir(`Çok büyüktü, misina dayanmadı. Sv ${sv} balık, Sv ${sv} olta ister`, 2.9);
    }
    Object.assign(k, { gerilim: 0.25, yol: 1, iyi: 0, top: 0, guclu: false, donum: an() + 0.8 + Math.random() });
    faz("cek");
    bar.lastChild.textContent = `Sv ${sv}`;
    yazi.textContent = "Basılı tut, gerilince bırak";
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
    if (k.faz === "vur") faz("bak"), s.Request("blk", 0, 3, "");
    k.basili = true;
  };
  const birak = () => (k.basili = false);
  cek.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); try { cek.setPointerCapture(e.pointerId); } catch {} k.bas(); });
  for (const ad of ["pointerup", "pointercancel", "lostpointercapture"]) cek.addEventListener(ad, birak);
  topla.addEventListener("pointerdown", (e) => e.stopPropagation());
  topla.addEventListener("click", (e) => (e.stopPropagation(), k.kapat()));
  kutu.dataset.faz = "at";
  this.$balik = k;
  /* Kamera suya döner */
  if (o.rig) (o.rig.$don = { yaw: y.yon + (y.yon === 90 ? -25 : 25), t: an() + 1.2 });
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
    const b = this.$oltada * 0.42;
    t = new U.Vector3(t.x + (-this.$sam.x - t.x) * b, t.y + 0.1 * this.$oltada, t.z + (this.$sam.z - t.z) * b);
    const p = this.pitch;
    this.pitch = U.Mathf.Lerp(p, Math.max(p, 21), this.$oltada);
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

/* ---------- Tutulan balığın kartı ---------- */
const kart = { acik: false };
export const balikKarti = (h, id, cm, sv, rekor, usta) => {
  document.querySelector(".bk")?.remove();
  const b = BALIK[id], k = el("div", "bk" + (rekor ? " rekor" : ""), el("div", "bk-resim", Icon(id, "bk-ikon").el), el("div", "bk-yazi", el("em", "", `Sv ${sv}`), el("b", "", b.ad), el("span", "", `${boyYaz(cm)} · ${kiloYaz(kiloHesap(id, cm))}`), ...(rekor || usta ? [el("i", "", rekor ? "Yeni rekorun" : "Ustaca")] : [])));
  h.root.el.append(k);
  kart.acik = true;
  kart.son = U.Time.unscaledTime + (rekor ? 2.6 : 1.9);
  const kapat = () => (k.classList.add("git"), (kart.acik = false), setTimeout(() => k.remove(), 260));
  k.addEventListener("pointerdown", (e) => (e.stopPropagation(), kapat()));
  setTimeout(() => k.isConnected && !k.classList.contains("git") && kapat(), rekor ? 2600 : 1900);
};
yontem(E.Panels, "Begin", function (eski, ...a) { document.querySelector(".bk")?.remove(); kart.acik = false; return eski(...a); });
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  const h = this.hud;
  if (o.T === "blv") return void h.$balik?.vurdu?.(o.S, o.N, o.Flag);
  if (o.T === "bly") {
    balikKarti(h, o.S, o.N, o.Flag, !!o.R, !!o.Dur);
    return void this.sound.Play(o.R ? "quest" : "loot", 0.8, 0, 1.1);
  }
  if (o.T === "bls") {
    h.Banner("Balıkçılık " + o.N, "Suyu daha iyi okuyorsun", 2.4);
    return void this.sound.Play("levelup", 0.8, 0, 1.2);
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
.ol-topla{position:absolute;right:34px;bottom:calc(var(--ust, 90px) + 146px);height:32px;padding:0 13px;border:1px solid #7a5c36;border-radius:3px;background:#150f10d9;color:#e8d8b6;font:inherit;font-size:14px;pointer-events:auto}
.bk{position:absolute;left:50%;top:27%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;min-width:236px;padding:9px 18px 9px 10px;border:1px solid #9b7640;border-radius:4px;background:linear-gradient(100deg,#1d3340f2,#140f12f2 62%);box-shadow:0 6px 24px #000a;pointer-events:auto;z-index:6;animation:bkGel .24s ease-out}
@keyframes bkGel{from{opacity:0;transform:translate(-50%,14px)}}
.bk.git{opacity:0;transition:opacity .22s}
.bk-resim{width:92px;height:66px;display:flex;align-items:center;justify-content:center}
.bk-ikon{width:92px;height:92px}
.bk-yazi{display:flex;flex-direction:column;color:#efe2c6}
.bk-yazi em{font-style:normal;font-size:13px;color:#8fd0ea}.bk-yazi b{font-size:19px;line-height:22px;color:#ffe9bd}.bk-yazi span{font-size:14.5px;color:#cdbfa4}.bk-yazi i{font-style:normal;font-size:13.5px;color:#ffc35a}
.bk.rekor{border-color:#ffcf6a;box-shadow:0 0 26px #ffb84a66,0 6px 24px #000a}
` }));
