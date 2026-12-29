// ELDORIA 3.2.0: Drakonia'nın altı bölgesi. Kurallar valtheria.js ile aynı: yer sayıları bolge_plan.js'te, canavar sırası oradaki "yer" sırasıyla aynıdır.
//   canavar: [kimlik, ad, model, gücünün kökü, seviye, boy, renk, ünvan?]; ünvanı "Elit" olan yer elit kampıdır.
import { Yer } from "./yer_motoru.js";
const D = (id, ad, sv, x, z, o) => { const b = new Yer(id, x, z); return { id, ad, sv, ac: sv[0], x, z, k: 2, b, plan: b.plan, ...o }; };
const halka = (n, R, cx, cy, fn, kay = 0.26) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + kay; fn(cx + Math.sin(a) * R, cy + Math.cos(a) * R, i, (a * 180) / Math.PI); } };

export const DRAKONIA = [
  D("kuf", "Karaçalık", [1, 20], 1800, 600, {
    yazi: "Karanlık orman, zehirli böcekler ve lanetli bitkiler", karanlik: 0.2, bulut: 0.74, suRenk: [0.62, 0.5, 0.78], zerre: [0, 0, 1, 0], gokRenk: [0.9, 0.5, 0.8], bulutRenk: [0.72, 0.44, 0.76],
    hava: [[0.34, 0.33, 0.40], [0.56, 0.54, 0.68], [0.33, 0.34, 0.32], [0.94, 0.88, 0.98], 30, 235], pal: 2,
    yerler: ["Gölge Patikası", "Böcek Çukuru", "Kara Oba", "Sarmaşık Tarlası", "Akrep Taşları", "Kara Yele'nin İni", "Ağlı Çalılık", "Yutulan Köy", "Cadı Çemberi"],
    canavar: [
      ["kc_kurt", "Gölge Kurdu", "wolf", "ash_wolf", 2, 0.98, [0.46, 0.42, 0.62]],
      ["kc_bocek", "Zehirli Böcek", "bocek", "wild_boar", 4, 0.72, [1.15, 1.1, 1]],
      ["kc_goblin", "Çalılık Goblini", "goblin", "ember_goblin", 7, 1.04, [0.8, 0.72, 1.0]],
      ["kc_sarmasik", "Etobur Sarmaşık", "bitki", "ice_spider", 10, 0.95, [1.05, 1, 1]],
      ["kc_akrep", "Kara Akrep", "akrep", "ice_spider", 12, 0.82, [0.62, 0.56, 0.74]],
      ["kc_suru", "Kara Yele", "wolf", "alpha_wolf", 9, 1.55, [0.32, 0.28, 0.46], "Elit"],
      ["kc_orumcek", "Lanetli Örümcek", "spider", "ice_spider", 14, 1.2, [0.7, 0.55, 1.05]],
      ["kc_agac", "Yürüyen Kök", "agac", "stone_golem", 16, 0.62, [1, 0.96, 1]],
      ["kc_cadi", "Kara Cadı", "shaman_k", "bone_archer", 18, 1.14, [1, 1, 1], "Elit"],
    ],
    dev: ["kc_ana", "Kök Ana", "agac", "ruin_guardian", 20, 1.12, [0.86, 0.78, 1.12], "Bölge lideri"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, k] of [[42, -52, 0.62], [18, -70, 0.5], [44, -72, 0.56], [-50, -70, 0.6], [80, -44, 0.6], [-84, -40, 0.62], [-62, 6, 0.7], [70, 22, 0.66]]) dik(x, y, "lanetli_agac", k, 2, undefined, 4.6 * k + 1);
      for (let i = 0; i < 8; i++) { const a = i * 0.8 + 0.3; dik(-34 + Math.sin(a) * 13, -60 + Math.cos(a) * 13, i % 2 ? "yumurta" : "big_mushroom", i % 2 ? 0.9 : 1.1, 2); } ekle("bones", -37, -57, 40, 1.1, 2);
      for (const [x, y, a] of [[78, -22, 240], [54, -18, 130], [66, -45, 10]]) dik(x, y, "tent", 1, 2, a); for (const [x, y, a] of [[52, -38, 60], [80, -34, 300], [70, -14, 190]]) dik(x, y, "palisade", 1.1, 2, a);
      dik(66, -30, "brazier", 1, 2); ekle("skull", 60, -42, 60, 0.6, 2); ekle("crate", 74, -38, 20, 1, 2);
      halka(9, 13.6, -68, -26, (x, y, i) => dik(x, y, i % 2 ? "lanetli_cicek" : "bush", i % 2 ? 1 + r() * 0.3 : 1.3, 2)); dik(-86, -14, "diken_kemer", 1, 2, 70, 5);
      halka(8, 12.6, 38, -2, (x, y, i) => dik(x, y, i % 2 ? "rock_c" : "rock_b", 1 + r() * 0.5, 2)); ekle("ribs", 40, 4, 60, 1.1, 2);
      halka(7, 11.6, -22, -28, (x, y, i) => dik(x, y, i % 2 ? "rock_b" : "dead_tree", 1.1 + r() * 0.4, 2)); ekle("skull", -22, -23, 160, 0.9, 2); ekle("bones", -25, -31, 40, 1.1, 2);
      for (const [x, y, k] of [[90, 30, 1.3], [70, 48, 1.2], [92, 46, 1.4], [72, 30, 1]]) dik(x, y, "koza", k, 2); for (const [x, y] of [[88, 38], [76, 52]]) dik(x, y, "dead_tree", 1.6, 2);
      bina("yikik_ev", -66, 44, 100, 1.1); ayir(-66, 44, 6); bina("yikik_ev", -36, 48, 210); ayir(-36, 48, 6); bina("yikik_ev", -58, 20, 20, 0.95); ayir(-58, 20, 6); dik(-44, 28, "well_k", 1, 2); dik(-34, 30, "cart", 1, 2, 60); for (const [x, y] of [[-52, 48], [-54, 49.6], [-50, 50]]) dik(x, y, "grave", 1, 2, 180);
      halka(9, 14.4, 40, 58, (x, y, i) => dik(x, y, i % 3 ? "obelisk_k" : "ruh_feneri", i % 3 ? 0.9 : 0.9, 2)); dik(40, 60, "muhur_halka", 0.72, 2, 0, 0.1); ekle("skull", 44, 62, 30, 0.7, 2);
      halka(12, 20.6, -12, 99, (x, y, i) => { if (y > 82) dik(x, y, i % 3 ? "lanetli_agac" : "obelisk_k", i % 3 ? 0.5 + r() * 0.12 : 1.2, 2, undefined, 3.2); });
      dik(5, -52, "diken_kemer", 0.95, 2, 8, 0.1); dik(-14, 78, "diken_kemer", 1.05, 2, 10, 0.1);
      bina("yol_tabelasi", 5.4, -76, 200); dik(20, -104, "tent", 1.2, 2, 90, 4); dik(-21, -106, "tent", 1.1, 2, 250, 4);
    },
    kenar: [["dead_tree", "rock_b", "pine_a", "rock_b"], [1.6, 2.6], 2, ["pine_a", "dead_tree"], "mountain"],
    orman: [["dead_tree", 74, 3.4, [1.1, 2]], ["pine_a", 58, 3.4, [1, 1.7]], ["lanetli_agac", 12, 6, [0.45, 0.66]], ["big_mushroom", 26, 1.8, [0.8, 1.5]], ["lanetli_cicek", 14, 2.2, [0.7, 1.05]], ["rock_c", 34, 1.6], ["bush", 96, 0.6], ["mushroom", 120, 0.2, [1, 1.9]], ["fern", 70, 0.2], ["log", 10, 2.2], ["stump", 14, 1.8], ["bones", 10, 0.4], ["saz", 0, 1]],
  }),
  D("gunes", "Kırık Taç Havzası", [20, 35], 1200, 1200, {
    yazi: "Eski savaş alanı, lanetli askerler ve terk edilmiş yerleşimler", karanlik: 0.14, bulut: 0.82, suRenk: [0.9, 0.74, 0.62], zerre: [0, 0.4, 0.2, 0], gokRenk: [1.2, 0.7, 0.6], bulutRenk: [0.98, 0.62, 0.48],
    hava: [[0.52, 0.47, 0.43], [0.62, 0.58, 0.58], [0.42, 0.37, 0.31], [1, 0.88, 0.76], 34, 260], pal: 3,
    yerler: ["Er Mezarlığı", "Tazı Koşusu", "Paslı Siperler", "Yağmacı Durağı", "Kara Karakol", "Sancaktar Tepesi", "Çökmüş Hisar", "Paralı Kamp", "Zulmet Sırası"],
    canavar: [
      ["kt_er", "Lanetli Er", "skeleton", "cursed_knight", 21, 1.06, [0.98, 0.9, 0.84]],
      ["kt_tazi", "Mezar Tazısı", "tazi", "ash_wolf", 23, 1.14, [0.78, 0.92, 0.86]],
      ["kt_okcu", "Paslı Okçu", "scout", "bone_archer", 25, 1.05, [1, 1, 1]],
      ["kt_yagmaci", "Leş Yağmacısı", "goblin", "ember_goblin", 26, 1.24, [1.08, 0.86, 0.7]],
      ["kt_muhafiz", "Kara Muhafız", "captain", "glacier_orc", 28, 1.12, [1, 1, 1]],
      ["kt_sancak", "Kara Sancaktar", "captain", "bone_knight", 30, 1.34, [1, 1, 1], "Elit"],
      ["kt_golem", "Harabe Golemi", "guardian", "stone_golem", 31, 0.84, [0.88, 0.78, 0.7]],
      ["kt_parali", "Paralı Ork", "orc", "glacier_orc", 32, 1.32, [1.05, 0.9, 0.8]],
      ["kt_zulmet", "Zulmet Şövalyesi", "captain", "bone_knight", 33, 1.42, [1, 1, 1], "Elit"],
    ],
    dev: ["kt_general", "Taçsız General", "warrior", "bone_king", 35, 1.85, [1, 1, 1], "Bölge lideri"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (let i = 0; i < 12; i++) dik(-40 + (i % 4) * 3.4, -50 + Math.floor(i / 4) * 3.8, "grave", 1 + r() * 0.2, 3, 180); dik(-22, -72, "savas_enkaz", 1.05, 3, 40, 3); dik(-44, -70, "savas_enkaz", 0.95, 3, 160, 3);
      dik(48, -70, "savas_enkaz", 1.1, 3, 80, 3); dik(24, -70, "ribs", 1.2, 3, 130, 3); for (const [x, y] of [[48, -50], [22, -52]]) dik(x, y, "dead_tree", 1.7, 3);
      for (const [x, y, a] of [[-82, -20, 60], [-84, -36, 100], [-70, -45, 170], [-56, -20, 300]]) dik(x, y, "barricade", 1.3, 3, a); for (const [x, y, a] of [[-76, -18, 40], [-60, -42, 210]]) dik(x, y, "palisade", 1.2, 3, a); dik(-84, -28, "mancinik", 1, 3, 120, 4);
      for (const [x, y, a] of [[82, -20, 250], [80, -36, 300], [62, -40, 20]]) dik(x, y, "tent", 1.1, 3, a); dik(70, -26, "brazier", 1.1, 3); dik(56, -18, "cart", 1.1, 3, 60); ekle("crate", 76, -40, 20, 1.1, 3); ekle("barrel", 77.6, -39, 0, 1, 3);
      for (const [x, y, a] of [[-13, -28, 40], [13, -28, 320], [14, -8, 60], [-14, -10, 120]]) dik(x, y, "wall_ruin", 1.5, 3, a); for (const x of [-7, 7]) { ekle("banner_shadow", x, -30, 0, 1.3, 2); dolu.push([x, -30, 1]); } dik(0, -31, "obelisk_k", 1.4, 3);
      halka(8, 13, -36, 8, (x, y, i) => dik(x, y, i % 2 ? "rock_b" : "banner_shadow", i % 2 ? 1.2 : 1.35, i % 2 ? 3 : 2, 0, 1.2)); dik(-36, 8, "brazier", 1.5, 3);
      dik(54, 28, "kale_harabe", 1.05, 3, 225, 12); dik(28, 26, "wall_ruin", 1.5, 3, 30); dik(50, 2, "wall_ruin", 1.4, 3, 120);
      for (const [x, y, a] of [[-90, 26, 90], [-88, 42, 130], [-74, 48, 190], [-66, 24, 320]]) dik(x, y, "tent", 1.15, 3, a); dik(-78, 34, "brazier", 1.2, 3); for (const [x, y, a] of [[-92, 34, 90], [-80, 20, 10]]) dik(x, y, "palisade", 1.25, 3, a); dik(-66, 42, "dummy", 1, 3);
      halka(7, 14.6, -14, 54, (x, y, i) => dik(x, y, i % 2 ? "savas_enkaz" : "obelisk_k", i % 2 ? 0.8 : 1.2, 3, undefined, 2.4)); dik(-22, 66, "sancak_diregi", 1, 3);
      bina("yikik_ev", 96, 14, 270); ayir(96, 14, 6); bina("yikik_ev", 88, 32, 300, 1.1); ayir(88, 32, 6); bina("yikik_ev", 92, 50, 250, 0.95); ayir(92, 50, 6); dik(78, 24, "well_k", 1.1, 3); bina("yikik_ev", 60, 46, 140); ayir(60, 46, 6);
      halka(12, 21, 8, 100, (x, y, i, a) => { if (y > 83) dik(x, y, i % 3 ? "column_broken" : "statue", i % 3 ? 1.7 : 1.6, 3, a + 180); }); bina("tac_kemer", 0, -56, 180, 0.95); ayir(-6, -56, 3); ayir(6, -56, 3); dik(26, 118, "kral_kirik", 0.9, 3, 215, 8);
      bina("yol_tabelasi", 6, -78, 190); dik(20, -104, "tent", 1.2, 3, 90, 4); dik(-21, -106, "tent", 1.1, 3, 250, 4);
    },
    kenar: [["rock_b", "dead_tree", "rock_b", "wall_ruin"], [1.6, 2.6], 3, ["rock_b", "dead_tree"], "mountain"],
    orman: [["dead_tree", 70, 3.4, [1.2, 2.1]], ["savas_enkaz", 16, 4, [0.75, 1.1], 3], ["wall_ruin", 22, 3, [1, 1.6], 3], ["grave", 30, 1.6, [0.9, 1.3], 3], ["column_broken", 14, 2.4, [1, 1.6], 3], ["rock_c", 40, 1.6], ["rock_b", 16, 2.6, [1, 1.7]], ["bush", 70, 0.6], ["rubble", 120, 0.2, [1, 1.6], 3], ["bones", 40, 0.4, [0.8, 1.3], 3], ["stump", 14, 1.8], ["barricade", 10, 2.6, [1, 1.3], 3]],
  }),
  D("kanli", "Kanlı Vadi", [35, 50], 2400, 0, {
    yazi: "Kan ırmağı, karanlık enerji yatakları ve elit kampları", karanlik: 0.18, bulut: 0.86, zerre: [0.6, 0, 0.3, 0], gokRenk: [1.5, 0.42, 0.36], bulutRenk: [1.08, 0.36, 0.30],
    hava: [[0.55, 0.32, 0.30], [0.60, 0.44, 0.46], [0.46, 0.29, 0.25], [1.02, 0.76, 0.66], 32, 265], pal: 0,
    yerler: ["Kan Tazısı İni", "Kızıl Kumluk", "Savaşçı Obası", "Minotor Meydanı", "Kan Çemberi", "Ölüm Arenası", "Kan Taşları", "Ağlı Yar", "Yemin Kapısı"],
    canavar: [
      ["kv_tazi", "Kan Tazısı", "tazi", "ash_wolf", 36, 1.3, [1.3, 0.74, 0.7]],
      ["kv_akrep", "Kanlı Akrep", "akrep", "crystal_spider", 37, 1.02, [1.45, 0.62, 0.55]],
      ["kv_savasci", "Vadi Savaşçısı", "orc", "glacier_orc", 39, 1.3, [1.25, 0.74, 0.66]],
      ["kv_minotor", "Minotor", "minotor", "glacier_orc", 42, 1.2, [1, 1, 1]],
      ["kv_buyucu", "Kan Büyücüsü", "mage", "bone_archer", 43, 1.1, [1, 1, 1]],
      ["kv_sampiyon", "Arena Şampiyonu", "minotor", "bone_knight", 44, 1.5, [0.88, 0.7, 0.68], "Elit"],
      ["kv_golem", "Kan Golemi", "guardian", "obsidian_golem", 46, 0.9, [1.3, 0.42, 0.38]],
      ["kv_orumcek", "Kızıl Örümcek", "spider", "crystal_spider", 47, 1.44, [1.7, 0.55, 0.5]],
      ["kv_sovalye", "Kan Şövalyesi", "captain", "bone_knight", 49, 1.46, [1, 1, 1], "Elit"],
    ],
    dev: ["kv_gorath", "Kan Efendisi Gorath", "minotor", "bone_king", 50, 2.15, [1.15, 0.68, 0.6], "Bölge lideri"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, a, k] of [[42, -52, 40, 1.3], [22, -72, 200, 1.1]]) { ekle("ribs", x, y, a, k, 0); dolu.push([x, y, 3.2]); } for (const [x, y] of [[20, -52], [46, -70]]) dik(x, y, "rock_b", 1.8, 0);
      for (const [x, y, k] of [[-46, -48, 1], [-24, -70, 0.9], [-48, -68, 1.1]]) dik(x, y, "kumtasi", k, 0);
      for (const [x, y, a] of [[84, -20, 250], [86, -34, 290], [72, -44, 10], [58, -22, 120]]) dik(x, y, "tent", 1.2, 0, a); for (const [x, y, a] of [[60, -40, 40], [88, -12, 230], [72, -12, 180]]) dik(x, y, "palisade", 1.25, 0, a); dik(72, -28, "brazier", 1.2, 0); ekle("skull", 66, -34, 40, 0.8, 0);
      halka(10, 15.2, -72, -24, (x, y, i) => dik(x, y, i % 2 ? "obelisk_r" : "skull", i % 2 ? 1.3 : 0.7, 0)); dik(-72, -24, "brazier", 1.7, 0);
      halka(6, 13.4, 4, -20, (x, y, i) => { if (Math.abs(x) > 5) dik(x, y, "kan_tasi", 0.72 + r() * 0.12, 0, undefined, 2.6); });
      halka(15, 17.4, -30, 10, (x, y, i, a) => { if (i % 5 !== 2) dik(x, y, "palisade", 1.35, 0, a, 2); }); for (const [x, y] of [[-38, 20], [-22, 0], [-40, 0]]) dik(x, y, "brazier", 1.4, 0); ekle("bones", -28, 14, 40, 1.4, 0); ekle("skull", -34, 5, 120, 0.8, 0);
      dik(48, 24, "kan_tasi", 1.15, 0, undefined, 4); dik(50, 4, "kan_tasi", 0.95, 0, undefined, 3.4); dik(28, 22, "kan_tasi", 0.8, 0, undefined, 3);
      for (const [x, y, k] of [[90, 44, 1.5], [70, 48, 1.4], [92, 28, 1.3]]) dik(x, y, "koza", k, 0); dik(94, 38, "rock_b", 2.4, 0); dik(66, 40, "dead_tree", 1.8, 0);
      halka(8, 14.6, 20, 56, (x, y, i, a) => dik(x, y, i % 2 ? "banner_shadow" : "obelisk_r", i % 2 ? 1.5 : 1.5, i % 2 ? 2 : 0, i % 2 ? 0 : a, 1.2)); dik(20, 57, "brazier", 1.6, 0);
      halka(13, 21.6, 0, 101, (x, y, i, a) => { if (y > 83) dik(x, y, i % 3 === 1 ? "kan_tasi" : i % 3 ? "obelisk_r" : "brazier", i % 3 === 1 ? 0.8 : 1.7, 0, a, 2.4); }); dik(0, 128, "kule_taht", 1.5, 0, 180, 5);
      dik(-56, 62, "yikik_ev", 1.1, 0, 200, 5); dik(-90, 62, "yikik_ev", 1, 0, 90, 5); bina("yol_tabelasi", 6, -78, 190); dik(20, -104, "tent", 1.2, 0, 90, 4); dik(-21, -106, "tent", 1.1, 0, 250, 4);
    },
    kenar: [["rock_b", "kumtasi", "rock_b", "dead_tree"], [1.7, 2.8], 0, ["rock_b", "kumtasi"], "mountain"],
    orman: [["dead_tree", 58, 3.4, [1.2, 2.1]], ["kumtasi", 18, 4, [0.6, 1.1]], ["rock_b", 26, 2.8, [1, 2]], ["rock_c", 46, 1.6], ["kan_tasi", 7, 4.4, [0.5, 0.75], 0], ["skull", 12, 1.6, [0.4, 0.8]], ["ribs", 7, 3, [0.9, 1.4]], ["obelisk_r", 6, 2.8, [1, 1.6]], ["bones", 44, 0.4, [0.8, 1.4]], ["rubble", 90, 0.2, [1, 1.5]], ["bush", 60, 0.6], ["stump", 10, 1.8]],
  }),
  D("lanet", "Lanetli Orman", [50, 65], 2400, -1200, {
    yazi: "Lanetli yaratıklar, gölge avcıları ve karanlık bitkiler", karanlik: 0.34, bulut: 0.8, suRenk: [0.5, 0.34, 0.78], zerre: [0, 0, 1.2, 0], gokRenk: [0.8, 0.34, 0.9], bulutRenk: [0.68, 0.34, 0.86],
    hava: [[0.31, 0.27, 0.42], [0.52, 0.46, 0.70], [0.32, 0.29, 0.38], [0.88, 0.80, 1.02], 24, 205], pal: 2,
    yerler: ["Uluyan Patika", "Pars Gölgesi", "Zehir Bataklığı", "Avcı Siperi", "Etobur Bahçe", "Avcıbaşı Korusu", "Yürüyen Koru", "Fısıltı Çemberi", "Gölge Avlusu"],
    canavar: [
      ["lo_kurt", "Lanetli Kurt", "wolf", "frost_wolf", 51, 1.42, [0.52, 0.4, 0.82]],
      ["lo_pars", "Gölge Parsı", "golge_parsi", "ash_wolf", 52, 1.5, [1.1, 1.05, 1.15]],
      ["lo_bocek", "Dev Zehir Böceği", "bocek", "crystal_spider", 54, 1.3, [1.15, 0.86, 1.5]],
      ["lo_avci", "Gölge Avcısı", "archer", "bone_archer", 57, 1.12, [1, 1, 1]],
      ["lo_cicek", "Etobur Çiçek", "bitki", "crystal_spider", 58, 1.35, [1.15, 0.78, 1.3]],
      ["lo_avcibasi", "Avcıbaşı", "ninja", "bone_knight", 60, 1.4, [1, 1, 1], "Elit"],
      ["lo_agac", "Lanetli Ağaç", "agac", "glacier_orc", 62, 0.82, [1.02, 0.95, 1.1]],
      ["lo_cadi", "Fısıltı Cadısı", "shaman_k", "bone_archer", 61, 1.14, [1, 1, 1]],
      ["lo_golge", "Gölge Efendisi", "mage", "bone_knight", 63, 1.44, [1, 1, 1], "Elit"],
    ],
    dev: ["lo_velzhar", "Kadim Kök Velzhar", "agac", "ruin_guardian", 65, 1.62, [0.74, 0.62, 1.12], "Bölge bossu"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, k] of [[-46, -50, 0.8], [-20, -70, 0.66], [48, -50, 0.76], [22, -70, 0.7], [-90, -36, 0.8], [90, -36, 0.8], [-54, 30, 0.76], [56, 32, 0.8], [-90, 56, 0.86], [-26, 68, 0.72], [30, 58, 0.8], [58, -8, 0.7], [-54, -8, 0.74]]) dik(x, y, "lanetli_agac", k, 2, undefined, 4.6 * k + 1);
      halka(9, 13.8, -74, -26, (x, y, i) => dik(x, y, i % 2 ? "big_mushroom" : "yumurta", 1.2 + r() * 0.4, 2)); for (const [x, y, k] of [[-88, -14, 1.4], [-62, -40, 1.3]]) dik(x, y, "koza", k, 2);
      for (const [x, y, a] of [[86, -14, 230], [84, -34, 300], [64, -38, 30]]) dik(x, y, "barricade", 1.4, 2, a); for (const [x, y, a] of [[88, -24, 270], [66, -10, 160]]) dik(x, y, "tent", 1.2, 2, a); dik(76, -24, "ruh_feneri", 1, 2);
      halka(8, 12.6, -4, -16, (x, y, i) => { if (Math.abs(x + 4) > 5) dik(x, y, "lanetli_cicek", 1.1 + r() * 0.4, 2); });
      halka(8, 12.6, -38, 16, (x, y, i) => dik(x, y, i % 2 ? "ruh_feneri" : "dead_tree", i % 2 ? 0.95 : 1.8, 2)); ekle("skull", -38, 21, 200, 1, 2);
      dik(52, 10, "diken_kemer", 1.1, 2, 60, 5); dik(28, 26, "ag_aski", 1.3, 2, 40, 2); dik(36, 34, "ag", 1.3, 2, 100, 2);
      halka(10, 14.2, -76, 44, (x, y, i) => dik(x, y, i % 3 ? "obelisk_k" : "ruh_feneri", i % 3 ? 1.1 : 1, 2)); dik(-76, 46, "muhur_halka", 0.78, 2, 0, 0.1);
      dik(-10, 70, "tapinak", 0.5, 2, 180, 6); halka(6, 14.4, -10, 55, (x, y, i) => { if (y < 62) dik(x, y, i % 2 ? "gargoyl" : "obelisk_k", i % 2 ? 1 : 1.3, 2, i % 2 ? 180 : undefined, 1.6); });
      dik(1, -52, "diken_kemer", 1.15, 2, 20, 0.1); dik(5, 74, "diken_kemer", 1.25, 2, 0, 0.1); dik(77, 60, "diken_kemer", 1.1, 2, 4, 0.1);
      halka(13, 22, 4, 100, (x, y, i) => { if (y > 82) dik(x, y, i % 2 ? "lanetli_agac" : "ruh_feneri", i % 2 ? 0.8 : 1.2, 2, undefined, 3.6); }); dik(4, 140, "lanetli_agac", 2.2, 2, 30, 10);
      bina("yol_tabelasi", 6, -78, 190); dik(20, -104, "tent", 1.2, 2, 90, 4); dik(-21, -106, "tent", 1.1, 2, 250, 4);
    },
    kenar: [["dead_tree", "rock_b", "pine_a", "dead_tree"], [1.9, 3], 2, ["pine_a", "dead_tree"], "mountain"],
    orman: [["dead_tree", 88, 3.4, [1.3, 2.4]], ["pine_a", 40, 3.4, [1.2, 2]], ["lanetli_agac", 20, 6, [0.5, 0.86]], ["lanetli_cicek", 34, 2, [0.8, 1.4]], ["big_mushroom", 40, 1.8, [0.9, 1.9]], ["crystal", 22, 1.8, [0.8, 1.6]], ["rock_c", 26, 1.6], ["bush", 70, 0.6], ["mushroom", 150, 0.2, [1, 2.1]], ["bones", 16, 0.4], ["stump", 16, 1.8], ["ag", 8, 2.4, [0.9, 1.3]], ["ruh_feneri", 12, 2.4, [0.8, 1]]],
    sazlik: 26,
  }),
  D("kizil", "Kızıl Çoraklık", [65, 80], 3000, -1200, {
    yazi: "Lav yaratıkları, kızıl muhafızlar ve ateş tapınakları", karanlik: 0.12, bulut: 0.8, zerre: [1.2, 0, 0, 0], gokRenk: [1.6, 0.6, 0.32], bulutRenk: [1.22, 0.58, 0.32],
    hava: [[0.66, 0.38, 0.26], [0.64, 0.48, 0.44], [0.54, 0.32, 0.22], [1.08, 0.80, 0.58], 36, 290], pal: 0,
    yerler: ["Kor Koşusu", "Kızıl Nöbet", "Lav Kumluğu", "Ateş Mihrabı", "Okçu Yarı", "Cellat Avlusu", "Magma Ocağı", "Kül Mezarları", "Kızıl Karargâh"],
    canavar: [
      ["kz_tazi", "Kor Tazısı", "tazi", "ash_wolf", 66, 1.42, [2, 0.98, 0.62]],
      ["kz_muhafiz", "Kızıl Muhafız", "captain", "glacier_orc", 68, 1.22, [1, 1, 1]],
      ["kz_akrep", "Lav Akrebi", "akrep", "crystal_spider", 70, 1.24, [2, 0.78, 0.42]],
      ["kz_rahip", "Ateş Rahibi", "mage", "bone_archer", 72, 1.12, [1, 1, 1]],
      ["kz_okcu", "Kor Okçusu", "archer_k", "bone_archer", 73, 1.12, [1, 1, 1]],
      ["kz_cellat", "Tapınak Celladı", "minotor", "bone_knight", 76, 1.55, [1.3, 0.7, 0.5], "Elit"],
      ["kz_golem", "Magma Golemi", "guardian", "magma_golem", 75, 1.0, [1.2, 0.5, 0.34]],
      ["kz_olu", "Küllü Ölü", "skeleton", "bone_knight", 77, 1.24, [1.2, 0.8, 0.66]],
      ["kz_komutan", "Kızıl Komutan", "captain", "bone_knight", 78, 1.52, [1, 1, 1], "Elit"],
    ],
    dev: ["kz_surtal", "Kor Devi Surtal", "guardian", "ruin_guardian", 80, 2.0, [1.34, 0.46, 0.28], "Bölge lideri"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, k] of [[46, -52, 1.2], [22, -74, 1], [48, -72, 1.1], [-50, -50, 1.1], [-24, -72, 1]]) dik(x, y, "kumtasi", k, 0); for (const [x, y] of [[20, -54], [-48, -70]]) dik(x, y, "vent", 1.3, 0);
      for (const [x, y, a] of [[-46, -62, 100], [-26, -50, 210]]) dik(x, y, "palisade", 1.3, 0, a); for (const x of [-44, -28]) { ekle("banner_fire", x, -48, 0, 1.4, 0); dolu.push([x, -48, 1]); } dik(-36, -60, "brazier", 1.3, 0);
      halka(7, 13.6, 76, -28, (x, y, i) => dik(x, y, i % 2 ? "lava_rock" : "vent", 1.2 + r() * 0.4, 0));
      bina("ates_tapinagi", -90, -34, 60, 0.95); ayir(-90, -34, 11); halka(6, 13, -76, -26, (x, y, i) => { if (x > -84) dik(x, y, "brazier", 1.4, 0); });
      for (const [x, y, k] of [[22, -30, 1.1], [24, -8, 1], [0, -28, 0.8]]) dik(x, y, "kumtasi", k, 0);
      halka(9, 14.6, -36, 10, (x, y, i, a) => { if (Math.abs(y - 10) > 4) dik(x, y, i % 2 ? "obelisk_r" : "skull", i % 2 ? 1.7 : 0.9, 0); }); dik(-36, 10, "brazier", 1.8, 0);
      for (const [x, y, k] of [[84, 46, 1.3], [66, 46, 1.1], [90, 28, 1.2]]) dik(x, y, "lava_rock", k + 0.4, 0); dik(74, 50, "lav_gol", 1, 0, undefined, 4); dik(62, 28, "vent", 1.4, 0);
      for (let i = 0; i < 9; i++) dik(26 + (i % 3) * 3.6, 24 + Math.floor(i / 3) * 3.4, "grave", 1.3, 0, 180); for (const [x, y] of [[44, 8], [22, 8]]) dik(x, y, "column_broken", 1.7, 0);
      for (const [x, y, a] of [[30, 66, 220], [6, 66, 140], [34, 52, 270]]) dik(x, y, "tent", 1.3, 0, a); for (const x of [12, 26]) { ekle("banner_fire", x, 70, 0, 1.5, 0); dolu.push([x, 70, 1]); } dik(18, 58, "brazier", 1.4, 0);
      halka(13, 22.6, 0, 102, (x, y, i, a) => { if (y > 83) dik(x, y, i % 3 ? "bazalt" : "brazier", i % 3 ? 1.1 : 2, 0, a, 2.6); }); bina("ates_tapinagi", 0, 142, 180, 1.5); ayir(0, 142, 14);
      bina("ates_tapinagi", 118, 55, 245, 0.9); ayir(118, 55, 11); ekle("gecit", 104, 48.4, 65, 0.95, 0); ayir(104, 48.4, 5); for (const [x, y] of [[104.4, 42.6], [100, 53.6]]) dik(x, y, "brazier", 1.6, 0); // Ejderha Tapınağı'nın kapısı
      for (let y = -74; y < -40; y += 9) for (const s of [1, -1]) dik(7.2 * s, y, "obelisk_r", 1.35, 0); bina("yol_tabelasi", 7.4, -80, 190); dik(20, -106, "tent", 1.2, 0, 90, 4); dik(-21, -108, "tent", 1.1, 0, 250, 4);
    },
    kenar: [["rock_b", "bazalt", "kumtasi", "lava_rock"], [1.4, 2.3], 0, ["kumtasi", "rock_b"], "volcano"],
    orman: [["kumtasi", 26, 4, [0.6, 1.2]], ["bazalt", 24, 3, [0.7, 1.2]], ["lava_rock", 34, 2.4, [0.9, 1.8]], ["dead_tree", 36, 3, [1.2, 2]], ["rock_c", 40, 1.6], ["vent", 14, 2.4, [0.9, 1.4]], ["obelisk_r", 7, 2.8, [1.1, 1.8]], ["lav_gol", 8, 5, [0.6, 0.9]], ["bones", 34, 0.4, [0.9, 1.5]], ["ribs", 6, 3, [1, 1.5]], ["rubble", 90, 0.2, [1, 1.5]], ["kaktus", 14, 2.2, [0.9, 1.3], 3]],
    zindan: { x: 104, z: 48.4, no: 2, ad: "Ejderha Tapınağı" },
  }),
  D("taht", "Ejderha Tahtı", [80, 100], 3600, -600, {
    yazi: "Kadim ejderha muhafızları, karanlık şövalyeler ve Kalbin karanlık parçaları", karanlik: 0.26, bulut: 0.86, zerre: [0.9, 0, 0.5, 0], gokRenk: [1.3, 0.34, 0.34], bulutRenk: [0.96, 0.34, 0.32],
    hava: [[0.40, 0.28, 0.29], [0.54, 0.42, 0.46], [0.38, 0.28, 0.27], [1, 0.78, 0.70], 30, 265], pal: 2,
    yerler: ["Yavru Yuvaları", "Pullu Kapı", "Kara Mazgal", "Şövalye Yolu", "Ejder Mihrabı", "Savaşçı Avlusu", "Obsidyen Sıra", "Taht Nöbeti", "Generalin Çadırı"],
    canavar: [
      ["et_yavru", "Ejder Yavrusu", "dragon", "ash_wolf", 82, 0.36, [0.8, 0.5, 0.5]],
      ["et_muhafiz", "Ejder Muhafızı", "ejder_insan", "glacier_orc", 84, 1.2, [1, 1, 1]],
      ["et_okcu", "Kara Okçu", "scout", "bone_archer", 85, 1.14, [1, 1, 1]],
      ["et_sovalye", "Karanlık Şövalye", "captain", "bone_knight", 88, 1.24, [1, 1, 1]],
      ["et_rahip", "Ejder Rahibi", "ejder", "bone_archer", 90, 1.16, [1, 1, 1]],
      ["et_savasci", "Ejder Savaşçısı", "ejder_insan", "bone_knight", 92, 1.34, [0.7, 0.62, 0.95]],
      ["et_obsidyen", "Obsidyen Muhafız", "guardian", "obsidian_golem", 94, 0.98, [0.55, 0.5, 0.64]],
      ["et_taht", "Taht Şövalyesi", "captain", "bone_knight", 96, 1.52, [1, 1, 1], "Elit"],
      ["et_general", "Ejder Generali", "ejder_insan", "bone_knight", 98, 1.72, [1.3, 0.7, 0.5], "Elit"],
    ],
    dev: ["et_kul", "Kül, Tahtın Ejderi", "dragon", "ash_dragon", 100, 1.5, [1, 0.94, 0.94], "Bölge bossu", "kul"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, k] of [[-46, -50, 1.1], [-22, -70, 1], [-48, -70, 0.9]]) dik(x, y, "ejder_yuva", k, 2, undefined, 4); for (const [x, y] of [[-28, -50], [-34, -74]]) dik(x, y, "yumurta", 1.6, 2);
      dik(36, -76, "ejder_kapi", 0.72, 2, 20, 8); for (const [x, y] of [[50, -52], [22, -50]]) dik(x, y, "gargoyl", 1.4, 2, 180, 1.8);
      dik(-90, -24, "kara_kule", 0.95, 2, 60, 6); for (const [x, y, a] of [[-66, -42, 40], [-80, -44, 100], [-64, -12, 200]]) dik(x, y, "wall_ruin", 1.7, 2, a);
      halka(7, 15, 76, -26, (x, y, i) => dik(x, y, i % 2 ? "obelisk_k" : "banner_shadow", i % 2 ? 1.6 : 1.6, 2, 0, 1.3));
      halka(8, 14, 0, -20, (x, y, i, a) => { if (Math.abs(x) > 6) dik(x, y, i % 2 ? "kara_fener" : "obelisk_k", i % 2 ? 1.3 : 1.5, 2, undefined, 1.4); });
      halka(8, 14.6, -38, 12, (x, y, i, a) => { if (Math.abs(y - 12) > 5) dik(x, y, i % 2 ? "skull" : "brazier", i % 2 ? 0.9 : 1.5, 2); }); for (const [x, y, a] of [[-50, 24, 140], [-28, 26, 220]]) dik(x, y, "wall_ruin", 1.6, 2, a);
      halka(8, 14.6, 40, 14, (x, y, i) => { if (Math.abs(y - 13) > 5) dik(x, y, "bazalt", 0.9 + r() * 0.4, 2, undefined, 2.4); });
      halka(8, 15, -74, 42, (x, y, i, a) => dik(x, y, i % 2 ? "gargoyl" : "banner_shadow", i % 2 ? 1.3 : 1.6, 2, i % 2 ? a : 0, 1.8)); dik(-74, 44, "brazier", 2, 2);
      for (const [x, y, a] of [[72, 60, 240], [48, 68, 160], [70, 42, 290]]) dik(x, y, "tent", 1.5, 2, a); for (const [x, y] of [[50, 44], [66, 68]]) { ekle("banner_shadow", x, y, 0, 1.8, 2); dolu.push([x, y, 1.2]); } dik(58, 54, "brazier", 1.8, 2);
      dik(0, 74, "ejder_kapi", 0.95, 2, 180, 0.1); ayir(-6, 74, 3.4); ayir(6, 74, 3.4); dik(0, 132, "ejder_taht", 1.5, 2, 180, 11);
      halka(13, 24, 0, 101, (x, y, i, a) => { if (y > 84) dik(x, y, i % 3 === 1 ? "gargoyl" : i % 3 ? "bazalt" : "brazier", i % 3 === 1 ? 1.7 : i % 3 ? 1.3 : 2.2, 2, i % 3 === 1 ? a : undefined, 2.4); });
      for (const [x, y, a, k] of [[-20, 88, 30, 2], [22, 116, 210, 2.2]]) { ekle("ribs", x, y, a, k, 2); dolu.push([x, y, 4]); }
      for (let y = -74; y < -44; y += 9) for (const s of [1, -1]) dik(8.2 * s, y, y % 2 ? "gargoyl" : "obelisk_k", y % 2 ? 1.1 : 1.6, 2, y % 2 ? 90 * s : 0, 1.6); bina("yol_tabelasi", 8.6, -82, 190); dik(20, -106, "tent", 1.2, 2, 90, 4); dik(-21, -108, "tent", 1.1, 2, 250, 4);
    },
    kenar: [["rock_b", "bazalt", "rock_b", "bazalt"], [1.6, 2.6], 2, ["rock_b", "bazalt"], "volcano"],
    orman: [["bazalt", 34, 3, [0.7, 1.4]], ["dead_tree", 40, 3, [1.2, 2.1]], ["lava_rock", 26, 2.4, [0.9, 1.7]], ["rock_b", 24, 2.8, [1, 2]], ["rock_c", 40, 1.6], ["obelisk_k", 8, 2.8, [1.1, 1.9]], ["ribs", 9, 3, [1.1, 1.7]], ["skull", 14, 1.8, [0.5, 1]], ["bones", 46, 0.4, [0.9, 1.6]], ["crystal", 14, 1.8, [0.9, 1.6]], ["rubble", 100, 0.2, [1, 1.6]], ["vent", 10, 2.4, [0.9, 1.3], 0], ["lav_gol", 7, 5, [0.6, 0.9], 0]],
  }),
];
