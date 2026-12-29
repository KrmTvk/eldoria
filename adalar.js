// ELDORIA 2.7.0: karaya çıkılan adalar. Fener Adası, Fısıltı Adası, Kanca Adası, Köz Adası, Batık Taht ve haritayla bulunan Kayıp Ada.
//   Gemin kıyıda demirler. Her adada bir kamp, bir koy (iş ve sandık) ve adanın beyi vardır; işler denizler_veri.js'teki görevlere bağlıdır.
import { yontem, sar, V, olay, KOMUT, ETKINLIK, Btn, TOZ, xpTaban, tasiGuc, oyun } from "./yenilikler.js";
import { PARCA } from "./nitelik.js";
import { EKYER, diyar } from "./diyar.js";
import { alan } from "./yerler.js";
import { ADAPLAN } from "./ekplan.js";
import { DENIZ, GEMILER } from "./deniz_veri.js";
import { deniz, gemiKoy, yerles, suYuk } from "./deniz_yer.js";
import { SU, DGUN, syHal, syYaz } from "./denizler_veri.js";
import { suHal } from "./denizler.js";
import { zayif, silahId, ZIRH, TAKI } from "./zindan.js";
import { PALET } from "./diyar.js";
const { U, E, R, assets } = window.eldoria;
const T = R.THREE;
const W = E.World.prototype;
const yum = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));

/* ================================================================ Yerler */
export const ADA = {
  ada_fener: { ad: "Fener Adası", deniz: "kiyi", sv: 10, yerler: ["Kumsal", "Kaçakçı Kampı", "Fener Burnu", "Kaçakçı Yatağı"], is: ["Feneri yak", 28, 0.4, "Fener yeniden yanıyor", "torch"],
    kamp: ["dz_korsan", "dz_korsan", "dz_nisanci", "dz_balta"], koy: ["dz_yengec", "dz_yengec", "dz_korsan"], bey: ["ad_kacakci", "Kaçakçı Reisi"], bag: [0, -62] },
  ada_sis: { ad: "Fısıltı Adası", deniz: "mercan", sv: 18, yerler: ["Sisli Kumsal", "Ölü Koru", "Çan Kayası", "Fısıltının Kaynağı"], is: ["Çanı çal", -27, -5, "Çanın sesi sisi yardı", "horn"],
    kamp: ["ad_bogulan", "ad_bogulan", "ad_bogulan", "ad_golge"], koy: ["ad_golge", "ad_bogulan", "ad_bogulan"], bey: ["ad_cadi", "Fısıldayan"], bag: [5, -63] },
  ada_kan: { ad: "Kanca Adası", deniz: "derin", sv: 30, yerler: ["Kanlı İskele", "Korsan Kampı", "Tutsak Kafesleri", "Kızıl Reis'in Meydanı"], is: ["Zincirleri kır", -31, 8, "Tutsaklar kurtuldu", "break"],
    kamp: ["dz_korsan", "dz_korsan", "dz_balta", "dz_nisanci", "dz_nisanci"], koy: ["dz_balta", "dz_balta", "dz_korsan"], bey: ["ad_kizil", "Kızıl Reis"], bag: [-7, -63] },
  ada_koz: { ad: "Köz Adası", deniz: "firtina", sv: 50, yerler: ["Kara Kumsal", "Kül Düzlüğü", "Boş Yuva", "Közün Tepesi"], is: ["Yumurtayı yuvaya koy", 28, -3, "Yumurta yeniden ısındı", "quest"],
    kamp: ["ad_yavru", "ad_yavru", "ad_koz_ork", "ad_koz_golem"], koy: ["ad_yavru", "ad_koz_ork", "ad_koz_ork"], bey: ["ad_koz", "Közün Efendisi"], bag: [0, -66] },
  ada_kadim: { ad: "Batık Taht", deniz: "kadim", sv: 65, yerler: ["Yosunlu Basamaklar", "Sütunlu Avlu", "Yazıt Odası", "Taht Salonu"], is: ["Yazıtı oku", 33, 0, "Yazıt konuştu", "levelup"],
    kamp: ["ad_nobetci", "ad_nobetci", "ad_nobetci", "ad_koruyucu"], koy: ["ad_nobetci", "ad_koruyucu"], bey: ["ad_taht", "Batık Hükümdar"], bag: [0, -68] },
  ada_gizli: { ad: "Kayıp Ada", deniz: "", sv: 15, yerler: ["Ak Kumsal", "İşaretli Yer", "Palmiye Altı"], is: null,
    kamp: ["dz_yengec", "dz_yengec", "dz_yengec"], koy: [], bey: ["ad_kabuk", "Yaşlı Kabuk"], bag: [0, -42] },
};
const kiyiYuk = (y, x, z) => {
  let L = 99;
  for (const [a, b, r] of y.kara) L = Math.min(L, Math.hypot(x - a, z - b) - r);
  L += 0.8 * Math.sin(x * 0.31 + 1) * Math.cos(z * 0.27) + 0.4 * Math.sin(x * 0.7 - z * 0.5);
  const w = alan(y, x, z), n = 0.12 * Math.sin(x * 0.33 + 1) * Math.cos(z * 0.29) + 0.06 * Math.sin(x * 0.8 + z * 0.6);
  const kiyi = L > -3 ? Math.max(-6, -(L + 3) * 0.16) : 0;
  return n * (L < -3 ? 1 : 0.3) + kiyi + yum((w - 0.6) / 9) * y.h * (0.74 + 0.26 * Math.sin(x * 0.19 + z * 0.23) + 0.08 * Math.sin(x * 0.6 - z * 0.4)) * yum((-L - 1) / 10);
};
const engelden = (d, zone, t, e) => {
  const l = (d.$engel ??= zone.colliders.a.filter((c) => (c.X - d.x) ** 2 + (c.Z - d.z) ** 2 < 12100)), tut = { get v() { return t; }, set v(x) { t = x; } };
  for (let i = 0; i < 3; i++) {
    let s = false;
    for (const c of l) if (Math.abs(c.X - t.X) < c.Bound + 1.5 && Math.abs(c.Z - t.Z) < c.Bound + 1.5 && E.Zone.Push(c, tut, e)) s = true;
    if (!s) break;
  }
  return t;
};
const G = { q: null, no: "" };
const gemiSil = () => { G.q?.sil(); G.q = null; G.no = ""; };
for (const [id, a] of Object.entries(ADA)) {
  const y = ADAPLAN[id];
  Object.assign(y, { yari: 100, id, kapi: [], oda: [], tur: "ada", daire: y.daire.map((q) => [q[0], q[1], q[2], 0]), yol: y.yol.map((q) => [...q.slice(0, 5), 0]) }); // son sayı: aşama
  a.y = y;
  const S = () => (a.deniz ? suHal(a.deniz, oyun()?.Session?.Self?.Faction.Index) : deniz.su ?? SU.kiyi), acikHava = (h) => (a.deniz === "mercan" ? [h[0], h[1], h[2], h[3], 12, 120] : h);
  EKYER.push({
    id, ad: a.ad, x: y.x, z: y.z, pal: 3, sv: [a.sv, 100], ac: 1, yerler: a.yerler,
    get hava() { return acikHava(S().hava); }, get gokRenk() { return S().gok; }, get bulut() { return S().bulut; }, get aksam() { return S().aksam; }, get karanlik() { return S().karanlik; },
    ek: {
      plan: y, giris: y.giris, gunes: 1, lamba: a.deniz === "kadim" ? 0.8 : a.deniz === "mercan" || a.deniz === "firtina" ? 0.5 : 0, gok: null, gece: 1, kara: y.kara,
      get zerre() { return S().zerre ?? [0, 0, 0, 0.2]; }, get yagis() { return ""; }, get su() { return S(); },
      yuk: (x, z) => kiyiYuk(y, x, z), canlan: () => true,
      ot: (x, z) => { if (!/yesil|sis|kum/.test(y.tema)) return false; const w = alan(y, x, z); return w > -4 && w < 11 && kiyiYuk(y, x, z) > 0.1 && Math.hypot(x - y.giris[0], z - y.giris[1]) > 13; },
      coz(zone, t, e) {
        t = engelden(this.d, zone, t.$c(), e);
        let x = t.X - y.x, z = t.Z - y.z, oldu = false;
        for (let i = 0; i < 6; i++) {
          const u = alan(y, x, z) + e;
          if (u <= 0) break;
          const h = 0.12, p = alan(y, x + h, z) - alan(y, x - h, z), q = alan(y, x, z + h) - alan(y, x, z - h), g = Math.hypot(p, q) || 1;
          x -= (p / g) * (u + 0.004); z -= (q / g) * (u + 0.004);
          oldu = true;
        }
        return oldu ? V(y.x + x, y.z + z) : t;
      },
      zemin: null,
      /* Gemin kıyıda demirli */
      adaKare(s, dt, t) {
        const no = GEMILER[deniz.gemi] && s.World?.sinama?.tur === "sefer" ? deniz.gemi : 0, ak = `${id}|${no}`;
        if (G.no !== ak) { gemiSil(); G.no = ak; if (no) (G.q = gemiKoy(GEMILER[no].model, s.Self.Faction.Index)), window.eldoria.$gemiSus?.(G.q, no, s); }
        if (G.q) { const g = GEMILER[no], x = y.x + a.bag[0] + g.L * 0.2, z = y.z + a.bag[1] - g.B; yerles(G.q, x, -1.3 + suYuk(x, z) * 0.6, z, 78, 1.4 * Math.sin(t * 0.8), 0.8 * Math.sin(t * 0.6)); }
        adaIsik(id, s, t);
      },
      harita(P) {
        P.nextMap = U.Time.unscaledTime + 1;
        P.title.text = a.ad;
        P.note.text = P.s.Data.Zone.RegionName(P.s.SelfPos);
        const h = document.createElement("div"), K = 1.4;
        h.className = "diyar-harita";
        h.style.backgroundImage = `url("${assets.urls["Textures/diyar_" + id]}")`;
        h.style.backgroundSize = K * 100 + "%";
        h.style.backgroundPosition = "50% 50%";
        const nokta = (x, z, s, yazi) => { const n = document.createElement("div"); n.className = "diyar-nokta " + s; n.style.left = 50 + (x / 2) * K + "%"; n.style.top = 50 - (z / 2) * K + "%"; if (yazi) n.append(Object.assign(document.createElement("span"), { textContent: yazi })); h.append(n); };
        y.daire.forEach(([x, z], i) => nokta(x, z, i === beyOda(id) ? "dev" : "av", a.yerler[i]));
        nokta(P.s.SelfPos.X - y.x, P.s.SelfPos.Z - y.z, "ben", "");
        P.body.el.append(h);
        P.foot.Add(Btn("Gemiye dön", "btn primary", () => (P.s.Request("dnz", 0, 12, ""), P.Close())));
      },
    },
  });
  const d = EKYER[EKYER.length - 1];
  d.ek.d = d;
}
const beyOda = (id) => (id === "ada_gizli" ? 1 : 3), koyOda = (id) => 2;

/* ================================================================ Yerleşim ve veri */
const once = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  once(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const z = oku("zone"), c = (a) => ({ t: "c", a, b: 0 }), kt = (a, b) => ({ t: "b", a, b });
  z.colliders.gemi_korsan ??= kt(3, 7);
  let t = 311;
  const r = () => ((t = Math.imul(t ^ (t >>> 15), 2246822519) + 2654435769), ((t ^ (t >>> 13)) >>> 0) / 4294967296);
  for (const [id, a] of Object.entries(ADA)) {
    const y = a.y, dolu = [], k = (m, x, w, don = r() * 360, s = 1, f = 3, yuk) => { z.props.push({ m, x: +(y.x + x).toFixed(2), z: +(y.z + w).toFixed(2), r: +don.toFixed(1), s: +s.toFixed(2), f, ...(yuk !== undefined ? { y: +yuk.toFixed(2) } : {}) }); dolu.push([x, w, 1.6 * s]); };
    const bos = (x, w, p = 1.6) => dolu.every(([q, e, u]) => Math.hypot(x - q, w - e) > u + p);
    /* Yamaçta ağaç, kıyıda kaya */
    const serp = (l, n, en, boy, s0, s1, kiyi = false) => { for (let j = 0, i = 0; j < n && i < n * 40; i++) { const x = r() * 130 - 65, w = r() * 130 - 65, u = alan(y, x, w), h = kiyiYuk(y, x, w); if (u < en || u > boy || (kiyi ? h > -0.1 || h < -1.5 : h < 0.2) || !bos(x, w, 1.1)) continue; k(l[Math.floor(r() * l.length)], x, w, r() * 360, s0 + r() * (s1 - s0), 3); j++; } };
    const [K, KM, KY, B] = [y.daire[0], y.daire[1], y.daire[2], y.daire[beyOda(id)]], yer = (o, aci, u) => [o[0] + Math.sin(aci * 0.01745) * o[2] * u, o[1] + Math.cos(aci * 0.01745) * o[2] * u];
    const cember = (m, o, n, u, s = 1, bas = 0, f = 3) => { for (let i = 0; i < n; i++) { const q = bas + (i / n) * 360, [x, w] = yer(o, q, u); if (y.yol.every(([p, e, g, h, en]) => { const tt = Math.max(0, Math.min(1, ((x - p) * (g - p) + (w - e) * (h - e)) / ((g - p) ** 2 + (h - e) ** 2))); return Math.hypot(x - p - (g - p) * tt, w - e - (h - e) * tt) > en + 0.8; })) k(m, x, w, q, s, f); } };
    for (const q of [1.2, 5.2, 9.2]) k("iskele_b", K[0] + 0.4, K[1] - K[2] - q, 0, 0.8, 3, -0.12);
    if (y.tema === "yesil") {
      k("deniz_feneri", KY[0] + 7.2, KY[1] + 3, 260, 1.05, 3); k("brazier", KY[0] - 3, KY[1] - 3, 0, 1, 3);
      k("tent", ...yer(KM, 300, 0.72), 120, 1, 0); k("tent", ...yer(KM, 60, 0.74), 240, 1, 0); k("brazier", KM[0], KM[1], 0, 1.15, 3); k("log", KM[0] + 2.6, KM[1] + 0.6, 80, 0.8, 0); k("log", KM[0] - 2.4, KM[1] - 1, 110, 0.8, 0); for (const q of [120, 135, 250]) k("crate", ...yer(KM, q, 0.76), r() * 90, 1, 3); k("barrel", ...yer(KM, 100, 0.72)); k("cart", ...yer(B, 40, 0.8), 40, 1, 3);
      for (const q of [320, 335, 20, 60, 75]) k("crate", ...yer(B, q, 0.82), r() * 90, 1.1, 3); for (const q of [300, 50]) k("barrel", ...yer(B, q, 0.8)); k("gemi_kucuk", 24, 40, 70, 0.8, 3, -1.6);
      serp(["pine_a", "pine_b", "oak", "bush"], 46, 1.6, 15, 0.9, 1.35); serp(["rock_b", "rock_a"], 16, 1.5, 16, 0.8, 1.5); serp(["rock_b"], 12, 2, 18, 1.2, 2.2, true); k("palmiye", ...yer(K, 250, 0.98), 30, 1.1); k("palmiye", ...yer(K, 100, 0.98), 200, 1);
    } else if (y.tema === "sis") {
      k("lanetli_agac", ...yer(B, 0, 0.98), 180, 1.1, 3); k("ruh_feneri", ...yer(KM, 20, 0.8)); k("ruh_feneri", ...yer(KM, 200, 0.8)); k("arch", KY[0] - 2.2, KY[1] + 3.6, 20, 0.9, 3); k("ruh_feneri", ...yer(KY, 100, 0.8));
      cember("grave", B, 9, 0.84, 1, 20); cember("shadow_tree", B, 7, 1.12, 1.2, 10); serp(["shadow_tree", "dead_tree", "dead_tree", "big_mushroom"], 48, 1.4, 14, 0.95, 1.5); serp(["rock_b", "mushroom"], 18, 1.2, 14, 0.8, 1.6); serp(["rock_b"], 12, 2, 18, 1.2, 2.2, true);
      k("ribs", ...yer(K, 250, 1.1), 40, 1.2, 3); k("ruh_feneri", ...yer(B, 40, 0.9)); k("ruh_feneri", ...yer(B, 320, 0.9));
    } else if (y.tema === "kan") {
      cember("palisade", B, 18, 1.06, 1, 0); k("kara_kule", ...yer(B, 20, 1.35), 200, 0.9, 3); k("brazier", ...yer(B, 320, 0.72)); k("brazier", ...yer(B, 60, 0.72)); k("banner_fire", ...yer(B, 345, 0.92), 180, 1.1, 0); k("banner_fire", ...yer(B, 35, 0.92), 180, 1.1, 0);
      for (const [q, d] of [[280, 90], [330, 140], [70, 250]]) k("tent", ...yer(KM, q, 0.74), d, 1.05, 0); k("brazier", KM[0], KM[1], 0, 1.25, 3); k("log", KM[0] + 2.8, KM[1], 90, 0.9, 0); k("barrel", ...yer(KM, 100, 0.76)); k("crate", ...yer(KM, 115, 0.74), 20, 1, 3); k("davul", ...yer(KM, 200, 0.76));
      for (const q of [230, 262, 295]) k("palisade", ...yer(KY, q, 0.86), q, 0.9, 3); k("bones", ...yer(KY, 40, 0.6)); k("gemi_korsan", K[0] - 17, K[1] + 1, 24, 0.9, 3, -1.9);
      serp(["dead_tree", "dead_tree", "stump"], 26, 1.6, 14, 1, 1.6); serp(["rock_b", "rock_a"], 22, 2.4, 15, 0.8, 1.5); serp(["rock_b"], 14, 2, 18, 1.2, 2.4, true); k("bones", ...yer(B, 200, 0.7)); k("skull", ...yer(B, 110, 1.1), 250, 0.9, 3);
    } else if (y.tema === "koz") {
      k("ejder_yuva", KY[0] + 2.2, KY[1] + 3.2, 0, 1.3, 3); k("yumurta", KY[0] - 4.6, KY[1] + 5.6, 30, 0.9, 3); cember("lava_rock", B, 13, 1.04, 1.5, 6); k("lav_gol", ...yer(B, 40, 1.34), 0, 1.3, 3); k("lav_gol", ...yer(B, 318, 1.36), 40, 1.5, 3); k("lav_gol", ...yer(KM, 250, 1.4), 0, 1.2, 3);
      k("ribs", ...yer(KM, 330, 0.95), 60, 1.6, 3); k("skull", ...yer(B, 0, 1.0), 180, 1.5, 3); for (const q of [90, 180, 270]) k("vent", ...yer(B, q, 0.92), q, 0.9, 3); serp(["lava_rock", "bazalt", "vent"], 40, 1.8, 15, 1, 1.9); serp(["lava_rock", "bazalt"], 16, 2, 18, 1.3, 2.4, true);
    } else if (y.tema === "kadim") {
      k("kule_taht", ...yer(B, 0, 0.9), 180, 1.5, 3); cember("column", B, 12, 1.0, 1.15, 15); k("statue", ...yer(B, 28, 0.86), 208, 1.3, 3); k("statue", ...yer(B, 332, 0.86), 152, 1.3, 3); cember("column", KM, 8, 0.94, 1, 22); k("arch", 0, -36.4, 0, 1.3, 3); k("muhur_tasi", KY[0] + 3.4, KY[1] + 3.2, 230, 1.2, 3); k("obelisk", ...yer(KY, 20, 0.95), 0, 0.9, 3); k("obelisk", ...yer(KY, 120, 0.95), 0, 0.9, 3);
      for (const q of [60, 300]) k("enerji", ...yer(B, q, 0.9), 0, 0.9, 3); serp(["column_broken", "crystal", "rock_b", "wall_ruin"], 40, 1.6, 15, 0.9, 1.7); serp(["crystal", "rock_b"], 16, 2, 18, 1.2, 2.2, true); k("tapinak", 2, 72, 180, 0.9, 3, -3.4);
    } else {
      serp(["palmiye", "palmiye", "bush"], 30, 1, 11, 0.95, 1.5); serp(["rock_b", "rock_c"], 12, 1.4, 12, 0.8, 1.5); serp(["rock_b"], 9, 2, 14, 1, 1.9, true); k("ribs", ...yer(KM, 300, 0.95), 30, 1, 3); k("barrel", ...yer(K, 90, 0.8), 0, 1, 3, -0.2); k("gemi_kucuk", -20, 14, 330, 0.8, 3, -1.2);
    }
    z.regions.push(...y.daire.map(([x, w, q], i) => ({ name: a.yerler[i], x: y.x + x, z: y.z + w, r: q + 2 })), { name: a.ad, x: y.x, z: y.z, r: 95 });
  }
  yaz("zone", z);
  /* Adaların yaratıkları */
  const mon = oku("monsters"), bul = Object.fromEntries(mon.map((m) => [m.id, m]));
  const M = (id, name, kok, o) => mon.push({ ...bul[kok], id, name, drops: [], faction: undefined, gold: [0, 0], respawn: 1e9, aggro: 12, leash: 30, ...o });
  M("ad_bogulan", "Boğulan Denizci", "hk_olu", { tint: [0.62, 0.95, 0.92] }); M("ad_golge", "Sis Gölgesi", "hk_golge", { tint: [0.7, 0.95, 1.05] });
  M("ad_yavru", "Köz Yavrusu", "zn_ejdercik", {}); M("ad_koz_ork", "Kül Akıncısı", "ay_dev", { model: "orc", level: 24, scale: 1.12, tint: [1.15, 0.72, 0.6] }); M("ad_koz_golem", "Bazalt Dev", "zn_bekci", {});
  M("ad_nobetci", "Batık Nöbetçi", "mu_muhafiz", { tint: [0.6, 0.95, 1] }); M("ad_koruyucu", "Mercan Devi", "mu_koruyucu", { tint: [0.6, 1, 0.95] });
  M("ad_kacakci", "Kaçakçı Reisi", "dz_reis", { scale: 1.3, title: "Fener Adası'nın beyi", tint: [0.9, 0.8, 0.66] });
  M("ad_cadi", "Fısıldayan", "hk_kulbaba", { model: "mage_k", level: 10, scale: 1.45, boss: true, title: "Sisin sesi", tint: [0.72, 1, 1.05] });
  M("ad_kizil", "Kızıl Reis", "kt_general", { model: "captain", scale: 1.5, boss: true, title: "Kanca Adası'nın efendisi" });
  M("ad_koz", "Közün Efendisi", "dev_kul", { scale: 0.95, boss: true, title: "Köz Adası'nın ejderi" });
  M("ad_taht", "Batık Hükümdar", "mz_vordak", { scale: 1.62, boss: true, title: "Denizlerin ilk hükümdarı", tint: [0.62, 0.95, 1.05] });
  M("ad_kabuk", "Yaşlı Kabuk", "dev_ag", { scale: 2.1, boss: true, title: "Hazinenin bekçisi", tint: [1.6, 0.9, 0.55] });
  yaz("monsters", mon);
};

/* ================================================================ Sunucu: karaya çıkış, adanın beyi, ödül */
const haber = (w, p, S, o = {}) => w.Emit(olay({ T: "dnz", S, OnlyFor: p.Id, X: p.Pos.X, Z: p.Pos.Z, ...o }));
const nokta = (y, x, z) => V(y.x + x, y.z + z);
W.AdaKomut = function (p, s, k) {
  const n = s.nav;
  if (k.N === 11) {
    const a = ADA[n.yakin];
    if (s.ada || !a) return this.Fail(p, "Adaya biraz daha yaklaş.");
    if (n.savas) return this.Fail(p, "Peşinde düşman varken demir atamazsın.");
    this.HafifOlay(s);
    if (s.olay || s.kalan.size) return this.Fail(p, "Önce güvertedeki işi bitir.");
    const y = a.y, sv = Math.max(p.C.Level, a.sv, a.deniz ? 0 : s.B.sv);
    s.ada = { id: n.yakin, sv, son: 0, bey: 0, is: false, sandik: false, bitti: false };
    s.faz = "ada";
    n.hiz = 0; n.yelken = 0; n.rota = null; n.dumen = 0;
    p.$dumen = false;
    deniz.ada = { id: n.yakin, x: y.x, z: y.z, ad: a.ad, is: false, sandik: false, bey: false };
    this.Isinla(p, y.x + y.giris[0], y.z + y.giris[1], y.giris[2]);
    this.AdaDoldur(p, s);
    haber(this, p, "karada", { Name: a.ad });
    return p.Touch();
  }
  if (!s.ada) return;
  const a = ADA[s.ada.id], y = a.y, uz = (x, z) => Math.hypot(p.Pos.X - y.x - x, p.Pos.Z - y.z - z);
  if (k.N === 12) return this.Time < p.CombatUntil && [...s.kalan].some((id) => this.FindMonster(id)?.Target === p.Id) ? this.Fail(p, "Savaşın içindeyken gemiye dönemezsin.") : this.GemiyeDon(p, s);
  if (k.N === 13 && a.is && !s.ada.is) {
    if (uz(a.is[1], a.is[2]) > 4.5) return;
    if ([...s.kalan].some((id) => { const m = this.FindMonster(id); return m?.$oda === 2 && !m.Dead; })) return this.Fail(p, "Önce çevreyi temizle.");
    s.ada.is = deniz.ada.is = true;
    this.GainXp(p, Math.round(xpTaban(p.C.Level) * 0.01));
    this.DenizIs(p, "is", s.ada.id, 1);
    return haber(this, p, "adais", { Name: a.is[3], X2: a.is[4] });
  }
  if (k.N === 14 && s.ada.bitti && !s.ada.sandik) {
    const b = y.daire[beyOda(s.ada.id)];
    if (uz(b[0], b[1]) > 6) return;
    s.ada.sandik = deniz.ada.sandik = true;
    this.AdaOdul(p, s);
  }
};
/* Beylerin canı birbirine göre ayarlı: hepsi Kızıl Reis'in katıyla ölçülür */
const BEY_CAN = { ada_fener: 0.55, ada_sis: 0.75, ada_kan: 1, ada_koz: 1.15, ada_kadim: 1.3, ada_gizli: 0.8 };
const beyCan = (w, id, sv) => { const o = w.Data.Monster(ADA[id].bey[0]), r = w.Data.Monster("ad_kizil"), g = (m) => m.Hp * (sv > 20 ? tasiGuc(m.Level, sv).hp : Math.pow(sv / m.Level, 1.5)); return (0.5 * BEY_CAN[id] * g(r)) / g(o); };
W.AdaDoldur = function (p, s) {
  const o = s.ada, a = ADA[o.id], y = a.y, koy = (id, oda, i, n, ek = {}) => {
    const [x, z, r] = y.daire[oda], q = (i / n) * 6.283 + oda, u = id === a.bey[0] ? 0 : r * 0.5, asil = this.Data.Monster(id);
    const m = this.EtkinlikDusmani(asil, { seviye: o.sv, can: ek.can ?? 0.55, hasar: ek.hasar ?? 0.75, xp: ek.xp ?? 0.4, yer: nokta(y, x + Math.sin(q) * u, z + Math.cos(q) * u), ozel: { Aggro: ek.gor ?? 10, Leash: 30 } });
    m.$oda = oda;
    m.Yaw = E.Vec2.op_Subtraction(p.Pos, m.Pos).Yaw;
    return m;
  };
  a.kamp.forEach((id, i) => koy(id, o.id === "ada_gizli" ? 1 : 1, i, a.kamp.length));
  a.koy.forEach((id, i) => koy(id, 2, i, a.koy.length));
  if (o.id === "ada_gizli") return;
  o.bey = koy(a.bey[0], 3, 0, 1, { can: beyCan(this, o.id, o.sv), hasar: 0.85, xp: 0.5, gor: 14 }).Id;
};
W.AdaAdim = function (p, s) {
  const o = s.ada;
  if (this.Tick % 5 !== 2) return;
  /* Kayıp Ada'nın bekçisi, yengeçler bitince kumdan çıkar */
  if (o.id === "ada_gizli" && !o.bey && !s.kalan.size) {
    const y = ADA[o.id].y, [x, z] = y.daire[1], m = this.EtkinlikDusmani(this.Data.Monster("ad_kabuk"), { seviye: o.sv, can: beyCan(this, o.id, o.sv), hasar: 0.85, xp: 0.5, yer: nokta(y, x, z + 5), ozel: { Aggro: 30, Leash: 40 } });
    o.bey = m.Id;
    haber(this, p, "bekci", { X: m.Pos.X, Z: m.Pos.Z });
  }
  if (!o.bey || o.bitti) return;
  const m = this.FindMonster(o.bey);
  if (m && !m.Dead) return;
  o.bitti = true;
  s.adalar = (s.adalar ?? 0) + 1;
  deniz.ada.bey = true;
  this.DenizIs(p, "ada", o.id, 1);
  haber(this, p, "beyoldu", { Name: ADA[o.id].bey[1] });
};
const KD = [14, 19, 30, 40, 50, 60, 70, 80, 90];
W.AdaOdul = function (p, s) {
  const o = s.ada, a = ADA[o.id], c = p.C, L = c.Level, r = this.rng, h = syYaz(c), gun = DGUN(), k0 = h.a[o.id] ?? [0, 0], ilk = !k0[1], bugun = k0[0] === gun, gizli = o.id === "ada_gizli", k = (bugun && !gizli ? 0.35 : 1) * (gizli ? 1.5 : 1), i = Math.max(0, ["ada_fener", "ada_sis", "ada_kan", "ada_koz", "ada_kadim"].indexOf(o.id)), n = (x) => Math.max(0, Math.floor(x) + (r.Chance(x % 1) ? 1 : 0));
  h.a = { ...h.a, [o.id]: [gun, k0[1] + 1] };
  if (gizli) (h.h = null);
  const kk = KD.filter((x) => x <= Math.max(14, L)).pop() ?? 14, esya = [["dn_kereste", n((10 + i * 6) * k)], ["dn_civi", n((5 + i * 3) * k)], ["dn_bez", n((4 + i * 2) * k)], [TOZ, n((2 + i) * k)], ["yoldas_ozu", n((gizli ? 10 : 2 + i * 1.6) * k)]];
  if (gizli) esya.push([r.Chance(0.5) ? "dn_dumen" : L >= 45 && r.Chance(0.5) ? "dn_direk" : "mavi_ruh", 1], ["yoldas_mamasi", 5], ["yem_parlak", 10]);
  else {
    if (r.Chance((0.06 + i * 0.03) * k)) esya.push([i > 1 ? "dn_direk" : "dn_dumen", 1]);
    if (i === 4 && r.Chance(0.12 * k)) esya.push(["dn_yurek", 1]);
  }
  if (r.Chance((gizli ? 0.8 : 0.4) * Math.min(1, k)) || ilk) esya.push([(r.Chance(0.4) ? silahId(kk) : zayif(c, "k" + kk, r.Chance(0.6) ? ZIRH : TAKI)).replace(/~.$/, "") + (r.Chance(gizli || ilk ? 0.3 : 0.1) ? "~d" : "~n"), 1]);
  if (i >= 2 && r.Chance(0.4 * k)) esya.push([PARCA, 1 + (i > 3)]);
  const l = esya.filter((x) => x[1] > 0), altin = Math.round((160 + L * 38) * (1 + i * 0.25) * k);
  s.altin += altin;
  this.Odullendir(p, { altin, xp: Math.round(xpTaban(L) * (0.03 + 0.008 * i) * k), esya: [] });
  this.SeferVer(p, s, l.filter(([id]) => !/^k\d|class_/.test(id)));
  for (const [id, m] of l) if (/^k\d|class_|_ikinci|dragon_|ancient_|gok_/.test(id)) this.Ver(p, id, m);
  haber(this, p, "adasandik", { Name: a.ad, N: gizli ? 1 : 0 });
};
W.GemiyeDon = function (p, s) {
  const o = s.ada, g = GEMILER[s.gemi], n = s.nav;
  this.SinamaSupur((m) => s.kalan.has(m.Id) || m.Id === o.bey || m.$oda);
  s.kalan.clear();
  s.ada = null;
  deniz.ada = null;
  s.faz = "savas";
  if (o.id === "ada_gizli" && !syHal(p.C).h) deniz.gizli = null;
  s.sonraki = this.Time + 40;
  s.bos = 0;
  this.Isinla(p, DENIZ.x + 0.9, DENIZ.z + (g.z0 + g.z1) / 2 - 1, 0);
  /* Demir alınca pruva açığa döner */
  const l = SU[deniz.bolge].ada.find((x) => x[0] === o.id);
  if (l) n.yon = (Math.atan2(n.x - l[2], n.z - l[3]) * 57.2958 + 360) % 360;
  haber(this, p, "gemide");
  p.Touch();
};
/* OTO adada: sıradaki düşmana, iş bitince sandığa yürür; odalar arası kampın içinden geçilir */
ETKINLIK.sefer.otoYer = function (s, p) {
  const o = deniz.ada, a = o && ADA[o.id], w = window.eldoria.root?.Session?.World, sn = w?.sinama;
  if (!a || !sn?.ada || !p) return null;
  const y = a.y, uz = (q) => Math.hypot(p.Pos.X - y.x - q[0], p.Pos.Z - y.z - q[1]), oda = y.daire.reduce((m, q, i) => (uz(q) - q[2] < uz(y.daire[m]) - y.daire[m][2] ? i : m), 0);
  let en = null, u = 1e9;
  for (const id of sn.kalan) { const m = w.FindMonster(id); if (!m || m.Dead) continue; const d = Math.hypot(m.Pos.X - p.Pos.X, m.Pos.Z - p.Pos.Z) + (m.Def.Boss ? 60 : 0); if (d < u) (u = d), (en = m); }
  const hedef = en ? [en.$oda ?? 1, en.Pos] : o.bey && !o.sandik ? [beyOda(o.id), nokta(y, y.daire[beyOda(o.id)][0], y.daire[beyOda(o.id)][1] - 2)] : null;
  if (!hedef) return null;
  /* Arada yamaç varsa: önce kendi odasının ortası, sonra kampın, sonra hedef oda */
  const ben = [p.Pos.X - y.x, p.Pos.Z - y.z], acik = (b) => { for (let i = 1; i < 12; i++) if (alan(y, ben[0] + ((b[0] - ben[0]) * i) / 12, ben[1] + ((b[1] - ben[1]) * i) / 12) > -0.3) return false; return true; };
  if (acik([hedef[1].X - y.x, hedef[1].Z - y.z])) return hedef[1];
  const [H, K_, O_] = [y.daire[hedef[0]], y.daire[1], y.daire[oda]], q = acik(H) || (oda === 1 && uz(K_) < 1.6) || oda === hedef[0] ? H : acik(K_) || uz(O_) < 1.6 ? K_ : O_;
  return nokta(y, q[0], q[1]);
};
/* Adada düşen, kumsalda kalkar */
yontem(E.World, "DusenKalksin", function (eski, s) {
  if (!s.ada) return eski(s);
  for (const p of this.players.Values) {
    if (!p.$sefer) continue;
    if (!p.Dead) { p.$kalk = 0; continue; }
    if (!p.$kalk) (p.$kalk = this.Time + 6), this.Emit(olay({ T: "sfr", S: "dustu", N: 1, OnlyFor: p.Id }));
    if (this.Time < p.$kalk) continue;
    const y = ADA[s.ada.id].y;
    this.Revive(p, false);
    this.Isinla(p, y.x + y.giris[0], y.z + y.giris[1], y.giris[2]);
    for (const id of s.kalan) { const m = this.FindMonster(id); if (m) m.Target = 0; }
  }
});
/* "Buradan çık" adada gemiye götürür */
const cik0 = KOMUT.zcik;
KOMUT.zcik = function (p, k) { const s = this.sinama; if (s?.tur === "sefer" && s.ada) return this.AdaKomut(p, s, { N: 12 }); return cik0.call(this, p, k); };
PALET.set("ad_koz", 0);

/* ================================================================ Adadaki ışıklar: yapılacak iş, sandık, yanan fener */
const I = { m: null, ak: "", sandik: null };
const huzme = (renk, r, b) => {
  const m = new T.Mesh(new T.CylinderGeometry(r * 0.75, r, b, 24, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uR: { value: new T.Vector3(...renk) }, uT: { value: 0 } },
    vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }", fragmentShader: "uniform vec3 uR; uniform float uT; varying vec2 vU; void main(){ float a = pow( max( 0., 1. - vU.y ), 1.6 ) * ( .6 + .2 * sin( vU.y * 18. - uT * 3. ) ); gl_FragColor = vec4( uR * a, a ); }" }));
  m.frustumCulled = false;
  R.scene.add(m);
  return m;
};
const adaSil = () => { for (const m of I.m ?? []) R.scene.remove(m), m.geometry.dispose(), m.material.dispose(); if (I.sandik) U.Object.Destroy(I.sandik.gameObject ?? I.sandik); I.m = null; I.ak = ""; I.sandik = null; };
const adaIsik = (id, s, t) => {
  const a = ADA[id], o = deniz.ada, y = a.y, ak = `${id}|${o?.is}|${o?.bey}|${o?.sandik}`;
  if (I.ak !== ak) {
    adaSil();
    I.ak = ak; I.m = [];
    const koy = (renk, x, z, r, b, yk) => { const m = huzme(renk, r, b), X = y.x + x, Z = y.z + z; m.position.set(-X, (yk ?? s.Data.Zone.Height(X, Z)) + b / 2 - 0.1, Z); I.m.push(m); };
    if (o && a.is && !o.is) koy([1, 0.74, 0.34], a.is[1], a.is[2], 0.9, 3.4);
    if (o?.is && id === "ada_fener") koy([1, 0.82, 0.45], y.daire[2][0] + 7.2, y.daire[2][1] + 3, 2.6, 14, 15);
    if (o?.bey && !o.sandik) {
      const [x, z] = y.daire[beyOda(id)], X = y.x + x, Z = y.z + z, n = assets.spawn("chest", oyun().transform);
      n.transform.localScale = new U.Vector3(1.5, 1.5, 1.5);
      n.transform.position = new U.Vector3(X, s.Data.Zone.Height(X, Z), Z);
      n.transform.rotation = U.Quaternion.Euler(0, 180, 0);
      I.sandik = n;
      koy([1, 0.8, 0.4], x, z, 1.2, 5);
    }
  }
  for (const m of I.m) m.material.uniforms.uT.value = t % 1000;
};
yontem(E.WorldRenderer, "Sync", function (eski, dt) { eski(dt); if ((G.q || I.m) && !diyar(this.session.SelfPos)?.ek?.kara) gemiSil(), adaSil(); });
yontem(E.WorldRenderer, "End", function (eski) { gemiSil(); adaSil(); eski(); });
