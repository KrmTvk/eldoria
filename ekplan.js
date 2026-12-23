// Ek yerlerin planı: yalnız sayılar (gorsel/ek_zemin.py de buradan okur). Merkeze göre metre.
//   daire [x, z, yarıçap, aşama], yol [x1, z1, x2, z2, yarım genişlik, aşama], kutu [x, z, yarım en, yarım boy, aşama]
//   aşama: o bölüm ancak bu kadar oda temizlenince açılır
export const PLAN = {
  magara: {
    x: -600, z: -600, tur: "duvar", h: 5.6, giris: [0, -60, 0],
    daire: [[0, -60, 8.5, 0], [-2, -28, 13, 0], [-31, 1, 14, 1], [10, 17, 13, 2], [2, 55, 17.5, 3]],
    yol: [[0, -60, -2, -28, 3.8, 0], [-2, -28, -31, 1, 3.4, 1], [-31, 1, 10, 17, 3.4, 2], [10, 17, 2, 55, 3.8, 3]],
    kapi: [[-14.2, -15.8, -45, 1.32, 1], [-13.8, 7.7, 68.7, 1.32, 2], [6.9, 31.8, -12, 1.42, 3]],
    oda: ["Ağlı Eşik", "Yumurta Odası", "Koza Geçidi", "Bingöz'ün Tahtı"],
  },
  in: {
    x: 600, z: -600, tur: "duvar", h: 6.2, giris: [0, -62, 0],
    daire: [[0, -62, 8.5, 0], [0, -30, 14, 0], [33, 1, 15, 1], [-17, 17, 12.5, 2], [2, 57, 20, 3]],
    yol: [[0, -62, 0, -30, 4, 0], [0, -30, 33, 1, 3.8, 1], [33, 1, -17, 17, 3.2, 2], [-17, 17, 2, 57, 4, 3]],
    kapi: [[12.4, -18.4, 46.8, 1, 1], [16, 6.4, -72.2, 1, 2], [-10.2, 31.4, 25.4, 1, 3]],
    oda: ["Kemik Eşiği", "Mühür Odası", "Köz Köprüsü", "Zifir'in Yatağı"],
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
