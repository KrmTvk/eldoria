// ELDORIA 3.3.0: Ortak dünya. İki krallığın da girebildiği beş bölge, güneyden kuzeye: Sisli Sınır, Kayıp Krallık, Ejderha Vadisi, Kadim Tapınak, Mühür Yarığı.
//   Kurallar valtheria.js ile aynı: yer sayıları bolge_plan.js'te, canavar sırası oradaki "yer" sırasıyla aynıdır. Bölgelerin kimlikleri eski kayıtlar için aynı kaldı.
//   dunya: bölgenin beyi dünya bossudur (dunya_boss.js), zor: vuruş katı, bosluk: sınırın ötesi uçurum.
import { Yer } from "./yer_motoru.js";
const D = (id, ad, sv, x, z, o) => { const b = new Yer(id, x, z); return { id, ad, sv, ac: sv[0], x, z, b, plan: b.plan, dunya: true, ...o }; };
const halka = (n, R, cx, cy, fn, kay = 0.26) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + kay; fn(cx + Math.sin(a) * R, cy + Math.cos(a) * R, i, (a * 180) / Math.PI); } };
/** Kampın ortak süsü: iki krallığın çadırları ve yol tabelası */
const kampSus = ({ bina, dik, ayir }, pal, z = -98) => { bina("yol_tabelasi", 6.4, z + 20, 190); dik(20, z - 6, "tent", 1.2, pal, 90, 4); dik(-21, z - 8, "tent", 1.1, pal, 250, 4); ayir(27, 58, 7); };

export const ORTAK = [
  D("kor", "Sisli Sınır", [30, 45], 0, -600, {
    yazi: "İki krallığın eski sınırı. Sis çökeli beri kimse karşı kıyıyı göremiyor", karanlik: 0.2, bulut: 0.94, suRenk: [0.72, 0.82, 0.84], zerre: [0, 0, 0.5, 0.5], gokRenk: [0.62, 0.66, 0.7], bulutRenk: [0.72, 0.76, 0.78],
    hava: [[0.60, 0.65, 0.66], [0.62, 0.66, 0.72], [0.42, 0.44, 0.42], [0.86, 0.90, 0.92], 15, 142], pal: 3, zor: 1.05,
    yerler: ["Uluyan Pus", "Böcek Sazlığı", "Kaçak Kampı", "Kayıp Siper", "Ağlı Yamaç", "Yüzbaşının Mezarı", "Çürük Koru", "Trol Geçidi", "Cadı Halkası"],
    canavar: [
      ["ss_kurt", "Sis Kurdu", "wolf", "frost_wolf", 31, 1.28, [1.16, 1.24, 1.3]],
      ["ss_bocek", "Bataklık Böceği", "bocek", "crystal_spider", 33, 1.05, [1.05, 1.1, 0.8]],
      ["ss_kacak", "Sınır Kaçağı", "scout", "bone_archer", 34, 1.06, [1, 1, 1]],
      ["ss_hayalet", "Sis Hayaleti", "hayalet", "bone_archer", 36, 1.05, [1, 1.05, 1.08]],
      ["ss_orumcek", "Sis Örümceği", "spider", "crystal_spider", 37, 1.34, [1.2, 1.26, 1.3]],
      ["ss_yuzbasi", "Unutulmuş Yüzbaşı", "captain", "bone_knight", 39, 1.42, [1, 1, 1], "Elit"],
      ["ss_agac", "Çürük Kök", "agac", "glacier_orc", 40, 0.72, [0.92, 1, 0.9]],
      ["ss_trol", "Köprü Trolü", "orc", "glacier_orc", 42, 1.46, [0.86, 1.04, 0.94]],
      ["ss_cadi", "Sis Cadısı", "shaman_k", "bone_knight", 43, 1.32, [1, 1, 1], "Elit"],
    ],
    dev: ["ss_nerath", "Nerath", "hayalet", "bone_king", 45, 2.35, [0.78, 1.12, 1.2], "Sisin Efendisi"],
    kur(k) {
      const { ekle, bina, dik, dolu, r, ayir } = k;
      bina("ikiz_kule", 0, -5.6, 180); ayir(-5.4, -5.6, 3.4); ayir(5.4, -5.6, 3.4);
      for (const [x, y, s] of [[-46, -50, 1.8], [-22, -70, 1.6], [-48, -70, 1.9]]) dik(x, y, "dead_tree", s, 3); ekle("bones", -37, -57, 40, 1.2, 3); dik(-26, -48, "rock_b", 1.5, 3);
      halka(8, 13.4, 32, -61, (x, y, i) => dik(x, y, i % 2 ? "yumurta" : "saz", i % 2 ? 0.9 : 1.3, 3)); for (let i = 0; i < 9; i++) ekle("saz", 24 + r() * 16, -70 + r() * 18, r() * 360, 1 + r() * 0.4, 3);
      for (const [x, y, a] of [[-84, -24, 60], [-86, -40, 100], [-72, -46, 170]]) dik(x, y, "tent", 1.15, 3, a); dik(-72, -32, "brazier", 1.1, 3); for (const [x, y, a] of [[-60, -44, 210], [-58, -26, 280]]) dik(x, y, "barricade", 1.3, 3, a); ekle("crate", -80, -28, 20, 1.1, 3); ekle("barrel", -78.4, -27, 0, 1, 3);
      for (const [x, y, a] of [[84, -22, 250], [82, -40, 300], [60, -42, 20], [58, -20, 130]]) dik(x, y, "savas_enkaz", 1.05, 3, a, 3); halka(6, 13.8, 70, -30, (x, y, i) => dik(x, y, i % 2 ? "ruh_feneri" : "grave", i % 2 ? 0.85 : 1.3, 3, 180));
      for (const [x, y, s] of [[-42, -14, 1.3], [-20, -32, 1.2], [-40, -30, 1.1]]) dik(x, y, "koza", s, 3); dik(-30, -7, "ag_aski", 1.3, 3, 20, 2); dik(-18, -13, "dead_tree", 1.9, 3);
      for (let i = 0; i < 8; i++) dik(27 + (i % 4) * 4.6, -32 - Math.floor(i / 4) * 0 + Math.floor(i / 4) * 24, "grave", 1.3, 3, i < 4 ? 180 : 0); for (const s of [1, -1]) { ekle(s > 0 ? "banner_shadow" : "banner_ice", 34 + s * 8, -31.4, 0, 1.5, s > 0 ? 2 : 1); dolu.push([34 + s * 8, -31.4, 1.2]); } dik(48, -14, "sancak_diregi", 1, 3);
      for (const [x, y, s] of [[-82, 46, 0.6], [-56, 48, 0.54], [-80, 28, 0.62], [-60, 26, 0.5]]) dik(x, y, "lanetli_agac", s, 3, undefined, 4.6 * s + 1); halka(6, 13, -68, 38, (x, y, i) => dik(x, y, i % 2 ? "stump" : "big_mushroom", 1.3, 3));
      for (const [x, y, s] of [[90, 44, 2.2], [88, 28, 2], [66, 48, 1.8]]) dik(x, y, "rock_b", s, 3); ekle("ribs", 92, 18, 60, 1.3, 3); dolu.push([92, 18, 3]); dik(60, 34, "log", 1.4, 3); ekle("skull", 80, 46, 200, 0.8, 3); ekle("bones", 74, 40, 20, 1.4, 3);
      halka(9, 14, -32, 54, (x, y, i) => dik(x, y, i % 3 ? "obelisk_k" : "ruh_feneri", i % 3 ? 1 : 0.95, 2)); dik(-32, 56, "muhur_halka", 0.76, 2, 0, 0.1);
      halka(13, 21.6, -6, 100, (x, y, i, a) => { if (y > 82) dik(x, y, i % 3 ? "column_broken" : "ruh_feneri", i % 3 ? 1.7 : 1.15, 3, a + 180); }); bina("kale_harabe", -6, 131, 180, 1.25); ayir(-6, 131, 12);
      dik(54, -78, "yikik_ev", 1, 3, 40, 5); dik(-92, 4, "yikik_ev", 1.05, 3, 120, 5); dik(94, -4, "yikik_ev", 0.95, 3, 250, 5); dik(16, 40, "wall_ruin", 1.5, 3, 30); dik(-18, 26, "wall_ruin", 1.4, 3, 110); kampSus(k, 3);
    },
    kenar: [["dead_tree", "rock_b", "pine_a", "rock_b"], [1.6, 2.6], 3, ["pine_a", "dead_tree"], "mountain"],
    orman: [["dead_tree", 66, 3.4, [1.2, 2.1]], ["pine_a", 40, 3.6, [1.1, 1.8]], ["savas_enkaz", 12, 4, [0.75, 1.05], 3], ["wall_ruin", 14, 3, [1, 1.5], 3], ["rock_c", 40, 1.6], ["rock_b", 16, 2.6, [1, 1.7]], ["grave", 20, 1.6, [0.9, 1.3], 3], ["bush", 90, 0.6], ["fern", 110, 0.2], ["stump", 18, 1.8], ["log", 12, 2.2], ["bones", 24, 0.4, [0.8, 1.3], 3], ["mushroom", 50, 0.2, [1, 1.8]]],
    sazlik: 64,
  }),
  D("batak", "Kayıp Krallık", [45, 60], -600, 0, {
    yazi: "İki halkın bir zamanlar birlikte yaşadığı başkent. Sular altında kaldı, sahipleri hâlâ sokaklarında", karanlik: 0.14, bulut: 0.88, suRenk: [0.44, 0.78, 0.86], zerre: [0, 0, 0.9, 0], gokRenk: [0.44, 0.52, 0.74], bulutRenk: [0.54, 0.62, 0.78],
    hava: [[0.40, 0.50, 0.53], [0.54, 0.61, 0.70], [0.36, 0.40, 0.39], [0.92, 0.98, 1.0], 26, 210], pal: 3, zor: 1.3,
    yerler: ["Yosunlu Kıyı", "Boğulan Alay", "Saray Köpekliği", "Ruhlar Kapısı", "Suskun Revak", "Çifte Arma Meydanı", "Mermer Sıra", "Batık Bahçe", "Kraliçe Sekisi"],
    canavar: [
      ["kk_yengec", "Batık Yengeç", "yengec", "crystal_spider", 46, 1.16, [1, 1, 1]],
      ["kk_asker", "Boğulmuş Asker", "skeleton", "cursed_knight", 47, 1.18, [0.72, 0.98, 0.9]],
      ["kk_tazi", "Saray Köpeği", "tazi", "ash_wolf", 48, 1.36, [0.62, 0.84, 0.96]],
      ["kk_hayalet", "Saraylı Ruhu", "hayalet", "bone_archer", 50, 1.1, [0.86, 1, 1.3]],
      ["kk_okcu", "Suskun Okçu", "scout", "bone_archer", 52, 1.1, [1, 1, 1]],
      ["kk_sovalye", "Çifte Armalı Şövalye", "captain", "bone_knight", 54, 1.48, [1, 1, 1], "Elit"],
      ["kk_golem", "Mermer Muhafız", "guardian", "obsidian_golem", 55, 0.92, [1.16, 1.2, 1.24]],
      ["kk_sarmasik", "Batık Sarmaşık", "bitki", "crystal_spider", 56, 1.34, [0.7, 1.1, 1.05]],
      ["kk_golge", "Kraliçenin Gölgesi", "hayalet", "bone_knight", 58, 1.56, [0.8, 0.66, 1.3], "Elit"],
    ],
    dev: ["bt_ana", "Morvax", "morvax", "bone_king", 60, 1.75, [1, 1, 1], "Gölge Efendisi"],
    kur(k) {
      const { ekle, bina, dik, dolu, r, ayir } = k;
      bina("batik_saray", 0, 38, 180, 1.32); ayir(-7, 38, 9); ayir(7, 38, 9);
      for (const [x, y] of [[-46, -52], [-22, -72], [-48, -70]]) dik(x, y, "rock_b", 1.6, 3); for (let i = 0; i < 8; i++) ekle("saz", -44 + r() * 20, -74 + r() * 24, r() * 360, 1.1, 3); dik(-26, -50, "column_broken", 1.5, 3); ekle("ribs", -44, -60, 40, 1, 3);
      for (let i = 0; i < 8; i++) dik(26 + (i % 4) * 4.4, -74 + Math.floor(i / 4) * 26, i % 3 ? "grave" : "lahit", i % 3 ? 1.3 : 1.1, 3, 180); dik(48, -56, "savas_enkaz", 1.05, 3, 80, 3);
      for (const [x, y, a] of [[-88, -20, 40], [-88, -40, 100], [-66, -44, 200]]) dik(x, y, "wall_ruin", 1.7, 3, a); for (const s of [1, -1]) dik(-76 + 7 * s, -14, "gate_post", 0.9, 3, 0, 1.6);
      bina("tac_kemer", 74, -12, 180, 1.05); ayir(69, -12, 3); ayir(79, -12, 3); halka(6, 13.6, 74, -27, (x, y, i) => { if (y < -20) dik(x, y, "ruh_feneri", 0.95, 2); });
      for (const y of [-42, -34, -26, -18]) for (const s of [1, -1]) dik(8.4 * s, y, (y + 42) % 16 ? "column_broken" : "column", 1.7, 3, undefined, 1.3);
      for (const s of [1, -1]) { ekle(s > 0 ? "banner_shadow" : "banner_ice", 9 * s, 9, 0, 1.6, s > 0 ? 2 : 1); dolu.push([9 * s, 9, 1.2]); dik(11.6 * s, -3, "statue", 1.7, 3, -90 * s, 1.8); }
      halka(8, 14.4, -76, 34, (x, y, i, a) => dik(x, y, i % 2 ? "statue" : "column_broken", 1.6, 3, a + 180, 1.6)); dik(-60, 22, "su_kemeri", 0.9, 3, 80, 6);
      halka(9, 14, 77, 34, (x, y, i) => dik(x, y, i % 2 ? "lanetli_cicek" : "bush", i % 2 ? 1.2 + r() * 0.3 : 1.5, 3)); dik(92, 46, "ag_aski", 1.3, 3, 60, 2); dik(94, 22, "oak", 1.3, 3);
      dik(-34, 74, "kule_taht", 1.15, 2, 180, 3.4); halka(8, 13.4, -34, 60, (x, y, i) => { if (y < 68) dik(x, y, i % 2 ? "ruh_feneri" : "obelisk_k", 1, 2); });
      halka(14, 22, 0, 102, (x, y, i, a) => { if (y > 84) dik(x, y, i % 3 === 1 ? "crystal" : i % 3 ? "kule_sutun" : "ruh_feneri", i % 3 === 1 ? 2.2 : i % 3 ? 1.1 : 1.3, 2, a, 2); }); ekle("kara_kule", 0, 133, 180, 1.55, 2, -1.6); ayir(0, 133, 9); for (const [x, y, k] of [[-9, 130, 2.2], [9.5, 131, 2.4], [-5, 126, 1.5]]) dik(x, y, "rock_b", k, 2);
      for (const [x, y, a] of [[-104, 10, 90], [106, 8, 90], [52, -68, 40], [-50, 78, 30]]) dik(x, y, "su_kemeri", 0.95, 3, a, 6); for (const [x, y, a] of [[20, -4, 30], [-20, -6, 100], [24, 24, 10], [40, 68, 60]]) dik(x, y, "wall_ruin", 1.6, 3, a); dik(46, 0, "cesme", 1.2, 3, 0, 3); kampSus(k, 3, -100);
    },
    kenar: [["rock_b", "wall_ruin", "rock_b", "dead_tree"], [1.6, 2.6], 3, ["rock_b", "pine_a"], "mountain"],
    orman: [["column_broken", 40, 2.4, [1.1, 1.8], 3], ["wall_ruin", 30, 3, [1.1, 1.7], 3], ["dead_tree", 34, 3.4, [1.2, 2]], ["oak", 20, 4, [1.1, 1.6]], ["crystal", 26, 1.8, [0.9, 1.7], 2], ["rock_c", 40, 1.6], ["rock_b", 16, 2.6, [1, 1.7]], ["statue", 10, 2.6, [1.2, 1.6], 3], ["bush", 70, 0.6], ["fern", 100, 0.2], ["rubble", 120, 0.2, [1, 1.7], 3], ["bones", 30, 0.4, [0.8, 1.3], 3], ["mushroom", 60, 0.2, [1, 1.8]]],
    sazlik: 46,
  }),
  D("yayla", "Ejderha Vadisi", [60, 75], 1200, 600, {
    yazi: "Ejderhaların doğup öldüğü vadi. Kemiklerin sahibi ilk ejderhadır derler", karanlik: 0, bulut: 0.5, suRenk: [0.6, 0.86, 0.84], zerre: [0.35, 0, 0, 0.3], gokRenk: [1.16, 0.86, 0.62], bulutRenk: [1.1, 0.82, 0.62],
    hava: [[0.78, 0.62, 0.46], [0.66, 0.64, 0.68], [0.54, 0.44, 0.32], [1.06, 0.88, 0.64], 40, 310], pal: 3, zor: 1.12,
    yerler: ["Yavru Kayalıkları", "Kertenkele Yamacı", "Kızıl Kıskaç Düzlüğü", "Avcı Kampı", "Pars Taşları", "Ana Yuva", "Pul Ocağı", "Pullu Mihrap", "Muhafız Eşiği"],
    canavar: [
      ["ev_yavru", "Vadi Ejderciği", "dragon", "ash_wolf", 61, 0.34, [0.7, 0.86, 0.46]],
      ["ev_kertenkele", "Kaya Kertenkelesi", "kertenkele", "wild_boar", 62, 1.3, [1, 1, 1]],
      ["ev_akrep", "Kızıl Kıskaç", "akrep", "crystal_spider", 64, 1.22, [1.5, 0.72, 0.5]],
      ["ev_avci", "Ejder Avcısı", "archer", "bone_archer", 66, 1.12, [1, 1, 1]],
      ["ev_pars", "Yamaç Parsı", "kaplan", "ash_wolf", 67, 1.56, [1.55, 0.98, 0.46]],
      ["ev_ana", "Yuva Anası", "kertenkele", "bone_knight", 69, 1.95, [0.84, 0.62, 0.5], "Elit"],
      ["ev_golem", "Kemik Devi", "guardian", "obsidian_golem", 70, 0.98, [1.3, 1.2, 1]],
      ["ev_rahip", "Pul Rahibi", "ejder_k", "bone_archer", 72, 1.12, [1, 1, 1]],
      ["ev_muhafiz", "Vadi Muhafızı", "ejder_insan", "bone_knight", 73, 1.56, [0.84, 1, 0.66], "Elit"],
    ],
    dev: ["yy_bork", "Ignar", "dragon", "ash_dragon", 75, 1.35, [2.3, 0.72, 0.36], "Ateş Ejderhası"],
    kur(k) {
      const { ekle, bina, dik, dolu, r, ayir } = k;
      ekle("ejder_iskelet", 2, 7, 196, 1.12, 3); ayir(2, 7, 16); for (const [x, y] of [[-7, 19], [12, -4]]) dik(x, y, "rock_b", 1.4, 3);
      for (const [x, y, s] of [[-46, -50, 1.05], [-22, -70, 0.95], [-48, -70, 0.9]]) dik(x, y, "ejder_yuva", s, 3, undefined, 4); for (const [x, y] of [[-28, -49], [-36, -74]]) dik(x, y, "yumurta", 1.5, 3);
      for (const [x, y, s] of [[46, -50, 1.1], [22, -72, 0.9], [48, -70, 1]]) dik(x, y, "kumtasi", s, 3); dik(36, -45, "rock_b", 2, 3); ekle("bones", 30, -56, 30, 1.4, 3);
      halka(7, 13.8, -74, -27, (x, y, i) => dik(x, y, i % 2 ? "rock_b" : "kaktus", i % 2 ? 1.5 : 1.2, 3)); ekle("ribs", -80, -34, 100, 1.4, 3); dolu.push([-80, -34, 3]);
      for (const [x, y, a] of [[84, -18, 250], [84, -38, 300], [62, -42, 20]]) dik(x, y, "tent", 1.2, 3, a); dik(72, -27, "brazier", 1.2, 3); dik(60, -16, "sancak_diregi", 1, 3); ekle("skull", 80, -28, 260, 0.9, 3); dolu.push([80, -28, 2]); for (const [x, y, a] of [[70, -13, 180], [88, -28, 270]]) dik(x, y, "palisade", 1.2, 3, a);
      for (const [x, y, s] of [[36, -34, 1.9], [14, -32, 1.6], [34, -13, 1.5]]) dik(x, y, "rock_b", s, 3); dik(18, -14, "oak", 1.3, 3);
      dik(40, 28, "ejder_yuva", 1.7, 3, undefined, 6); for (const [x, y] of [[32, 26], [47, 25], [50, 17], [30, 18]]) dik(x, y, "yumurta", 1.7, 3); ekle("bones", 44, 12, 60, 1.6, 3); ekle("skull", 34, 8, 120, 0.8, 3);
      halka(8, 14, -78, 28, (x, y, i) => dik(x, y, i % 2 ? "ribs" : "rock_b", i % 2 ? 1.1 : 1.7, 3, undefined, 2.4));
      halka(8, 14.4, 78, 32, (x, y, i, a) => dik(x, y, i % 2 ? "obelisk_r" : "brazier", i % 2 ? 1.5 : 1.3, 3, a)); ekle("skull", 78, 34, 200, 1.2, 3);
      bina("ejder_kapi", -72, 74, 180, 0.72); ayir(-76.5, 74, 2.6); ayir(-67.5, 74, 2.6); halka(7, 13.6, -36, 54, (x, y, i, a) => { if (y < 62) dik(x, y, i % 2 ? "gargoyl" : "brazier", i % 2 ? 1.3 : 1.4, 3, a, 1.6); });
      halka(13, 23, 8, 101, (x, y, i, a) => { if (y > 82) dik(x, y, i % 3 ? "bazalt" : "brazier", i % 3 ? 1.2 : 2, 0, a, 2.6); }); dik(8, 131, "ejder_yuva", 2.6, 0, 180, 9); for (const [x, y, s] of [[-2, 125, 1.4], [18, 126, 1.5]]) dik(x, y, "hazine", s, 3); for (const [x, y] of [[-14, 112], [30, 112]]) dik(x, y, "vent", 1.5, 0);
      for (const [x, y] of [[-46, 8], [-60, -2], [-50, -8]]) dik(x, y, "vent", 1.2, 3); kampSus(k, 3);
    },
    kenar: [["kumtasi", "rock_b", "kumtasi", "rock_b"], [1.3, 2.2], 3, ["kumtasi", "pine_b"], "mountain"],
    orman: [["oak", 44, 4, [1, 1.7]], ["pine_b", 34, 3.6, [1, 1.7]], ["kumtasi", 20, 4, [0.6, 1.15]], ["rock_b", 26, 2.8, [1, 2]], ["rock_c", 46, 1.6], ["ribs", 9, 3, [1, 1.6]], ["skull", 9, 1.8, [0.5, 0.95]], ["bones", 40, 0.4, [0.9, 1.5]], ["bush", 120, 0.6], ["flowers", 90, 0.2, [1, 1.6]], ["fern", 60, 0.2], ["yumurta", 8, 1.8, [0.8, 1.2]], ["log", 10, 2.2]],
    sazlik: 26,
  }),
  D("col", "Kadim Tapınak", [75, 90], 0, 600, {
    yazi: "Kadim Mühür'ün yazıldığı yer. Rahipleri uyumadı, yalnız sustu", karanlik: 0, bulut: 0.34, suRenk: [0.5, 0.86, 0.8], zerre: [0, 0, 0, 1], gokRenk: [1.12, 0.92, 0.7], bulutRenk: [1.12, 0.96, 0.76],
    hava: [[0.90, 0.78, 0.60], [0.70, 0.69, 0.72], [0.62, 0.50, 0.36], [1.08, 0.92, 0.66], 44, 320], pal: 3, zor: 1.15,
    yerler: ["Akrep Kumu", "Açık Lahitler", "Kutsal Böcek Çukuru", "Çakallı Kapı", "Tapınak Yolu", "Kum Devleri", "Büyücü Avlusu", "Aslan Yatağı", "Hükümdar Divanı"],
    canavar: [
      ["km_akrep", "Kum Akrebi", "akrep", "crystal_spider", 76, 1.26, [1.5, 1.24, 0.8]],
      ["km_mumya", "Kadim Mumya", "mumya", "cursed_knight", 78, 1.14, [1, 1, 1]],
      ["km_bocek", "Kutsal Böcek", "bocek", "crystal_spider", 79, 1.3, [1.7, 1.3, 0.6]],
      ["km_cakal", "Tapınak Çakalı", "tazi", "ash_wolf", 81, 1.48, [0.62, 0.62, 0.72]],
      ["km_okcu", "Mühür Okçusu", "scout", "bone_archer", 82, 1.14, [1, 1, 1]],
      ["km_golem", "Kum Devi", "guardian", "obsidian_golem", 84, 1.04, [1.6, 1.24, 0.8]],
      ["km_buyucu", "Kum Büyücüsü", "mage", "bone_archer", 85, 1.14, [1, 1, 1]],
      ["km_aslan", "Kum Aslanı", "aslan", "glacier_orc", 87, 1.7, [0.92, 0.88, 0.82], "Elit"],
      ["km_muhafiz", "Hükümdarın Muhafızı", "mumya", "bone_knight", 88, 1.52, [0.9, 0.78, 0.62], "Elit"],
    ],
    dev: ["km_zaruk", "Zaruk", "kum_krali", "bone_king", 90, 2.05, [1, 1, 1], "Kum Hükümdarı"],
    kur(k) {
      const { ekle, bina, dik, dolu, r, ayir } = k;
      bina("kadim_piramit", 0, 39, 180); ayir(-7, 39, 11); ayir(7, 39, 11); for (const s of [1, -1]) { bina("sfenks", 12 * s, -56, 180); ayir(12 * s, -60, 4); ayir(12 * s, -51, 4); }
      for (const y of [-40, -32, -2]) for (const s of [1, -1]) dik(8.6 * s, y, "obelisk_k", 1.6, 3, undefined, 1.4);
      for (const [x, y, s] of [[-48, -52, 1.1], [-26, -74, 0.9], [-50, -72, 1]]) dik(x, y, "kumtasi", s, 3); ekle("ribs", -30, -50, 40, 1.4, 3); dolu.push([-30, -50, 3]); ekle("bones", -40, -58, 40, 1.3, 3);
      for (let i = 0; i < 6; i++) dik(28 + (i % 3) * 8, -74 + Math.floor(i / 3) * 25, "lahit", 1.25, 3, i < 3 ? 0 : 180, 1.9); dik(50, -62, "column_broken", 1.7, 3); dik(22, -60, "column_broken", 1.6, 3);
      halka(8, 13.8, -78, -27, (x, y, i) => dik(x, y, i % 2 ? "yumurta" : "rock_c", i % 2 ? 1.3 : 1.6, 3)); dik(-92, -32, "kumtasi", 1.3, 3);
      for (const [x, y, a] of [[68, -13, 180], [84, -13, 180]]) dik(x, y, "statue", 1.9, 3, a, 1.8); for (const [x, y, a] of [[90, -24, 80], [88, -40, 120], [64, -42, 210]]) dik(x, y, "wall_ruin", 1.7, 3, a);
      for (const [x, y] of [[-10, -26], [10, -26], [-11, -12], [11, -12]]) dik(x, y, "column", 1.9, 3, undefined, 1.5);
      for (const [x, y, s] of [[-62, 20, 1.2], [-42, -2, 1], [-62, 0, 1.1]]) dik(x, y, "kumtasi", s, 3); dik(-48, 23, "column_broken", 1.8, 3);
      halka(8, 12.8, 50, 10, (x, y, i, a) => { if (Math.abs(y - 9) > 4) dik(x, y, i % 2 ? "obelisk_k" : "brazier", i % 2 ? 1.6 : 1.5, 3, a); });
      for (const [x, y, a] of [[-88, 50, 100], [-64, 56, 200], [-88, 34, 70]]) dik(x, y, "sfenks", 0.62, 3, a, 4); dik(-76, 58, "column", 1.9, 3);
      dik(78, 60, "kule_taht", 1.2, 3, 180, 3.4); halka(8, 14, 78, 43, (x, y, i, a) => { if (y < 54) dik(x, y, i % 2 ? "statue" : "brazier", i % 2 ? 1.7 : 1.6, 3, a + 180, 1.6); });
      halka(14, 23, 0, 103, (x, y, i, a) => { if (y > 84) dik(x, y, i % 3 ? "column" : "brazier", i % 3 ? 2.1 : 2, 3, a, 1.7); }); bina("gunes_tapinagi", 0, 140, 180, 1.25); ayir(0, 140, 14);
      for (const [x, y] of [[-96, -48], [-94, -62], [-112, -46], [98, -48], [96, -62], [114, -50]]) dik(x, y, "palmiye", 1 + r() * 0.3, 3, undefined, 1.2);
      for (const [x, y, a] of [[-22, -92, 30], [24, -86, 200], [30, 44, 100]]) dik(x, y, "column_broken", 1.7, 3, a); dik(40, 62, "kral_kirik", 0.95, 3, 215, 7); kampSus(k, 3, -100);
    },
    kenar: [["kumtasi", "rock_b", "kumtasi", "bazalt"], [1.4, 2.3], 3, ["kumtasi", "rock_b"], "mountain"],
    orman: [["kumtasi", 30, 4, [0.6, 1.2]], ["palmiye", 22, 3, [0.9, 1.35]], ["kaktus", 40, 2.2, [0.9, 1.5]], ["column_broken", 30, 2.4, [1.1, 1.9], 3], ["wall_ruin", 16, 3, [1.1, 1.7], 3], ["obelisk_k", 9, 2.8, [1, 1.8]], ["statue", 8, 2.6, [1.2, 1.7], 3], ["rock_c", 50, 1.6], ["rock_b", 18, 2.8, [1, 1.9]], ["bones", 50, 0.4, [0.9, 1.5]], ["rubble", 100, 0.2, [1, 1.6], 3], ["bush", 30, 0.6], ["ribs", 6, 3, [1.1, 1.6]]],
    sazlik: 14,
  }),
  D("gok", "Mühür Yarığı", [90, 100], 600, 600, {
    yazi: "Kadim Mühür'ün yarıldığı yer. Yarığın öbür yanından bakan bir şey var", karanlik: 0.5, bulut: 0.8, zerre: [0, 0, 1.2, 0], gokRenk: [0.72, 0.42, 1.08], bulutRenk: [0.66, 0.4, 0.98], bosluk: true, yarikGok: true, zor: 1.35,
    hava: [[0.30, 0.23, 0.48], [0.56, 0.48, 0.82], [0.36, 0.31, 0.48], [0.92, 0.84, 1.04], 38, 300], pal: 2,
    yerler: ["Gözler Bahçesi", "Yarık Koşusu", "Boşluk Ağları", "Yankı Merdiveni", "Kırık Mühürler", "Muhafız Sırası", "Yarık Karargâhı", "Dev Eşiği", "Ana Koza"],
    canavar: [
      ["my_goz", "Boşluk Gözü", "goz", "crystal_spider", 90, 1.2, [1, 1, 1]],
      ["my_tazi", "Yarık Tazısı", "tazi", "frost_wolf", 91, 1.56, [0.8, 0.6, 1.5]],
      ["my_orumcek", "Boşluk Dokuyan", "spider", "crystal_spider", 92, 1.66, [0.86, 0.6, 1.6]],
      ["my_yanki", "Yankı", "hayalet", "bone_archer", 93, 1.22, [0.9, 0.7, 1.6]],
      ["my_kirici", "Mühür Kıran", "mage", "bone_archer", 94, 1.18, [1, 1, 1]],
      ["my_muhafiz", "Kadim Muhafız", "captain", "bone_knight", 96, 1.36, [1, 1, 1]],
      ["my_savasci", "Yarık Savaşçısı", "ejder_insan", "bone_knight", 97, 1.4, [0.72, 0.6, 1.4]],
      ["my_dev", "Boşluk Devi", "guardian", "obsidian_golem", 98, 1.24, [0.74, 0.6, 1.3], "Elit"],
      ["my_ana", "Yarık Anası", "arachna", "bone_knight", 99, 1.5, [0.9, 0.62, 1.8], "Elit"],
    ],
    dev: ["gk_ejder", "Azhur", "azhur", "ruin_guardian", 100, 2.1, [1, 1, 1], "Kadim Varlık"],
    kur(k) {
      const { ekle, bina, dik, dolu, r, ayir } = k;
      bina("yarik_tasi", 0, 10, 180, 1.75); ayir(0, 10, 11);
      halka(9, 13.8, -34, -59, (x, y, i) => dik(x, y, i % 2 ? "muhur_tasi" : "crystal", i % 2 ? 1 : 1.9, 2)); halka(7, 13.8, 34, -60, (x, y, i, a) => dik(x, y, i % 2 ? "rock_b" : "obelisk_k", 1.6, 2, a));
      for (const [x, y, s] of [[-88, -20, 1.6], [-86, -38, 1.4], [-64, -40, 1.5]]) dik(x, y, "koza", s, 2); dik(-75, -13, "ag_aski", 1.5, 2, 20, 2); dik(-90, -28, "ag", 1.6, 2, 90, 2);
      halka(8, 14, 75, -25, (x, y, i, a) => dik(x, y, i % 2 ? "ruh_feneri" : "gok_sutun", i % 2 ? 1.1 : 1, 2, a, 1.4)); halka(6, 11.6, 0, -34, (x, y, i) => { if (Math.abs(x) > 6) dik(x, y, "muhur_tasi", 1.15, 2); });
      halka(8, 14.2, -48, 16, (x, y, i, a) => { if (Math.abs(y - 16) > 4) dik(x, y, i % 2 ? "statue" : "gok_sutun", i % 2 ? 1.8 : 1.05, 2, a + 180, 1.6); });
      for (const [x, y, a] of [[60, 24, 230], [36, 26, 140], [60, 4, 300]]) dik(x, y, "tent", 1.4, 2, a); for (const x of [42, 54]) { ekle("banner_shadow", x, 27, 0, 1.7, 2); dolu.push([x, 27, 1.2]); } dik(48, 15, "enerji", 0.8, 2);
      halka(8, 14.6, -70, 50, (x, y, i) => dik(x, y, i % 2 ? "rock_b" : "crystal", i % 2 ? 2 : 2.4, 2)); halka(8, 14.4, 68, 50, (x, y, i) => dik(x, y, i % 3 ? "koza" : "yumurta", i % 3 ? 1.6 : 2, 2)); dik(68, 66, "ag_aski", 1.7, 2, 0, 2.4);
      halka(15, 24.4, 0, 101, (x, y, i, a) => { if (y > 83) dik(x, y, i % 3 ? "gok_sutun" : "enerji", i % 3 ? 1.35 : 1.1, 2, a, 1.6); }); dik(0, 129, "muhur_halka", 1.7, 2, 180, 9);
      for (let y = -74; y < -46; y += 9) for (const s of [1, -1]) dik(7.8 * s, y, "obelisk_k", 1.7, 2, undefined, 1.4);
      for (let i = 0; i < 34; i++) { const a = r() * 6.283, u = 150 + r() * 62; ekle("ucan_ada", Math.sin(a) * u, Math.cos(a) * u, r() * 360, 2.4 + r() * 4.6, i % 3 ? 3 : 2, -10 + r() * 34); }
      for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283 + 0.2, u = 60 + r() * 60; ekle("ucan_ada", Math.sin(a) * u, Math.cos(a) * u, r() * 360, 1.4 + r() * 1.8, 2, 22 + r() * 14); }
      for (let i = 0; i < 30; i++) { const a = r() * 6.283, u = 150 + r() * 60; ekle("bulut", Math.sin(a) * u, Math.cos(a) * u, r() * 360, 3 + r() * 3, 2, -12 + r() * 10); } ekle("tapinak", 0, 205, 180, 2, 3, 8); ekle("ucan_ada", 0, 205, 0, 11, 3, 2); kampSus(k, 2);
    },
    kenar: [["rock_b", "crystal", "bazalt", "rock_b"], [1.5, 2.6], 2, [], ""],
    orman: [["crystal", 60, 2, [1, 2.4]], ["rock_b", 30, 2.8, [1.1, 2.2]], ["bazalt", 22, 3, [0.7, 1.3]], ["dead_tree", 30, 3, [1.2, 2]], ["obelisk_k", 14, 2.8, [1.1, 1.9]], ["gok_sutun", 12, 2.6, [0.8, 1.2]], ["ruh_feneri", 14, 2.4, [0.8, 1.05]], ["column_broken", 16, 2.4, [1.1, 1.8], 3], ["rock_c", 46, 1.6], ["rubble", 90, 0.2, [1, 1.7]], ["bones", 30, 0.4, [0.9, 1.5]], ["muhur_tasi", 8, 2.6, [0.8, 1.1]], ["mushroom", 60, 0.2, [1, 2.1]]],
  }),
];
/* İskeletin içinden geçilir; yalnız kafatası, kalça ve yere değen kemikler durdurur */
{ const [, , v] = ORTAK, a = (196 * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a); for (const [x, z, r] of [[-2.3, -12.4, 2.2], [-1.7, -9.6, 1.1], [2.9, 4.4, 0.7], [-2.9, 4.4, 0.7], [9.2, -3.6, 0.6], [-9.2, -3.6, 0.6], [3.6, 10.6, 0.6], [6.6, 12.8, 0.4]]) { const X = -x * 1.12, Z = z * 1.12; v.plan.engel.push([+(2 + X * c + Z * s).toFixed(2), +(7 - X * s + Z * c).toFixed(2), r * 1.12]); } }
