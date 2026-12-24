// ELDORIA 1.19.0: usta yeteneklerinin görüntüsü ve sesi. Kuralları beceri.js'te.
import { yontem, V } from "./yenilikler.js";
import { FX } from "./efekt.js";
const { U, E } = window.eldoria;
const { S, RENK, zerre, renkli, dumanli, yay, yerIz, isik, kac, kivilcim, kozler, parla, yildiz, duman, tozHalkasi, alevler, halka, kayalar, buzlar, cicek, sutun, simsek, kure, patlama, yanik, AN, sarsinti, sonraYap, atis, EN, MERMI, alevHalkasi, IMP, YET, kanli, el, halkaDik, izBasla, yuk, ara } = FX;
const TAU = Math.PI * 2, GOK = [0.42, 0.72, 1], MOR = [0.72, 0.36, 1], GUL = [1, 0.34, 0.72], YES = [0.4, 1, 0.5];

/* ---------- Yardımcılar ---------- */
/** İki nokta arasında kırık kırık çakan yıldırım */
const ark = (x0, y0, z0, x1, y1, z1, renk, { om = 0.22, kal = 0.2, dal = 5 } = {}) => {
  const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0) || 1, n = Math.max(3, Math.min(9, Math.round(L * 1.1)));
  for (let k = 0; k < 2; k++) {
    let ax = x0, ay = y0, az = z0;
    for (let i = 1; i <= n; i++) {
      const f = i / n, s = i === n ? 0 : 0.34 * (k ? 1.5 : 1), bx = x0 + (x1 - x0) * f + ara(-s, s), by = y0 + (y1 - y0) * f + ara(-s, s), bz = z0 + (z1 - z0) * f + ara(-s, s), u = Math.hypot(bx - ax, by - ay, bz - az) || 1, b = kal * (k ? 0.55 : 1);
      zerre(S.kesik, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, { ...renkli(k ? renk : renk.map((c) => 0.45 + c * 0.55), k ? 0.9 : 1.5), mod: 1, ax: (bx - ax) / u, ay: (by - ay) / u, az: (bz - az) / u, b0: b, b1: b * 0.6, en: (u * 1.25) / b, om: om * (k ? 1.3 : 1), gi: 0.01, ci: 0.35 });
      (ax = bx), (ay = by), (az = bz);
    }
  }
  kivilcim(x1, y1, z1, dal, renk, 5, { g: 5 });
  yildiz(x1, y1, z1, 1.9, renk, 0.16);
  isik(x1, y1, z1, 5, renk, 1.7, 0.25);
};
/** Geçici üç boyutlu nesne: yerden büyür, süresi bitince batar. ayar(o, t, sure) her karede çağrılır. */
const nesneler = [];
const nesne = (w, ad, X, Z, { boy = 1, sure = 5, don = 0, yuks = 0, ayar = null, ren = null } = {}) => {
  try {
    const g = E.Art.Spawn(ad, w.transform), y = w.session.Data.Zone.Height(X, Z);
    g.transform.position = new U.Vector3(X, y + yuks, Z);
    g.transform.rotation = U.Quaternion.Euler(0, don, 0);
    g.transform.localScale = new U.Vector3(0.01, 0.01, 0.01);
    const o = { g, ad, X, Z, y: y + yuks, boy, sure, t: 0, ayar, w };
    ren?.(g);
    nesneler.push(o);
    return o;
  } catch {
    return null; // model yüklenmediyse yalnız ışıklar görünür
  }
};
/** Yaşam Ağacı: dal kartları ormandaki ağaçların yaprak dokusunu alır, içten hafif ışır */
let yapM = null;
const agac = (g) => {
  const p = window.eldoria.assets.models.oak?.parts, T3 = window.eldoria.R.THREE;
  (g.$o ?? g.gameObject?.$o)?.traverse((q) => {
    if (!q.isMesh || !p?.some((k) => k.yap && k.geometry.attributes.position.count === q.geometry.attributes.position.count)) return;
    if (!yapM) (yapM = globalThis.$doku.yaprak("neutral", null, "")), (yapM.emissive = new T3.Color(0.05, 0.26, 0.1));
    q.material = yapM;
  });
};
const at = (o) => { if (o.g && !U.$dead(o.g)) U.Object.Destroy(o.g.gameObject ?? o.g); };
let an = 0;
yontem(E.WorldRenderer, "Sync", function (eski, ...a) {
  eski(...a);
  const dt = Math.min(0.1, Math.max(0, U.Time.time - an));
  an = U.Time.time;
  for (let i = nesneler.length - 1; i >= 0; i--) {
    const o = nesneler[i];
    o.t += dt;
    if (o.t >= o.sure || o.w !== this || U.$dead(o.g)) {
      at(o);
      nesneler.splice(i, 1);
      continue;
    }
    if (o.ayar) o.ayar(o, o.t, dt);
    else {
      const f = Math.min(1, o.t / 0.32), c = Math.min(1, (o.sure - o.t) / 0.4), k = o.boy * (1 + 0.18 * Math.sin(Math.min(1, f) * Math.PI)) * f * (0.2 + 0.8 * c);
      o.g.transform.localScale = new U.Vector3(k, k, k);
      o.g.transform.position = new U.Vector3(o.X, o.y - (1 - c) * o.boy * 1.4, o.Z);
    }
  }
});
yontem(E.WorldRenderer, "End", function (eski, ...a) {
  for (const o of nesneler.splice(0)) at(o);
  return eski(...a);
});
let R0 = null; // o anki WorldRenderer
const ayakta = (v) => v && !U.$dead(v);

/* ---------- Mermiler ---------- */
MERMI.akrep_ignesi = EN.kure(RENK.zehir, 0.5, 3);
MERMI.ejder_oku = { ...EN.kor(1.15), iz: (q, x, y, z, yx, yy, yz) => {
  EN.kor(1.15).iz(q, x, y, z, yx, yy, yz);
  const a = q.t * 34, r = 0.7;
  for (const s of [0, Math.PI]) zerre(S.alev, x + Math.cos(a + s) * r * -yz, y + Math.sin(a + s) * r, z + Math.cos(a + s) * r * yx, { ...renkli([1, 0.62, 0.2], 1), om: 0.36, b0: 0.7, b1: 0.15, fps: 30, faz: Math.random() * 16, gi: 0.02, ci: 0.2 });
} };

/* ---------- Başlangıç ("skl") ---------- */
Object.assign(YET, {
  yer_yaran(c) {
    izBasla(c.v, RENK.altin);
    yildiz(c.x, c.y + 2.6, c.z, 2.6, RENK.altin, 0.24);
    isik(c.x, c.y + 2, c.z, 6, RENK.altin, 1.6, 0.35);
  },
  sancak_andi(c) {
    const kr = R0?.session.Self?.Faction?.Id ?? "fire", r = kr === "ice" ? RENK.buz : kr === "shadow" ? RENK.golge : [1, 0.36, 0.12];
    yerIz(0, c.x, c.z, 3.2, { renk: r, om: 2.2, ac: 0.25, don: 1.2, ci: 0.5 });
    halka(c.x, c.z, 6, r, 0.6);
    halka(c.x, c.z, 4, RENK.altin, 0.6, { bekle: 0.14 });
    sutun(c.x, c.z, RENK.altin, 6, 2.2, 1, 0.7);
    kozler(c.x, c.y, c.z, 1.9, 28, RENK.altin, { hiz: 3, om: 1.6 });
    isik(c.x, c.y + 1.6, c.z, 10, r, 2.2, 0.9);
    if (R0) for (const s of [-1, 1]) nesne(R0, "banner_" + kr, -c.x + s * 1.55 * c.on[1] + c.on[0] * 0.9, c.z + s * 1.55 * c.on[0] - c.on[1] * 0.9, { boy: 0.62, sure: 6.5, don: -c.yaw });
  },
  kirk_hucum(c) {
    const dx = c.x - c.ox, dz = c.z - c.oz, L = Math.hypot(dx, dz) || 1;
    for (let i = 0; i < 9; i++) {
      const f = i / 9, x = c.ox + dx * f, z = c.oz + dz * f, y = yuk(x, z);
      for (const s of [-0.5, 0.05, 0.55]) zerre(S.kesik, x - (dz / L) * s, y + 1 + s * 0.7, z + (dx / L) * s, { ...renkli(RENK.altin, 0.9), mod: 1, ax: dx / L, ay: 0, az: dz / L, b0: 0.16, b1: 0.03, en: 14, om: 0.34, bekle: f * 0.05, gi: 0.02, ci: 0.4 });
      if (i % 2 === 0) duman(x, y + 0.2, z, 0.3, 2, 0.9, { renk: [0.6, 0.52, 0.42], k: 0.45, om: 0.8 });
    }
    izBasla(c.v, RENK.altin);
  },
  celik_firtina(c) {
    yerIz(0, c.x, c.z, 3.4, { renk: RENK.celik, om: 2.3, ac: 0.2, don: 5, ci: 0.5 });
    izBasla(c.v, RENK.celik, { om: 0.9 });
    izBasla(c.v, RENK.celik, { om: 0.9, kemik: "propL" });
    tozHalkasi(c.x, c.z, 2.6, 12, 1.1);
  },
  bicak_dansi(c) {
    yerIz(3, c.x, c.z, 2.6, { renk: GUL, om: 1.1, ac: 0.2, don: 4, ci: 0.5 });
    izBasla(c.v, GUL);
    izBasla(c.v, GUL, { kemik: "propL" });
  },
  golge_ikizi(c) {
    yerIz(3, c.x, c.z, 2.2, { renk: RENK.golge, om: 1.6, ac: 0.25, don: 1.4, ci: 0.5 });
    duman(c.x, c.y + 0.5, c.z, 0.9, 12, 1.4, { renk: [0.12, 0.07, 0.24], k: 0.8, om: 1.4, hiz: 1.4 });
    kozler(c.x, c.y, c.z, 1.4, 18, [0.7, 0.45, 1], { hiz: 1.8, om: 1.4 });
    isik(c.x, c.y + 1.2, c.z, 7, RENK.golge, 1.8, 0.6);
  },
  akrep_ignesi: (c) => (el(c, RENK.zehir, 1.1), halkaDik(c, RENK.zehir)),
  bin_kesik(c) {
    YET.shadow_step(c);
    kure(c.x, c.y + 1, c.z, 3, RENK.kan, 0.35, 0.7);
  },
  yildirim_totemi(c) {
    halka(c.x, c.z, 4, GOK, 0.5);
    isik(c.x, c.y + 1.2, c.z, 7, GOK, 1.8, 0.5);
  },
  tas_ata(c) {
    yerIz(1, c.x, c.z, 3, { renk: RENK.ruh, om: 1.8, ac: 0.3, don: 1, ci: 0.5 });
    kayalar(c.x, c.z, 1.8, 16, 0.32, 6, [0.4, 0.44, 0.4]);
    sarsinti(c.x, c.z, 3, RENK.ruh, 0.7);
    kozler(c.x, c.y, c.z, 2, 20, RENK.ruh, { hiz: 2.4 });
  },
  yasam_agaci(c) {
    yerIz(1, c.x, c.z, 4.4, { renk: YES, om: 10, ac: 0.6, don: 0.35, ci: 0.9, guc: 0.42 });
    sutun(c.x, c.z, YES, 6, 2, 1.2, 0.35);
    halka(c.x, c.z, 7, YES, 1, { p: 0.7 });
    const X = -c.x + 1.9 * c.on[1], Z = c.z + 1.9 * c.on[0];
    if (R0) nesne(R0, "oak", X, Z, { boy: 0.46, sure: 10.2, don: 40, ren: agac });
    for (let i = 0; i < 10; i++) sonraYap(0.15 + i, () => {
      const x = -X, z = Z, y = yuk(x, z);
      cicek(S.yaprak, x, y + 1.4, z, 1.9, 7, [0.6, 1, 0.5], { b: 0.2, hiz: 0.9, om: 1.8 });
      kozler(x, y, z, 3.4, 9, YES, { hiz: 1.7, om: 1.6 });
      isik(x, y + 1.8, z, 8, YES, 0.9, 1.05);
    });
  },
  gogun_ofkesi(c) {
    yerIz(1, c.hx, c.hz, 5.4, { renk: GOK, om: 2.4, ac: 0.3, don: 1.4, ci: 0.6, koyu: 0.8 });
    duman(c.hx, yuk(c.hx, c.hz) + 9, c.hz, 3.2, 12, 4, { renk: [0.12, 0.15, 0.22], k: 0.7, om: 2.4, hiz: 0.5, yuksel: 0.1 });
    el(c, GOK, 1.1);
  },
  simsek_zinciri: (c) => el(c, [0.6, 0.66, 1], 1.1),
  buz_hapsi: (c) => (yerIz(2, c.hx, c.hz, c.o.R, { renk: RENK.buz, om: 1.1, ac: 0.3, don: 1.4, ci: 0.6, koyu: 0.6 }), el(c, RENK.buz, 1.2), cicek(S.kar, c.hx, yuk(c.hx, c.hz) + 0.4, c.hz, 2.2, 14, [0.7, 0.9, 1], { b: 0.24, hiz: 1 })),
  yildiz_yagmuru: (c) => (yerIz(5, c.hx, c.hz, 5, { renk: MOR, om: 2.8, ac: 0.3, don: 0.8, ci: 0.6, koyu: 0.8 }), el(c, MOR, 1.1)),
  kara_delik(c) {
    const x = c.hx, z = c.hz, y = yuk(x, z);
    yerIz(3, x, z, c.o.R, { renk: MOR, om: 3, ac: 0.35, don: 4.5, ci: 0.5, koyu: 1 });
    el(c, MOR, 1.2);
    sonraYap(0.42, () => {
      zerre(S.isilti, x, y + 1.5, z, { ...dumanli([0.012, 0, 0.022], 1), om: 2.55, b0: 0.6, b1: 3.5, gi: 0.12, ci: 0.12, one: 0.1 });
      zerre(S.halka, x, y + 1.5, z, { ...renkli([0.82, 0.5, 1], 1.5), om: 2.55, b0: 1.3, b1: 2.9, da: 7, gi: 0.1, ci: 0.12, one: 0.3 });
      zerre(S.halka, x, y + 1.5, z, { ...renkli([1, 0.72, 0.95], 1.1), om: 2.55, b0: 1, b1: 2.4, da: -9, gi: 0.1, ci: 0.12, one: 0.32 });
      isik(x, y + 1.6, z, 10, MOR, 2.2, 2.5);
    });
    for (let k = 0; k < 13; k++) sonraYap(0.45 + k * 0.19, () => {
      for (let i = kac(9); i--; ) {
        const a = Math.random() * TAU, r = ara(3.4, c.o.R), h = ara(0.3, 3), om = ara(0.5, 0.8), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        zerre(i % 3 ? S.kivilcim : S.duman, px, y + h, pz, { ...(i % 3 ? renkli(i % 2 ? MOR : [1, 0.75, 1], 1.2) : dumanli([0.1, 0.05, 0.18], 0.55)), vx: (-Math.cos(a) * r) / om - Math.sin(a) * 2.4, vy: (1.5 - h) / om, vz: (-Math.sin(a) * r) / om + Math.cos(a) * 2.4, om, b0: i % 3 ? 0.13 : 1.1, b1: i % 3 ? 0.04 : 0.2, en: 2, uzat: 0.06, mod: i % 3 ? 1 : 0, gi: 0.1, ci: 0.2, fps: i % 3 ? 0 : 14 });
      }
    });
  },
  catal_ok: (c) => (el(c, RENK.altin, 0.9), halkaDik(c, RENK.altin)),
  ruzgar_adimi(c) {
    const r = [0.5, 1, 0.86];
    for (let i = 0; i < 3; i++) halka(c.x, c.z, 2.4 + i * 1.5, r, 0.55, { p: 0.65, bekle: i * 0.1 });
    cicek(S.tuy, c.x, c.y + 0.2, c.z, 1.6, 16, [0.85, 1, 0.96], { b: 0.24, hiz: 2.4, om: 1.5 });
    sutun(c.x, c.z, r, 5, 1.9, 0.8, 0.6);
    isik(c.x, c.y + 1.2, c.z, 8, r, 1.8, 0.7);
    for (let i = 1; i < 34; i++) sonraYap(i * 0.29, () => {
      if (!ayakta(c.v)) return;
      const p = c.v.transform.position, a = Math.random() * TAU;
      for (const s of [0, 2.4]) zerre(S.kesik, -p.x + Math.cos(a + s) * 0.55, p.y + ara(0.3, 1.5), p.z + Math.sin(a + s) * 0.55, { ...renkli(r, 0.7), mod: 1, ax: -Math.sin(a + s), ay: 0.25, az: Math.cos(a + s), b0: 0.09, b1: 0.02, en: 11, om: 0.4, gi: 0.1, ci: 0.4 });
    });
  },
  sahin_dalisi(c) {
    const x = c.hx, z = c.hz, d = c.o.Dur || 0.85, y = yuk(x, z);
    yerIz(0, x, z, c.o.R, { renk: [1, 0.8, 0.36], om: d + 0.35, ac: 0.3, don: 1.2, ci: 0.7, koyu: 0.8 });
    yerIz(5, x, z, c.o.R, { renk: [1, 0.8, 0.36], om: d, dolar: true, koyu: 0, gi: 0.1, ci: 0.95, guc: 0.4 });
    if (!R0) return;
    /* Dalış: arkadan yüksekten iner, yere değince süzülüp gider */
    const ux = c.on[0], uz = c.on[1], v = nesne(R0, "kartal", -x, z, { sure: d + 1.1, don: -c.yaw, ayar(o, t) {
      const f = t / d, k = Math.min(1, t / 0.12) * 1.1;
      o.g.transform.localScale = new U.Vector3(k, k, k);
      const b = f < 1 ? 1 - f * f : 0, s = f < 1 ? 0 : t - d, X = x - ux * 9 * b + ux * s * 15, Z = z - uz * 9 * b + uz * s * 15, Y = y + 0.6 + 13 * b + s * s * 12;
      o.g.transform.position = new U.Vector3(-X, Y, Z);
      o.g.transform.rotation = U.Quaternion.Euler(f < 1 ? 52 : -32, -c.yaw, 0);
      if (Math.random() < 0.8) zerre(S.kesik, X, Y + 0.5, Z, { ...renkli([1, 0.84, 0.5], 0.8), mod: 1, ax: ux * 0.55, ay: f < 1 ? -0.8 : 0.6, az: uz * 0.55, b0: 0.14, b1: 0.02, en: 12, om: 0.3, gi: 0.02, ci: 0.3 });
    } });
    void v;
  },
  ejder_oku: (c) => (el(c, RENK.kor, 1.6), halkaDik(c, RENK.kor), alevler(c.x + c.on[0], c.z + c.on[1], 0.6, 6, 1.2, { om: 0.6 })),
  magma_yumrugu(c) {
    izBasla(c.v, RENK.kor);
    yildiz(c.x + c.on[0], c.y + 1.4, c.z + c.on[1], 2.4, RENK.kor, 0.2);
  },
  kor_zirhi(c) {
    yerIz(0, c.x, c.z, 2.8, { renk: RENK.kor, om: 1.8, ac: 0.25, don: 1.8, ci: 0.5, guc: 0.7 });
    alevler(c.x, c.z, 1.5, 9, 1.4, { halka: true, om: 1 });
    kozler(c.x, c.y, c.z, 1.6, 26, RENK.kor, { hiz: 3.2, om: 1.5 });
    kure(c.x, c.y + 1.05, c.z, 2.9, RENK.kor, 0.7, 0.4);
    halka(c.x, c.z, 3.7, RENK.kor, 0.5, { p: 0.5 });
    isik(c.x, c.y + 1.3, c.z, 9, RENK.kor, 2, 0.8);
  },
  volkan(c) {
    const x = c.hx, z = c.hz;
    yerIz(0, x, z, c.o.R, { renk: [1, 0.24, 0.05], om: 3.6, ac: 0.4, don: 1, ci: 0.6, koyu: 1 });
    yanik(x, z, c.o.R * 0.75, 3.6);
    sarsinti(x, z, 2.6, RENK.kor, 0.6);
    kayalar(x, z, 1.4, 14, 0.34, 6);
    if (R0) nesne(R0, "volcano", -x, z, { boy: 0.055, sure: 4 });
    el(c, RENK.kor, 1.2);
  },
  kor_devi(c) {
    yerIz(0, c.x, c.z, 4.4, { renk: [1, 0.22, 0.05], om: 2, ac: 0.3, don: 1.6, ci: 0.55, koyu: 1, guc: 0.7 });
    alevler(c.x, c.z, 2.8, 10, 1.6, { om: 1.2, halka: true });
  },
});

/* ---------- Alan vuruşları ("imp") ---------- */
const yildirimDus = (x, z, b = 9, renk = GOK) => {
  const y = yuk(x, z);
  simsek(x, y, z, b, renk, 0.26, 0, 1.5);
  simsek(x + ara(-0.4, 0.4), y, z + ara(-0.4, 0.4), b * 0.94, [0.8, 0.92, 1], 0.16, 0.05, 1.3);
  halka(x, z, 2.4, renk, 0.34);
  kivilcim(x, y + 0.3, z, 16, [0.75, 0.88, 1], 7);
  yanik(x, z, 0.9, 1.4, renk);
  isik(x, y + 1.6, z, 11, renk, 3.2, 0.28);
};
Object.assign(IMP, {
  yer_yaran(x, z, r) {
    const y = yuk(x, z);
    sarsinti(x, z, r, RENK.altin, 1);
    yerIz(4, x, z, r * 0.98, { doku: S.catlak, renk: [0.95, 0.5, 0.14], om: 3.4, ac: 0.07, koyu: 0.95, ci: 0.4, bas: Math.random() * TAU });
    kayalar(x, z, r * 0.62, 20, 0.36, 7.5);
    tozHalkasi(x, z, r, 18, 1.3);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.3, q = r * 0.7; sutun(x + Math.cos(a) * q, z + Math.sin(a) * q, RENK.altin, 3, 0.8, 0.45, 0.8, i * 0.025); }
    kivilcim(x, y + 0.5, z, 30, RENK.altin, 9, { om: 0.8 });
    isik(x, y + 1.4, z, r * 2.6, RENK.altin, 3, 0.5);
  },
  yer_yaran2: (x, z, r) => (sarsinti(x, z, r, RENK.altin, 0.6), tozHalkasi(x, z, r, 16, 1.2), kayalar(x, z, r * 0.75, 9, 0.24, 5), isik(x, yuk(x, z) + 1, z, r * 2, RENK.altin, 1.6, 0.35)),
  kirk_hucum(x, z, r) {
    const y = yuk(x, z);
    sarsinti(x, z, r, RENK.altin, 0.9);
    yildiz(x, y + 1.2, z, 4.6, RENK.altin, 0.22, 1.2);
    kivilcim(x, y + 1, z, 34, RENK.altin, 10);
    halka(x, z, r * 1.2, RENK.celik, 0.4);
    tozHalkasi(x, z, r, 14, 1.1);
    isik(x, y + 1.2, z, 11, RENK.altin, 3, 0.4);
  },
  celik_firtina(x, z, r) {
    const y = yuk(x, z), a = Math.random() * 360;
    for (let i = 0; i < 3; i++) yay(x, y + 0.6 + i * 0.42, z, a + i * 120, r - i * 0.3, i === 1 ? RENK.altin : RENK.celik, { acik: 5.4, om: 0.34, egim: [7, -10, 5][i], bekle: i * 0.03, ic: 0.5, guc: 1.15 });
    tozHalkasi(x, z, r * 0.75, 7, 0.9);
    kivilcim(x, y + 1, z, 10, RENK.celik, 7);
    isik(x, y + 1, z, 8, RENK.celik, 1.4, 0.25);
  },
  bicak_dansi(x, z, r) {
    const y = yuk(x, z), a = Math.random() * 360;
    for (let i = 0; i < 2; i++) yay(x, y + 0.75 + i * 0.5, z, a + i * 180, r - 0.2 * i, i ? MOR : GUL, { acik: 4.4, om: 0.28, egim: ara(-24, 24), bekle: i * 0.04, ic: 0.6, guc: 1.15 });
    kivilcim(x, y + 1, z, 12, GUL, 6);
    isik(x, y + 1, z, 7, GUL, 1.4, 0.25);
  },
  yildirim_totemi: (x, z, r) => (sarsinti(x, z, r, GOK, 0.7), kivilcim(x, yuk(x, z) + 0.5, z, 18, GOK, 7)),
  gogun_ofkesi: (x, z) => yildirimDus(x, z),
  buz_hapsi(x, z, r) {
    const y = yuk(x, z);
    AN.buz(x, z, r, true);
    buzlar(x, z, r * 0.15, r * 0.95, 30, 2.5, { om: 2.5, yay: 0.3 });
    kure(x, y + 1, z, r * 1.7, RENK.buz, 0.5, 0.8);
    cicek(S.kar, x, y + 0.4, z, r * 0.8, 22, [0.8, 0.94, 1], { b: 0.26, hiz: 1.5, om: 2 });
    isik(x, y + 1.4, z, r * 2.6, RENK.buz, 2.6, 0.7);
  },
  yildiz_yagmuru(x, z, r) {
    const y = yuk(x, z);
    yildiz(x, y + 0.8, z, 4, [0.95, 0.8, 1], 0.24, 1.3);
    halka(x, z, r * 0.95, MOR, 0.36);
    kivilcim(x, y + 0.4, z, 18, [0.92, 0.72, 1], 7);
    kure(x, y + 0.6, z, 2.4, MOR, 0.3, 0.9);
    yanik(x, z, 1.1, 1.6, MOR);
    isik(x, y + 1.2, z, 9, MOR, 2.4, 0.35);
  },
  kara_delik: (x, z, r) => (halka(x, z, r, MOR, 0.5, { p: 0.6 }), isik(x, yuk(x, z) + 1.4, z, r * 1.6, MOR, 1.4, 0.4)),
  kara_delik2(x, z, r) {
    const y = yuk(x, z);
    sarsinti(x, z, r, MOR, 1);
    kure(x, y + 1.5, z, r * 1.7, MOR, 0.5, 1.1);
    yildiz(x, y + 1.6, z, 7, [0.95, 0.8, 1], 0.28, 1.4);
    kivilcim(x, y + 1.4, z, 46, [0.86, 0.6, 1], 12, { om: 0.9, g: 4 });
    duman(x, y + 1, z, r * 0.6, 12, 2, { renk: [0.12, 0.06, 0.2], k: 0.7, om: 1.5, hiz: 3 });
    kozler(x, y, z, r * 0.8, 26, MOR, { hiz: 3, om: 1.6 });
    isik(x, y + 2, z, r * 2.8, MOR, 3.6, 0.6);
  },
  sahin_dalisi(x, z, r) {
    const y = yuk(x, z), t = [1, 0.8, 0.36];
    sarsinti(x, z, r, t, 0.9);
    yanik(x, z, r * 0.6, 1.8, [0.9, 0.6, 0.2]);
    for (const s of [40, -40]) yay(x, y + 0.8, z, Math.random() * 360, r * 0.85, t, { acik: 2.6, egim: s, om: 0.34, guc: 1.3 });
    cicek(S.tuy, x, y + 0.4, z, r * 0.7, 26, [1, 0.94, 0.8], { b: 0.26, hiz: 2.6, om: 2 });
    kivilcim(x, y + 0.6, z, 26, t, 8);
    tozHalkasi(x, z, r, 14, 1.2);
    isik(x, y + 1.4, z, r * 2.4, t, 2.6, 0.45);
  },
  ejder_oku(x, z, r) {
    IMP.meteor(x, z, r * 1.1);
    alevHalkasi(x, z, r);
    yanik(x, z, r * 0.9, 3);
  },
  magma_yumrugu(x, z, r) {
    const y = yuk(x, z);
    sarsinti(x, z, r, RENK.kor, 0.8);
    yanik(x, z, r * 0.95, 2.6);
    patlama(x, y + 0.8, z, 1.5, { om: 0.7, k: 0.5 });
    kayalar(x, z, r * 0.5, 13, 0.28, 7);
    for (let i = kac(20); i--; ) { const a = Math.random() * TAU, h = ara(1.5, 4); zerre(S.kor, x, y + 0.3, z, { ...renkli([1, ara(0.35, 0.6), 0.1], 1.7), vx: Math.cos(a) * h, vy: ara(5, 9), vz: Math.sin(a) * h, g: 15, om: ara(0.7, 1.1), b0: ara(0.16, 0.34), b1: 0.08, gi: 0.02, ci: 0.3 }); }
    alevler(x, z, r * 0.6, 8, 1.4, { bekle: 0.08 });
    isik(x, y + 1, z, r * 3, RENK.kor, 3, 0.5);
  },
  volkan: (x, z, r) => IMP.volkan2(x, z, r * 0.8),
  volkan2(x, z, r) {
    const y = yuk(x, z);
    patlama(x, y + 1.6, z, r * 0.6, { n: 2, om: 0.85 });
    for (let i = kac(24); i--; ) { const a = Math.random() * TAU, h = ara(0.6, 3.4); zerre(S.kor, x, y + 1.8, z, { ...renkli([1, ara(0.32, 0.62), 0.08], 1.8), vx: Math.cos(a) * h, vy: ara(7, 13), vz: Math.sin(a) * h, g: 16, om: ara(0.9, 1.5), b0: ara(0.18, 0.4), b1: 0.1, gi: 0.02, ci: 0.3 }); }
    kayalar(x, z, r * 0.4, 7, 0.26, 8);
    alevHalkasi(x, z, r * 0.8);
    yanik(x, z, r * 0.6, 1.8);
    duman(x, y + 2.4, z, 0.7, 4, 1.5, { renk: [0.17, 0.14, 0.13], k: 0.55, om: 1.7, yuksel: 1.8 });
    isik(x, y + 2, z, r * 3, RENK.kor, 3.2, 0.45);
  },
  kor_devi(x, z, r) {
    const y = yuk(x, z);
    sarsinti(x, z, r, RENK.kor, 0.8);
    yanik(x, z, r * 0.9, 3);
    kayalar(x, z, r * 0.6, 18, 0.34, 8);
    patlama(x, y + 1.2, z, r * 0.42, { om: 0.9 });
    alevHalkasi(x, z, r * 0.9);
    kivilcim(x, y + 0.6, z, 24, RENK.kor, 9, { om: 0.9, b: 0.1 });
    isik(x, y + 2, z, r * 2.6, RENK.kor, 2.8, 0.7);
  },
});

/* ---------- Ara görüntüler ("bcr") ve sesler ---------- */
const gogus = (w, X, Z) => [-X, w.session.Data.Zone.Height(X, Z) + 1.1, Z];
const ARA = {
  celik_firtina: (w, o, v) => (v && (v.$h ??= { k: -1, son: -9, hazir: null, ad: null, yet: null }).yet !== undefined && (v.$h.yet = "celik_firtina"), ayakta(v) && izBasla(v, RENK.celik, { om: 0.8 })),
  bin_kesik(w, o, v) {
    const [x, y, z] = gogus(w, o.X, o.Z), a = Math.random() * 360;
    yay(x, y, z, a, 2.1, o.N % 2 ? RENK.kan : [1, 0.86, 0.9], { egim: ara(-80, 80), om: 0.2, acik: 2.4, guc: 1.3, ic: 0.6 });
    kivilcim(x, y, z, o.N === 8 ? 26 : 6, RENK.kan, o.N === 8 ? 9 : 5);
    if (o.N === 8) yildiz(x, y, z, 5, RENK.kan, 0.24, 1.3), yay(x, y, z, a + 90, 2.6, RENK.kan, { egim: 48, om: 0.3, guc: 1.4 }), yay(x, y, z, a + 90, 2.6, RENK.kan, { egim: -48, om: 0.3, guc: 1.4, bekle: 0.04 });
    isik(x, y, z, 6, RENK.kan, 1.6, 0.2);
    if (v?.$h) v.$h.yet = ["V3", "V4", "V2"][o.N % 3];
  },
  yildirim_totemi(w, o) {
    if (o.N === 0) {
      const x = -o.X, z = o.Z, y = yuk(x, z);
      nesne(w, "dikit", o.X, o.Z, { boy: 0.62, sure: o.Dur || 10, don: Math.random() * 360 });
      kayalar(x, z, 0.7, 9, 0.22, 4);
      yerIz(1, x, z, 2, { renk: GOK, om: 10, ac: 0.4, don: 1, ci: 0.92 });
      for (let i = 0; i < 20; i++) sonraYap(0.3 + i * 0.5, () => { const a = Math.random() * TAU; ark(x + Math.cos(a) * 0.4, y + 0.3, z + Math.sin(a) * 0.4, x - Math.cos(a) * 0.25, y + 1.9, z - Math.sin(a) * 0.25, GOK, { om: 0.14, kal: 0.09, dal: 1 }); });
      return;
    }
    const y = yuk(-o.X, o.Z) + 2;
    ark(-o.X, y, o.Z, ...gogus(w, o.X2, o.Z2), GOK, { kal: 0.24 });
    parla(-o.X, y, o.Z, 1.6, GOK, 0.2);
  },
  simsek_zinciri: (w, o) => ark(...gogus(w, o.X, o.Z), ...gogus(w, o.X2, o.Z2), [0.52, 0.6, 1], { kal: 0.3 - o.N * 0.03, om: 0.26, dal: 9 }),
  yildiz_yagmuru(w, o) {
    const x = -o.X, z = o.Z, y = yuk(x, z);
    atis({ x: x + 4, y: y + 13, z: z - 3, son: [x, y + 0.4, z], om: 0.38, e: EN.kure([0.86, 0.6, 1], 0.55, 2), sessiz: true, yay: 0 });
  },
  kor_zirhi: (w, o) => (alevHalkasi(-o.X, o.Z, 2.1), isik(-o.X, yuk(-o.X, o.Z) + 1, o.Z, 6, RENK.kor, 1.2, 0.4)),
};
/* [ses, yükseklik, perde]; "imp" olayında oyunun hep çaldığı ateş sesinin yerine geçer */
const SES = {
  yer_yaran: ["slam", 1, 0.8], yer_yaran2: ["slam", 0.6, 0.65], kirk_hucum: ["slam", 0.9, 1.1], celik_firtina: ["swing", 0.75, 0.75], bicak_dansi: ["swing", 0.7, 1.35],
  yildirim_totemi: ["simsek", 0.6, 1], gogun_ofkesi: ["simsek", 0.8, 0.9], buz_hapsi: ["ice", 1, 0.8], yildiz_yagmuru: ["ice", 0.6, 1.5], kara_delik: ["buff", 0.8, 0.5], kara_delik2: ["slam", 1, 0.6],
  sahin_dalisi: ["slam", 0.9, 1.2], ejder_oku: ["fire", 1, 0.75], magma_yumrugu: ["fire", 0.9, 0.85], volkan: ["fire", 0.8, 0.7], volkan2: ["fire", 0.7, 0.8], kor_devi: ["slam", 1, 0.7],
};
const BSES = { bin_kesik: ["swing", 0.6, 1.4], simsek_zinciri: ["simsek", 0.55, 1.25], yildirim_totemi: ["simsek", 0.45, 1.3] };
const BAS = { sancak_andi: ["horn", 0.9, 0.95], golge_ikizi: ["buff", 0.8, 0.7], tas_ata: ["slam", 0.8, 0.7], yasam_agaci: ["heal", 0.9, 0.85], ruzgar_adimi: ["buff", 0.8, 1.3], kor_zirhi: ["fire", 0.8, 1.1], sahin_dalisi: ["growl", 0.6, 2.1], kara_delik: ["buff", 0.9, 0.45], gogun_ofkesi: ["simsek", 0.6, 0.6] };
const SARS = { yer_yaran: 1.1, yer_yaran2: 0.6, kirk_hucum: 0.8, gogun_ofkesi: 0.45, kara_delik2: 1.1, sahin_dalisi: 0.8, ejder_oku: 0.9, magma_yumrugu: 0.6, volkan2: 0.5, kor_devi: 0.9 };
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T !== "bcr" && !((o.T === "imp" || o.T === "skl") && (o.S in SES || o.S in BAS))) return eski(o);
  R0 = this;
  FX.yer(this.session.Data.Zone);
  const u = Math.hypot(o.X - this.session.SelfPos.X, o.Z - this.session.SelfPos.Z), s = this.sound;
  if (o.T === "bcr") {
    ARA[o.S]?.(this, o, this.Find(o.Src));
    const q = BSES[o.S];
    if (q && !(o.S === "yildirim_totemi" && !o.N)) s.Play(q[0], q[1], u, q[2] * ara(0.94, 1.06));
    return;
  }
  const q = o.T === "imp" ? SES[o.S] : BAS[o.S];
  if (!q) return eski(o);
  const cal = s.Play;
  s.Play = () => {};
  try {
    eski(o);
  } finally {
    Object.hasOwn(s, "Play") ? delete s.Play : (s.Play = cal);
  }
  s.Play(q[0], q[1], u, q[2] * ara(0.95, 1.05));
  if (o.T === "imp" && SARS[o.S] && u < 16) this.rig.Shake(SARS[o.S]);
});
yontem(E.WorldRenderer, "Skill", function (eski, o, ...a) {
  R0 = this;
  return eski(o, ...a);
});
void V;
void kanli;
