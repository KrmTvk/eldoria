// Ek yerlerin planı: yalnız sayılar (gorsel/ek_zemin.py de buradan okur). Merkeze göre metre.
//   daire [x, z, yarıçap, aşama], yol [x1, z1, x2, z2, yarım genişlik, aşama], kutu [x, z, yarım en, yarım boy, aşama]
//   aşama: o bölüm ancak bu kadar oda temizlenince açılır
export const PLAN = {
  magara: {
    x: -600, z: -600, tur: "duvar", h: 5.6, giris: [0, -60, 0],
    daire: [[0, -60, 8.5, 0], [-2, -28, 13, 0], [-31, 1, 14, 1], [10, 17, 13, 2], [2, 55, 17.5, 3]],
    yol: [[0, -60, -2, -28, 3.8, 0], [-2, -28, -31, 1, 3.4, 1], [-31, 1, 10, 17, 3.4, 2], [10, 17, 2, 55, 3.8, 3]],
    kapi: [[-14.2, -15.8, -45, 1.32, 1], [-13.8, 7.7, 68.7, 1.32, 2], [6.9, 31.8, -12, 1.42, 3]],
    oda: ["Ağlı Eşik", "Yumurta Odası", "Koza Geçidi", "Arachna'nın Tahtı"],
  },
  in: {
    x: 600, z: -600, tur: "duvar", h: 6.2, giris: [0, -62, 0],
    daire: [[0, -62, 8.5, 0], [0, -30, 14, 0], [33, 1, 15, 1], [-17, 17, 12.5, 2], [2, 57, 20, 3]],
    yol: [[0, -62, 0, -30, 4, 0], [0, -30, 33, 1, 3.8, 1], [33, 1, -17, 17, 3.2, 2], [-17, 17, 2, 57, 4, 3]],
    kapi: [[12.4, -18.4, 46.8, 1, 1], [16, 6.4, -72.2, 1, 2], [-10.2, 31.4, 25.4, 1, 3]],
    oda: ["Tapınak Kapısı", "Üç Alev Mührü", "Köz Köprüsü", "Ignar'ın Sunağı"],
  },
  /* 2.3.0: üç yeni zindan. duzgun: duvarı ya da kenarı insan eliyle yapılmış, düz iner; ara: oda i'ye giderken dönülen köşeler */
  mahzen: {
    x: -1200, z: 600, tur: "duvar", duzgun: true, h: 5.2, giris: [0, -62, 0],
    daire: [[0, -62, 5, 0], [0, -32, 10.5, 0], [-32, 0, 12, 1], [12, 14, 11, 2], [0, 57, 15.5, 3]],
    kutu: [[0, -62, 6.6, 5.6, 0], [0, -32, 14, 11, 0], [-32, 0, 13, 14, 1], [12, 14, 12, 13, 2], [0, 57, 20, 16, 3]],
    yol: [[0, -62, 0, -32, 3.1, 0], [-10, -32, -32, -32, 3, 1], [-32, -32, -32, -10, 3, 1], [-22, 8, 4, 8, 3, 2], [12, 24, 12, 44, 3.2, 3]],
    ara: { 1: [[-32, -32]], 2: [[-24, 8], [2, 8]], 3: [[12, 43]] },
    kapi: [[-14.4, -32, 90, 0.6, 1], [-18.6, 8, 90, 0.6, 2], [12, 27.6, 0, 0.64, 3]],
    oda: ["Çökük Merdiven", "Lahit Salonu", "Şövalyeler Dehlizi", "Vordak'ın Divanı"],
  },
  ucurum: {
    x: -1200, z: -600, tur: "ucurum", h: -26, giris: [0, -62, 0],
    daire: [[0, -62, 8, 0], [0, -32, 13.5, 0], [-33, -1, 14, 1], [8, 16, 12.5, 2], [0, 58, 19, 3]],
    yol: [[0, -62, 0, -32, 2.9, 0], [0, -32, -33, -1, 2.6, 1], [-33, -1, 8, 16, 2.6, 2], [8, 16, 0, 58, 2.9, 3]],
    kapi: [[-10.6, -22.1, -46.8, 0.55, 1], [-19.1, 4.7, 67.5, 0.55, 2], [5.5, 29.2, -10.8, 0.6, 3]],
    oda: ["Kırık Eşik", "Ruh Fenerleri", "Fısıltı Kayası", "Morvax'ın Boşluğu"],
  },
  muhur: {
    x: -600, z: 1200, tur: "ucurum", duzgun: true, h: -40, giris: [0, -64, 0],
    daire: [[0, -64, 8, 0], [0, -36, 13.5, 0], [-33, -6, 14, 1], [33, -6, 14, 2], [0, 50, 21, 3]],
    yol: [[0, -64, 0, -36, 3, 0], [0, -36, -33, -6, 2.8, 1], [-33, -6, 33, -6, 2.8, 2], [33, -6, 0, 50, 3, 3]],
    kapi: [[-10.8, -26.2, -47.7, 0.58, 1], [-18, -6, 90, 0.58, 2], [25.4, 6.9, -30.5, 0.62, 3]],
    oda: ["Sessiz Kapı", "Enerji Çekirdekleri", "Üç Halka", "Azhur'un Mührü"],
  },
  kale: {
    x: -600, z: 600, tur: "tepe", h: 9, giris: [0, -66, 0],
    daire: [[0, 55, 13.5, 2]],
    yol: [[0, -62, 0, -34, 24, 0], [0, -20, 0, 4, 2.7, 1], [0, 32, 0, 50, 3.6, 2]],
    kutu: [[0, 17, 21, 14, 1]],
    kapi: [],
    oda: ["Kapı", "Avlu", "Taht"],
  },
  kopru: {
    x: 1200, z: 0, tur: "ucurum", h: -15, giris: [0, -47, 0],
    daire: [[0, -46, 13, 0], [0, 46, 13, 0], [0, 0, 11.5, 0]],
    yol: [[0, -46, 0, 46, 5, 0]],
    kapi: [],
    oda: [],
  },
  ova: {
    x: -1200, z: 0, tur: "tepe", h: 11, giris: [0, -44, 0],
    daire: [[0, 0, 50, 0]],
    yol: [[0, -46, 0, 0, 8, 0]],
    kapi: [],
    oda: [],
  },
  /* 1.16.0: sınıf hikâyelerinin altı yeri. Aralarında yol yoktur, hikâye götürür. */
  ani: {
    x: 0, z: -1200, tur: "tepe", h: 9, egim: 15, giris: [0, 0, 0],
    daire: [[0, 0, 5, 0], [0, 58, 17, 0], [50.2, 29, 17, 0], [50.2, -29, 17, 0], [0, -58, 17, 0], [-50.2, -29, 17, 0], [-50.2, 29, 17, 0]],
    yol: [],
    kapi: [],
    oda: ["Kartal Geçidi", "Kırk Raf Kitaplığı", "Kızılpınar", "Ata Halkası", "Sessiz Koru", "Büyük Ocak"],
  },
  /* 1.17.0: liman. z+ deniz tarafı; üç iskele, batıda kumsal */
  liman: {
    x: 1200, z: -600, tur: "liman", h: 9, giris: [0, -24, 0], kiyi: 6, su: -1.3,
    daire: [[-57, -8, 12.5, 0]],
    yol: [[0, 4, 0, 47.5, 2.35, 0], [-26, 4, -26, 32.5, 2.35, 0], [27, 4, 27, 32.5, 2.35, 0]],
    kutu: [[0, -13.5, 45, 19, 0]],
    kapi: [],
    oda: ["Yakamoz İskelesi", "Tersane İskelesi", "Balıkçı İskelesi"],
  },
};
