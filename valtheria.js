// ELDORIA 3.1.0: Valtheria'nın altı bölgesi. Seviye 1'den 100'e, güneyden kuzeye zorlaşır; her bölgenin kuzey geçidi sıradakine açılır.
//   Yer sayıları bolge_plan.js'te (gorsel/bolge_plan.py); canavar sırası oradaki "yer" sırasıyla aynıdır.
//   canavar: [kimlik, ad, model, gücünün kökü, seviye, boy, renk, ünvan?]; ünvanı "Elit" olan yer elit kampıdır.
import { Yer } from "./yer_motoru.js";
const D = (id, ad, sv, x, z, o) => { const b = new Yer(id, x, z); return { id, ad, sv, ac: sv[0], x, z, k: 1, b, plan: b.plan, ...o }; };

export const VALTHERIA = [
  D("bozkir", "Yeşilova", [1, 20], 600, 0, {
    yazi: "Kurt kampları, goblin obası ve eski avcı kulübeleri",
    hava: [[0.76, 0.85, 0.86], [0.68, 0.78, 0.9], [0.5, 0.55, 0.38], [1, 0.93, 0.76], 55, 360], pal: 1, zerre: [0, 1, 0, 0],
    yerler: ["Kurt Tepesi", "Yaban Otlağı", "Goblin Obası", "Ağlı Koru", "Eski Avcı Kulübeleri", "Kurt Kampı", "Ayı İni", "Değirmen Yolu", "Haydut Durağı"],
    canavar: [
      ["bz_kurt", "Bozkır Kurdu", "wolf", "ash_wolf", 2, 0.94, [1, 1.0, 0.9]],
      ["bz_domuz", "Yaban Domuzu", "boar", "wild_boar", 4, 1.05, [1.08, 0.98, 0.86]],
      ["bz_haydut", "Orman Goblini", "goblin", "ember_goblin", 7, 1.04, [0.9, 1.12, 0.78]],
      ["bz_orumcek", "Orman Örümceği", "spider", "ice_spider", 10, 1.12, [0.92, 1.0, 0.74]],
      ["bz_okcu", "Kaçak Avcı", "scout", "bone_archer", 12, 1, [1.02, 0.96, 0.86]],
      ["bz_suru", "Sürübaşı", "wolf", "alpha_wolf", 9, 1.5, [0.72, 0.7, 0.74], "Elit"],
      ["bz_ayi", "Boz Ayı", "ayi", "glacier_orc", 14, 1.46, [1.12, 1.04, 0.96]],
      ["bz_muhafiz", "Ova Orku", "orc", "glacier_orc", 16, 1.08, [0.94, 1.08, 0.86]],
      ["bz_reis", "Haydut Reisi", "captain", "glacier_orc", 18, 1.2, [1, 1, 1], "Elit"],
    ],
    dev: ["bz_han", "Taş Dev", "guardian", "ruin_guardian", 20, 1.35, [1.02, 1.0, 0.92], "Bölge lideri"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, k] of [[-40, -70, 1.5], [-24, -50, 1.2], [-44, -56, 1.1]]) dik(x, y, "rock_b", k, 3);
      ekle("bones", -30, -58, 40, 1.1, 3); ekle("bones", -35, -63, 140, 0.9, 3);
      for (const [x, y, a] of [[46, -52, 30], [28, -66, 80], [47, -66, 140]]) dik(x, y, "saman", 1, 3, a);
      for (const [x, y, a] of [[-75, -20, 130], [-77, -34, 70], [-66, -41, 15], [-53, -19, 220]]) dik(x, y, "tent", 1, 3, a);
      for (const [x, y, a] of [[-51, -35, 60], [-72, -12, 160], [-83, -27, 95]]) dik(x, y, "palisade", 1.1, 3, a);
      dik(-64, -28, "brazier", 1, 3); ekle("skull", -58, -40, 60, 0.6, 3); ekle("crate", -70, -35, 20, 1, 3); ekle("barrel", -69, -36.4, 0, 1, 3);
      for (const [x, y, k] of [[71, -28, 1.3], [54, -12, 1.1], [70, -10, 1.2], [56, -30, 1]]) dik(x, y, "koza", k, 3);
      for (const [x, y, k] of [[74, -18, 1.5], [52, -24, 1.3], [66, -34, 1.4]]) dik(x, y, "dead_tree", k, 3);
      bina("avci_kulubesi", -56, -12, 60); bina("avci_kulubesi", -35, 8, 200); bina("avci_kulubesi", -30, -14, 300, 0.95);
      ayir(-56, -12, 5); ayir(-35, 8, 5); ayir(-30, -14, 5); dik(-46, 7, "log", 1.2, 3); dik(-49, 4, "stump", 1.1, 3); dik(-24, 6, "well", 1, 3);
      for (const [x, y, a, k] of [[25, -34, 40, 1.1], [10, -21, 200, 0.9]]) { ekle("ribs", x, y, a, k, 3); dolu.push([x, y, 2.6]); }
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.5; dik(18 + Math.sin(a) * 13.4, -28 + Math.cos(a) * 13.4, i % 2 ? "rock_c" : "rock_b", 1 + r() * 0.4, 3); }
      ekle("skull", 21, -20, 160, 0.8, 3);
      bina("magara_agzi", -95, 53, 116, 1.15); ayir(-95, 53, 9); for (const [x, y, k] of [[-86, 62, 1.5], [-88, 36, 1.3], [-70, 56, 1]]) dik(x, y, "rock_b", k, 3);
      ekle("bones", -80, 48, 30, 1, 3); ekle("bones", -84, 42, 130, 1.1, 3);
      dik(66, 42, "degirmen", 1.2, 3, 250, 6); bina("ev_a", 82, 30, 250); ayir(82, 30, 6); for (const [x, y, a] of [[60, 28, 20], [62.4, 30, 70], [56, 46, 110]]) dik(x, y, "saman", 1, 3, a);
      for (const [x, y, a] of [[73, 24, 10], [89, 40, 80], [86, 20, 60]]) dik(x, y, "palisade", 1, 3, a);
      for (const [x, y, a] of [[-55, 68, 120], [-52, 54, 60], [-40, 76, 190]]) dik(x, y, "tent", 1, 3, a);
      dik(-43, 63, "brazier", 1, 3); dik(-33, 72, "cart", 1, 3, 40); dik(-30, 56, "barricade", 1, 3, 250); ekle("crate", -50, 63, 30, 1.1, 3); ekle("crate", -51, 61.6, 60, 1, 3); ekle("barrel", -48.6, 64.6, 0, 1, 3);
      for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.2832 + 0.2; if (Math.abs(a - 3.6) < 0.35) continue; dik(14 + Math.sin(a) * 19.4, 99 + Math.cos(a) * 19.4, i % 3 ? "rock_b" : "obelisk", i % 3 ? 1.5 + r() * 0.5 : 1.1, 3); }
      bina("yol_tabelasi", 5.4, -76, 200); bina("yol_tabelasi", -21, 27, 160);
      dik(20, -104, "ev_a", 1, 3, 90, 6); dik(-22, -106, "ev_b", 0.92, 3, 250, 7);
    },
    kenar: [["oak", "rock_b", "pine_a", "oak"], [1.4, 2.4], 1, ["pine_a", "oak"], "mountain"],
    orman: [["oak", 86, 4, [0.95, 1.7]], ["pine_a", 34, 3.6, [1, 1.5]], ["kiraz", 12, 4, [0.9, 1.15]], ["saman", 10, 2.6, [1, 1], 3], ["rock_c", 34, 1.6], ["bush", 120, 0.6], ["flowers", 230, 0.2, [0.9, 1.6]], ["fern", 90, 0.2], ["log", 11, 2.2], ["stump", 12, 1.8], ["saz", 0, 1]],
    sazlik: 34,
  }),
  D("ayaz", "Kuzey Geçidi", [20, 35], 1800, -600, {
    yazi: "Buz kurtları, taş muhafızlar ve terk edilmiş kaleler", zerre: [0, 0, 0, 0.4], kar: true,
    hava: [[0.74, 0.82, 0.92], [0.60, 0.68, 0.84], [0.50, 0.55, 0.64], [0.92, 0.95, 1], 42, 310], pal: 3,
    yerler: ["Kurt İzleri", "Sırtlan Yamacı", "Haydut Geçidi", "Kaya Ağları", "Taş Bekçiler", "Yıkık Hisar", "Trol Kayalıkları", "Buzul Ağzı", "Kara Sancak Kampı"],
    canavar: [
      ["ay_kurt", "Buz Kurdu", "wolf", "frost_wolf", 21, 1.2, [1.2, 1.5, 2]],
      ["ay_sirtlan", "Dağ Sırtlanı", "wolf", "ash_wolf", 23, 1.26, [1.12, 0.9, 0.66]],
      ["ay_nobetci", "Geçit Haydudu", "scout", "bone_archer", 25, 1.05, [0.95, 1.02, 1.15]],
      ["ay_orumcek", "Kaya Örümceği", "spider", "crystal_spider", 26, 1.28, [0.86, 0.9, 1.0]],
      ["ay_muhafiz", "Taş Muhafız", "guardian", "stone_golem", 28, 0.8, [1, 1.04, 1.1]],
      ["ay_bey", "Haydut Beyi", "captain", "glacier_orc", 30, 1.3, [1, 1, 1], "Elit"],
      ["ay_dev", "Dağ Trolü", "orc", "glacier_orc", 31, 1.4, [1.0, 1.12, 1.2]],
      ["ay_bekci", "Buzul Golemi", "guardian", "obsidian_golem", 33, 0.86, [1, 1.5, 2.2]],
      ["ay_han", "Kara Şövalye", "captain", "bone_knight", 33, 1.42, [1, 1, 1], "Elit"],
    ],
    dev: ["ay_kral", "Taş Kral", "guardian", "ruin_guardian", 35, 1.62, [0.92, 1.02, 1.16], "Bölge lideri"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, k] of [[-37, -68, 1.7], [-15, -52, 1.4], [-36, -48, 1.3]]) dik(x, y, "rock_snow", k, 3);
      for (const [x, y, a, k] of [[46, -64, 40, 1.4], [27, -50, 150, 1.1]]) { ekle("ribs", x, y, a, k, 3); dolu.push([x, y, 3]); } ekle("bones", 40, -54, 0, 1.2, 3);
      for (const [x, y, a] of [[84, -18, 250], [82, -31, 300], [70, -37, 350], [60, -14, 130]]) dik(x, y, "tent", 1, 3, a);
      for (const [x, y, a] of [[57, -32, 40], [87, -25, 95], [76, -11, 10]]) dik(x, y, "palisade", 1.1, 3, a);
      dik(73, -24, "brazier", 1, 3); dik(64, -33, "cart", 1, 3, 70); ekle("crate", 78, -34, 20, 1.1, 3); ekle("barrel", 79.4, -33, 0, 1, 3);
      for (const [x, y, k] of [[-84, -30, 1.3], [-62, -44, 1.1], [-78, -46, 1.2], [-60, -26, 1]]) dik(x, y, "koza", k, 3);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832 + 0.35; dik(-22 + Math.sin(a) * 14.6, -10 + Math.cos(a) * 14.6, i % 4 === 1 ? "statue" : "obelisk", i % 4 === 1 ? 1.35 : 1.15, 3, (a * 180) / Math.PI + 180); }
      bina("kale_harabe", 42, 27, 205, 1.1); ayir(42, 27, 13); for (const [x, y] of [[25, 3], [42, 4]]) { ekle("banner_ice", x, y, 20, 1.1, 1); dolu.push([x, y, 1]); } dik(33, 13, "brazier", 1.1, 3);
      for (const [x, y, k] of [[-90, 24, 2.3], [-66, 30, 1.9], [-92, 8, 1.8], [-62, 10, 1.5]]) dik(x, y, "rock_b", k, 3); ekle("skull", -80, 28, 40, 0.8, 3); ekle("bones", -72, 14, 60, 1.2, 3); dik(-77, 19, "brazier", 1, 3);
      bina("buz_magara", 97, 47, 243, 1.1); ayir(97, 47, 9); for (const [x, y, k] of [[88, 32, 1.7], [68, 50, 1.5], [90, 60, 2], [66, 30, 1.2]]) dik(x, y, "ice_spike", k, 3);
      for (const [x, y, a] of [[-43, 60, 120], [-38, 42, 60], [-20, 64, 200]]) dik(x, y, "tent", 1.05, 3, a);
      for (const [x, y, a] of [[-32, 66, 0], [-43, 49, 80], [-17, 47, 260]]) dik(x, y, "wall_ruin", 1.2, 3, a); dik(-30, 54, "brazier", 1.1, 3);
      for (const [x, y] of [[-22, 40], [-25, 38.6], [-28, 38], [-20, 43]]) dik(x, y, "grave", 1, 3);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + 0.26; if (Math.abs(a - 3.1) < 0.3) continue; dik(10 + Math.sin(a) * 19.6, 98 + Math.cos(a) * 19.6, i % 3 ? "gok_sutun" : "column_broken", i % 3 ? 1.2 : 1.6, 3); }
      dik(-68, 97, "gatehouse", 1.1, 1, 0, 8); for (const s of [1, -1]) dik(-68 + 12.6 * s, 97.4, "tower", 1.15, 1, 0, 3.4);
      dik(-22, -86, "tower", 1.1, 1, 0, 3.4); ekle("banner_ice", -17, -88, 0, 1.2, 1); dolu.push([-17, -88, 1]);
      bina("yol_tabelasi", 6, -78, 190);
    },
    kenar: [["rock_snow", "pine_snow", "rock_snow", "pine_snow", "cliff"], [1.5, 2.8], 3, ["pine_snow", "rock_snow"], "peak"],
    orman: [["pine_snow", 104, 3.6, [1, 1.9]], ["ice_spike", 22, 2.2, [0.8, 1.6]], ["rock_snow", 46, 2.2, [0.9, 1.7]], ["rock_b", 16, 2.6, [1, 1.8]], ["dead_tree", 18, 2.6], ["grave", 8, 1.6], ["log", 8, 2.2], ["stump", 10, 1.8], ["rubble", 50, 0.2], ["bones", 14, 0.4]],
  }),
  D("gumus", "Gümüşhisar", [35, 50], 3000, 0, {
    yazi: "Kadim kalıntılar, zırhlı yaratıklar ve harabe muhafızları", zerre: [0, 0.5, 0, 0],
    hava: [[0.82, 0.83, 0.82], [0.70, 0.75, 0.84], [0.54, 0.51, 0.42], [1.02, 0.96, 0.84], 48, 330], pal: 1,
    yerler: ["Akrep Kumluğu", "Sessiz Avlu", "Zırhlı Ölüler Meydanı", "Kırık Su Kemeri", "Dış Surlar", "Kule Dibi", "Harabe Kapısı", "Gümüş Ocağı", "Taht Merdiveni"],
    canavar: [
      ["gm_akrep", "Harabe Örümceği", "spider", "crystal_spider", 36, 1.3, [1.16, 1.1, 0.96]],
      ["gm_tazi", "Zırhlı Tazı", "wolf", "ash_wolf", 37, 1.34, [1.1, 1.12, 1.2]],
      ["gm_iskelet", "Gümüş Zırhlı İskelet", "skeleton", "cursed_knight", 39, 1.12, [1.1, 1.14, 1.24]],
      ["gm_hortlak", "Kalıntı Hortlağı", "skeleton", "bone_knight", 42, 1.2, [0.78, 0.92, 1.06]],
      ["gm_okcu", "Sur Okçusu", "scout", "bone_archer", 43, 1.08, [1, 1, 1]],
      ["gm_kule", "Kule Efendisi", "captain", "bone_knight", 44, 1.42, [1, 1, 1], "Elit"],
      ["gm_muhafiz", "Harabe Muhafızı", "captain", "glacier_orc", 45, 1.16, [1, 1, 1]],
      ["gm_golem", "Gümüş Golem", "guardian", "obsidian_golem", 47, 0.88, [1.3, 1.36, 1.5]],
      ["gm_sovalye", "Hisar Şövalyesi", "captain", "bone_knight", 49, 1.46, [1, 1, 1], "Elit"],
    ],
    dev: ["gm_bey", "Gümüş Hisar Beyi", "vordak", "bone_king", 50, 1.62, [1.35, 1.42, 1.6], "Bölge lideri"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (let y = -78; y < 84; y += 11) for (const s of [1, -1]) { if (Math.abs(y + 8) < 6 || Math.abs(y - 60) < 6 || Math.abs(y + 30) < 4) continue; const kir = r() < 0.42, x = (y > -30 ? 3.4 : 0) + 7.6 * s; if (dolu.some(([p, q, w]) => Math.hypot(x - p, y - q) < w)) continue; dik(x, y, kir ? "column_broken" : "column", kir ? 1.5 : 1.35, 3); }
      for (const [x, y] of [[-46, -56], [-30, -70], [-49, -70]]) dik(x, y, "column_broken", 1.4, 3); ekle("bones", -36, -60, 30, 1.2, 3);
      for (const [x, y, a] of [[46, -52, 40], [25, -70, 130], [46, -70, 100], [26, -50, 70]]) dik(x, y, "wall_ruin", 1.3, 3, a); dik(36, -60, "statue", 1.4, 3);
      for (let i = 0; i < 9; i++) dik(-88 + (i % 3) * 3.4, -40 + Math.floor(i / 3) * 3.6, "grave", 1.1, 3, 90); for (const [x, y] of [[-64, -36], [-66, -14], [-88, -16]]) dik(x, y, "statue", 1.3, 3);
      bina("su_kemeri", 90, -30, 55, 1.15); ayir(90, -30, 11); bina("su_kemeri", 104, -10, 62, 1.1); ayir(104, -10, 9); for (const [x, y] of [[62, -30], [64, -8]]) dik(x, y, "column_broken", 1.5, 3);
      for (const [x, y, a] of [[-32, -32, 30], [-26, -36, 15], [-6, -12, 90]]) dik(x, y, "wall_ruin", 1.5, 3, a); dik(-36, -14, "tower", 1.15, 1, 0, 3.6); dik(-34, -24, "wall", 1.1, 1, 80, 3.6);
      dik(45, 20, "kale_harabe", 1.15, 3, 45, 13); dik(20, 18, "brazier", 1.1, 3); for (const x of [22, 36]) { ekle("banner_ice", x, -2, 0, 1.2, 1); dolu.push([x, -2, 1]); }
      dik(-68, 45, "arch", 1.9, 3, 0, 3); dik(-82, 30, "arch", 1.7, 3, 80, 3); for (const [x, y, a] of [[-55, 44, 40], [-80, 42, 130], [-57, 22, 10]]) dik(x, y, "wall_ruin", 1.4, 3, a);
      for (const [x, y, k] of [[88, 46, 1.6], [92, 34, 1.9], [66, 48, 1.3]]) dik(x, y, "rock_b", k, 3); dik(84, 28, "cart", 1.1, 3, 40); ekle("crate", 86, 26, 0, 1.1, 3); dik(64, 28, "forge", 1.1, 3, 60);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832 + 0.2; const x = -18 + Math.sin(a) * 14.6, y = 55 + Math.cos(a) * 14.6; if (dolu.some(([p, q, w]) => Math.hypot(x - p, y - q) < w)) continue; dik(x, y, i % 3 ? "gok_sutun" : "column_broken", 1.25, 3); }
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + 0.26; dik(-2 + Math.sin(a) * 21, 100 + Math.cos(a) * 21, i % 4 === 3 ? "statue" : "gok_sutun", i % 4 === 3 ? 1.6 : 1.45, 3, (a * 180) / Math.PI + 180); }
      dik(-2, 142, "castle_ice", 1.05, 1, 180, 20); ekle("arch", 68, 95, 0, 1.9, 3); dolu.push([68, 95, 3]); bina("yol_tabelasi", 7, -78, 190);
    },
    kenar: [["rock_b", "oak", "pine_b", "rock_b"], [1.5, 2.5], 1, ["pine_b", "oak"], "mountain"],
    orman: [["oak", 40, 4, [1, 1.7]], ["oak_red", 26, 4, [1, 1.6]], ["pine_b", 26, 3.6, [1, 1.5]], ["column_broken", 30, 2.4, [1, 1.6], 3], ["wall_ruin", 20, 3, [1, 1.5], 3], ["column", 10, 2.6, [1, 1.3], 3], ["statue", 6, 3, [1, 1.3], 3], ["rock_c", 34, 1.6], ["bush", 84, 0.6], ["flowers", 90, 0.2], ["rubble", 110, 0.2, [1, 1.6], 3], ["stump", 8, 1.8]],
  }),
  D("buz", "Ayaz Dağları", [50, 65], 3000, -600, {
    yazi: "Donmuş göl, buz mağaraları ve nadir madenler", zerre: [0, 0, 0, 0.8], kar: true,
    hava: [[0.72, 0.81, 0.94], [0.56, 0.66, 0.88], [0.48, 0.56, 0.70], [0.86, 0.93, 1.04], 36, 280], pal: 3,
    yerler: ["Ayaz Korusu", "Kaplan İzi", "Kristal Ağlar", "Şaman Çemberi", "Donmuş Göl", "Devler Yamacı", "Donmuş Mağara", "Buzul Kırığı", "Donmuş Nöbet"],
    canavar: [
      ["bu_kurt", "Ayaz Kurdu", "wolf", "frost_wolf", 51, 1.36, [1.4, 1.7, 2.2]],
      ["bu_kaplan", "Kar Kaplanı", "kaplan", "ash_wolf", 52, 1.5, [1, 1.02, 1.06]],
      ["bu_orumcek", "Buz Örümceği", "spider", "crystal_spider", 54, 1.36, [1, 1.5, 2.1]],
      ["bu_saman", "Buzul Şamanı", "goblin", "bone_archer", 57, 1.3, [0.8, 1.3, 2]],
      ["bu_ana", "Kristal Ana", "arachna", "bone_knight", 58, 1.35, [1.3, 1.9, 2.7], "Elit"],
      ["bu_dev", "Buz Devi", "orc", "glacier_orc", 60, 1.6, [1.4, 1.7, 2.1]],
      ["bu_yeti", "Yeti", "yeti", "glacier_orc", 62, 0.98, [1, 1.02, 1.05]],
      ["bu_golem", "Buzul Muhafızı", "guardian", "obsidian_golem", 63, 0.94, [1.1, 1.7, 2.5]],
      ["bu_nobetci", "Donmuş Nöbetçi", "captain", "bone_knight", 61, 1.42, [1, 1, 1], "Elit"],
    ],
    dev: ["bu_ejder", "Buz Ejderi Kırağı", "dragon", "ash_dragon", 65, 1.28, [1.02, 1.28, 1.7], "Bölge bossu", "ak"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, k] of [[42, -54, 1.6], [20, -70, 1.3], [40, -72, 1.5]]) dik(x, y, "pine_snow", k + 0.6, 3);
      for (const [x, y, k] of [[-50, -52, 1.8], [-28, -70, 1.5], [-50, -70, 1.6]]) dik(x, y, "rock_snow", k, 3); ekle("bones", -37, -56, 60, 1.2, 3);
      for (const [x, y, k] of [[88, -22, 1.4], [66, -38, 1.2], [84, -40, 1.3], [66, -18, 1.1]]) dik(x, y, "koza", k, 3); for (const [x, y] of [[90, -32], [76, -14]]) dik(x, y, "crystal", 1.9, 3);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832 + 0.2; dik(-74 + Math.sin(a) * 15, -20 + Math.cos(a) * 15, "obelisk", 1.2, 3); } dik(-74, -20, "brazier", 1.4, 3);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832 + 0.17; if (Math.abs(Math.sin(a * 2)) < 0.24) continue; dik(Math.sin(a) * 27.6, -4 + Math.cos(a) * 27.6, i % 3 ? "ice_spike" : "rock_snow", 1.1 + r() * 0.9, 3); }
      for (const [x, y, k] of [[84, 30, 2.4], [58, 36, 1.9], [82, 14, 2]]) dik(x, y, "rock_snow", k, 3); ekle("skull", 72, 34, 200, 1.1, 3); ekle("ribs", 60, 16, 60, 1.6, 3); dolu.push([60, 16, 4]); dik(69, 25, "brazier", 1.1, 3);
      bina("buz_magara", -103, 46, 118, 1.3); ayir(-103, 46, 10); for (const [x, y, k] of [[-96, 28, 1.9], [-86, 52, 1.7], [-70, 46, 1.3]]) dik(x, y, "ice_spike", k, 3); ekle("bones", -84, 40, 20, 1.3, 3);
      for (const [x, y, k] of [[40, 58, 2.6], [18, 60, 2], [38, 42, 2.2], [30, 66, 1.7]]) dik(x, y, "ice_spike", k, 3);
      for (const [x, y, a] of [[-40, 60, 30], [-15, 62, 120], [-38, 44, 80]]) dik(x, y, "wall_ruin", 1.4, 3, a); dik(-27, 66, "tower", 1.2, 1, 0, 3.6); for (const x of [-34, -20]) { ekle("banner_ice", x, 42, 0, 1.2, 1); dolu.push([x, 42, 1]); }
      for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.2832 + 0.24; if (Math.abs(a - 3.14) < 0.28) continue; dik(6 + Math.sin(a) * 21, 100 + Math.cos(a) * 21, "ice_spike", 2 + r() * 1.2, 3); }
      for (const [x, y, a, k] of [[-6, 112, 40, 2], [20, 110, 130, 1.8]]) { ekle("ribs", x, y, a, k, 3); dolu.push([x, y, 4]); }
      bina("yol_tabelasi", 6, -78, 190);
    },
    kenar: [["rock_snow", "ice_spike", "rock_snow", "pine_snow", "cliff"], [1.8, 3.2], 3, ["rock_snow", "pine_snow"], "peak"],
    orman: [["pine_snow", 70, 3.8, [1.1, 2]], ["ice_spike", 60, 2.4, [0.8, 2.1]], ["rock_snow", 50, 2.4, [1, 2]], ["crystal", 16, 2, [0.8, 1.6], 3], ["dead_tree", 12, 2.6], ["rubble", 50, 0.2], ["bones", 16, 0.4]],
  }),
  D("tac", "Güneş Tacı", [65, 80], 3000, 600, {
    yazi: "Kadim güneş tapınakları ve ışık muhafızları", zerre: [0, 1, 0, 0],
    hava: [[0.93, 0.85, 0.68], [0.78, 0.78, 0.82], [0.62, 0.53, 0.36], [1.08, 0.93, 0.66], 50, 340], pal: 3,
    yerler: ["Kızgın Taşlık", "Işık Yolu", "Aslan Tepesi", "Tütsü Avlusu", "Altın Sütunlar", "Büyük Tapınak", "Işık Ocağı", "Altın Mezarlar", "Tacın Kapısı"],
    canavar: [
      ["ta_akrep", "Güneş Örümceği", "spider", "crystal_spider", 66, 1.4, [1.7, 1.2, 0.6]],
      ["ta_muhafiz", "Işık Muhafızı", "captain", "glacier_orc", 68, 1.2, [1, 1, 1]],
      ["ta_aslan", "Güneş Aslanı", "aslan", "ash_wolf", 70, 1.55, [1.1, 1.02, 0.9]],
      ["ta_rahip", "Tapınak Rahibi", "mage", "bone_archer", 72, 1.1, [1, 1, 1]],
      ["ta_okcu", "Güneş Okçusu", "scout", "bone_archer", 73, 1.12, [1, 1, 1]],
      ["ta_bekci", "Tapınak Bekçisi", "guardian", "bone_knight", 76, 1.16, [1.6, 1.34, 0.8], "Elit"],
      ["ta_golem", "Işık Golemi", "guardian", "obsidian_golem", 75, 0.92, [1.7, 1.5, 1.05]],
      ["ta_olu", "Altın Zırhlı Ölü", "skeleton", "bone_knight", 77, 1.22, [1.5, 1.2, 0.7]],
      ["ta_savasci", "Taç Savaşçısı", "captain", "bone_knight", 78, 1.5, [1, 1, 1], "Elit"],
    ],
    dev: ["ta_rahipbasi", "Güneş Başrahibi", "shaman", "bone_king", 80, 1.7, [1, 1, 1], "Bölge lideri"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      for (const [x, y, k] of [[-48, -54, 1.2], [-26, -72, 1], [-48, -72, 1.1]]) dik(x, y, "kumtasi", k, 3); ekle("bones", -34, -58, 0, 1.2, 3);
      for (const [x, y, a] of [[20, -62, 0], [27, -52, 0], [40, -51, 0], [46, -62, 0], [40, -72, 0], [27, -73, 0]]) dik(x, y, "gunes_anit", 0.9, 3, a);
      for (const [x, y, k] of [[-92, -22, 1.8], [-70, -42, 1.4], [-88, -42, 1.6]]) dik(x, y, "rock_b", k, 3); for (const [x, y] of [[-66, -16], [-92, -34]]) dik(x, y, "palmiye", 1.4, 3); ekle("ribs", -84, -14, 60, 1.4, 3); dolu.push([-84, -14, 3.4]);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832 + 0.39; dik(76 + Math.sin(a) * 15, -24 + Math.cos(a) * 15, i % 2 ? "gok_sutun" : "brazier", i % 2 ? 1.25 : 1.3, 3); } dik(92, -34, "statue", 1.6, 3, 300);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + 0.31, x = -14 + Math.sin(a) * 15, y = -18 + Math.cos(a) * 15; if (i % 5 === 0) continue; dik(x, y, i % 3 ? "gok_sutun" : "column_broken", 1.35, 3); }
      bina("gunes_tapinagi", 52, 32, 218, 1.12); ayir(52, 32, 17); for (const [x, y] of [[22, 20], [46, 2], [24, 0]]) dik(x, y, "gunes_anit", 1, 3);
      for (const [x, y, k] of [[-88, 34, 1.3], [-60, 40, 1.2], [-84, 16, 1.1]]) dik(x, y, "kumtasi", k, 3); dik(-72, 28, "brazier", 1.6, 3); for (const [x, y] of [[-80, 42], [-58, 22]]) dik(x, y, "obelisk", 1.4, 3);
      for (let i = 0; i < 9; i++) dik(88 + (i % 3) * 3.6, 34 + Math.floor(i / 3) * 4.2, "grave", 1.25, 3, 270); for (const [x, y] of [[70, 52], [90, 50], [68, 26]]) dik(x, y, "statue", 1.5, 3, 200);
      dik(-34, 73, "tapinak", 0.82, 3, 155, 10); for (const [x, y] of [[-40, 56], [-17, 64]]) dik(x, y, "gunes_anit", 1.1, 3); for (const [x, y] of [[-30, 62.5], [-39, 60]]) dik(x, y, "brazier", 1.2, 3);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + 0.26; dik(Math.sin(a) * 21, 102 + Math.cos(a) * 21, i % 3 === 1 ? "gunes_anit" : "gok_sutun", i % 3 === 1 ? 1.2 : 1.5, 3); }
      bina("gunes_tapinagi", 0, 146, 180, 1.5); for (let y = -76; y < -40; y += 9) for (const s of [1, -1]) dik(7.4 * s, y, "gok_sutun", 1.2, 3);
      bina("yol_tabelasi", 7.4, -80, 190);
    },
    kenar: [["kumtasi", "rock_b", "kumtasi", "palmiye"], [1.2, 2.1], 3, ["kumtasi", "oak"], "mountain"],
    orman: [["palmiye", 44, 3.6, [1, 1.6], 3], ["oak", 26, 4, [1, 1.5], 3], ["rock_c", 40, 1.6], ["kumtasi", 12, 4, [0.6, 1]], ["kaktus", 14, 2.4, [0.9, 1.3], 3], ["column_broken", 22, 2.4, [1, 1.6], 3], ["gunes_anit", 6, 4, [0.8, 1], 3], ["bush", 90, 0.6, [0.9, 1.3], 3], ["flowers", 130, 0.2, [1, 1.6], 3], ["rubble", 80, 0.2, [1, 1.5], 3], ["obelisk", 8, 3, [1, 1.4], 3]],
    zindan: { x: -31.2, z: 67.4, no: 3, ad: "Karanlık Uçurum" },
  }),
  D("harabe", "Kraliyet Harabeleri", [80, 100], 3600, 0, {
    yazi: "Lanetli şövalyeler, düşmüş kral ve Ejderha Kalbi'nin izi", karanlik: 0.26, bulut: 0.75, zerre: [0, 0, 0.5, 0], gokRenk: [0.36, 0.34, 0.5],
    hava: [[0.44, 0.43, 0.52], [0.56, 0.56, 0.70], [0.37, 0.35, 0.38], [0.88, 0.84, 0.96], 30, 260], pal: 2,
    yerler: ["Kırık Kapı", "Saray Bahçesi", "Okçular Suru", "Hayalet Geçidi", "Kara Kütüphane", "Şövalyeler Meydanı", "Taş Nöbet", "Muhafız Kışlası", "Taht Yolu"],
    canavar: [
      ["ha_piyade", "Lanetli Piyade", "skeleton", "cursed_knight", 82, 1.16, [0.8, 0.84, 1.1]],
      ["ha_tazi", "Saray Tazısı", "wolf", "ash_wolf", 84, 1.44, [0.42, 0.42, 0.6]],
      ["ha_okcu", "Lanetli Okçu", "scout", "bone_archer", 85, 1.12, [1, 1, 1]],
      ["ha_hayalet", "Hayalet Şövalye", "captain", "bone_knight", 88, 1.2, [0.86, 1.25, 1.6]],
      ["ha_katip", "Kara Kâtip", "mage", "bone_archer", 90, 1.14, [1, 1, 1]],
      ["ha_sovalye", "Lanetli Şövalye", "captain", "glacier_orc", 92, 1.28, [1, 1, 1]],
      ["ha_gargoyl", "Taş Gargoyl", "guardian", "obsidian_golem", 94, 0.94, [0.62, 0.64, 0.8]],
      ["ha_muhafiz", "Kraliyet Muhafızı", "captain", "bone_knight", 96, 1.5, [1, 1, 1], "Elit"],
      ["ha_el", "Kralın Eli", "vordak", "bone_knight", 98, 1.4, [0.7, 0.72, 1], "Elit"],
    ],
    dev: ["ha_kral", "Düşmüş Kral Theodar", "npc_kral", "bone_king", 100, 1.9, [1, 1, 1], "Bölge bossu"],
    kur({ ekle, bina, dik, dolu, r, ayir }) {
      bina("tac_kemer", 0, -64, 0, 1.45); ayir(-6.4, -64, 3); ayir(6.4, -64, 3);
      for (let y = -46; y < 80; y += 12) for (const s of [1, -1]) { const x = 9 * s; if (Math.abs(y + 4) < 17 || Math.abs(y - 50) < 7 || dolu.some(([p, q, w]) => Math.hypot(x - p, y - q) < w)) continue; const kir = r() < 0.45; dik(x, y, kir ? "column_broken" : "gok_sutun", kir ? 1.6 : 1.45, 3); }
      for (const [x, y, k] of [[-66, -44, 1.6], [-44, -62, 1.4], [-64, -62, 1.5], [-42, -42, 1.3]]) dik(x, y, "dead_tree", k, 3); dik(-55, -53, "cesme", 1.2, 3); for (const [x, y] of [[-48, -48], [-62, -50]]) ekle("saksi", x, y, 40, 1.1, 3);
      for (const [x, y, a] of [[66, -40, 30], [70, -48, 60], [46, -62, 150]]) dik(x, y, "wall", 1.1, 1, a, 3.6); dik(72, -56, "tower", 1.25, 1, 0, 3.8); dik(44, -40, "wall_ruin", 1.5, 3, 20);
      dik(-94, -10, "arch", 2, 3, 90, 3); dik(-80, 7, "arch", 1.8, 3, 0, 3); for (const [x, y] of [[-68, -22], [-92, 4], [-90, -24]]) dik(x, y, "statue", 1.5, 3); for (const [x, y] of [[-72, 4], [-88, -2]]) dik(x, y, "brazier", 1.2, 3);
      dik(94, 8, "kale_harabe", 1.1, 3, 270, 13); for (const [x, y, a] of [[70, 12, 40], [66, -12, 120]]) dik(x, y, "wall_ruin", 1.5, 3, a); for (const [x, y] of [[84, -12], [72, -2]]) dik(x, y, "brazier", 1.1, 3);
      bina("kral_kirik", 25, 13, 226, 1.25); ayir(25, 13, 8); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + 0.31, x = Math.sin(a) * 19, y = -4 + Math.cos(a) * 19; if (dolu.some(([p, q, w]) => Math.hypot(x - p, y - q) < w)) continue; dik(x, y, i % 3 ? "statue" : "column_broken", i % 3 ? 1.5 : 1.7, 3, (a * 180) / Math.PI + 180); }
      for (const [x, y, k] of [[-76, 46, 1.6], [-50, 52, 1.5], [-74, 28, 1.4]]) dik(x, y, "obelisk", k, 2); for (const [x, y] of [[-62, 55], [-48, 32]]) dik(x, y, "statue", 1.7, 3); ekle("rubble", -66, 40, 0, 1.8, 3);
      dik(72, 58, "kale_harabe", 1, 3, 230, 12); for (const [x, y, a] of [[44, 58, 160], [42, 36, 30], [66, 34, 300]]) dik(x, y, "tent", 1.1, 2, a); dik(54, 44, "brazier", 1.3, 3); for (const x of [48, 62]) { ekle("banner_ice", x, 32, 10, 1.3, 1); dolu.push([x, 32, 1]); }
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832 + 0.22; if (Math.abs(a - 3.14) < 0.24) continue; dik(Math.sin(a) * 23.4, 101 + Math.cos(a) * 23.4, i % 4 === 1 ? "brazier" : i % 4 === 3 ? "column_broken" : "gok_sutun", i % 4 === 1 ? 1.5 : 1.7, 3); }
      ekle("castle_ice", 0, 150, 180, 1.5, 1); ekle("ejder_taht", 0, 121, 0, 1.15, 3); dolu.push([0, 121, 8]);
      bina("yol_tabelasi", 8, -80, 190);
    },
    kenar: [["rock_b", "dead_tree", "rock_b", "cliff"], [1.6, 2.7], 3, ["pine_b", "rock_b"], "spire"],
    orman: [["dead_tree", 60, 3, [1.1, 1.9]], ["pine_b", 26, 3.6, [1.1, 1.7], 3], ["column_broken", 36, 2.4, [1.1, 1.8], 3], ["wall_ruin", 26, 3, [1.1, 1.6], 3], ["statue", 10, 3, [1.1, 1.5], 3], ["grave", 46, 1.6, [1, 1.3], 2], ["obelisk", 8, 3, [1.1, 1.5], 3], ["crystal", 8, 2, [0.7, 1.2], 3], ["rock_c", 34, 1.6], ["bush", 40, 0.6, [0.9, 1.2], 3], ["bones", 30, 0.4], ["rubble", 130, 0.2, [1, 1.7], 3]],
  }),
];
/** Bölgeden bölgeye yürünen yol: Taçkent'in güney kapısı ilk bölgenin kampına, her kuzey geçidi sıradakinin kampına çıkar */
export const VAL_SIRA = VALTHERIA.map((d) => d.id);
