// ELDORIA 1.17.0: liman ve açık deniz. Zemin, su, gemiler, adalar, martılar; geminin sallanması ve kamera önündeki yelkenin saydamlaşması.
import { kesik, ayar as kes } from "./kamera.js";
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
/** Geminin deniz haritasındaki yeri: x doğu, z kuzey (m), yon derece. Gemi sahnede hep aynı yerde durur, deniz onun çevresinde döner. */
deniz.k = { x: 0, z: 0, yon: 0, cos: 1, sin: 0 };
/** Haritadaki nokta, gemiye göre: [sancak, pruva] */
export const yerel = (x, z) => { const k = deniz.k, a = x - k.x, b = z - k.z; return [a * k.cos - b * k.sin, a * k.sin + b * k.cos]; };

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
/** Ayaz Limanı'nda arada kar yağar: yedi dakikalık dilimlerin yarısı kadarında, herkes için aynı */
const karYagar = () => { const n = Math.floor(Date.now() / 420000); return ((n * 7919) % 97) % 9 < 4; };
const ortakEk = { gunes: 1, lamba: 0, gok: null, gece: 1 };
EKYER.push(
  {
    id: "liman", ad: "Ayaz Limanı", x: LIMAN.x, z: LIMAN.z, pal: 3, sv: [1, 80], ac: 1, yerler: PL.oda, kar: true,
    hava: [[0.72, 0.80, 0.90], [0.58, 0.67, 0.84], [0.47, 0.51, 0.58], [0.96, 0.95, 0.96], 46, 330],
    ek: {
      ...ortakEk, plan: PL, giris: PL.giris, zerre: [0, 0, 0, 0.5], get yagis() { return karYagar() ? "kar" : ""; }, su: { dip: [0.016, 0.060, 0.092], sig: [0.05, 0.19, 0.25], kopuk: [0.84, 0.9, 0.95] },
      yuk: (x, z) => (iskelede(x, z) ? 0.02 : limanYer(x, z)),
      canlan: () => true,
      ot: () => false,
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
      harita: harita("Ayaz Limanı", "liman", [[0, 40, "Yakamoz İskelesi"], [-26, 26, "Tersane İskelesi"], [27, 26, "Balıkçı İskelesi"], [-57, -8, "Buzlu Kıyı"]]),
    },
  },
  {
    id: "deniz", ad: "Açık Deniz", x: DENIZ.x, z: DENIZ.z, pal: 3, sv: [1, 80], ac: 1, yerler: [], $cim: [0, 1].map(() => new Uint8ClampedArray(512 * 512 * 4).map((_, i) => (i % 4 > 1 ? 255 : 0))),
    get hava() { return deniz.su?.hava ?? [[0.68, 0.76, 0.82], [0.58, 0.67, 0.8], [0.34, 0.42, 0.46], [1, 0.93, 0.8], 80, 460]; }, get gokRenk() { return deniz.su?.gok; }, get bulut() { return deniz.su?.bulut; }, get aksam() { return deniz.su?.aksam; }, get karanlik() { return deniz.su?.karanlik; },
    ek: {
      ...ortakEk, plan: { daire: [], yol: [], kapi: [], oda: [], tur: "deniz" }, get giris() { const g = GEMILER[deniz.gemi]; return g.otur ? [0, -0.1, 0] : [0.9, (g.z0 + g.z1) / 2 - 1, 0]; }, get zerre() { return deniz.su?.zerre ?? [0, 0, 0, 0]; }, get yagis() { return deniz.hava; },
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
  k("pine_snow", -52, -16.4, 10, 1.15, 3); k("pine_snow", -63.5, -15.6, 120, 1.3, 3); k("ice_spike", -67.4, -5.6, 220, 1.1, 1); k("pine_snow", -48.6, -20, 40, 1, 3); k("log", -60.6, -4, 20, 1, 0); k("rock_snow", -65.4, 0.4, 0, 0.8, 3); k("rock_snow", -71, 1.4, 60, 1.1, 3); k("ice_spike", -69.4, 3.2, 40, 0.8, 1); k("tent", -56.4, -18.2, 10, 0.9, 3); k("ag_aski", -50.4, -9.6, 70, 0.95, 3); k("bones", -66.4, -9.4, 30, 0.8, 3);
  /* Fener kayalığı, çevre yamaç */
  k("deniz_feneri", 63.5, 13.5, 220, 1, 3); for (const [x, y, s] of [[57.6, 17, 2.1], [69.4, 18, 2.4], [66, 6.6, 2], [59, 8.8, 1.7], [72.6, 10.4, 1.9], [62.6, 20.6, 1.8], [54.4, 12.4, 1.4]]) k("rock_snow", x, y, r() * 360, s, 3);
  for (const [x, y] of [[-38, 44], [15, 55], [42, 40], [-60, 34]]) k("samandira", x, y, 0, 1, 3, 0);
  const dolu = [[0, -31, 6]];
  for (let n = 0, i = 0; n < 92 && i < 4000; i++) {
    const x = r() * 180 - 90, y = r() * 66 - 96, u = alan(PL, x, y);
    if (u < 4.6 || u > 42 || dolu.some(([p, q, w]) => Math.hypot(x - p, y - q) < w + 1.8)) continue;
    const m = ["pine_snow", "pine_snow", "pine_b", "rock_snow", "pine_snow", "dead_tree"][Math.floor(r() * 6)];
    k(m, x, y, r() * 360, (m === "rock_snow" ? 0.9 : 1) + r() * 0.7, 3);
    dolu.push([x, y, 2]);
    n++;
  }
  for (let i = 0; i < 11; i++) { const a = 2.1 + (i / 10) * 2.1; k(i % 3 ? "mountain" : "peak", Math.sin(a) * 176, Math.cos(a) * 176, r() * 360, 0.8 + r() * 0.4, 0); }
  z.regions.push({ name: "Yakamoz İskelesi", x: LIMAN.x, z: LIMAN.z + 30, r: 18 }, { name: "Buzlu Kıyı", x: LIMAN.x - 58, z: LIMAN.z - 8, r: 14 }, { name: "Ayaz Limanı", x: LIMAN.x, z: LIMAN.z, r: 95 }, { name: "Açık Deniz", x: DENIZ.x, z: DENIZ.z, r: 95 });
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
  let px = -x, pz = z;
  if (su.yer === "deniz") { const k = deniz.k, a = -x + DENIZ.x, b = z - DENIZ.z; (px = k.cos * a - k.sin * b - k.x), (pz = k.sin * a + k.cos * b + k.z); }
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
      uT: { value: 0 }, uC: { value: new T.Vector2() }, uK: { value: new T.Vector2() }, uDon: { value: new T.Vector2(1, 0) }, uAda: { value: Array.from({ length: 8 }, () => new T.Vector3(0, 0, -999)) }, uAdaO: { value: new T.Vector3() }, uKop: { value: new T.Color(0.8, 0.86, 0.88) }, uBio: { value: 0 }, uGen: { value: 0.2 }, uHiz: { value: 0 }, uMerkez: { value: new T.Vector3() }, uGemi: { value: new T.Vector4(0, 0, 1, 0) }, uGovde: { value: new T.Vector4(1, 1, 0, 0) }, uSu: { value: 0 }, uLiman: { value: 0 },
      uN: { value: R.texture("Doku/su_n", { srgb: false, wrap: true }) }, uIsik: { value: new T.Color(1, 1, 1) }, uGunes: { value: new T.Color(1, 0.95, 0.85) }, uOrtam: { value: new T.Color(1, 1, 1) }, uSis: { value: new T.Color(0.7, 0.78, 0.84) }, uSisY: { value: 60 }, uSisU: { value: 400 },
      uDip: { value: new T.Color(0.012, 0.062, 0.088) }, uSig: { value: new T.Color(0.03, 0.17, 0.2) }, uParla: { value: 1 }, uSunDir: I2?.uSunDir ?? { value: new T.Vector3(0.4, 0.6, 0.5) }, uFogTop: I2?.uFogTop ?? { value: new T.Color(0.3, 0.45, 0.7) }, uTint: I2?.uTint ?? { value: new T.Color(1, 1, 1) },
    },
    vertexShader: `uniform float uT, uGen; uniform vec2 uC, uK, uDon; uniform vec3 uMerkez; varying vec3 vY; varying vec3 vN; varying float vH; varying vec2 vP;
void dal( vec2 p, vec2 d, float L, float a, inout vec3 q, inout vec2 e ){ float k = 6.2832 / L, f = k * dot( d, p ) - sqrt( 9.8 * k ) * uT, c = cos( f ), s = sin( f ); q.xz -= d * a * c * .55; q.y += a * s; e += d * k * a * c; }
void main(){ vec3 y = position + uMerkez; float u = length( position.xz ), az = uGen * exp( - u / 190. ); vec2 l = y.xz - uC, p = vec2( uDon.x * l.x - uDon.y * l.y, uDon.y * l.x + uDon.x * l.y ) + uK; vP = p; vec3 q = vec3( 0. ); vec2 e = vec2( 0. );
dal( p, vec2( .32, .95 ), 27., az, q, e ); dal( p, vec2( -.62, .78 ), 16.5, az * .62, q, e ); dal( p, vec2( .86, -.5 ), 10.4, az * .34, q, e ); dal( p, vec2( -.95, -.3 ), 6.3, az * .17, q, e );
q.xz = vec2( uDon.x * q.x + uDon.y * q.z, - uDon.y * q.x + uDon.x * q.z ); e = vec2( uDon.x * e.x + uDon.y * e.y, - uDon.y * e.x + uDon.x * e.y ); y += q; vY = y; vH = q.y / max( az, .001 ); vN = normalize( vec3( - e.x, 1., - e.y ) ); gl_Position = projectionMatrix * viewMatrix * vec4( y, 1. ); }`,
    fragmentShader: `uniform float uT, uGen, uHiz, uSu, uLiman, uSisY, uSisU, uParla, uBio; uniform vec2 uDon; uniform vec3 uAda[ 8 ], uAdaO, uKop; uniform vec4 uGemi, uGovde; uniform vec3 uMerkez; uniform sampler2D uN; uniform vec3 uIsik, uGunes, uOrtam, uSis, uDip, uSig, uSunDir, uFogTop, uTint; varying vec3 vY; varying vec3 vN; varying float vH; varying vec2 vP;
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
  vec2 dt = ( ( a.xy - .5 ) * 1.15 + ( b.xy - .5 ) * .8 * yk + ( c.xy - .5 ) * 1.1 ) * gu * mix( .45, 1., yk ); dt = vec2( uDon.x * dt.x + uDon.y * dt.y, - uDon.y * dt.x + uDon.x * dt.y );
  vec3 n = normalize( vec3( vN.x + dt.x, vN.y, vN.z + dt.y ) );
  float sahil = 0., sig = 0., buz = 0., buzR = 0.;
  if( uLiman > .5 ){ vec2 q = vec2( - vY.x - ${LIMAN.x.toFixed(1)}, vY.z - ${LIMAN.z.toFixed(1)} );
    float kz = .6 + 1.3 * sin( q.x * .21 ) + .6 * sin( q.x * .53 + 1. ), d = q.y - kz, kum = smoothstep( -44.5, -47., q.x );
    sig = kum * smoothstep( 20., 0., d ); float dl = d - .35 - .5 * sin( uT * .75 + q.x * .12 ); sahil = kum * ( smoothstep( .8, 0., abs( dl ) + a.b * .9 - .3 ) + .55 * smoothstep( .5, 0., abs( d - 3.4 - .9 * sin( uT * .5 + q.x * .07 ) ) + gur * 1.2 - .35 ) );
    if( abs( q.x ) < 45.7 ) sahil += smoothstep( 1., 0., q.y - 6.25 + a.b * 1.1 - .35 ) * .6;
    float fk = length( ( q - vec2( 63.5, 13.5 ) ) * vec2( 1., 1.12 ) ) - 11.5; sahil += smoothstep( 1.4, 0., fk + a.b * 1.6 - .5 ) * step( 47., q.x ) * .7;
    /* Buz: kırık levhalar iskelelerden uzakta, batı kıyısında sıkışır */
    float yo = max( smoothstep( 2., 26., max( abs( q.x ) - 40., q.y - 50. ) ), kum * smoothstep( 24., 5., d ) ) * smoothstep( 150., 90., q.y );
    if( yo > .02 ){ vec2 bz = q * .155 + vec2( uT * .003, uT * .0045 ) + ( c.xy - .5 ) * .35, hi = floor( bz ), fr2 = bz - hi; float m1 = 9., m2 = 9., kim = 0.; for( int i = -1; i <= 1; i ++ ) for( int j = -1; j <= 1; j ++ ){ vec2 g = vec2( float( i ), float( j ) ), h = fract( sin( vec2( dot( hi + g, vec2( 127.1, 311.7 ) ), dot( hi + g, vec2( 269.5, 183.3 ) ) ) ) * 43758.5 ); float w = length( g + h - fr2 ); if( w < m1 ){ m2 = m1; m1 = w; kim = h.x; } else if( w < m2 ) m2 = w; }
      float k2 = m2 - m1; buz = smoothstep( .09, .13, k2 ) * step( 1. - yo * .72, kim ); buzR = mix( .62, 1., smoothstep( .09, .3, k2 ) ) * ( .86 + .2 * a.b ) * ( .9 + .16 * kim ); } }
  if( uAdaO.z > .5 ){ vec2 q = vec2( - vY.x, vY.z ) - uAdaO.xy; float L = 99.; for( int i = 0; i < 8; i ++ ) L = min( L, length( q - uAda[ i ].xy ) - uAda[ i ].z );
    L += .8 * sin( q.x * .31 + 1. ) * cos( q.y * .27 ) + .4 * sin( q.x * .7 - q.y * .5 ); sig = smoothstep( 24., 4., L ); float dl = L - 5.2 - .7 * sin( uT * .7 + q.x * .11 + q.y * .09 ); sahil = smoothstep( .9, 0., abs( dl ) + a.b * .9 - .3 ) + .5 * smoothstep( .6, 0., abs( L - 9. - 1.1 * sin( uT * .45 + q.x * .06 ) ) + gur * 1.2 - .35 ); }
  float nv = clamp( dot( n, bak ), .001, 1. ), fr = .02 + .98 * pow( 1. - nv, 5. ); fr = min( fr, .86 );
  vec3 r = reflect( - bak, n ); r.y = abs( r.y ); vec3 ufuk = uSis, tepe = mix( uSis, uFogTop, .75 ) * .92; vec3 gk = mix( ufuk, tepe, pow( clamp( r.y, 0., 1. ), .55 ) );
  vec3 gd = normalize( uSunDir ); float ic = pow( clamp( dot( bak, - gd ) * .5 + .5, 0., 1. ), 3. ) * clamp( vH * .5 + .4, 0., 1. );
  vec3 dip = mix( uDip, uSig, clamp( .16 + .30 * clamp( vH, -.6, 1. ) + ic * .8 + sig * .9, 0., 1. ) ); dip = mix( dip, uAdaO.z > .5 ? uSig * 1.9 + .02 : vec3( .16, .36, .34 ), sig * .55 );
  vec3 renk = dip * ( uOrtam * .85 + uIsik * .75 ) * mix( 1., 1.25, sig );
  renk = mix( renk, gk, fr );
  float par = pow( max( dot( r, gd ), 0. ), 420. ) * 5. + pow( max( dot( r, gd ), 0. ), 60. ) * .22; renk += uGunes * par * uParla;
  float cr = smoothstep( .62, 1.25, vH + ( gur - .5 ) * 1.6 ) * smoothstep( .16, .5, uGen ) * smoothstep( .48, .70, gur + a.b * .2 ); kopuk = clamp( kopuk + cr * .75 + sahil, 0., 1. ); kopuk *= .55 + .45 * smoothstep( .25, .75, a.b * .6 + b.b * .5 );
  renk = mix( renk, uKop * ( uOrtam * .8 + uIsik * .55 ), kopuk ); renk += vec3( .02, .5, .46 ) * uBio * ( kopuk * .9 + smoothstep( .55, .95, vH * .5 + gur * .7 ) * .35 );
  renk = mix( renk, vec3( .70, .80, .88 ) * buzR * ( uOrtam * .72 + uIsik * .62 ), buz * .96 );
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
  const kn = deniz.k, B = denizMi ? deniz.su : d.ek.su;
  u.uC.value.set(denizMi ? -DENIZ.x : 0, denizMi ? DENIZ.z : 0);
  u.uK.value.set(denizMi ? -kn.x : 0, denizMi ? kn.z : 0);
  u.uDon.value.set(denizMi ? kn.cos : 1, denizMi ? kn.sin : 0);
  u.uDip.value.setRGB(...(B?.dip ?? [0.012, 0.062, 0.088]));
  u.uSig.value.setRGB(...(B?.sig ?? [0.03, 0.17, 0.2]));
  u.uBio.value = B?.bio ?? 0;
  u.uKop.value.setRGB(...(B?.kopuk ?? [0.8, 0.86, 0.88]));
  u.uAdaO.value.set(d.x, d.z, d.ek.kara ? 1 : 0);
  if (d.ek.kara) u.uAda.value.forEach((v, i) => { const a = d.ek.kara[i]; v.set(a?.[0] ?? 0, a?.[1] ?? 0, a?.[2] ?? -999); });
  u.uGen.value = su.gen;
  u.uHiz.value = denizMi ? deniz.hiz : 0;
  u.uLiman.value = d.id === "liman" ? 1 : 0;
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
const PAL = ["fire", "ice", "shadow", "neutral"];
const yapraklar = {};
export const yaprakMalz = () => (yapraklar[3] ??= globalThis.$doku.yaprak("neutral", null, ""));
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
export const yerles = (q, x, y, z, don, roll = 0, pitch = 0) => {
  q.n.transform.position = new U.Vector3(x, y, z);
  q.n.transform.rotation = U.Quaternion.Euler(pitch, don, roll);
};

/* ---------- Limandaki gemiler: Yakamoz, kendi gemin, sandallar ---------- */
const Lm = { l: [], anahtar: "" };
const limanSil = () => { for (const q of Lm.l) q.sil(); Lm.l = []; Lm.anahtar = ""; };
const limanKur = (s) => {
  const h = denizHal(s.Self), a = `${h.g}|${s.Self.Faction.Index}|${deniz.yakamozYok ? 1 : 0}|${window.eldoria.$gemiImza?.(s.Self) ?? ""}`;
  if (Lm.anahtar === a) return;
  limanSil();
  Lm.anahtar = a;
  const koy = (model, x, z, don, pal, sal) => Lm.l.push(Object.assign(gemiKoy(model, pal), { x, z, don, sal, f: Math.random() * 9 }));
  if (!deniz.yakamozYok) koy("gemi_ortak", -7.9, 27, 0, 3, 0.35);
  /* Kendi filon: seçili gemi iskelenin doğusunda, ötekiler batısında ve ucunda bağlı */
  const sec = window.eldoria.$gemiNo?.(s.Self) ?? h.g, diger = [1, 2, 3, 4].filter((n) => n <= h.g && n !== sec && window.eldoria.$gemiYolda?.(s.Self) !== n);
  const bagla = (n, x, z, don) => { const g = GEMILER[n]; koy(g.model, x, z, don, s.Self.Faction.Index, n > 2 ? 0.5 : 1); window.eldoria.$gemiSus?.(Lm.l[Lm.l.length - 1], n, s); };
  if (h.g && window.eldoria.$gemiYolda?.(s.Self) !== sec) bagla(sec, -26 + 2.75 + GEMILER[sec].B / 2 + 0.25, sec > 2 ? 21 : 18, 0);
  diger.sort((a, b) => b - a).slice(0, 2).forEach((n, i) => bagla(n, i ? -47 : -26 - 2.75 - GEMILER[n].B / 2 - 0.25, i ? 25 : 21, i ? 24 : 0));
  koy("sandal", 31.4, 13, 176, 3, 1.3); koy("sandal", 31.2, 21.5, 8, 0, 1.3); koy("sandal", 23, 27, 184, 1, 1.3); koy("sandal", -53, 7.2, 30, 3, 1); koy("gemi_kucuk", 40, 24, 200, 3, 0.8); koy("gemi_balikci", 20.6, 15, 4, 3, 1.1);
};
const limanKare = () => {
  for (const q of Lm.l) {
    const x = LIMAN.x + q.x, z = LIMAN.z + q.z, y = suYuk(x, z), n = su.t + q.f;
    yerles(q, x, LIMAN.su + y * 0.8 + 0.03 * Math.sin(n * 0.9), z, q.don, q.sal * 1.5 * Math.sin(n * 0.8), q.sal * 0.8 * Math.sin(n * 0.63 + 1));
  }
};

/* ---------- Denizdeki gemi, adalar ---------- */
const D = { gemi: null, no: 0 };
const denizSil = () => {
  D.gemi?.sil();
  D.gemi = null;
  D.no = 0;
  deniz.dunya?.sil();
};
const denizKur = (s) => {
  if (D.no !== deniz.gemi) {
    D.gemi?.sil();
    const g = GEMILER[(D.no = deniz.gemi)];
    D.gemi = gemiKoy(g.model, D.no === ORTAK ? 3 : s.Self.Faction.Index, true);
    yerles(D.gemi, DENIZ.x, 0, DENIZ.z, 0);
    if (D.no !== ORTAK) window.eldoria.$gemiSus?.(D.gemi, D.no, s);
  }
  deniz.dunya?.kur(s);
};
const denizKare = (dt) => {
  deniz.hiz += (deniz.hizHedef - deniz.hiz) * (1 - Math.exp(-0.5 * dt));
  deniz.dalga += (deniz.dalgaHedef - deniz.dalga) * (1 - Math.exp(-0.35 * dt));
  const k = deniz.k, n = deniz.nav;
  if (n) {
    const w = 1 - Math.exp(-7 * dt), a = n.yon * 0.0174533, uzak = Math.hypot(n.x - k.x, n.z - k.z) > 60;
    if (uzak) (k.x = n.x), (k.z = n.z), (k.yon = n.yon);
    k.x += Math.sin(a) * n.hiz * dt; k.z += Math.cos(a) * n.hiz * dt;
    k.yon += U.Mathf.DeltaAngle(k.yon, n.yon + (n.w ?? 0) * 0.05) * w;
    k.x += (n.x - k.x) * w; k.z += (n.z - k.z) * w;
    deniz.hiz = n.hiz;
  } else k.z += deniz.hiz * dt;
  (k.cos = Math.cos(k.yon * 0.0174533)), (k.sin = Math.sin(k.yon * 0.0174533));
  deniz.dunya?.kare(dt);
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
    const dm = deniz.dumen ? 1.9 : 1, r = q.r * (deniz.suru && dm === 1 ? 0.35 : dm), mx = deniz.suru?.x ?? 0, mz = deniz.suru?.z ?? 0;
    const x = -(x0 + mx) + Math.sin(q.f) * r, z = z0 + mz + Math.cos(q.f) * r, y = (deniz.suru && dm === 1 ? q.h * 0.42 : q.h * (dm > 1 ? 1.7 : 1)) + Math.sin(n * 0.4 + q.k) * 1.6, yon = Math.sign(q.w), dx = Math.cos(q.f) * yon, dz = -Math.sin(q.f) * yon;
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
  if (id !== "liman" && id !== "deniz" && !d?.ek?.kara) {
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
  } else if (id !== "deniz") {
    if (D.no) denizSil();
    if (Lm.l.length) limanSil();
    martiKare(dt, d.x, d.z, isik);
    d.ek.adaKare?.(s, dt, su.t);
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
  if (d?.id !== "deniz") return;
  const g = GEMILER[deniz.gemi], b = Math.min(1.9, (deniz.dalga * 9) / Math.sqrt(g.B)), n = su.t;
  this.transform.rotation = U.Quaternion.op_Multiply(this.transform.rotation, U.Quaternion.Euler(b * 0.42 * Math.sin(n * 0.71 + 1), 0, b * Math.sin(n * 0.53)));
});
kes.genis = () => (D.gemi && diyar(oyun().Session.SelfPos)?.id === "deniz" ? 2.1 : 1.35);
const onceKapali = kes.kapali;
kes.kapali = () => onceKapali?.() || (D.gemi && deniz.kesYok);

/* Haritada Ayaz Limanı, geçitte liman */
sar(E.Hud, "RegionNote", (eski, veri, ad) => (ad === "Ayaz Limanı" ? "Gemiler, tersane, ticaret, olta" : ad === "Yakamoz İskelesi" ? "Ortak gemi buradan kalkar" : ad === "Buzlu Kıyı" ? "Kıyıya vuran tahtaları topla" : eski(veri, ad)));
