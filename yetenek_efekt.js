// ELDORIA 2.2.0: altı becerinin yeni görüntüleri ve sesleri. Kuralları yetenek.js'te, ortak parçalar beceri_efekt.js'te.
import { yontem } from "./yenilikler.js";
import { FX } from "./efekt.js";
import { SES, BSES, BAS, SARS, ARA } from "./beceri_efekt.js";
const { U, E } = window.eldoria;
const { S, RENK, zerre, renkli, dumanli, yay, yerIz, isik, kac, kivilcim, kozler, yildiz, duman, tozHalkasi, alevler, halka, kayalar, buzlar, cicek, sutun, simsek, kure, yanik, AN, sarsinti, goktasi, sonraYap, atis, EN, MERMI, IMP, YET, el, halkaDik, izBasla, yuk, ara } = FX;
const TAU = Math.PI * 2, MOR = [0.72, 0.36, 1], MAVI = [0.42, 0.56, 1], YES = [0.4, 1, 0.5], KZL = [1, 0.3, 0.16];
const ayakta = (v) => v && !U.$dead(v);
/** Karakterle birlikte yürüyen, süresince yanan hafif iz */
const surer = (c, sure, ara_, fn) => { for (let i = 1; i < sure / ara_; i++) sonraYap(i * ara_, () => { if (!ayakta(c.v)) return; const p = c.v.transform.position; fn(-p.x, p.y, p.z, i); }); };
/** Yan duran ışık halkası */
const cember = (x, y, z, r, renk, om, da = 3) => zerre(S.halka, x, y, z, { ...renkli(renk, 1.1), om, b0: r * 0.8, b1: r, da, gi: 0.12, ci: 0.45, one: 0.2 });

MERMI.buz_mizragi = { ...EN.kure(RENK.buz, 0.52, 2), iz: (q, x, y, z, yx, yy, yz) => {
  EN.kure(RENK.buz, 0.52, 2).iz(q, x, y, z, yx, yy, yz);
  zerre(S.kesik, x, y, z, { ...renkli([0.75, 0.94, 1], 1.2), mod: 1, ax: yx, ay: yy, az: yz, b0: 0.2, b1: 0.03, en: 6, om: 0.2, gi: 0.02, ci: 0.2 });
  if (Math.random() < 0.6) zerre(S.kar, x, y, z, { ...renkli([0.8, 0.94, 1], 0.9), vx: ara(-0.6, 0.6), vy: ara(-0.4, 0.5), vz: ara(-0.6, 0.6), om: 0.7, b0: 0.16, b1: 0.08, da: ara(-3, 3), gi: 0.05, ci: 0.4 });
}, son: (x, y, z) => { yildiz(x, y, z, 3, RENK.buz, 0.2, 1.1); kure(x, y, z, 2.2, RENK.buz, 0.32, 0.9); kivilcim(x, y, z, 14, [0.8, 0.95, 1], 6); buzlar(x, z, 0.3, 0.9, 7, 1.1, { om: 1.2 }); isik(x, y, z, 7, RENK.buz, 2, 0.35); } };

Object.assign(YET, {
  /* ---- Savaşçı */
  guclu_darbe(c) {
    const x = c.x + c.on[0] * 1.7, z = c.z + c.on[1] * 1.7;
    izBasla(c.v, RENK.altin, { om: 0.5 });
    for (const e of [74, 58]) yay(c.x + c.on[0] * 0.5, c.y + 1.25, c.z + c.on[1] * 0.5, c.yaw, 2.9, e > 60 ? RENK.altin : [1, 0.95, 0.8], { egim: e, om: 0.32, ic: 0.5, guc: 1.35, bekle: 0.1 });
    sonraYap(0.2, () => {
      yildiz(x, c.y + 1.1, z, 4.4, RENK.altin, 0.24, 1.25);
      yerIz(4, x, z, 1.7, { doku: S.catlak, renk: [0.95, 0.5, 0.14], om: 1.6, ac: 0.05, koyu: 0.9, ci: 0.45, bas: Math.random() * TAU });
      kivilcim(x, c.y + 0.9, z, 26, RENK.altin, 9);
      kayalar(x, z, 0.8, 7, 0.2, 4.5);
      tozHalkasi(x, z, 1.7, 9, 0.9);
      isik(x, c.y + 1, z, 8, RENK.altin, 2.6, 0.35);
    });
  },
  kilic_dansi(c) {
    izBasla(c.v, RENK.altin, { om: 1 });
    yerIz(0, c.x, c.z, 2.8, { renk: RENK.altin, om: 1.2, ac: 0.2, don: 4, ci: 0.5 });
    tozHalkasi(c.x, c.z, 2, 8, 0.9);
  },
  kalkan_savunmasi(c) {
    kure(c.x, c.y + 1.05, c.z, 3.3, RENK.altin, 0.8, 0.8);
    yerIz(0, c.x, c.z, 2.1, { renk: RENK.altin, om: 1.6, ac: 0.25, don: 0.8, ci: 0.5 });
    halka(c.x, c.z, 3.2, RENK.altin, 0.5);
    kivilcim(c.x, c.y + 1.1, c.z, 18, RENK.altin, 5);
    isik(c.x, c.y + 1.2, c.z, 9, RENK.altin, 2.2, 0.7);
    surer(c, 7, 0.55, (x, y, z, i) => { cember(x, y + 0.5 + (i % 3) * 0.55, z, 1.15, RENK.altin, 0.6, i % 2 ? 4 : -4); });
  },
  son_direnis(c) {
    sarsinti(c.x, c.z, 4.2, KZL, 1);
    yerIz(0, c.x, c.z, 3.2, { renk: KZL, om: 2.4, ac: 0.25, don: 1.4, ci: 0.5 });
    sutun(c.x, c.z, RENK.altin, 7, 2.4, 1.1, 0.9);
    sutun(c.x, c.z, KZL, 5, 3, 0.9, 0.6);
    halka(c.x, c.z, 5.5, KZL, 0.6);
    kozler(c.x, c.y, c.z, 2, 34, RENK.altin, { hiz: 3.4, om: 1.8 });
    isik(c.x, c.y + 1.5, c.z, 13, [1, 0.6, 0.25], 3, 1);
    surer(c, 8, 0.32, (x, y, z) => { const a = Math.random() * TAU; zerre(S.kor, x + Math.cos(a) * 0.8, y + ara(0, 0.6), z + Math.sin(a) * 0.8, { ...renkli(Math.random() < 0.5 ? KZL : RENK.altin, 1.2), vy: ara(1.4, 2.6), om: 1, b0: 0.1, b1: 0.03, gi: 0.1, ci: 0.4 }); });
  },
  /* ---- Büyücü */
  buz_mizragi: (c) => (el(c, RENK.buz, 1.3), halkaDik(c, RENK.buz)),
  alev_cemberi: (c) => (yerIz(0, c.hx, c.hz, c.o.R, { renk: RENK.kor, om: 1, ac: 0.3, don: 2.6, ci: 0.6, koyu: 0.8 }), kozler(c.hx, yuk(c.hx, c.hz), c.hz, c.o.R * 0.9, 16, RENK.kor, { om: 0.7 }), el(c, RENK.kor, 1.1)),
  gizemli_kalkan(c) {
    kure(c.x, c.y + 1.05, c.z, 3.5, MAVI, 0.9, 0.9);
    yerIz(1, c.x, c.z, 2.4, { renk: MAVI, om: 1.8, ac: 0.3, don: 1.2, ci: 0.5 });
    halka(c.x, c.z, 3.6, MOR, 0.5);
    kozler(c.x, c.y, c.z, 1.4, 22, MAVI, { hiz: 2.4, om: 1.4 });
    isik(c.x, c.y + 1.2, c.z, 9, MAVI, 2.2, 0.8);
    surer(c, 8, 0.5, (x, y, z, i) => cember(x, y + 1.05, z, 1.35, i % 2 ? MAVI : MOR, 0.7, i % 2 ? 5 : -5));
  },
  /* ---- Okçu */
  keskin_atis: (c) => (el(c, RENK.altin, 1.1), halkaDik(c, RENK.altin), yildiz(c.x + c.on[0], c.y + 1.35, c.z + c.on[1], 2.4, RENK.altin, 0.2)),
  cifte_ok: (c) => (el(c, RENK.altin, 0.8), halkaDik(c, RENK.altin), sonraYap(0.16, () => halkaDik(c, [1, 0.9, 0.6]))),
  olumcul_nisan(c) {
    el(c, RENK.kan, 1.4);
    halkaDik(c, RENK.kan);
    halkaDik(c, RENK.altin);
    yerIz(5, c.hx, c.hz, 1.4, { renk: RENK.kan, om: 0.7, ac: 0.2, don: 2, guc: 1, ci: 0.6 });
    const y = yuk(c.hx, c.hz) + 1.2;
    for (const r of [2, 1.3]) cember(c.hx, y, c.hz, r, RENK.kan, 0.5, r > 1.5 ? 4 : -6);
    isik(c.x, c.y + 1.3, c.z, 8, RENK.kan, 2, 0.4);
  },
  /* ---- Ninja */
  golge_kesisi(c) {
    izBasla(c.v, RENK.golge);
    izBasla(c.v, RENK.golge, { kemik: "propL" });
    const x = c.x + c.on[0] * 1.5, z = c.z + c.on[1] * 1.5;
    yay(c.x + c.on[0] * 0.5, c.y + 1.15, c.z + c.on[1] * 0.5, c.yaw, 2.6, MOR, { egim: 24, om: 0.28, guc: 1.3 });
    duman(x, c.y + 0.9, z, 0.4, 4, 0.8, { renk: [0.13, 0.07, 0.24], k: 0.6, om: 0.7 });
    kivilcim(x, c.y + 1.1, z, 14, MOR, 6);
    isik(x, c.y + 1, z, 6, MOR, 1.8, 0.3);
  },
  cift_bicak(c) {
    izBasla(c.v, [0.8, 0.86, 1], { om: 0.9 });
    izBasla(c.v, MOR, { kemik: "propL", om: 0.9 });
    yay(c.x + c.on[0] * 0.5, c.y + 1.2, c.z + c.on[1] * 0.5, c.yaw, 2.2, [0.8, 0.86, 1], { egim: 40, om: 0.24, guc: 1.1 });
  },
  sessiz_av(c) {
    duman(c.x, c.y + 0.4, c.z, 1.1, 14, 1.6, { renk: [0.1, 0.06, 0.18], k: 0.85, om: 1.7, hiz: 1.5 });
    yerIz(3, c.x, c.z, 2.3, { renk: KZL, om: 1.5, ac: 0.25, don: 1.6, ci: 0.5 });
    for (const s of [-0.09, 0.09]) zerre(S.isilti, c.x - c.on[1] * s + c.on[0] * 0.18, c.y + 1.68, c.z + c.on[0] * s + c.on[1] * 0.18, { ...renkli([1, 0.3, 0.3], 1.6), om: 1.2, b0: 0.2, b1: 0.12, gi: 0.2, ci: 0.4 });
    isik(c.x, c.y + 1.2, c.z, 6, [0.8, 0.2, 0.35], 1.4, 0.6);
    surer(c, 8, 0.4, (x, y, z) => zerre(S.duman, x + ara(-0.3, 0.3), y + ara(0.2, 0.9), z + ara(-0.3, 0.3), { ...dumanli([0.12, 0.07, 0.2], 0.4), om: 0.8, b0: 0.4, b1: 0.9, a: Math.random() * TAU, gi: 0.2, ci: 0.5 }));
  },
  olum_dansi(c) {
    YET.shadow_step(c);
    kure(c.x, c.y + 1, c.z, 3, RENK.kan, 0.35, 0.7);
    yerIz(3, c.x, c.z, 3.4, { renk: RENK.kan, om: 1.6, ac: 0.2, don: 3, ci: 0.5 });
  },
  /* ---- Şaman */
  ruh_kalkani(c) {
    kure(c.x, c.y + 1.05, c.z, 3.4, RENK.ruh, 0.9, 0.9);
    yerIz(1, c.x, c.z, 2.8, { renk: RENK.ruh, om: 2, ac: 0.3, don: 0.9, ci: 0.5 });
    halka(c.x, c.z, 5, RENK.ruh, 0.7, { p: 0.7 });
    cicek(S.yaprak, c.x, c.y + 0.2, c.z, 1.6, 12, [0.5, 1, 0.8], { b: 0.2, hiz: 1.6, om: 1.5 });
    isik(c.x, c.y + 1.2, c.z, 9, RENK.ruh, 2, 0.9);
    surer(c, 8, 0.42, (x, y, z, i) => { const a = i * 0.9; for (const s of [0, Math.PI]) zerre(S.isilti, x + Math.cos(a + s) * 1.05, y + 1.1 + Math.sin(i) * 0.35, z + Math.sin(a + s) * 1.05, { ...renkli(RENK.ruh, 1.2), vx: -Math.sin(a + s) * 2, vz: Math.cos(a + s) * 2, om: 0.55, b0: 0.26, b1: 0.08, gi: 0.1, ci: 0.4 }); });
  },
  lanet: (c) => (yerIz(3, c.hx, c.hz, c.o.R, { renk: [0.62, 0.2, 0.85], om: 1.5, ac: 0.2, don: -2, ci: 0.6, koyu: 1 }), el(c, MOR, 1.1), duman(c.hx, yuk(c.hx, c.hz) + 0.3, c.hz, c.o.R * 0.7, 9, 1.4, { renk: [0.16, 0.05, 0.2], k: 0.7, om: 1.5, yuksel: 0.8 })),
  karanlik_patlama: (c) => (yerIz(3, c.hx, c.hz, c.o.R, { renk: MOR, om: 0.9, ac: 0.25, don: 4, ci: 0.6, koyu: 1 }), el(c, MOR, 1.2), kure(c.hx, yuk(c.hx, c.hz) + 1, c.hz, 1.6, MOR, 0.5, 0.7)),
  ruh_cagrisi(c) {
    const y = yuk(c.hx, c.hz);
    yerIz(1, c.hx, c.hz, 5, { renk: RENK.ruh, om: 3, ac: 0.35, don: 1.2, ci: 0.6, koyu: 0.8 });
    duman(c.hx, y + 8, c.hz, 2.8, 9, 3.6, { renk: [0.06, 0.2, 0.18], k: 0.6, om: 2.6, hiz: 0.5, yuksel: 0.1 });
    el(c, RENK.ruh, 1.3);
    halka(c.hx, c.hz, 5, RENK.ruh, 0.8, { p: 0.7 });
  },
});
YET.hizli_yay = YET.ruzgar_adimi;

Object.assign(IMP, {
  kilic_dansi(x, z, r) {
    const y = yuk(x, z), a = Math.random() * 360;
    for (let i = 0; i < 2; i++) yay(x, y + 0.8 + i * 0.45, z, a + i * 170, r - 0.2 * i, i ? [1, 0.95, 0.82] : RENK.altin, { acik: 4.6, om: 0.3, egim: ara(-20, 20), bekle: i * 0.04, ic: 0.55, guc: 1.2 });
    kivilcim(x, y + 1, z, 12, RENK.altin, 7);
    isik(x, y + 1, z, 7, RENK.altin, 1.5, 0.25);
  },
  alev_cemberi(x, z, r) {
    const y = yuk(x, z);
    for (let i = kac(30), m = i; i--; ) {
      const a = ((i + Math.random() * 0.4) / m) * TAU, px = x + Math.cos(a) * r * 0.92, pz = z + Math.sin(a) * r * 0.92, b = ara(1.6, 2.7);
      zerre(S.alev, px, yuk(px, pz) + b * 0.42, pz, { ...renkli(RENK.kor, 1), vy: 0.7, om: ara(0.7, 1.1), bekle: Math.random() * 0.14, b0: b * 0.5, b1: b, fps: 26, faz: Math.random() * 16, gi: 0.08, ci: 0.5, one: 0.4 });
    }
    AN.kor(x, z, r, true);
    yanik(x, z, r * 0.9, 2.4);
    kozler(x, y, z, r, 26, RENK.kor, { hiz: 3, om: 1.4 });
    isik(x, y + 1.4, z, r * 2.6, RENK.kor, 3, 0.6);
  },
  alev_cemberi2(x, z, r) {
    alevler(x, z, r * 0.9, 16, 1.5, { halka: true, om: 1 });
    alevler(x, z, r * 0.6, 7, 1.1, { om: 0.9 });
    isik(x, yuk(x, z) + 1, z, r * 2, RENK.kor, 1.7, 0.5);
  },
  gizemli_kalkan(x, z, r) {
    const y = yuk(x, z);
    kure(x, y + 1, z, r * 1.7, MAVI, 0.45, 1.1);
    yildiz(x, y + 1.1, z, 5.4, [0.86, 0.88, 1], 0.24, 1.3);
    halka(x, z, r, MOR, 0.45);
    sarsinti(x, z, r, MAVI, 0.8);
    kivilcim(x, y + 1, z, 30, [0.76, 0.8, 1], 10);
    isik(x, y + 1.4, z, r * 2.6, MAVI, 3, 0.45);
  },
  karanlik_patlama(x, z, r) {
    const y = yuk(x, z);
    sarsinti(x, z, r, MOR, 0.9);
    kure(x, y + 1.1, z, r * 1.6, MOR, 0.45, 1.1);
    yildiz(x, y + 1.2, z, 5, [0.95, 0.8, 1], 0.24, 1.3);
    kivilcim(x, y + 0.9, z, 30, [0.86, 0.6, 1], 10, { om: 0.8 });
    duman(x, y + 0.7, z, r * 0.55, 10, 1.8, { renk: [0.1, 0.05, 0.18], k: 0.75, om: 1.3, hiz: 2.6 });
    kozler(x, y, z, r * 0.8, 18, MOR, { hiz: 3, om: 1.3 });
    isik(x, y + 1.6, z, r * 2.6, MOR, 3, 0.5);
  },
  lanet(x, z, r) {
    const y = yuk(x, z);
    halka(x, z, r, [0.7, 0.2, 0.9], 0.6);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, q = r * 0.6, px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; zerre(S.duman, px, yuk(px, pz) + 0.4, pz, { ...dumanli([0.2, 0.05, 0.26], 0.8), vy: 1.6, om: 1.3, b0: 0.7, b1: 1.7, a: Math.random() * TAU, da: 1.4, gi: 0.15, ci: 0.5 }); }
    kozler(x, y, z, r * 0.8, 16, [0.85, 0.3, 1], { hiz: 1.8, om: 1.5 });
    isik(x, y + 1, z, r * 2, [0.7, 0.2, 0.9], 1.8, 0.5);
  },
  ruh_cagrisi(x, z, r) {
    const y = yuk(x, z);
    kure(x, y + 0.9, z, r * 1.3, RENK.ruh, 0.34, 1);
    halka(x, z, r, RENK.ruh, 0.36);
    kivilcim(x, y + 0.7, z, 14, [0.7, 1, 0.92], 6);
    yildiz(x, y + 0.9, z, 3, [0.75, 1, 0.92], 0.2, 1.1);
    isik(x, y + 1.2, z, 8, RENK.ruh, 2, 0.32);
  },
});
void simsek;

/* ---------- Ara görüntüler ---------- */
const gogus = (w, X, Z) => [-X, w.session.Data.Zone.Height(X, Z) + 1.1, Z];
const kes = (renk, renk2) => (w, o, v) => {
  const [x, y, z] = gogus(w, o.X, o.Z), a = Math.random() * 360, son = o.N === 99;
  yay(x, y, z, a, 2, o.N % 2 ? renk : renk2, { egim: ara(-80, 80), om: 0.2, acik: 2.4, guc: 1.3, ic: 0.6 });
  kivilcim(x, y, z, son ? 26 : 6, renk, son ? 9 : 5);
  if (son) yildiz(x, y, z, 5, renk, 0.24, 1.3), yay(x, y, z, a + 90, 2.6, renk, { egim: 48, om: 0.3, guc: 1.4 }), yay(x, y, z, a + 90, 2.6, renk, { egim: -48, om: 0.3, guc: 1.4, bekle: 0.04 });
  isik(x, y, z, 6, renk, 1.6, 0.2);
  if (v?.$h) v.$h.yet = ["V3", "V4", "V2"][o.N % 3];
};
ARA.cift_bicak = kes(MOR, [0.86, 0.9, 1]);
ARA.golge_kesisi = kes(MOR, MOR);
ARA.olum_dansi = kes(RENK.kan, [1, 0.86, 0.9]);
ARA.kilic_dansi = (w, o, v) => { if (v?.$h) v.$h.yet = ["V3", "V2", "V4"][o.N % 3]; if (ayakta(v)) izBasla(v, RENK.altin, { om: 0.5 }); };
ARA.venom_blade = (w, o) => {
  const a = gogus(w, o.X, o.Z), b = gogus(w, o.X2, o.Z2);
  for (let i = 0; i < 9; i++) { const f = i / 9; zerre(S.isilti, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + Math.sin(f * 3.14) * 0.5, a[2] + (b[2] - a[2]) * f, { ...renkli(RENK.zehir, 1), om: 0.5, bekle: f * 0.2, b0: 0.24, b1: 0.06, gi: 0.05, ci: 0.4 }); }
  duman(b[0], b[1], b[2], 0.4, 4, 0.8, { renk: [0.3, 0.55, 0.12], k: 0.5, om: 0.9 });
};
ARA.meteor = (w, o) => goktasi(-o.X, o.Z, o.Dur || 0.6, o.R || 3);
ARA.ruh_cagrisi = (w, o) => {
  const x = -o.X, z = o.Z, y = yuk(x, z), a = Math.random() * TAU;
  atis({ x: x + Math.cos(a) * 3, y: y + 9, z: z + Math.sin(a) * 3, son: [x, y + 0.5, z], om: 0.34, e: EN.kure(RENK.ruh, 0.55, 3), sessiz: true, yay: 0 });
};
void YES;
Object.assign(SES, { kilic_dansi: ["swing", 0.7, 1.1], alev_cemberi: ["fire", 0.95, 0.9], alev_cemberi2: ["fire", 0.4, 1.2], gizemli_kalkan: ["ice", 0.9, 1.3], karanlik_patlama: ["slam", 0.9, 0.75], lanet: ["growl", 0.45, 0.6], ruh_cagrisi: ["ice", 0.55, 1.4] });
Object.assign(BSES, { cift_bicak: ["swing", 0.6, 1.5], golge_kesisi: ["swing", 0.6, 1.4], olum_dansi: ["swing", 0.6, 1.4], ruh_cagrisi: ["buff", 0.3, 1.8] });
Object.assign(BAS, { guclu_darbe: ["slam", 0.8, 1.05], kalkan_savunmasi: ["buff", 0.9, 0.8], son_direnis: ["horn", 0.95, 0.8], buz_mizragi: ["ice", 0.8, 1.2], alev_cemberi: ["buff", 0.5, 0.8], gizemli_kalkan: ["buff", 0.9, 1.15], keskin_atis: ["shoot", 1, 0.8], cifte_ok: ["shoot", 0.9, 1.1], hizli_yay: ["buff", 0.8, 1.3], olumcul_nisan: ["shoot", 1.1, 0.6], golge_kesisi: ["swing", 0.9, 1.2], cift_bicak: ["swing", 0.8, 1.4], sessiz_av: ["buff", 0.7, 0.6], olum_dansi: ["swing", 0.9, 0.9], ruh_kalkani: ["heal", 0.7, 0.8], lanet: ["buff", 0.7, 0.5], karanlik_patlama: ["buff", 0.7, 0.55], ruh_cagrisi: ["heal", 0.8, 0.6] });
Object.assign(SARS, { guclu_darbe: 0.4, gizemli_kalkan: 0.5, karanlik_patlama: 0.6, alev_cemberi: 0.4 });
void yontem; void E;
