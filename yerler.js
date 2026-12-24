// ELDORIA 1.12.0: ek yerler. Mağara, ejder ini, kale ve köprünün zemini, duvarı, süsü, kapısı ve ışığı.
// Planları ekplan.js'te durur; içinde ne olup bittiğini zindan.js, kale.js ve kopru.js anlatır.
import { yontem, sar, V, Text, Btn, Show, KOMUT, ETKINLIK, oyun } from "./yenilikler.js";
import { EKYER, diyar } from "./diyar.js";
import { PLAN } from "./ekplan.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;
const YARI = 100;
const yum = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));

/* ---------- Yürünen alan: içeride eksi, dışarıda artı uzaklık ---------- */
const parca = (x, z, a, b, c, d) => {
  const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
  return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t);
};
export const alan = (y, x, z, asama = 99) => {
  let d = 99;
  for (const [a, b, r, k] of y.daire ?? []) if (k <= asama) d = Math.min(d, Math.hypot(x - a, z - b) - r);
  for (const [a, b, c, e, w, k] of y.yol ?? []) if (k <= asama) d = Math.min(d, parca(x, z, a, b, c, e) - w);
  for (const [a, b, hx, hz, k] of y.kutu ?? []) if (k <= asama) {
    const q = Math.abs(x - a) - hx, w = Math.abs(z - b) - hz;
    d = Math.min(d, Math.hypot(Math.max(q, 0), Math.max(w, 0)) + Math.min(Math.max(q, w), 0));
  }
  return y.tur === "duvar" ? d + 0.42 * Math.sin(x * 0.61 + z * 0.23) + 0.34 * Math.sin(z * 0.53 - x * 0.31 + 1.7) : d;
};
const yolda = (y, x, z) => Math.min(...(y.yol ?? []).map(([a, b, c, e, w]) => parca(x, z, a, b, c, e) - w * 0.55), 99);
const cukur = (y, x, z) => Math.min(...(y.cukur ?? []).map(([a, b, c, e, w]) => parca(x, z, a, b, c, e) - w), 99);
const dis = (y, x, z) => { // kalenin çevresindeki tepeler surlardan uzakta başlar
  let d = alan(y, x, z);
  for (const [a, b, hx, hz] of y.duz ?? []) d = Math.min(d, Math.hypot(Math.max(Math.abs(x - a) - hx, 0), Math.max(Math.abs(z - b) - hz, 0)));
  return d;
};
PLAN.in.cukur = [[21, 4.8, -5, 13.2, 9]];
PLAN.ova.duz = [];
PLAN.kale.duz = [[0, 34, 34, 48], [0, -40, 27, 34]];
const yukseklik = (y) => (x, z) => {
  const n = 0.13 * Math.sin(x * 0.31 + 1) * Math.cos(z * 0.27) + 0.07 * Math.sin(x * 0.7 + z * 0.6);
  if (y.tur === "tepe") {
    const i = Math.max(0, dis(y, x, z));
    return n * (Math.abs(x) < 26 && z > -8 ? 0.2 : 1) + yum(i / (y.egim ?? 34)) * (y.h + 5 * Math.sin(x * 0.06 + 1) * Math.cos(z * 0.055) + 2 * Math.sin(x * 0.17 + z * 0.13)) + 0.1 * i;
  }
  const d = alan(y, x, z);
  if (y.tur === "ucurum") return n * 0.6 + yum((d - 0.2) / 3) * (y.h + 2.4 * Math.sin(x * 0.21 + z * 0.17));
  const c = cukur(y, x, z), p = yum(-c / 2.6), ust = y.h + 1.2 * Math.sin(x * 0.4 + z * 0.3) + 0.8 * Math.sin(z * 0.53 - x * 0.2) + 0.6 * Math.sin(x * 1.3 + z * 0.9);
  return n + yum((d - 0.1) / 2.2) * (ust * (1 - p) - 2.9 * p) + Math.max(0, d - 2.2) * 0.3 * (1 - p);
};

/* ---------- Yerler ---------- */
const YER = {
  magara: { ad: "Örümcek Mağarası", hava: [[0.055, 0.06, 0.08], [0.40, 0.44, 0.56], [0.22, 0.21, 0.27], [0.62, 0.70, 0.95], 13, 62], gunes: 0.42, lamba: 1.25, gok: [0.002, 0.0025, 0.004], zerre: [0, 0, 1, 0] },
  in: { ad: "Ejder İni", hava: [[0.10, 0.045, 0.035], [0.50, 0.40, 0.40], [0.36, 0.20, 0.14], [1, 0.74, 0.58], 15, 78], gunes: 0.4, lamba: 1.25, gok: [0.006, 0.002, 0.0016], zerre: [1, 0, 0, 0] },
  kale: { ad: "Kara Hisar", hava: [[0.62, 0.58, 0.56], [0.62, 0.66, 0.78], [0.44, 0.40, 0.33], [1, 0.86, 0.66], 34, 260], gunes: 0.95, lamba: 0.35, gok: null, zerre: [0.25, 0, 0, 0.5], gece: 0.8 },
  ova: { ad: "Kızıl Ova", hava: [[0.52, 0.32, 0.27], [0.60, 0.50, 0.54], [0.48, 0.30, 0.22], [1, 0.72, 0.50], 30, 210], gunes: 0.9, lamba: 0.6, gok: [0.95, 0.52, 0.42], zerre: [0.6, 0, 0, 0.3], gece: 0.6 },
  ani: { ad: "Sönen Gece", hava: [[0.05, 0.065, 0.1], [0.34, 0.42, 0.6], [0.17, 0.19, 0.25], [0.55, 0.66, 0.95], 16, 92], gunes: 0.4, lamba: 1.25, gok: [0.013, 0.019, 0.036], zerre: [0.25, 0, 0, 0.5] },
  kopru: { ad: "Kızıl Köprü", hava: [[0.40, 0.26, 0.24], [0.56, 0.48, 0.52], [0.46, 0.26, 0.18], [1, 0.76, 0.56], 26, 190], gunes: 0.8, lamba: 0.8, gok: [0.55, 0.36, 0.34], zerre: [1, 0, 0, 0], gece: 0.5 },
};
/** Odalar hangi aşamaya kadar açık? Zindan sürerken artar, yoksa her yer açıktır. */
export const asamaKur = (zone, id, n) => ((zone.$asama ??= {})[id] = n);
for (const [id, o] of Object.entries(YER)) {
  const y = PLAN[id];
  Object.assign(y, { id, yari: YARI });
  const ek = {
    plan: y, giris: y.giris, gunes: o.gunes, lamba: o.lamba, gok: o.gok, zerre: o.zerre, gece: o.gece ?? 0, yagis: "",
    yuk: yukseklik(y),
    /** Ölen burada mı kalkar? Süren mücadelede hakkı kadar; hakkı biterse köyünde kalkar. */
    canlan(w, p) {
      if (id === "ani") return true; // hikaye.js yerini ayarlar
      const s = w.sinama, t = s && ETKINLIK[s.tur];
      if (t?.ek !== id) return false;
      const n = ((s.can ??= {})[p.Id] = (s.can[p.Id] ?? 0) + 1), hak = t.hak ?? 99;
      if (n > hak) return void w.Toast(p, "Canlanma hakkın bitti", 0), false;
      if (hak < 99) w.Toast(p, n === hak ? "Son canlanma hakkını kullandın" : `Girişte kalktın. Kalan hakkın: ${hak - n}`, 0);
      return true;
    },
    ot: (x, z) => (id === "kale" ? alan(y, x, z) < 30 && !(Math.abs(x) < 25 && z > -9) : (id === "ova" && alan(y, x, z) < 14) || (id === "ani" && alan(y, x, z) < 13)),
    coz(zone, t, e) {
      const k = zone.$asama?.[id] ?? 99, l = (d.$engel ??= zone.colliders.a.filter((c) => (c.X - y.x) ** 2 + (c.Z - y.z) ** 2 < 14400));
      t = t.$c();
      const tut = { get v() { return t; }, set v(x) { t = x; } };
      for (let i = 0; i < 3; i++) {
        let s = false;
        for (const c of l) if (Math.abs(c.X - t.X) < c.Bound + 1.5 && Math.abs(c.Z - t.Z) < c.Bound + 1.5 && E.Zone.Push(c, tut, e)) s = true;
        if (!s) break;
      }
      let x = t.X - y.x, z = t.Z - y.z, oldu = false;
      for (let i = 0; i < 6; i++) {
        const u = alan(y, x, z, k) + e;
        if (u <= 0) break;
        const h = 0.12, a = alan(y, x + h, z, k) - alan(y, x - h, z, k), b = alan(y, x, z + h, k) - alan(y, x, z - h, k), g = Math.hypot(a, b) || 1;
        x -= (a / g) * (u + 0.004);
        z -= (b / g) * (u + 0.004);
        oldu = true;
      }
      return oldu ? V(y.x + x, y.z + z) : t;
    },
    zemin: y.tur === "tepe" ? null : (d_, zone) => kurDar(d_, zone),
    harita(P) {
      P.nextMap = U.Time.unscaledTime + 1;
      P.title.text = o.ad;
      P.note.text = zoneAdi(P.s);
      const h = document.createElement("div");
      h.className = "diyar-harita";
      const K = id === "kopru" ? 1.5 : 1.35;
      h.style.backgroundImage = `url("${assets.urls["Textures/diyar_" + id]}")`;
      h.style.backgroundSize = K * 100 + "%";
      h.style.backgroundPosition = "50% 50%";
      const nokta = (x, z, s, yazi) => {
        const n = document.createElement("div");
        n.className = "diyar-nokta " + s;
        n.style.left = 50 + ((x / YARI) * 50 * K) + "%";
        n.style.top = 50 - ((z / YARI) * 50 * K) + "%";
        if (yazi) n.append(Object.assign(document.createElement("span"), { textContent: yazi }));
        h.append(n);
      };
      y.oda.forEach((ad, i) => { const q = odaYeri(y, i); nokta(q[0], q[1], i === y.oda.length - 1 ? "dev" : "av", ad); });
      nokta(P.s.SelfPos.X - y.x, P.s.SelfPos.Z - y.z, "ben", "");
      P.body.el.append(h);
      P.foot.Add(Btn("Krallığına dön", "btn primary", () => (P.s.Request("zcik", 0, 0, ""), P.Close())));
    },
  };
  const d = { id, ad: o.ad, x: y.x, z: y.z, hava: o.hava, pal: 3, sv: [1, 20], ac: 1, yerler: y.oda, ek };
  EKYER.push(d);
  y.d = d;
}
const zoneAdi = (s) => s.Data.Zone.RegionName(s.SelfPos);
export const odaYeri = (y, i) => (y.id === "kale" ? [[0, -14], [0, 17], [0, 55]][i] : y.daire[i + 1]);

/* ---------- Süs ---------- */
const tohum = (n) => () => ((n = Math.imul(n ^ (n >>> 15), 2246822519) + 2654435769), ((n ^ (n >>> 13)) >>> 0) / 4294967296);
/* Altı hikâye yeri: her biri 17 m'lik açıklık. Ortası boş kalır, dövüş ve sahneler orada geçer. */
const aniYeri = (y, r, ekle, dolu) => {
  const O = y.daire.slice(1), oda = (i) => (m, x, w, don = r() * 360, s = 1, f = 3, yuk) => { ekle(m, O[i][0] + x, O[i][1] + w, don, s, f, yuk); dolu.push([O[i][0] + x, O[i][1] + w, 1.2 * s]); };
  const cember = (koy, m, n, R, { bas = 0, s = [1, 1], f = 3, bak = 0, bosluk = () => false } = {}) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + bas; if (bosluk((a * 57.2958 + 720) % 360)) continue; koy(m, Math.sin(a) * R, Math.cos(a) * R, bak === null ? r() * 360 : a * 57.2958 + bak, s[0] + (s[1] - s[0]) * r(), f); } };
  /* 1. Kartal Geçidi: iki kayalığın arasında kapı */
  let k = oda(0);
  k("gatehouse", 0, 11.2, 0, 1, 3);
  for (const q of [-1, 1]) {
    k("wall", q * 11.2, 11.2, 0, 1.05, 3); k("tower", q * 15.6, 10.8, 0, 1, 3);
    k("cliff", q * 20.5, 2, q * 90, 1.5, 1); k("cliff", q * 21, -9, q * 84, 1.35, 1); k("rock_snow", q * 17.4, 6.4, 20, 1.1, 1); k("rock_snow", q * 16.8, -13.6, 80, 0.9, 1);
    k("brazier", q * 6.4, 6.6, 0, 1.05, 3); k("barricade", q * 9.6, 5.6, q * 18, 1, 3); k("torch", q * 5.2, 8.9, 0, 1, 3);
    k("kapi_kanat", q * 3.05, 8.35, 180 - q * 10, 0.98, 3);
    k("crate", q * 13, -6.4, 20, 1, 3); k("barrel", q * 13.6, -4.8, 0, 1, 3);
  }
  k("tent", -11.4, -9.4, 60, 1, 1); k("cart", 11.6, -9.2, -40, 1, 3); k("fener", -7.2, -11.4, 90, 1, 3); k("log", -8.4, -6.6, 24, 0.9, 1);
  /* 2. Kırk Raf: yıkık salonun yarım çemberi */
  k = oda(1);
  cember(k, "kitaplik", 9, 14.2, { bas: -1.16 * 1.5, bak: 180, s: [1, 1.04], bosluk: (a) => a > 122 && a < 238 });
  cember(k, "column", 10, 16.4, { bas: 0.31, s: [1.05, 1.15] });
  cember(k, "wall_ruin", 9, 17.8, { bas: 0.1, s: [1.2, 1.5] });
  k("statue", 0, 12.2, 180, 1.05, 3);
  for (const [x, w, a] of [[-9.4, -8.2, 34], [9.8, -7.6, -28]]) k("kitaplik", x, w, a, 0.98, 3);
  for (const [x, w] of [[-6.6, -11.8], [6.6, -11.8], [-10.8, 3.2], [10.8, 3.2]]) k("fener", x, w, r() * 360, 1, 3);
  for (let i = 0; i < 9; i++) k("rubble", r() * 26 - 13, r() * 26 - 13, r() * 360, 0.8 + r() * 0.5, 3);
  /* 3. Kızılpınar: yakılmış küçük köy */
  k = oda(2);
  k("pervaz", 0, 9.4, 180, 1.05, 3); k("wall_ruin", -3.9, 11.6, 80, 1, 3); k("wall_ruin", 3.9, 11.8, 100, 1.05, 3); k("wall_ruin", 0.4, 14.2, 4, 1.2, 3);
  k("house_a", -12.8, 6.4, 118, 0.95, 0); k("house_b", 13, 6, 242, 1, 0); k("house_b", -13.2, -6.6, 62, 0.92, 0); k("wall_ruin", 13.6, -5.2, 74, 1.25, 3); k("wall_ruin", 12.4, -9.6, 40, 1.1, 3);
  k("well", 5.2, 1.6, 0, 1, 3); k("cart", -7.4, -9.4, 34, 1, 3); k("saman", 7.6, -10.8, 80, 1, 3); k("barrel", -8.8, 1.4, 0, 1, 3); k("barrel", -9.6, 0.6, 0, 0.92, 3); k("crate", 9.2, 3.6, 24, 1, 3); k("bank", -5.6, 5.4, 150, 1, 3);
  k("fener", -3.6, -13.4, 0, 1, 3); k("fener", 8.4, -4.6, 200, 1, 3); k("fener", -8.2, 9.8, 40, 1, 3);
  for (const [x, w] of [[6.4, 13.6], [-15.6, 0.6], [15.4, -1.4], [3.8, -15.4]]) k("dead_tree", x, w, r() * 360, 1 + r() * 0.3, 0);
  /* 4. Ata Halkası: dört yel taşı, ortada davul */
  k = oda(3);
  k("davul", 0, 4.6, 180, 1.05, 3);
  cember(k, "obelisk", 4, 12.6, { bas: 0.785, s: [1, 1.1], bak: 45 });
  for (const a of [0, 90, 180, 270]) { const t = a * 0.01745; k("muhur_tasi", Math.sin(t) * 12.4, Math.cos(t) * 12.4, a + 180, 1.02, 3); }
  cember(k, "brazier", 4, 7.6, { bas: 0.785, s: [1, 1.05] });
  cember(k, "rock_c", 26, 10.4, { bak: null, s: [0.55, 0.9] });
  cember(k, "shadow_tree", 7, 18.2, { bas: 0.4, bak: null, s: [1, 1.4], f: 2 });
  k("skull", -9.6, 1.2, 110, 0.62, 3); k("bones", 8.4, 9, 40, 1, 3); k("big_mushroom", 14.6, 3.4, 0, 1, 2); k("big_mushroom", -14.8, -4, 0, 1.1, 2);
  /* 5. Sessiz Koru: eski talim yeri */
  k = oda(4);
  for (const [x, w] of [[-13.4, 8.2], [12.8, 10.2], [15, -3.6], [-15.4, -7.6], [6.4, 15.4], [-5.6, 15.8]]) k("oak", x, w, r() * 360, 1 + r() * 0.3, 0);
  k("tent", -10.8, -3.2, 80, 0.95, 0); k("brazier", -6.6, -5.4, 0, 0.9, 3); k("log", -5.2, -8, 70, 0.9, 0); k("stump", -8.6, -7.6, 0, 1, 0); k("stump", 9.4, -9.2, 0, 1.1, 0); k("fener", 3.8, -13.6, 0, 1, 3); k("fener", 11.4, 3, 90, 1, 3);
  cember(k, "bush", 16, 15.6, { bas: 0.2, bak: null, s: [0.9, 1.4], f: 0 }); cember(k, "fern", 22, 13.6, { bas: 0.1, bak: null, s: [0.8, 1.3], f: 0 });
  /* 6. Büyük Ocak */
  k = oda(5);
  k("ocak", 0, 8.4, 180, 1, 3);
  k("el_duvari", -5.7, 7.7, 180, 1, 3);
  cember(k, "kule_sutun", 8, 15, { bas: 0.3927, s: [0.92, 0.92], f: 0, bosluk: (a) => a > 335 || a < 25 });
  k("statue", -7.4, 11.4, 150, 1, 3); k("statue", 7.4, 11.4, 210, 1, 3); k("bank", -8.6, 0, 100, 1, 3); k("bank", 8.6, 0, 260, 1, 3);
  cember(k, "wall", 8, 18.4, { bas: 0.3927, s: [1, 1], bosluk: (a) => a > 150 && a < 210 });
  /* Aradaki yamaçlar: her yerin kendi ormanı */
  const AGAC = [["pine_snow", "rock_snow", "pine_a"], ["pine_a", "rock_b", "dead_tree"], ["dead_tree", "rock_b", "pine_b"], ["shadow_tree", "rock_b", "pine_b"], ["pine_a", "oak", "pine_b"], ["dead_tree", "rock_b", "pine_a"]];
  for (let n = 0, i = 0; n < 190 && i < 9000; i++) {
    const x = r() * 176 - 88, w = r() * 176 - 88, u = alan(y, x, w);
    if (u < 2.2 || u > 26 || O.some(([a, b]) => Math.abs(x - a) < 6.5 && w < b - 15 && w > b - 27) || dolu.some(([p, q, t]) => Math.hypot(x - p, w - q) < 2.5 + t)) continue;
    let no = 0, en = 1e9;
    O.forEach(([a, b], j) => { const m = Math.hypot(x - a, w - b); if (m < en) (en = m), (no = j); });
    const m = AGAC[no][r() < 0.62 ? 0 : r() < 0.4 ? 1 : 2];
    ekle(m, x, w, r() * 360, (m.startsWith("rock") ? 0.8 : 1.05) + r() * 0.6, no === 0 ? 1 : no === 3 ? 2 : 0);
    dolu.push([x, w, 1]);
    n++;
  }
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283 + 0.1; ekle(i % 3 ? "mountain" : "peak", Math.sin(a) * 172, Math.cos(a) * 172, r() * 360, 0.85 + r() * 0.4, i % 3); }
};
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const z = JSON.parse(metin["Data/zone"]), c = (a) => ({ t: "c", a, b: 0 });
  Object.assign(z.colliders, { ag: null, yumurta: c(0.95), koza: c(0.5), dikit: c(1.05), ejder_yuva: c(1.5), hazine: c(1.35), muhur_tasi: c(0.75), mancinik: { t: "b", a: 1.0, b: 1.7 }, kocbasi: { t: "b", a: 1.15, b: 2.3 }, kale_kapi: null, sancak_diregi: c(1.35), kitaplik: { t: "b", a: 1.25, b: 0.34 }, davul: c(1.05), ocak: c(3.45), pervaz: { t: "b2", a: 0.78, b: 0.2 }, kapi_kanat: { t: "b", a: 1.1, b: 0.2 }, el_duvari: { t: "b", a: 1.75, b: 0.35 } });
  for (const id of Object.keys(YER)) {
    const y = PLAN[id], r = tohum(y.x * 3 + y.z * 7 + 11), dolu = [];
    const ekle = (m, x, w, don = r() * 360, s = 1, f = 3, yuk) => z.props.push({ m, x: +(y.x + x).toFixed(2), z: +(y.z + w).toFixed(2), r: +don.toFixed(1), s: +s.toFixed(2), f, ...(yuk !== undefined ? { y: +yuk.toFixed(2) } : {}) });
    y.oda.forEach((ad, i) => { const q = odaYeri(y, i); z.regions.unshift({ name: ad, x: y.x + q[0], z: y.z + q[1], r: (id === "kale" ? 16 : q[2]) + 2 }); });
    z.regions.push({ name: YER[id].ad, x: y.x, z: y.z, r: 90 });
    /** Duvar dibine (ic: iç uzaklık aralığı) ya da duvarın içine saç; bakis: duvara dik dursun */
    const serp = (m, n, { a = -2.2, b = -0.8, s = [0.8, 1.2], f = 2, ara = 1.6, bakis = false, yuk, bolge, yolsuz = true } = {}) => {
      for (let k = 0, i = 0; k < n && i < n * 260; i++) {
        const x = bolge ? bolge[0] + (r() * 2 - 1) * bolge[2] : r() * 130 - 65, w = bolge ? bolge[1] + (r() * 2 - 1) * bolge[2] : r() * 150 - 72, d = alan(y, x, w);
        if (d < a || d > b || dolu.some(([p, q, t]) => Math.hypot(x - p, w - q) < ara + t) || (yolsuz && yolda(y, x, w) < 0.6) || (y.kapi ?? []).some(([p, q]) => Math.hypot(x - p, w - q) < 5.5)) continue;
        const h = 0.3, gx = alan(y, x + h, w) - alan(y, x - h, w), gz = alan(y, x, w + h) - alan(y, x, w - h);
        ekle(m, x, w, bakis ? (Math.atan2(-gx, -gz) * 180) / Math.PI : r() * 360, s[0] + (s[1] - s[0]) * r(), f, yuk?.(d));
        dolu.push([x, w, ara * 0.5]);
        k++;
      }
    };
    if (id === "magara") {
      serp("dikit", 30, { a: -1.6, b: 0.6, s: [0.7, 1.5], ara: 2.2 });
      serp("ag", 22, { a: 0.1, b: 0.9, s: [0.75, 1.25], ara: 2.6, bakis: true, f: 2, yolsuz: false, yuk: () => 0.2 });
      serp("koza", 12, { a: -2.2, b: -0.9, s: [0.85, 1.15], bolge: [10, 17, 14], ara: 1.5 });
      serp("koza", 8, { a: -2, b: -0.9, s: [0.8, 1.1], ara: 2 });
      serp("yumurta", 9, { a: -2.4, b: -1.1, s: [0.7, 1.15], bolge: [-31, 1, 15], ara: 1.9 });
      serp("yumurta", 7, { a: -2.6, b: -1.2, s: [0.8, 1.3], bolge: [2, 55, 19], ara: 2.2 });
      serp("crystal", 20, { a: -1.5, b: 0.3, s: [0.9, 1.7], ara: 2.4 });
      serp("big_mushroom", 15, { a: -1.8, b: -0.4, s: [0.7, 1.3], ara: 2.2 });
      serp("mushroom", 26, { a: -3, b: -0.4, ara: 0.8 });
      serp("bones", 16, { a: -5, b: -1.2, ara: 1.2 });
      serp("rock_c", 26, { a: -1.4, b: 0.5, ara: 1.4 });
      serp("skull", 2, { a: -3.2, b: -2, s: [0.5, 0.7], ara: 3 });
      ekle("torch", -3.6, -54, 0); ekle("torch", 3.4, -54, 0); ekle("torch", -4.4, -40.2, 0); ekle("torch", 2.6, -42, 0);
    } else if (id === "in") {
      for (const [x, w, s] of [[17, 14.5, 1.5], [8, 3, 1.35], [2, 17.5, 1.5], [-3, 6, 1.2], [12, 9.6 + 9, 1.1], [23, -2.6, 1.1]]) { ekle("lav_gol", x, w, r() * 360, s, 0); dolu.push([x, w, 3]); }
      for (const [x, w, s] of [[-14, 60, 1.05], [17, 50, 0.95], [44, 6, 0.95], [-10, -24, 0.7], [-26, 14, 0.7]]) { ekle("lav_gol", x, w, r() * 360, s, 0); dolu.push([x, w, 3]); }
      for (const [x, w, s] of [[-7, 72, 1.25], [3, 73.5, 1.4], [11, 70.5, 1.15], [16, 65, 0.9], [-13, 68.5, 0.9]]) { ekle("hazine", x, w, r() * 360, s, 3); dolu.push([x, w, 1.6 * s]); }
      ekle("ejder_yuva", 17.5, 58, 40, 1.1, 0); ekle("ejder_yuva", -14.5, 51.6, 200, 1.0, 0); dolu.push([17.5, 58, 2], [-14.5, 51.6, 2]);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.5; ekle("kule_sutun", 33 + Math.sin(a) * 11.6, 1 + Math.cos(a) * 11.6, 0, 1, 0); dolu.push([33 + Math.sin(a) * 11.6, 1 + Math.cos(a) * 11.6, 1]); }
      for (const [x, w] of [[-5, 41], [4.5, 39.4]]) { ekle("kule_sutun", x, w, 0, 1.05, 0); dolu.push([x, w, 1]); }
      ekle("ribs", -7, -36, 60, 1.35, 3); ekle("skull", 7, -20, 210, 1.05, 3); ekle("ribs", 13, 62, 150, 1.1, 3); dolu.push([-7, -36, 3], [7, -20, 3], [13, 62, 3]);
      serp("dikit", 26, { a: -1.5, b: 0.7, s: [0.8, 1.6], ara: 2.2, f: 0 });
      serp("bazalt", 18, { a: -1, b: 0.8, s: [0.7, 1.2], ara: 2.4, f: 0 });
      serp("lava_rock", 14, { a: -1.4, b: 0.4, s: [0.6, 1.1], ara: 2.2, f: 0 });
      serp("vent", 6, { a: -3, b: -1.6, s: [0.6, 0.9], ara: 3, f: 0 });
      serp("bones", 20, { a: -7, b: -1.2, ara: 1.4, f: 3 });
      serp("rock_c", 20, { a: -1.4, b: 0.5, ara: 1.4, f: 0 });
      ekle("torch", -4, -56, 0); ekle("torch", 4, -56, 0);
    } else if (id === "kale") {
      const sur = (x, w, don, s = 1) => ekle("wall", x, w, don, s, 3);
      ekle("gatehouse", 0, -6, 0, 1, 3);
      for (const k of [-1, 1]) {
        for (let i = 0; i < 2; i++) sur(k * (11.3 + i * 6.3), -6, 0);
        ekle("tower", k * 24.2, -6, 0, 1.05, 3);
        for (let i = 0; i < 6; i++) sur(k * 24.2, -0.6 + i * 6.2, 90);
        ekle("tower", k * 24.2, 35.6, 0, 1.05, 3);
        for (let i = 0; i < 3; i++) sur(k * (7.4 + i * 6.3), 33.6, 0);
        ekle("gate_post", k * 4.2, 32.6, 0, 1.15, 3);
        for (let i = 0; i < 4; i++) { const a = (k * (34 + i * 30) * Math.PI) / 180; ekle("wall", Math.sin(a) * 17.4, 55 + Math.cos(a) * 17.4, (a * 180) / Math.PI, 1.02, 3); }
        ekle("banner_shadow", k * 5, -11.6, 0, 1.15, 2); ekle("banner_shadow", k * 6.4, 31.2, 0, 1.1, 2);
        for (let i = 0; i < 4; i++) { ekle("column", k * 10.6, 44.5 + i * 6.4, 0, 1, 3); }
        ekle("brazier", k * 6.2, 62.8, 0, 1.1, 3); ekle("brazier", k * 15.6, 6, 0, 1.1, 3); ekle("brazier", k * 15.6, 28, 0, 1.1, 3); ekle("banner_shadow", k * 3.6, 66.6, 180, 1.2, 2);
        ekle("torch", k * 3.6, -10.4, 0); ekle("tower", k * 8.8, -6, 0, 0.9, 3);
        ekle("mancinik", k * 15.5, -44, k * -8, 1.05, 3); ekle("tent", k * 17, -63, k * -30, 1.1, 3); ekle("tent", k * 9.6, -68.5, k * -16, 1, 3); ekle("torch", k * 6, -61, 0); ekle("palisade", k * 13.4, -57.4, 0, 1.1, 3); ekle("palisade", k * 17, -57.4, 0, 1.1, 3);
        for (const [x, w, don] of [[7.5, -32, 14], [15, -25, -20], [20, -36, 30], [10.5, -19, 8]]) ekle("barricade", k * x, w, k * don, 1, 3);
        ekle("crate", k * 18.8, 12, 20, 1, 3); ekle("barrel", k * 19.4, 14, 0, 1, 3); ekle("cart", k * 17.2, 22, k * 70, 1, 3); ekle("saman", k * 18.5, 27, 0, 1, 3);
      }
      ekle("kocbasi", 5.2, -24, -6, 1, 3); ekle("kule_taht", 0, 66.2, 180, 1.05, 2); ekle("castle_shadow", 0, 88, 180, 1, 2);
      for (const [x, w, s] of [[-14, -37, 1], [9, -50, 0.8], [-6, -21, 0.9]]) ekle("bones", x, w, r() * 360, s, 3);
      const tepe = (m, n, a, b, s, ara) => { for (let k = 0, i = 0; k < n && i < n * 80; i++) { const x = r() * 180 - 90, w = r() * 180 - 90, d = dis(y, x, w); if (d < a || d > b || dolu.some(([p, q, t]) => Math.hypot(x - p, w - q) < ara + t)) continue; ekle(m, x, w, r() * 360, s[0] + (s[1] - s[0]) * r(), 2); dolu.push([x, w, ara * 0.5]); k++; } };
      tepe("pine_a", 34, 5, 34, [0.9, 1.5], 3.4); tepe("pine_b", 30, 5, 34, [0.9, 1.5], 3.4); tepe("rock_b", 20, 3, 30, [0.8, 1.7], 3.4); tepe("dead_tree", 12, 2, 20, [0.9, 1.3], 3);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; ekle(i % 3 ? "mountain" : "peak", Math.sin(a) * 178, Math.cos(a) * 178, r() * 360, 0.85 + r() * 0.35, 2); }
    } else if (id === "ani") {
      aniYeri(y, r, ekle, dolu);
    } else if (id === "ova") {
      ekle("monument", 0, 0, 20, 1.15, 3); dolu.push([0, 0, 4]);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.4, u = 12.4; ekle(i % 3 ? "column" : "column_broken", Math.sin(a) * u, Math.cos(a) * u, 0, 1, 3); dolu.push([Math.sin(a) * u, Math.cos(a) * u, 1]); }
      for (const [x, w, don] of [[-24, -16, 30], [26, -20, -24], [-28, 18, 64], [22, 24, -50], [4, 34, 4], [-6, -31, 8]]) { ekle("wall_ruin", x, w, don, 1.3, 3); ekle("wall_ruin", x + 3.4 * Math.cos((don * Math.PI) / 180), w - 3.4 * Math.sin((don * Math.PI) / 180), don + 6, 1.1, 3); dolu.push([x, w, 4]); }
      for (const [x, w, m, f] of [[-16, -33, "banner_shadow", 2], [17, -34, "banner_ice", 1], [-37, 4, "banner_shadow", 2], [38, 6, "banner_ice", 1], [-14, 38, "banner_ice", 1], [16, 40, "banner_shadow", 2]]) { ekle(m, x, w, r() * 360, 1.15, f); dolu.push([x, w, 1]); }
      ekle("ribs", 32, -4, 40, 1.4, 3); ekle("skull", -34, -10, 120, 1.1, 3); dolu.push([32, -4, 3], [-34, -10, 3]);
      const sac = (m, n, a, b, s, ara, f = 3) => { for (let k = 0, i = 0; k < n && i < n * 90; i++) { const x = r() * 170 - 85, w = r() * 170 - 85, d = alan(y, x, w); if (d < a || d > b || dolu.some(([p, q, t]) => Math.hypot(x - p, w - q) < ara + t)) continue; ekle(m, x, w, r() * 360, s[0] + (s[1] - s[0]) * r(), f); dolu.push([x, w, ara * 0.5]); k++; } };
      sac("grave", 9, -44, -8, [0.9, 1.1], 3); sac("dead_tree", 12, -40, -4, [0.9, 1.3], 3.4, 0); sac("bones", 16, -46, -3, [0.8, 1.2], 1.6); sac("brazier", 6, -36, -16, [1, 1.1], 5); sac("rock_b", 9, -42, -5, [0.7, 1.1], 3.6, 0); sac("rock_c", 26, -46, -1, [0.8, 1.4], 1.4, 0); sac("statue", 3, -34, -14, [1, 1.1], 5);
      sac("rock_b", 34, 0.5, 9, [1.3, 2.4], 3, 0); sac("dead_tree", 26, 4, 30, [1, 1.6], 3.4, 0);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283 + 0.2; ekle(i % 3 ? "mountain" : "peak", Math.sin(a) * 176, Math.cos(a) * 176, r() * 360, 0.8 + r() * 0.4, 0); }
    } else {
      for (const [x, w, s] of [[-24, -30, 6], [26, -12, 6.5], [-28, 14, 6.5], [24, 34, 6], [-2, 72, 5], [2, -74, 5], [-52, -14, 6], [54, 14, 6]]) ekle("lav_gol", x, w, r() * 360, s, 0, 0.6);
      for (const k of [-1, 1]) {
        for (let i = 0; i < 4; i++) { ekle("gate_post", k * 5.5, -32 + i * 5.6, 0, 0.55, 3); ekle("gate_post", k * 5.5, 32 - i * 5.6, 0, 0.55, 3); }
        for (const [q, f] of [[-1, 1], [1, 0]]) { ekle("tent", k * 8.6, q * 53, q < 0 ? k * -36 : k * 36 + 180, 1, f || 2); ekle(f ? "banner_ice" : "banner_shadow", k * 4.6, q * 57.4, q < 0 ? 0 : 180, 1.2, f); ekle("brazier", k * 9.8, q * 41, 0, 1.1, f); ekle("barricade", k * 7.4, q * 37.6, k * 24, 0.9, 3); }
        ekle("brazier", k * 9.6, 0, 0, 1.15, 3); ekle("banner_shadow", 0, k * 10.2, k < 0 ? 0 : 180, 0.01, 3);
      }
      ekle("arch", 0, -33.4, 0, 1.9, 3); ekle("arch", 0, 33.4, 0, 1.9, 3);
      ekle("sancak_diregi", 0, 0, 22, 1, 3);
      for (let i = 0; i < 46; i++) { const a = r() * 6.283, u = 30 + r() * 50, x = Math.sin(a) * u, w = Math.cos(a) * u; if (alan(y, x, w) < 9) continue; ekle(i % 3 ? "bazalt" : "rock_b", x, w, r() * 360, 2.2 + r() * 4, 0, -1); }
      for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; ekle(i % 2 ? "cliff" : "rock_b", Math.sin(a) * (84 + r() * 8), Math.cos(a) * (84 + r() * 8), r() * 360, 3.2 + r() * 2.4, 0, -4); }
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.3; ekle("spire", Math.sin(a) * 175, Math.cos(a) * 175, r() * 360, 0.8 + r() * 0.35, 0); }
    }
  }
  metin["Data/zone"] = JSON.stringify(z);
};

/* ---------- Dar zemin: yalnız yürünen yerin ve duvarının çevresi örülür ---------- */
const kurDar = (d, zone) => {
  const y = d.ek.plan, h = 0.8, n = Math.ceil(160 / h), pay = y.tur === "ucurum" ? 8 : 6.2, no = new Map(), P = [], UV = [], I = [];
  const nokta = (i, j) => {
    const k = i * 1000 + j;
    let q = no.get(k);
    if (q === undefined) {
      const x = -80 + i * h, z = -80 + j * h;
      q = P.length / 3;
      P.push(-(x + d.x), zone.Height(x + d.x, z + d.z), z + d.z);
      UV.push((x / YARI + 1) / 2, (z / YARI + 1) / 2);
      no.set(k, q);
    }
    return q;
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = -80 + (i + 0.5) * h, z = -80 + (j + 0.5) * h;
      if (alan(y, x, z) > pay && cukur(y, x, z) > pay) continue;
      const a = nokta(i, j), b = nokta(i + 1, j), c = nokta(i + 1, j + 1), e = nokta(i, j + 1);
      I.push(a, b, c, a, c, e);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(UV, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) {
    for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
    g.setIndex(I);
    g.computeVertexNormals();
  }
  globalThis.$doku.yer[d.id] = { x: d.x, z: d.z };
  const m = new T.Mesh(g, R.zemin("Textures/diyar_" + d.id));
  m.receiveShadow = true;
  m.castShadow = y.tur === "duvar";
  R.scene.add(m);
  return m;
};

/* ---------- Kapılar: mağarada ağ, inde kor perde ---------- */
const PERDE = () => new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 }, uA: { value: 1 } },
  vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
  fragmentShader: `uniform float uT, uA; varying vec2 vU;
float h( vec2 p ){ p = fract( p * vec2( .1031, .1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.y ); }
float g( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + vec2( 1, 1 ) ), f.x ), f.y ); }
void main(){ vec2 p = vec2( vU.x * 9., vU.y * 4.5 - uT * 1.9 ); float n = g( p + g( p * .7 + uT * .3 ) * 1.6 ) * .6 + g( p * 2.3 - vec2( 0., uT * 1.6 ) ) * .4;
float ke = smoothstep( 0., .12, vU.x ) * smoothstep( 1., .88, vU.x ), a = smoothstep( .28, .78, n + ( .62 - vU.y ) * .75 ) * ke * smoothstep( 1., .72, vU.y );
vec3 c = mix( vec3( .85, .10, .02 ), vec3( 1.6, .72, .20 ), smoothstep( .35, 1., a * ( 1.25 - vU.y ) ) ); gl_FragColor = vec4( c * a * uA * 1.25, 1. ); }`,
});
const K = { d: null, l: [] };
const kapiSil = () => {
  for (const k of K.l) k.n ? U.Object.Destroy(k.n.gameObject ?? k.n) : (R.scene.remove(k.m), k.m.geometry.dispose(), k.m.material.dispose());
  K.l = [];
  K.d = null;
};
const kapiKur = (w, d, zone) => {
  kapiSil();
  K.d = d;
  for (const [x, z, don, s, k] of d.ek.plan.kapi) {
    const y = zone.Height(d.x + x, d.z + z);
    if (d.id === "magara") {
      const n = assets.spawn("ag", w.transform);
      n.transform.position = new U.Vector3(d.x + x, y - 0.1, d.z + z);
      n.transform.rotation = U.Quaternion.Euler(0, don, 0);
      n.transform.localScale = new U.Vector3(s, s, s);
      const n2 = assets.spawn("ag", w.transform);
      n2.transform.position = new U.Vector3(d.x + x, y - 0.05, d.z + z);
      n2.transform.rotation = U.Quaternion.Euler(0, don + 180, 0);
      n2.transform.localScale = new U.Vector3(s * 0.92, s * 0.92, s);
      K.l.push({ n, k, s, a: 1, x, z }, { n: n2, k, s: s * 0.92, a: 1, x, z });
    } else {
      const m = new T.Mesh(new T.PlaneGeometry(10.5 * s, 5.4), PERDE());
      m.position.set(-(d.x + x), y + 2.6, d.z + z);
      m.rotation.y = (-don * Math.PI) / 180;
      m.renderOrder = 5;
      R.scene.add(m);
      K.l.push({ m, k, a: 1, x, z });
    }
  }
};
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, zone = s.Data.Zone, d = diyar(s.SelfPos);
  if (!d?.ek) return void (K.d && kapiSil());
  if (K.d !== d) kapiKur(this, d, zone);
  const asama = zone.$asama?.[d.id] ?? 99;
  for (const k of K.l) {
    const kapali = asama < k.k;
    k.a += ((kapali ? 1 : 0) - k.a) * (1 - Math.exp(-3.2 * dt));
    if (k.n) {
      const gor = k.a > 0.03;
      if (k.gor !== gor) k.n.gameObject.SetActive((k.gor = gor));
      k.n.transform.localScale = new U.Vector3(k.s, k.s * Math.max(0.04, k.a), k.s);
    } else {
      k.m.visible = k.a > 0.02;
      k.m.material.uniforms.uA.value = k.a;
      k.m.material.uniforms.uT.value = U.Time.time % 600;
    }
    if (!kapali && k.acik === false) {
      const y = this.fx.Ground(V(d.x + k.x, d.z + k.z));
      this.fx.Sparks(new U.Vector3(y.x, y.y + 1.6, y.z), d.id === "magara" ? new U.Color(0.9, 0.95, 1) : new U.Color(1, 0.5, 0.15), 26, 4);
      this.sound.Play("fire", 0.7, 0, 0.7);
    }
    k.acik = !kapali;
  }
});
yontem(E.WorldRenderer, "End", function (eski) {
  kapiSil();
  eski();
});

/* Kapalı yerde gök görünmez */
R.hooks.push(() => {
  const s = window.eldoria.root?.Session, d = s?.InWorld ? diyar(s.SelfPos) : null, g = d?.ek?.gok, u = R.isik().gok;
  if (g && u) u.uTint.value.setRGB(...g);
});

/* ---------- OTO: zindanda, kuşatmada ve köprüde de çalışır; oda bitince sonrakine kendisi yürür ---------- */
const mesafe = (a, b) => Math.hypot(a.X - b.X, a.Z - b.Z);
/** Odaları birleştiren yol boyunca yürünecek sıradaki nokta. i: hedef oda */
export const odayaYol = (y, p, i, durak) => {
  const [cx, cz, r] = durak ?? y.daire[i + 1], [ax, az] = durak ? [durak[0], durak[1] - 20] : y.daire[i], x = p.X - y.x, z = p.Z - y.z;
  if (Math.hypot(x - cx, z - cz) < (r ?? 12) - 3) return null;
  const t = Math.max(0, Math.min(1, ((x - ax) * (cx - ax) + (z - az) * (cz - az)) / ((cx - ax) ** 2 + (cz - az) ** 2))), ux = ax + (cx - ax) * t, uz_ = az + (cz - az) * t;
  if (Math.hypot(x - ux, z - uz_) > 1.6) return V(y.x + ax + (cx - ax) * Math.min(1, t + 0.05), y.z + az + (cz - az) * Math.min(1, t + 0.05));
  return V(y.x + cx, y.z + cz);
};
yontem(E.World, "StepAutoHunt", function (eski, p) {
  const s = this.sinama, t = s && ETKINLIK[s.tur], d = t?.ek ? diyar(p.Pos) : null;
  if (!d || d.id !== t.ek) return eski(p);
  if (p.Hp < p.MaxHp * 0.45 && this.Time >= p.PotionReady) {
    const i = p.C.Bag.findIndex((q) => q?.Def.Heal > 0);
    if (i >= 0) this.UseItem(p, i, null);
  }
  const yol = t.otoYer?.call(this, s, p);
  let n = this.Target(p, p.Target);
  if (!(n instanceof E.Monster) || mesafe(n.Pos, p.Pos) > 24) {
    n = this.NearestMonster(p.Pos, 12, (i) => i.Target === p.Id && this.CanHit(p, i) && !i.$gec) ?? (yol && s.faz === "savas" ? null : this.NearestMonster(p.Pos, 30, (i) => i.Sinama && this.CanHit(p, i) && !i.$gec));
    p.Target = n?.Id ?? 0;
  }
  if (n) {
    if (p.IntentSkill < 0 && this.AutoSkill(p, n)) return;
    if (p.IntentTarget !== n.Id || this.Time > p.IntentUntil - 1) (p.IntentTarget = n.Id), (p.IntentSkill = -1), (p.IntentUntil = this.Time + 4);
  } else if (yol) {
    E.World.ClearIntent(p);
    p.AutoMove = true;
    this.WalkTo(p, yol, p.Speed, 0.42, 0.8);
  }
});

/* ---------- Giriş, çıkış, ölüm ---------- */
const MEYDANDA = new Set([0]); // Kadim Sınama: istediğin dalgada bırakıp çıkabilirsin
/** N 0: bulunduğun ek yerden krallığına dön. */
KOMUT.zcik = function (p) {
  if (!diyar(p.Pos)?.ek) return;
  if (this.sinama?.tur === "sefer") return KOMUT.sfr.call(this, p, { N: 3 });
  this.EvineGonder(p);
  this.Emit(Object.assign(new E.GameEvent(), { T: "gec", N: 0, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
  p.Touch();
};
yontem(E.World, "AddPlayer", function (eski, c) {
  const p = eski(c);
  if (diyar(p.Pos)?.ek) {
    const ev = this.Zone.Home(p.Side);
    p.Pos = this.Zone.Resolve(ev.Spawn, 0.42);
    p.Yaw = ev.SpawnYaw;
  }
  return p;
});
yontem(E.Hud, "$ctor", function (eski, kok) {
  eski(kok);
  const b = Btn("Buradan çık", "btn small ek-cik hidden", () => {
    const s = oyun().Session;
    if (!this.$sinama) return s?.Request("zcik", 0, 0, "");
    /* Süren mücadeleden yanlışlıkla çıkılmasın: iki dokunuş */
    const n = performance.now();
    if (n < (this.$cikEmin ?? 0)) return (this.$cikEmin = 0), s?.Request("sina", 0, 2, "");
    this.$cikEmin = n + 3000;
    b.text = "Emin misin?";
    setTimeout(() => (b.text = "Buradan çık"), 3000);
  });
  kok.el.append(b.el);
  this.$ekCik = b;
  return this;
});
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  eski(s, ...a);
  const g = (this.$sinama ? MEYDANDA.has(this.$sinama.tur) : !!diyar(s.SelfPos)?.ek) && !s.Latest.Dead;
  if (this.$ekG !== g) Show(this.$ekCik, (this.$ekG = g));
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.ek-cik { position: absolute; left: 50%; top: 118px; transform: translateX(-50%); z-index: 3; }
.hud .ek-cik.hidden { display: none; }` }));
