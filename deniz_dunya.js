// ELDORIA 2.7.0: denizlerin görünüşü. Adalar, batıklar, düşman gemileri, Su Ejderi, Derinlerin Bekçisi, oklar, yüzen sandıklar.
//   Hepsi deniz haritasındaki yerinde durur; geminin yoluna göre tek bir kümeyle döner (deniz.k).
import { sar, V, oyun } from "./yenilikler.js";
import { havaTazele } from "./diyar.js";
import { DENIZ, GEMILER } from "./deniz_veri.js";
import { deniz, yerel, suYuk, gemiKoy, yerles, yaprakMalz } from "./deniz_yer.js";
import { SU, FILO, adaAlani } from "./denizler_veri.js";
import { ucanKur, ucanOyna, ucanSil } from "./ucan.js";
import { kolYap, basYap, kolOr, sokGrup } from "./gemi_ekran.js";
import { boyaHucre } from "./gemi.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE, RAD = 0.0174533;
const saat = () => oyun().Session?.World?.Time ?? 0;
const rast = (t) => { let n = 0; for (const c of String(t)) n = (Math.imul(n ^ c.charCodeAt(0), 2654435761) >>> 0) + 7; return () => ((n = Math.imul(n ^ (n >>> 15), 2246822519) + 2654435769), ((n ^ (n >>> 13)) >>> 0) / 4294967296); };

/* ================================================================ Ada takımları */
const q0 = new T.Quaternion(), e0 = new T.Euler(0, 0, 0, "YXZ"), p0 = new T.Vector3(), s0 = new T.Vector3();
const mat = (x, y, z, don, sx, sy = sx, eg = [0, 0]) => new T.Matrix4().compose(p0.set(-x, y, z), q0.setFromEuler(e0.set(eg[0] * RAD, -don * RAD, eg[1] * RAD)), s0.set(sx, sy, sx));
const BUYUK = /mountain|peak|spire|volcano/;
let isikli = null;
const isikMalz = () => { // ışıyan parçaların malzemesi motorun kendi örneğinden alınır
  if (isikli) return isikli;
  const n = assets.spawn("fener", oyun().transform), o = n.$o ?? n.gameObject.$o;
  o.traverse((x) => { if (x.isMesh && (x.userData.glow || x.material.name?.startsWith("Glow"))) isikli = x.material; });
  U.Object.Destroy(n.gameObject ?? n);
  return (isikli ??= new T.MeshBasicMaterial({ vertexColors: true }));
};
const KIT = {
  fener(k) { k.koy("mountain", 12, 16, 0.5, 20); k.koy("peak", -20, -16, 0.2, 60); k.oturt("deniz_feneri", -24, -22, 1.7, 30); k.agac(["pine_a", "pine_b", "oak"], 46, 34); k.kaya(9, 44); k.koy("iskele_b", 2, -39, 1.5, 0, 2.6); k.koy("samandira", 26, -52, 1.6, 0, -0.4); },
  cam(k) { k.koy("mountain", 0, 0, 0.46, 20); k.koy("peak", 8, 26, 0.2, 60); k.agac(["pine_a", "pine_b"], 54, 32); k.kaya(7, 40); },
  kaya(k) { k.koy("peak", 0, 0, 0.17, 10); k.koy("spire", 15, 12, 0.13, 80); k.koy("spire", -14, 10, 0.1, 200); k.kaya(12, 26, 1.5); k.koy("samandira", -30, -18, 1.6, 0, -0.4); },
  koy(k) { k.koy("mountain", 0, 8, 0.42, 130); k.oturt("tower", 17, -6, 1.3, 0); k.agac(["palmiye", "palmiye", "oak"], 34, 32); k.koy("iskele_b", -8, -32, 1.5, 0, 2.6); k.koy("iskele_b", -8, -39, 1.5, 0, 2.6); k.koy("gemi_kucuk", 4, -37, 1, 190, 0.1); k.kaya(6, 38); },
  enkaz(k) { k.koy("spire", 14, 10, 0.12, 0); k.koy("peak", -14, 14, 0.13, 90); k.koy("gemi_korsan", 0, -4, 1.3, 40, -2.4, [-9, 31]); k.kaya(9, 24, 1.3); for (const [x, z] of [[9, -16], [-11, -15], [14, -9]]) k.koy("crate", x, z, 1.4, x * 9, -0.5, [8, 12]); },
  sis(k) { k.ren(0.72, 0.78, 0.8); k.koy("mountain", 0, 6, 0.4, 70); k.koy("peak", -16, -14, 0.17, 0); for (const [x, z, s] of [[12, -12, 1.8], [-10, 14, 2], [20, 10, 1.6]]) k.oturt("lanetli_agac", x, z, s, x * 13); k.agac(["shadow_tree", "dead_tree"], 40, 32, 1.35); k.kaya(8, 38); },
  sisfener(k) { k.ren(0.75, 0.8, 0.82); k.koy("peak", 0, 0, 0.17, 0); k.koy("spire", 12, 10, 0.1, 40); k.koy("deniz_feneri", -8, -12, 1.5, 0, 0.6, [5, -9]); k.agac(["dead_tree"], 9, 20, 1.3); k.kaya(9, 25, 1.4); },
  mezar(k) { k.ren(0.82, 0.8, 0.78); k.koy("gemi_korsan", -10, 4, 1.4, 60, -2.2, [-12, 26]); k.koy("gemi_kucuk", 14, 12, 1.5, 200, -1.4, [18, -20]); k.koy("gemi_korsan", 8, -16, 1.2, 310, -4.4, [38, 8]); k.koy("spire", 0, 22, 0.1, 0); k.kaya(10, 28, 1.3); },
  kan(k) { k.ren(1, 0.66, 0.56); k.koy("mountain", 6, 14, 0.44, 20); k.koy("spire", -20, 10, 0.24, 60); k.oturt("kara_kule", 14, -8, 1.5, 180); for (let i = 0; i < 8; i++) k.oturt("palisade", -14 + i * 4.4, -22 - Math.sin(i * 0.45) * 3, 1.5, 180); k.agac(["dead_tree"], 22, 32, 1.3); k.koy("iskele_b", -4, -39, 1.5, 0, 2.6); k.koy("gemi_korsan", 8, -46, 1, 80, 0); k.kaya(8, 40); },
  kizil(k) { k.ren(1, 0.62, 0.52); k.koy("mountain", 0, 0, 0.46, 200); k.koy("spire", 14, 18, 0.2, 0); k.agac(["dead_tree"], 26, 32, 1.4); k.kaya(8, 40); },
  disler(k) { k.ren(0.92, 0.68, 0.62); for (const [x, z, s] of [[0, 0, 0.2], [18, 8, 0.13], [-16, 12, 0.15], [8, -20, 0.1], [-14, -14, 0.09], [26, -10, 0.08]]) k.koy("spire", x, z, s, x * 11); k.kaya(10, 32, 1.4); },
  koz(k) { k.ren(0.5, 0.42, 0.4); k.koy("volcano", 0, 8, 0.62, 20); k.koy("spire", -26, -10, 0.16, 0); for (const [x, z, s] of [[16, -16, 3], [-12, -14, 2.2], [24, 4, 2.4]]) k.oturt("lav_gol", x, z, s, x * 7); for (let i = 0; i < 9; i++) k.oturt("lava_rock", Math.sin(i * 1.7) * 30, Math.cos(i * 1.7) * 28, 2.4, i * 50); for (let i = 0; i < 6; i++) k.oturt("vent", Math.sin(i * 2.3) * 24, Math.cos(i * 2.3) * 22, 2, i * 70); k.kaya(9, 46, 1.2, "lava_rock", 2.6); k.duman(0, 33, 8); },
  koz2(k) { k.ren(0.5, 0.44, 0.42); k.koy("volcano", 0, 0, 0.5, 90); for (let i = 0; i < 7; i++) k.oturt("lava_rock", Math.sin(i * 1.9) * 25, Math.cos(i * 1.9) * 25, 2.2, i * 50); k.oturt("lav_gol", -14, -12, 2.6, 0); k.kaya(8, 38, 1.2, "lava_rock", 2.4); k.duman(0, 26, 0); },
  yuva(k) { k.ren(0.62, 0.52, 0.48); k.koy("spire", 0, 4, 0.36, 0); k.koy("peak", 18, -8, 0.18, 40); k.koy("spire", -20, -10, 0.16, 90); for (const [x, z, s] of [[-7, -9, 3.4], [12, 9, 3], [20, -9, 2.8]]) k.oturt("ejder_yuva", x, z, s, x * 9); for (const [x, z] of [[-24, 8], [7, -27]]) k.koy("ribs", x, z, 3.6, x * 5, -1.6, [0, 6]); k.kaya(8, 36, 1.3); },
  bazalt(k) { k.ren(0.62, 0.62, 0.66); for (let i = 0; i < 34; i++) { const a = i * 2.4, u = 3.6 * Math.sqrt(i); k.koy("bazalt", Math.sin(a) * u, Math.cos(a) * u, 5.4 - u * 0.13 + k.r() * 1.4, i * 60, -3.2 - k.r() * 2); } k.kaya(8, 30, 1.2, "bazalt", 2.6); },
  kemik(k) { k.ren(1, 0.94, 0.86); for (let i = 0; i < 8; i++) k.koy("ribs", Math.sin(i * 0.3) * 6, -28 + i * 7.4, 5.4 - Math.abs(i - 3.5) * 0.55, 4 * i, -2.6, [0, i % 2 ? 3 : -4]); k.koy("skull", 2, -42, 6, 184, -2.4, [6, 8]); k.kaya(10, 34, 1.2); },
  kadim(k) { k.ren(0.6, 0.72, 0.78); k.koy("mountain", 0, 22, 0.4, 20); k.koy("tapinak", 0, -8, 1.7, 0, 2.2); k.koy("muhur_halka", 0, -44, 1.9, 0, -4); for (const [x, z] of [[-24, -26], [24, -26], [-30, -4], [30, -4]]) k.koy("obelisk", x, z, 3, 0, -2.4, [x > 0 ? 3 : -2, 4]); for (let i = 0; i < 10; i++) k.koy(i % 3 ? "column" : "column_broken", Math.sin(i * 0.63) * 42, Math.cos(i * 0.63) * 40, 2.6, i * 40, -3, [k.r() * 9 - 4, k.r() * 9 - 4]); k.kaya(8, 46, 1.3); },
  kapi(k) { k.ren(0.62, 0.74, 0.8); k.koy("muhur_halka", 0, 0, 3, 0, -7); for (const [x, z] of [[-34, 0], [34, 0], [-28, 16], [28, 16]]) k.koy("obelisk", x, z, 3.4, 0, -4, [3, x > 0 ? 6 : -5]); k.kaya(7, 32, 1.3); },
  dev(k) { k.ren(0.6, 0.72, 0.78); k.koy("statue", 0, 0, 10, 0, -9, [4, -6]); k.koy("spire", -14, 14, 0.1, 0); k.kaya(12, 24, 1.5); },
  sehir(k) { k.ren(0.62, 0.74, 0.8); for (let i = 0; i < 26; i++) { const x = (i % 6) * 13 - 33, z = Math.floor(i / 6) * 16 - 32; if (k.r() < 0.2) continue; k.koy(k.r() < 0.3 ? "column_broken" : "column", x, z, 2.7, i * 30, -3.4 - k.r() * 5, [k.r() * 14 - 7, k.r() * 14 - 7]); } for (const [x, z, d] of [[-14, -24, 0], [12, 8, 90], [-20, 16, 40]]) k.koy("arch", x, z, 3.6, d, -4, [0, 6]); for (let i = 0; i < 9; i++) k.koy("wall_ruin", k.r() * 60 - 30, k.r() * 56 - 28, 3, k.r() * 360, -2); },
  kristal(k) { k.ren(0.7, 0.85, 0.95); for (let i = 0; i < 26; i++) { const a = i * 2.4, u = 5 * Math.sqrt(i); k.koy("crystal", Math.sin(a) * u, Math.cos(a) * u, 4 + k.r() * 6, i * 47, -2.4, [k.r() * 30 - 15, k.r() * 30 - 15]); } k.kaya(12, 27, 1.5); },
  yazit(k) { k.ren(0.6, 0.74, 0.8); k.koy("obelisk", 0, 0, 3.4, 0, -4, [2, 3]); k.kaya(6, 7, 0.8); },
  kum(k) { k.ren(1.25, 1.14, 0.86); k.koy("mountain", 0, 0, 0.32, 40, -3, [0, 0], 0.055); k.ren(1, 1, 1); k.agac(["palmiye"], 17, 15, 1.5, 12, 0.2); k.oturt("hazine", -3, -4, 1.4, 40); k.kaya(7, 22, 1); },
};
const takim = (a) => {
  const g = new T.Group(), L = {}, r = rast(a.ad + a.x), buyuk = [];
  let renk = [1, 1, 1];
  const isin = new T.Raycaster(), asagi = new T.Vector3(0, -1, 0), bas = new T.Vector3();
  const yukari = (x, z) => { isin.set(bas.set(-x, 200, z), asagi); return isin.intersectObjects(buyuk, false)[0]; };
  const k = {
    r, ren: (...c) => (renk = c),
    koy(m, x, z, s, don = 0, y = -3.2, eg = [0, 0], sy = s) {
      const M = mat(x, y, z, don, s, sy, eg);
      (L[m] ??= []).push({ M, c: renk });
      if (BUYUK.test(m)) for (const p of assets.models[m]?.parts ?? []) if (!p.glow) { const q = new T.Mesh(p.geometry); q.matrixAutoUpdate = false; q.matrixWorld.copy(M); q.matrix.copy(M); buyuk.push(q); }
    },
    oturt(m, x, z, s, don) { const v = yukari(x, z); k.koy(m, x, z, s, don, (v ? v.point.y : -1) - 0.25 * s); },
    agac(l, n, r0, sk = 1.15, tavan = 17, alt = 0.7) {
      for (let j = 0, d = 0; j < n && d < n * 9; d++) {
        const u = r() * 6.283, w = r0 * Math.sqrt(0.06 + 0.94 * r()), x = Math.sin(u) * w, z = Math.cos(u) * w, v = yukari(x, z);
        if (!v || v.point.y < alt || v.point.y > tavan || v.face.normal.y < 0.34) continue;
        const m = l[Math.floor(r() * l.length)];
        k.koy(m, x, z, sk * (0.8 + r() * 0.55), r() * 360, v.point.y - 0.3);
        j++;
      }
    },
    kaya(n, r0, s = 1, m = "rock_b", o = 2.4) { for (let i = 0; i < n; i++) { const u = (i / n) * 6.283 + r() * 0.5, w = r0 * (0.86 + r() * 0.3); k.koy(m, Math.sin(u) * w, Math.cos(u) * w, o * s * (0.7 + r() * 0.8), r() * 360, -1.9, [r() * 14 - 7, r() * 14 - 7]); } },
    duman(x, y, z) { (a.duman ??= []).push([x, y, z]); },
  };
  KIT[a.kit]?.(k);
  for (const m in L) for (const p of assets.models[m]?.parts ?? []) {
    const l = L[m], q = new T.InstancedMesh(p.geometry, p.glow ? isikMalz() : p.yap ? yaprakMalz() : assets.material("Palette_neutral").$m, l.length);
    q.instanceColor = new T.InstancedBufferAttribute(new Float32Array(l.flatMap((e) => (p.glow || p.yap ? [1, 1, 1] : e.c))), 3);
    l.forEach((e, i) => q.setMatrixAt(i, e.M));
    q.instanceMatrix.needsUpdate = true;
    q.frustumCulled = false;
    q.receiveShadow = !p.glow;
    g.add(q);
  }
  g.position.set(-a.x, 0, a.z);
  g.rotation.y = -(a.don ?? 0) * RAD;
  return g;
};

/* ================================================================ Deniz: tek küme */
const D = { g: null, id: "", adalar: [], gem: new Map(), ok: null, uc: null, kutu: new Map(), isik: [], top: null, kesif: "" };
const isikYap = (r, b, renk) => {
  const m = new T.Mesh(new T.CylinderGeometry(r * 0.7, r, b, 26, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uR: { value: new T.Vector3(...renk) }, uT: { value: 0 } },
    vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
    fragmentShader: "uniform vec3 uR; uniform float uT; varying vec2 vU; void main(){ float a = pow( max( 0., 1. - vU.y ), 1.5 ) * smoothstep( 0., .05, vU.y ) * ( .5 + .16 * sin( vU.y * 26. - uT * 3. ) ); gl_FragColor = vec4( uR * a, a ); }" }));
  m.position.y = b / 2 - 1;
  m.frustumCulled = false;
  return m;
};
/** Haritaya göre konacak ışık sütunları: [x, z, renk]; denizler.js doldurur */
export const isaretler = { l: [], ak: "" };
const sil = () => {
  if (D.g) { R.scene.remove(D.g); D.g.traverse((x) => { if (x.isInstancedMesh) x.dispose(); }); }
  for (const e of D.gem.values()) gemSil(e);
  D.gem.clear();
  for (const e of D.kutu.values()) U.Object.Destroy(e.n.gameObject ?? e.n);
  D.kutu.clear();
  for (const m of [D.ok, D.uc]) if (m) R.scene.remove(m), m.dispose();
  Object.assign(D, { g: null, id: "", adalar: [], ok: null, uc: null, isik: [] });
  isaretler.ak = "";
};
const kur = (s) => {
  const id = `${deniz.bolge}|${s.Self.Faction.Index}|${deniz.gizli ? deniz.gizli.x : ""}`;
  if (D.id === id) return;
  const ayni = D.id.split("|")[0] === deniz.bolge;
  if (!ayni) sil();
  else { R.scene.remove(D.g); }
  D.id = id;
  const B = SU[deniz.bolge] ?? SU.acik;
  D.g = new T.Group();
  R.scene.add(D.g);
  D.adalar = [...B.ada.map(adaAlani), ...(deniz.gizli ? [deniz.gizli] : [])].map((a) => ((a.g = takim(a)), D.g.add(a.g), a));
  for (const [, , x, z] of B.isaret ?? []) {
    const a = { ad: "yazit" + x, x, z, r: 6, don: x };
    a.kit = "yazit";
    a.g = takim(a);
    D.g.add(a.g);
    D.adalar.push(a);
  }
  const cizgi = new T.BoxGeometry(0.15, 0.15, 2.5), uc = new T.SphereGeometry(0.3, 10, 8);
  if (!D.ok) {
    D.ok = new T.InstancedMesh(cizgi, new T.MeshStandardMaterial({ color: 0x4a3422, roughness: 0.8 }), 64);
    D.uc = new T.InstancedMesh(uc, new T.MeshBasicMaterial({ blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), 64);
    D.uc.instanceColor = new T.InstancedBufferAttribute(new Float32Array(64 * 3).fill(1), 3);
    for (const m of [D.ok, D.uc]) (m.frustumCulled = false), (m.count = 0), R.scene.add(m);
  }
  havaTazele();
};

/* ---------- Düşman gemileri ---------- */
const tulMalz = new T.MeshStandardMaterial({ color: 0x9fe9e2, emissive: 0x1c6b66, emissiveIntensity: 1.1, transparent: true, opacity: 0.5, roughness: 0.6, side: T.DoubleSide });
const gemSil = (e) => {
  if (e.uc) ucanSil(e.uc);
  else if (e.kol) { for (const q of e.kol) sokGrup(q.m); sokGrup(e.bas); }
  else e.q?.sil();
  e.isik && R.scene.remove(e.isik);
};
const gemKur = (d, s) => {
  const F = FILO[d.tur], e = { x: d.x, z: d.z, yon: d.yon, r: 0 };
  if (F.ucar) {
    e.uc = ucanKur(4, oyun().transform, 0, 2.7);
    e.uc.kok.$o?.traverse?.((x) => (x.frustumCulled = false));
  } else if (F.kraken) {
    e.kol = Array.from({ length: 5 }, (_, i) => kolYap(i < 2 ? 1.15 : 0.95));
    e.bas = basYap();
    e.bas.scale.setScalar(2.3);
  } else {
    e.q = gemiKoy(F.model, d.tur === "dusman" ? 3 - s.Self.Faction.Index : 3);
    if (F.tul) e.q.o.traverse((x) => { if (x.isMesh) (x.material = tulMalz), (x.castShadow = false); });
    if (F.siyah) boyaHucre(e.q.o, 6, [8, 0]);
    e.q.o.traverse((x) => { if (x.isMesh) x.castShadow = false; });
  }
  return e;
};
const filoKare = (s, dt) => {
  const w = oyun().world, t = saat(), n = U.Time.time, uzak = U.RenderSettings.fogEndDistance + 20;
  const l = deniz.filo ?? [];
  for (const [no, e] of D.gem) if (!l.some((d) => d.no === no)) gemSil(e), D.gem.delete(no);
  for (const d of l) {
    const F = FILO[d.tur], u = Math.hypot(d.x - deniz.k.x, d.z - deniz.k.z);
    let e = D.gem.get(d.no);
    if (u > uzak) { if (e) gemSil(e), D.gem.delete(d.no); continue; }
    if (!e) D.gem.set(d.no, (e = gemKur(d, s)));
    const k = 1 - Math.exp(-7 * dt), a = d.yon * RAD;
    e.x += Math.sin(a) * d.hiz * dt; e.z += Math.cos(a) * d.hiz * dt;
    e.x += (d.x - e.x) * k; e.z += (d.z - e.z) * k;
    const don = U.Mathf.DeltaAngle(e.yon, d.yon);
    e.yon += don * k;
    e.r += (Math.max(-9, Math.min(9, don * 2)) - e.r) * k * 0.4;
    const [x, z] = yerel(e.x, e.z), X = DENIZ.x + x, Z = DENIZ.z + z, yon = e.yon - deniz.k.yon, bt = d.batti ? t - d.batti : 0;
    e.lx = x; e.lz = z;
    if (e.uc) {
      const y = bt ? Math.max(-3, F.ucar - bt * bt * 3) : F.ucar + 1.4 * Math.sin(n * 0.7 + d.no) - 3.4 * Math.max(0, 1 - Math.abs(t - (d.atti ?? -9)) / 0.9);
      ucanOyna(e.uc, { x: X, y, z: Z, yaw: yon, hiz: d.hiz, dik: bt ? -5 : 0 }, dt);
      if (!bt && Math.random() < dt * 5) w.fx.Drift(new U.Vector3(X, y + 0.6, Z), new U.Vector3(0, 0.6, 0), new U.Color(1, 0.55, 0.2, 0.7), 0.2, 0.8, true);
    } else if (e.kol) krakenKare(e, d, X, Z, bt, n, dt);
    else {
      const y = suYuk(X, Z) * 0.6 - (bt ? bt * bt * 0.28 : 0), b = 26 / F.L;
      yerles(e.q, X, y, Z, yon, b * Math.sin(n * 0.7 + d.no) * 1.6 + e.r + (bt ? Math.min(34, bt * 7) : 0), b * Math.sin(n * 0.55 + d.no * 2) + (bt ? Math.min(20, bt * 5) : 0));
      const o = d.can / d.max;
      if (!F.tul && o < 0.55 && u < 130 && Math.random() < dt * (o < 0.25 || bt ? 9 : 4)) {
        const m = (Math.random() - 0.5) * F.L * 0.5, c = Math.cos(yon * RAD), sn = Math.sin(yon * RAD);
        w.fx.Drift(new U.Vector3(X + sn * m, y + 2.4, Z + c * m), new U.Vector3(0.6, 2.2 + Math.random(), 0.3), new U.Color(0.16, 0.14, 0.13, 0.55), 1.5 + Math.random(), 2.6, false);
        if (o < 0.3) w.fx.Drift(new U.Vector3(X + sn * m, y + 2, Z + c * m), new U.Vector3(0, 1.6, 0), new U.Color(1, 0.5, 0.14, 0.8), 0.7, 0.7, true);
      }
    }
  }
};
const P = [0, 1, 2, 3].map(() => new T.Vector3());
const krakenKare = (e, d, X, Z, bt, n, dt) => {
  e.c = (e.c ?? 0) + ((bt ? 0 : 1) - (e.c ?? 0)) * (1 - Math.exp(-(bt ? 0.9 : 0.8) * dt));
  const c = e.c, bak = Math.atan2(DENIZ.x - X, DENIZ.z - Z), vur = Math.max(0, 1 - Math.abs(saat() - (d.atti ?? -9)) / 0.8);
  e.bas.position.set(-X, -11 + 13.5 * c + 0.4 * Math.sin(n * 1.1), Z);
  e.bas.rotation.set(0.06 * Math.sin(n * 0.9) + vur * 0.2, -bak + 0.1 * Math.sin(n * 0.5), 0.05 * Math.sin(n * 0.7));
  e.kol.forEach((q, i) => {
    const a = bak + [-0.75, 0.75, -1.7, 1.7, 3.1][i], u = i < 2 ? 6 : 7.5, bx = Math.sin(a) * u, bz = Math.cos(a) * u, L = i < 2 ? 15 : 11, y = L * c, s = Math.sin(n * 0.8 + i * 1.7) * 2.2;
    P[0].set(-(X + bx), -4, Z + bz);
    P[1].set(-(X + bx * 1.5), -4 + y * 0.8, Z + bz * 1.5);
    P[2].set(-(X + bx * 1.2 + s), -4 + y * 1.35 + vur * 3, Z + bz * 1.2);
    P[3].set(-(X + bx * (i < 2 ? 1.9 : 0.7) - s), -4 + y * (0.95 - vur * 0.2), Z + bz * (i < 2 ? 1.9 : 0.7));
    kolOr(q, P, n + i, 1.2 * c);
    q.m.visible = c > 0.05;
  });
  e.bas.visible = c > 0.05;
};

/* ---------- Oklar ---------- */
const m4 = new T.Matrix4(), v1 = new T.Vector3(), v2 = new T.Vector3(), yk = new T.Vector3(0, 1, 0), rk = new T.Color(), nr = new T.Object3D();
const okYeri = (o, u, c) => { const x = o.x0 + (o.x1 - o.x0) * u, z = o.z0 + (o.z1 - o.z0) * u, [a, b] = yerel(x, z); return c.set(-(DENIZ.x + a), o.y0 * (1 - u) + 1 * u + 4 * o.h * u * (1 - u), DENIZ.z + b); };
const okKare = () => {
  const t = saat(), l = (deniz.mermi ?? []).filter((o) => t >= o.t0 && t < o.t1);
  let i = 0, j = 0;
  for (const o of l) {
    if (i > 60) break;
    const u = (t - o.t0) / (o.t1 - o.t0);
    okYeri(o, u, v1);
    okYeri(o, Math.min(1, u + 0.03), v2);
    nr.position.copy(v1);
    nr.up.copy(yk);
    nr.lookAt(v2);
    nr.scale.setScalar(1);
    nr.updateMatrix();
    if (!o.ates) D.ok.setMatrixAt(i++, nr.matrix);
    nr.scale.setScalar(o.ates ? 3.2 : 1);
    nr.position.lerp(v2, 0.6);
    nr.updateMatrix();
    D.uc.setMatrixAt(j, nr.matrix);
    D.uc.setColorAt(j++, rk.setRGB(...(o.tul ? [0.2, 1, 0.9] : o.ates === 2 ? [0.12, 0.5, 1] : [1, 0.3, 0.05])));
    if (!o.ates && Math.random() < 0.35) oyun().world.fx.Drift(new U.Vector3(-v1.x, v1.y, v1.z), new U.Vector3(0, 0.3, 0), o.tul ? new U.Color(0.3, 0.95, 0.88, 0.5) : new U.Color(1, 0.45, 0.12, 0.6), 0.3, 0.45, true);
    if (o.ates && Math.random() < 0.6) oyun().world.fx.Drift(new U.Vector3(-v1.x, v1.y, v1.z), new U.Vector3(0, 0.4, 0), o.ates === 2 ? new U.Color(0.4, 0.8, 1, 0.6) : new U.Color(1, 0.5, 0.16, 0.7), 0.7, 0.5, true);
  }
  D.ok.count = i;
  D.uc.count = j;
  D.ok.instanceMatrix.needsUpdate = D.uc.instanceMatrix.needsUpdate = true;
  D.uc.instanceColor.needsUpdate = true;
};

/* ---------- Yüzen sandıklar, sürüler, enkaz ---------- */
const kutuKare = (n) => {
  const l = deniz.nokta ?? [], w = oyun().world;
  for (const [no, e] of D.kutu) if (!l.some((q) => q.no === no)) U.Object.Destroy(e.n.gameObject ?? e.n), D.kutu.delete(no);
  for (const q of l) {
    const [x, z] = yerel(q.x, q.z), u = Math.hypot(x, z), X = DENIZ.x + x, Z = DENIZ.z + z;
    if (q.tip === "suru") { // balıklar suyun yüzünde oynar
      if (u < 130 && Math.random() < 0.3) { const a = Math.random() * 6.28, r = Math.random() * 7, px = X + Math.sin(a) * r, pz = Z + Math.cos(a) * r; w.fx.Drift(new U.Vector3(px, suYuk(px, pz) + 0.15, pz), new U.Vector3(Math.sin(a), 2.2 + Math.random() * 1.6, Math.cos(a)), new U.Color(0.86, 0.95, 1, 0.7), 0.16 + Math.random() * 0.2, 0.7, true); }
      continue;
    }
    if (u > 190) { const e = D.kutu.get(q.no); if (e) U.Object.Destroy(e.n.gameObject ?? e.n), D.kutu.delete(q.no); continue; }
    let e = D.kutu.get(q.no);
    if (!e) {
      const nn = assets.spawn(q.tip === "sandik" ? "chest" : ["crate", "barrel"][q.no % 2], oyun().transform), s = q.tip === "sandik" ? 1.5 : 1.7;
      nn.transform.localScale = new U.Vector3(s, s, s);
      D.kutu.set(q.no, (e = { n: nn }));
    }
    e.n.transform.position = new U.Vector3(X, suYuk(X, Z) - 0.35, Z);
    e.n.transform.rotation = U.Quaternion.Euler(9 * Math.sin(n * 0.9 + q.no), q.no * 70 - deniz.k.yon + n * 5, 8 * Math.sin(n * 0.7 + q.no * 2));
    if (q.tip === "sandik" && Math.random() < 0.1) w.fx.Drift(new U.Vector3(X, 0.8, Z), new U.Vector3(0, 1.4, 0), new U.Color(1, 0.84, 0.45, 0.8), 0.16, 1, true);
  }
};

const kare = (dt) => {
  if (!D.g) return;
  const k = deniz.k, n = U.Time.time, s = oyun().Session;
  D.g.rotation.y = k.yon * RAD;
  const px = k.x, pz = -k.z; // (-(-x), -z): kümenin başlangıcı gemiye göre
  D.g.position.set(-DENIZ.x + px * k.cos + pz * k.sin, 0, DENIZ.z - px * k.sin + pz * k.cos);
  const uzak = U.RenderSettings.fogEndDistance;
  for (const a of D.adalar) {
    const u = Math.hypot(a.x - k.x, a.z - k.z);
    a.g.visible = u < uzak + a.r + 40;
    if (a.duman && a.g.visible) for (const [x, y, z] of a.duman) if (Math.random() < dt * 5) {
      const c = Math.cos((a.don ?? 0) * RAD), sn = Math.sin((a.don ?? 0) * RAD), [lx, lz] = yerel(a.x + x * c + z * sn, a.z - x * sn + z * c);
      oyun().world.fx.Drift(new U.Vector3(DENIZ.x + lx, y, DENIZ.z + lz), new U.Vector3(2.4, 5 + Math.random() * 2, 0.8), new U.Color(0.2, 0.16, 0.15, 0.5), 7 + Math.random() * 6, 7, false);
      if (Math.random() < 0.5) oyun().world.fx.Drift(new U.Vector3(DENIZ.x + lx, y - 2, DENIZ.z + lz), new U.Vector3((Math.random() - 0.5) * 6, 8, (Math.random() - 0.5) * 6), new U.Color(1, 0.5, 0.15, 0.9), 0.7, 2, true);
    }
  }
  /* Işık sütunları: görev yeri, hazine, geçit */
  if (isaretler.ak !== D.isikAk) {
    for (const m of D.isik) D.g.remove(m), m.geometry.dispose(), m.material.dispose();
    D.isik = isaretler.l.map(([x, z, renk, r = 3.2, b = 60]) => { const m = isikYap(r, b, renk); m.position.x = -x; m.position.z = z; D.g.add(m); return m; });
    D.isikAk = isaretler.ak;
  }
  for (const m of D.isik) m.material.uniforms.uT.value = n % 1000;
  filoKare(s, dt);
  okKare();
  kutuKare(n);
};
deniz.dunya = { kur, kare, sil, D };
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "dnz");
