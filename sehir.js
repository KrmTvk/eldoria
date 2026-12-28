// ELDORIA 0.8.0: dolu başkentler. Pazar tezgâhları, çeşme, fenerler, ağaçlar ve meydanda gezen gezginler.
import { yontem, V, Box, Text, Btn, Icon, Show, adli, oyun } from "./yenilikler.js";
import { PLANLAR } from "./yer_motoru.js";
const { U, E, R } = window.eldoria;

/* Başkentin krokisi: Ateş ülkesine göre yazılır (x sağ, z kapıya doğru), öteki ülkeler için döndürülür. */
export const TEZGAHLAR = [
  { id: "azik", ad: "Azık Tezgâhı", m: "tezgah_meyve", x: 13.07, z: 5.02, satici: "Gökçe", model: "npc_merchant_k", ikon: "azik" },
  { id: "silah", ad: "Çelik Tezgâhı", m: "tezgah_silah", x: 5.92, z: 12.69, satici: "Baran", model: "npc_smith", ikon: "sword" },
  { id: "kumas", ad: "Zırh ve Kumaş", m: "tezgah_kumas", x: -5.02, z: 13.07, satici: "Selcen", model: "npc_trainer_k", ikon: "armor" },
  { id: "iksir", ad: "İksir Tezgâhı", m: "tezgah_iksir", x: -6.36, z: -12.47, satici: "Umay", model: "npc_healer", ikon: "potion_hp" },
  { id: "maden", ad: "Taş ve Tılsım", m: "tezgah_comlek", x: 13.07, z: -5.02, satici: "Yaman", model: "npc_merchant", ikon: "ore" },
  { id: "balik", ad: "Balıkçı", m: "tezgah_balik", x: -13.07, z: -5.02, satici: "Doruk", model: "npc_merchant", ikon: "balik" },
];
export const bak = (x, z) => (Math.atan2(-x, -z) * 180) / Math.PI;
/** Diyarlara açılan geçidin başkentteki yeri (saray yolunun yanında) */
export const GECIT = [7.26, -14.26];
/* 2.7.5: meydan büyüdü. Kroki aynı kalır, iki başkentte 1,3 katına açılır; surların dışında açılma yavaş yavaş biter. */
export const BUYUK = 1.3;
const SUR = 27, DIS = 44;
export const buyut = (x, z) => {
  const r = Math.hypot(x, z);
  if (r >= DIS) return [x, z];
  const k = r <= SUR ? BUYUK : (SUR * BUYUK + ((r - SUR) * (DIS - SUR * BUYUK)) / (DIS - SUR)) / r;
  return [x * k, z * k];
};
/** 3.1.0: kendi haritası olan başkent aynı yönde bu kadar uzağa taşınır (kent.js, veri kurulduktan sonra) ve planı bolge_plan.js'ten gelir */
export const KENT_UZAK = [0, 0, 0], KENT_PLAN = [null, null, null];
/** Krokideki noktayı ülke f'nin başkentine taşır. */
export const yerlestir = (f, x, z) => kroki(f, ...((f === 1 || f === 2) && !KENT_UZAK[f] ? buyut(x, z) : [x, z]));
/** Büyütmeden, metresi metresine */
export const kroki = (f, x, z) => krokiAna(f, x, z - KENT_UZAK[f]);
/** Ana haritadaki köşe: başkent taşınsa da değişmez */
export const krokiAna = (f, x, z) => {
  const a = (f * 120 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), X = x, Z = z - 108;
  return [X * c + Z * s, -X * s + Z * c];
};
/** Tezgâhın krokideki yeri ve baktığı yön */
export const tezgahDur = (f, t) => { const p = KENT_PLAN[f]?.tezgah[TEZGAHLAR.indexOf(t)]; return p ? { x: p[0], z: p[1], yaw: p[2] } : { x: t.x, z: t.z, yaw: bak(t.x, t.z) }; };

/* Kanlı Kale'deki eski tezgâh yerleri (TEZGAHLAR sırasıyla) */
const ESKI_YER = [[11.4, 5.9], [8.0, 10.2], [-8.0, 10.2], [-11.6, 6.1], [11.9, -6.2], [-11.9, -3.4]];
/* Görevlilerin yeri: herkesin kendi köşesi var, en yakın iki kişinin arası yedi metre. Kalanları krallik.js, gelisim.js ve yoldas.js koyar. */
const GOREVLI = { officer: [-10.2, 0], merchant: [10.2, 0], smith: [-11.17, 6.45], healer: [-12.08, -10.5] };
const TASI = { forge: [-12.99, 7.5], well: [18.6, 6] };
/** İki başkentin surunu, evini, ağacını dışa açar. Saray, göller ve kayalık yerinde kalır. */
const buyutKent = (z) => {
  const goller = z.props.filter((p) => p.m === "pool");
  for (const f of [1, 2]) {
    const a = (f * 120 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), yerel = (p) => [p.x * c - p.z * s, p.x * s + p.z * c + 108];
    const yaz = (p, x, y) => (([X, Z]) => ((p.x = +X.toFixed(2)), (p.z = +Z.toFixed(2)), p))(yerlestir(f, x, y));
    z.props = z.props.filter((p) => {
      const [x, y] = yerel(p), r = Math.hypot(x, y);
      if (r >= DIS || /^(castle|cliff|pool|maden)/.test(p.m)) return true;
      if (/^banner_/.test(p.m) && Math.abs(Math.abs(x) - 6.2) < 0.3 && y < -13) return false; // hükümdarın yanı ferah kalsın
      if (TASI[p.m]) return yaz(p, ...TASI[p.m]), p.m === "forge" && (p.r = +((bak(...TASI.forge) + f * 120 + 360) % 360).toFixed(1)), true;
      if (/^house_/.test(p.m) && y < 0) return yaz(p, 16 * Math.sign(x), -12), true;
      yaz(p, x, y);
      if (/^(wall|tower|gatehouse)$/.test(p.m)) p.s = +((p.s ?? 1) * BUYUK).toFixed(2);
      else if (r > SUR - 2 && goller.some((g) => Math.hypot(g.x - p.x, g.z - p.z) < 4.2 * (g.s ?? 1) + 0.8)) return false; // suya giren ağaç
      return true;
    });
    for (const [rol, [x, y]] of Object.entries(GOREVLI)) {
      const n = z.npcs.find((q) => q.id === rol + ["_fire", "_ice", "_shadow"][f]);
      if (n) yaz(n, x, y), (n.yaw = +((bak(x, y) + f * 120 + 360) % 360).toFixed(1));
    }
    for (const q of z.spawns) { // surların dibindeki sürüler bir adım geriler
      const [x, y] = yerel(q), r = Math.hypot(x, y);
      if (r < 46) { const [X, Z] = kroki(f, (x * (r + 3)) / r, (y * (r + 3)) / r); (q.x = +X.toFixed(2)), (q.z = +Z.toFixed(2)); }
    }
    const ev = z.safe.find((q) => q.f === f);
    ev.r = 33;
    for (const q of z.regions) if (Math.hypot(q.x - ev.x, q.z - ev.z) < 1 && q.r > 20) q.r = 34;
  }
};

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki?.(metin);
  const z = JSON.parse(metin["Data/zone"]);
  const kutu = (a, b) => ({ t: "b", a, b }), yuvarlak = (a) => ({ t: "c", a, b: 0 });
  Object.assign(z.colliders, {
    ...Object.fromEntries(TEZGAHLAR.map((t) => [t.m, kutu(1.85, 1.15)])),
    cesme: yuvarlak(2.4), fener: yuvarlak(0.26), bayrak_ip: { t: "b2", a: 4.6, b: 0.2 }, saksi: kutu(0.9, 0.36), bank: kutu(0.95, 0.32), saman: kutu(1.2, 0.6), kiraz: yuvarlak(0.5), iskele: null,
  });
  // Meydanda tezgâhların yerini tutan eski parçalar kalkar
  const eskiler = new Set(["stall", "barrel", "crate", "cart", "dummy"]);
  z.props = z.props.filter((p) => !(eskiler.has(p.m) && z.safe.some((s) => Math.hypot(p.x - s.x, p.z - s.z) < 18)));
  { // Kanlı Kale'nin eski düzeni yerinde kalır
    const f = 0;
    const koy = (m, x, y, r = 0, s = 1) => {
      const [X, Z] = yerlestir(f, x, y);
      z.props.push({ m, x: +X.toFixed(2), z: +Z.toFixed(2), r: +(((r + f * 120) % 360) + 360).toFixed(1) % 360, s, f });
    };
    TEZGAHLAR.forEach((t, i) => koy(t.m, ...ESKI_YER[i], bak(...ESKI_YER[i])));
    koy("cesme", 0, 0);
    for (const a of [17, 73, 107, 163]) for (const s of [1, -1]) koy("fener", Math.sin((a * s * Math.PI) / 180) * 15.6, Math.cos((a * s * Math.PI) / 180) * 15.6, a * s + 90);
    koy("bayrak_ip", 0, -16.2);
    koy("bayrak_ip", 16.4, 0, 90);
    koy("bayrak_ip", -16.4, 0, 90);
    koy("bayrak_ip", 0, 17.4);
    for (const s of [1, -1]) {
      koy("bank", 5.1 * s, 2.6, bak(5.1 * s, 2.6));
      koy("bank", 5.1 * s, -2.6, bak(5.1 * s, -2.6));
      if (s < 0) koy("saksi", 8.2 * s, -13.0, bak(8.2 * s, -13.0));
      koy("saksi", 14.7 * s, 5.1, 90);
      koy("saksi", 4.9 * s, 14.4, 12 * s);
      koy("kiraz", 19.2 * s, -7.8, 40 * s, 0.95);
      koy("kiraz", 18.7 * s, 8.8, 130 * s, 0.88);
      koy("kiraz", 9.6 * s, 18.4, 220 * s, 0.92);
      koy("kiraz", 11.2 * s, -17.0, 310 * s, 1);
      koy("barrel", 14.4 * s, 7.6, 20);
      koy("crate", 13.4 * s, 8.6, 35);
      koy("crate", 10.6 * s, 11.8, 12);
      koy("barrel", 14.3 * s, -8.2, 70);
      koy("flowers", 7.2 * s, 17.0, 0, 1.2);
    }
    koy("saman", 18.2, 3.9, 60);
    koy("saman", -18.0, -4.6, 120);
    koy("dummy", -18.4, 4.4, 90);
    koy("dummy", -18.9, 6.3, 80);
    koy("cart", -8.6, -15.8, 300);
    for (let i = 0; i < 34; i++) {
      const a = i * 2.399, r = 17.4 + ((i * 7) % 11) * 0.42;
      const x = Math.sin(a) * r, y = Math.cos(a) * r;
      if (Math.min(Math.abs(x), Math.abs(y)) > 4.8) koy(i % 3 ? "flowers" : "bush", x, y, i * 50, 0.9 + (i % 4) * 0.12);
    }
  }
  buyutKent(z);
  const cem = (a, r) => [Math.sin((a * Math.PI) / 180) * r, Math.cos((a * Math.PI) / 180) * r];
  for (const f of [1, 2]) {
    const koy = (m, x, y, r = 0, s = 1) => {
      const [X, Z] = yerlestir(f, x, y);
      z.props.push({ m, x: +X.toFixed(2), z: +Z.toFixed(2), r: +(((r + f * 120) % 360) + 360).toFixed(1) % 360, s, f });
    };
    for (const t of TEZGAHLAR) koy(t.m, t.x, t.z, bak(t.x, t.z));
    koy("cesme", 0, 0);
    for (const a of [14, 76, 104, 142]) for (const s of [1, -1]) koy("fener", ...cem(a * s, 15.6), a * s + 90);
    koy("bayrak_ip", 0, -17.6);
    koy("bayrak_ip", 16.4, 0, 90);
    koy("bayrak_ip", -16.4, 0, 90);
    koy("bayrak_ip", 0, 16.2);
    for (const a of [36.5, 58.5, 121, -121, -30.5]) koy("saksi", ...cem(a, 16.6), bak(...cem(a, 16.6)));
    for (const [m, a, r] of [["crate", 34.5, 35], ["crate", 60, 12], ["barrel", 119.5, 70], ["barrel", -119.5, 20], ["crate", -30, 50]]) koy(m, ...cem(a, 14.9), r);
    for (const s of [1, -1]) {
      koy("bank", 5.1 * s, 2.6, bak(5.1 * s, 2.6));
      koy("bank", 5.1 * s, -2.6, bak(5.1 * s, -2.6));
      koy("kiraz", 19.2 * s, -7.8, 40 * s, 0.95);
      koy("kiraz", 9.6 * s, 18.4, 220 * s, 0.92);
      koy("kiraz", 11.2 * s, -17.0, 310 * s, 1);
      koy("flowers", 7.2 * s, 17.0, 0, 1.2);
    }
    koy("kiraz", 19.6, 10.2, 130, 0.88);
    koy("dummy", -20.8, 5.0, 95);
    koy("dummy", -21.1, 7.2, 105);
    koy("cart", 17.4, -4.9, 300);
    koy("saman", 19.8, -4.4, 60);
    /* Bahçe: görevlilerin, talim yerinin ve kuyunun çevresi açık kalır */
    const acik = [[-19.4, 7.4, 4.6], [4.6, 18.6, 2.4], [18.6, 6, 1.8], [17.8, -4.7, 2.2]];
    for (let i = 0; i < 34; i++) {
      const a = i * 2.399, r = 17.6 + ((i * 7) % 11) * 0.42;
      const x = Math.sin(a) * r, y = Math.cos(a) * r;
      if (Math.min(Math.abs(x), Math.abs(y)) > 4.4 && !acik.some(([p, q, w]) => Math.hypot(x - p, y - q) < w)) koy(i % 3 ? "flowers" : "bush", x, y, i * 50, 0.9 + (i % 4) * 0.12);
    }
  }
  // Büyük göllere iskele
  for (const p of z.props.filter((q) => q.m === "pool")) {
    const s = p.s ?? 1;
    const ev = z.safe.reduce((a, b) => (Math.hypot(a.x - p.x, a.z - p.z) < Math.hypot(b.x - p.x, b.z - p.z) ? a : b));
    if (s < 1.1) continue;
    const u = Math.hypot(ev.x - p.x, ev.z - p.z), x = (ev.x - p.x) / u, y = (ev.z - p.z) / u, d = 2.55 * s + 0.75;
    z.props.push({ m: "iskele", x: +(p.x + x * d).toFixed(2), z: +(p.z + y * d).toFixed(2), r: +(((Math.atan2(-x, -y) * 180) / Math.PI + 360) % 360).toFixed(1), s: 1, f: ev.f });
  }
  metin["Data/zone"] = JSON.stringify(z);
};

/* Kamera biraz alçaldı: kale, gök ve tezgâhlar kadraja girsin. */
const EGIM = 15;
yontem(E.CameraRig, "Snap", function (eski, y) {
  eski(y);
  this.pitch = EGIM;
  this.focusHeight = 1.75;
  this.portraitDistance = 8.9;
});

/* ---------- Kalabalık ---------- */
const ADLAR = ["Alper", "Ceren", "Kutlu", "Defne", "Toprak", "Ayça", "Sarp", "Mira", "Çağan", "Nil", "Ilgaz", "Ece", "Bora Han", "Şirin", "Atlas", "Pelin"];
const KILIK = ["warrior", "mage", "ninja", "shaman", "archer", "rune", "soldier", "npc_trainer_k", "zihin", "ejder"];
const HALKA = 7.4;
const adet = () => [6, [1, 4, 8][window.eldoria.ayar?.halk ?? 1]];
/* Büyük başkentte gezginler sokaklarda dolaşır: düğümler [x, z] ve komşuları */
const SOKAK = [[0, 12], [8.5, 8.5], [12, 0], [8.5, -8.5], [0, -12], [-8.5, -8.5], [-12, 0], [-8.5, 8.5], [0, -30], [2.5, -41], [28, 1.6], [42, 2], [56, 2], [70, 5], [-28, -1.4], [-44, -1], [-64, -3], [1.6, 28], [-1.8, 46], [1.6, 66], [-1.5, 84], [20, 67], [-24, 66], [28, -30], [37, -38], [-27, -30], [-34, -36.5], [28, 31], [34, 37], [-28, 31], [-33, 36], [52, 34], [66, 25], [-50, 32], [-66, 26], [58, -32], [-56, -34]];
const BAG = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [4, 8], [8, 9], [2, 10], [10, 11], [11, 12], [12, 13], [6, 14], [14, 15], [15, 16], [0, 17], [17, 18], [18, 19], [19, 20], [19, 21], [19, 22], [3, 23], [23, 24], [5, 25], [25, 26], [1, 27], [27, 28], [7, 29], [29, 30], [28, 31], [31, 32], [32, 13], [30, 33], [33, 34], [24, 35], [26, 36]];
const KOMSU = SOKAK.map((_, i) => BAG.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])));
let kalabalik = null;
const sil = () => {
  if (!kalabalik) return;
  for (const k of kalabalik.l) {
    U.Object.Destroy(k.v.gameObject);
    k.el?.remove();
  }
  kalabalik = null;
};
export const tezgahYeri = (f, t, d = 0) => {
  if (KENT_PLAN[f]) { const p = tezgahDur(f, t), a = (p.yaw * Math.PI) / 180; return V(...kroki(f, p.x + Math.sin(a) * d, p.z + Math.cos(a) * d)); }
  const u = Math.hypot(t.x, t.z), k = f === 1 || f === 2 ? d / BUYUK : d; // d metre olarak verilir
  return V(...yerlestir(f, t.x - (t.x / u) * k, t.z - (t.z / u) * k));
};
/* Yürüyüş: koşu hareketinin yarısı, ayakta duruşla karıştırılır. */
const Q = new R.THREE.Quaternion(), Q0 = new R.THREE.Quaternion();
export const yuru = (v) => {
  const c = v.player?.clips;
  if (!c || c.ContainsKey("Walk") || !c.ContainsKey("Run")) return;
  const w = c.get_Item("Run").$clip.clone(), dur = c.get_Item("Idle").$clip;
  w.name = "Walk";
  for (const t of w.tracks) {
    const d = dur.tracks.find((q) => q.name === t.name);
    if (!d) continue;
    const n = t.getValueSize();
    t.values = t.values.slice();
    if (n === 4) {
      Q0.fromArray(d.values);
      for (let i = 0; i < t.values.length; i += 4) Q.fromArray(t.values, i).slerp(Q0, 0.48).toArray(t.values, i);
    } else for (let i = 0; i < t.values.length; i++) t.values[i] = t.values[i] * 0.4 + d.values[i % n] * 0.6;
  }
  c.set_Item("Walk", { $clip: w });
};
const levha = (k, kok) => {
  const d = document.createElement("div");
  d.className = k.t || k.dukkan ? "levha" + (k.dukkan ? " dukkan" : "") : "gezgin-ad";
  if (k.dukkan) {
    d.append(Icon("pazar", "levha-ikon").el, Object.assign(document.createElement("b"), { textContent: k.ad }), Object.assign(document.createElement("span"), { textContent: "Tezgâh · Sv " + k.sv }));
    d.addEventListener("pointerdown", (e) => e.stopPropagation());
    d.addEventListener("click", (e) => (e.stopPropagation(), oyun().Panels.Open || oyun().Panels.Begin("pazar")));
    return kok.append(d), d;
  }
  if (k.t) {
    d.append(Icon(k.t.ikon, "levha-ikon").el, Object.assign(document.createElement("b"), { textContent: k.t.ad }), Object.assign(document.createElement("span"), { textContent: k.t.satici }));
    d.addEventListener("pointerdown", (e) => e.stopPropagation());
    d.addEventListener("click", (e) => (e.stopPropagation(), oyun().$tezgahaGit?.(k.t)));
  } else d.append(Object.assign(document.createElement("b"), { textContent: k.ad }), Object.assign(document.createElement("span"), { textContent: "Sv " + k.sv }));
  kok.append(d);
  return d;
};
/** Bir başkentin tezgâhtarlarını ve gezginlerini kurar. */
export function kur(f, kok, ust, adetler = adet()) {
  sil();
  const l = [];
  let [satici, gezgin] = adetler;
  for (const t of TEZGAHLAR.slice(0, satici)) {
    const v = E.Art.Spawn(t.model, ust).GetComponent(E.EntityVisual);
    v.Setup(1, f, U.Color.white);
    l.push({ v, t, yer: tezgahYeri(f, t, -0.45), yaw: tezgahDur(f, t).yaw + f * 120, el: kok && levha({ t }, kok), faz: l.length * 1.7 });
  }
  const buyuk = !!KENT_PLAN[f] && !!kok;
  if (buyuk) { /* kapıda ve sarayda nöbetçiler; Oyuncu Pazarı'nda tezgâh açan oyuncular */
    const dur = (model, x, z, yaw, ek) => { const v = E.Art.Spawn(model, ust).GetComponent(E.EntityVisual); v.Setup(1, f, U.Color.white); l.push({ v, sabit: true, yer: V(...kroki(f, x, z)), yaw: yaw + f * 120, faz: l.length * 1.3, ...ek }); return v; };
    for (const s of [1, -1]) dur("soldier", 4.6 * s, 89.4, 180), dur("soldier", 4.4 * s, -47.4, 0), dur("soldier", 6.2 * s, -24.6, 0);
    gezgin = [3, 9, 14][window.eldoria.ayar?.halk ?? 1];
    const n = [3, 6, 8][window.eldoria.ayar?.halk ?? 1], satan = window.eldoria.gezginler?.(f, gezgin + n)?.slice(gezgin) ?? [];
    KENT_PLAN[f].oyuncu.slice(0, n).forEach(([x, z, yaw], i) => {
      const o = satan[i], a = (yaw * Math.PI) / 180;
      if (!o) return;
      const v = dur(window.eldoria.assets.models[o.model]?.$yok ? "warrior" : o.model, x - Math.sin(a) * 0.35, z - Math.cos(a) * 0.35, yaw, { ad: o.ad, sv: o.sv, el: levha({ ad: o.ad, sv: o.sv, dukkan: 1 }, kok) });
      v.GetComponentInChildren(U.Renderer).$giysi?.(window.eldoria.svRengi?.(["fire", "ice", "shadow"][o.f ?? f], o.sv, o.no % 5 < 2) ?? null);
    });
  }
  const kisiler = window.eldoria.gezginler?.(f, gezgin);
  /* Giriş ekranında kahraman modellerinin bir kısmı henüz inmemiş olur: yalnız inenler dolaşır */
  const indi = (m) => !!m && !window.eldoria.assets.models[m]?.$yok, hazir = KILIK.filter(indi);
  for (let i = 0; i < gezgin; i++) {
    const o = kisiler?.[i];
    const v = E.Art.Spawn(indi(o?.model) ? o.model : hazir[(i + f * 2) % hazir.length], ust).GetComponent(E.EntityVisual);
    yuru(v);
    const g = o?.f ?? f;
    v.Setup(1, g, U.Color.white);
    if (o?.isik) window.eldoria.isikVer?.(v, o.isik);
    v.GetComponentInChildren(U.Renderer).$giysi?.(window.eldoria.svRengi?.(["fire", "ice", "shadow"][g], o?.sv ?? 6 + ((i * 7 + f * 3) % 15), (o?.no ?? i) % 5 < 2) ?? null);
    const dugum = kok ? (i * 3 + f) % 12 : [3, 5, 7, 9][i % 4]; // giriş ekranında kimse kahramanların önünden geçmesin
    const bas = buyuk ? (i * 5 + 3) % SOKAK.length : 0;
    const k = { v, ad: o?.ad ?? ADLAR[(i + f * 5) % ADLAR.length], sv: o?.sv ?? 6 + ((i * 7 + f * 3) % 15), dugum, yon: i % 2 ? 1 : -1, bekle: 0.5 + i, yer: null, hiz: 1.55 + (i % 3) * 0.25 };
    k.yer = V(...yerlestir(f, Math.sin(dugum * 0.5236) * HALKA, Math.cos(dugum * 0.5236) * HALKA));
    if (buyuk) (k.sokak = bas), (k.gelen = -1), (k.yer = V(...kroki(f, ...SOKAK[bas]))), (k.bekle = 0.3 + (i % 5) * 0.8);
    k.hedef = k.yer;
    k.yaw = i * 77;
    k.el = kok && levha(k, kok);
    l.push(k);
  }
  kalabalik = { f, l, kok };
  return kalabalik;
}
/* Yürüyen kahramanın içinden geçmez, yanından dolanır */
const dolan = (y, p, a, r = 1.4) => {
  const x = y.X - p.X, z = y.Z - p.Z, u = Math.hypot(x, z) || 0.01;
  return u >= r ? y : V(p.X + (x / u) * r - (z / u) * a, p.Z + (z / u) * r + (x / u) * a);
};
const adim = (k, f, dt, ben) => {
  k.bekle -= dt;
  if (k.bekle > 0) return false;
  const dx = k.hedef.X - k.yer.X, dz = k.hedef.Z - k.yer.Z, u = Math.hypot(dx, dz);
  if (u < 0.15 && k.sokak !== undefined) {
    if (Math.random() < 0.16) return (k.bekle = 1.5 + Math.random() * 5), false;
    const l = KOMSU[k.sokak].filter((x) => x !== k.gelen), s = l.length ? l[Math.floor(Math.random() * l.length)] : k.gelen;
    (k.gelen = k.sokak), (k.sokak = s);
    const [x, z] = SOKAK[s];
    k.hedef = V(...kroki(f, x + Math.random() * 2.4 - 1.2, z + Math.random() * 2.4 - 1.2));
    return true;
  }
  if (u < 0.15) {
    if (k.tezgah) {
      // tezgâhtan halkaya dön
      k.tezgah = null;
    } else if (Math.random() < 0.3) {
      const yakin = TEZGAHLAR.filter((t) => Math.abs(((Math.atan2(t.x, t.z) / 0.5236 - k.dugum + 18) % 12) - 6) < 0.75)[0];
      if (yakin) {
        k.tezgah = yakin;
        k.hedef = tezgahYeri(f, yakin, 2.2);
        return true;
      }
      k.bekle = 1.5 + Math.random() * 3;
    } else if (Math.random() < 0.12) k.yon *= -1;
    const sonraki = (k.dugum + k.yon + 12) % 12;
    if (!kalabalik.kok && (sonraki >= 11 || sonraki <= 1)) k.yon *= -1;
    k.dugum = (k.dugum + k.yon + 12) % 12;
    const r = HALKA + Math.sin(k.dugum * 3.1 + k.sv) * 0.9;
    k.hedef = V(...yerlestir(f, Math.sin(k.dugum * 0.5236) * r, Math.cos(k.dugum * 0.5236) * r));
    return k.bekle <= 0;
  }
  const a = Math.min(u, k.hiz * dt);
  k.yer = V(k.yer.X + (dx / u) * a, k.yer.Z + (dz / u) * a);
  if (ben && u > 1.6) k.yer = dolan(k.yer, ben, a);
  const hedefYaw = (Math.atan2(dx, dz) * 180) / Math.PI;
  k.yaw += U.Mathf.DeltaAngle(k.yaw, hedefYaw) * (1 - Math.exp(-7 * dt));
  if (k.tezgah && u < 0.3) k.bekle = 3 + Math.random() * 5;
  return true;
};
/** Her karede: yürüt, canlandır, levhaları yerleştir. */
export function yurut(dt, zone, kamera, ben) {
  if (!kalabalik) return;
  const { f, l } = kalabalik;
  const w = U.Screen.width, h = U.Screen.height;
  for (const k of l) {
    const yurur = !k.t && !k.sabit && adim(k, f, dt, ben);
    const uzak = ben ? Math.hypot(k.yer.X - ben.X, k.yer.Z - ben.Z) : 0;
    const gor = uzak < 34;
    if (k.gor !== gor) k.v.gameObject.SetActive((k.gor = gor));
    if (!gor) {
      if (k.el && k.gorunur !== false) k.el.style.display = (k.gorunur = false) ? "" : "none";
      continue;
    }
    const y = zone.Height(k.yer.X, k.yer.Z);
    k.v.transform.position = new U.Vector3(k.yer.X, y, k.yer.Z);
    k.v.transform.rotation = U.Quaternion.Euler(0, k.yaw, 0);
    k.v.player?.Play(yurur ? "Walk" : "Idle", true, false, yurur ? k.hiz / 2.1 : 1);
    k.v.player?.Update(dt * (k.t ? 0.8 + (k.faz % 0.4) : 1));
    if (!k.el) continue;
    let g = false;
    if (kamera && ben && uzak < Math.min(k.t || k.sabit ? 17 : 15, window.eldoria.ayar?.isim ?? 17)) {
      const on = k.t ? tezgahYeri(f, k.t, 1.0) : k.yer;
      const p = kamera.WorldToViewportPoint(new U.Vector3(on.X, y + (k.t ? 3.35 : 2.25), on.Z));
      if (p.z > 1 && p.x > 0.03 && p.x < 0.97 && p.y > 0.2 && p.y < 0.93) {
        g = true;
        k.el.style.transform = `translate(-50%,-100%) translate(${(p.x * 100).toFixed(2)}vw,${((1 - p.y) * h).toFixed(1)}px) scale(${Math.min(1, Math.max(0.66, 10.5 / p.z)).toFixed(3)})`;
      }
    }
    if (k.gorunur !== g) k.el.style.display = (k.gorunur = g) ? "" : "none";
  }
}

yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  const s = this.session, veri = s.Data, ben = s.SelfPos;
  const ev = veri.Zone.SafeZones.a.find((z) => z.Faction < 3 && E.Vec2.Distance(z.Center, ben) < (KENT_PLAN[z.Faction] ? 130 : 56));
  if (!ev) return void (kalabalik && sil());
  if (!kalabalik || kalabalik.f !== ev.Faction || kalabalik.q !== (window.eldoria.ayar?.halk ?? 1)) {
    const kok = (this.$levhalar ??= (() => {
      const d = document.createElement("div");
      d.className = "levhalar";
      oyun().Hud.world.el.append(d);
      return d;
    })());
    kur(ev.Faction, kok, this.transform).q = window.eldoria.ayar?.halk ?? 1;
  }
  yurut(dt, veri.Zone, this.rig?.Camera, ben);
});
yontem(E.WorldRenderer, "End", function (eski) {
  sil();
  eski();
});
export const kalabalikSil = sil;
