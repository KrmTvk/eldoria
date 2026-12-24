// ELDORIA 2.0.0: Kuzgun'un görüntüleri. Mor cıvatalar, kara tüyler, gökten inen kuzgunlar.
import { yontem, sar, V } from "./yenilikler.js";
import { FX } from "./efekt.js";
import { nesne, SES, BSES, BAS, SARS, ARA } from "./beceri_efekt.js";
const { U, E, R } = window.eldoria;
const T = R.THREE;
const { S, RENK, zerre, renkli, dumanli, yay, yerIz, isik, kac, kivilcim, kozler, parla, yildiz, duman, tozHalkasi, halka, sutun, kure, yanik, AN, sarsinti, sonraYap, atis, EN, IMP, YET, el, halkaDik, yuk, ara } = FX;
const TAU = Math.PI * 2;
const MOR = [0.72, 0.42, 1], MOR2 = [0.9, 0.6, 1], KOYU = [0.11, 0.07, 0.2];
let R0 = null;
yontem(E.WorldRenderer, "Skill", function (eski, o, ...a) {
  R0 = this;
  return eski(o, ...a);
});

/* Kara tüyler: savrulur, döner, süzülerek iner */
const tuyler = (x, y, z, n, h = 2.4, { om = 1.6, b = 0.24, yukari = 1 } = {}) => {
  for (let i = kac(n); i--; ) {
    const a = Math.random() * TAU, q = h * ara(0.35, 1);
    zerre(S.tuy, x + Math.cos(a) * 0.15, y + ara(-0.1, 0.3), z + Math.sin(a) * 0.15, { ...dumanli(i % 3 ? [0.12, 0.09, 0.2] : [0.3, 0.19, 0.52], 0.95), vx: Math.cos(a) * q, vy: ara(0.4, 1.7) * yukari, vz: Math.sin(a) * q, d: 2.2, g: 1.5, om: om * ara(0.6, 1.1), b0: b * ara(0.7, 1.25), b1: b * 0.8, a: Math.random() * TAU, da: ara(-6, 6), gi: 0.04, ci: 0.4, one: 0.1 });
  }
};
/* Karanlık çakım: cıvatayı yollayan arbaletin ucu */
const cakim = (c, b = 1, renk = MOR) => {
  const h = c.v && !U.$dead(c.v) ? c.v.gameObject.$o.getObjectByName("propR")?.matrixWorld.elements : null;
  /* arbaletin namlusu propR'nin y ekseni boyunca yarım metre ileride */
  const x = h ? h[12] + h[4] * 0.55 : c.x + c.on[0], y = h ? h[13] + h[5] * 0.55 : c.y + 1.35, z = h ? h[14] + h[6] * 0.55 : c.z + c.on[1];
  yildiz(x, y, z, 1.5 * b, MOR2, 0.15, 1);
  parla(x, y, z, 1.1 * b, renk, 0.18);
  kivilcim(x, y, z, 6 * b, renk, 4.5, { yon: [c.on[0], 0.1, c.on[1]], dar: 0.7, g: 3 });
  duman(x, y, z, 0.12, 2 * b, 0.5, { renk: KOYU, k: 0.55, om: 0.55 });
  isik(x, y, z, 4 * b, renk, 1.5, 0.22);
  return [x, y, z];
};
/* Gökten dalan kuzgun: om saniyede (x,z) noktasına iner, sonra süzülüp yükselir */
const dalan = (x, z, om, boy, ux, uz, { yuks = 11, uzak = 7, bekle = 0 } = {}) => {
  if (!R0) return;
  const y = yuk(x, z), yaw = (Math.atan2(-ux, uz) * 180) / Math.PI;
  sonraYap(bekle, () => nesne(R0, "kuzgun", -x, z, { sure: om + 0.9, don: yaw, ayar(o, t) {
    const f = t / om, k = Math.min(1, t / 0.1) * boy * (f > 1 ? Math.max(0.01, 1 - (t - om) / 0.9) : 1);
    o.g.transform.localScale = new U.Vector3(k, k, k);
    const b = f < 1 ? 1 - f * f : 0, s = f < 1 ? 0 : t - om, X = x - ux * uzak * b + ux * s * 11, Z = z - uz * uzak * b + uz * s * 11, Y = y + 0.4 * boy + yuks * b + s * s * 13;
    o.g.transform.position = new U.Vector3(-X, Y, Z);
    o.g.transform.rotation = U.Quaternion.Euler(f < 1 ? 50 : -34, yaw, 0);
    if (Math.random() < 0.7) zerre(S.kesik, X, Y + 0.25 * boy, Z, { ...renkli(MOR, 0.75), mod: 1, ax: ux * 0.55, ay: f < 1 ? -0.8 : 0.6, az: uz * 0.55, b0: 0.1 * boy, b1: 0.02, en: 11, om: 0.28, gi: 0.02, ci: 0.3 });
    if (Math.random() < 0.3) zerre(S.duman, X, Y, Z, { ...dumanli(KOYU, 0.5), om: 0.5, b0: 0.4 * boy, b1: 0.8 * boy, a: Math.random() * TAU, gi: 0.05, ci: 0.4 });
  } }));
};

Object.assign(YET, {
  kara_ok: (c) => (cakim(c, 1.5), halkaDik(c, MOR), tuyler(c.x + c.on[0] * 0.8, c.y + 1.3, c.z + c.on[1] * 0.8, 6, 1.6)),
  cifte_atis: (c) => (cakim(c, 1), sonraYap(0.16, () => cakim(c, 1.1))),
  kuzgun_yagmuru(c) {
    const x = c.hx, z = c.hz, r = c.o.R;
    const [px, py, pz] = cakim(c, 1.2);
    for (let i = 0; i < 5; i++) atis({ x: px, y: py, z: pz, son: [px + ara(-1.6, 1.6) + c.on[0] * 3, py + 11, pz + ara(-1.6, 1.6) + c.on[1] * 3], bekle: i * 0.03, om: 0.3, e: EN.kure(MOR, 0.2, 1), sessiz: true, yay: 0 });
    yerIz(3, x, z, r, { renk: MOR, om: 1.7, ac: 0.3, don: 1.5, ci: 0.6, koyu: 0.8 });
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, q = r * 0.6; dalan(x + Math.cos(a) * q, z + Math.sin(a) * q, 0.42, 0.62, c.on[0] * 0.8 + Math.cos(a) * 0.4, c.on[1] * 0.8 + Math.sin(a) * 0.4, { yuks: 9, uzak: 4, bekle: 0.12 + i * 0.2 }); }
  },
  delici_civata(c) {
    cakim(c, 2, MOR2);
    halkaDik(c, MOR2);
    tozHalkasi(c.x, c.z, 1.6, 8, 0.8);
    const dx = c.hx - c.x, dz = c.hz - c.z, L = Math.hypot(dx, dz) || 1;
    zerre(S.kesik, c.x + dx * 0.55, c.y + 1.25, c.z + dz * 0.55, { ...renkli(MOR2, 0.9), mod: 1, ax: dx / L, ay: 0, az: dz / L, b0: 0.1, b1: 0.01, en: (L * 1.15) / 0.1, om: 0.32, bekle: 0.24, gi: 0.03, ci: 0.5 });
  },
  karanlik_nisan(c) {
    yerIz(3, c.x, c.z, 2.6, { renk: MOR, om: 1.8, ac: 0.25, don: 1.6, ci: 0.5 });
    sutun(c.x, c.z, MOR, 5.4, 1.9, 0.9, 0.7);
    kure(c.x, c.y + 1.1, c.z, 3, MOR, 0.5, 0.7);
    halka(c.x, c.z, 3.2, MOR, 0.5);
    tuyler(c.x, c.y + 0.8, c.z, 18, 2.6);
    kozler(c.x, c.y, c.z, 1.4, 22, MOR2, { hiz: 2.4, om: 1.5 });
    isik(c.x, c.y + 1.2, c.z, 8, MOR, 2.2, 0.7);
    /* Sürerken gözünden mor bir iz sızar */
    for (let i = 1; i < 30; i++) sonraYap(i * 0.3, () => {
      if (!c.v || U.$dead(c.v)) return;
      const k = c.v.gameObject.$o.getObjectByName("head")?.matrixWorld.elements;
      if (k) zerre(S.kor, k[12] + k[8] * 0.12, k[13] + 0.1, k[14] + k[10] * 0.12, { ...renkli([1, 0.4, 0.9], 1.2), vy: 0.35, om: 0.7, b0: 0.12, b1: 0.02, gi: 0.05, ci: 0.5 });
    });
  },
  olumcul_firtina(c) {
    cakim(c, 1.4);
    halka(c.x, c.z, 3, MOR, 0.4, { p: 0.7 });
    tozHalkasi(c.x, c.z, 1.8, 9, 0.9);
    tuyler(c.x, c.y + 1.1, c.z, 10, 2);
  },
  kara_kanat(c) {
    for (let i = 0; i < 3; i++) halka(c.x, c.z, 2.4 + i * 1.5, MOR, 0.55, { p: 0.65, bekle: i * 0.1 });
    tuyler(c.x, c.y + 0.9, c.z, 24, 3);
    sutun(c.x, c.z, MOR, 5, 1.9, 0.8, 0.6);
    isik(c.x, c.y + 1.2, c.z, 8, MOR, 1.8, 0.7);
    for (let i = 1; i < 34; i++) sonraYap(i * 0.29, () => {
      if (!c.v || U.$dead(c.v)) return;
      const p = c.v.transform.position, a = Math.random() * TAU;
      for (const s of [0, 2.4]) zerre(S.kesik, -p.x + Math.cos(a + s) * 0.55, p.y + ara(0.3, 1.5), p.z + Math.sin(a + s) * 0.55, { ...renkli(MOR, 0.75), mod: 1, ax: -Math.sin(a + s), ay: 0.25, az: Math.cos(a + s), b0: 0.09, b1: 0.02, en: 11, om: 0.4, gi: 0.1, ci: 0.4 });
      if (i % 3 === 0) tuyler(-p.x, p.y + 1, p.z, 1, 0.8);
    });
  },
  kuzgun_dalisi(c) {
    const x = c.hx, z = c.hz, d = c.o.Dur || 0.85;
    yerIz(3, x, z, c.o.R, { renk: MOR, om: d + 0.35, ac: 0.3, don: 1.2, ci: 0.7, koyu: 0.9 });
    yerIz(5, x, z, c.o.R, { renk: MOR, om: d, dolar: true, koyu: 0, gi: 0.1, ci: 0.95, guc: 0.4 });
    cakim(c, 1.2);
    dalan(x, z, d, 2.5, c.on[0], c.on[1], { yuks: 14, uzak: 9 });
  },
  golge_oku: (c) => (cakim(c, 2.2), halkaDik(c, MOR2), tuyler(c.x + c.on[0], c.y + 1.3, c.z + c.on[1], 14, 2.4), duman(c.x + c.on[0], c.y + 1.1, c.z + c.on[1], 0.4, 7, 1, { renk: KOYU, k: 0.7, om: 1 })),
});
Object.assign(IMP, {
  kuzgun_yagmuru(x, z, r) {
    const y = yuk(x, z);
    halka(x, z, r, MOR, 0.4, { p: 0.7 });
    kivilcim(x, y + 0.3, z, 16, MOR, 5.5, { g: 6 });
    tozHalkasi(x, z, r * 0.8, 8, 0.8);
    for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, q = r * ara(0.2, 0.75), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; kure(px, yuk(px, pz) + 0.5, pz, 1.7, MOR, 0.3, 0.9); tuyler(px, yuk(px, pz) + 0.4, pz, 4, 1.8); }
    isik(x, y + 1, z, r * 2, MOR, 1.8, 0.35);
  },
  kuzgun_dalisi(x, z, r) {
    const y = yuk(x, z);
    sarsinti(x, z, r, MOR, 0.9);
    yanik(x, z, r * 0.6, 1.8, [0.6, 0.3, 0.95]);
    for (const s of [40, -40]) yay(x, y + 0.8, z, Math.random() * 360, r * 0.85, MOR, { acik: 2.6, egim: s, om: 0.34, guc: 1.3 });
    tuyler(x, y + 0.6, z, 34, 4.4, { om: 2.1, b: 0.3 });
    duman(x, y + 0.6, z, r * 0.4, 9, 1.6, { renk: KOYU, k: 0.7, om: 1.4, hiz: 2 });
    kivilcim(x, y + 0.6, z, 26, MOR2, 8);
    isik(x, y + 1.4, z, r * 2.4, MOR, 2.8, 0.45);
  },
  golge_oku(x, z, r) {
    const y = yuk(x, z);
    AN.golge(x, z, r * 1.1, true);
    sarsinti(x, z, r, MOR, 1);
    kure(x, y + 1.3, z, r * 1.6, MOR, 0.5, 1);
    yildiz(x, y + 1.3, z, 5.5, MOR2, 0.26, 1.3);
    tuyler(x, y + 1, z, 26, 4.6, { om: 2 });
    kivilcim(x, y + 1, z, 34, MOR2, 10, { om: 0.8 });
    isik(x, y + 1.6, z, r * 3, MOR, 3.4, 0.6);
  },
});
ARA.olumcul_firtina = (w, o, v) => {
  if (!v || U.$dead(v)) return;
  if (v.$h) v.$h.yet = "Seri";
  const a = (v.transform.eulerAngles.y * Math.PI) / 180, p = v.transform.position;
  sonraYap(0.05, () => !U.$dead(v) && cakim({ v, x: -p.x, y: p.y, z: p.z, on: [-Math.sin(a), Math.cos(a)] }, o.N === 7 ? 1.7 : 0.85));
  if (o.N % 3 === 0) tuyler(-p.x, p.y + 1.2, p.z, 3, 1.4);
};
BSES.olumcul_firtina = ["shoot", 0.7, 1.35];
Object.assign(SES, { kuzgun_yagmuru: ["ice", 0.45, 0.6], kuzgun_dalisi: ["slam", 0.95, 0.95], golge_oku: ["slam", 1, 0.7] });
Object.assign(BAS, { kara_ok: ["shoot", 1, 0.8], cifte_atis: ["shoot", 0.9, 1.2], kuzgun_yagmuru: ["shoot", 1, 0.7], delici_civata: ["shoot", 1.1, 0.6], karanlik_nisan: ["buff", 0.9, 0.6], olumcul_firtina: ["shoot", 0.9, 1.1], kara_kanat: ["buff", 0.8, 0.95], kuzgun_dalisi: ["growl", 0.5, 2.3], golge_oku: ["shoot", 1.1, 0.5] });
Object.assign(SARS, { kuzgun_dalisi: 0.9, golge_oku: 0.9 });

/* ---------- Cıvatanın kendisi: ok modeli kararır, ucu mor yanar ---------- */
let kara = null;
const CIVATA = /^(civata|cifte_atis|kara_ok|olumcul_firtina|delici_civata|golge_oku)$/;
yontem(E.Effects, "Shoot", function (eski, bas, son, hedef, bekle, sure, tur) {
  const n = this.shots.Count;
  eski(bas, son, hedef, bekle, sure, tur);
  if (!CIVATA.test(tur) || this.shots.Count === n) return;
  const a = this.shots.a[this.shots.Count - 1];
  a.Arc = 0.05;
  kara ??= new T.MeshStandardMaterial({ color: 0x2a2140, emissive: 0x8a4aff, emissiveIntensity: 0.9, roughness: 0.4, metalness: 0.4 });
  a.Model.$o?.traverse((m) => m.isMesh && (m.material = kara));
});
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  eski(o);
  /* Cıvata saplanınca birkaç tüy savrulur */
  if (o.T !== "dmg" || o.Flag & 2) return;
  const g = this.Views.a.find((q) => q.Snap.Id === o.Src), v = g && this.Find(o.Src), a = v && !U.$dead(v) && /^raven/.test(v.name) ? this.Find(o.Dst) : null;
  if (!a || U.$dead(a)) return;
  FX.yer(this.session.Data.Zone);
  tuyler(-a.Chest.x, a.Chest.y, a.Chest.z, o.Flag & 1 ? 5 : 2, 1.5, { om: 1.1, b: 0.19 });
  if (o.Flag & 1) kure(-a.Chest.x, a.Chest.y, a.Chest.z, 1.7, MOR, 0.26, 0.8);
});
void sar;
void V;
void RENK;
