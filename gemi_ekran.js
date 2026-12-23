// ELDORIA 1.17.0: denizin ekranı. Sefer olayları, yüzen sandıklar, korsan gemisi, ahtapot, fırtına işleri; Deniz penceresi ve sandal görevi.
import { yontem, sar, V, Text, Btn, Icon, Show, oyun } from "./yenilikler.js";
import { PENCERE, MENU_EK, MENU_SAAT, sureYaz } from "./yasam.js";
import { kadro, hal, KONU, CEVAP } from "./oyuncular.js";
import { uyelik } from "./grup.js";
import { diyar, DIYARLAR } from "./diyar.js";
import { sahne, sahneOynat, perdeAc } from "./sahne.js";
import { takip } from "./takip.js";
import { LIMAN, DENIZ, GEMILER, ORTAK, BOLGELER, ROTA, BALIK, BALIK_ID, OLTA, YAPIM, MALZEME, ESIK, balikSeviye, boyYaz, kiloYaz, kiloHesap, denizHal, ustalik, guverteYari } from "./deniz_veri.js";
import { deniz, suYuk, gemiKoy } from "./deniz_yer.js";
import { yakamoz, loncaUyeleri, cevrimici, gelirMi, OLAY, TAHTA, SANDAL_ALTIN } from "./deniz.js";
import { balikcilar } from "./olta.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;
const an = () => U.Time.unscaledTime;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const sayi = (n) => Math.round(n).toLocaleString("tr-TR");
const saat = () => oyun().Session?.World?.Time ?? 0;
const nerede = (s) => diyar(s.SelfPos)?.id;

/* ================================================================ Sahnedeki eşyalar */
const D = { kutu: new Map(), ucan: [], korsan: null, isik: [], tahta: [], kol: new Map(), reis: null, anahtar: "", simsek: 0, bilet: 0 };
const isikYap = (x, y, z, r = 0.5, b = 2.6, renk = [1, 0.74, 0.34]) => {
  const m = new T.Mesh(new T.CylinderGeometry(r * 0.7, r, b, 26, 1, true), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 }, uR: { value: new T.Vector3(...renk) } },
    vertexShader: "varying vec2 vU; varying float vK; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4( position, 1. ); vec3 n = normalize( normalMatrix * normal ); vK = abs( dot( n, normalize( p.xyz ) ) ); gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform float uT; uniform vec3 uR; varying vec2 vU; varying float vK; void main(){ float a = pow( clamp( 1. - vU.y, 0., 1. ), 1.6 ) * smoothstep( 0., .16, vU.y ) * pow( clamp( vK, 0., 1. ), 1.7 ) * ( .78 + .22 * sin( uT * 2.6 ) ); gl_FragColor = vec4( uR * a * .8, 1. ); }",
  }));
  m.position.set(-x, y + b / 2, z);
  m.renderOrder = 6;
  R.scene.add(m);
  return m;
};
const isikSil = (m) => (R.scene.remove(m), m.geometry.dispose(), m.material.dispose());
const koyEsya = (model, b = 1) => {
  const n = assets.spawn(model, oyun().transform);
  n.transform.localScale = new U.Vector3(b, b, b);
  return n;
};
const at = (n, x, y, z, don = 0, roll = 0, pitch = 0) => ((n.transform.position = new U.Vector3(x, y, z)), (n.transform.rotation = U.Quaternion.Euler(pitch, don, roll)));

/* ---------- Ahtapot: kollar her kare yeniden örülür ---------- */
let kolDokusu;
const kolDoku = () => {
  if (kolDokusu) return kolDokusu;
  const c = Object.assign(document.createElement("canvas"), { width: 512, height: 256 }), g = c.getContext("2d");
  let t = 5;
  const r = () => ((t = Math.imul(t ^ (t >>> 15), 2246822519) + 2654435769), ((t ^ (t >>> 13)) >>> 0) / 4294967296);
  const d = g.createLinearGradient(0, 0, 0, 256);
  for (const [k, q] of [[0, "#3a1420"], [0.3, "#52202c"], [0.42, "#7c4338"], [0.5, "#b88a72"], [0.58, "#7c4338"], [0.7, "#52202c"], [1, "#3a1420"]]) d.addColorStop(k, q);
  g.fillStyle = d;
  g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 900; i++) { const y = r() * 256, orta = Math.abs(y - 128) < 30; g.fillStyle = orta ? `rgba(230,190,160,${r() * 0.12})` : `rgba(${r() < 0.5 ? "20,6,14" : "128,62,60"},${r() * 0.3})`; g.beginPath(); g.ellipse(r() * 512, y, 2 + r() * 9, 2 + r() * 6, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) { const x = 13 + i * 25.6, y = 128 + s * 13; for (const [q, z] of [["#5a2a2c", 9.5], ["#e2bda0", 8], ["#8a5148", 4.6], ["#3a1a1c", 2.4]]) (g.fillStyle = q), g.beginPath(), g.arc(x, y, z, 0, 7), g.fill(); }
  kolDokusu = new T.CanvasTexture(c);
  kolDokusu.colorSpace = T.SRGBColorSpace;
  kolDokusu.wrapS = kolDokusu.wrapT = T.RepeatWrapping;
  return kolDokusu;
};
const kolMalzeme = () => new T.MeshStandardMaterial({ map: kolDoku(), roughness: 0.42, metalness: 0.05 });
const HAL = 26, YAN = 12;
const kolYap = (kalin = 0.56) => {
  const g = new T.BufferGeometry(), UV = [], I = [];
  g.setAttribute("position", new T.Float32BufferAttribute(new Float32Array((HAL + 1) * (YAN + 1) * 3), 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(new Float32Array((HAL + 1) * (YAN + 1) * 3), 3));
  for (let i = 0; i <= HAL; i++) for (let j = 0; j <= YAN; j++) UV.push(i / HAL * 1.6, j / YAN);
  for (let i = 0; i < HAL; i++) for (let j = 0; j < YAN; j++) { const a = i * (YAN + 1) + j, b = a + YAN + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute("uv", new T.Float32BufferAttribute(UV, 2));
  g.setIndex(I);
  const m = new T.Mesh(g, kolMalzeme());
  m.frustumCulled = false;
  m.castShadow = true;
  R.scene.add(m);
  return { m, kalin, f: Math.random() * 9, b: 0, n: Array.from({ length: HAL + 1 }, () => new T.Vector3()) };
};
const a1 = new T.Vector3(), a2 = new T.Vector3(), a3 = new T.Vector3(), ic = new T.Vector3();
/** P: üç boyutlu dört denetim noktası (three), yuz: vantuzların baktığı yön */
const kolOr = (k, P, t, sal) => {
  const p = k.m.geometry.attributes.position, q = k.m.geometry.attributes.normal, N = k.n;
  for (let i = 0; i <= HAL; i++) {
    const u = i / HAL, v = 1 - u, w = u * u;
    N[i].set(0, 0, 0).addScaledVector(P[0], v * v * v).addScaledVector(P[1], 3 * v * v * u).addScaledVector(P[2], 3 * v * w).addScaledVector(P[3], w * u);
    N[i].x += Math.sin(t * 1.5 + k.f + u * 5.5) * sal * w;
    N[i].z += Math.cos(t * 1.2 + k.f * 2 + u * 4.6) * sal * w;
    N[i].y += Math.sin(t * 1.9 + k.f + u * 7) * sal * 0.35 * w;
  }
  for (let i = 0; i <= HAL; i++) {
    const u = i / HAL, r = k.kalin * (1 - u * 0.9) * (0.9 + 0.1 * Math.sin(u * 40 + t));
    a1.subVectors(N[Math.min(HAL, i + 1)], N[Math.max(0, i - 1)]).normalize();
    a2.copy(ic).addScaledVector(a1, -ic.dot(a1)).normalize();
    a3.crossVectors(a1, a2);
    for (let j = 0; j <= YAN; j++) {
      const a = (j / YAN) * 6.28318 - Math.PI, c = Math.cos(a), s = Math.sin(a), o = i * (YAN + 1) + j, nx = a2.x * c + a3.x * s, ny = a2.y * c + a3.y * s, nz = a2.z * c + a3.z * s;
      p.setXYZ(o, N[i].x + nx * r, N[i].y + ny * r, N[i].z + nz * r);
      q.setXYZ(o, nx, ny, nz);
    }
  }
  p.needsUpdate = q.needsUpdate = true;
};
const basYap = () => {
  const o = new T.Group(), g = new T.SphereGeometry(1, 40, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = (y + 1) / 2, k = 1 + 0.10 * Math.sin(x * 7 + y * 3) * Math.cos(z * 6) + (u > 0.5 ? 0.32 * (u - 0.5) : 0);
    p.setXYZ(i, x * 2.2 * k, y * 3 + 0.8 * u * u, z * 2 * k - 1.5 * u * u);
  }
  g.computeVertexNormals();
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 0.66 + uv.getY(i) * 0.6);
  const m = new T.Mesh(g, kolMalzeme());
  m.castShadow = true;
  o.add(m);
  for (const s of [-1, 1]) {
    const c = new T.Mesh(new T.SphereGeometry(0.44, 20, 14), new T.MeshStandardMaterial({ color: 0xd9a430, emissive: 0x9a5a08, emissiveIntensity: 1.3, roughness: 0.2 })), b = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), new T.MeshBasicMaterial({ color: 0x080406 })), kp = new T.Mesh(new T.SphereGeometry(0.52, 18, 12, 0, 6.3, 0, 1.25), kolMalzeme());
    c.position.set(s * 1.28, -0.35, 1.66);
    b.scale.set(1.7, 0.5, 0.6);
    b.position.set(s * 1.4, -0.35, 2.02);
    kp.position.set(s * 1.28, -0.32, 1.64);
    kp.rotation.set(-0.42, 0, s * -0.35);
    o.add(c, b, kp);
  }
  R.scene.add(o);
  return o;
};
const sokGrup = (o) => { R.scene.remove(o); o.traverse?.((x) => x.isMesh && (x.geometry.dispose(), x.material.dispose())); };
const gizle = (v, g) => { if (v.$dzGizli === g) return; v.$dzGizli = g; v.gameObject.$o.traverse((x) => { if (x.isMesh) x.visible = !g; }); };
yontem(E.WorldRenderer, "Park", (eski, v) => { if (!U.$dead(v)) { if (v.$dzGizli) gizle(v, false); if (v.$golge === false) (v.$golge = undefined), v.gameObject.$o.traverse((x) => { if (x.isMesh) x.castShadow = true; }); } eski(v); });
const devKare = (w, s, dt) => {
  const t = U.Time.time, g = GEMILER[deniz.gemi], gorulen = new Set();
  for (const v of w.Views.a) {
    if (v.Snap.Kind !== 1) continue;
    const id = s.Data.Monsters.a[v.Snap.Def].Id;
    if (id !== "dz_kol" && id !== "dz_dev") continue;
    const e = w.Find(v.Snap.Id);
    if (!e) continue;
    gizle(e, true);
    gorulen.add(v.Snap.Id);
    let k = D.kol.get(v.Snap.Id);
    if (!k) D.kol.set(v.Snap.Id, (k = { l: id === "dz_kol" ? [kolYap(0.58)] : [kolYap(0.46), kolYap(0.46), kolYap(0.4), kolYap(0.4)], bas: id === "dz_dev" ? basYap() : null, c: 0, vur: null }));
    k.c += ((v.Snap.Anim === 7 ? 0 : 1) - k.c) * (1 - Math.exp(-(v.Snap.Anim === 7 ? 1.6 : 1.1) * dt));
    const x = v.Pos.X - DENIZ.x, z = v.Pos.Z - DENIZ.z, c = k.c, bas = !!k.bas;
    const ok = k.vur ? Math.min(1, (t - k.vur.t) / k.vur.d) : 0, iner = k.vur ? (ok < 0.72 ? -0.35 * Math.sin((ok / 0.72) * 1.57) : Math.sin(((ok - 0.72) / 0.28) * 1.57)) : 0;
    if (k.vur && t > k.vur.t + k.vur.d + 0.45) k.vur = null;
    k.i = (k.i ?? 0) + (iner - (k.i ?? 0)) * Math.min(1, dt * 22);
    k.l.forEach((q, i) => {
      const y = bas ? (i % 2 ? 1 : -1) : Math.sign(x), P = (q.P ??= [0, 1, 2, 3].map(() => new T.Vector3())), hx = k.vur ? k.vur.x : 0, hz = k.vur ? k.vur.z : 0, vuran = !bas || i === (k.vur?.i ?? 0), h = vuran ? k.i : 0, L = bas ? (i < 2 ? 4.6 : 3.2) : 6.2;
      const bx = bas ? y * (i < 2 ? 2.3 : 3.4) : x + y * 1.5, bz = bas ? z + (i < 2 ? 2.4 : 3.6) : z, uy = g.hd;
      ic.set(bas ? 0 : y, -0.25, bas ? -1 : 0).normalize();
      P[0].set(-(DENIZ.x + bx), -2.4, DENIZ.z + bz);
      P[1].set(-(DENIZ.x + bx + y * 0.5), -2.4 + (uy + L * 0.75) * c, DENIZ.z + bz);
      P[2].set(-(DENIZ.x + (bas ? bx * 0.8 : x - y * 0.3)), -2.4 + (uy + L * 1.35) * c - Math.max(0, h) * 1.2 + Math.max(0, -h) * 1.6, DENIZ.z + bz - (bas ? 1.2 : 0));
      P[3].set(-(DENIZ.x + (bas ? bx * 0.55 : x - y * 1.9)), -2.4 + (uy + L * 0.92) * c + Math.max(0, -h) * 2.4, DENIZ.z + bz - (bas ? 3 : 0));
      if (h > 0) P[3].lerp(a1.set(-hx, uy + 0.25, hz), h), P[2].lerp(a1.set(-(hx + (DENIZ.x + bx - hx) * 0.45), uy + 3.4, hz + (DENIZ.z + bz - hz) * 0.45), h * 0.8);
      kolOr(q, P, t, 0.42 * c * (1 - 0.8 * Math.max(0, h)));
      q.m.visible = c > 0.04;
    });
    if (k.bas) {
      k.bas.position.set(-(DENIZ.x + x), -4.6 + (g.hd + 5.4) * c + 0.16 * Math.sin(t * 1.3), DENIZ.z + z + 3.6);
      k.bas.rotation.set(0.06 * Math.sin(t * 0.9), Math.PI + 0.08 * Math.sin(t * 0.6), 0.05 * Math.sin(t * 0.7));
      k.bas.visible = c > 0.04;
    }
  }
  for (const [id, k] of D.kol) if (!gorulen.has(id)) {
    k.c *= Math.exp(-2.4 * dt);
    if (k.c < 0.06 || !k.l[0].P) { for (const q of k.l) sokGrup(q.m); if (k.bas) sokGrup(k.bas); D.kol.delete(id); continue; }
    for (const q of k.l) { q.m.position.y -= dt * 3.2; }
    if (k.bas) k.bas.position.y -= dt * 3;
  }
};

/* ---------- Kancalanan sandık: ip gerilir, sandık güverteye çekilir ---------- */
const ipGeo = new T.CylinderGeometry(0.022, 0.022, 1, 6).rotateX(Math.PI / 2), ipMat = new T.MeshLambertMaterial({ color: 0xb79a6a }), i0 = new T.Vector3(), i1 = new T.Vector3();
const kancala = (no) => {
  const k = D.kutu.get(no);
  if (!k) return;
  D.kutu.delete(no);
  const ip = new T.Mesh(ipGeo, ipMat), y = k.transform.position;
  R.scene.add(ip);
  D.ucan.push({ n: k, ip, t: U.Time.time, a: new T.Vector3(y.x, y.y, y.z) });
};
const kancaSil = (q) => { R.scene.remove(q.ip); U.Object.Destroy(q.n.gameObject ?? q.n); };
const kancaKare = (w, n) => {
  const v = w.Find(w.session.Latest.SelfId), p = v?.transform.position;
  D.ucan = D.ucan.filter((q) => {
    const t = n - q.t, u = Math.min(1, t / 0.22), k = Math.max(0, Math.min(1, (t - 0.28) / 0.7)), c = k * k * (3 - 2 * k);
    if (!p || t > 1) return kancaSil(q), p && w.fx.Sparks(new U.Vector3(p.x, p.y + 1, p.z), new U.Color(1, 0.86, 0.55), 12, 2), false;
    i0.set(q.a.x + (p.x - q.a.x) * c, q.a.y + (p.y + 0.9 - q.a.y) * c + Math.sin(c * 3.14) * 1.7, q.a.z + (p.z - q.a.z) * c);
    at(q.n, i0.x, i0.y, i0.z, t * 160, 14 * Math.sin(t * 9), 0);
    i0.x = -i0.x;
    i1.set(-p.x, p.y + 1.25, p.z);
    i0.y += 0.45;
    i0.lerpVectors(i1, i0, u);
    q.ip.position.addVectors(i0, i1).multiplyScalar(0.5);
    q.ip.scale.set(1, 1, i0.distanceTo(i1));
    q.ip.lookAt(i0);
    return true;
  });
};

/* ---------- Her kare ---------- */
const temizle = () => {
  for (const k of D.kutu.values()) U.Object.Destroy(k.gameObject ?? k);
  D.kutu.clear();
  D.ucan.forEach(kancaSil);
  D.ucan = [];
  D.korsan?.sil();
  D.korsan = null;
  for (const m of [...D.isik, ...D.tahta.map((q) => q.m)]) isikSil(m);
  for (const q of D.tahta) U.Object.Destroy(q.n.gameObject ?? q.n);
  D.isik = [];
  D.tahta = [];
  for (const k of D.kol.values()) { for (const q of k.l) sokGrup(q.m); if (k.bas) sokGrup(k.bas); }
  D.kol.clear();
  if (D.reis) U.Object.Destroy(D.reis.gameObject), (D.reis = null);
  D.anahtar = "";
  balikcilar.l = [];
  window.eldoria.$ekLamba = null;
};
const lambaKur = (l) => (window.eldoria.$ekLamba = l.map(([x, y, z]) => ({ x, y, z, r: 8.5, guc: 1.25, c: [1.32, 0.64, 0.23], az: 0, f: Math.random() * 60 })));
const LAMBALAR = [null, [[0, 1.3, 2.3]], [[0, 2.6, -4.9], [0, 2.9, 0.4]], [[0, 3.4, 0.5], [0, 2.9, -6.6]], [[0, 4, 5.2], [0, 4, -2.6], [0, 5.2, -11]], [[0, 4.6, 9.2], [0, 4.6, -2], [0, 5.6, -16], [0, 3.6, 2.6]]];
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, id = nerede(s), t = saat(), n = U.Time.time;
  const a = id === "deniz" ? "deniz" + deniz.gemi : id === "liman" ? "liman" : "";
  if (D.anahtar !== a) {
    temizle();
    D.anahtar = a;
    if (id === "deniz") {
      lambaKur(LAMBALAR[deniz.gemi].map(([x, y, z]) => [DENIZ.x + x, y, DENIZ.z + z]));
      if (deniz.gemi === ORTAK) {
        const r = E.Art.Spawn("captain", this.transform).GetComponent(E.EntityVisual);
        r.Setup(1.04, 1, U.Color.white);
        D.reis = r;
      }
    } else if (id === "liman") lambaKur([[LIMAN.x - 7.9, 3.2, LIMAN.z + 36], [LIMAN.x - 7.9, 3.2, LIMAN.z + 25], [LIMAN.x + 63.5, 15, LIMAN.z + 13.5]]);
  }
  if (window.eldoria.$simsek > 0 && id === "deniz") window.eldoria.$simsek = Math.max(0, window.eldoria.$simsek - dt * 3.4);
  if (id === "liman") return limanKare(s, n);
  if (id !== "deniz") return;
  const g = GEMILER[deniz.gemi];
  if (D.reis) D.reis.Sync(Object.assign(new E.EntityView(), { Snap: Object.assign(new E.EntitySnap(), { Anim: 0, AnimSeq: 0, Hp: 1, MaxHp: 1, Flags: 0, Kind: 2 }), Pos: V(DENIZ.x, DENIZ.z - 11.75), Yaw: 0 }), s.Data.Zone, dt);
  /* Olta tutan yolcular */
  const l = [], v0 = this.Views.a, dusman = v0.some((v) => v.Snap.Kind === 1 && v.Snap.Faction !== s.Self.Faction.Index && v.Snap.Anim !== 7 && /^dz_/.test(s.Data.Monsters.a[v.Snap.Def].Id));
  if (!dusman) for (const v of v0) {
    if (v.Snap.Kind !== 1 || v.Snap.Anim !== 0 || !s.Data.Monsters.a[v.Snap.Def].Id.startsWith("er_")) continue;
    const x = v.Pos.X - DENIZ.x, z = v.Pos.Z - DENIZ.z, e = this.Find(v.Snap.Id);
    if (!e || (!g.otur && guverteYari(g, z) - Math.abs(x) > 1.3)) continue;
    const y = (((v.Yaw % 360) + 360) % 360);
    if (Math.abs(y - 90) < 40 || Math.abs(y - 270) < 40 || g.otur) l.push({ v: e, yon: y, u: 3.2 + ((v.Snap.Id * 7) % 5) * 0.45, y: (a, b) => suYuk(a, b) });
  }
  balikcilar.l = l;
  /* Uzaktakilerin gölgesi çizilmez: kalabalık güvertede telefon yorulmasın */
  if ((D.kare = (D.kare ?? 0) + 1) % 24 === 0) for (const v of v0) {
    const e = v.Snap.Id !== s.Latest.SelfId && this.Find(v.Snap.Id), g_ = e && Math.hypot(v.Pos.X - s.SelfPos.X, v.Pos.Z - s.SelfPos.Z) < 9;
    if (!e || e.$golge === g_ || e.$dzGizli) continue;
    e.$golge = g_;
    e.gameObject.$o.traverse((x) => { if (x.isMesh) x.castShadow = g_; });
  }
  /* Yüzen sandıklar */
  const e = deniz.enkaz;
  for (const [no, k] of D.kutu) if (!e || !e.l.some((q) => q.id === no && !q.al)) U.Object.Destroy(k.gameObject ?? k), D.kutu.delete(no);
  if (e) for (const q of e.l) {
    if (q.al) continue;
    let k = D.kutu.get(q.id);
    if (!k) D.kutu.set(q.id, (k = koyEsya(["crate", "barrel", "chest"][q.tur], 0.95)));
    const x = DENIZ.x + q.x, z = DENIZ.z + q.z - e.v * (t - e.bas);
    at(k, x, suYuk(x, z) - 0.36, z, q.don + n * 6, 9 * Math.sin(n * 0.9 + q.id), 8 * Math.sin(n * 0.7 + q.id * 2));
  }
  kancaKare(this, n);
  /* Korsan gemisi: yanaşır, bordada kalır, kaçar */
  const ks = deniz.korsan;
  if (!ks && D.korsan) D.korsan.sil(), (D.korsan = null);
  if (ks) {
    D.korsan ??= gemiKoy(deniz.gemi === 1 ? "sandal" : "gemi_korsan", 3);
    const y = Math.min(1, (t - ks.bas) / 6.5), c = ks.git ? Math.min(1, (t - ks.git) / 12) : 0, k = 1 - Math.pow(1 - y, 3), uz = g.B / 2 + (deniz.gemi === 1 ? 1.35 : 2.85), x = DENIZ.x + ks.yan * (uz + (1 - k) * 26 + c * c * 40), z = DENIZ.z + (g.z0 + g.z1) / 2 - (1 - k) * 60 - c * c * 90;
    const o = D.korsan.n;
    at(o, x, suYuk(x, z) * 0.6, z, ks.yan * ((1 - k) * -26 + c * 30), 1.6 * Math.sin(n * 0.7), 0.9 * Math.sin(n * 0.5));
    if (c >= 1) deniz.korsan = null;
  }
  /* Fırtına işleri ve sürü ışığı */
  const gr = deniz.gorev?.map((q, i) => [q, i]).filter(([q]) => !q.ok) ?? [], im = gr.map((q) => q[1]).join() + (deniz.gorev ? "g" : "");
  if (D.isikKim !== im) {
    D.isik.forEach(isikSil);
    D.isik = gr.map(([q]) => isikYap(DENIZ.x + q.x, g.hd, DENIZ.z + q.z, 0.62, 3));
    D.isikKim = im;
  }
  for (const m of D.isik) m.material.uniforms.uT.value = n % 1000;
  devKare(this, s, dt);
});
yontem(E.WorldRenderer, "End", function (eski) { temizle(); eski(); });

/* ---------- Limanda: kıyıya vuran tahtalar ---------- */
const limanKare = (s, n) => {
  const h = denizHal(s.Self), toplar = h.q[0] === 1 && h.q[1] < 8;
  if (!toplar) {
    for (const q of D.tahta) isikSil(q.m), U.Object.Destroy(q.n.gameObject ?? q.n);
    D.tahta = [];
    D.alinan = null;
    return;
  }
  D.alinan ??= new Set();
  if (!D.tahta.length) TAHTA.forEach(([x, z], i) => {
    if (D.alinan.has(i)) return;
    const X = LIMAN.x + x, Z = LIMAN.z + z, y = s.Data.Zone.Height(X, Z), o = koyEsya("log", 0.62);
    at(o, X, y + 0.02, Z, i * 73);
    D.tahta.push({ i, n: o, X, Z, m: isikYap(X, y, Z, 0.42, 2.1) });
  });
  for (const q of D.tahta) q.m.material.uniforms.uT.value = n % 1000;
};

/* ================================================================ Dokunulacak yerler */
/** Yakında ne var? [tür, kimlik, yazı, simge] */
const yakin = (s) => {
  const id = nerede(s), p = s.SelfPos, h = denizHal(s.Self);
  if (id === "deniz") {
    const e = deniz.enkaz, t = saat();
    if (e) {
      let en = null, u = e.uz;
      for (const q of e.l) if (!q.al) { const m = Math.hypot(DENIZ.x + q.x - p.X, DENIZ.z + q.z - e.v * (t - e.bas) - p.Z); if (m < u) (u = m), (en = q); }
      if (en) return ["kanca", en.id, "Kancala", "chest"];
    }
    const i = deniz.gorev?.findIndex((q) => !q.ok && Math.hypot(DENIZ.x + q.x - p.X, DENIZ.z + q.z - p.Z) < 1.9) ?? -1;
    return i >= 0 ? ["is", i, deniz.gorev[i].ad, "gemi"] : null;
  }
  if (id !== "liman") return null;
  const x = p.X - LIMAN.x, z = p.Z - LIMAN.z, t = D.tahta.find((q) => Math.hypot(q.X - p.X, q.Z - p.Z) < 2.4);
  if (t) return ["tahta", t.i, "Tahtayı al", "dn_kereste"];
  if (Math.abs(x) < 2.8 && z > 12 && z < 38) { const y = yakamoz(); return ["yakamoz", 0, y.seferde && !y.yeni ? `Yakamoz ${y.de} kalkar` : y.binis || y.yeni ? (D.bilet ? "Yerin ayrıldı" : "Yakamoz'a bin") : `Yakamoz · ${y.saat}`, "gemi"]; }
  if (h.g && Math.abs(x + 26) < 2.8 && z > 10 && z < 27) return ["gemim", 0, "Denize açıl", "gemi"];
  return null;
};
yontem(E.GameRoot, "FindInteraction", function (eski) {
  eski();
  const s = this.Session;
  this.$dn = null;
  if (this.Panels.Open || this.Hud.$balik || this.interactKind === "npc" || s.Latest.Dead) return;
  const y = yakin(s);
  if (y) (this.interactKind = "dn"), (this.interactId = 0), (this.$dn = y);
});
yontem(E.GameRoot, "Interact", function (eski) {
  if (this.interactKind !== "dn" || !this.$dn) return eski();
  const s = this.Session, [tur, no] = this.$dn;
  if (tur === "kanca") s.Request("sfr", 0, 9, String(no));
  else if (tur === "tahta") s.Request("snd", 0, 20 + no, "");
  else if (tur === "is") isBasla(this, s, no);
  else if (tur === "yakamoz") { const y = yakamoz(); if (y.binis || y.yeni) s.Request("sfr", 0, 1, ""); else denizAc("sefer"); }
  else denizAc("gemim");
});
/* Fırtına işi: başında iki saniye durulur */
const isBasla = (o, s, no) => {
  if (D.is) return;
  const h = o.Hud, k = el("div", "dn-is", el("b", "", deniz.gorev[no].ad), el("span", "", el("i"))), p0 = s.SelfPos.$c(), t0 = an();
  h.root.el.append(k);
  o.StopRoute();
  D.is = { kare() {
    const t = (an() - t0) / 1.9;
    k.querySelector("i").style.width = Math.min(1, t) * 100 + "%";
    if (Math.hypot(s.SelfPos.X - p0.X, s.SelfPos.Z - p0.Z) > 0.8 || s.Latest.Dead || !deniz.gorev) return k.remove(), (D.is = null);
    if (t >= 1) s.Request("sfr", 0, 10 + no, ""), k.remove(), (D.is = null);
  } };
};
const denizAc = (sekme) => { const P = oyun().Panels; P.$dnSekme = sekme; if (P.Open) P.Close(); P.Begin("deniz"); };

/* ---------- Ekran satırları ---------- */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  const o = oyun();
  if (o.interactKind === "dn" && o.$dn) (a[4] = o.$dn[2]), (a[5] = o.$dn[3]);
  eski(s, ...a);
  D.is?.kare();
  const id = nerede(s), p = s.SelfPos;
  /* Limandaki geçit harita açar */
  if (id === "liman") {
    const ic_ = Math.hypot(p.X - LIMAN.x, p.Z - LIMAN.z + 31.2) < 1.5;
    if (ic_ && !this.$dnGecit && !o.Panels.Open) o.StopRoute(), o.Panels.OpenMap();
    this.$dnGecit = ic_;
  }
  const cik = this.$ekCik?.el;
  if (cik) {
    if (!cik.$iki) (cik.$iki = 1), cik.addEventListener("click", (e) => { // denizde yanlışlıkla dönülmesin: iki dokunuş
      if (cik.$yer !== "deniz" || an() < (cik.$emin ?? 0)) return void (cik.$emin = 0);
      e.stopImmediatePropagation();
      cik.$emin = an() + 3;
    }, true);
    if (cik.$yer !== id) (cik.$yer = id), (cik.$emin = 0), (this.$ekG = null);
    const yazi = id === "deniz" ? (an() < cik.$emin ? "Dönmek için dokun" : "Limana dön") : id === "liman" ? "Krallığına dön" : "Buradan çık";
    if (cik.textContent !== yazi) cik.textContent = yazi;
    if (id === "deniz") Show(this.$ekCik, !s.Latest.Dead && !deniz.dev && !(deniz.korsan && !deniz.korsan.git) && !this.$balik), (this.$ekG = null);
  }
  const dr = (this.$dnDiril ??= this.root.Q("btn-respawn")), dy = id === "deniz" ? "Güvertede kalk" : "";
  if (dr && this.$dnDy !== dy) (this.$dnEskiDy ??= dr.text), (dr.text = (this.$dnDy = dy) || this.$dnEskiDy);
  /* Biniş bekleyen yolcu */
  const y = D.bilet ? yakamoz() : null, kalan = y && D.bilet > y.no ? y.kalan : 0;
  if (D.bilet && y.no >= D.bilet) D.bilet = 0;
  const yz = kalan ? `Yakamoz ${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, "0")} sonra kalkıyor` : "";
  if (this.$dnYz !== yz) {
    this.$dnYz = yz;
    this.$dnEl ??= this.root.el.appendChild(el("div", "dn-bilet"));
    this.$dnEl.textContent = yz;
    this.$dnEl.style.display = yz ? "" : "none";
  }
});
yontem(E.Hud, "Begin", function (eski, s) { D.bilet = 0; D.is = null; eski(s); });

/* ---------- Olaylar ---------- */
const AD = Object.values(OLAY);
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "tc" && o.Src && D.kol.has(o.Src)) { const k = D.kol.get(o.Src); k.vur = { x: o.X, z: o.Z, t: U.Time.time, d: o.Dur, i: Math.floor(Math.random() * 2) }; }
  if (o.T !== "sfr") return eski(o);
  const h = this.hud, s = this.session, ben = s.Self;
  switch (o.S) {
    case "basla": {
      const g = GEMILER[o.N];
      D.bilet = 0;
      D.simdi = true;
      this.rig.Snap(0);
      this.sound.Play("horn", 0.9, 0, 0.75);
      return void perdeKisa(o.Flag ? "Yakamoz" : g.ad, o.Flag ? "Limandan ayrılıyor" : (BOLGELER.find((b) => b.id === deniz.bolge)?.ad ?? ""));
    }
    case "liman":
      this.rig.Snap(0);
      return void h.Banner("Mavi Liman", "Gemiler, tersane, olta", 2.8);
    case "bilet":
      D.bilet = o.N;
      return void h.Toast(o.N ? "Yerin ayrıldı, limandan ayrılma" : "Yerini bıraktın", !!o.N);
    case "olay": {
      const a = AD[o.N];
      h.Banner(a.ad, a.yazi, 3);
      this.sound.Play(o.N > 1 ? "horn" : "quest", 0.8, 0, o.N > 1 ? 0.72 : 1.1);
      if (o.N === 4) this.rig.shake = 1.4;
      return;
    }
    case "dalga":
      if (o.N > 1) h.Toast(o.N === o.Flag ? "Kanca Reis güvertede!" : "Yeni korsanlar atladı", false);
      return void this.sound.Play("growl", 0.6, 0, 1.1);
    case "dev":
      h.Banner("Kadim Ahtapot", "Başı pruvada, ona vur", 2.8);
      this.rig.shake = 2;
      return void this.sound.Play("growl", 1, 0, 0.5);
    case "yildirim": {
      const y = this.fx.Ground(V(o.X, o.Z));
      window.eldoria.$simsek = 1;
      this.fx.Burst(V(o.X, o.Z), 2.2, new U.Color(0.7, 0.85, 1), false);
      this.fx.Column(y, new U.Color(0.75, 0.88, 1));
      this.rig.shake = 0.9;
      return void this.sound.Play("break", 0.9, 0, 0.6);
    }
    case "dustu":
      return void h.Toast(o.N ? "Tayfa seni kaldırmaya geliyor" : "Güvertede ayakta kimse kalmadı", !!o.N);
    case "kalkti":
      this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(0.6, 0.85, 1));
      return void this.sound.Play("quest", 0.7, 0, 1.1);
    case "is":
      this.fx.Column(this.fx.Ground(s.SelfPos), new U.Color(0.6, 0.85, 1));
      return void this.sound.Play("quest", 0.6, 0, 1.3);
    case "kanca":
      kancala(o.N);
      return void this.sound.Play("loot", 0.8, 0, 1);
    case "kazandi":
      h.Banner(["", "", "Korsanlar püskürtüldü", "Fırtınayı atlattınız", "Ahtapot dibe çekildi"][o.N], "", 2.4);
      return void this.sound.Play("quest", 0.9, 0, 1);
    case "kayip":
      h.Toast(o.N === 3 ? "Yelken yırtıldı, bu iş boşa gitti" : "Yaratık doyup daldı", false);
      return;
    case "av": {
      if (o.R < ESIK[5]) return;
      const k = kadro(s.Data)[o.N];
      return void h.Line(`${k.ad} ${boyYaz(o.R)} ${BALIK[BALIK_ID[o.X2]].ad} tuttu`, new U.Color(0.62, 0.86, 1));
    }
    case "son":
      this.rig.Snap(180);
      D.simdi = false;
      return void perdeKisa("Mavi Liman", "Geri döndün", () => { const P = oyun().Panels; if (P.Open) P.Close(); P.Begin("sefersonu"); });
    case "gemi": {
      const g = GEMILER[o.N];
      h.Banner(g.ad, o.N === 1 ? "Artık senin bir teknen var" : `${g.kisi} kişilik · ${g.yazi}`, 3.6);
      return void this.sound.Play("levelup", 1, 0, 0.9);
    }
    case "adim":
      if (o.N < 9) h.Toast(["", "Kumsaldan sağlam tahta topla", "Limanda ya da denizde beş balık tut", "Kürekleri geri al", "Yakamoz'la bir sefere çık"][o.N], true);
      return;
    case "tahta": {
      const i = D.tahta.findIndex((q) => q.i === o.N);
      (D.alinan ??= new Set()).add(o.N);
      if (i >= 0) { const [q] = D.tahta.splice(i, 1); isikSil(q.m); U.Object.Destroy(q.n.gameObject ?? q.n); }
      return void this.sound.Play("loot", 0.7, 0, 0.8);
    }
    case "kurek":
      h.Banner("Kürekleri aldın", "Dülger Nuri'ye götür", 2.6);
      return void this.sound.Play("quest", 0.9, 0, 1);
  }
});
const perdeKisa = (ad, alt, son) => perdeAc(ad, alt, () => {}, son, 1.1);

/* ================================================================ Pencereler */
const kapak = (model) => `linear-gradient(180deg, rgba(8,14,20,.05) 0%, rgba(8,14,20,.35) 48%, rgba(9,8,11,.96) 92%), url("${new URL(`./assets/ui/gemi_${model}.webp`, import.meta.url).href}")`;
const kart = (gorsel, ad, sag, ...ic_) => { const d = el("div", "dn-kart", el("div", "dn-bas", el("b", "", ad), el("em", "", sag)), ...ic_); d.style.backgroundImage = kapak(gorsel); return d; };
const gerekler = (P, c, o, ek) => {
  const l = el("div", "dn-gerek");
  const satir = (ikon, ad, var_, n) => l.append(el("div", "dn-g" + (var_ >= n ? " tamam" : ""), Icon(ikon, "dn-gi").el, el("span", "", ad), el("em", "", n >= 1000 ? `${sayi(Math.min(var_, 99999999))} / ${sayi(n)}` : `${var_} / ${n}`)));
  for (const [ikon, ad, v, n] of ek) satir(ikon, ad, v, n);
  if (o.altin) satir("coin", "Altın", c.Gold, o.altin);
  for (const [id, n] of Object.entries(o.mal ?? {})) satir(id, P.s.Data.Item(id).Name, c.CountOf(id), n);
  return l;
};
const yeter = (P, c, o) => c.Gold >= (o.altin ?? 0) && c.Level >= (o.sv ?? 0) && ustalik(denizHal(c).x).n >= (o.usta ?? 0) && Object.entries(o.mal ?? {}).every(([id, n]) => c.CountOf(id) >= n);
const cubuk = (v, n) => { const b = el("div", "dn-cubuk", el("i")); b.firstChild.style.width = (n ? Math.min(1, v / n) : 1) * 100 + "%"; return b; };
const limanda = (P) => nerede(P.s) === "liman";
const limanaGit = (P) => Btn("Limana git", "btn primary", () => (P.s.Request("sfr", 0, 4, ""), P.Close()));
const SEKMELER = [["sefer", "Sefer"], ["gemim", "Gemim"], ["olta", "Olta"], ["balik", "Balıklar"]];
const ICERIK = {
  sefer() {
    const c = this.s.Self, y = yakamoz(), B = this.body.el;
    const durum = y.seferde && !y.yeni ? `Seferde. Sonraki kalkış ${y.saat}` : y.binis ? `Biniş açık, ${sureYaz(y.kalan)} sonra kalkıyor` : `Kalkış ${y.saat}, ${sureYaz(y.kalan)} sonra`;
    const k = kart("ortak", "Yakamoz", "25 kişi", el("p", "", "Poyraz Reis'in ortak gemisi. Her saat başı ve buçukta kalkar, sekiz dakika açık denizde kalır. En çok balığı tutan üç kişi ödül alır."), el("strong", "", durum));
    B.append(k);
    const b = Btn(D.bilet ? "Yerini bırak" : "Yer ayır", "btn primary dn-genis", () => (this.s.Request("sfr", 0, 1, ""), this.Close()));
    if (c.Level < ROTA.sv) this.body.Add(Text(`${ROTA.sv}. seviyede binebilirsin.`, "text gold"));
    else if (limanda(this)) b.SetEnabled(y.binis || y.yeni), B.append(b.el);
    this.body.Add(Text("Yolda", "section"));
    for (const [ikon, ad, yazi] of [["bl_lufer", "Balık sürüsü", "Martıların döndüğü yana olta at, balık daha sık ve iri vurur"], ["chest", "Enkaz", "Geçen sandıkları kancala: kereste, çivi, yelken bezi"], ["dn_dumen", "Korsanlar", "Güverteye atlarlar. Reislerinde gemi parçası olur"], ["yagmur", "Fırtına", "Üç işi süresinde yetiştir"], ["dn_yurek", "Kadim Ahtapot", "Önce kolları, sonra başı"]]) this.Satir(ikon, ad, yazi, Text("", "text"));
    this.body.Add(Text("Gemideki öteki oyuncular yapay zekâdır.", "text muted"));
    if (!limanda(this)) this.foot.Add(limanaGit(this));
  },
  gemim() {
    const c = this.s.Self, h = denizHal(c), g = GEMILER[h.g], B = this.body.el, u = ustalik(h.x).n;
    if (!g) {
      B.append(kart("sandal", "Sandal", "2 kişi", el("p", "", "Dülger Nuri'nin kızağın arkasında bekleyen eski bir sandalı var. Onarırsan senin olur."), el("strong", "", c.Level < 10 ? "10. seviyede açılır" : ["Nuri'yle konuş", "Kumsaldan sekiz tahta topla", "Beş balık tut", "Kürekleri geri al", "Yakamoz'la bir sefere çık"][h.q[0]] + (h.q[0] === 1 ? `  ${h.q[1]}/8` : h.q[0] === 2 ? `  ${h.q[1]}/5` : ""))));
      this.body.Add(Text("Sonraki gemiler", "section"));
      for (let i = 2; i <= 4; i++) this.Satir("gemi", GEMILER[i].ad, `${GEMILER[i].kisi} kişi · ${YAPIM[i].sv}. seviye · ${GEMILER[i].yazi}`, Text("", "text"));
      return void this.foot.Add(limanda(this) ? Btn("Nuri'ye git", "btn primary", () => (this.Close(), sandalGit())) : limanaGit(this));
    }
    B.append(kart(g.id, h.g === 1 ? "Kadir" : g.ad, `${g.kisi} kişi`, el("p", "", h.g === 1 ? "Sandalın. Kıyıdan uzaklaşmaz ama senindir." : g.yazi)));
    this.body.Add(Text("Nereye?", "section"));
    D.bolge = BOLGELER.some((b) => b.id === D.bolge && b.gemi <= h.g) ? D.bolge : BOLGELER[h.g - 1].id;
    const iz = el("div", "dn-bolgeler");
    for (const b of BOLGELER) {
      const acik = b.gemi <= h.g, d = el("button", "dn-bolge" + (b.id === D.bolge ? " on" : "") + (acik ? "" : " kapali"), el("b", "", b.ad), el("span", "", acik ? b.yazi : `${GEMILER[b.gemi].ad} ister`));
      d.type = "button";
      d.disabled = !acik;
      d.addEventListener("click", () => ((D.bolge = b.id), this.Rebuild()));
      iz.append(d);
    }
    B.append(iz);
    this.tayfaYaz(c, h, g);
    const y = YAPIM[h.g + 1];
    if (y) {
      const s = GEMILER[h.g + 1];
      this.body.Add(Text("Tersane", "section"));
      B.append(kart(s.id, s.ad, `${s.kisi} kişi`, el("p", "", s.yazi)), gerekler(this, c, y, [["person", "Seviye", c.Level, y.sv], ["olta", "Balıkçılık", u, y.usta]]));
      const b = Btn(limanda(this) ? "Yaptır" : "Yaptırmak için limana gel", "btn dn-genis" + (yeter(this, c, y) ? " primary" : ""), () => this.s.Request("sfr", 0, 7, ""));
      b.SetEnabled(limanda(this) && yeter(this, c, y));
      B.append(b.el);
    } else this.body.Add(Text("Denizlerin en büyük gemisi senin.", "text gold"));
    this.foot.Add(limanda(this) ? Btn("Denize açıl", "btn primary", () => (this.s.Request("sfr", 0, 2, D.bolge), this.Close())) : limanaGit(this));
  },
  olta() {
    const c = this.s.Self, h = denizHal(c), u = ustalik(h.x), o = OLTA[h.o], y = OLTA[h.o + 1], B = this.body.el;
    B.append(el("div", "dn-olta", Icon("olta", "dn-oi").el, el("div", "", el("em", "", `Sv ${h.o}`), el("b", "", o.ad), el("span", "", `Boyu ${ESIK[h.o] ? boyYaz(ESIK[h.o]) + " altındaki" : "ne olursa olsun bütün"} balıkları çeker`))));
    B.append(el("div", "dn-usta", el("b", "", `Balıkçılık ${u.n}`), cubuk(u.xp, u.gerek), el("span", "", u.gerek ? `${sayi(u.xp)} / ${sayi(u.gerek)}` : "En üst")));
    if (y) {
      this.body.Add(Text(`Sonraki: ${y.ad}, Sv ${h.o + 1}`, "section"));
      B.append(gerekler(this, c, y, [["olta", "Balıkçılık", u.n, y.usta]]));
      const b = Btn("Yükselt", "btn dn-genis" + (yeter(this, c, y) ? " primary" : ""), () => this.s.Request("olt", 0, 0, ""));
      b.SetEnabled(yeter(this, c, y));
      B.append(b.el);
    }
    this.body.Add(Text("Balık seviyeleri", "section"));
    const t = el("div", "dn-sv");
    ESIK.forEach((cm, i) => t.append(el("div", i + 1 <= h.o ? "acik" : "", el("b", "", `Sv ${i + 1}`), el("span", "", i === 0 ? "30 cm altı" : i === 9 ? `${boyYaz(cm)} üstü` : `${boyYaz(cm)} – ${boyYaz(ESIK[i + 1])}`))));
    B.append(t);
    this.body.Add(Text("Balık ne kadar büyükse seviyesi o kadar yüksek. Oltanın seviyesi balığınkinden düşükse misina kopar.", "text muted"));
  },
  balik() {
    const c = this.s.Self, h = denizHal(c), B = this.body.el, YER = { gol: "Göl", liman: "Liman", kiyi: "Kıyı", acik: "Yakamoz", mercan: "Mercan", derin: "Derin", firtina: "Fırtına" }, n = BALIK_ID.filter((id) => h.f[id]).length;
    this.note.text = `${n}/${BALIK_ID.length} tür`;
    const l = el("div", "dn-defter");
    for (const id of BALIK_ID) {
      const b = BALIK[id], f = h.f[id], v = c.CountOf(id);
      l.append(el("div", "dn-b" + (f ? "" : " yok"), Icon(id, "dn-bi").el, el("b", "", f ? b.ad : "?"), el("span", "", f ? `Rekor ${boyYaz(f[1])}` : `Sv ${balikSeviye(b.boy[0])}–${balikSeviye(b.boy[1])}`), el("i", "", Object.keys(b.yer).map((k) => YER[k]).join(", ")), ...(v ? [el("em", "", String(v))] : [])));
    }
    B.append(l);
    const tane = BALIK_ID.reduce((a, id) => a + c.CountOf(id), 0), deger = BALIK_ID.reduce((a, id) => a + c.CountOf(id) * this.s.Data.Item(id).SellPrice, 0);
    this.body.Add(Text(tane ? `Çantanda ${tane} balık var, hepsi ${sayi(deger)} altın eder. Küçükler güveçte de iş görür.` : "Çantanda balık yok.", "text muted"));
    const g = Btn("Güveç pişir", "btn", () => this.s.Request("gvc", 0, 0, "")), sat = Btn("Hepsini sat", "btn primary", () => this.s.Request("bls", 0, 0, ""));
    g.SetEnabled(tane >= 3);
    sat.SetEnabled(tane > 0);
    this.foot.Add(g);
    this.foot.Add(sat);
  },
};
E.Panels.prototype.tayfaYaz = function (c, h, g) {
  const B = this.body.el, veri = this.s.Data, l = kadro(veri), secili = h.y.slice(0, g.kisi - 1);
  this.body.Add(Text(`Yanına al  ${secili.length}/${g.kisi - 1}`, "section"));
  const satir = (o, tur) => {
    const on = secili.includes(o.no), x = hal(o), sor = D.sorulan?.[o.no], yok = tur === "davet" && !on && sor && an() > sor && !gelirMi(o.no);
    const b = el("button", "dn-kisi" + (on ? " on" : "") + (yok ? " yok" : ""), Icon(window.eldoria.yuz(o.sinif.Id, o.kadin), "dn-yuz f" + o.f).el, el("b", "", o.ad), el("span", "", `Sv ${x.sv} ${o.sinif.Name}`), el("em", "", on ? "Geliyor" : yok ? "Meşgul" : sor && an() < sor ? "Soruluyor" : tur === "davet" ? "Davet et" : "Çağır"));
    b.type = "button";
    b.addEventListener("click", () => {
      if (on || tur !== "davet") return this.s.Request("tyf", 0, o.no, "");
      if (sor) return;
      (D.sorulan ??= {})[o.no] = an() + 1.4;
      this.Rebuild();
      setTimeout(() => { if (gelirMi(o.no)) this.s.Request("tyf", 0, o.no, ""); if (this.kind === "deniz" && this.Open) this.Rebuild(); }, 1500);
    });
    return b;
  };
  const obek = (ad, k, tur) => { if (!k.length) return; B.append(el("p", "dn-obek", ad)); const d = el("div", "dn-kisiler"); for (const o of k) d.append(satir(o, tur)); B.append(d); };
  const parti = uyelik(c).map((n) => l[n]), lonca = loncaUyeleri(veri, c).filter((o) => !parti.includes(o)), dis = cevrimici(veri, c), digeri = secili.map((n) => l[n]).filter((o) => !parti.includes(o) && !lonca.includes(o) && !dis.includes(o));
  obek("Partin", parti, "parti");
  obek("Loncan", lonca, "lonca");
  obek("Davet et", [...digeri, ...dis], "davet");
  this.body.Add(Text("Tayfan güvertede balık tutar, korsana karşı dövüşür. Tuttuklarının üçte biri senindir. Hepsi yapay zekâ oyuncudur.", "text muted"));
};
PENCERE.deniz = function () {
  const sk = (this.$dnSekme ??= "sefer");
  this.title.text = "Deniz";
  const g = el("div", "ay-sekme");
  for (const [k, ad] of SEKMELER) g.append(Btn(ad, "ay-sekme-btn" + (sk === k ? " on" : ""), () => ((this.$dnSekme = k), this.Clicked?.(), (this.body.scrollOffset = U.Vector2.zero.$c()), this.Rebuild())).el);
  this.body.el.append(g);
  ICERIK[sk].call(this);
};
PENCERE.balik = function () { this.$dnSekme = "balik"; this.kind = "deniz"; PENCERE.deniz.call(this); };
PENCERE.sefersonu = function () {
  const r = deniz.sonuc, B = this.body.el, l = kadro(this.s.Data);
  this.title.text = r?.kayip ? "Ambar boşaldı" : r?.erken ? "Erken döndün" : "Sefer bitti";
  if (!r) return;
  this.note.text = r.bolge;
  B.append(kart(GEMILER[r.gemi].id, `${r.ben.n} balık`, kiloYaz(r.ben.kg), el("p", "", r.ben.cm ? `En büyüğü ${boyYaz(r.ben.cm)} ${BALIK[r.ben.id].ad}` : "Bu sefer oltan boş döndü"), ...(r.sira ? [el("strong", "", `${r.kisi} kişi içinde ${r.sira}. oldun`)] : [])));
  if (r.ganimet.length || r.altin) {
    this.body.Add(Text("Getirdiklerin", "section"));
    const g = el("div", "dn-ganimet");
    if (r.altin) g.append(el("div", "", Icon("coin", "dn-gi").el, el("b", "", sayi(r.altin)), el("span", "", "Altın")));
    for (const [id, n] of r.ganimet) g.append(el("div", MALZEME[id]?.[1] && MALZEME[id][1] !== "common" ? "nadir" : "", Icon(id, "dn-gi").el, el("b", "", String(n)), el("span", "", this.s.Data.Item(id).Name)));
    B.append(g);
  }
  if (r.pay.length) this.body.Add(Text("Tayfanın payı", "section")), this.body.Add(Text(r.pay.map(([id, n]) => `${n} ${BALIK[id].ad}`).join(", "), "text"));
  if (r.ortak) {
    this.body.Add(Text("En çok balık tutanlar", "section"));
    const satir = (x, i) => { const o = l[x.no], d = el("div", "sira" + (x.no < 0 ? " ben" : "") + (i < 3 ? " ilk" + i : ""), el("em", "", String(i + 1)), el("div", "sira-ad", el("b", "", x.no < 0 ? this.s.Self.Name : o.ad), el("span", "", `${x.n} balık${x.id ? " · en büyüğü " + boyYaz(x.cm) + " " + BALIK[x.id].ad : ""}`)), el("strong", "", kiloYaz(x.kg))); B.append(d); };
    r.l.forEach(satir);
    if (r.sira > r.l.length) satir({ no: -1, ...r.ben }, r.sira - 1);
  }
  this.foot.Add(Btn("Tamam", "btn primary", () => this.Close()));
};
MENU_EK.push(["gemi", "Deniz", () => denizAc("sefer")]);
MENU_SAAT.push(function () {
  const y = yakamoz();
  this.Satir("gemi", "Yakamoz", y.binis ? `Biniş açık, ${sureYaz(y.kalan)} sonra kalkıyor` : `${y.de} kalkar, ${sureYaz(y.kalan)} sonra`, y.binis && this.s.Self.Level >= ROTA.sv ? Btn("Git", "btn small primary", () => (this.s.Request("sfr", 0, 4, ""), this.Close())) : Text("", "text"));
});
/* Sohbette deniz */
const sec = (l) => l[Math.floor(Math.random() * l.length)];
KONU.push(
  () => ["Yakamoz'da birinci oldum, bir akya bütün işi bitirdi", sec(["Helal", "Kaç kiloydu?", "Bir dahakine ben varım"])],
  () => [`Yakamoz ${yakamoz().de} kalkıyor, gelen var mı?`, sec(["Limandayım", "Oltamı alıp geliyorum", "Bu sefer yatayım"])],
  () => ["Kanca Reis'ten dümen düştü sonunda!", sec(["Küçük gemiyi yap artık", "Ben altı reistir bekliyorum", "Uğurlu olsun"])],
  () => ["Ahtapotun önce kollarını kesin, başı ondan sonra çıkıyor"],
  () => ["Meşe oltayla kalkan çekilir mi?", "Boyuna bağlı, doksan beş santimi geçerse misina gider"],
  () => ["Dülger Nuri'nin sandalını onardım", sec(["Adını değiştirme sakın", "Kadir'e iyi bak", "Fırtınada beni de al"])],
);
CEVAP.unshift(
  [/gemi|sandal|yakamoz|liman|sefer/, () => [`Yakamoz ${yakamoz().de} Mavi Liman'dan kalkıyor. Menü'de Deniz'e bak`, "Kendi gemin için 10. seviyede Dülger Nuri'yle konuş"]],
  [/olta|balık|levrek|orkinos|köpekbalığı/, () => ["Balığın seviyesi boyundan gelir, oltan ona yetmeli. Deniz penceresinde Olta sekmesine bak", "İskelede istavrit ve lüfer çok, irileri açık denizde"]],
);
/* Harita penceresinde liman */
window.eldoria.$limanSatiri = (P) => {
  const L = P.s.Self.Level, b = nerede(P.s) === "liman", d = el("button", "diyar uygun" + (b ? " burada" : ""), el("div", "", el("b", "", "Mavi Liman"), el("span", "", "Gemiler, tersane, olta, kumsal")), el("em", "", "Barış"), el("i", "", b ? "Buradasın" : "Git"));
  d.type = "button";
  d.style.backgroundImage = `linear-gradient(90deg,rgba(10,8,14,.92) 34%,rgba(10,8,14,.35)),url("${assets.urls["Textures/diyar_liman"]}")`;
  d.addEventListener("click", () => { if (!b) P.s.Request("sfr", 0, 4, ""), P.Close(); });
  P.body.el.append(d);
};

/* ================================================================ Limandaki üç kişi */
const KISILER = { nuri: ["dulger_nuri", "Dülger Nuri", "Gemi ustası"], reis: ["poyraz_reis", "Poyraz Reis", "Yakamoz'un reisi"], defne: ["oltaci_defne", "Oltacı Defne", "Olta ve yem"] };
const bulucu = (s) => (kim) => {
  if (kim === "ben") { const v = oyun().world.Find(s.PlayerId ?? s.Latest.SelfId), p = v?.transform.position; return { x: p?.x ?? s.SelfPos.X, z: p?.z ?? s.SelfPos.Z, yaw: s.Latest.Yaw }; }
  const v = oyun().world.Views.a.find((x) => x.Snap.Kind === 2 && s.Data.Npcs.a[x.Snap.Def].Id === KISILER[kim]?.[0]);
  return v ? { x: v.Pos.X, z: v.Pos.Z, yaw: v.Yaw, boy: 1 } : null;
};
const konus = (l, son) => {
  const s = oyun().Session, c = s.Self, bul = bulucu(s), kim = l.map((x) => /^(\w+): /.exec(x)?.[1]).find((k) => KISILER[k]);
  sahne.kisiler = () => (kim ? { a: bul(kim) } : {});
  oyun().StopRoute();
  const o = bul(kim) ?? { x: s.SelfPos.X, z: s.SelfPos.Z + 5 };
  sahneOynat({ satir: l.map((x) => { const m = /^(\w+): (.*)$/.exec(x), k = m && m[1], y = (m ? m[2] : x.replace(/^- /, "")).replaceAll("{ad}", c.Name); return { kim: k ?? "", ad: k === "ben" ? c.Name : k ? KISILER[k][1] : "", unvan: k && k !== "ben" ? KISILER[k][2] : "", yazi: y }; }), bul, bak: { x: o.x, z: o.z }, son });
};
const NURI = [
  ["nuri: Dur bakayım ellerine. Kılıç tutmuş, hiç halat tutmamış.", "ben: Bir tekne istiyorum.", "nuri: Herkes ister. Kızağın arkasında bir sandal yatıyor. Kardeşim Kadir'indi. Bir sabah sandal döndü, o dönmedi.", "nuri: On iki yıldır kimseye vermedim. Onarırsan senin olsun. Ama benden kolay iş bekleme.", "nuri: Kumsala vuran tahtalardan sekiz sağlam parça getir. Çürüğünü getirme, anlarım."],
  ["nuri: İkisi çürük ama fena değil.", "nuri: Zift, çivi, kalafat ipi beş bin altın tutar. Malzeme parası bu, ben almıyorum.", "ben: Al.", "nuri: Şimdi oltanı at, beş balık tut. Denizden ekmek çıkaramayanın sandalda işi yok."],
  ["nuri: Kokundan belli, tutmuşsun.", "nuri: Kürekler yok. Dün gece korsanlar götürmüş, kumsaldaki çadırdalar. Kabzasında Kadir'in adı kazılıdır.", "nuri: Küreği alan sandalı da ister. Geri getir."],
  ["- Nuri kürekleri aldı, başparmağını kazınmış adın üstünde gezdirdi.", "nuri: Sağ ol.", "nuri: Son bir şey kaldı. Açık denizi görmedin daha. Yakamoz'a bin, bir sefere çık, geri gel.", "nuri: Geri gel, duydun mu?"],
  ["nuri: Döndün.", "- Başka bir şey demeden işinin başına geçti. Sandalın adını taze boyayla yazmıştı.", "nuri: Adı Kadir, değiştirme. Fırtınada adıyla çağır, seni duyar.", "ben: Ya ben de dönmezsem?", "nuri: Sandal döner, ben yine beklerim. Sen de dön."],
];
const BEKLE = [
  ["nuri: On olmadan sana tekne vermem. Deniz çocuğu ayırmaz."],
  ["nuri: Sekiz tahta dedim. Kumsal batıda, ışık vuran yerlere bak."],
  ["nuri: Beş balık. İskelede de olur, Yakamoz'da da."],
  ["nuri: Kürekler çadırda. Korsanlar da."],
  ["nuri: Yakamoz saat başı ve buçukta kalkar. Sefer bitmeden dönme."],
];
yontem(E.Panels, "OpenNpc", function (eski, n) {
  if (n.Id === "poyraz_reis") return denizAc("sefer");
  if (n.Id === "oltaci_defne") return denizAc("olta");
  if (n.Id !== "dulger_nuri") return eski(n);
  if (sahne.acik || sahne.perde) return;
  const s = this.s, c = s.Self, h = denizHal(c), [a, i] = h.q;
  if (h.g) return denizAc("gemim");
  if (a === 0) return c.Level < 10 ? konus(BEKLE[0], null) : konus(NURI[0], () => s.Request("snd", 0, 1, ""));
  const hazir = [0, i >= 8, i >= 5, i >= 1, i >= 1][a];
  if (!hazir) return konus(BEKLE[a], null);
  if (a === 1 && c.Gold < SANDAL_ALTIN) return konus(["nuri: Tahtalar tamam. Zift ve çivi için beş bin altın gerek, onunla gel."], null);
  konus(NURI[a], () => s.Request("snd", 0, 1, ""));
});

/* ---------- Görev kutusu: limandayken sandal işi görünür ---------- */
const hedef = (s) => {
  const h = denizHal(s.Self), [a, i] = h.q, L = LIMAN;
  if (nerede(s) !== "liman" || h.g || s.Self.Level < 10) return null;
  const nuri = { yazi: "Dülger Nuri'yle konuş", x: L.x - 25.6, z: L.z - 3.4, npc: "dulger_nuri" };
  if (a === 0) return nuri;
  if (a === 1 && i < 8) { const p = s.SelfPos, q = [...D.tahta].sort((m, n) => Math.hypot(m.X - p.X, m.Z - p.Z) - Math.hypot(n.X - p.X, n.Z - p.Z))[0]; return { yazi: `Kumsaldan tahta topla  ${i}/8`, x: q?.X ?? L.x - 56, z: q?.Z ?? L.z - 7 }; }
  if (a === 2 && i < 5) return { yazi: `Balık tut  ${i}/5`, x: L.x + 28.6, z: L.z + 22 };
  if (a === 3 && !i) return { yazi: "Kürekleri korsanlardan al", x: L.x - 57, z: L.z - 10 };
  if (a === 4 && !i) { const y = yakamoz(); return { yazi: `Yakamoz'la sefere çık · ${y.binis ? "biniş açık" : y.saat}`, x: L.x - 1.4, z: L.z + 24 }; }
  return a < 9 ? nuri : null;
};
const sandalGit = () => {
  const o = oyun(), h = hedef(o.Session);
  if (!h) return;
  if (o.route != null) return o.StopRoute(), void o.Hud.Toast("Durdun", true);
  if (h.npc) o.WalkTo(V(h.x, h.z), h.npc); else o.WalkTo(V(h.x, h.z), null);
};
yontem(E.Hud, "Track", function (eski, s) {
  eski(s);
  const h = hedef(s);
  this.$dnIz = !!h;
  if (!h) return;
  this.trackTitle.text = "Kadir'in Sandalı";
  this.trackText.text = h.yazi;
  Show(this.trackHint, false);
});
yontem(E.GameRoot, "WalkToGoal", function (eski) { return this.Session?.InWorld && hedef(this.Session) ? sandalGit() : eski(); });
let sonIz = 0;
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  if (an() > sonIz && (nerede(s) === "liman" || this.$dnIz)) (sonIz = an() + 0.5), this.Track(s);
});

document.head.append(Object.assign(document.createElement("style"), { textContent: `
.landscape .sol-ust .ek-cik{position:absolute;left:8px;top:126px;margin:0}
.dn-kart{position:relative;min-height:150px;margin:8px 0;padding:0 14px 11px;border:1px solid #6d5433;border-radius:4px;background-size:cover;background-position:50% 40%;display:flex;flex-direction:column;justify-content:flex-end}
.dn-bas{display:flex;align-items:baseline;justify-content:space-between}.dn-bas b{font-family:Cinzel,serif;font-size:21px;color:#ffe7b4;text-shadow:0 1px 4px #000}.dn-bas em{font-style:normal;font-size:14.5px;color:#cfe4ee}
.dn-kart p{margin:1px 0 0;font-size:14.5px;line-height:18px;color:#e6dac2}.dn-kart strong{margin-top:5px;font-size:15px;color:#ffd685;font-weight:700}
.dn-genis{width:100%;margin:8px 0 2px}
.dn-gerek{display:grid;gap:4px;margin:6px 0}.dn-g{display:flex;align-items:center;gap:9px;min-height:34px;padding:2px 10px 2px 6px;border:1px solid #3d3026;border-radius:3px;background:#171112}
.dn-gi{width:28px;height:28px}.dn-g span{flex:1;font-size:15px;color:#e8dcc4}.dn-g em{font-style:normal;font-size:14.5px;color:#d98a72}.dn-g.tamam em{color:#9fcf84}
.dn-bolgeler{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:6px 0}
.dn-bolge{padding:8px 10px;min-height:62px;text-align:left;border:1px solid #4b3a2c;border-radius:4px;background:linear-gradient(120deg,#15323e,#15110f);color:#e9dcc3;font:inherit}
.dn-bolge b{display:block;font-size:15.5px}.dn-bolge span{font-size:13px;line-height:15px;color:#b3a68c}.dn-bolge.on{border-color:#e2b35c;box-shadow:inset 0 0 0 1px #e2b35c}.dn-bolge.kapali{opacity:.5}
.dn-obek{margin:8px 2px 4px;font-size:14px;color:#cdb98f}
.dn-kisiler{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.dn-kisi{display:grid;grid-template-columns:38px 1fr;grid-template-rows:auto auto auto;column-gap:8px;align-items:center;padding:6px 8px;text-align:left;border:1px solid #42342a;border-radius:4px;background:#171112;color:#eadfc8;font:inherit}
.dn-kisi .dn-yuz{grid-row:1/4;width:38px;height:38px;border-radius:50%}.dn-kisi b{font-size:14.5px;line-height:17px}.dn-kisi span{font-size:12.5px;color:#a99b80}.dn-kisi em{font-style:normal;font-size:13px;color:#e2b35c}
.dn-kisi.on{border-color:#7fae62;background:#18221a}.dn-kisi.on em{color:#a5d68a}.dn-kisi.yok{opacity:.55}.dn-kisi.yok em{color:#c98a76}
.dn-olta{display:flex;align-items:center;gap:14px;margin:8px 0;padding:10px 14px;border:1px solid #6d5433;border-radius:4px;background:linear-gradient(110deg,#1a3a47,#151012 70%)}
.dn-oi{width:64px;height:64px}.dn-olta em{font-style:normal;font-size:14px;color:#8fd0ea}.dn-olta b{display:block;font-size:19px;color:#ffe9bd}.dn-olta span{font-size:14px;color:#cdbfa4}
.dn-usta{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;margin:4px 2px 2px;font-size:14px;color:#e8dcc4}.dn-usta span{font-size:13px;color:#a99b80}
.dn-cubuk{height:8px;border:1px solid #5c4830;border-radius:2px;background:#0d0a0b}.dn-cubuk i{display:block;height:100%;background:linear-gradient(180deg,#8fd6ef,#2f7fa6)}
.dn-sv{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin:6px 0}.dn-sv div{display:flex;justify-content:space-between;padding:4px 8px;border-bottom:1px solid #35291f;color:#8f8370;font-size:14px}.dn-sv .acik{color:#e8dcc4}.dn-sv .acik b{color:#ffd685}
.dn-defter{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:8px 0}
.dn-b{position:relative;display:flex;flex-direction:column;align-items:center;padding:6px 4px 7px;border:1px solid #42342a;border-radius:4px;background:linear-gradient(180deg,#173541,#161112 78%);text-align:center}
.dn-bi{width:74px;height:56px;object-fit:contain}.dn-b b{font-size:14px;color:#ffe9bd}.dn-b span{font-size:12.5px;color:#cdbfa4}.dn-b i{font-style:normal;font-size:11.5px;line-height:13px;color:#8f8370}.dn-b em{position:absolute;right:5px;top:4px;font-style:normal;font-size:13px;color:#ffd685}
.dn-b.yok .dn-bi{filter:brightness(0) opacity(.45)}
.dn-ganimet{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:6px 0}.dn-ganimet>div{display:flex;flex-direction:column;align-items:center;padding:7px 3px;border:1px solid #42342a;border-radius:4px;background:#171112}.dn-ganimet .dn-gi{width:40px;height:40px}.dn-ganimet b{font-size:16px;color:#ffe9bd}.dn-ganimet span{font-size:12.5px;line-height:14px;text-align:center;color:#a99b80}.dn-ganimet .nadir{border-color:#c98cff;background:#241a2c}
.dn-is{position:absolute;left:50%;top:58%;transform:translateX(-50%);width:190px;text-align:center;color:#fff0cf;font-size:15px;text-shadow:0 1px 3px #000;z-index:4;pointer-events:none}.dn-is span{display:block;height:9px;margin-top:5px;border:1px solid #8a6a3c;background:#0d0a0bcc}.dn-is i{display:block;height:100%;background:linear-gradient(180deg,#ffd98a,#c98a2e)}
.dn-bilet{position:absolute;left:50%;top:160px;transform:translateX(-50%);padding:4px 16px;white-space:nowrap;background:linear-gradient(90deg,#0000,#0b1a22d9 18%,#0b1a22d9 82%,#0000);color:#cfeaf6;font-size:15px;text-shadow:0 1px 2px #000;pointer-events:none;z-index:2}
` }));
