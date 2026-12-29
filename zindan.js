// ELDORIA 3.4.0: sekiz zindan ve haftalık zindan. Dört oda; her zindanın kendi yaratıkları, görevleri, bossu ve ganimeti var. Normal, Zor, Usta.
//   Kurt Mağarası 8-20 · Kırık Kule 20-32 · Lanetli Mahzen 30-44 · Ejderha Yuvası 44-58 · Karanlık Taht 57-72 · Kadim Tapınak 70-86 · Mühür Yarığı 84-97 · Ejderha Kalbi Odası 94-100
//   Örümcek Yuvası haftalık zindandır: seviyene göre ayarlanır, her hafta başka bir lanet taşır.
//   Kayıt: Ek.zd = { y: [yeniden açılacağı an], h: [en hızlı bitiriş], n: [kaç kez], g: [görev yıldızları] }; sıra: zorluk * 9 + zindan (0 Normal, 1 Zor, 2 Usta)
import { yontem, sar, V, olay, Text, Btn, Icon, KOMUT, ETKINLIK, TOZ, tam, oyun, xpTaban } from "./yenilikler.js";
import { PENCERE, MENU_EK, simdi, KAYNAK } from "./yasam.js";
import { sandikNo } from "./tur.js";
import { ruhId, RUH } from "./gelisim.js";
import { kadro, hal } from "./oyuncular.js";
import { uz } from "./er.js";
import { uyelik } from "./grup.js";
import { asamaKur, odayaYol } from "./yerler.js";
import { PLAN } from "./ekplan.js";
import { PALET } from "./diyar.js";
import "./zindan_akil.js";
import yeniVeri, { KURALLAR, LANET } from "./zindan_yeni.js";
const { U, E, R, assets } = window.eldoria;
const W = E.World.prototype;
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi", PARCA = "efsane_parcasi";
export const sureYaz2 = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`;
const bekleYaz = (n) => (n >= 3600 ? `${Math.floor(n / 3600)} sa ${Math.floor((n % 3600) / 60)} dk` : `${Math.max(1, Math.ceil(n / 60))} dk`);

/* ================================================================ Zindanlar */
/* bekle: bitirdikten sonra kapının kapalı kaldığı dakika [Normal, Zor, Usta]; g: ödül kademesi; kd: ekipman kademeleri; kadro: Yaratık Kitabı'ndaki sayfası */
export const ZINDAN = [
  { id: "magara", no: 7, ad: "Örümcek Yuvası", hafta: true, sv: [15, 100], patron: "Kraliçe Arachna", dev: "zn_bingoz", ikon: "c_arachna", sure: [420, 540, 660], bekle: [0, 0, 0], g: 0, sandik: 1, kd: [14, 19, 30, 40, 50, 60, 70, 80, 90],
    yazi: "Ağlarla örülü dört oda. Yumurtaları çatlamadan kır, kozadaki yolcuları kurtar.", kadro: ["zn_yavru", "zn_avci", "zn_tukuren", "zn_muhafiz", "zn_bingoz"],
    dusen: ["orumcek_ipegi", "zehir_agzi"], ozel: "Seviyene göre Destansı ekipman",
    gorev: ["Hiçbir yumurta çatlamadan bitir", (s) => !s.catlak], ipucu: "Arachna tavana çekilince yavrularını temizle; hepsi bitince sersemler. Yoldaşını ağla sararsa kozayı kır." },
  { id: "mahzen", no: 15, ad: "Lanetli Mahzen", sv: [30, 44], patron: "Kral Vordak", dev: "mz_vordak", ikon: "c_vordak", sure: [480, 600, 720], bekle: [30, 120, 300], g: 1, sandik: 2, kd: [30, 40],
    yazi: "Kralın lahit salonları. Lahitleri kır, ikiz şövalyeleri birlikte düşür.", kadro: ["mz_iskelet", "mz_muhafiz", "mz_sovalye", "mz_vordak"],
    dusen: ["kadim_metal"], ozel: "Özel silahlar ve Destansı ekipman",
    gorev: ["Şövalyeler bir kez bile yeniden kalkmasın", (s) => !s.kalkan_], ipucu: "Lanetlenince kutsal ateşe koş. Kemik Fırtınası'nı becerilerinle boz." },
  { id: "in", no: 8, ad: "Ejderha Yuvası", sv: [44, 58], patron: "Ignar", dev: "zn_zifir", ikon: "ejder_ini", sure: [480, 600, 720], bekle: [40, 150, 330], g: 2, sandik: 3, kd: [40, 50],
    yazi: "Lavın ortasında ejderha yuvası. Üç alev mührünü kır, köz köprüsünü geç.", kadro: ["zn_ejdercik", "zn_bekci", "zn_sovalye", "zn_zifir"],
    dusen: ["ejderha_pulu", "ates_kristali"], ozel: "Efsanevi silah malzemeleri",
    gorev: ["Ignar'ı her havalanışında mancınıkla düşür", (s) => !s.kacan], ipucu: "Ignar havalanınca iki mancınığı da doldurun. Yere düşünce bütün gücünle vur." },
  { id: "ucurum", no: 16, ad: "Karanlık Taht", sv: [57, 72], patron: "Morvax", dev: "uc_morvax", ikon: "c_morvax", sure: [510, 630, 750], bekle: [40, 150, 330], g: 3, sandik: 4, kd: [50, 60, 70],
    yazi: "Boşluğun üstünde dört kaya, sonuncusunda bir taht. Fener yanarken gölgeler ölmez, önce onları söndür.", kadro: ["uc_golge", "uc_avci", "uc_sovalye", "uc_yansi", "uc_morvax"],
    dusen: ["golge_ozu", "karanlik_plaka"], ozel: "Karanlık zırhlar ve nadir aksesuarlar",
    gorev: ["Karanlık çökünce dışarıda kalma", (s) => !s.karanlik], ipucu: "Karanlık çökerken ışık halkasına gir. Yansımaları yenmeden Morvax'a vurulmaz." },
  { id: "muhur", no: 17, ad: "Mühür Yarığı", sv: [84, 97], patron: "Azhur", dev: "mu_azhur", ikon: "c_azhur", sure: [540, 660, 780], bekle: [60, 180, 360], g: 4, sandik: 5, kd: [80, 90], efsane: [0.035, 0.14, 0.22],
    yazi: "Eldoria'nın altındaki yarılmış mühür. Enerji çekirdeklerini sustur, üç halkayı birden tut.", kadro: ["mu_muhafiz", "mu_yaratik", "mu_koruyucu", "mu_azhur"],
    dusen: ["muhur_parcasi"], ozel: "Kadim silahlar, efsanevi zırhlar, özel kozmetikler",
    gorev: ["Mühürleri her seferinde zamanında kapat", (s) => !s.muhurKacan], ipucu: "Azhur yükselince mühürlere dağılın, hepsi aynı anda dolmalı." },
  { id: "kurt", no: 18, ad: "Kurt Mağarası", sv: [8, 20], patron: "Gümüşdiş", dev: "kr_gumusdis", ikon: "yirtici_disi", sure: [420, 540, 660], bekle: [20, 60, 180], g: 0, sandik: 1, kd: [9, 14, 19],
    yazi: "Buz tutmuş inler, uluyan karanlık. İnleri yık, sürünün efendisini bul.", kadro: ["kr_yavru", "kr_kurt", "kr_sirtlan", "kr_ayi", "kr_gumusdis"],
    dusen: ["ay_tasi", "yaban_postu"], ozel: "Nadir zırh parçaları",
    gorev: ["Gümüşdiş uluyamadan sürüsünü bitir", (s) => !s.kacti], ipucu: "Gümüşdiş hamle yaparken bir buz dikitinin önünde dur, son anda kaç. Dikite çarpınca sersemler." },
  { id: "kkule", no: 19, ad: "Kırık Kule", sv: [20, 32], patron: "Meldor", dev: "ku_meldor", ikon: "run_parcasi", sure: [450, 570, 690], bekle: [25, 90, 240], g: 1, sandik: 2, kd: [19, 30],
    yazi: "Fırtınanın ortasında asılı kalmış bir büyücü kulesi. Yanan rünleri sırayla söndür.", kadro: ["ku_muhafiz", "ku_cirak", "ku_ruh", "ku_gargoyl", "ku_suret", "ku_meldor"],
    dusen: ["run_parcasi", "lanetli_bez"], ozel: "Nadir silahlar ve takılar",
    gorev: ["Suretleri her seferinde süresinde sustur", (s) => !s.kacti], ipucu: "Mavi suretler sönmeden Meldor'a vurulmaz. Yerdeki şimşek yollarının arasında dur." },
  { id: "tapinak", no: 20, ad: "Kadim Tapınak", sv: [70, 86], patron: "Nefrah", dev: "tp_sfenks", ikon: "zaman_kumu", sure: [480, 600, 720], bekle: [45, 160, 330], g: 3, sandik: 4, kd: [70, 80],
    yazi: "Kumun altında kalmış güneş tapınağı. Aynaları çevir, kum yükselirken ışıkta kal.", kadro: ["tp_nobetci", "tp_akrep", "tp_rahip", "tp_aslan", "tp_sfenks"],
    dusen: ["zaman_kumu", "isik_ozu"], ozel: "Destansı takılar ve zırhlar",
    gorev: ["Nefrah'ın bütün bilmecelerini bil", (s) => !s.yanlis], ipucu: "Nefrah bilmece sorunca doğru yanıtın rengindeki halkaya koş. Bilirsen susar." },
  { id: "kalp", no: 21, ad: "Ejderha Kalbi Odası", sv: [94, 100], patron: "Eldrakh", dev: "ka_eldrakh", ikon: "kalp_kristali", sure: [560, 690, 810], bekle: [60, 180, 360], g: 4, sandik: 5, kd: [90], efsane: [0.05, 0.18, 0.3],
    yazi: "Ejderha Kalbi burada atıyor. Damarlarını kesmeden bekçisi düşmez.", kadro: ["ka_muhafiz", "ka_yavru", "ka_golem", "ka_damar", "ka_eldrakh"],
    dusen: ["kalp_kristali", "kor_ozu"], ozel: "Efsanevi ekipman, Kadim silahlar",
    gorev: ["Eldrakh bir kez bile damarlardan doymasın", (s) => !s.kacti], ipucu: "Eldrakh havalanınca bütün damarları kes. Kalp atarken önce uzaklaş, sonra içeri gir." },
];
export const ZORLUK = ["Normal", "Zor", "Usta"];
/** Ekranda seviye sırasıyla; haftalık zindan ayrı durur */
export const SIRALI = ZINDAN.map((z, i) => [z, i]).filter(([z]) => !z.hafta).sort((a, b) => a[0].sv[0] - b[0].sv[0]);
const Z9 = ZINDAN.length;
const NO = Object.fromEntries(ZINDAN.map((z, i) => [z.id, i]));
/* Hafta: pazartesi 00.00'da değişir (telefonun saatiyle) */
const haftaBasi = (n = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + n * 7); return Math.floor(d.getTime() / 1000); };
export const haftaNo = () => Math.round((haftaBasi() / 86400 + 3) / 7);
export const haftaBitis = () => haftaBasi(1);
export const lanetNo = () => haftaNo() % LANET.length;
/** Görevler: kendine özgü olan, kimse düşmeden, süresinde */
const GOREV = (z, zor) => [z.gorev[0], "Hiç düşmeden bitir", `${Math.round(z.sure[+zor] / 60)} dakikada bitir`];

/* ================================================================ Yaratıklar ve eşyalar */
const er = (id, name, model, level, o) => ({ id, name, model, level, hp: 400, atk: 26, def: 10, xp: 90, gold: [0, 0], speed: 5, aggro: 13, leash: 60, behavior: "pack", range: 2.2, interval: 1.6, windup: 0.45, radius: 0.55, respawn: 1e9, scale: 1, boss: false, drops: [], ...o });
const sabit = (id, name, model, level, hp, radius, o) => er(id, name, model, level, { hp, atk: 0, def: level > 12 ? 12 : 4, xp: level > 12 ? 160 : 40, speed: 0, aggro: 0, radius, ...o });
const hukum = (id, name, model, level, o) => er(id, name, model, level, { hp: 21000, atk: 70, def: 31, xp: 6200, behavior: "boss", scale: 1.55, range: 4, interval: 2.1, windup: 0.95, radius: 1.15, speed: 4.4, aggro: 45, boss: true, ...o });
const YARATIK = [
  /* Örümcek Yuvası */
  er("zn_yavru", "Yavru Örümcek", "spider", 10, { hp: 120, atk: 15, def: 4, xp: 30, scale: 0.55, speed: 5.8, radius: 0.35, interval: 1.2, range: 1.7 }),
  er("zn_avci", "Yuva Örümceği", "spider", 10, { hp: 430, atk: 25, scale: 1.05, tint: [0.8, 0.72, 1.15] }),
  er("zn_tukuren", "Zehirli Örümcek", "spider", 10, { hp: 310, atk: 27, def: 7, behavior: "ranged", range: 9, shot: "spirit", tint: [0.6, 1.5, 0.6], onHit: "poison", interval: 2 }),
  er("zn_muhafiz", "Dev Örümcek Muhafızı", "spider", 10, { hp: 1300, atk: 34, def: 14, xp: 260, behavior: "brute", scale: 1.75, range: 3, windup: 0.6, radius: 0.95, tint: [1.2, 0.6, 0.55], title: "Elit" }),
  sabit("zn_yumurta", "Yumurta Kesesi", "yumurta", 10, 420, 0.95),
  sabit("zn_koza", "Sarılı Yolcu", "koza", 10, 520, 0.6),
  sabit("zn_sargi", "Sarılı Yoldaş", "koza", 10, 640, 0.7),
  hukum("zn_bingoz", "Kraliçe Arachna", "arachna", 10, { hp: 6200, atk: 40, def: 15, xp: 1700, scale: 1.5, range: 3.6, onHit: "poison", title: "Yuvanın kraliçesi" }),
  /* Unutulmuş Mahzen */
  er("mz_iskelet", "İskelet Savaşçı", "skeleton", 18, { hp: 900, atk: 48, def: 20, xp: 220, scale: 1.08, tint: [0.86, 1.05, 0.96] }),
  er("mz_muhafiz", "Lanetli Muhafız", "scout", 18, { hp: 760, atk: 52, def: 17, xp: 230, scale: 1.08, behavior: "ranged", range: 10, shot: "spirit", interval: 1.9, onHit: "slow", tint: [0.62, 1.2, 1.0] }),
  er("mz_sovalye", "Mahzen Şövalyesi", "captain", 18, { hp: 2500, atk: 60, def: 28, xp: 560, behavior: "brute", scale: 1.16, range: 2.8, windup: 0.65, radius: 0.75, speed: 4.4, title: "Elit" }),
  sabit("mz_lahit", "Lanetli Lahit", "lahit", 18, 1500, 1.35),
  hukum("mz_vordak", "Kral Vordak", "vordak", 18, { scale: 1.55, title: "Mahzenin kralı" }),
  /* Ejderha Tapınağı */
  er("zn_ejdercik", "Ejderha Yavrusu", "dragon", 18, { hp: 880, atk: 48, def: 18, xp: 260, scale: 0.3, range: 2.6, radius: 0.7, speed: 5.6, onHit: "burn", tint: [1.7, 0.8, 0.5] }),
  er("zn_bekci", "Alev Muhafızı", "guardian", 18, { hp: 2400, atk: 60, def: 28, xp: 540, behavior: "brute", scale: 0.92, range: 3, windup: 0.65, radius: 0.95, speed: 4.2, tint: [1.5, 0.75, 0.5], onHit: "burn" }),
  er("zn_sovalye", "Ejderha Şövalyesi", "captain", 18, { hp: 2100, atk: 60, def: 26, xp: 520, behavior: "brute", scale: 1.2, range: 2.8, windup: 0.6, radius: 0.75, speed: 4.8, tint: [1.5, 0.8, 0.62], onHit: "burn", title: "Elit" }),
  sabit("zn_muhur", "Alev Mührü", "muhur_tasi", 18, 2400, 0.9),
  hukum("zn_zifir", "Ignar", "dragon", 18, { behavior: "dragon", scale: 1.24, range: 5.4, interval: 2.3, windup: 1.15, radius: 2.7, tint: [2.3, 0.72, 0.36], onHit: "burn", title: "Ateş Ejderhası" }),
  /* Karanlık Uçurum */
  er("uc_golge", "Gölge Yaratığı", "goblin", 18, { hp: 860, atk: 50, def: 18, xp: 230, scale: 1.4, speed: 6, tint: [0.42, 0.34, 0.62] }),
  er("uc_avci", "Ruh Avcısı", "scout", 18, { hp: 780, atk: 53, def: 17, xp: 240, scale: 1.16, behavior: "ranged", range: 10, shot: "spirit", interval: 1.9, tint: [0.56, 0.5, 0.86] }),
  er("uc_sovalye", "Karanlık Şövalye", "captain", 18, { hp: 2600, atk: 62, def: 29, xp: 580, behavior: "brute", scale: 1.24, range: 2.9, windup: 0.62, radius: 0.8, speed: 4.6, tint: [0.62, 0.52, 0.95], title: "Elit" }),
  sabit("uc_fener", "Ruh Feneri", "ruh_feneri", 18, 1900, 0.75),
  er("uc_yansi", "Morvax'ın Yansıması", "morvax", 18, { hp: 2700, atk: 50, def: 20, xp: 300, behavior: "brute", scale: 1.2, range: 3, windup: 0.8, radius: 0.8, speed: 4.6, tint: [0.45, 0.36, 0.95] }),
  hukum("uc_morvax", "Morvax", "morvax", 18, { scale: 1.65, title: "Gölge Efendisi" }),
  /* Kadim Mühür */
  er("mu_muhafiz", "Kadim Muhafız", "skeleton", 18, { hp: 1040, atk: 51, def: 21, xp: 250, scale: 1.34, tint: [1.25, 1.1, 1.5] }),
  er("mu_yaratik", "Mühür Yaratığı", "wolf", 18, { hp: 800, atk: 49, def: 17, xp: 230, scale: 1.55, speed: 6.3, range: 2.4, tint: [0.95, 0.72, 1.6] }),
  er("mu_koruyucu", "Enerji Koruyucusu", "guardian", 18, { hp: 2800, atk: 62, def: 30, xp: 600, behavior: "brute", scale: 1.02, range: 3.1, windup: 0.65, radius: 1, speed: 4.3, tint: [1.0, 0.78, 1.7], title: "Elit" }),
  sabit("mu_cekirdek", "Enerji Çekirdeği", "enerji", 18, 2200, 1.05),
  sabit("mu_tas", "Açık Mühür", "muhur_tasi", 18, 4000, 1),
  hukum("mu_azhur", "Azhur", "azhur", 18, { scale: 1.9, title: "Kadim Varlık" }),
];
const MAL = [
  ["orumcek_ipegi", "Örümcek İpeği", 15, "rare", 160, "Çelikten sağlam, tüyden hafif. Zindan ocağında zırha dönüşür."],
  ["zehir_agzi", "Zehirli Hançer Ağzı", 18, "rare", 220, "Arachna'nın dişinden kopan ağız. Sınıfının silahına takılır."],
  ["kadim_metal", "Kadim Metal", 30, "epic", 420, "Mahzenin kapı menteşelerinden. Artık kimse bu alaşımı bilmiyor."],
  ["ates_kristali", "Ateş Kristali", 45, "epic", 760, "İçinde hâlâ yanan bir nefes var. Üçü bir Efsane Parçası eder."],
  ["golge_ozu", "Gölge Özü", 65, "epic", 1100, "Şişeye konunca dibi görünmez. Beşinden Destansı bir takı çıkar."],
  ["muhur_parcasi", "Kadim Mühür Parçası", 85, "legendary", 2400, "Son mühürden kopan taş. Kadim silahlar bununla dövülür."],
];
const YV = yeniVeri({ er, sabit, hukum });
YARATIK.push(...YV.YARATIK);
MAL.push(...YV.MAL);
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  metin["Data/monsters"] = JSON.stringify([...JSON.parse(metin["Data/monsters"]), ...YARATIK]);
  metin["Data/items"] = JSON.stringify([...JSON.parse(metin["Data/items"]), ...MAL.map(([id, name, level, rarity, price, desc]) => ({ id, name, type: "material", level, rarity, price, icon: id, stack: 99, desc }))]);
  const u = window.eldoria.assets.urls, yedek = { orumcek_ipegi: "orumcek", zehir_agzi: "spirit", kadim_metal: "ore", ates_kristali: "flame", golge_ozu: "spirit", muhur_parcasi: "ejder_ozu", ay_tasi: "spirit", run_parcasi: "scroll", zaman_kumu: "kum", kalp_kristali: "ejder_ozu", zn_mahzen: "skull", zn_ucurum: "spirit", zn_muhur5: "ejder_ozu" };
  for (const k in yedek) u["UI/Icons/" + k] ??= u["UI/Icons/" + yedek[k]];
};
KAYNAK.push([/^(orumcek_ipegi|zehir_agzi)$/, "Örümcek Yuvası"], [/^kadim_metal$/, "Lanetli Mahzen"], [/^ates_kristali$/, "Ejderha Yuvası"], [/^golge_ozu$/, "Karanlık Taht"], [/^muhur_parcasi$/, "Mühür Yarığı"], [/^ay_tasi$/, "Kurt Mağarası"], [/^run_parcasi$/, "Kırık Kule"], [/^zaman_kumu$/, "Kadim Tapınak"], [/^kalp_kristali$/, "Ejderha Kalbi Odası"]);
PALET.set("zn_zifir", 0);
PALET.set("ka_eldrakh", 0);
PALET.set("kr_dikit", "ice");

/* ================================================================ Kayıt */
const bos = () => ({ y: Array(Z9 * 3).fill(0), h: Array(Z9 * 3).fill(0), n: Array(Z9 * 3).fill(0), g: Array(Z9 * 3).fill(0) });
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const o = JSON.parse(ham.ToString()), eski10 = (o.zd?.n?.length ?? 0) <= 10, on = (a, t) => Array.from({ length: Z9 * 3 }, (_, i) => tam(eski10 ? (i < 5 ? a?.[i] : i >= Z9 && i < Z9 + 5 ? a?.[i - Z9 + 5] : 0) : a?.[i], 0, t)); // 3.3.0 ve öncesi: ilk beş Normal, son beş Zor
    if (o.zd) c.Ek.zd = { y: on(o.zd.y, 4e9), h: on(o.zd.h, 1e5), n: on(o.zd.n, 1e6), g: on(o.zd.g, 7) };
    else if (Array.isArray(o.zn)) {
      /* 2.2.0 ve öncesi: Örümcek Mağarası ile Ejder İni'nin sayıları yeni zindanlara geçer */
      c.Ek.zd = bos();
      c.Ek.zd.n[0] = tam(o.zn[5], 0, 1e6);
      c.Ek.zd.n[2] = tam(o.zn[6], 0, 1e6);
    }
  } catch {}
  return c;
});
const kayit = (c) => (c.Ek.zd ??= bos());
/** Bu zindan kaç kez bitti (i: zindan sırası; zor: yalnız Zor ve Usta) */
export const zindanSayi = (c, i, zor = false) => (c.Ek.zd?.n[i + Z9] ?? 0) + (c.Ek.zd?.n[i + Z9 * 2] ?? 0) + (zor ? 0 : c.Ek.zd?.n[i] ?? 0);
export const zindanBekle = (c, i, zor) => Math.max(0, (c.Ek.zd?.y[i + zor * Z9] ?? 0) - simdi());
export const zindanYildiz = (c, i, zor) => { let n = 0; for (let g = c.Ek.zd?.g[i + zor * Z9] ?? 0; g; g &= g - 1) n++; return n; };
const zorAcik = (c, i, zor = 1) => !zor || (c.Ek.zd?.n[i + (zor - 1) * Z9] ?? 0) > 0 || (zor === 1 && zindanSayi(c, i) > 0);
/** Haftalık zindan bu hafta kaç zorlukta bitti */
export const haftalikBitti = (c) => [0, 1, 2].filter((k) => zindanBekle(c, 0, k) > 0).length;

/* ================================================================ Ortak işler */
W.YumurtaCatla = function (m) {
  m.$catla = 0;
  m.$bosa = true;
  const yer = m.Pos.$c(), sv = m.Def.Level, s = this.sinama;
  m.Hp = 0;
  this.KillMonster(m);
  if (!s) return;
  s.catlak = (s.catlak ?? 0) + 1;
  for (let i = 0; i < 2; i++) this.EtkinlikDusmani(this.Data.Monster("zn_yavru"), { seviye: sv, yer: V(yer.X + (i ? 0.9 : -0.9), yer.Z + 0.4), xp: 0.3, ozel: { Aggro: 40 } });
  this.Emit(olay({ T: "imp", Src: m.Id, S: "burst", X: yer.X, Z: yer.Z, R: 1.8 }));
};
/* Kırılan koza: içinden kurtulan yolcu sonuna kadar yanında dövüşür; sarılı yoldaş ayağa kalkar */
yontem(E.World, "KillMonster", function (eski, m) {
  const b = m.Def.Behavior;
  if (m.Def.Id === "zn_zifir") m.Def.Behavior = 4; // ana haritadaki ejder haberi çıkmasın
  const kim = [...this.players.Values].filter((p) => m.Threat.ContainsKey(p.Id)).sort((x, y) => m.Threat.get_Item(y.Id) - m.Threat.get_Item(x.Id))[0];
  eski(m);
  m.Def.Behavior = b;
  if (m.$kimi) {
    const y = this.FindMonster(m.$kimi);
    if (y?.$sarili === m.Id) (y.$sarili = 0), m.$bosa ? ((y.$yatar = this.Time + 9), (y.Hp = 1)) : (y.$yatar = this.Time);
  }
  if (m.Def.Id !== "zn_koza" || !this.sinama || !kim) return;
  const L = kim.C.Level, aday = kadro(this.Data).filter((o) => o.f === kim.Side && !uyelik(kim.C).includes(o.no) && !this.monsters.a.some((x) => x.$er?.o === o)).sort((a, b) => Math.abs(hal(a).sv - L) - Math.abs(hal(b).sv - L)).slice(0, 9);
  const o = aday[this.rng.Int(0, aday.length - 1)];
  if (!o) return;
  this.ErKoy(o, { yer: m.Pos.$c(), taraf: kim.Side, sv: L, lider: kim.Id, sira: 2, can: 0.8, vur: 0.8, sinama: true });
  this.Emit(olay({ T: "zkr", N: o.no, X: m.Pos.X, Z: m.Pos.Z, OnlyFor: kim.Id }));
});
W.HerkeseYaz = function (s, yazi, tur = 0) {
  for (const id of s.kimler) if (this.FindPlayer(id)) this.Toast(this.FindPlayer(id), yazi, tur);
};
const oda = (id) => { const y = PLAN[id]; return (i, a, u) => { const [x, z] = y.daire[i + 1], t = (a * Math.PI) / 180; return V(y.x + x + Math.sin(t) * u, y.z + z + Math.cos(t) * u); }; };
const M = oda("magara"), H = oda("mahzen"), I = oda("in"), K = oda("ucurum"), S5 = oda("muhur");
/* Zindanların vuruş ağırlığı: seviye arttıkça kahraman dayanıklı olur, yaratıklar da ona göre vurur */
const AGIR = { magara: 1.75, mahzen: 1, in: 1.45, ucurum: 1.12, muhur: 1.3, kurt: 1.6, kkule: 1.25, tapinak: 1.2, kalp: 1.3 };
const koy = (w, id, sv, yer, o = {}) => {
  const s = w.sinama, z = +(s?.zor ?? 0), g = s?.tur === "magara" && sv > 26 ? 1.15 : AGIR[s?.tur] ?? 1, l = s?.lanet;
  const m = w.EtkinlikDusmani(w.Data.Monster(id), { seviye: sv, yer, xp: 0.4, ...o, can: (o.can ?? 1) * [1, 1.3, 1.75][z] * (l === 2 ? 1.35 : 1), hasar: (o.hasar ?? 0.85) * [1, 1.26, 1.5][z] * g * (l === 3 ? 1.18 : 1), ozel: { Aggro: 14, ...o.ozel } });
  if (l === 0) m.$emer = true;
  if (l === 3 && !m.Def.Boss) m.Enraged = true;
  if (o.sabit) (m.$sabit = true), (m.$hedef = true), (m.Yaw = o.yaw ?? w.rng.Range(0, 360)), (m.Pos = yer.$c());
  return m;
};
const HIZLI = { ozel: { Aggro: 40 } };
const sarma = (n) => n * 137.5;
/** Birbirine bağlı iki şövalye */
const ikizle = (w, s, id, sv, y1, y2, o) => {
  const l = [y1, y2], kur = (i) => koy(w, id, sv, l[i], { ...o, ozel: { Aggro: 40, ...o?.ozel } }), a = kur(0), b = kur(1), k = { id: [a.Id, b.Id], kur };
  (s.ikiz ??= []).push(k);
  return [a, b, k];
};
const canli = (w, l) => l.some((i) => { const m = w.FindMonster(i); return m && !m.Dead; });

/* ================================================================ Odalar */
const ODALAR = {
  magara: [
    (w, s, sv) => {
      for (let i = 0; i < 4; i++) koy(w, "zn_avci", sv, M(0, -60 + i * 40, 6.5 + (i % 2) * 2));
      koy(w, "zn_tukuren", sv, M(0, 10, 10));
      s.kuyruk.push([2, () => { for (let i = 0; i < 5; i++) koy(w, "zn_yavru", sv, M(0, sarma(i), 5 + i * 0.7), HIZLI); w.HerkeseYaz(s, "Tavandan yavrular iniyor!"); }]);
    },
    (w, s, sv) => {
      for (let i = 0; i < 6; i++) koy(w, "zn_yumurta", sv, M(1, 20 + i * 60, 8.6 - (i % 2) * 2.6), { sabit: true }).$catla = w.Time + 20 + i * 4;
      koy(w, "zn_avci", sv, M(1, 40, 4)); koy(w, "zn_avci", sv, M(1, 220, 4)); koy(w, "zn_tukuren", sv, M(1, 300, 10.5));
      w.Uyar(s, "Yumurtaları çatlamadan kır!", 4);
    },
    (w, s, sv) => {
      for (let i = 0; i < 3; i++) koy(w, "zn_koza", sv, M(2, 40 + i * 120, 8.4), { sabit: true });
      koy(w, "zn_muhafiz", sv, M(2, 0, 3.5)); koy(w, "zn_avci", sv, M(2, 120, 6)); koy(w, "zn_tukuren", sv, M(2, 240, 6));
      s.kuyruk.push([2, () => { koy(w, "zn_muhafiz", sv, M(2, 20, 9), HIZLI); koy(w, "zn_tukuren", sv, M(2, 200, 9.5), HIZLI); }]);
      w.HerkeseYaz(s, "Kozaları kır, içindekiler sana katılır");
    },
    (w, s, sv) => { s.dev = koy(w, "zn_bingoz", sv, M(3, 0, 5), { can: 1.12, hasar: 0.9, xp: 0.5, ozel: { Aggro: 40 } }); return true; },
  ],
  mahzen: [
    (w, s, sv) => {
      for (let i = 0; i < 4; i++) koy(w, "mz_iskelet", sv, H(0, -70 + i * 47, 6.5));
      koy(w, "mz_muhafiz", sv, H(0, 30, 8)); koy(w, "mz_muhafiz", sv, H(0, -30, 8));
      s.kuyruk.push([2, () => { for (let i = 0; i < 4; i++) koy(w, "mz_iskelet", sv, H(0, 45 + i * 90, 7.4), HIZLI); w.HerkeseYaz(s, "Merdivenin altındakiler ayağa kalktı!"); }]);
    },
    (w, s, sv) => {
      [[-41.4, -9.4, 90], [-41.4, 9.6, 90], [-22.6, -9.4, 270], [-22.6, -3, 270]].forEach(([x, z, yaw], i) => {
        const yer = V(PLAN.mahzen.x + x + (x < -32 ? 2.6 : -2.6), PLAN.mahzen.z + z), t = koy(w, "mz_lahit", sv, yer, { sabit: true, yaw });
        t.$dogur = { at: w.Time + 5 + i * 2.6, ara: s.zor ? 13 : 18, is: (m) => { if ([...s.kalan].length < 9) { koy(w, "mz_iskelet", sv, V(m.Pos.X + (x < -32 ? 1.9 : -1.9), m.Pos.Z), { can: 0.62, xp: 0.2, ...HIZLI }); w.Emit(olay({ T: "imp", Src: m.Id, S: "burst", X: m.Pos.X, Z: m.Pos.Z, R: 1.8 })); } } };
      });
      koy(w, "mz_muhafiz", sv, H(1, 20, 5)); koy(w, "mz_muhafiz", sv, H(1, 200, 5));
      w.Uyar(s, "Lahitleri kır, ölüler durmadan kalkıyor!", 4);
    },
    (w, s, sv) => {
      koy(w, "mz_iskelet", sv, H(2, 200, 5)); koy(w, "mz_iskelet", sv, H(2, 160, 5)); koy(w, "mz_muhafiz", sv, H(2, 0, 8.5));
      s.kuyruk.push([1, () => { ikizle(w, s, "mz_sovalye", sv, H(2, 40, 7.6), H(2, -40, 7.6)); w.Uyar(s, "İkiz şövalyeleri birlikte düşür!", 4); }]);
    },
    (w, s, sv) => { s.dev = koy(w, "mz_vordak", sv, H(3, 0, 6), { can: 0.42, hasar: 0.9, xp: 0.5, ozel: { Aggro: 45 } }); return true; },
  ],
  in: [
    (w, s, sv) => {
      koy(w, "zn_bekci", sv, I(0, 0, 6)); for (let i = 0; i < 4; i++) koy(w, "zn_ejdercik", sv, I(0, -70 + i * 45, 8));
      s.kuyruk.push([2, () => { koy(w, "zn_sovalye", sv, I(0, 40, 8), HIZLI); koy(w, "zn_sovalye", sv, I(0, -40, 8), HIZLI); w.HerkeseYaz(s, "Tapınağın şövalyeleri geldi!"); }]);
    },
    (w, s, sv) => {
      for (let i = 0; i < 3; i++) {
        const a = 40 + i * 120, t = koy(w, "zn_muhur", sv, I(1, a, 9.2), { sabit: true, yaw: a + 180 });
        t.$kalkan = [koy(w, ["zn_sovalye", "zn_bekci", "zn_sovalye"][i], sv, I(1, a - 14, 6.6)).Id, koy(w, "zn_ejdercik", sv, I(1, a + 16, 6.8)).Id];
      }
      w.HerkeseYaz(s, "Koruyucularını yen, sonra üç mührü kır");
    },
    (w, s, sv) => {
      koy(w, "zn_bekci", sv, I(2, 100, 5)); koy(w, "zn_sovalye", sv, I(2, 60, 8)); koy(w, "zn_ejdercik", sv, I(2, 260, 9)); koy(w, "zn_ejdercik", sv, I(2, 320, 9));
      s.koz = w.Time + 6;
      s.kuyruk.push([2, () => { for (let i = 0; i < 4; i++) koy(w, "zn_ejdercik", sv, I(2, i * 90 + 20, 8), HIZLI); w.HerkeseYaz(s, "Ejderha yavruları kokunu aldı!"); }]);
      w.Uyar(s, "Köprüye köz yağıyor, halkalardan çık", 3.5);
    },
    (w, s, sv) => { s.dev = koy(w, "zn_zifir", sv, I(3, 0, 5), { hasar: 0.9, xp: 0.5, ozel: { Aggro: 45 } }); return true; },
  ],
  ucurum: [
    (w, s, sv) => {
      for (let i = 0; i < 4; i++) koy(w, "uc_golge", sv, K(0, -70 + i * 47, 7.5)); koy(w, "uc_avci", sv, K(0, 0, 10));
      s.kuyruk.push([2, () => { for (let i = 0; i < 4; i++) koy(w, "uc_golge", sv, K(0, 45 + i * 90, 8), HIZLI); koy(w, "uc_avci", sv, K(0, 180, 9.5), HIZLI); w.HerkeseYaz(s, "Gölgeler kayanın altından tırmanıyor!"); }]);
    },
    (w, s, sv) => {
      for (let i = 0; i < 3; i++) {
        const a = 10 + i * 120, f = koy(w, "uc_fener", sv, K(1, a, 9), { sabit: true });
        koy(w, "uc_avci", sv, K(1, a - 16, 7));
        for (const k of [-1, 1]) koy(w, "uc_golge", sv, K(1, a + k * 26, 5.4)).$kalkan = [f.Id];
      }
      w.Uyar(s, "Feneri yanan gölge ölmez, önce fenerleri söndür!", 4.5);
    },
    (w, s, sv) => {
      koy(w, "uc_sovalye", sv, K(2, 30, 6)); koy(w, "uc_sovalye", sv, K(2, -30, 6)); koy(w, "uc_avci", sv, K(2, 180, 6));
      s.kar = w.Time + 9;
      s.kuyruk.push([1, () => { for (let i = 0; i < 4; i++) koy(w, "uc_golge", sv, K(2, 20 + i * 90, 8), HIZLI); }]);
    },
    (w, s, sv) => { s.dev = koy(w, "uc_morvax", sv, K(3, 0, 6), { can: 0.33, hasar: 0.9, xp: 0.5, ozel: { Aggro: 45 } }); return true; },
  ],
  muhur: [
    (w, s, sv) => {
      for (let i = 0; i < 3; i++) koy(w, "mu_muhafiz", sv, S5(0, -45 + i * 45, 8)); koy(w, "mu_yaratik", sv, S5(0, 70, 9)); koy(w, "mu_yaratik", sv, S5(0, -70, 9));
      s.kuyruk.push([2, () => { koy(w, "mu_koruyucu", sv, S5(0, 0, 8), HIZLI); for (const a of [120, 240]) koy(w, "mu_yaratik", sv, S5(0, a, 8.5), HIZLI); w.HerkeseYaz(s, "Kapının koruyucusu uyandı!"); }]);
    },
    (w, s, sv) => {
      for (let i = 0; i < 3; i++) {
        const a = 20 + i * 120, t = koy(w, "mu_cekirdek", sv, S5(1, a, 8.6), { sabit: true });
        t.$kalkan = [koy(w, i === 1 ? "mu_koruyucu" : "mu_muhafiz", sv, S5(1, a - 12, 5.8)).Id, koy(w, "mu_yaratik", sv, S5(1, a + 18, 6)).Id];
        t.$dogur = { at: w.Time + 6 + i * 2, ara: 8, is: (m) => { w.TeleCircle(m, m.Pos.$c(), 4.6, 1.5); w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + 1.5, MonsterId: s.vuran ?? m.Id, Center: m.Pos.$c(), Radius: 4.6, Power: 1 })); } };
      }
      s.vuran = [...s.kalan].find((i) => w.FindMonster(i)?.Def.Id === "mu_koruyucu");
      w.HerkeseYaz(s, "Çekirdekler patlıyor, koruyucuları düşür ve sustur");
    },
    (w, s, sv) => {
      const t = koy(w, "mu_tas", sv, S5(2, 0, 0.1), { sabit: true, yaw: 270 });
      t.$kilit = true;
      s.halka = 0;
      for (let i = 0; i < 3; i++) w.NoktaKoy(s, { ...dunya(S5(2, 90 + i * 120, 8.6)), R: 2.5, sure: s.zor ? 9 : 7, tur: 2, kalici: true, bitince: () => { if (++s.halka < 3) return; t.$kilit = false; t.Hp = 0; w.KillMonster(t); s.kuyruk = []; w.Uyar(s, "Üç halka kapandı!", 3, 1); } });
      koy(w, "mu_muhafiz", sv, S5(2, 30, 6)); koy(w, "mu_yaratik", sv, S5(2, 210, 6));
      s.akin = w.Time + 8;
      s.akinN = 0;
      w.Uyar(s, "Üç halkaya da girip mührü kapatın!", 4.5);
    },
    (w, s, sv) => { s.dev = koy(w, "mu_azhur", sv, S5(3, 0, 5), { can: 0.56, hasar: 0.9, xp: 0.5, ozel: { Aggro: 48 } }); return true; },
  ],
};
const dunya = (v) => ({ x: v.X, z: v.Z });

/* Odaların süren tehlikeleri */
const YAGMUR = (w, s, m, burada, adet, R, guc, sac) => {
  for (const p of burada) for (let i = 0; i < adet; i++) {
    const y = i ? V(p.Pos.X + w.rng.Range(-sac, sac), p.Pos.Z + w.rng.Range(-sac, sac)) : p.Pos.$c(), t = 1.25 + i * 0.22;
    w.TeleCircle(m, y, R, t);
    w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + t, MonsterId: m.Id, Center: y, Radius: R, Power: guc }));
  }
};
const karanlikCok = (w, s, m, burada, merkez, uzak) => {
  const sure = s.zor ? 4 : 4.8, a = w.rng.Range(0, 360), u = w.rng.Range(uzak * 0.45, uzak), y = V(merkez.X + Math.sin((a * Math.PI) / 180) * u, merkez.Z + Math.cos((a * Math.PI) / 180) * u), R = 3.2;
  w.NoktaSil(s, (n) => n.isik);
  w.NoktaKoy(s, { ...dunya(y), R, sure: 99, tur: 0, bit: sure, isik: true, herkes: true });
  for (const p of burada) for (const g of p.Grup ?? []) { const k = w.FindMonster(g.m); if (k && !k.Dead) k.$er.git = { no: -1, X: y.X + w.rng.Range(-1.4, 1.4), Z: y.Z + w.rng.Range(-1.4, 1.4), R: 1.2, bit: w.Time + sure }; }
  w.Uyar(s, "Karanlık çöküyor, ışığa gir!", sure);
  s.gece = { at: w.Time + sure, y, R };
  for (const p of burada) w.Emit(olay({ T: "krn", Dur: sure, OnlyFor: p.Id }));
};
const karanlikAdim = (w, s, m, oran) => {
  const g = s.gece;
  if (!g || w.Time < g.at) return;
  s.gece = null;
  let kalan = 0;
  for (const id of s.kimler) { const p = w.FindPlayer(id); if (p && !p.Dead && uz(p.Pos, g.y) > g.R + 0.5) kalan++; }
  if (kalan) s.karanlik = (s.karanlik ?? 0) + 1;
  w.Kiyim(s, m, oran, { yer: g.y, R: 40, haric: (p) => uz(p.Pos, g.y) <= g.R + 0.5, erHaric: (e) => uz(e.Pos, g.y) <= g.R + 1.4 });
};
const ODA_ADIM = {
  in(w, s, burada) {
    if (s.dalga !== 3 || w.Time < s.koz) return;
    s.koz = w.Time + 5.5;
    const m = [...s.kalan].map((i) => w.FindMonster(i)).find((k) => k && !k.Dead);
    if (m) YAGMUR(w, s, m, burada, 3, 2.2, 0.8, 5);
  },
  ucurum(w, s, burada) {
    if (s.dalga !== 3) return;
    const m = [...s.kalan].map((i) => w.FindMonster(i)).find((k) => k && !k.Dead);
    if (!m) return void (s.gece = null);
    karanlikAdim(w, s, m, 0.3);
    if (w.Time < s.kar) return;
    s.kar = w.Time + 17;
    karanlikCok(w, s, m, burada, K(2, 0, 0), 7);
  },
  muhur(w, s) {
    if (s.dalga !== 3 || w.Time < s.akin || s.halka >= 3) return;
    s.akin = w.Time + (s.zor ? 8 : 10);
    if ([...s.kalan].length > 7) return;
    const n = s.akinN++;
    for (let i = 0; i < 2; i++) koy(w, n % 3 === 2 && !i ? "mu_muhafiz" : "mu_yaratik", s.sv, S5(2, n * 70 + i * 180, 9), { can: 0.7, xp: 0.2, ...HIZLI });
  },
};

/* ================================================================ Hükümdarlar */
const esik = (s, d, l) => { if ((s.esikN ??= 0) < l.length && d.Hp < d.MaxHp * l[s.esikN]) return ++s.esikN; return 0; };
const HALKA = (w, m, adet, uzak, bekle, R = 2.7, guc = 1.1, kay = 0) => {
  for (let i = 0; i < adet; i++) {
    const a = ((i / adet) * 360 + kay) * (Math.PI / 180), y = V(m.Pos.X + Math.sin(a) * uzak, m.Pos.Z + Math.cos(a) * uzak);
    w.TeleCircle(m, y, R, bekle);
    w.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: w.Time + bekle, MonsterId: m.Id, Center: y, Radius: R, Power: guc }));
  }
};
const mesgul = (s, d) => !!s.buyu || !!d.$asili || d.State === 2 || d.$sersem > s.simdi;
const DEV = {
  /* Kraliçe Arachna: ağ atar, yoldaş sarar, üç kez tavana çekilip yavrularını yollar */
  magara(w, s, d, burada) {
    const t = w.Time, n = d.$asili || s.buyu ? 0 : esik(s, d, [0.72, 0.42, 0.18]);
    if (n) {
      const y = d.Pos.$c(), l = [], once = s.catlak ?? 0;
      for (let i = 0; i < 2 + n; i++) { const m = koy(w, "zn_yumurta", s.sv, M(3, sarma(i) + n * 50, 11.5), { sabit: true }); m.$catla = t + 11 + i * 1.8; l.push(m.Id); }
      for (let i = 0; i < 2 + n; i++) l.push(koy(w, "zn_yavru", s.sv, M(3, sarma(i) + 70, 9), HIZLI).Id);
      s.yuva = { l, once };
      w.AsiliBasla(d, 11, 24, () => w.ArachnaIn(s, d, burada));
      w.Uyar(s, "Arachna tavana çekildi, yavrularını temizle!", 4);
      return;
    }
    if (d.$asili) {
      if (s.yuva && !canli(w, s.yuva.l) && ![...s.kalan].some((i) => { const m = w.FindMonster(i); return m && !m.Dead && m.Def.Id === "zn_yavru"; })) (d.$asili.bit = t), (s.yuva.temiz = true);
      return;
    }
    if (d.State !== 0 && t >= (s.ag ??= t + 7)) {
      s.ag = t + (d.Enraged ? 6.5 : 9.5);
      for (const p of burada) for (let i = 0; i < (d.Enraged ? 4 : 3); i++) {
        const yer = i ? V(p.Pos.X + w.rng.Range(-5, 5), p.Pos.Z + w.rng.Range(-5, 5)) : p.Pos.$c();
        w.TeleCircle(d, yer, 2.3, 1.1 + i * 0.15);
        (s.aglar ??= []).push([t + 1.1 + i * 0.15, yer]);
      }
    }
    if (t >= (s.sar ??= t + 13)) {
      s.sar = t + (s.zor ? 15 : 19);
      const er = burada.flatMap((p) => (p.Grup ?? []).map((g) => w.FindMonster(g.m))).filter((m) => m && !m.Dead && !m.$yatar && !m.$sarili), m = er[w.rng.Int(0, Math.max(0, er.length - 1))];
      if (m) {
        const k = koy(w, "zn_sargi", s.sv, m.Pos.$c(), { sabit: true, can: 0.8 });
        k.$kimi = m.Id;
        m.$sarili = k.Id;
        m.$yatar = t + 10;
        m.Play(7, m.$yatar);
        (s.sargi ??= []).push([t + 9, k.Id]);
        w.Uyar(s, `${m.$er.o.ad} ağa sarıldı, kozayı kır!`, 5);
      }
    }
    if (s.sargi?.length) s.sargi = s.sargi.filter(([at, id]) => { const m = w.FindMonster(id); if (!m || m.Dead) return false; if (t < at) return true; m.$bosa = true; m.Hp = 0; w.KillMonster(m); return false; });
  },
  /* Kral Vordak: lanetler, Kemik Fırtınası okur, üç kez şövalyelerini kaldırır */
  mahzen(w, s, d, burada) {
    const t = w.Time;
    if (s.divan) {
      if (s.divan.k.bitti) (s.divan = null), (d.$kalkan = null), w.Sersemlet(s, d, 5), w.Uyar(s, "Vordak'ın kalkanı düştü!", 3, 1);
      else if (s.divan.k.id.some((i) => !(d.$kalkan ?? []).includes(i))) d.$kalkan = [...s.divan.k.id];
    } else if (!s.buyu) {
      const n = esik(s, d, [0.72, 0.44, 0.18]);
      if (n) {
        const [a, b, k] = ikizle(w, s, "mz_sovalye", s.sv, H(3, 90, 11), H(3, 270, 11), { can: 0.36, xp: 0.2 });
        s.divan = { k };
        d.$kalkan = [a.Id, b.Id];
        for (let i = 0; i < n; i++) koy(w, "mz_iskelet", s.sv, H(3, 150 + i * 60, 10), { can: 0.7, xp: 0.2, ...HIZLI });
        return void w.Uyar(s, "Vordak'ı ikizler koruyor, ikisini birlikte düşür!", 4.5);
      }
    }
    if (t >= (s.lanet ??= t + 10) && !s.lanetli && burada.length) {
      const p = burada[w.rng.Int(0, burada.length - 1)], sure = s.zor ? 4.4 : 5.6, a = w.rng.Range(0, 360);
      s.lanet = t + 17;
      s.lanetli = { id: p.Id, at: t + sure };
      for (const k of [0, 150]) {
        const q = w.Zone.Resolve(V(p.Pos.X + Math.sin(((a + k) * Math.PI) / 180) * 8, p.Pos.Z + Math.cos(((a + k) * Math.PI) / 180) * 8), 0.6);
        w.NoktaKoy(s, { ...dunya(q), R: 2.4, sure: 0.4, tur: 3, bit: sure, tek: true, lanet: true, bitince: () => { s.lanetli = null; w.NoktaSil(s, (n) => n.lanet); w.Uyar(s, "Lanet kalktı", 2, 1); } });
      }
      w.Uyar(s, "Lanetlendin, kutsal ateşe koş!", sure, 0, p);
      w.AddStatus(p, 1, sure, 0.15, d.Id, false);
    }
    if (s.lanetli && t >= s.lanetli.at) {
      const p = w.FindPlayer(s.lanetli.id);
      s.lanetli = null;
      w.NoktaSil(s, (n) => n.lanet);
      if (p && !p.Dead) w.HurtPlayer(p, Math.round(p.MaxHp * ([0.38, 0.5, 0.6][+s.zor || 0])), d, 0), w.AddStatus(p, 1, 3, 0.4, d.Id, false), w.Emit(olay({ T: "imp", Src: d.Id, S: "burst", X: p.Pos.X, Z: p.Pos.Z, R: 3 }));
    }
    if (t >= (s.okur ??= t + 19) && !s.divan && !mesgul(s, d)) {
      s.okur = t + (s.zor ? 20 : 25);
      w.BuyuBasla(s, d, { ad: "Kemik Fırtınası", sure: s.zor ? 3.4 : 4, bitince: (m) => w.Kiyim(s, m, [0.42, 0.55, 0.66][+s.zor || 0]) });
      w.Uyar(s, "Vordak Kemik Fırtınası okuyor!", 2.4);
    }
  },
  /* Ignar: soluğu ve taş yağmuru motordan; üç kez havalanır, mancınıklarla düşürülür */
  in(w, s, d, burada) {
    const t = w.Time, a = d.$asili;
    if (!a) {
      const n = s.buyu ? 0 : esik(s, d, [0.7, 0.4, 0.15]);
      if (!n) return;
      const sure = s.zor ? 13 : 16;
      for (let i = 0; i < 1 + (n > 1); i++) koy(w, "zn_ejdercik", s.sv, I(3, 160 + sarma(i), 13), { can: 0.8, xp: 0.2, ...HIZLI });
      s.dusur = 0;
      const y = PLAN.in;
      w.AsiliBasla(d, 6.5, sure, () => {
        w.NoktaSil(s, (q) => q.mnc);
        if (s.dusur >= 2) return;
        s.kacan = (s.kacan ?? 0) + 1;
        w.Uyar(s, "Ignar ateşiyle indi!", 2.5);
        w.Kiyim(s, d, [0.42, 0.55, 0.66][+s.zor || 0]);
      });
      for (const k of [-1, 1]) w.NoktaKoy(s, { x: y.x + 2 + k * 10.6, z: y.z + 57 + k * 1.4, R: 2.5, sure: 2.2, tur: 1, mnc: true, kalici: true, bitince: () => {
        if (++s.dusur < 2) return void w.Uyar(s, "Biri hazır, ötekini de doldurun!", 3, 1);
        w.AsiliBitir(d);
        w.NoktaSil(s, (q) => q.mnc);
        w.Sersemlet(s, d, 6.5, 1.5);
        w.Uyar(s, "Ignar yere çakıldı, bütün gücünle vur!", 4, 1);
      } });
      w.Uyar(s, "Ignar havalandı, mancınıklara koşun!", 5);
      s.ates = t + 1.5;
      return;
    }
    if (t >= s.ates) (s.ates = t + (s.zor ? 1.9 : 2.5)), YAGMUR(w, s, d, burada, 2, 2.4, 0.7, 6);
  },
  /* Morvax: karanlık çökertir, yansımalarının arkasına saklanır, ruh emer */
  ucurum(w, s, d, burada) {
    const t = w.Time;
    karanlikAdim(w, s, d, [0.38, 0.5, 0.6][+s.zor || 0]);
    if (s.yansi && !canli(w, s.yansi)) (s.yansi = null), (d.$kalkan = null), w.Sersemlet(s, d, 4.5), w.Uyar(s, "Yansımalar dağıldı, Morvax açıkta!", 3, 1);
    if (!s.yansi && !s.buyu) {
      const n = esik(s, d, [0.72, 0.42, 0.18]);
      if (n) {
        s.yansi = [];
        for (let i = 0; i < 2 + (n > 1); i++) s.yansi.push(koy(w, "uc_yansi", s.sv, K(3, 60 + i * 120 + n * 30, 9), { can: 0.32, xp: 0.2, ...HIZLI }).Id);
        d.$kalkan = [...s.yansi];
        return void w.Uyar(s, "Morvax yansımalarının ardında, önce onları düşür!", 4.5);
      }
    }
    if (t >= (s.kar ??= t + 12) && !s.buyu) return (s.kar = t + (d.Enraged ? 21 : 26)), karanlikCok(w, s, d, burada, K(3, 0, 0), 11);
    if (t >= (s.okur ??= t + 22) && !s.yansi && !s.gece && !mesgul(s, d)) {
      s.okur = t + 26;
      w.BuyuBasla(s, d, { ad: "Ruh Emme", sure: s.zor ? 3.4 : 4, bitince: (m) => { w.Kiyim(s, m, [0.25, 0.35, 0.44][+s.zor || 0]); m.Hp = Math.min(m.MaxHp, m.Hp + Math.round(m.MaxHp * 0.07)); w.Emit(olay({ T: "heal", Src: m.Id, Dst: m.Id, N: Math.round(m.MaxHp * 0.07), X: m.Pos.X, Z: m.Pos.Z })); } });
      w.Uyar(s, "Morvax ruhunu emiyor!", 2.4);
    }
    if (t >= (s.golge ??= t + 7) && !s.gece && d.State !== 2) (s.golge = t + (d.Enraged ? 9 : 12)), YAGMUR(w, s, d, burada, 3, 2.3, 0.9, 3.4);
  },
  /* Azhur: halkalar açar; üç kez yükselir, mühürler aynı anda kapanmazsa çözülür */
  muhur(w, s, d, burada) {
    const t = w.Time;
    if (d.$asili) return;
    const n = s.buyu ? 0 : esik(s, d, [0.75, 0.5, 0.25]);
    if (n) {
      const er = burada.reduce((q, p) => q + 1 + (p.Grup?.length ?? 0), 0), adet = Math.max(2, Math.min(4, er)), sure = s.zor ? 13 : 16;
      s.kapali = 0;
      w.AsiliBasla(d, 2.6, sure, () => {
        w.NoktaSil(s, (q) => q.mhr);
        if (s.kapali >= adet) return;
        s.muhurKacan = (s.muhurKacan ?? 0) + 1;
        w.Uyar(s, "Mühür çözüldü!", 2.5);
        w.Kiyim(s, d, [0.5, 0.65, 0.75][+s.zor || 0]);
        d.Hp = Math.min(d.MaxHp, d.Hp + Math.round(d.MaxHp * 0.05));
      });
      for (let i = 0; i < adet; i++) w.NoktaKoy(s, { ...dunya(S5(3, 45 + (i * 360) / adet + n * 30, 12.4)), R: 2.5, sure: 2.4, tur: 2, mhr: true, kalici: true, bitince: () => {
        if (++s.kapali < adet) return;
        w.AsiliBitir(d);
        w.NoktaSil(s, (q) => q.mhr);
        w.Sersemlet(s, d, 6.5, 1.5);
        w.Uyar(s, "Mühürler kapandı, Azhur savunmasız!", 4, 1);
      } });
      return void w.Uyar(s, `Azhur çözülüyor, ${adet} mührü kapatın!`, 5);
    }
    if (t >= (s.okur ??= t + 20) && !mesgul(s, d)) {
      s.okur = t + (s.zor ? 21 : 26);
      w.BuyuBasla(s, d, { ad: "Boşluk Işını", sure: s.zor ? 3.4 : 4, bitince: (m) => w.Kiyim(s, m, [0.44, 0.55, 0.66][+s.zor || 0]) });
      w.Uyar(s, "Azhur Boşluk Işını topluyor!", 2.4);
      return;
    }
    if (t >= (s.hlk ??= t + 9) && d.State !== 2 && !s.buyu) {
      s.hlk = t + (d.Hp < d.MaxHp * 0.12 ? 6 : 11);
      s.tek ^= 1;
      HALKA(w, d, 9, s.tek ? 5.2 : 8.8, 1.5, 2.5, 1, w.rng.Range(0, 40));
    }
  },
};
const YK = KURALLAR({ koy, ikizle, YAGMUR, HALKA, esik, mesgul, canli, oda, HIZLI, dunya, sarma });
Object.assign(ODALAR, YK.ODALAR);
Object.assign(ODA_ADIM, YK.ODA_ADIM);
Object.assign(DEV, YK.DEV);
/* Haftalık zindanın laneti süren tehlike de olabilir */
ODA_ADIM.magara = (w, s, burada) => {
  if (s.lanet === 1 && w.Time >= (s.sis ??= w.Time + 6)) { s.sis = w.Time + 6.5; const m = [...s.kalan].map((i) => w.FindMonster(i)).find((k) => k && !k.Dead && k.Def.Atk > 0); if (m) YAGMUR(w, s, m, burada, 2, 2.1, 0.6, 4); }
  if (s.lanet !== 4 || !burada.length) return;
  const m = [...s.kalan].map((i) => w.FindMonster(i)).find((k) => k && !k.Dead);
  if (!m) return void (s.gece = null);
  karanlikAdim(w, s, m, 0.28);
  if (w.Time < (s.kar ??= w.Time + 10)) return;
  s.kar = w.Time + 20;
  karanlikCok(w, s, m, burada, M(s.dalga - 1, 0, 0), 6);
};
W.ArachnaIn = function (s, d, burada) {
  const temiz = s.yuva?.temiz, iyi = temiz && (s.catlak ?? 0) === s.yuva.once, p = burada[0];
  s.yuva = null;
  if (p && !iyi) {
    d.Pos = p.Pos.$c();
    this.TeleCircle(d, d.Pos.$c(), 4.2, 1.3);
    this.delayed.Add(Object.assign(new E.World_DelayedArea(), { At: this.Time + 1.3, MonsterId: d.Id, Center: d.Pos.$c(), Radius: 4.2, Power: 1.5 }));
  }
  if (temiz) this.Sersemlet(s, d, iyi ? 6.5 : 4), this.Uyar(s, iyi ? "Yuvası boşaldı, Arachna yere düştü!" : "Arachna sersemledi, vur!", 3.5, 1);
};
/* Sarmal ağlar */
const aglar = (w, s, d, burada) => {
  if (!s.aglar?.length) return;
  s.aglar = s.aglar.filter(([t, yer]) => {
    if (w.Time < t) return true;
    w.Emit(olay({ T: "imp", Src: d.Id, S: "burst", X: yer.X, Z: yer.Z, R: 2.3 }));
    for (const p of burada) if (uz(p.Pos, yer) < 2.5 && w.Time >= p.SafeUntil) (w.DamagePlayer(p, d, 0.7), w.AddStatus(p, 1, 2.6, 0.55, d.Id, false));
    return false;
  });
};

/* ================================================================ Ödüller */
const TURLER = Object.keys(RUH);
const buyu = (L) => 1 + Math.max(0, L - 20) / 18;
const ZIRH = [["migfer", 1], ["zirh", 2], ["eldiven", 6], ["pantolon", 10], ["cizme", 7]], TAKI = [["yuzuk", 3], ["halka", 12], ["kolye", 8], ["kupe", 9]];
const ESKI_AD = { k09_migfer: "knight_helm", k09_zirh: "knight_plate", k09_yuzuk: "guardian_heart", k14_migfer: "dragon_helm", k14_zirh: "dragon_plate", k14_yuzuk: "ancient_seal", k19_migfer: "gok_migfer", k19_zirh: "gok_zirh", k19_yuzuk: "gok_muhur" };
export const parcaId = (k, ad) => ESKI_AD[`${k}_${ad}`] ?? `${k}_${ad}`;
/** Bir listeden kahramanın en zayıf yuvasına gidecek parça */
export const zayif = (c, k, l) => parcaId(k, l.map(([ad, y]) => [ad, c.Equip[y]?.Power ?? 0]).sort((a, b) => a[1] - b[1])[0][0]);
export { ZIRH, TAKI };
const kd = (L, l) => l.filter((n) => n <= L).pop() ?? l[0];
const SILAH = { 9: 4, 14: 5, 19: 6, 30: 7, 40: 8, 50: 9, 60: 10, 70: 11, 80: 12, 90: 13 };
export const silahId = (n) => "class_weapon_" + SILAH[n];
/* Bitirince gelebilecek özel ekipman: silah, ikinci ekipman, zırh ya da takı */
const OZEL = (z, c, k, r) => { const x = r.Next(), g = z.g, q = "k" + String(k).padStart(2, "0"); return x < (g ? 0.36 : 0.2) ? silahId(k) : x < 0.5 ? `${q}_ikinci` : x < (/tapinak|ucurum|kule/.test(z.id) ? 0.78 : 0.62) ? zayif(c, q, TAKI) : zayif(c, q, ZIRH); };
W.ZindanOdul = function (p, i, zor, s, sure) {
  const z = ZINDAN[i], c = p.C, L = c.Level, r = this.rng, Lz = Math.min(L, z.sv[1]), b = i + zor * Z9, a = kayit(c), g = z.hafta ? sandikNo(L) : z.g, k = [1, 1.55, 2.2][zor] * (z.hafta ? 1.7 : 1);
  const ilk = !a.n[b], rekor = !a.h[b] || sure < a.h[b];
  if (rekor) a.h[b] = sure;
  a.n[b]++;
  a.y[b] = z.hafta ? haftaBitis() : Math.floor(simdi()) + z.bekle[zor] * 60;
  const gorev = [z.gorev[1](s), !s.can?.[p.Id], sure <= z.sure[zor]], yeni = gorev.map((v, n) => v && !(a.g[b] & (1 << n)));
  gorev.forEach((v, n) => v && (a.g[b] |= 1 << n));
  const nit = r.Chance(z.hafta ? [0.7, 0.9, 1][zor] : [0.12, 0.55, 0.88][zor]) ? "~d" : "~n", kk = kd(Lz, z.kd);
  const esya = [["boss_sandigi_" + (z.hafta ? g + 1 : z.sandik), (zor ? zor + 1 : 1) + (z.hafta ? 1 : 0)], [TOZ, Math.round(([3, 4, 5, 6, 8][g] + [0, 3, 6][zor]) * (z.hafta ? 1.5 : 1))], [KITAP, 1 + (g > 1) + (zor > 1)], [ruhId(TURLER[r.Int(0, TURLER.length - 1)], r.Chance(0.2 + 0.12 * g + 0.15 * zor) ? 2 : 1), 1]];
  z.dusen.forEach((id, n) => { const ad = Math.round(r.Int(n ? 1 : 2, n ? 2 : 3) * [1, 1.8, 2.7][zor]); if (!n || r.Chance([0.6, 0.95, 1][zor])) esya.push([id, ad]); });
  if (r.Chance(0.5 + 0.25 * zor)) esya.push([EFSUN, 1 + (zor > 1)]);
  if (z.hafta || ilk || r.Chance([0.42, 1, 1][zor])) esya.push([OZEL(z, c, kk, r).replace(/~.$/, "") + nit, 1]);
  if (zor > 1 && r.Chance(0.4)) esya.push([OZEL(z, c, kk, r).replace(/~.$/, "") + "~d", 1]);
  if (g >= 2) { const n = [0, 0, 1, 2, 4][g] * (zor + 1); if (r.Chance(0.6) || zor || z.hafta) esya.push([PARCA, n]); }
  if (L >= 10) esya.push(["yoldas_ozu", 1 + (g > 1) + (zor ? zor + (g > 2) : 0)]); // yoldas.js: Yoldaş Özü
  const yildiz = yeni.filter(Boolean).length;
  if (yildiz) esya.push([z.dusen[0], yildiz * (zor + 1)], [TOZ, yildiz * 2]);
  /* Aynı şeyler tek satırda toplansın */
  const top = [];
  for (const [id, n] of esya) { const v = top.find((x) => x[0] === id); v ? (v[1] += n) : top.push([id, n]); }
  const altin = Math.round((250 + Lz * 32) * buyu(Lz) * k), xp = Math.round(xpTaban(Math.min(L, z.sv[1] + 1)) * [0.11, 0.17, 0.24][zor] * (z.hafta ? 1.6 : 1));
  this.Odullendir(p, { altin, xp, seref: Math.round((25 + 12 * g) * k), esya: top });
  let efsane = null;
  if (r.Chance(z.efsane?.[zor] ?? (z.hafta && L >= 80 ? [0.03, 0.08, 0.14][zor] : 0))) {
    const l = window.eldoria.$sinifEf(c), id = l[r.Int(0, l.length - 1)], yer = c.Bag.indexOf(null);
    if (yer >= 0) (c.Bag[yer] = this.EfsaneVer(id, p)), (efsane = id);
  }
  this.LoncaKazan?.(p, Math.round(90 * k));
  this.QuestProgress(p, "zindan", z.id);
  this.QuestProgress(p, "zindan_zor", zor ? z.id : "");
  p.Touch();
  this.Emit(olay({ T: "znd", N: sure, Flag: rekor ? 1 : 0, S: JSON.stringify({ i, zor, g: gorev.map(Number), y: yeni.map(Number), a: altin, x: xp, l: efsane ? [[efsane, 1], ...top] : top }), X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};

/* ================================================================ Etkinlik */
const tanim = (i) => {
  const z = ZINDAN[i], id = z.id;
  return {
    no: z.no, ek: id, hak: 3, sabir: 25, ara: 4, alan: { x: PLAN[id].x, z: PLAN[id].z, r: 78 },
    yazi: {
      dalga: (n) => PLAN[id].oda[Math.min(4, n) - 1] ?? z.ad,
      basla: (n) => [PLAN[id].oda[n - 1], n === 4 ? z.patron + " karşında" : `${n}. oda`],
      gecti: (n) => [n === 4 ? "Zindan senin!" : "Yol açıldı", n === 4 ? z.patron + " düştü" : "Sonraki odaya geç"],
      son: (n, kazandi) => (kazandi ? [z.ad + " temizlendi", "Ganimetini topla, sonra çık"] : ["Zindan kapandı", n ? `${n} oda geçtin` : "Grubunla yeniden dene"]),
    },
    kur(burada, s) {
      const L = Math.max(...burada.map((p) => p.C.Level));
      s.sv = Math.min(103, Math.max(z.sv[0], Math.min(z.sv[1], L)) + [0, 2, 4][+s.zor || 0]);
      if (z.hafta) s.lanet ??= lanetNo();
      s.bas ??= this.Time;
      s.kuyruk = [];
      s.ikiz = [];
      s.dev = null;
      s.esikN = 0;
      asamaKur(this.Zone, id, s.dalga - 1);
      return ODALAR[id][s.dalga - 1](this, s, s.sv);
    },
    adim(burada, s) {
      s.simdi = this.Time;
      this.AkilAdim(s, burada);
      if (s.faz !== "savas" || !burada.length) return;
      if (s.kuyruk.length && [...s.kalan].filter((n) => { const m = this.FindMonster(n); return m && !m.Dead; }).length <= s.kuyruk[0][0]) s.kuyruk.shift()[1]();
      ODA_ADIM[id]?.(this, s, burada);
      const d = s.dev;
      if (!d) return;
      if (d.Dead) {
        /* Hükümdar düşünce çağırdıkları da dağılır */
        if (!s.dagildi) {
          s.dagildi = true;
          this.NoktaSil(s);
          s.buyu = null;
          for (const n of s.kalan) { const m = this.FindMonster(n); if (m && !m.Dead) (m.$bosa = true), (m.$kilit = false), (m.$kalkan = null), (m.Hp = 0), this.KillMonster(m); }
        }
        return;
      }
      if (id === "magara") aglar(this, s, d, burada);
      DEV[id](this, s, d, burada);
      if (YK.ODA_ADIM[id] === undefined) YK.yolAdim(this, s);
      /* Usta: bossun ek hamlesi */
      const u = s.zor === 2 && YK.USTA[id];
      if (u && !d.$asili && d.State !== 0 && !s.buyu && !(d.$sersem > this.Time) && this.Time >= (s.ustaAt ??= this.Time + u[0] * 0.8)) (s.ustaAt = this.Time + u[0]), u[1](this, s, d, burada);
    },
    gecti(burada, s) {
      asamaKur(this.Zone, id, s.dalga);
      this.NoktaSil(s);
      s.gece = null;
      const son = s.dalga === 4, sure = Math.round(this.Time - s.bas);
      for (const p of burada) {
        const L = p.C.Level;
        if (!son) {
          this.Dinlendir(p, 0.4, 0.5);
          this.Odullendir(p, { altin: Math.round((14 + Math.min(L, z.sv[1]) * 3) * s.dalga), xp: Math.round(xpTaban(Math.min(L, z.sv[1] + 1)) * 0.012), esya: [] });
          continue;
        }
        this.Dinlendir(p, 1, 1);
        this.ZindanOdul(p, i, +s.zor || 0, s, sure);
      }
      return !son;
    },
    bitti(s) {
      asamaKur(this.Zone, id, 99);
      this.NoktaSil(s);
    },
    otoYer: (s, p) => odayaYol(PLAN[id], p.Pos, Math.min(3, s.faz === "savas" ? s.dalga - 1 : s.dalga)),
  };
};
ZINDAN.forEach((z, i) => (ETKINLIK[z.id] = tanim(i)));
/** N 1-9: zindan, S: "", "zor" ya da "usta" */
KOMUT.zin = function (p, k) {
  const i = k.N - 1, z = ZINDAN[i], zor = Math.max(0, ["", "zor", "usta"].indexOf(k.S ?? "")), c = p.C;
  if (!z) return;
  if (c.Level < z.sv[0]) return this.Fail(p, `${z.ad} ${z.sv[0]}. seviyede açılır.`);
  if (!zorAcik(c, i, zor)) return this.Fail(p, `${ZORLUK[zor]} hâli, ${ZORLUK[zor - 1]} hâlini bir kez bitirince açılır.`);
  const suren = this.sinama?.tur === z.id, b = zindanBekle(c, i, zor);
  if (!suren && b > 0) return this.Fail(p, z.hafta ? "Bu hafta ödülünü aldın. Pazartesi yeniden açılır." : `Kapı ${bekleYaz(b)} sonra yeniden açılır.`);
  this.EtkinligeGir(p, z.id);
  if (this.sinama?.tur !== z.id) return;
  const y = PLAN[z.id];
  if (!suren) asamaKur(this.Zone, z.id, 0), (this.sinama.zor = zor);
  this.Isinla(p, y.x + y.giris[0], y.z + y.giris[1], 0);
  this.Emit(olay({ T: "ekg", S: z.id, X: p.Pos.X, Z: p.Pos.Z, OnlyFor: p.Id }));
};
sar(E.RoomHost, "Must", (eski, t) => eski(t) || t === "znd" || t === "ekg");

/* ================================================================ Görünüm */
const SIN_NO = Object.fromEntries(ZINDAN.map((z) => [z.no, z.id]));
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "ekg") {
    /* İçerideki yaratıkların dokusu kapıda istenir */
    const zk = ZINDAN.find((z) => z.id === o.S)?.kadro ?? [];
    for (const id of zk) { const m = this.session.Data.Monster(id)?.Model; for (const [e, a] of [["_r", { flip: false }], ["_o", { flip: false, srgb: false }]]) if (m && assets.urls["Insan/" + m + e]) R.texture("Insan/" + m + e, a); }
    this.rig.Snap(this.session.Latest.Yaw);
    this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(0.7, 0.5, 1));
    this.sound.Play("horn", 0.6, 0, 0.75);
    return;
  }
  if (o.T === "zkr") {
    const k = kadro(this.session.Data)[o.N];
    this.fx.Column(this.fx.Ground(V(o.X, o.Z)), new U.Color(0.6, 1, 0.7));
    this.hud.Toast(`${k.ad} kurtuldu, sana katıldı`, true);
    this.sound.Play("quest", 0.7, 0, 1.2);
    return;
  }
  if (o.T === "krn") {
    const h = document.querySelector(".hud"), e = (this.$krn ??= el("div", "z-karanlik"));
    if (!e.isConnected) h?.prepend(e);
    e.style.setProperty("--sure", o.Dur + "s");
    e.classList.remove("var");
    void e.offsetWidth;
    e.classList.add("var");
    clearTimeout(this.$krnT);
    this.$krnT = setTimeout(() => e.classList.remove("var"), o.Dur * 1000 + 250);
    return;
  }
  if (o.T === "znd") {
    const g = oyun(), s = this.session;
    g.Panels.$zson = { ...JSON.parse(o.S), n: o.N, r: o.Flag };
    this.sound.Play("levelup", 0.9, 0, 0.9);
    setTimeout(() => { if (oyun().Session === s && s.InWorld && !g.Panels.Open) g.Panels.Begin("zson"); }, 3600);
    return;
  }
  /* Başka birinin dünyasında oynayan da kapıların açıldığını görsün */
  if (o.T === "sin" && (o.S === "basla" || o.S === "gecti" || o.S === "son")) {
    const id = SIN_NO[o.Src];
    if (id && this.session.constructor !== E.LocalSession) asamaKur(this.session.Data.Zone, id, o.S === "son" ? 99 : o.S === "gecti" ? o.N : o.N - 1);
  }
  eski(o);
});

/* ================================================================ Pencereler */
const resim = (ad) => new URL(`./assets/ui/yer_${ad}.webp`, import.meta.url).href;
export const kart = (P, { gorsel, ad, sag, yazi, alt, dugme, kapali, tikla, ek, yan }) => {
  const d = el("div", "yer-kart" + (kapali ? " kapali" : ""));
  d.style.backgroundImage = `${yan ? "linear-gradient(90deg, rgba(10,7,9,.88) 0%, rgba(10,7,9,.55) 40%, rgba(10,7,9,0) 74%), linear-gradient(180deg, rgba(10,7,9,0) 58%, rgba(10,7,9,.72) 100%)" : "linear-gradient(180deg, rgba(10,7,9,.12) 0%, rgba(10,7,9,.55) 46%, rgba(10,7,9,.95) 78%)"}, url("${resim(gorsel)}")`;
  d.append(el("div", "yer-bas", el("b", "", ad), el("em", "", sag)), ...(ek ? [ek] : []), el("p", "", yazi));
  const f = el("div", "yer-alt", el("span", "", alt));
  if (dugme) f.append(dugme.el);
  d.append(f);
  if (tikla) d.addEventListener("click", (e) => e.target.closest("button") || tikla());
  P.body.el.append(d);
  return d;
};
export const yildizlar = (n, top = 3) => { const y = el("i", "z-yildiz"); for (let k = 0; k < top; k++) y.append(el("u", k < n ? "dolu" : "", "★")); return y; };
const gunYaz = (n) => (n >= 86400 ? `${Math.floor(n / 86400)} gün ${Math.floor((n % 86400) / 3600)} sa` : bekleYaz(n));
const durumYaz = (c, i, zor) => { const b = zindanBekle(c, i, zor); return b > 0 ? `${bekleYaz(b)} sonra açılır` : "Kapı açık"; };
const topYildiz = (c, i) => zindanYildiz(c, i, 0) + zindanYildiz(c, i, 1) + zindanYildiz(c, i, 2);
PENCERE.zindan = function () {
  const c = this.s.Self, g = uyelik(c).length, H = ZINDAN[0], hacik = c.Level >= H.sv[0], hb = haftalikBitti(c), hac = () => ((this.$zi = 0), (this.$zz = Math.min(2, [0, 1, 2].find((k) => zorAcik(c, 0, k) && !zindanBekle(c, 0, k)) ?? 0)), this.Go("zindan1"));
  this.title.text = "Zindanlar";
  this.note.text = g ? `Grubun ${g + 1} kişi` : "Tek başınasın";
  this.body.Add(Text("Haftanın zindanı", "section first"));
  kart(this, { yan: true, gorsel: "magara", ad: H.ad, sag: `${gunYaz(haftaBitis() - simdi())} kaldı`, yazi: `${LANET[lanetNo()][0]}: ${LANET[lanetNo()][1]}`, kapali: !hacik, tikla: hac, ek: yildizlar(topYildiz(c, 0), 9),
    alt: hacik ? (hb ? `${hb}/3 zorluğun ödülü alındı` : "Seviyene göre ayarlanır") : `${H.sv[0]}. seviyede açılır`, dugme: Btn("Bak", "btn small" + (hacik && hb < 3 ? " primary" : ""), hac) }).classList.add("z-kart");
  this.body.Add(Text("Sekiz zindan", "section"));
  for (const [z, i] of SIRALI) {
    const acik = c.Level >= z.sv[0], ac = () => ((this.$zi = i), (this.$zz = 0), this.Go("zindan1"));
    kart(this, { yan: true, gorsel: z.id, ad: z.ad, sag: `Sv ${z.sv[0]}–${z.sv[1]}`, yazi: z.patron, kapali: !acik, tikla: ac, ek: yildizlar(topYildiz(c, i), 9),
      alt: acik ? durumYaz(c, i, 0) : `${z.sv[0]}. seviyede açılır`, dugme: Btn("Bak", "btn small" + (acik && !zindanBekle(c, i, 0) ? " primary" : ""), ac) }).classList.add("z-kart");
  }
  this.body.Add(Text("Tek başına ya da en çok beş kişiyle girilir. Bitirince kapı bir süre kapanır; ödülün Boss Sandığı ve o zindanın malzemesidir.", "text muted"));
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
  this.foot.Add(Btn("Ocak", "btn", () => this.Go("ocak")));
  this.foot.Add(Btn("Akınlar", "btn primary", () => this.Go("akin")));
};
PENCERE.zindan1 = function () {
  const c = this.s.Self, D = this.s.Data, i = this.$zi ?? 0, zor = this.$zz ?? 0, z = ZINDAN[i], g = uyelik(c).length, b = i + zor * Z9, a = c.Ek.zd, acik = c.Level >= z.sv[0], zorA = zorAcik(c, i, zor), bekle = zindanBekle(c, i, zor);
  this.title.text = z.ad;
  this.note.text = z.hafta ? "Haftalık zindan" : `Sv ${z.sv[0]}–${z.sv[1]}`;
  const B = this.body.el, bas = el("div", "z-bas", el("div", "z-ad", el("b", "", z.patron), el("span", "", `${sayi(a?.n[b])} kez yenildi${a?.h[b] ? ` · en hızlı ${sureYaz2(a.h[b])}` : ""}`)));
  bas.style.backgroundImage = `linear-gradient(180deg, rgba(10,7,9,0) 40%, rgba(10,7,9,.92) 100%), url("${resim(z.id)}")`;
  B.append(bas);
  const sec = el("div", "seg");
  ZORLUK.forEach((ad, k) => sec.append(Btn(ad, "seg-btn" + (k === zor ? " on" : "") + (zorAcik(c, i, k) ? "" : " kilitli"), () => ((this.$zz = k), this.Rebuild())).el));
  B.append(sec);
  if (!zorA) B.append(el("div", "text gold", `${ZORLUK[zor]} hâli, ${ZORLUK[zor - 1]} hâlini bir kez bitirince açılır.`));
  if (zor) B.append(el("div", "text muted", zor === 1 ? "Zor: yaratıklar %30 daha dayanıklı, %26 daha sert. Ganimet daha bol, en az Nadir." : "Usta: yaratıklar %75 daha dayanıklı, %50 daha sert, bossun bir hamlesi daha var. Ganimetin çoğu Destansı."));
  if (z.hafta) B.append(el("div", "z-lanet", el("b", "", LANET[lanetNo()][0]), el("span", "", LANET[lanetNo()][1])));
  this.body.Add(Text(z.yazi + " " + z.ipucu, "text"));
  this.body.Add(Text("İçeride", "section"));
  const kim = el("div", "z-kim");
  for (const id of z.kadro) { const m = D.Monster(id); if (!m) continue; const e = el("button", "", m.Name); e.addEventListener("click", () => ((this.$yr = id), this.Go("yaratik"))); kim.append(e); }
  B.append(kim);
  this.body.Add(Text("Zindan görevleri", "section"));
  GOREV(z, zor).forEach((y, n) => { const t = !!((a?.g[b] ?? 0) & (1 << n)); B.append(el("div", "z-gorev" + (t ? " tamam" : ""), el("u", "", "★"), el("span", "", y), el("em", "", t ? "Tamam" : "ek ödül"))); });
  this.body.Add(Text("Ganimet", "section"));
  const l = el("div", "z-ganimet"), gk = z.hafta ? sandikNo(c.Level) : z.g;
  for (const id of ["boss_sandigi_" + (z.hafta ? gk + 1 : z.sandik), ...z.dusen, ...(gk >= 2 ? [PARCA] : []), TOZ]) { const d = D.Item(id), k = el("div", "", Icon(d.Icon, "slot-icon").el, el("span", "", d.Name)); k.style.setProperty("--renk", d.Rarity.Color); l.append(k); }
  B.append(l, el("div", "text muted", z.hafta ? `${z.ozel}. Her zorluk haftada bir kez ödül verir; pazartesi yenilenir.` : `${z.ozel}. Bitirince kapı ${z.bekle[zor] >= 60 ? (z.bekle[zor] / 60).toLocaleString("tr-TR") + " saat" : z.bekle[zor] + " dakika"} kapanır.`));
  B.append(el("div", "text muted", g ? `Grubun ${g + 1} kişi. Yaratıklar kalabalığa göre güçlenir.` : "Tek başınasın. Grup kurarsan yoldaşların mekanikleri paylaşır."));
  this.foot.Add(Btn("Zindanlar", "btn", () => this.Go("zindan")));
  if (g < 4) this.foot.Add(Btn("Grup", "btn", () => this.Go("grup")));
  const gir = Btn(!acik ? `${z.sv[0]}. seviye` : bekle > 0 ? (z.hafta ? "Ödülün alındı" : bekleYaz(bekle)) : "Gir", "btn primary", () => (this.Close(), this.s.Request("zin", 0, i + 1, ["", "zor", "usta"][zor])));
  gir.SetEnabled(acik && bekle <= 0 && zorA);
  this.foot.Add(gir);
};
const sayi = (n) => (n ?? 0).toLocaleString("tr-TR");
PENCERE.zson = function () {
  const o = this.$zson, D = this.s.Data;
  if (!o) return this.Go("zindan");
  const z = ZINDAN[o.i], B = this.body.el;
  this.title.text = z.ad;
  this.note.text = ZORLUK[+o.zor || 0];
  const bas = el("div", "z-bas z-son", el("div", "z-ad", el("b", "", `${z.patron} düştü`), el("span", "", `${sureYaz2(o.n)}${o.r ? " · yeni rekorun" : ""}`)));
  bas.style.backgroundImage = `linear-gradient(180deg, rgba(10,7,9,0) 30%, rgba(10,7,9,.92) 100%), url("${resim(z.id)}")`;
  B.append(bas);
  GOREV(z, o.zor).forEach((y, n) => B.append(el("div", "z-gorev" + (o.g[n] ? " tamam" : ""), el("u", "", "★"), el("span", "", y), el("em", "", o.y[n] ? "Yeni" : o.g[n] ? "Tamam" : "Olmadı"))));
  B.append(el("div", "snd-altin", `+${sayi(o.a)} altın · +${sayi(o.x)} deneyim`));
  const l = el("div", "snd-liste");
  o.l.forEach(([id, n], k) => {
    const d = D.ResolveItem(id, this.s.Self.Class), e = el("div", "snd-parca yeni", Icon(d.Icon, "slot-icon").el, el("b", "", d.Name + (n > 1 ? ` ×${n}` : "")), el("span", "", d.IsEquipment ? E.Panels.TypeName(d) : /^boss_sandigi/.test(id) ? "Çantandan aç" : "Malzeme"));
    e.style.setProperty("--renk", d.Rarity.Color);
    e.style.setProperty("--no", k);
    l.append(e);
  });
  B.append(l);
  this.foot.Add(Btn("Çanta", "btn", () => this.Go("bag")));
  this.foot.Add(Btn("Krallığına dön", "btn primary", () => (this.Close(), this.s.Request("zcik", 0, 0, ""))));
};
MENU_EK.push(["orumcek", "Zindanlar", "zindan", (c) => SIRALI.some(([z, i]) => c.Level >= z.sv[0] && c.Level <= z.sv[1] + 4 && !zindanSayi(c, i))]);
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.yer-kart { position: relative; display: flex; flex-direction: column; justify-content: flex-end; min-height: 196px; margin: 0 0 10px; padding: 10px 11px; background-size: cover; background-position: 50% 30%; box-shadow: inset 0 0 0 1px #000, inset 0 0 0 2px #8a6334aa, 0 2px 6px #000a; border-radius: 2px; }
.yer-kart.kapali { filter: saturate(.35) brightness(.72); }
.yer-bas { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.yer-bas b { font: 17px/1.2 'Cinzel-Bold', serif; color: #ffe3ab; text-shadow: 0 1px 3px #000, 0 0 8px #000; }
.yer-bas em { font: 13px/1.2 'AlegreyaSans-ExtraBold'; color: #ffd27a; font-style: normal; text-shadow: 0 1px 2px #000; white-space: nowrap; }
.yer-kart p { margin: 3px 0 6px; font-size: 14px; line-height: 1.3; color: #e9dcc6; text-shadow: 0 1px 2px #000; }
.yer-alt { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 34px; }
.yer-alt span { font-size: 13px; color: #cbb792; text-shadow: 0 1px 2px #000; }
.z-kart { min-height: 158px; cursor: pointer; }
.z-yildiz { display: block; font-style: normal; line-height: 1; margin: 2px 0 0; }
.z-yildiz u, .z-gorev u { text-decoration: none; color: #5d5148; font-size: 13px; text-shadow: 0 1px 1px #000; }
.z-yildiz u.dolu, .z-gorev.tamam u { color: #ffcf5a; text-shadow: 0 0 6px #ffb02a88, 0 1px 1px #000; }
.z-bas { position: relative; height: 178px; margin: 0 0 8px; background-size: cover; background-position: 50% 30%; box-shadow: inset 0 0 0 1px #000, inset 0 0 0 2px #8a6334aa; display: flex; align-items: flex-end; flex: 0 0 auto; }
.z-bas.z-son { height: 138px; }
.z-ad { padding: 8px 12px; }
.z-ad b { display: block; font: 21px/1.15 'Cinzel-Bold', serif; color: #ffe6b3; text-shadow: 0 2px 5px #000; }
.z-ad span { font-size: 13px; color: #d9c4a0; text-shadow: 0 1px 2px #000; }
.z-kim { display: flex; flex-wrap: wrap; gap: 5px; }
.z-kim button { padding: 6px 10px; font: 13.5px/1.1 'AlegreyaSans-Medium', sans-serif; color: #e6d6bb; background: #1d1519; border: 0; box-shadow: inset 0 0 0 1px #5a4129; }
.seg-btn.kilitli { opacity: .55; }
.z-lanet { display: flex; gap: 10px; align-items: baseline; padding: 7px 11px; margin: 0 0 6px; background: #1c0f14; box-shadow: inset 3px 0 0 #b3352a; font-size: 14px; line-height: 17px; color: #e4cdbd; }
.z-lanet b { flex: 0 0 auto; color: #ffb08a; font: 15px/17px 'Cinzel-Bold', serif; }
.z-gorev { display: flex; align-items: center; gap: 8px; padding: 5px 9px; margin: 0 0 4px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; font-size: 14px; color: #cdbda6; }
.z-gorev u { font-size: 17px; }
.z-gorev span { flex: 1; }
.z-gorev em { font-style: normal; font-size: 12px; color: #9c8a72; }
.z-gorev.tamam { color: #f2e3c4; box-shadow: inset 0 0 0 1px #7d5b2c; }
.z-gorev.tamam em { color: #ffcf7a; }
.z-ganimet { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 6px; margin: 0 0 7px; flex: 0 0 auto; }
.z-ganimet > div { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 7px 4px 5px; background: #171115; box-shadow: inset 0 0 0 1px #3a2a20; text-align: center; font-size: 12px; line-height: 1.15; color: var(--renk, #e6d6bb); }
.z-ganimet .slot-icon { width: 42px; height: 42px; position: static; }
.z-karanlik { position: absolute; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(circle at 50% 48%, #0000 14%, #05030ad0 62%, #020105f0 100%); transition: opacity .3s; z-index: 0; }
.z-karanlik.var { opacity: 1; transition: opacity var(--sure) ease-in; }
@media (orientation: landscape) { .z-bas { height: 120px; } }` }));
