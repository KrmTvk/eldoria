// ELDORIA 3.6.0: kişisel evin verisi. Bahçedeki yerler, konabilecek eşyalar, vitrin köşeleri.
/** Ev kademeleri: ad, model, ölçek, en az seviye, altın, malzeme, depo gözü, misafir */
export const EVLER = [
  null,
  { ad: "Taş Ev", model: "ev_a", s: 0.92, yer: [0, 16.2], sv: 20, altin: 40000, mal: {}, depo: 20, misafir: 2, engel: [3.9, 3.9] },
  { ad: "Geniş Ev", model: "ev_b", s: 1, yer: [0, 16.4], sv: 45, altin: 260000, mal: { kadim_recine: 20, cevher_gumus: 20 }, depo: 40, misafir: 3, engel: [5.2, 4.1] },
  { ad: "Konak", model: "lonca_konagi", s: 0.74, yer: [0, 16.6], sv: 75, altin: 1500000, mal: { kadim_recine: 40, cevher_altin: 30, cevher_ejder: 6 }, depo: 60, misafir: 5, engel: [6.6, 5.4] },
];
/** Eşya yerleri: [x, z, baktığı yön, boy (0 küçük, 1 orta, 2 büyük), açıldığı ev kademesi, ad] */
export const YUVA = [
  [0, 0, 180, 2, 1, "Orta avlu"],
  [-8.6, 6.2, 140, 1, 1, "Evin solu"], [8.6, 6.2, 220, 1, 1, "Evin sağı"],
  [-3.3, -13.4, 90, 0, 1, "Yolun solu"], [3.3, -13.4, 270, 0, 1, "Yolun sağı"],
  [-3.6, 9.4, 180, 0, 1, "Kapının solu"], [3.6, 9.4, 180, 0, 1, "Kapının sağı"],
  [-9.4, -4.8, 60, 1, 2, "Batı avlu"], [9.4, -4.8, 300, 1, 2, "Doğu avlu"],
  [-19.4, 1, 90, 1, 2, "Batı duvarı"], [19.4, 1, 270, 1, 2, "Doğu duvarı"],
  [-4.2, -18.6, 90, 0, 2, "Giriş solu"], [4.2, -18.6, 270, 0, 2, "Giriş sağı"],
  [-16.4, 11.6, 140, 2, 3, "Batı köşkü"], [16.4, 11.6, 220, 2, 3, "Doğu köşkü"],
  [-8.4, -11, 40, 0, 3, "Yoldaş bahçesinin yanı"], [8.4, -11, 320, 0, 3, "Vitrinin yanı"],
];
/** Vitrin kaideleri: [x, z, yön, kademe] */
export const VITRIN = [[13.4, -10.2, 300, 1], [18, -8.6, 285, 2], [13.6, -16, 320, 3], [18.2, -14, 300, 3]];
/** Yoldaşların dolaştığı yer: [x, z, yarıçap] */
export const PET_YERI = [-14, -12, 5.2];
/** Eşyalar: [kimlik, ad, model, boy, altın, ölçek, yarıçap, koşul?, modelin ön yüzü için dönüş?]. Koşul: ["zindan", sıra, kaç kez] | ["tas", n] | ["bolum", n] | ["sezon", bit]. Sıra kayıtta durur, sonuna eklenir */
export const ESYA = [
  ["fener", "Taş Fener", "fener", 0, 1500, 0.92, 0.5],
  ["saksi", "Çiçek Saksısı", "saksi", 0, 900, 1.25, 0.7],
  ["bank", "Taş Bank", "bank", 0, 1200, 1.15, 0.8],
  ["mangal", "Mangal", "brazier", 0, 1800, 0.95, 0.5],
  ["fici", "Şıra Fıçısı", "barrel", 0, 700, 1.2, 0.5],
  ["davul", "Savaş Davulu", "davul", 0, 4200, 0.62, 0.8],
  ["karafener", "Kara Fener", "kara_fener", 0, 3200, 0.9, 0.4],
  ["kristal", "Dağ Kristali", "crystal", 0, 2600, 1.25, 0.6],
  ["ruhfeneri", "Ruh Feneri", "ruh_feneri", 0, 6000, 0.72, 0.6, ["zindan", 3, 3]],
  ["kitaplik", "Kitaplık", "kitaplik", 1, 12000, 0.95, 1.1, null, 180],
  ["kukla", "Talim Kuklası", "dummy", 1, 6000, 1.25, 0.6],
  ["demirocagi", "Demir Ocağı", "forge", 1, 15000, 0.9, 1.4],
  ["silahlik", "Silahlık", "tezgah_silah", 1, 14000, 0.95, 1.7],
  ["cadir", "Sefer Çadırı", "tent", 1, 20000, 1.05, 2.2],
  ["kuyu", "Kuyu", "well", 1, 10000, 1.1, 1.3],
  ["kiraz", "Kiraz Ağacı", "kiraz", 1, 9000, 1.35, 0.6],
  ["gargoyl", "Gargoyl", "gargoyl", 1, 18000, 0.85, 1.1],
  ["hazine", "Hazine Yığını", "hazine", 1, 60000, 1.1, 1.4],
  ["run", "Rün Sütunu", "run_sutunu", 1, 16000, 0.85, 0.9, ["zindan", 6, 3]],
  ["ayna", "Güneş Aynası", "gunes_aynasi", 1, 30000, 1, 1.3, ["zindan", 7, 3]],
  ["damar", "Kalp Damarı", "kalp_damari", 1, 60000, 0.9, 1.1, ["zindan", 8, 1]],
  ["cesme", "Avlu Çeşmesi", "cesme", 2, 25000, 1.2, 2.8],
  ["heykel", "Kahraman Heykeli", "statue", 2, 45000, 1.55, 1.4],
  ["gunesaniti", "Güneş Anıtı", "gunes_anit", 2, 60000, 0.85, 1.5],
  ["ejderaniti", "Ejder Anıtı", "ejder_anit", 2, 160000, 0.46, 2.5],
  ["mese", "Ulu Meşe", "oak", 2, 12000, 1.6, 0.9],
  ["sfenks", "Küçük Sfenks", "sfenks", 2, 80000, 0.44, 2.4, ["zindan", 7, 8]],
  ["savastasi", "Savaş Taşı", "war_stone", 2, 50000, 0.8, 1.8, ["tas", 30]],
  ["ejderkalbi", "Kırık Kalp Anıtı", "ejder_kalbi", 2, 120000, 0.46, 2.4, ["bolum", 7]],
  ["sancak", "Sezon Sancağı", "banner_fire", 0, 0, 1.15, 0.5, ["sezon", 10]],
];
