// ELDORIA 3.4.0: dört yeni zindanın ve akın meydanının süsü (yerler.js çağırır). f: 0 kor, 1 buz, 2 gölge, 3 taş
const cevre = ({ y, r, ekle, dolu }) => (m, i, R, n, bas, s, f, atla = [], { bak = 0, yk, sac = 0 } = {}) => {
  const [cx, cz] = Array.isArray(i) ? i : y.daire[i];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.2832 + bas, dr = ((a * 57.2958) % 360 + 360) % 360;
    if (atla.some(([p, q]) => Math.abs(((dr - p + 540) % 360) - 180) < q)) continue;
    const x = cx + Math.sin(a) * R, w = cz + Math.cos(a) * R;
    ekle(m, x, w, dr + bak, s * (1 + (r() - 0.5) * sac), f, yk);
    dolu.push([x, w, 1.1 * s]);
  }
};
/* 3.7.0 lonca merkezi: sur, kapı ve köşe kuleleri, dışarıda orman ve dağlar. İçerideki binaları merkez.js diker */
const lonca = (f) => ({ r, ekle, dolu }) => {
  const V = f === 1, san = V ? "banner_ice" : "banner_shadow";
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832 + 0.0785, d = (a * 57.2958) % 360; if (Math.abs(d - 180) < 14) continue; ekle("wall", Math.sin(a) * 38.8, 1 + Math.cos(a) * 38.8, d, 1, f); }
  ekle("gatehouse", 0, -37.4, 0, 0.72, f);
  for (const k of [-1, 1]) {
    ekle("tower", k * 8.6, -37.2, 0, 0.74, f);
    for (const d of [62, 118]) { const a = (d * k) / 57.2958; ekle("tower", Math.sin(a) * 38.4, 1 + Math.cos(a) * 38.4, 0, 0.72, f); }
    for (const z of [-44, -52]) ekle(san, k * 4.6, z, 0, 1.05, f);
    ekle("brazier", k * 4.4, -32.4, 0, 1, f); ekle(V ? "fener" : "kara_fener", k * 4.5, -20.4, k > 0 ? 180 : 0, 0.95, V ? 3 : f); ekle(V ? "fener" : "kara_fener", k * 4.5, -11.6, k > 0 ? 180 : 0, 0.95, V ? 3 : f);
    dolu.push([k * 8.6, -37.2, 4]);
  }
  ekle("yol_tabelasi", 6.4, -47, 200, 1, 3); ekle("cart", -8, -48.6, 30, 1, 3); ekle("crate", -10.4, -47, 12, 1, 3); ekle("barrel", -10.8, -48.4, 0, 1, 3);
  const AG = V ? ["oak", "pine_b", "pine_a", "oak", "pine_a"] : ["shadow_tree", "dead_tree", "pine_b", "shadow_tree", "lanetli_agac"];
  for (let n = 0, i = 0; n < 60 && i < 4000; i++) { const a = r() * 6.2832, u = 46 + r() * 34, x = Math.sin(a) * u, w = Math.cos(a) * u, m = AG[n % 5]; if ((Math.abs(x) < 7 && w < 0) || dolu.some(([p, q, t]) => Math.hypot(x - p, w - q) < 3.6 + t)) continue; ekle(m, x, w, r() * 360, (m === "lanetli_agac" ? 0.55 : 1.1) + r() * 0.5, V ? 1 : 2); dolu.push([x, w, 1.6]); n++; }
  const YER_ = V ? ["grass", "flowers", "grass", "bush", "grass"] : ["grass", "mushroom", "grass", "flowers", "fern"];
  for (let i = 0; i < 90; i++) { const a = r() * 6.2832, u = 17.5 + r() * 16, x = Math.sin(a) * u, w = 1 + Math.cos(a) * u; if ((Math.abs(x) < 14 && w > 10) || Math.hypot(x + 22, w + 12) < 9.4 || Math.hypot(x - 22, w + 12) < 9.4 || Math.hypot(Math.abs(x) - 25, w - 13) < 9.6 || (Math.abs(x) < 5 && w < 0)) continue; ekle(YER_[i % 5], x, w, r() * 360, 0.8 + r() * 0.6, f); }
  if (!V) for (const [x, z, s] of [[-33, -1, 1.5], [33, 1, 1.3], [-14, -30, 1.1], [15, -30.6, 1.3], [-30, 27, 1.7], [31, 26, 1.5]]) ekle("crystal", x, z, r() * 360, s, 2);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283 + 0.1; ekle(V ? (i % 3 ? "mountain" : "peak") : (i % 3 ? "spire" : "peak"), Math.sin(a) * 176, Math.cos(a) * 176, r() * 360, 0.85 + r() * 0.4, f); }
};
export const SUS = {
  lmv: lonca(1),
  lmd: lonca(2),
  /* 3.6.0 kişisel ev: taş duvar, güney kapısı, dışarıda ağaçlar ve dağlar. İçerisi boş kalır, eşyayı oyuncu koyar (ev.js) */
  ev(o) {
    const { r, ekle, dolu } = o;
    for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.2832 + 0.0714, d = (a * 57.2958) % 360; if (Math.abs(d - 180) < 8.6) continue; ekle("el_duvari", Math.sin(a) * 25, Math.cos(a) * 25, d, 1, 3); }
    for (const k of [-1, 1]) { ekle("gate_post", k * 3.5, -25.2, 0, 0.92, 3); ekle("fener", k * 4.6, -21.6, k > 0 ? 180 : 0, 0.9, 3); ekle("saman", k * 6, -29.4, k * 40, 1, 3); }
    ekle("arch", 0, -25.2, 0, 1.2, 3); ekle("yol_tabelasi", 5.4, -31, 200, 1, 3); ekle("cart", -7.4, -31.6, 30, 1, 3);
    for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { ekle("flowers", k * 15.6 + (r() - 0.5) * 3.6, 9.4 + (r() - 0.5) * 3.6, r() * 360, 1.1 + r() * 0.6, i % 3); ekle(i % 4 ? "flowers" : "bush", k * 7.4 + (r() - 0.5) * 2.8, -17 + (r() - 0.5) * 2.8, r() * 360, 0.8 + r() * 0.5, (i + 1) % 3); }
    for (let n = 0, i = 0; n < 62 && i < 4000; i++) { const a = r() * 6.2832, u = 30 + r() * 34, x = Math.sin(a) * u, w = Math.cos(a) * u; if ((Math.abs(x) < 6 && w < 0) || dolu.some(([p, q, t]) => Math.hypot(x - p, w - q) < 3.4 + t)) continue; ekle(["oak", "pine_b", "pine_a", "oak", "kiraz"][n % 5], x, w, r() * 360, 1.05 + r() * 0.7, 1); dolu.push([x, w, 1.2]); n++; }
    for (let i = 0; i < 46; i++) { const a = r() * 6.2832, u = 13.8 + r() * 10, x = Math.sin(a) * u, w = Math.cos(a) * u; if (Math.abs(x) < 9 && w > 8) continue; ekle(i % 5 ? "grass" : "flowers", x, w, r() * 360, 0.8 + r() * 0.5, 1); }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283 + 0.1; ekle(i % 3 ? "mountain" : "peak", Math.sin(a) * 168, Math.cos(a) * 168, r() * 360, 0.85 + r() * 0.4, 1); }
  },
  kurt(o) {
    const { ekle, serp, dolu, r } = o, koy = (m, x, w, don, s = 1, f = 1, t = 1.4) => { ekle(m, x, w, don, s, f); dolu.push([x, w, t]); };
    koy("pence_tasi", 1, 72, 180, 1.5, 1, 3); koy("ribs", 13.4, 63, 60, 1.35, 3, 3); koy("skull", -11.8, 65.6, 150, 0.95, 3, 2); koy("ribs", 38.6, 8, 20, 1.1, 3, 3);
    for (const [x, w, a] of [[-14.2, 57, 100], [16, 51, 262], [10.4, 71, 205]]) koy("kurt_ini", x, w, a + 180, 1.25, 1, 2.6);
    for (const [x, w] of [[-4.2, -52], [4.4, -51.4], [-6.6, -36.4], [13.4, -21.4], [23, 7.6], [-21.6, 18], [-5.6, 21.6]]) { ekle("torch", x, w, 0, 1.05, 3); dolu.push([x, w, 0.5]); }
    koy("log", -5.4, -24, 40, 1, 1, 1.4); koy("barrel", 11.6, -35.6, 0, 1, 3, 0.8); koy("crate", 10.4, -36.8, 20, 1, 3, 0.8);
    serp("dikit", 26, { a: -1.4, b: 0.6, s: [0.8, 1.7], ara: 2.2, f: 1 }); serp("ice_spike", 20, { a: -1.5, b: 0.3, s: [0.9, 1.7], ara: 1.8, f: 1 });
    serp("rock_snow", 24, { a: -1.2, b: 0.6, s: [0.7, 1.3], ara: 1.9, f: 1 }); serp("rock_c", 24, { a: -1.5, b: 0.4, ara: 1.3, f: 1 });
    serp("bones", 34, { a: -10, b: -1, ara: 1.3, f: 3 }); serp("skull", 4, { a: -3.4, b: -2, s: [0.45, 0.65], ara: 3, f: 3 }); serp("crystal", 14, { a: -1.3, b: 0.2, s: [0.7, 1.3], ara: 2.6, f: 1 });
    serp("mushroom", 14, { a: -2, b: -0.5, ara: 0.9, f: 1 }); serp("grass", 26, { a: -7, b: -1, ara: 0.9, f: 1 });
  },
  kkule(o) {
    const { y, r, ekle, serp, dolu, alan } = o, c = cevre(o), koy = (m, x, w, don, s = 1, f = 3, t = 1.4) => { ekle(m, x, w, don, s, f); dolu.push([x, w, t]); };
    c("kule_sutun", 1, 11.9, 8, 0.39, 0.95, 1, [[180, 22], [51, 22]]);
    c("kitaplik", 2, 12.1, 14, 0.22, 1.02, 3, [[231, 18], [293, 18]], { bak: 180 }); c("column", 2, 10.2, 5, 0.7, 0.9, 3, [[231, 22], [293, 22]]);
    c("gargoyl", 3, 11.4, 6, 0.95, 0.72, 3, [[113, 24], [18, 24]], { bak: 180 });
    c("kule_sutun", 4, 18.6, 12, 0.26, 1.18, 1, [[198, 17]]); c("obelisk", 4, 16.2, 6, 0.52, 0.92, 1, [[198, 20]]);
    koy("muhur_halka", 2, 74.6, 180, 1.02, 1, 5); for (const k of [-1, 1]) { koy("statue", 2 + k * 7.4, 72, 180, 1.3, 3, 1.6); koy("kitaplik", 2 + k * 12.4, 69.4, 180 - k * 32, 1.05, 3, 1.8); koy("brazier", 2 + k * 5.2, 69.8, 0, 1.1, 1, 1); koy("brazier", k * 4.6, -56.4, 0, 0.9, 1, 0.8); koy("statue", k * 5.4, -64.4, k * -90, 1.1, 3, 1.2); }
    for (const [i, a, u] of [[1, 95, 11.4], [1, 290, 11.6], [2, 100, 12.4], [2, 170, 12.6], [3, 200, 11.8], [3, 300, 12], [4, 40, 18.6], [4, 300, 18.8]]) { const [cx, cz] = y.daire[i], t = a / 57.2958; koy("wall_ruin", cx + Math.sin(t) * u, cz + Math.cos(t) * u, a, 1.5, 3, 2.4); }
    /* Altta fırtına bulutları, havada kulenin kopan parçaları, uzakta sivri dağlar */
    for (let i = 0; i < 34; i++) { const a = r() * 6.283, u = 28 + r() * 66, x = Math.sin(a) * u, w = Math.cos(a) * u - 4; if (alan(y, x, w) < 8) continue; const m = ["wall_ruin", "column_broken", "rock_b", "wall_ruin", "bazalt"][i % 5]; ekle(m, x, w, r() * 360, 1.3 + r() * 2.2, m === "bazalt" ? 1 : 3, 20 + r() * 26); }
    for (let i = 0; i < 44; i++) { const a = r() * 6.283, u = 28 + r() * 78, x = Math.sin(a) * u, w = Math.cos(a) * u; if (alan(y, x, w) < 12) continue; ekle("bulut", x, w, r() * 360, 2.1 + r() * 2.4, 1, 20 + r() * 13); }
    for (const [x, w, s, a] of [[-60, 74, 3.4, 20], [70, 60, 2.8, 200], [-76, -20, 2.6, 100], [66, -58, 2.4, 40]]) { ekle("tower", x, w, a, s, 3, 2 + r() * 6); for (let i = 0; i < 5; i++) ekle("rock_b", x + (r() - 0.5) * 9, w + (r() - 0.5) * 9, r() * 360, 4 + r() * 3, 1, r() * 5 - 2); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.25; ekle("spire", Math.sin(a) * 170, Math.cos(a) * 170, r() * 360, 0.75 + r() * 0.4, 1, 0); }
    serp("column_broken", 8, { a: -2.4, b: -1.3, s: [0.8, 1.05], ara: 3, f: 3 }); serp("rubble", 34, { a: -8, b: -0.7, ara: 1.4, f: 3, s: [0.9, 1.6] }); serp("crystal", 20, { a: -1.2, b: -0.2, s: [0.7, 1.3], ara: 2.4, f: 1 }); serp("bones", 8, { a: -7, b: -1.4, ara: 1.6, f: 3 });
  },
  tapinak(o) {
    const { y, r, ekle, serp, dolu, alan } = o, c = cevre(o), koy = (m, x, w, don = 0, s = 1, f = 3, t = 1.2) => { ekle(m, x, w, don, s, f); dolu.push([x, w, t]); };
    const orul = (x0, z0, x1, z1, don) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 6.1)), dx = (x1 - x0) / L, dz = (z1 - z0) / L; for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n) * L, x = x0 + dx * u, w = z0 + dz * u; if ([-2.7, -1.3, 0, 1.3, 2.7].some((k) => alan(y, x + dx * k, w + dz * k) < -0.7)) continue; ekle("wall", x, w, don, (L / n / 6.1) * 1.02, 0); } };
    for (const [x, w, hx, hz] of y.kutu) { orul(x - hx, w - hz - 0.7, x + hx, w - hz - 0.7, 0); orul(x - hx, w + hz + 0.7, x + hx, w + hz + 0.7, 0); orul(x - hx - 0.7, w - hz, x - hx - 0.7, w + hz, 90); orul(x + hx + 0.7, w - hz, x + hx + 0.7, w + hz, 90); }
    for (const k of [-1, 1]) {
      koy("obelisk", k * 5.2, -58, 0, 0.8, 0); koy("torch", k * 4.4, -45.6, 0, 1, 0, 0.4); koy("column", k * 10.4, -24.4, 0, 1.12, 3); koy("column", k * 10.4, -39.6, 0, 1.12, 3); koy("statue", k * 11.4, -32, k * -90, 1.15, 3);
      for (const w of [46, 53.5, 61, 68.5]) koy("column", k * 13.4, w, 0, 1.2, 3, 1.2);
      koy("sfenks", k * 14.4, 71.2, 180 - k * 24, 0.62, 3, 4); koy("brazier", k * 6.4, 71.4, 0, 1.3, 0); koy("brazier", k * 17.4, 42.6, 0, 1.15, 0); koy("obelisk", k * 7.4, 44.4, 0, 1.05, 0);
      koy("brazier", -11 + k * 9.8, 0.4, 0, 1.05, 0); koy("brazier", -11 + k * 9.8, 19.6, 0, 1.05, 0); koy("statue", -11 + k * 10.6, 12.4, k * -90, 1.1, 3);
      koy("column", 31 + k * 10.6, -12.6, 0, 1.1, 3); koy("column", 31 + k * 10.6, 10.6, 0, 1.1, 3);
    }
    koy("gunes_anit", 0, 72.6, 180, 0.72, 3, 4);
    c("gunes_aynasi", 2, 8.8, 3, 0.52, 1.05, 3, [], { bak: 180 });
    for (const [x, w, s] of [[40.6, -12.4, 0.8], [-20.4, 1.2, 0.75], [16.4, 68, 0.9], [-17, 66.6, 0.8]]) koy("hazine", x, w, r() * 360, s, 3, 1.5);
    for (const [x, w] of [[42, 9.4], [20.6, -12.6], [-1.6, 20.4], [-11.4, -41.4]]) koy(r() < 0.5 ? "barrel" : "crate", x, w, r() * 360, 1, 3, 0.8);
    serp("rubble", 26, { a: -9, b: -0.7, ara: 1.5, f: 3, s: [0.8, 1.5] }); serp("bones", 20, { a: -9, b: -0.8, ara: 1.4, f: 3 }); serp("rock_c", 14, { a: -0.9, b: -0.3, ara: 1.8, f: 0 }); serp("skull", 3, { a: -2.4, b: -1.4, s: [0.45, 0.6], ara: 3, f: 3 });
  },
  kalp(o) {
    const { y, r, ekle, serp, dolu } = o, c = cevre(o), koy = (m, x, w, don, s = 1, f = 0, t = 1.4) => { ekle(m, x, w, don, s, f); dolu.push([x, w, t]); };
    koy("ejder_kalbi", 0, 73.2, 180, 1.12, 3, 7);
    c("kan_tasi", 4, 17.8, 6, 0.55, 0.62, 3, [[150, 18], [0, 34]], { sac: 0.2 }); c("obelisk", 4, 20, 10, 0.31, 1.15, 0, [[150, 16], [0, 26]]);
    c("kalp_damari", 1, 11.6, 7, 0.45, 0.95, 3, [[180, 24], [311, 24]], { sac: 0.3 }); c("kalp_damari", 3, 12.2, 8, 0.2, 1, 3, [[265, 24], [330, 24]], { sac: 0.3 });
    c("obelisk", 2, 12.8, 8, 0.3, 1, 0, [[131, 22], [85, 22]]);
    for (const [x, w, s] of [[-14, 62, 0.9], [15.6, 60, 0.85], [-40.4, 6, 0.7], [38.6, 11, 0.7], [8.6, -24.6, 0.6]]) { ekle("lav_gol", x, w, r() * 360, s, 0); dolu.push([x, w, 3]); }
    for (const k of [-1, 1]) { koy("brazier", k * 4.6, -54, 0, 1, 0, 0.9); koy("statue", k * 5.8, -63.4, k * -90, 1.15, 3, 1.3); koy("brazier", k * 8.6, 67.8, 0, 1.35, 0, 1.1); }
    koy("ribs", -7.8, -37, 60, 1.25, 3, 3); koy("skull", 9.2, 49.4, 220, 1, 3, 2.4);
    serp("kalp_damari", 16, { a: -1.5, b: 0.1, s: [0.55, 0.9], ara: 2.6, f: 3 }); serp("crystal", 22, { a: -1.4, b: 0.3, s: [0.7, 1.4], ara: 2, f: 0 }); serp("dikit", 22, { a: -1.1, b: 0.8, s: [0.9, 1.8], ara: 2.2, f: 0 }); serp("lava_rock", 20, { a: -1.4, b: 0.4, s: [0.7, 1.2], ara: 2, f: 0 });
    serp("vent", 6, { a: -3, b: -1.6, s: [0.6, 0.9], ara: 3, f: 0 }); serp("bones", 16, { a: -8, b: -1.2, ara: 1.6, f: 3 }); serp("rock_c", 20, { a: -1.4, b: 0.5, ara: 1.4, f: 0 });
  },
  meclis(o) {
    const { y, r, ekle, dolu } = o, c = cevre(o), O = [0, 0];
    c("bazalt", O, 37.6, 34, 0.09, 1.7, 0, [[180, 13]], { sac: 0.5 }); c("ejder_anit", O, 32.4, 3, 1.047, 1.15, 3, [[180, 12]], { bak: 180 }); c("brazier", O, 29.4, 12, 0.26, 1.5, 0, [[180, 14]]);
    c("ejder_yuva", O, 26.6, 3, 0, 1.25, 0, [], {}); c("obelisk", O, 33.6, 12, 0.13, 1.9, 2, [[180, 14]], { sac: 0.3 });
    for (const [x, w, a, s] of [[-21, -21, 50, 1.6], [23, -17, 300, 1.4]]) { ekle("ribs", x, w, a, s, 3); dolu.push([x, w, 4]); }
    for (const k of [-1, 1]) { ekle("tent", k * 13, -49, k * 60, 1.3, 3); ekle("tent", k * 19, -44, k * 80, 1.15, 3); ekle("banner_ice", k * 6.8, -45, 0, 1.5, 1); ekle("banner_shadow", k * 8.6, -39, 0, 1.4, 2); ekle("mancinik", k * 15, -37, k * 14, 0.9, 3); dolu.push([k * 13, -49, 3], [k * 19, -44, 3], [k * 15, -37, 3]); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.35, u = 47 + r() * 9; if (Math.abs(a - 3.14) < 0.5) continue; ekle("lav_gol", Math.sin(a) * u, Math.cos(a) * u, r() * 360, 1.8 + r() * 1.6, 0, 0.3); }
    const sac = (m, n, a, b, s, ara, f) => { for (let k = 0, i = 0; k < n && i < n * 80; i++) { const t = r() * 6.283, u = a + r() * (b - a), x = Math.sin(t) * u, w = Math.cos(t) * u; if (Math.abs(x) < 9 && w < -20) continue; if (dolu.some(([p, q, d]) => Math.hypot(x - p, w - q) < ara + d)) continue; ekle(m, x, w, r() * 360, s[0] + r() * (s[1] - s[0]), f); dolu.push([x, w, ara * 0.5]); k++; } };
    sac("lava_rock", 34, 36, 70, [1.2, 2.6], 2.6, 0); sac("bazalt", 30, 42, 78, [1.6, 3.4], 3, 0); sac("dead_tree", 16, 40, 74, [1.3, 2.1], 3, 0); sac("bones", 24, 8, 33, [0.9, 1.6], 2, 3); sac("vent", 8, 36, 60, [1, 1.7], 3, 0); sac("rubble", 26, 6, 34, [1, 1.7], 1.8, 3);
    for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283 + 0.1; ekle(i % 4 === 1 ? "volcano" : i % 3 ? "mountain" : "peak", Math.sin(a) * 172, Math.cos(a) * 172, r() * 360, 0.85 + r() * 0.4, 0); }
  },
};
