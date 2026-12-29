// ELDORIA 3.7.0: lonca merkezinin verisi. Binalar, bağışlar, kupalar, dokunulan yerler. Yerler merkeze göre metre: z+ kuzey, kapı güneyde.
/** [kimlik, ad, simge, ne işe yarar, [x, z, yön], kademe başına güç (set.js anahtarları), kademe bedelleri (yapı malzemesi)] · sıra kayıtta durur */
export const BINA = [
  ["salon", "Büyük Salon", "merkez", "Öteki binalar salonun kademesini geçemez. Her kademede loncana bir üye yeri açılır.", [0, 24.4, 0], { Hp: 0.6 }, [0, 100, 280, 700, 1500]],
  ["demir", "Demirhane", "ors", "Eşyanı burada da geliştirirsin.", [-25.6, 13.4, 297], { Atk: 0.4 }, [60, 160, 380, 800, 1500]],
  ["talim", "Talim Alanı", "sword", "Kuklalarda gücünü ölç, üyelerle yarış.", [-22, -12, 0], { Xp: 1 }, [60, 160, 380, 800, 1500]],
  ["sofra", "Şölen Sofrası", "arkadas", "Günde bir şölen. Kademesi arttıkça şölenin gücü büyür.", [22, -12, 0], null, [50, 140, 340, 720, 1400]],
  ["hazine", "Hazine Dairesi", "depo", "Her kademede lonca deposuna 4 göz ekler.", [25.8, 13.4, 63], { Altin: 1 }, [60, 160, 380, 800, 1500]],
  ["kule", "Nöbet Kuleleri", "kale", "Baskında surdan okçular yardım eder.", [13.6, -25.4, 0], { Zirh: 0.3 }, [70, 180, 420, 860, 1600]],
];
export const EN_KADEME = 5;
/** Bağış: [kimlik ya da "altin", adet, yapı malzemesi, simge] */
export const BAGIS = [["altin", 5000, 12, "coin"], ["cevher_demir", 5, 8], ["cevher_gumus", 3, 8], ["dn_kereste", 5, 8], ["ruin_stone", 10, 6], ["kadim_recine", 3, 12]];
export const GUNLUK = 300; // bir günde getirebileceğin en çok malzeme
/** Kupa kaideleri: [x, z, baktığı yön] */
export const KAIDE = [[-6.8, 11, 148], [6.8, 11, 212], [-12.6, -0.6, 90], [12.6, -0.6, 270], [-7, -10.6, 34], [7, -10.6, 326]];
/** Amblemli sancaklar: [x, z, yön, boy] */
export const SANCAK = [[-4.7, 14.6, 0, 1.15], [4.7, 14.6, 0, 1.15], [-4.7, -15.8, 0, 0.92], [4.7, -15.8, 0, 0.92], [-9.8, 15.4, 0, 1], [9.8, 15.4, 0, 1]];
/** Kuklaların yeri; kademe başına biri açılır */
export const KUKLA = [[-22, -8.6, 180], [-26.2, -9.8, 156], [-17.8, -9.8, 204], [-28, -13.4, 110], [-16.2, -13.6, 250]];
/** Şölen sofraları: [x, z, yön] */
export const SOFRA = [[22, -6.9, 0], [17.6, -14.8, 58], [26.4, -14.8, 302]];
