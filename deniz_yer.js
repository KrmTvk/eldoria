// ELDORIA 1.17.0: liman ve açık deniz. Zemin, su, gemiler, adalar, martılar; geminin sallanması ve kamera önündeki yelkenin saydamlaşması.
import { yontem, sar, V, Text, Btn, oyun } from "./yenilikler.js";
import { EKYER, diyar } from "./diyar.js";
import { alan } from "./yerler.js";
import { PLAN } from "./ekplan.js";
import { LIMAN, DENIZ, GEMILER, ORTAK, guverteYari, denizHal } from "./deniz_veri.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;
const yum = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));
const PL = PLAN.liman;
/** Denizin o anki hâli. gemi: güvertesinde durulan gemi, hiz: yol (m/sn), dalga: yükseklik (m), hava: yağış türü */
export const deniz = { gemi: ORTAK, hiz: 0, hizHedef: 0, yol: 0, dalga: 0.25, dalgaHedef: 0.25, hava: "", olay: null };
window.eldoria.deniz = deniz;

/* ---------- Limanın zemini ---------- */
const iskelede = (x, z, pay = 0) => z > 4 && PL.yol.some(([a, , , d, w]) => Math.abs(x - a) < w + 0.25 + pay && z < d + 0.3 + pay);
const kiyiZ = (x) => 0.6 + 1.3 * Math.sin(x * 0.21) + 0.6 * Math.sin(x * 0.53 + 1);
const limanYer = (x, z) => { // iskele hariç zemin
  const kum = yum((-45.5 - x) / 6), d = alan({ kutu: PL.kutu, daire: PL.daire, yol: [] }, x, z);
  const kara = 0.12 * Math.sin(x * 0.4) * Math.cos(z * 0.33) + yum((d - 1) / 34) * (PL.h + 6 * Math.sin(x * 0.055 + 1) * Math.cos(z * 0.05) + 2 * Math.sin(x * 0.16 + z * 0.12)) + 0.05 * Math.max(0, d);
  const sahil = Math.max(-6, Math.min(0.9, (kiyiZ(x) - z) * 0.17 - 1.3)) + 0.08 * Math.sin(x * 0.7 + z * 0.5);
  if (Math.abs(x) <= 45.6 && z > -33 && z <= PL.kiyi) return 0;
  const deniz_ = z > PL.kiyi ? yum((z - PL.kiyi) / 5) : 0;
  if (x < -45) return z < -14 ? kara * (1 - kum) + kum * Math.max(kara, 0.9) : sahil * kum + (1 - kum) * (z > PL.kiyi ? -5 : 0);
  if (z > PL.kiyi) return Math.abs(x) <= 45.6 ? -5 : -5 + yum((x - 47) / 10) * yum((26 - z) / 14) * (6.2 + Math.sin(x * 0.4)); // doğuda fenerin kayalığı
  return kara * (1 - deniz_);
};
const izgara = (d) => {
  const X = [], Z = [], ekle = (l, a, b, h) => { for (let q = a; q < b - 1e-6; q += h) l.push(q); };
  ekle(X, -100, -46, 2); X.push(-45.6, -45.5); ekle(X, -44, 45, 4); X.push(45.5, 45.6); ekle(X, 47, 100.1, 2);
  ekle(Z, -100, -34, 2.2); ekle(Z, -33.05, -14, 3); ekle(Z, -14, 5.9, 1.4); Z.push(5.98, 6.0, 6.05); ekle(Z, 7.5, 40, 2); ekle(Z, 40, 100.1, 8);
  const P = [], UV = [], I = [], n = Z.length;
  for (const x of X) for (const z of Z) P.push(-(x + d.x), limanYer(x, z), z + d.z), UV.push((x / 100 + 1) / 2, (z / 100 + 1) / 2);
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; I.push(a, a + n, a + n + 1, a, a + n + 1, a + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(UV, 2));
  const cevir = () => { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; };
  g.setIndex(I);
  g.computeVertexNormals();
  if (g.attributes.normal.getY(Math.floor(P.length / 6)) < 0) cevir(), g.setIndex(I), g.computeVertexNormals();
  globalThis.$doku.yer[d.id] = { x: d.x, z: d.z };
  const m = new T.Mesh(g, R.zemin("Textures/diyar_liman"));
  m.receiveShadow = true;
  R.scene.add(m);
  return m;
};

/* ---------- Yer tanımları ---------- */
const engelden = (d, zone, t, e, l) => {
  const tut = { get v() { return t; }, set v(x) { t = x; } };
  for (let i = 0; i < 3; i++) {
    let s = false;
    for (const c of l) if (Math.abs(c.X - t.X) < c.Bound + 1.5 && Math.abs(c.Z - t.Z) < c.Bound + 1.5 && E.Zone.Push(c, tut, e)) s = true;
    if (!s) break;
  }
  return t;
};
const harita = (ad, id, noktalar) => function (P) {
  P.nextMap = U.Time.unscaledTime + 1;
  P.title.text = ad;
  P.note.text = P.s.Data.Zone.RegionName(P.s.SelfPos);
  const h = document.createElement("div"), K = 1.35;
  h.className = "diyar-harita";
  h.style.backgroundImage = id ? `url("${assets.urls["Textures/diyar_" + id]}")` : "linear-gradient(180deg,#1d4a5c,#0f2c3b)";
  h.style.backgroundSize = K * 100 + "%";
  h.style.backgroundPosition = "50% 50%";
  const o = id ? LIMAN : DENIZ, nokta = (x, z, s, yazi) => {
    const n = document.createElement("div");
    n.className = "diyar-nokta " + s;
    n.style.left = 50 + (x / 100) * 50 * K + "%";
    n.style.top = 50 - (z / 100) * 50 * K + "%";
    if (yazi) n.append(Object.assign(document.createElement("span"), { textContent: yazi }));
    h.append(n);
  };
  for (const [x, z, y] of noktalar) nokta(x, z, "av", y);
  nokta(P.s.SelfPos.X - o.x, P.s.SelfPos.Z - o.z, "ben", "");
  P.body.el.append(h);
  P.foot.Add(Btn("Krallığına dön", "btn primary", () => (P.s.Request("zcik", 0, 0, ""), P.Close())));
};
const ortakEk = { gunes: 1, lamba: 0, gok: null, gece: 1 };
EKYER.push(
  {
    id: "liman", ad: "Mavi Liman", x: LIMAN.x, z: LIMAN.z, pal: 3, sv: [1, 80], ac: 1, yerler: PL.oda,
    hava: [[0.72, 0.79, 0.84], [0.60, 0.68, 0.80], [0.46, 0.45, 0.42], [1, 0.92, 0.78], 60, 360],
    ek: {
      ...ortakEk, plan: PL, giris: PL.giris, zerre: [0, 0, 0, 0.2], get yagis() { return ""; },
      yuk: (x, z) => (iskelede(x, z) ? 0.02 : limanYer(x, z)),
      canlan: () => true,
      ot: (x, z) => alan(PL, x, z) > 1 && alan(PL, x, z) < 34 && z < 2 && x > -46,
      coz(zone, t, e) {
        const l = (this.$engel ??= zone.colliders.a.filter((c) => (c.X - LIMAN.x) ** 2 + (c.Z - LIMAN.z) ** 2 < 14400));
        t = engelden(this, zone, t.$c(), e, l);
        let x = t.X - LIMAN.x, z = t.Z - LIMAN.z, oldu = false;
        for (let i = 0; i < 6; i++) {
          const u = alan(PL, x, z) + e;
          if (u <= 0) break;
          const h = 0.12, a = alan(PL, x + h, z) - alan(PL, x - h, z), b = alan(PL, x, z + h) - alan(PL, x, z - h), g = Math.hypot(a, b) || 1;
          x -= (a / g) * (u + 0.004);
          z -= (b / g) * (u + 0.004);
          oldu = true;
        }
        return oldu ? V(LIMAN.x + x, LIMAN.z + z) : t;
      },
      zemin: (d) => izgara(d),
      harita: harita("Mavi Liman", "liman", [[0, 40, "Yakamoz İskelesi"], [-26, 26, "Tersane İskelesi"], [27, 26, "Balıkçı İskelesi"], [-57, -8, "Kumsal"]]),
    },
  },
  {
    id: "deniz", ad: "Açık Deniz", x: DENIZ.x, z: DENIZ.z, pal: 3, sv: [1, 80], ac: 1, yerler: [], $cim: [0, 1].map(() => new Uint8ClampedArray(512 * 512 * 4).map((_, i) => (i % 4 > 1 ? 255 : 0))),
    hava: [[0.68, 0.76, 0.82], [0.58, 0.67, 0.80], [0.34, 0.42, 0.46], [1, 0.93, 0.80], 80, 460],
    ek: {
      ...ortakEk, plan: { daire: [], yol: [], kapi: [], oda: [], tur: "deniz" }, get giris() { const g = GEMILER[deniz.gemi]; return g.otur ? [0, -0.1, 0] : [0.9, (g.z0 + g.z1) / 2 - 1, 0]; }, zerre: [0, 0, 0, 0], get yagis() { return deniz.hava; },
      /* Güverte çevresinde de aynı yükseklik: yerdeki halkalar bordadan aşağı akmaz */
      yuk(x, z) { const g = GEMILER[deniz.gemi]; return Math.abs(x) < g.B / 2 + 8 && Math.abs(z) < g.L / 2 + 8 ? g.hd + 0.01 : -1; },
      canlan: () => true,
      ot: () => false,
      coz(zone, t, e) {
        const g = GEMILER[deniz.gemi], pay = Math.max(e, g.pay);
        let x = t.X - DENIZ.x, z = Math.max(g.z0, Math.min(g.z1, t.Z - DENIZ.z));
        for (let i = 0; i < 3; i++) {
          for (const [a, b, r] of g.engel) {
            const u = Math.hypot(x - a, z - b), m = r + e * 0.8;
            if (u < m) (x = u > 0.01 ? a + ((x - a) / u) * m : a + m), (z = u > 0.01 ? b + ((z - b) / u) * m : z);
          }
          z = Math.max(g.z0, Math.min(g.z1, z));
          const s = Math.max(0.05, guverteYari(g, z) - pay);
          x = Math.max(-s, Math.min(s, x));
        }
        return V(DENIZ.x + x, DENIZ.z + z);
      },
      zemin() {
        const m = new T.Mesh(new T.PlaneGeometry(0.01, 0.01), new T.MeshBasicMaterial({ visible: false }));
        R.scene.add(m);
        return m;
      },
      harita: harita("Açık Deniz", null, []),
    },
  },
);
export const limanda = (p) => diyar(p)?.id === "liman";
export const denizde = (p) => diyar(p)?.id === "deniz";
globalThis.$doku.yer.deniz = { x: DENIZ.x, z: DENIZ.z };

/* ---------- Liman: evler, tezgâhlar, vinç, fener, balıkçılar ---------- */
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const z = oku("zone"), c = (a) => ({ t: "c", a, b: 0 }), b = (a, k) => ({ t: "b", a, b: k });
  Object.assign(z.colliders, { rihtim: null, iskele_b: null, deniz_feneri: c(3), vinc: b(1.3, 1.3), ag_aski: b(2, 0.4), baba: c(0.28), samandira: null, tersane: b(3.6, 6.6) });
  let t = 77;
  const r = () => ((t = Math.imul(t ^ (t >>> 15), 2246822519) + 2654435769), ((t ^ (t >>> 13)) >>> 0) / 4294967296);
  const k = (m, x, y, don = r() * 360, s = 1, f = 3, yuk) => z.props.push({ m, x: +(LIMAN.x + x).toFixed(2), z: +(LIMAN.z + y).toFixed(2), r: +don.toFixed(1), s: +s.toFixed(2), f, ...(yuk !== undefined ? { y: yuk } : {}) });
  for (let x = -42; x <= 42; x += 6) k("rihtim", x, 6.05, 0, 1, 3);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k("rihtim", s * 45.4, 3 - i * 6 + 0.1, s * 90, 1, 3);
  for (const [x, , , son] of PL.yol) for (let y = 8.5; y < son; y += 5) k("iskele_b", x, y + 0.02, 0, 1, 3, 0);
  for (const x of [-39, -33, -19, -9, 9, 16, 21, 33, 39]) k("baba", x, 5.1, 0, 1, 3);
  for (const x of [-42, -13, 13, 42]) k("fener", x, 3.6, 0, 1, 3);
  for (const [x, y] of [[-34, -20], [-12, -22], [12, -22], [34, -20], [-6, -5], [6, -5]]) k("fener", x, y, r() * 360, 1, 3);
  k("cesme", 0, -13, 0, 0.9, 3);
  k("gecit", 0, -31.2, 0, 1, 3);
  /* Rıhtım boyunca iş */
  k("vinc", 9.6, 1.4, 8, 1, 3); k("vinc", -13.6, 1.2, -14, 1, 3);
  for (const [x, y, s] of [[13.2, 2.4, 1], [14.3, 1.6, 0.86], [13.4, 0.9, 0.95], [-17.4, 2.2, 1], [-16.6, 0.8, 0.9]]) k("crate", x, y, r() * 90, s, 3);
  for (const [x, y] of [[15.6, 2.7], [16.3, 1.8], [-18.7, 1.4], [-10.6, 2.8], [20, 3.2], [36.4, 2]]) k("barrel", x, y, 0, 0.95 + r() * 0.1, 3);
  k("tersane", -33.5, -4.6, 4, 1, 3); k("crate", -27.6, -9.4, 20, 1, 3); k("log", -28.2, 1.4, 86, 1, 0); k("log", -28.4, 2.2, 92, 0.9, 0); k("cart", -25.4, -12.4, 60, 1, 3); k("barrel", -39.8, 2.6, 0, 1, 3);
  k("ag_aski", 34.6, 2.2, 4, 1, 3); k("ag_aski", 39.6, -0.6, 82, 1, 3); k("tezgah_balik", 22.6, -4.4, 180, 1, 3); k("tezgah_balik", 29.4, -5, 172, 1, 0); k("tezgah_meyve", 13.6, -8, 224, 0.96, 1); k("tezgah_kumas", -12.6, -8.4, 132, 0.96, 2);
  k("bank", 5.6, -9.2, 32, 1, 3); k("bank", -5.6, -9.2, -32, 1, 3); k("saksi", 4.8, -18.6, 0, 1, 3); k("saksi", -4.8, -18.6, 0, 1, 3); k("bank", 18, 3.7, 180, 1, 3); k("bank", -21.4, 3.7, 180, 1, 3);
  /* Evler: ön yüzleri denize bakar */
  for (const [m, x, y, don, s, f] of [["house_a", -39, -27, 0, 1.12, 1], ["house_b", -29.6, -28.4, 0, 1.15, 3], ["house_a", -20.4, -27.6, 0, 1.08, 0], ["house_b", -11, -28.6, 0, 1.1, 2], ["house_b", 11, -28.6, 0, 1.1, 1], ["house_a", 20.4, -27.6, 0, 1.12, 2], ["house_b", 30, -28.2, 0, 1.15, 0], ["house_a", 39.4, -26.8, 0, 1.1, 3], ["house_b", 41.6, -15, 270, 1.1, 1], ["house_a", -42, -16.6, 90, 1.05, 0]]) k(m, x, y, don, s, f);
  k("tower", 5.4, -31.6, 0, 0.62, 3); k("tower", -5.4, -31.6, 0, 0.62, 3); k("bayrak_ip", 0, -21.4, 0, 1.1, 1); k("cart", 36.4, -10.6, 200, 1, 3); k("saman", 37.6, -22.4, 0, 1, 3);
  /* Kumsal */
  k("palmiye", -52, -16, 10, 1.05, 3); k("palmiye", -63.5, -15, 120, 1.2, 3); k("palmiye", -67, -5.6, 220, 1, 3); k("palmiye", -48.6, -19.4, 40, 0.9, 3); k("log", -60.6, -4, 20, 1, 0); k("rock_c", -65.4, 0.4, 0, 1.2, 3); k("rock_b", -71, 1.4, 60, 1.1, 3); k("tent", -56.4, -18.2, 10, 0.9, 3); k("ag_aski", -50.4, -9.6, 70, 0.95, 3); k("bones", -66.4, -9.4, 30, 0.8, 3);
  /* Fener kayalığı, çevre yamaç */
  k("deniz_feneri", 63.5, 13.5, 220, 1, 3); for (const [x, y, s] of [[57.6, 17, 2.1], [69.4, 18, 2.4], [66, 6.6, 2], [59, 8.8, 1.7], [72.6, 10.4, 1.9], [62.6, 20.6, 1.8], [54.4, 12.4, 1.4]]) k("rock_b", x, y, r() * 360, s, 3);
  for (const [x, y] of [[-38, 44], [15, 55], [42, 40], [-60, 34]]) k("samandira", x, y, 0, 1, 3, 0);
  const dolu = [[0, -31, 6]];
  for (let n = 0, i = 0; n < 92 && i < 4000; i++) {
    const x = r() * 180 - 90, y = r() * 66 - 96, u = alan(PL, x, y);
    if (u < 4.6 || u > 42 || dolu.some(([p, q, w]) => Math.hypot(x - p, y - q) < w + 1.8)) continue;
    const m = ["pine_a", "oak", "pine_b", "rock_b", "bush", "oak"][Math.floor(r() * 6)];
    k(m, x, y, r() * 360, (m === "rock_b" ? 0.9 : 0.95) + r() * 0.6, 0);
    dolu.push([x, y, 2]);
    n++;
  }
  for (let i = 0; i < 11; i++) { const a = 2.1 + (i / 10) * 2.1; k(i % 3 ? "mountain" : "peak", Math.sin(a) * 176, Math.cos(a) * 176, r() * 360, 0.8 + r() * 0.4, 0); }
  z.regions.push({ name: "Yakamoz İskelesi", x: LIMAN.x, z: LIMAN.z + 30, r: 18 }, { name: "Kumsal", x: LIMAN.x - 58, z: LIMAN.z - 8, r: 14 }, { name: "Mavi Liman", x: LIMAN.x, z: LIMAN.z, r: 95 }, { name: "Açık Deniz", x: DENIZ.x, z: DENIZ.z, r: 95 });
  z.npcs.push({ id: "poyraz_reis", x: LIMAN.x + 3.7, z: LIMAN.z + 3.2, yaw: 200 }, { id: "dulger_nuri", x: LIMAN.x - 25.6, z: LIMAN.z - 3.4, yaw: 150 }, { id: "oltaci_defne", x: LIMAN.x + 26, z: LIMAN.z + 1.8, yaw: 190 });
  yaz("zone", z);
  const koy = oku("npcs"), kok = (id) => koy.find((n) => n.id === id);
  yaz("npcs", [...koy,
    { ...kok("trainer_fire"), id: "poyraz_reis", name: "Poyraz Reis", title: "Yakamoz'un reisi", role: "deniz", model: "captain", faction: "", lines: ["Deniz acele edeni sevmez. Ama saatini kaçıranı da beklemez.", "Rüzgâr döndü. Bu iyiye işaret, inan bana."] },
    { ...kok("smith_fire"), id: "dulger_nuri", name: "Dülger Nuri", title: "Gemi ustası", role: "tersane", model: "npc_smith", faction: "", lines: ["Gemi yapılmaz, büyütülür. Çocuk gibi.", "Şu kaburgaya bak. Kırk yıllık meşe."] },
    { ...kok("merchant_fire"), id: "oltaci_defne", name: "Oltacı Defne", title: "Olta ve yem", role: "olta", model: "npc_merchant_k", faction: "", lines: ["Balık oltaya değil, sabra gelir.", "Büyük balık küçük oltayı hatıra diye saklar."] },
  ]);
};

/* ---------- Su ---------- */
const DALGA = [[0.32, 0.95, 27, 1], [-0.62, 0.78, 16.5, 0.62], [0.86, -0.5, 10.4, 0.34], [-0.95, -0.3, 6.3, 0.17]];
/** Suyun yüksekliği (x, z oyun koordinatı, su yerine göre) */
export const suYuk = (x, z, t = su.t) => {
  let y = 0;
  const px = -x, pz = z + deniz.yol;
  for (const [a, b, L, g] of DALGA) { const k = 6.2832 / L; y += g * Math.sin(k * (a * px + b * pz) - Math.sqrt(9.8 * k) * t); }
  return y * su.gen;
};
const su = { m: null, t: 0, gen: 0.2, yer: null };
const suKur = () => {
  const halka = 74, dilim = 120, P = [], I = [];
  let r = 0, a = 0.34;
  for (let i = 0; i <= halka; i++) {
    for (let j = 0; j < dilim; j++) { const q = ((j + (i % 2) * 0.5) / dilim) * 6.28318; P.push(Math.sin(q) * r, 0, Math.cos(q) * r); }
    r += a;
    if (i > 22) a *= 1.105;
  }
  for (let i = 0; i < halka; i++) for (let j = 0; j < dilim; j++) {
    const k = (j + 1) % dilim, x = i * dilim + j, y = i * dilim + k, z = x + dilim, w = y + dilim;
    if (i % 2) I.push(x, w, y, x, z, w); else I.push(x, z, y, y, z, w);
  }
  const g = new T.BufferGeometry(), I2 = R.isik().gok;
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      uT: { value: 0 }, uYol: { value: 0 }, uGen: { value: 0.2 }, uHiz: { value: 0 }, uMerkez: { value: new T.Vector3() }, uGemi: { value: new T.Vector4(0, 0, 1, 0) }, uGovde: { value: new T.Vector4(1, 1, 0, 0) }, uSu: { value: 0 }, uLiman: { value: 0 },
      uN: { value: R.texture("Doku/su_n", { srgb: false, wrap: true }) }, uIsik: { value: new T.Color(1, 1, 1) }, uGunes: { value: new T.Color(1, 0.95, 0.85) }, uOrtam: { value: new T.Color(1, 1, 1) }, uSis: { value: new T.Color(0.7, 0.78, 0.84) }, uSisY: { value: 60 }, uSisU: { value: 400 },
      uDip: { value: new T.Color(0.012, 0.062, 0.088) }, uSig: { value: new T.Color(0.03, 0.17, 0.2) }, uParla: { value: 1 }, uSunDir: I2?.uSunDir ?? { value: new T.Vector3(0.4, 0.6, 0.5) }, uFogTop: I2?.uFogTop ?? { value: new T.Color(0.3, 0.45, 0.7) }, uTint: I2?.uTint ?? { value: new T.Color(1, 1, 1) },
    },
    vertexShader: `uniform float uT, uYol, uGen; uniform vec3 uMerkez; varying vec3 vY; varying vec3 vN; varying float vH; varying vec2 vP;
void dal( vec2 p, vec2 d, float L, float a, inout vec3 q, inout vec2 e ){ float k = 6.2832 / L, f = k * dot( d, p ) - sqrt( 9.8 * k ) * uT, c = cos( f ), s = sin( f ); q.xz -= d * a * c * .55; q.y += a * s; e += d * k * a * c; }
void main(){ vec3 y = position + uMerkez; float u = length( position.xz ), az = uGen * exp( - u / 190. ); vec2 p = vec2( y.x, y.z + uYol ); vP = p; vec3 q = vec3( 0. ); vec2 e = vec2( 0. );
dal( p, vec2( .32, .95 ), 27., az, q, e ); dal( p, vec2( -.62, .78 ), 16.5, az * .62, q, e ); dal( p, vec2( .86, -.5 ), 10.4, az * .34, q, e ); dal( p, vec2( -.95, -.3 ), 6.3, az * .17, q, e );
y += q; vY = y; vH = q.y / max( az, .001 ); vN = normalize( vec3( - e.x, 1., - e.y ) ); gl_Position = projectionMatrix * viewMatrix * vec4( y, 1. ); }`,
    fragmentShader: `uniform float uT, uYol, uGen, uHiz, uSu, uLiman, uSisY, uSisU, uParla; uniform vec4 uGemi, uGovde; uniform vec3 uMerkez; uniform sampler2D uN; uniform vec3 uIsik, uGunes, uOrtam, uSis, uDip, uSig, uSunDir, uFogTop, uTint; varying vec3 vY; varying vec3 vN; varying float vH; varying vec2 vP;
float yari( float t ){ return t > 0. ? pow( max( 1. - pow( min( t, 1. ), 2.5 ), 0. ), .6 ) : 1. - .3 * pow( - max( t, -1. ), 2.2 ); }
void main(){
  vec3 bak = cameraPosition - vY; float uz = length( bak ); bak /= uz;
  float kopuk = 0.; vec2 yr = vec2( - vY.x - ${DENIZ.x.toFixed(1)}, vY.z - ${DENIZ.z.toFixed(1)} );
  vec3 a = texture2D( uN, vP * .085 + vec2( uT * .018, uT * .011 ) ).rgb, b = texture2D( uN, vP.yx * .19 - vec2( uT * .021, uT * .016 ) ).rgb, c = texture2D( uN, vP * .021 + vec2( - uT * .004, uT * .007 ) ).rgb;
  float gur = c.b * .5 + a.b * .3 + b.b * .2;
  if( uGemi.w > .5 ){ float L = uGemi.x * .5, B = uGemi.y * .5, t = clamp( yr.y / L, -1., 1. ), tp = max( t, 0. ), tn = max( - t, 0. ), al = - uGovde.y * ( 1. - .8 * tp * tp * tp - .35 * tn * tn * tn ), us = uGovde.x + uGovde.z * pow( tp, 2.4 ) + uGovde.w * tn * tn, hb = B * yari( t ) * pow( clamp( ( vY.y - al ) / ( us - al ), .001, 1. ), .34 + .62 * tp * tp + .1 * tn * tn ), dx = abs( yr.x ) - hb;
    if( abs( yr.y ) < L * .985 && dx < -.05 ) discard;
    float bo = max( dx, ( abs( yr.y ) - L ) ), n2 = a.b * .7 + b.b * .5;
    kopuk = smoothstep( .95 + .25 * uHiz, 0., bo + n2 * 1.1 - .25 ) * ( .55 + .12 * uHiz );
    float bas = smoothstep( L * 1.02, L * .62, yr.y ) * smoothstep( - L * 1.1, L * .5, yr.y ), kol = abs( dx - .35 - ( L * .98 - yr.y ) * .20 );
    kopuk += bas * smoothstep( 1.1, .1, kol + n2 * .8 - .2 ) * min( uHiz * .16, .9 );
    float ark = - yr.y - L; if( ark > -1. ){ float w = B * .62 + ark * .16, ic = smoothstep( w, w * .45, abs( yr.x ) + n2 * 1.2 - .5 ), son = exp( - max( ark, 0. ) / 34. );
      kopuk += ( ic * ( .35 + .9 * smoothstep( .42, .72, gur + a.b * .25 ) ) + smoothstep( 1.4, .2, abs( abs( yr.x ) - w * 1.5 - .4 ) + n2 ) * .5 ) * son * min( uHiz * .2, 1. ); }
  }
  float yk = 1. / ( 1. + uz * .012 ), gu = mix( .34, .62, min( uGen * 1.6, 1. ) );
  vec2 dt = ( ( a.xy - .5 ) * 1.15 + ( b.xy - .5 ) * .8 * yk + ( c.xy - .5 ) * 1.1 ) * gu * mix( .45, 1., yk );
  vec3 n = normalize( vec3( vN.x + dt.x, vN.y, vN.z + dt.y ) );
  float sahil = 0., sig = 0.;
  if( uLiman > .5 ){ vec2 q = vec2( - vY.x - ${LIMAN.x.toFixed(1)}, vY.z - ${LIMAN.z.toFixed(1)} );
    float kz = .6 + 1.3 * sin( q.x * .21 ) + .6 * sin( q.x * .53 + 1. ), d = q.y - kz, kum = smoothstep( -44.5, -47., q.x );
    sig = kum * smoothstep( 20., 0., d ); float dl = d - .35 - .5 * sin( uT * .75 + q.x * .12 ); sahil = kum * ( smoothstep( .8, 0., abs( dl ) + a.b * .9 - .3 ) + .55 * smoothstep( .5, 0., abs( d - 3.4 - .9 * sin( uT * .5 + q.x * .07 ) ) + gur * 1.2 - .35 ) );
    if( abs( q.x ) < 45.7 ) sahil += smoothstep( 1., 0., q.y - 6.25 + a.b * 1.1 - .35 ) * .6;
    float fk = length( ( q - vec2( 63.5, 13.5 ) ) * vec2( 1., 1.12 ) ) - 11.5; sahil += smoothstep( 1.4, 0., fk + a.b * 1.6 - .5 ) * step( 47., q.x ) * .7; }
  float nv = clamp( dot( n, bak ), .001, 1. ), fr = .02 + .98 * pow( 1. - nv, 5. ); fr = min( fr, .86 );
  vec3 r = reflect( - bak, n ); r.y = abs( r.y ); vec3 ufuk = uSis, tepe = mix( uSis, uFogTop, .75 ) * .92; vec3 gk = mix( ufuk, tepe, pow( clamp( r.y, 0., 1. ), .55 ) );
  vec3 gd = normalize( uSunDir ); float ic = pow( clamp( dot( bak, - gd ) * .5 + .5, 0., 1. ), 3. ) * clamp( vH * .5 + .4, 0., 1. );
  vec3 dip = mix( uDip, uSig, clamp( .16 + .30 * clamp( vH, -.6, 1. ) + ic * .8 + sig * .9, 0., 1. ) ); dip = mix( dip, vec3( .16, .36, .34 ), sig * .55 );
  vec3 renk = dip * ( uOrtam * .85 + uIsik * .75 ) * mix( 1., 1.25, sig );
  renk = mix( renk, gk, fr );
  float par = pow( max( dot( r, gd ), 0. ), 420. ) * 5. + pow( max( dot( r, gd ), 0. ), 60. ) * .22; renk += uGunes * par * uParla;
  float cr = smoothstep( .62, 1.25, vH + ( gur - .5 ) * 1.6 ) * smoothstep( .16, .5, uGen ) * smoothstep( .48, .70, gur + a.b * .2 ); kopuk = clamp( kopuk + cr * .75 + sahil, 0., 1. ); kopuk *= .55 + .45 * smoothstep( .25, .75, a.b * .6 + b.b * .5 );
  renk = mix( renk, vec3( .80, .86, .88 ) * ( uOrtam * .8 + uIsik * .55 ), kopuk );
  float s = clamp( ( uz - uSisY ) / max( uSisU - uSisY, 1. ), 0., 1. ); renk = mix( renk, uSis, s * s * ( 3. - 2. * s ) );
  gl_FragColor = vec4( renk, 1. );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  su.m = new T.Mesh(g, m);
  su.m.frustumCulled = false;
  su.m.renderOrder = -1;
  R.scene.add(su.m);
};
const renkAl = (c, k) => c.setRGB(k.r, k.g, k.b, T.SRGBColorSpace);
const suKare = (dt, d, odak) => {
  if (!su.m) suKur();
  su.m.visible = true;
  su.t += dt;
  const denizMi = d.id === "deniz", u = su.m.material.uniforms, S = U.RenderSettings, I = R.isik(), gece = I.gok?.uGece?.value ?? 0;
  su.gen = denizMi ? deniz.dalga : 0.085;
  su.yer = d.id;
  u.uT.value = su.t;
  u.uYol.value = denizMi ? deniz.yol % 100000 : 0;
  u.uGen.value = su.gen;
  u.uHiz.value = denizMi ? deniz.hiz : 0;
  u.uLiman.value = denizMi ? 0 : 1;
  const g = GEMILER[deniz.gemi];
  u.uGemi.value.set(g.L, g.B, 1, denizMi ? 1 : 0);
  u.uGovde.value.set(g.hd + g.kup, g.dr, g.L * 0.04 * g.burun, g.L * 0.022);
  u.uMerkez.value.set(-odak.x, denizMi ? 0 : LIMAN.su, odak.z);
  renkAl(u.uSis.value, S.fogColor);
  renkAl(u.uOrtam.value, S.ambientSkyColor);
  u.uOrtam.value.multiplyScalar(1.5);
  const h = I.gunes;
  u.uIsik.value.copy(h.color).multiplyScalar(h.intensity / 3.4);
  u.uGunes.value.copy(h.color).multiplyScalar(h.intensity / 3.4);
  u.uParla.value = (1 - 0.55 * gece) * (deniz.hava && denizMi ? 0.12 : 1);
  u.uSisY.value = S.fogStartDistance;
  u.uSisU.value = S.fogEndDistance;
};

/* ---------- Gemi: rengi, kamera önünde saydamlaşması ---------- */
const uBen = { value: new T.Vector4(0, 0, -8, 0) };
const kesikler = new Map();
/** Kamera ile oyuncu arasına giren yelken, direk ve halat seyrelir */
const kesik = (m) => {
  if (kesikler.has(m)) return kesikler.get(m);
  const c = m.clone();
  c.onBeforeCompile = (s, r) => {
    m.onBeforeCompile(s, r);
    s.uniforms.uBen = uBen;
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vKes;\nvoid main() {").replace("#include <project_vertex>", "#include <project_vertex>\nvKes = mvPosition.xyz;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vKes; uniform vec4 uBen;
void main() {
{ float kt = dot( vKes, uBen.xyz ) / dot( uBen.xyz, uBen.xyz ), ku = length( vKes - uBen.xyz * clamp( kt, 0., 1. ) ), kw = uBen.w * mix( .55, 1., clamp( kt, 0., 1. ) );
if( kt < .9 && kw > 0. ){ float ka = ( 1. - smoothstep( kw * .7, kw, ku ) ) * smoothstep( .9, .8, kt ); if( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) < ka * .93 ) discard; } }`);
  };
  c.customProgramCacheKey = () => m.customProgramCacheKey() + "|kesik";
  kesikler.set(m, c);
  return c;
};
const PAL = ["fire", "ice", "shadow", "neutral"];
const yapraklar = {};
export const gemiKoy = (model, pal = 3, kes = false) => {
  const n = assets.spawn(model, oyun().transform), o = n.$o ?? n.gameObject.$o, parca = assets.models?.[model]?.parts;
  o.traverse((x) => {
    if (!x.isMesh) return;
    if (parca?.some((q) => q.yap && q.geometry.attributes.position.count === x.geometry.attributes.position.count)) return void (x.material = yapraklar[pal] ??= globalThis.$doku.yaprak(PAL[pal], null, "")); // dal kartları
    if (x.userData.glow || x.material.name?.startsWith("Glow")) return;
    const m = assets.material("Palette_" + PAL[pal]).$m;
    x.material = kes ? kesik(m) : m;
    x.castShadow = x.receiveShadow = true;
    x.frustumCulled = !kes;
  });
  return { n, o, sil: () => U.Object.Destroy(n.gameObject ?? n) };
};
const yerles = (q, x, y, z, don, roll = 0, pitch = 0) => {
  q.n.transform.position = new U.Vector3(x, y, z);
  q.n.transform.rotation = U.Quaternion.Euler(pitch, don, roll);
};

/* ---------- Limandaki gemiler: Yakamoz, kendi gemin, sandallar ---------- */
const Lm = { l: [], anahtar: "" };
const limanSil = () => { for (const q of Lm.l) q.sil(); Lm.l = []; Lm.anahtar = ""; };
const limanKur = (s) => {
  const h = denizHal(s.Self), a = `${h.g}|${s.Self.Faction.Index}|${deniz.yakamozYok ? 1 : 0}`;
  if (Lm.anahtar === a) return;
  limanSil();
  Lm.anahtar = a;
  const koy = (model, x, z, don, pal, sal) => Lm.l.push(Object.assign(gemiKoy(model, pal), { x, z, don, sal, f: Math.random() * 9 }));
  if (!deniz.yakamozYok) koy("gemi_ortak", -7.9, 27, 0, 3, 0.35);
  if (h.g) { const g = GEMILER[h.g]; koy(g.model, -26 + 2.75 + g.B / 2 + 0.25, h.g > 2 ? 21 : 18, 0, s.Self.Faction.Index, h.g > 2 ? 0.5 : 1); }
  koy("sandal", 31.4, 13, 176, 3, 1.3); koy("sandal", 31.2, 21.5, 8, 0, 1.3); koy("sandal", 23, 25, 184, 1, 1.3); koy("sandal", -53, 7.2, 30, 3, 1); koy("gemi_kucuk", 40, 24, 200, 3, 0.8);
};
const limanKare = () => {
  for (const q of Lm.l) {
    const x = LIMAN.x + q.x, z = LIMAN.z + q.z, y = suYuk(x, z), n = su.t + q.f;
    yerles(q, x, LIMAN.su + y * 0.8 + 0.03 * Math.sin(n * 0.9), z, q.don, q.sal * 1.5 * Math.sin(n * 0.8), q.sal * 0.8 * Math.sin(n * 0.63 + 1));
  }
};

/* ---------- Denizdeki gemi, adalar ---------- */
const D = { gemi: null, no: 0, adalar: [], orman: {}, agac: [] };
const denizSil = () => {
  D.gemi?.sil();
  D.gemi = null;
  D.no = 0;
  for (const a of D.adalar) for (const q of a.l) q.sil();
  D.adalar = [];
  for (const q of D.agac) R.scene.remove(q), q.dispose();
  D.agac = [];
  D.orman = {};
};
const denizKur = (s) => {
  if (D.no !== deniz.gemi) {
    D.gemi?.sil();
    const g = GEMILER[(D.no = deniz.gemi)];
    D.gemi = gemiKoy(g.model, D.no === ORTAK ? 3 : s.Self.Faction.Index, true);
    yerles(D.gemi, DENIZ.x, 0, DENIZ.z, 0);
  }
  if (D.adalar.length) return;
  /* [model, gemiye bakan yana uzaklık, boyuna yer, ölçü, dönüş]; ağaç: [türler, sayı, yarıçap] */
  const KIT = [
    { l: [["mountain", 0, 0, 0.42, 20], ["peak", 5, 24, 0.2, 60]], agac: [["pine_a", "pine_b"], 22, 24] },
    { l: [["mountain", 0, 0, 0.24, 130], ["rock_b", 14, 13, 1.8, 10]], agac: [["palmiye"], 11, 15] },
    { l: [["peak", 0, 0, 0.26, 10], ["mountain", 3, 18, 0.16, 80], ["rock_b", 11, -14, 2.2, 200]] },
    { l: [["peak", 0, 0, 0.38, 200], ["mountain", 6, -26, 0.24, 60], ["tower", 17, 13, 1.4, 0]], agac: [["pine_b", "pine_a"], 20, 23] },
  ];
  const isin = new T.Raycaster(), asagi = new T.Vector3(0, -1, 0), bas = new T.Vector3();
  for (let i = 0; i < 7; i++) {
    const y = i % 2 ? 1 : -1, b = 0.7 + Math.random() * 0.8, k = KIT[i % KIT.length], a = { x: y * (95 + Math.random() * 130), z: -300 + i * 88 + Math.random() * 40 };
    a.l = k.l.map(([m, f, z, s, don]) => Object.assign(gemiKoy(m, 3), { x: -y * f * b, z: z * b, s: s * b, don }));
    adaYerles(a);
    D.adalar.push(a);
    if (!k.agac) continue;
    /* Ağaçlar yamaca ışınla oturtulur, gemiye bakan yanda sık */
    const [tur, n, r0] = k.agac, dag = a.l.slice(0, 2).map((q) => q.o);
    for (const o of dag) o.updateWorldMatrix(true, true);
    for (let j = 0, d = 0; j < n && d < n * 7; d++) {
      const aci = (Math.random() - 0.5) * 3.5, r = r0 * b * (0.3 + 0.62 * Math.random()), x = -y * Math.cos(aci) * r, z = Math.sin(aci) * r;
      isin.set(bas.set(-(DENIZ.x + a.x + x), 200, DENIZ.z + a.z + z), asagi);
      const v = isin.intersectObjects(dag, true)[0];
      if (!v || v.point.y < 0.5 || v.point.y > 13 * b || v.face.normal.y < 0.4) continue;
      const m = tur[Math.floor(Math.random() * tur.length)];
      (D.orman[m] ??= []).push({ a, x, y: v.point.y - 0.25, z, s: (m === "palmiye" ? 1.25 : 0.95) * (0.8 + Math.random() * 0.6), d: Math.random() * 6.28 });
      j++;
    }
  }
  for (const m in D.orman) for (const p of assets.models[m].parts) {
    if (p.glow) continue;
    const q = new T.InstancedMesh(p.geometry, p.yap ? (yapraklar[3] ??= globalThis.$doku.yaprak("neutral", null, "")) : assets.material("Palette_neutral").$m, D.orman[m].length);
    q.instanceColor = new T.InstancedBufferAttribute(new Float32Array(D.orman[m].length * 3).fill(1), 3);
    q.frustumCulled = false;
    q.$l = D.orman[m];
    R.scene.add(q);
    D.agac.push(q);
  }
};
const adaYerles = (a) => {
  for (const q of a.l) {
    yerles(q, DENIZ.x + a.x + q.x, -3.2, DENIZ.z + a.z + q.z, q.don);
    if (q.$s !== q.s) q.n.transform.localScale = new U.Vector3((q.$s = q.s), q.s, q.s);
  }
};
const am = new T.Matrix4(), aq = new T.Quaternion(), ap = new T.Vector3(), ao = new T.Vector3(), dik = new T.Vector3(0, 1, 0);
const denizKare = (dt) => {
  deniz.hiz += (deniz.hizHedef - deniz.hiz) * (1 - Math.exp(-0.5 * dt));
  deniz.dalga += (deniz.dalgaHedef - deniz.dalga) * (1 - Math.exp(-0.35 * dt));
  deniz.yol += deniz.hiz * dt;
  for (const a of D.adalar) {
    a.z -= deniz.hiz * dt;
    if (a.z < -330) (a.z += 640), (a.x = Math.sign(a.x) * (95 + Math.random() * 130));
    adaYerles(a);
  }
  for (const q of D.agac) {
    q.$l.forEach((g, i) => q.setMatrixAt(i, am.compose(ap.set(-(DENIZ.x + g.a.x + g.x), g.y, DENIZ.z + g.a.z + g.z), aq.setFromAxisAngle(dik, g.d), ao.setScalar(g.s))));
    q.instanceMatrix.needsUpdate = true;
  }
};

/* ---------- Martılar ---------- */
const M = { m: null, l: [] };
const martiKur = () => {
  M.l = Array.from({ length: 7 }, (_, i) => ({ r: 14 + Math.random() * 26, h: 9 + Math.random() * 12, f: Math.random() * 6.28, w: (0.12 + Math.random() * 0.12) * (i % 2 ? 1 : -1), k: Math.random() * 9 }));
  const n = M.l.length * 8, g = new T.BufferGeometry(), renk = [], I = [];
  g.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
  for (let i = 0; i < M.l.length; i++) {
    for (const c of [0.95, 0.95, 0.9, 0.62, 0.62, 0.12, 0.12, 0.8]) renk.push(c, c, c * 1.02);
    const o = i * 8; // 0 baş, 1 kuyruk, 2 sırt, 3-4 dirsek, 5-6 kanat ucu, 7 karın
    I.push(o, o + 3, o + 2, o + 2, o + 3, o + 1, o, o + 2, o + 4, o + 2, o + 1, o + 4, o + 3, o + 5, o + 1, o + 4, o + 1, o + 6, o, o + 7, o + 1);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(renk, 3));
  g.setIndex(I);
  M.m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  M.m.frustumCulled = false;
  R.scene.add(M.m);
};
const martiKare = (dt, x0, z0, isik) => {
  if (!M.m) martiKur();
  M.m.visible = true;
  M.m.material.color.setScalar(isik);
  const a = M.m.geometry.attributes.position, n = su.t;
  M.l.forEach((q, i) => {
    q.f += q.w * dt * (deniz.suru ? 2.4 : 1);
    const r = q.r * (deniz.suru ? 0.35 : 1), mx = deniz.suru?.x ?? 0, mz = deniz.suru?.z ?? 0;
    const x = -(x0 + mx) + Math.sin(q.f) * r, z = z0 + mz + Math.cos(q.f) * r, y = (deniz.suru ? q.h * 0.42 : q.h) + Math.sin(n * 0.4 + q.k) * 1.6, yon = Math.sign(q.w), dx = Math.cos(q.f) * yon, dz = -Math.sin(q.f) * yon;
    const c = Math.max(0, Math.sin(n * 0.33 + q.k)) > 0.35 ? Math.sin(n * 7.5 + q.k * 3) * 0.55 : 0.18, b = 0.85, yx = dz, yz = -dx;
    const P = (j, ileri, yan, yuk) => a.setXYZ(i * 8 + j, x + (dx * ileri + yx * yan) * b, y + yuk * b, z + (dz * ileri + yz * yan) * b);
    P(0, 0.42, 0, 0.02); P(1, -0.42, 0, 0); P(2, 0, 0, 0.09); P(3, 0.12, 0.5, 0.09 + c * 0.5); P(4, 0.12, -0.5, 0.09 + c * 0.5); P(5, -0.22, 1.15, 0.05 + c * 0.75); P(6, -0.22, -1.15, 0.05 + c * 0.75); P(7, 0, 0, -0.08);
  });
  a.needsUpdate = true;
};

/* ---------- Her kare ---------- */
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, d = diyar(s.SelfPos), id = d?.id;
  if (id !== "liman" && id !== "deniz") {
    if (su.m?.visible) su.m.visible = false;
    if (M.m?.visible) M.m.visible = false;
    if (Lm.l.length) limanSil();
    if (D.no) denizSil();
    return;
  }
  const isik = 1 - 0.72 * (R.isik().gok?.uGece?.value ?? 0);
  suKare(dt, d, { x: s.SelfPos.X, z: s.SelfPos.Z });
  if (id === "liman") {
    if (D.no) denizSil();
    limanKur(s);
    limanKare();
    martiKare(dt, LIMAN.x, LIMAN.z + 14, isik);
  } else {
    if (Lm.l.length) limanSil();
    denizKur(s);
    denizKare(dt);
    martiKare(dt, DENIZ.x, DENIZ.z, isik);
  }
});
yontem(E.WorldRenderer, "End", function (eski) {
  limanSil();
  denizSil();
  if (su.m) su.m.visible = false;
  if (M.m) M.m.visible = false;
  eski();
});

/* ---------- Küçük harita: denizin ortasında geminin güvertesi ---------- */
const krokiler = {};
const kroki = () => (krokiler[deniz.gemi] ??= (() => {
  const g = GEMILER[deniz.gemi], b = 810, k = b / 200, c = Object.assign(document.createElement("canvas"), { width: b, height: b }), x = c.getContext("2d"), bas = g.L / 2;
  x.fillStyle = "#17475a";
  x.fillRect(0, 0, b, b);
  x.strokeStyle = "#2b6478";
  x.lineWidth = 2;
  for (let i = 0; i < 260; i++) { const X = (i * 73.7) % b, Y = (i * 131.3) % b; x.beginPath(); x.arc(X, Y, 7, 3.5, 5.9); x.stroke(); }
  const yol = (pay) => { x.beginPath(); for (const s of [1, -1]) for (let i = 0; i <= 40; i++) { const z = (s > 0 ? -1 + i / 20 : 1 - i / 20) * bas * 0.985; x.lineTo(b / 2 + s * (guverteYari(g, z) + pay) * k, b / 2 - z * k); } x.closePath(); };
  yol(0.35);
  x.fillStyle = "#3a2414";
  x.fill();
  yol(-0.1);
  x.fillStyle = "#9a744a";
  x.fill();
  return `url("${c.toDataURL()}")`;
})());
EKYER.find((d) => d.id === "deniz").ek.kroki = kroki;

/* ---------- Kamera: güverte sallanır, yelken araya girince seyrelir ---------- */
const v0 = new T.Vector3();
yontem(E.CameraRig, "Follow", function (eski, t, zone, ...a) {
  eski(t, zone, ...a);
  const d = diyar({ X: t.x, Z: t.z });
  if (d?.id !== "deniz") return void (uBen.value.w = 0);
  const g = GEMILER[deniz.gemi], b = Math.min(1.9, (deniz.dalga * 9) / Math.sqrt(g.B)), n = su.t;
  this.transform.rotation = U.Quaternion.op_Multiply(this.transform.rotation, U.Quaternion.Euler(b * 0.42 * Math.sin(n * 0.71 + 1), 0, b * Math.sin(n * 0.53)));
});
R.hooks.push(() => {
  const o = window.eldoria.root, s = o?.Session;
  if (!D.gemi || !s?.InWorld) return;
  const cam = R.kamera?.() ?? R.camera, p = s.SelfPos;
  if (!cam?.isCamera) return;
  v0.set(-p.X, GEMILER[deniz.gemi].hd + 1.25, p.Z).applyMatrix4(cam.matrixWorldInverse);
  uBen.value.set(v0.x, v0.y, v0.z, deniz.kesYok ? 0 : 2.1);
});

/* Haritada Mavi Liman, geçitte liman */
sar(E.Hud, "RegionNote", (eski, veri, ad) => (ad === "Mavi Liman" ? "Gemiler, tersane, olta" : ad === "Yakamoz İskelesi" ? "Ortak gemi buradan kalkar" : ad === "Kumsal" ? "Kıyıya vuran tahtaları topla" : eski(veri, ad)));
