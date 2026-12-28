// ELDORIA 3.0.0: sekiz yolun yeni becerilerinin görüntüleri ve sesleri. Kuralları yetenek.js'te, ortak parçalar efekt.js ile beceri_efekt.js'te.
import { yontem } from "./yenilikler.js";
import { FX } from "./efekt.js";
import { nesne, ark, SES, BSES, BAS, SARS, ARA } from "./beceri_efekt.js";
const { U, E } = window.eldoria;
const { S, RENK, zerre, renkli, dumanli, yay, yerIz, isik, kac, kivilcim, kozler, yildiz, duman, tozHalkasi, alevler, halka, kayalar, cicek, sutun, simsek, kure, yanik, sarsinti, sonraYap, atis, EN, MERMI, IMP, YET, el, halkaDik, izBasla, yuk, ara } = FX;
const TAU = Math.PI * 2;
/* Yolların renkleri */
const ENJ = [0.26, 0.66, 1], ENJ2 = [0.72, 0.93, 1], RUN = [0.95, 0.02, 0.08], RUN2 = [1, 0.3, 0.2], KARA = [0.48, 0.05, 1], KARA2 = [1, 0.08, 0.42], KOYU = [0.1, 0.03, 0.13], EJD = [1, 0.5, 0.12], EJD2 = [1, 0.86, 0.5], SIM = [0.45, 0.72, 1], SIM2 = [0.86, 0.95, 1], RZG = [0.4, 0.95, 0.88], KAN = [1, 0.16, 0.08];
const ayakta = (v) => v && !U.$dead(v);
const surer = (c, sure, ara_, fn) => { for (let i = 1; i < sure / ara_; i++) sonraYap(i * ara_, () => { if (!ayakta(c.v)) return; const p = c.v.transform.position; fn(-p.x, p.y, p.z, i); }); };
/** Yere koşut ışık halkası; goz: ekrana dönük olanı */
const cember = (x, y, z, r, renk, om, da = 3) => zerre(S.halka, x, y, z, { ...renkli(renk, 0.95), mod: 3, ax: 0.02, ay: 1, az: 0.02, om, b0: r * 0.8, b1: r, da, gi: 0.12, ci: 0.45 });
const gozHalka = (x, y, z, r, renk, om, da = 3) => zerre(S.halka, x, y, z, { ...renkli(renk, 1.1), om, b0: r * 0.8, b1: r, da, gi: 0.12, ci: 0.45, one: 0.2 });
const gogus = (w, X, Z) => [-X, w.session.Data.Zone.Height(X, Z) + 1.1, Z];
let R0 = null;
yontem(E.WorldRenderer, "Skill", function (eski, o, ...a) {
  R0 = this;
  return eski(o, ...a);
});
/** Işıktan kesik: bir eksen boyunca uzun, ince parıltı */
const cizik = (x, y, z, ax, ay, az, boy, kal, renk, om = 0.3, o = {}) => zerre(S.kesik, x, y, z, { ...renkli(renk, 1.2), mod: 1, ax, ay, az, b0: kal, b1: kal * 0.25, en: boy / kal, om, gi: 0.03, ci: 0.45, ...o });
/** Hedefe uçan hilal: enerji kılıcının dalgası */
const hilal = (renk, ic, b) => ({ renk, bas: (q) => { q.h = [zerre(S.isilti, 0, 0, 0, { ...renkli(renk, 0.8), om: 9, b0: b * 2.2, b1: b * 2.2, gi: 0, ci: 1 })]; },
  iz: (q, x, y, z, yx, yy, yz) => {
    const yaw = (Math.atan2(yx, yz) * 180) / Math.PI;
    yay(x - yx * b * 0.8, y, z - yz * b * 0.8, yaw, b * 1.15, renk, { egim: q.egim ??= ara(-24, 24), om: 0.12, acik: 2.5, guc: 1.1, ic: 0.62 });
    zerre(S.kesik, x + ara(-0.4, 0.4) * b * yz, y + ara(-0.2, 0.2), z - ara(-0.4, 0.4) * b * yx, { ...renkli(ic, 1), mod: 1, ax: yx, ay: yy, az: yz, b0: 0.1, b1: 0.02, en: 9, om: 0.2, gi: 0.02, ci: 0.2 });
  },
  son: (x, y, z) => { yildiz(x, y, z, b * 3.2, ic, 0.2, 1.2); kivilcim(x, y, z, 12, renk, 6); kure(x, y, z, b * 2.4, renk, 0.28, 0.7); isik(x, y, z, 6, renk, 1.8, 0.3); } });
/** Karanlıkla karışan alev */
const karaAlev = (b, k = 1) => { const g = EN.kure(KARA, 0.5 * b, 2); return { ...g,
  iz: (q, x, y, z, yx, yy, yz) => {
    g.iz(q, x, y, z, yx, yy, yz);
    zerre(S.alev, x, y, z, { ...renkli(Math.random() < 0.5 ? KARA2 : KARA, 0.9), vx: -yx * 2, vy: 0.5, vz: -yz * 2, om: 0.34, b0: b * 1.1 * k, b1: b * 0.4, a: Math.random() * TAU, fps: 30, faz: Math.random() * 16, gi: 0.02, ci: 0.4 });
    if (Math.random() < 0.6) zerre(S.duman, x, y, z, { ...dumanli(KOYU, 0.75), om: 0.6, b0: 0.35 * b, b1: 0.95 * b, a: Math.random() * TAU, gi: 0.05, ci: 0.4 });
  },
  son: (x, y, z) => { yildiz(x, y, z, 3 * b, KARA2, 0.2, 1.1); kure(x, y, z, 2.4 * b, KARA, 0.34, 1); kivilcim(x, y, z, 14, KARA2, 6); duman(x, y, z, 0.35 * b, 5, 1, { renk: KOYU, k: 0.75, om: 0.9 }); isik(x, y, z, 7, KARA, 2.2, 0.35); } }; };
Object.assign(MERMI, {
  enerji_kilici: hilal(ENJ, ENJ2, 1.25), uc_yarik: hilal(ENJ, ENJ2, 0.8), kara_alev: karaAlev(1.15), ejder_alevi: EN.kor(0.95),
  golge_mizragi: { ...EN.kure(KARA, 0.4, 2), iz: (q, x, y, z, yx, yy, yz) => {
    EN.kure(KARA, 0.4, 2).iz(q, x, y, z, yx, yy, yz);
    cizik(x - yx * 0.5, y - yy * 0.5, z - yz * 0.5, yx, yy, yz, 2, 0.24, [0.86, 0.5, 1], 0.16);
    zerre(S.duman, x, y, z, { ...dumanli(KOYU, 0.7), om: 0.45, b0: 0.25, b1: 0.6, a: Math.random() * TAU, gi: 0.05, ci: 0.4 });
  }, son: (x, y, z) => { yildiz(x, y, z, 3.4, [0.86, 0.5, 1], 0.2, 1.2); kure(x, y, z, 2, KARA, 0.32, 1); kivilcim(x, y, z, 16, [0.8, 0.45, 1], 7); duman(x, y - 0.4, z, 0.4, 5, 0.9, { renk: KOYU, k: 0.8, om: 1.1 }); isik(x, y, z, 7, KARA, 2, 0.35); } },
});

/* ---------- Rün işaretleri: düşen kılıç, yerdeki çember ---------- */
const kilicIn = (x, z, om, boy, renk = RUN, ic = RUN2) => {
  const y = yuk(x, z);
  for (let i = 0; i < 7; i++) { const f = i / 7; cizik(x, y + 1.1 * boy + (1 - f) * 7 * boy, z, 0, 1, 0, 2.3 * boy, 0.26 * boy, renk, 0.1, { bekle: om * f, b1: 0.2 * boy }); }
  sonraYap(om, () => {
    cizik(x, y + 1.15 * boy, z, 0, 1, 0, 2.6 * boy, 0.3 * boy, ic, 0.55, { ci: 0.7 });
    cizik(x, y + 1.15 * boy, z, 0, 1, 0, 3 * boy, 0.62 * boy, renk, 0.6, { ci: 0.7 });
    for (const [ax, az] of [[1, 0], [0, 1]]) cizik(x, y + 1.85 * boy, z, ax, 0, az, 0.95 * boy, 0.18 * boy, ic, 0.55, { ci: 0.7 });
    yildiz(x, y + 0.2, z, 2.4 * boy, ic, 0.22, 1.2);
    kivilcim(x, y + 0.2, z, 12, renk, 7);
    halka(x, z, 1.7 * boy, renk, 0.35);
    kayalar(x, z, 0.4 * boy, 4, 0.16 * boy, 3.6);
    isik(x, y + 1, z, 6 * boy, renk, 2.2, 0.35);
  });
};
/** Ejder pençesi: dört yarık, yukarıdan aşağı */
const pence = (x, z, yaw, boy, renk = EJD, ic = EJD2) => {
  const y = yuk(x, z), a = (yaw * Math.PI) / 180, sx = Math.cos(a), sz = -Math.sin(a), ix = Math.sin(a), iz = Math.cos(a);
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) * 0.8 * boy, px = x + sx * s, pz = z + sz * s, b = 0.03 * i;
    for (let k = 0; k < 7; k++) {
      const f = k / 6, h = y + 0.2 + 3.4 * boy * (1 - f), il = (f - 0.6) * 1.5 * boy - Math.sin(f * 3.14) * 0.35 * boy, kal = (0.2 + 0.34 * Math.sin(Math.min(1, f + 0.12) * 3.1)) * boy;
      cizik(px + ix * il, h, pz + iz * il, ix * 0.4, -0.9, iz * 0.4, 1.5 * boy, kal * 1.7, renk, 0.42, { bekle: b + 0.018 * k, b1: kal, ci: 0.6 });
      cizik(px + ix * il, h, pz + iz * il, ix * 0.4, -0.9, iz * 0.4, 1.3 * boy, kal * 0.7, ic, 0.36, { bekle: b + 0.018 * k, b1: kal * 0.4, ci: 0.6 });
    }
    yerIz(4, px + ix * 0.5 * boy, pz + iz * 0.5 * boy, 0.7 * boy, { doku: S.catlak, renk: [renk[0], renk[1] * 0.8, renk[2]], om: 1.6, ac: 0.06, koyu: 0.95, ci: 0.4, bas: Math.random() * TAU, bekle: 0.14 });
  }
  sonraYap(0.12, () => { kivilcim(x, y + 0.4, z, 24, renk, 9); isik(x, y + 1.4, z, 9 * boy, renk, 2.6, 0.35); });
};
const KEM = [["wing1L", "wing1R", "wing2L", "wing2R", "wing3L", "wing3R"], ["fupL", "fupR", "bupL", "bupR"]];
/** Ruh hâlinde ejder: alanın üstünden süzülüp geçer */
const ejderGec = (x, z, ux, uz, sure, boy, bekle = 0) => sonraYap(bekle, () => {
  if (!R0) return;
  const y = yuk(x, z), yaw = (Math.atan2(-ux, uz) * 180) / Math.PI;
  nesne(R0, "dragon", -x, z, { sure, don: yaw, ayar(o, t) {
    const f = t / sure, k = Math.max(0.01, Math.min(1, t / 0.18, (sure - t) / 0.3)) * boy, s = (f - 0.42) * 26, X = x + ux * s, Z = z + uz * s, Y = y + 3.3 + (f - 0.45) ** 2 * 15;
    const K = (o.$kem ??= KEM.map((l) => l.map((ad) => { const b = o.g.$o.getObjectByName(ad); return b && [b, b.quaternion.clone()]; })));
    K[0].forEach((b, i) => b && (b[0].quaternion.copy(b[1]), b[0].rotateZ((i % 2 ? -1 : 1) * Math.sin(t * 7.5 - (i >> 1) * 0.75) * (i >> 1 ? 0.32 : 0.62))));
    for (const b of K[1]) if (b) b[0].quaternion.copy(b[1]), b[0].rotateX(1);
    o.g.transform.localScale = new U.Vector3(k, k, k);
    o.g.transform.position = new U.Vector3(-X, Y, Z);
    o.g.transform.rotation = U.Quaternion.Euler(f < 0.45 ? 16 : -12, yaw, 0);
    if (Math.random() < 0.8) kozler(X, Y, Z, 1.2 * boy, 2, EJD, { hiz: 0.6, om: 0.8 });
    if (f > 0.2 && f < 0.72) for (let i = 0; i < 2; i++) zerre(S.alev, X + ux * 1.6 + ara(-0.3, 0.3), Y + 0.3, Z + uz * 1.6 + ara(-0.3, 0.3), { ...renkli(EJD, 0.95), vx: ux * 5, vy: -9, vz: uz * 5, om: 0.55, b0: 0.7 * boy, b1: 2 * boy, a: Math.random() * TAU, fps: 28, faz: Math.random() * 16, gi: 0.04, ci: 0.4 });
  } });
});
const kes = (renk, renk2) => (w, o, v) => {
  const [x, y, z] = gogus(w, o.X, o.Z), a = Math.random() * 360;
  yay(x, y, z, a, 2, o.N % 2 ? renk : renk2, { egim: ara(-80, 80), om: 0.2, acik: 2.4, guc: 1.3, ic: 0.6 });
  kivilcim(x, y, z, 8, renk, 6);
  isik(x, y, z, 6, renk, 1.6, 0.2);
  if (v?.$h) v.$h.yet = ["V3", "V4", "V2"][o.N % 3];
};
/** Atılma izi: çıkıştan varışa ışık ve toz */
const atilma = (c, renk, ic) => {
  const dx = c.x - c.ox, dz = c.z - c.oz, L = Math.hypot(dx, dz);
  izBasla(c.v, renk, { om: 0.5 });
  if (L > 0.6) for (const h of [0.5, 1, 1.5]) cizik(c.ox + dx * 0.5, yuk(c.ox + dx * 0.5, c.oz + dz * 0.5) + h, c.oz + dz * 0.5, dx / L, 0, dz / L, L, h === 1 ? 0.3 : 0.14, h === 1 ? ic : renk, 0.32);
  tozHalkasi(c.ox, c.oz, 1.1, 6, 0.7);
};

Object.assign(YET, {
  /* ---- Varkhan, bedensel */
  yarma(c) {
    atilma(c, RENK.altin, [1, 0.92, 0.7]);
    const x = c.x + c.on[0] * 1.5, z = c.z + c.on[1] * 1.5;
    for (const e of [68, -52]) yay(c.x + c.on[0] * 0.5, c.y + 1.2, c.z + c.on[1] * 0.5, c.yaw, 2.7, e > 0 ? RENK.altin : [1, 0.5, 0.2], { egim: e, om: 0.3, ic: 0.55, guc: 1.35, bekle: e > 0 ? 0.06 : 0.12 });
    sonraYap(0.12, () => { yildiz(x, c.y + 1.1, z, 4, [1, 0.8, 0.4], 0.22, 1.2); kivilcim(x, c.y + 1, z, 22, RENK.altin, 9); kayalar(x, z, 0.7, 6, 0.18, 4.2); isik(x, c.y + 1, z, 8, RENK.altin, 2.4, 0.32); });
  },
  kan_ofkesi(c) {
    sarsinti(c.x, c.z, 3.2, KAN, 0.9);
    yerIz(0, c.x, c.z, 2.8, { renk: KAN, om: 2, ac: 0.25, don: 1.8, ci: 0.5 });
    sutun(c.x, c.z, KAN, 5.4, 2.2, 1, 0.8);
    halka(c.x, c.z, 4.6, KAN, 0.55);
    kozler(c.x, c.y, c.z, 1.6, 30, KAN, { hiz: 3.4, om: 1.6 });
    isik(c.x, c.y + 1.3, c.z, 11, KAN, 2.8, 0.9);
    surer(c, 10, 0.26, (x, y, z) => { const a = Math.random() * TAU; zerre(S.alev, x + Math.cos(a) * 0.42, y + ara(0.3, 1.5), z + Math.sin(a) * 0.42, { ...renkli(KAN, 0.55), vy: 1.2, om: 0.5, b0: 0.34, b1: 0.12, fps: 28, faz: Math.random() * 16, a: 0, gi: 0.1, ci: 0.5 }); });
  },
  /* ---- Varkhan, zihinsel */
  enerji_kilici(c) {
    izBasla(c.v, ENJ, { om: 0.5 });
    yay(c.x + c.on[0] * 0.6, c.y + 1.2, c.z + c.on[1] * 0.6, c.yaw, 2.9, ENJ, { egim: 34, om: 0.3, ic: 0.5, guc: 1.35, bekle: 0.08 });
    sonraYap(0.12, () => halkaDik(c, ENJ2));
    isik(c.x, c.y + 1.3, c.z, 7, ENJ, 2, 0.35);
  },
  uc_yarik(c) {
    izBasla(c.v, ENJ, { om: 0.8 });
    yerIz(0, c.x, c.z, 2, { renk: ENJ, om: 0.8, ac: 0.15, don: 5, ci: 0.5 });
    for (const [e, b] of [[30, 0.05], [-10, 0.13], [-46, 0.21]]) yay(c.x + c.on[0] * 0.5, c.y + 1.15, c.z + c.on[1] * 0.5, c.yaw + e * 0.4, 2.7, e > 0 ? ENJ : ENJ2, { egim: e, om: 0.28, ic: 0.55, guc: 1.25, bekle: b });
    isik(c.x, c.y + 1.3, c.z, 7, ENJ, 1.8, 0.4);
  },
  demir_irade(c) {
    kure(c.x, c.y + 1.05, c.z, 3.4, ENJ, 0.8, 0.9);
    yerIz(1, c.x, c.z, 2.3, { renk: ENJ, om: 1.8, ac: 0.25, don: 0.9, ci: 0.5 });
    halka(c.x, c.z, 3.4, ENJ2, 0.5);
    kivilcim(c.x, c.y + 1.1, c.z, 18, ENJ2, 5);
    isik(c.x, c.y + 1.2, c.z, 9, ENJ, 2.2, 0.7);
    surer(c, c.o.Dur || 7, 0.5, (x, y, z, i) => cember(x, y + 0.45 + (i % 3) * 0.6, z, 1.2, i % 2 ? ENJ : ENJ2, 0.6, i % 2 ? 4 : -4));
  },
  agir_hava(c) {
    izBasla(c.v, ENJ, { om: 0.5 });
    yerIz(1, c.hx, c.hz, c.o.R, { renk: ENJ, om: 1.6, ac: 0.25, don: -1.6, ci: 0.6, koyu: 0.9 });
    const y = yuk(c.hx, c.hz);
    for (let i = kac(16); i--; ) { const a = Math.random() * TAU, q = c.o.R * Math.sqrt(Math.random()), x = c.hx + Math.cos(a) * q, z = c.hz + Math.sin(a) * q; cizik(x, y + 4, z, 0, -1, 0, 2.6, 0.12, ENJ, 0.34, { bekle: Math.random() * 0.3, vy: -9 }); }
    for (let i = 0; i < 3; i++) cember(c.hx, y + 3.6 - i * 0.6, c.hz, c.o.R * (1.3 - i * 0.2), ENJ2, 0.5, 2);
  },
  ic_guc(c) {
    yerIz(1, c.x, c.z, 2.6, { renk: ENJ, om: 2, ac: 0.3, don: 1.6, ci: 0.5 });
    sutun(c.x, c.z, ENJ, 6, 1.7, 1, 0.55);
    halka(c.x, c.z, 4, ENJ2, 0.6);
    kozler(c.x, c.y, c.z, 1.5, 28, ENJ, { hiz: 3, om: 1.6 });
    isik(c.x, c.y + 1.4, c.z, 10, ENJ, 2.6, 0.9);
    surer(c, 10, 0.32, (x, y, z, i) => { const a = i * 0.8; for (const s of [0, Math.PI]) zerre(S.isilti, x + Math.cos(a + s) * 0.8, y + 0.4 + ((i * 0.23) % 1.6), z + Math.sin(a + s) * 0.8, { ...renkli(ENJ, 1.1), vx: -Math.sin(a + s) * 1.8, vy: 0.8, vz: Math.cos(a + s) * 1.8, om: 0.5, b0: 0.2, b1: 0.05, gi: 0.1, ci: 0.4 }); });
  },
  enerji_patlamasi(c) {
    izBasla(c.v, ENJ, { om: 0.7 });
    for (let i = kac(22); i--; ) { const a = Math.random() * TAU, r = ara(2.4, 4), h = ara(0.4, 2.6); zerre(S.kesik, c.x + Math.cos(a) * r, c.y + h, c.z + Math.sin(a) * r, { ...renkli(ENJ2, 1), mod: 1, ax: -Math.cos(a), ay: 0, az: -Math.sin(a), vx: -Math.cos(a) * r * 4, vz: -Math.sin(a) * r * 4, b0: 0.1, b1: 0.04, en: 9, om: 0.24, gi: 0.02, ci: 0.3 }); }
    kure(c.x, c.y + 1.4, c.z, 2.2, ENJ2, 0.3, 1);
    isik(c.x, c.y + 1.4, c.z, 8, ENJ, 2.4, 0.4);
  },
  /* ---- Nyrak */
  gizlen(c) {
    duman(c.x, c.y + 0.5, c.z, 1.2, 16, 1.8, { renk: [0.09, 0.05, 0.17], k: 0.9, om: 1.6, hiz: 1.6 });
    yerIz(3, c.x, c.z, 2.3, { renk: RENK.golge, om: 1.4, ac: 0.25, don: -1.8, ci: 0.5, koyu: 0.8 });
    kure(c.x, c.y + 1, c.z, 2.6, RENK.golge, 0.4, 0.7);
    isik(c.x, c.y + 1.2, c.z, 6, RENK.golge, 1.4, 0.5);
    surer(c, 7, 0.5, (x, y, z) => zerre(S.duman, x + ara(-0.3, 0.3), y + ara(0.1, 0.8), z + ara(-0.3, 0.3), { ...dumanli([0.1, 0.06, 0.18], 0.4), om: 0.9, b0: 0.4, b1: 1, a: Math.random() * TAU, gi: 0.2, ci: 0.5 }));
  },
  /* ---- Azrakar, büyülü silah */
  run_kesisi(c) {
    const x = c.x + c.on[0] * 1.7, z = c.z + c.on[1] * 1.7;
    izBasla(c.v, RUN, { om: 0.5 });
    for (const e of [70, 52]) yay(c.x + c.on[0] * 0.5, c.y + 1.2, c.z + c.on[1] * 0.5, c.yaw, 2.8, e > 60 ? RUN : RUN2, { egim: e, om: 0.3, ic: 0.55, guc: 1.35, bekle: 0.1 });
    sonraYap(0.24, () => { yerIz(3, x, z, 1.5, { renk: RUN, om: 0.9, ac: 0.08, don: 2, ci: 0.5, koyu: 0.8 }); yildiz(x, c.y + 1.1, z, 4, RUN2, 0.22, 1.2); kivilcim(x, c.y + 1, z, 20, RUN, 8); isik(x, c.y + 1, z, 7, RUN, 2.4, 0.35); });
  },
  zirh_sokumu(c) {
    const x = c.x + c.on[0] * 1.7, z = c.z + c.on[1] * 1.7;
    izBasla(c.v, RUN, { om: 0.45 });
    yay(c.x + c.on[0] * 0.5, c.y + 1.1, c.z + c.on[1] * 0.5, c.yaw, 2.7, RUN, { egim: -36, om: 0.28, ic: 0.5, guc: 1.3, bekle: 0.1, ters: true });
    sonraYap(0.24, () => { gozHalka(x, c.y + 1.1, z, 1.7, RUN, 0.4, 7); kayalar(x, z, 0.4, 7, 0.13, 4.4, [0.4, 0.38, 0.42]); kivilcim(x, c.y + 1.1, z, 20, [1, 0.8, 0.6], 8); yildiz(x, c.y + 1.1, z, 3, RUN2, 0.2, 1.1); isik(x, c.y + 1, z, 6, RUN, 2, 0.3); });
  },
  runlu_kilic(c) {
    yerIz(3, c.x, c.z, 2.6, { renk: RUN, guc: 0.7, om: 2.2, ac: 0.25, don: 1.4, ci: 0.5 });
    sutun(c.x, c.z, RUN, 5.6, 1.7, 1, 0.8);
    halka(c.x, c.z, 3.4, RUN, 0.5);
    kozler(c.x, c.y, c.z, 1.4, 24, RUN, { hiz: 2.6, om: 1.6 });
    isik(c.x, c.y + 1.6, c.z, 9, RUN, 2.4, 0.8);
    surer(c, c.o.Dur || 12, 0.13, () => { const h = c.v.gameObject.$o.getObjectByName("propR")?.matrixWorld.elements; if (h) { const f = ara(0.2, 1); zerre(S.kor, h[12] - h[4] * 0 + h[8] * f, h[13] + h[9] * f, h[14] + h[10] * f, { ...renkli(Math.random() < 0.4 ? RUN2 : RUN, 1.2), vy: ara(0.3, 0.9), om: 0.5, b0: 0.12, b1: 0.03, gi: 0.05, ci: 0.4 }); } });
  },
  karanlik_hamle(c) {
    for (const [x, z] of [[c.ox, c.oz], [c.x, c.z]]) duman(x, yuk(x, z) + 0.7, z, 0.5, 8, 1.3, { renk: KOYU, k: 0.85, om: 1 }), kure(x, yuk(x, z) + 1, z, 2.5, RUN, 0.32, 0.8);
    atilma(c, RUN, RUN2);
    yay(c.x + c.on[0] * 0.5, c.y + 1.15, c.z + c.on[1] * 0.5, c.yaw, 2.7, RUN, { egim: 30, om: 0.3, ic: 0.5, guc: 1.35, bekle: 0.08 });
    isik(c.x, c.y + 1, c.z, 7, RUN, 2, 0.4);
  },
  ruh_emen(c) {
    izBasla(c.v, RUN, { om: 0.9 });
    yerIz(3, c.x, c.z, c.o.R || 4, { renk: RUN, guc: 0.7, om: 1.2, ac: 0.2, don: -3, ci: 0.5, koyu: 0.9 });
    cember(c.x, c.y + 1.1, c.z, 3.2, KARA2, 0.5, -6);
  },
  run_kiyameti(c) {
    izBasla(c.v, RUN, { om: 0.6 });
    yerIz(3, c.x, c.z, c.o.R || 5.2, { renk: RUN, guc: 0.6, om: 2.4, ac: 0.3, don: 1.2, ci: 0.6, koyu: 0.95 });
    kilicIn(c.x + c.on[0] * 1.2, c.z + c.on[1] * 1.2, 0.2, 1.25);
    duman(c.x, c.y + 6.5, c.z, 2.8, 8, 3, { renk: KOYU, k: 0.6, om: 2.2, hiz: 0.5, yuksel: 0.1 });
  },
  /* ---- Azrakar, kara büyü */
  kara_alev: (c) => (el(c, KARA, 1.2), halkaDik(c, KARA2)),
  golge_mizragi: (c) => (el(c, KARA, 1.3), halkaDik(c, [0.86, 0.5, 1]), duman(c.x + c.on[0] * 0.8, c.y + 1.2, c.z + c.on[1] * 0.8, 0.3, 4, 0.8, { renk: KOYU, k: 0.7, om: 0.8 })),
  ruh_zinciri: (c) => el(c, KARA2, 1.1),
  karanlik_kalkan(c) {
    kure(c.x, c.y + 1.05, c.z, 3.5, KARA, 0.9, 0.9);
    yerIz(3, c.x, c.z, 2.4, { renk: KARA, om: 1.8, ac: 0.3, don: 1.2, ci: 0.5, koyu: 0.8 });
    halka(c.x, c.z, 3.6, KARA2, 0.5);
    duman(c.x, c.y + 0.5, c.z, 1, 9, 1.4, { renk: KOYU, k: 0.7, om: 1.4, hiz: 1 });
    isik(c.x, c.y + 1.2, c.z, 9, KARA, 2.2, 0.8);
    surer(c, 8, 0.5, (x, y, z, i) => cember(x, y + 1.05, z, 1.35, i % 2 ? KARA : KARA2, 0.7, i % 2 ? 5 : -5));
  },
  kara_gunes(c) {
    const x = c.hx, z = c.hz, r = c.o.R, d = c.o.Dur || 0.95, y = yuk(x, z);
    el(c, KARA2, 1.3);
    yerIz(3, x, z, r, { renk: KARA2, guc: 0.65, om: d + 0.5, ac: 0.3, don: 1.6, ci: 0.7, koyu: 0.95 });
    yerIz(5, x, z, r, { renk: KARA2, om: d, dolar: true, koyu: 0, gi: 0.1, ci: 0.95, guc: 0.4 });
    gunesIn(x, y, z, d, 1);
  },
  /* ---- Elyndra, ejderha gücü */
  ejder_alevi: (c) => (el(c, EJD, 1.3), halkaDik(c, EJD), kozler(c.x + c.on[0], c.y + 1.2, c.z + c.on[1], 0.4, 8, EJD, { hiz: 1.6, om: 0.7 })),
  ejder_pencesi(c) {
    el(c, EJD, 1.1);
    yerIz(0, c.hx, c.hz, c.o.R, { renk: EJD, om: 0.8, ac: 0.12, don: 2.4, ci: 0.6, koyu: 0.8 });
    sonraYap(0.16, () => pence(c.hx, c.hz, c.yaw, c.o.R / 2.6));
  },
  ejder_gozu(c) {
    yerIz(0, c.x, c.z, 3.2, { renk: EJD, om: 2.2, ac: 0.3, don: 1.1, ci: 0.5 });
    halka(c.x, c.z, 8, EJD, 0.8, { p: 0.7 });
    const y = c.y + 3.2;
    for (let i = 0; i < 4; i++) gozHalka(c.x, y, c.z, 1.5 - i * 0.22, i % 2 ? EJD2 : EJD, 1.3, i % 2 ? 1.5 : -1.5);
    cizik(c.x, y, c.z, 0, 1, 0, 1.15, 0.3, [1, 0.3, 0.05], 1.3, { ci: 0.7 });
    kozler(c.x, c.y, c.z, 2, 26, EJD2, { hiz: 2.4, om: 1.6 });
    isik(c.x, c.y + 2.2, c.z, 11, EJD, 2.6, 1);
    surer(c, c.o.Dur || 12, 0.6, (x, yy, z, i) => cember(x, yy + 0.1, z, 1.3, EJD, 0.6, i % 2 ? 2 : -2));
  },
  ejder_pulu(c) {
    kure(c.x, c.y + 1.05, c.z, 3.3, EJD, 0.7, 0.8);
    halka(c.x, c.z, 3.2, EJD2, 0.5);
    for (let i = kac(26); i--; ) { const a = Math.random() * TAU, h = ara(0.2, 2); zerre(S.kesik, c.x + Math.cos(a) * 1.5, c.y + h, c.z + Math.sin(a) * 1.5, { ...renkli(EJD2, 1.1), mod: 1, ax: 0, ay: 1, az: 0, vx: -Math.cos(a) * 2.2, vz: -Math.sin(a) * 2.2, b0: 0.24, b1: 0.12, en: 1.8, om: 0.45, bekle: Math.random() * 0.25, gi: 0.05, ci: 0.4 }); }
    isik(c.x, c.y + 1.2, c.z, 9, EJD, 2.2, 0.7);
    surer(c, 10, 0.4, (x, y, z, i) => { const a = i * 1.1; for (const s of [0, 2.1, 4.2]) zerre(S.kesik, x + Math.cos(a + s) * 0.85, y + ara(0.5, 1.7), z + Math.sin(a + s) * 0.85, { ...renkli(EJD, 0.9), mod: 1, ax: 0, ay: 1, az: 0, vx: -Math.sin(a + s) * 1.6, vz: Math.cos(a + s) * 1.6, b0: 0.18, b1: 0.06, en: 2, om: 0.42, gi: 0.1, ci: 0.4 }); });
  },
  kanat_vurusu(c) { kanat(c.x, c.z, c.yaw, c.o.R || 4.8); },
  kadim_ejder(c) {
    const x = c.hx, z = c.hz, r = c.o.R;
    el(c, EJD, 1.4);
    yerIz(0, x, z, r, { renk: EJD, om: 2.6, ac: 0.35, don: 1, ci: 0.65, koyu: 0.9 });
    duman(x, yuk(x, z) + 9, z, 3, 8, 3.4, { renk: [0.16, 0.07, 0.03], k: 0.55, om: 2.4, hiz: 0.5, yuksel: 0.1 });
    ejderGec(x, z, c.on[0], c.on[1], 1.9, 0.9, 0.1);
  },
  /* ---- Elyndra, iyileştirme gücü */
  simsek_oku: (c) => (el(c, SIM, 1.2), halkaDik(c, SIM)),
  arinma(c) {
    const B = [0.75, 1, 0.94];
    yerIz(1, c.x, c.z, 4.4, { renk: RENK.ruh, om: 2, ac: 0.4, don: 0.8, ci: 0.5 });
    sutun(c.x, c.z, B, 7, 2.6, 1.2, 0.9);
    for (let i = 0; i < 3; i++) halka(c.x, c.z, 3 + i * 2.2, i % 2 ? B : RENK.ruh, 0.7, { p: 0.7, bekle: i * 0.12 });
    cicek(S.yaprak, c.x, c.y + 0.2, c.z, 2.2, 16, B, { b: 0.2, hiz: 2.2, om: 1.6 });
    kozler(c.x, c.y, c.z, 2.4, 26, B, { hiz: 2.6, om: 1.6 });
    kure(c.x, c.y + 1.05, c.z, 3, B, 0.6, 0.7);
    isik(c.x, c.y + 1.5, c.z, 11, [0.6, 1, 0.9], 2.6, 0.9);
  },
  ruzgar_kutsamasi(c) {
    for (let i = 0; i < 3; i++) halka(c.x, c.z, 2.6 + i * 2, RZG, 0.6, { p: 0.65, bekle: i * 0.1 }), cember(c.x, c.y + 0.4 + i * 0.7, c.z, 2.2 - i * 0.3, RZG, 0.7, 6 - i);
    sutun(c.x, c.z, RZG, 5, 2, 0.9, 0.6);
    tozHalkasi(c.x, c.z, 2, 9, 0.9);
    isik(c.x, c.y + 1.2, c.z, 8, RZG, 1.8, 0.7);
    surer(c, c.o.Dur || 12, 0.27, (x, y, z) => { const a = Math.random() * TAU; for (const s of [0, 2.4]) cizik(x + Math.cos(a + s) * 0.6, y + ara(0.2, 1.6), z + Math.sin(a + s) * 0.6, -Math.sin(a + s), 0.2, Math.cos(a + s), 0.9, 0.08, RZG, 0.38, { vx: -Math.sin(a + s) * 2.4, vz: Math.cos(a + s) * 2.4 }); });
  },
  gok_gazabi(c) {
    const x = c.hx, z = c.hz, y = yuk(x, z);
    el(c, SIM, 1.4);
    yerIz(1, x, z, 5, { renk: SIM, om: 2.6, ac: 0.35, don: 1.4, ci: 0.6, koyu: 0.8 });
    duman(x, y + 9, z, 3.4, 12, 4, { renk: [0.09, 0.12, 0.22], k: 0.7, om: 3, hiz: 0.6, yuksel: 0.05 });
    for (let i = 0; i < 6; i++) sonraYap(0.15 + i * 0.3, () => isik(x + ara(-3, 3), y + 8, z + ara(-3, 3), 12, SIM, 2.4, 0.14));
  },
});
/** Kara güneş: gökte açılır, sonra düşer. Parçalar bütün yol boyunca yaşar, yalnız yerleri değişir */
const gunesIn = (x, y, z, d, b) => {
  const y0 = y + 4.7 * Math.min(1, b + 0.3), dur = d * 0.45, om = d + 0.06, B = { om, us: 7, gi: 0.02, ci: 0.92 };
  const l = [
    ...[0, 1, 2, 3, 4, 5].map((k) => zerre(S.duman, x, y0, z, { ...dumanli([0.01, 0, 0.015], 1), ...B, b0: 0.3, b1: (3.4 - k * 0.24) * b, a: k * 1.3, da: k % 2 ? 2 : -2, one: 0.1 })),
    zerre(S.halka, x, y0, z, { ...renkli([1, 0.42, 0.26], 1.5), ...B, b0: 0.3, b1: 3 * b, da: 6, one: 0.3 }),
    zerre(S.halka, x, y0, z, { ...renkli(KARA2, 1.2), ...B, b0: 0.3, b1: 3.5 * b, da: -8, one: 0.3 }),
  ];
  for (let i = 1, n = Math.floor(d / 0.03); i < n; i++) sonraYap(i * 0.03, () => {
    const t = i * 0.03, f = t < dur ? 0 : (t - dur) / (d - dur), Y = y0 + (y + 0.7 - y0) * f * f, a = Math.min(1, (t / d) * 4) * b;
    for (const p of l) if (p) p.yy = Y;
    if (i % 2) return;
    const q = Math.random() * TAU;
    cizik(x + Math.cos(q) * 2 * a, Y + Math.sin(q) * 2 * a, z, Math.cos(q), Math.sin(q), 0, 1.5 * a, 0.16, KARA2, 0.2);
    if (f > 0) zerre(S.alev, x + ara(-0.5, 0.5), Y + 1.5 * b, z + ara(-0.5, 0.5), { ...renkli(KARA2, 0.7), vy: 3, om: 0.35, b0: 1.5 * b, b1: 0.5, a: Math.random() * TAU, fps: 30, faz: Math.random() * 16, gi: 0.02, ci: 0.4 });
  });
  isik(x, y + 4, z, 13 * b, KARA2, 2, d);
};
/** Ejder kanatları: iki yana açılan geniş yay */
const kanat = (x, z, yaw, r) => {
  const y = yuk(x, z);
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) yay(x, y + 1 + i * 0.5, z, yaw + s * 82, r * (0.95 - i * 0.12), i === 1 ? EJD2 : EJD, { egim: s * (14 + i * 10), acik: 2.7, om: 0.42, ic: 0.45, guc: 1.15, bekle: 0.05 * i, ters: s < 0 });
  tozHalkasi(x, z, r * 0.7, 16, 1.2);
  halka(x, z, r, EJD, 0.45);
  kozler(x, y, z, r * 0.6, 20, EJD, { hiz: 3, om: 1 });
  isik(x, y + 1.4, z, r * 2, EJD, 2.4, 0.45);
};
const patla = (renk, ic, g = 1) => (x, z, r) => {
  const y = yuk(x, z);
  sarsinti(x, z, r, renk, 0.9);
  kure(x, y + 1, z, Math.min(6.4, r * 1.4) * g, renk, 0.4, 0.72);
  yildiz(x, y + 1.1, z, 4.6 * g, ic, 0.22, 1);
  kivilcim(x, y + 0.9, z, 28, ic, 10);
  halka(x, z, r, ic, 0.45);
  isik(x, y + 1.4, z, r * 2.4, renk, 2.2, 0.42);
};
const yakar = (renk, ic) => (x, z, r) => {
  const y = yuk(x, z);
  alevler(x, z, r * 0.8, 12, 1.6, { renk, om: 1 });
  kure(x, y + 0.9, z, r * 1.3, renk, 0.36, 1);
  halka(x, z, r, renk, 0.4);
  yanik(x, z, r * 0.8, 1.8, renk);
  kivilcim(x, y + 0.8, z, 20, ic, 8);
  kozler(x, y, z, r * 0.8, 16, renk, { hiz: 3, om: 1.3 });
  isik(x, y + 1.2, z, r * 2.6, renk, 2.6, 0.45);
};
Object.assign(IMP, {
  yarma2: patla(RENK.altin, [1, 0.9, 0.6], 0.8),
  agir_hava(x, z, r) {
    const y = yuk(x, z);
    sarsinti(x, z, r, ENJ, 1);
    halka(x, z, r, ENJ2, 0.4);
    kayalar(x, z, r * 0.7, 10, 0.24, 3.4);
    for (let i = kac(12); i--; ) { const a = Math.random() * TAU, q = r * Math.sqrt(Math.random()); cizik(x + Math.cos(a) * q, y + 1.1, z + Math.sin(a) * q, 0, 1, 0, 2.2, 0.2, ENJ, 0.3); }
    isik(x, y + 1.2, z, r * 2.4, ENJ, 2.6, 0.45);
  },
  enerji_patlamasi(x, z, r) {
    patla(ENJ, ENJ2, 1)(x, z, r);
    const y = yuk(x, z);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; cizik(x + Math.cos(a) * r * 0.5, y + 0.9, z + Math.sin(a) * r * 0.5, Math.cos(a), 0, Math.sin(a), r * 0.9, 0.24, i % 2 ? ENJ : ENJ2, 0.36, { vx: Math.cos(a) * 7, vz: Math.sin(a) * 7 }); }
    sutun(x, z, ENJ, 8, 2.2, 0.6, 0.55);
  },
  enerji_patlamasi2(x, z, r) { halka(x, z, r, ENJ, 0.5); halka(x, z, r * 0.8, ENJ2, 0.45, { p: 0.6 }); tozHalkasi(x, z, r * 0.6, 10, 1); isik(x, yuk(x, z) + 1, z, r * 1.8, ENJ, 1.8, 0.35); },
  run_kesisi2: patla(RUN, RUN2, 0.8),
  karanlik_hamle2: (x, z, r) => (patla(RUN, RUN2, 0.8)(x, z, r), duman(x, yuk(x, z) + 0.6, z, r * 0.5, 9, 1.6, { renk: KOYU, k: 0.8, om: 1.2, hiz: 2.4 })),
  ruh_emen(x, z, r) { const y = yuk(x, z); halka(x, z, r, RUN, 0.4); kure(x, y + 1, z, r * 1.3, RUN, 0.4, 0.8); for (let i = 0; i < 3; i++) yay(x, y + 0.7 + i * 0.5, z, Math.random() * 360, r * 0.95, i % 2 ? RUN2 : RUN, { acik: 4.4, om: 0.34, egim: ara(-16, 16), ic: 0.55, guc: 1.2, bekle: i * 0.05 }); isik(x, y + 1, z, r * 2, RUN, 2.2, 0.4); },
  run_kiyameti: (x, z, r) => (sarsinti(x, z, r * 0.7, RUN, 0.9), isik(x, yuk(x, z) + 1, z, r * 2, RUN, 2.4, 0.4)),
  run_kiyameti2: (x, z, r) => (halka(x, z, r, RUN, 0.36), isik(x, yuk(x, z) + 1, z, r * 1.8, RUN, 2, 0.3)),
  kara_alev: yakar(KARA, KARA2),
  karanlik_kalkan2: patla(KARA, KARA2),
  kara_gunes(x, z, r) {
    yakar(KARA, KARA2)(x, z, r);
    patla(KARA2, [1, 0.8, 0.7], 1.1)(x, z, r);
    const y = yuk(x, z);
    duman(x, y + 1, z, r * 0.5, 12, 2.2, { renk: KOYU, k: 0.8, om: 1.8, hiz: 2.4, yuksel: 1.2 });
    sutun(x, z, KARA2, 8, 3, 0.8, 0.8);
  },
  ejder_alevi: yakar(EJD, EJD2),
  ejder_pencesi(x, z, r) { const y = yuk(x, z); kivilcim(x, y + 0.5, z, 26, EJD, 9); kayalar(x, z, r * 0.5, 7, 0.2, 4.2); halka(x, z, r, EJD, 0.36); isik(x, y + 1, z, r * 2.6, EJD, 2.6, 0.35); },
  kanat_vurusu(x, z, r) { const y = yuk(x, z); sarsinti(x, z, r, EJD, 0.6); kivilcim(x, y + 0.8, z, 18, EJD2, 8); isik(x, y + 1, z, r * 1.8, EJD, 1.8, 0.35); },
  kadim_ejder: (x, z, r) => (yakar(EJD, EJD2)(x, z, r), sarsinti(x, z, r, EJD, 0.7)),
  kadim_ejder2(x, z, r) { alevler(x, z, r * 0.85, 12, 1.7, { om: 0.9 }); kozler(x, yuk(x, z), z, r * 0.8, 12, EJD, { hiz: 3, om: 1 }); isik(x, yuk(x, z) + 1.2, z, r * 2.2, EJD, 2.2, 0.4); },
  gok_gazabi(x, z, r) { halka(x, z, r, SIM, 0.4); isik(x, yuk(x, z) + 1.5, z, r * 3, SIM, 2.4, 0.3); },
  gok_gazabi2(x, z, r) { const y = yuk(x, z); kivilcim(x, y + 0.3, z, 16, SIM2, 8); halka(x, z, r, SIM, 0.32); yanik(x, z, r * 0.6, 1.4, SIM); isik(x, y + 1, z, r * 3, SIM, 2.6, 0.25); },
});

/* ---------- Ara görüntüler ---------- */
const zincirCiz = (renk, renk2) => (w, o) => {
  const a = gogus(w, o.X, o.Z), b = gogus(w, o.X2, o.Z2), L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n = Math.max(4, Math.round(L / 0.42));
  for (let i = 0; i <= n; i++) { const f = i / n, y = a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * 0.25; zerre(S.halka, a[0] + (b[0] - a[0]) * f, y, a[2] + (b[2] - a[2]) * f, { ...renkli(i % 2 ? renk : renk2, 1.2), om: 0.5, bekle: f * 0.06, b0: 0.5, b1: 0.34, da: i % 2 ? 6 : -6, gi: 0.03, ci: 0.6 }); }
  cizik((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.15, (a[2] + b[2]) / 2, (b[0] - a[0]) / L, 0, (b[2] - a[2]) / L, L, 0.16, renk, 0.4);
  yildiz(b[0], b[1], b[2], 2.4, renk2, 0.2, 1.1);
  kivilcim(b[0], b[1], b[2], 10, renk, 5);
  duman(b[0], b[1] - 0.3, b[2], 0.3, 3, 0.8, { renk: KOYU, k: 0.7, om: 0.8 });
  isik(b[0], b[1], b[2], 6, renk, 1.8, 0.25);
};
Object.assign(ARA, {
  ruh_zinciri: zincirCiz(KARA, KARA2),
  zirh_sokumu(w, o) { const b = gogus(w, o.X2, o.Z2); gozHalka(b[0], b[1], b[2], 1.5, RUN, 0.4, 7); kivilcim(b[0], b[1], b[2], 12, [1, 0.8, 0.6], 6); kayalar(b[0], b[2], 0.3, 4, 0.11, 3.6, [0.4, 0.38, 0.42]); },
  runlu_kilic(w, o) { const b = gogus(w, o.X2, o.Z2); yerIz(3, b[0], b[2], 1.1, { renk: RUN, om: 0.6, ac: 0.06, don: 4, ci: 0.5 }); cizik(b[0], b[1], b[2], 0, 1, 0, 2.2, 0.26, RUN2, 0.26); yildiz(b[0], b[1], b[2], 2.4, RUN, 0.2, 1.2); kivilcim(b[0], b[1], b[2], 8, RUN, 6); },
  karanlik_hamle: kes(RUN, RUN2),
  ruh_emen(w, o) { const a = gogus(w, o.X, o.Z), b = gogus(w, o.X2, o.Z2); for (let k = 0; k < 2; k++) atis({ x: a[0], y: a[1] + k * 0.4, z: a[2], son: b, bekle: 0.22 + k * 0.08, om: 0.36, e: EN.kure(k ? KARA2 : RUN, 0.26, 2), sessiz: true, yay: 0.5 + k * 0.4 }); },
  run_kiyameti(w, o) { const x = -o.X, z = o.Z; if (o.N === 9) return kilicIn(x, z, 0.24, 1.9); for (const s of [0, 2.1, 4.2]) { const a = o.N * 1.3 + s, q = 2.6 + (o.N % 2) * 0.9; kilicIn(x + Math.cos(a) * q, z + Math.sin(a) * q, 0.24, 0.95); } },
  kara_gunes: (w, o) => gunesIn(-o.X, yuk(-o.X, o.Z), o.Z, o.Dur || 0.6, 0.62),
  ejder_pencesi: (w, o) => pence(-o.X2, o.Z2, (Math.atan2(-(o.X2 - o.X), o.Z2 - o.Z) * 180) / Math.PI + 90, 1.25),
  ejder_pulu(w, o) { const a = gogus(w, o.X, o.Z), b = gogus(w, o.X2, o.Z2), L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; gozHalka((a[0] * 3 + b[0]) / 4, a[1], (a[2] * 3 + b[2]) / 4, 1.2, EJD, 0.3, 5); cizik((a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, (b[0] - a[0]) / L, 0, (b[2] - a[2]) / L, L, 0.16, EJD2, 0.24); kivilcim(b[0], b[1], b[2], 8, EJD, 6); },
  kanat_vurusu: (w, o, v) => kanat(-o.X, o.Z, v ? 0 : 0, 5.4),
  simsek_oku(w, o) {
    const a = gogus(w, o.X, o.Z), b = gogus(w, o.X2, o.Z2);
    if (o.N) return ark(...a, ...b, SIM, { kal: 0.24, om: 0.26, dal: 7 });
    sonraYap(0.16, () => { simsek(b[0], b[1] + 2.4, b[2], 6.4, SIM, 0.28, 0, 1.4); ark(b[0] + ara(-1, 1), b[1] + 7, b[2] + ara(-1, 1), ...b, SIM2, { kal: 0.34, om: 0.24, dal: 10 }); yildiz(...b, 3.6, SIM2, 0.22, 1.3); kivilcim(...b, 18, SIM, 8); halka(b[0], b[2], 1.6, SIM, 0.34); isik(...b, 9, SIM, 3, 0.3); });
  },
  gok_gazabi(w, o) { const x = -o.X, z = o.Z, y = yuk(x, z), son = o.N === 9; sonraYap(0.12, () => { ark(x + ara(-1.4, 1.4), y + 9, z + ara(-1.4, 1.4), x, y + 0.2, z, SIM2, { kal: son ? 0.6 : 0.36, om: 0.28, dal: son ? 14 : 9 }); simsek(x, y + 3, z, son ? 9 : 6.4, SIM, 0.26, 0, 1.4); yildiz(x, y + 0.6, z, son ? 6 : 3.4, SIM2, 0.22, 1.3); isik(x, y + 2, z, son ? 16 : 10, SIM, 3, 0.28); }); },
});
Object.assign(SES, { yarma2: ["slam", 0.7, 1.1], agir_hava: ["slam", 0.9, 0.62], enerji_patlamasi: ["slam", 1, 0.9], enerji_patlamasi2: ["slam", 0.45, 1.2], run_kesisi2: ["slam", 0.55, 1.2], karanlik_hamle2: ["slam", 0.7, 0.9], ruh_emen: ["growl", 0.5, 0.7], run_kiyameti: ["anvil", 0.8, 0.7], run_kiyameti2: ["anvil", 0.6, 0.9], kara_alev: ["fire", 0.8, 0.75], karanlik_kalkan2: ["slam", 0.9, 0.8], kara_gunes: ["slam", 1, 0.6], ejder_alevi: ["fire", 0.8, 1], ejder_pencesi: ["slam", 0.7, 1.15], kanat_vurusu: ["swing", 0.9, 0.6], kadim_ejder: ["fire", 1, 0.8], kadim_ejder2: ["fire", 0.7, 0.95], gok_gazabi: ["simsek", 0.8, 0.8], gok_gazabi2: ["simsek", 0.6, 1.1] });
Object.assign(BSES, { ruh_zinciri: ["ice", 0.45, 0.6], zirh_sokumu: ["anvil", 0.4, 1.3], runlu_kilic: ["anvil", 0.35, 1.5], ruh_emen: ["buff", 0.25, 0.7], run_kiyameti: ["swing", 0.6, 0.6], ejder_pencesi: ["swing", 0.9, 0.7], ejder_pulu: ["anvil", 0.3, 1.2], simsek_oku: ["simsek", 0.7, 1.15], gok_gazabi: ["simsek", 0.6, 0.95] });
Object.assign(BAS, { yarma: ["slam", 0.8, 1.15], kan_ofkesi: ["growl", 0.9, 0.7], enerji_kilici: ["swing", 0.9, 0.8], uc_yarik: ["swing", 0.95, 0.9], demir_irade: ["buff", 0.9, 0.8], agir_hava: ["buff", 0.7, 0.6], ic_guc: ["buff", 0.95, 0.95], enerji_patlamasi: ["buff", 0.9, 0.7], gizlen: ["swing", 0.7, 0.5], run_kesisi: ["swing", 0.95, 0.85], zirh_sokumu: ["swing", 0.95, 1], runlu_kilic: ["buff", 0.95, 0.75], karanlik_hamle: ["swing", 0.95, 0.7], ruh_emen: ["swing", 0.8, 0.6], run_kiyameti: ["horn", 0.6, 0.6], kara_alev: ["fire", 0.8, 0.8], golge_mizragi: ["ice", 0.8, 0.7], ruh_zinciri: ["buff", 0.7, 0.6], karanlik_kalkan: ["buff", 0.9, 0.65], kara_gunes: ["growl", 0.7, 0.5], ejder_alevi: ["fire", 0.95, 1], ejder_pencesi: ["growl", 0.6, 1.1], ejder_gozu: ["growl", 0.7, 0.8], ejder_pulu: ["buff", 0.9, 0.85], kanat_vurusu: ["swing", 1, 0.5], kadim_ejder: ["growl", 1, 0.55], simsek_oku: ["buff", 0.5, 1.4], arinma: ["buff", 0.95, 1.3], ruzgar_kutsamasi: ["buff", 0.9, 1.2], gok_gazabi: ["simsek", 0.6, 0.6] });
Object.assign(SARS, { yarma: 0.4, yarma2: 0.4, kan_ofkesi: 0.4, agir_hava: 0.6, enerji_patlamasi: 1, run_kesisi2: 0.3, karanlik_hamle2: 0.4, run_kiyameti: 0.7, run_kiyameti2: 0.4, karanlik_kalkan2: 0.5, kara_gunes: 1, ejder_pencesi: 0.4, kanat_vurusu: 0.6, kadim_ejder: 0.8, kadim_ejder2: 0.4, gok_gazabi: 0.6, gok_gazabi2: 0.3 });
