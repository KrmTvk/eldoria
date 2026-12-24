// ELDORIA 2.6.0: gemilerin sayıları ve kaydı. Geliştirmeler, mürettebat, ticaret, görünüm. Kurallar gemi.js'te, gemilerin ölçüsü deniz_veri.js'te.
//   Kayıt: Ek.gm = { s: seçili gemi, u: {gemi: [yelken, gövde, ambar, donanım, balista]}, c: {gemi: kalan gövde}, m: [kaptan, balıkçı, tamirci, gözcü, denizci],
//                    a: ambar {eşya: adet}, r: yelken rengi, b: bayrak, o: kaptanın seferi [dönüş, saat, gemi, bölge], t: ticaret [dilim, alınan yükler], k: toplam ticaret kazancı }
import { sar, tam } from "./yenilikler.js";
import { GEMILER, BOLGELER, denizHal } from "./deniz_veri.js";
const { E } = window.eldoria;
export const GELISTIR = [
  { ad: "Yelken", ikon: "dn_bez", yazi: (n) => `Hız +%${n * 8}, yolda daha çok iş çıkar`, mal: { dn_bez: 8, dn_kereste: 4 } },
  { ad: "Gövde", ikon: "dn_kereste", yazi: (n) => `Dayanıklılık +%${n * 20}, yediği hasar %${n * 6} az`, mal: { dn_kereste: 14, dn_civi: 7 } },
  { ad: "Ambar", ikon: "depo", yazi: (n) => `${n * 4} göz daha yer açar`, mal: { dn_kereste: 10, dn_civi: 6 } },
  { ad: "Balık donanımı", ikon: "olta", yazi: (n) => `Tayfa %${n * 12} daha çok balık tutar`, mal: { dn_bez: 6, balik_yagi: 3 } },
  { ad: "Balista", ikon: "arrow", gemi: 3, yazi: (n) => `Bordaya yanaşan korsanlardan ${1 + Math.ceil(n / 2)} tanesini güverteye çıkmadan vurur`, mal: { dn_civi: 12, dark_ore: 8 } },
];
export const GTAVAN = 5;
const TABAN = [0, 1200, 6000, 18000, 45000], MAL = [0, 0.7, 1.2, 2, 3];
/** no'uncu geliştirmenin sonraki kademesinin bedeli */
export const bedel = (gemi, no, kademe) => ({ altin: Math.round((TABAN[gemi] * Math.pow(kademe + 1, 1.7)) / 100) * 100, mal: Object.fromEntries(Object.entries(GELISTIR[no].mal).map(([id, n]) => [id, Math.max(1, Math.round(n * MAL[gemi] * (kademe + 1) * 0.8))])) });
export const TAYFA = [
  { ad: "Kaptan", ikon: "dn_dumen", model: "captain", altin: 20000, yazi: (n) => `Deniz ganimeti +%${n * 4}. Gemiyi sensiz sefere çıkarır` },
  { ad: "Balıkçı", ikon: "bl_levrek", model: "npc_merchant", altin: 6000, yazi: (n) => `Güvertede kendi balık tutar, ${Math.round(46 - n * 6)} saniyede bir` },
  { ad: "Tamirci", ikon: "ors", model: "npc_smith", altin: 9000, yazi: (n) => `Hasarı %${n * 8} azaltır, yolda gövdeyi onarır` },
  { ad: "Gözcü", ikon: "pusula", model: "scout", altin: 12000, yazi: (n) => `Tehlikeyi ${4 + n * 2} saniye önce haber verir, sandık ve hazine +%${n * 6}` },
  { ad: "Denizci", ikon: "person", model: "soldier", altin: 7000, yazi: (n) => `Hız +%${n * 3}, fırtınada işlerden birini yapar` },
];
/** Kaç mürettebat taşır */
export const TAYFA_YER = [0, 1, 3, 4, 5];
export const tayfaBedel = (no, kademe) => Math.round((TAYFA[no].altin * (kademe ? Math.pow(kademe + 0.4, 1.9) : 1)) / 100) * 100;
/* Yelken renkleri: palet hücresi [x, y]; bayraklar: arma çizimi */
export const YELKEN = [["Keten", null], ["Krallık", [0, 0]], ["Kızıl", [0, 5]], ["Gece", [8, 0]], ["Çam", [8, 2]], ["Deniz", [7, 5]], ["Mor", [4, 5]], ["Hardal", [12, 5]]];
export const BAYRAK = [["Krallık", 0], ["Lonca", 0, "lonca"], ["Çapa", 1], ["Balık", 1], ["Dümen", 2], ["Kılıçlar", 3], ["Ejder", 4], ["Kurukafa", 3, "korsan"]];
/* Ticaret yükleri: [ad, simge, kasa başı alış, kazanç oranı] */
export const YUK = [["Tahıl", "azik", 40, 0.34], ["Tuzlu balık", "bl_palamut", 55, 0.36], ["Yün ve kumaş", "dn_bez", 90, 0.4], ["Deri", "hide", 110, 0.4], ["Demir külçe", "ore", 150, 0.44], ["Şifalı ot", "yangin_otu", 170, 0.46], ["İksir kasası", "potion_hp", 260, 0.5], ["Baharat", "yemek_koi", 340, 0.55], ["Mücevher", "tas_yakut", 620, 0.62]];

export const gmHal = (c) => { const g = c.Ek.gm ?? {}; return { s: g.s ?? 0, u: g.u ?? {}, c: g.c ?? {}, m: g.m ?? [0, 0, 0, 0, 0], a: g.a ?? {}, r: g.r ?? 0, b: g.b ?? 0, o: g.o ?? null, t: g.t ?? [0, 0], k: g.k ?? 0, v: g.v ?? 0 }; };
export const gmYaz = (c) => (c.Ek.gm = gmHal(c));
/** Seçili gemi: seçilmediyse en büyüğü */
export const gemiNo = (c) => { const g = denizHal(c).g, s = gmHal(c).s; return s >= 1 && s <= g ? s : g; };
export const kademeler = (c, no) => gmHal(c).u[no] ?? [0, 0, 0, 0, 0];
export const govdeTam = (c, no) => Math.round(GEMILER[no].can * (1 + 0.2 * kademeler(c, no)[1]));
export const govde = (c, no) => Math.max(0, Math.min(govdeTam(c, no), gmHal(c).c[no] ?? govdeTam(c, no)));
export const ambarGoz = (c, no) => GEMILER[no].yuk + 4 * kademeler(c, no)[2];
/** O an gemide çalışan mürettebat: geminin taşıdığı kadar */
export const tayfaVar = (c, no) => { const m = gmHal(c).m; let n = 0; return m.map((v) => (v && n < TAYFA_YER[no] ? (n++, v) : 0)); };
export const hizKat = (c, no) => 1 + 0.08 * kademeler(c, no)[0] + 0.03 * tayfaVar(c, no)[4];
/** Olayların arası: hızlı gemide kısalır */
export const araKat = (c, no) => Math.max(0.55, 1 / hizKat(c, no));
export const ganimetKat = (c, no) => 1 + (no === 4 ? 0.15 : 0) + 0.04 * tayfaVar(c, no)[0];
export const tutKat = (c, no) => (1 + 0.12 * kademeler(c, no)[3]) * (no === 1 ? 1.15 : 1);
export const hasarKat = (c, no) => (1 - 0.06 * kademeler(c, no)[1]) * (1 - 0.08 * tayfaVar(c, no)[2]);
/** Eksik gövdeyi onarmanın bedeli */
export const tamirBedel = (c, no) => { const eksik = govdeTam(c, no) - Math.floor(govde(c, no)), k = 1 - 0.08 * tayfaVar(c, no)[2]; return { eksik, altin: Math.round(eksik * [0, 8, 22, 40, 75][no] * k), mal: { dn_kereste: Math.ceil((eksik / 14) * k), balik_yagi: Math.ceil((eksik / 60) * k) } }; };
export const BOLGE_NO = BOLGELER.map((b) => b.id);

const say = (v, a, b) => tam(v, a, b);
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j), ham = j.$get$String("ek");
  if (!c || ham.IsNull) return c;
  try {
    const g = JSON.parse(ham.ToString()).gm;
    if (g) {
      const u = {}, k = {}, a = {};
      for (const no of [1, 2, 3, 4]) { if (Array.isArray(g.u?.[no])) u[no] = [0, 1, 2, 3, 4].map((i) => say(g.u[no][i], 0, GTAVAN)); if (g.c?.[no] !== undefined) k[no] = Math.max(0, Math.min(2000, +g.c[no] || 0)); }
      for (const [id, n] of Object.entries(g.a ?? {}).slice(0, 60)) if (veri.Item(id) && say(n, 0, 99999)) a[id] = say(n, 0, 99999);
      c.Ek.gm = { s: say(g.s, 0, 4), u, c: k, m: [0, 1, 2, 3, 4].map((i) => say(g.m?.[i], 0, GTAVAN)), a, r: say(g.r, 0, YELKEN.length - 1), b: say(g.b, 0, BAYRAK.length - 1), o: Array.isArray(g.o) ? [say(g.o[0], 0, 4e9), say(g.o[1], 1, 8), say(g.o[2], 1, 4), say(g.o[3], 0, 3)] : null, t: [say(g.t?.[0], 0, 1e7), say(g.t?.[1], 0, 7)], k: say(g.k, 0, 1e10), v: say(g.v, 0, 1e6) };
    }
  } catch {}
  return c;
});
