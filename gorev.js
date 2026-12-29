// ELDORIA 2.0.0: ana senaryo. İki krallığın iki zinciri; her bölgenin kampında bir kişi bekler, yol kıyısında bir sandık durur.
//   Yazılar senaryo_metin.js'te. Kimlik: krallık_k<bölüm><sıra>, örnek ice_k203. Birinci bölümün ilk altı adımı krallik.js'te (ice_s01-06).
import { TOZ, xpTaban } from "./yenilikler.js";
import { YUMURTA } from "./yasam.js";
import { DIYARLAR, kampi } from "./diyar.js";
import { ANA, KISILER } from "./senaryo_metin.js";
import { BOLUM7 } from "./bolum7.js";
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi", PARCA = "efsane_parcasi";

/* 3.6.0: yedinci bölüm, iki krallığın hikâyesini tek yerde bitirir */
for (const k of ["ice", "shadow"]) ANA[k][7] = BOLUM7[k];
export const BOLUM_SAYI = 7;
export const BOLUMLER = Array.from({ length: BOLUM_SAYI }, (_, i) => i + 1);
export const HIKAYE_SIRA = DIYARLAR.map((d) => d.id);
/* 3.1.0 ve 3.2.0'da iki krallığın bölümleri yeniden yazıldı; bitmiş eski görevlerle (ice_b203) karışmasın diye kimlikleri k'lidir (ice_k203) */
export const anaId = (k, b, n) => `${k}_k${b}${String(n).padStart(2, "0")}`;
/* Birinci bölümün ilk altı adımı krallik.js'te; devamı varsa numarası yediden sürer */
const ilkNo = (b) => (b === 1 ? 7 : 1);
/** Bölümün bütün görevlerinin kimlikleri, sırayla */
export const bolumGorevleri = (k, b) => [...(b === 1 ? [1, 2, 3, 4, 5, 6].map((n) => `${k}_s0${n}`) : []), ...(ANA[k][b] ?? []).map((_, i) => anaId(k, b, i + ilkNo(b)))];
export const bolumIlerleme = (c, b) => { const l = bolumGorevleri(c.Faction.Id, b); let n = 0; while (n < l.length && c.Completed.Contains(l[n])) n++; return n; };
export const bolumBitti = (c, b) => bolumIlerleme(c, b) >= bolumGorevleri(c.Faction.Id, b).length;
/** Kaç bölüm bitti (0-7) */
export const bitenBolum = (c) => { let b = 0; while (b < BOLUM_SAYI && bolumBitti(c, b + 1)) b++; return b; };
/** Zincirin tamamı: [kimlik, bölüm, sıra] */
export const ANA_ZINCIR = Object.fromEntries(["ice", "shadow"].map((k) => [k, BOLUMLER.flatMap((b) => bolumGorevleri(k, b))]));
/* Sahnesi olan görevler: teslimde konuşma penceresi yerine sahne oynar (senaryo.js) */
export const ANA_SAHNE = {};

/* Kısa adlar: hkm hükümdar, kom sınır komutanı, egt eğitmen; ötekiler zaten kimlik */
const KISA = { hkm: "hukumdar_", kom: "officer_", egt: "trainer_" };
const kimlik = (k, x) => (KISA[x] ? KISA[x] + k : x);
/* Yol kıyısındaki sandıklar: [x, z, yön]. İkincisi yan işler içindir (yan_gorev.js) */
export const SANDIK = { bozkir: [-27, 35.6, 180], gumus: [87.4, 1, 270], buz: [38.6, -13, 270], tac: [8.6, 12, 270], harabe: [80, -17, 270], batak: [62.9, -46.7, 319], col: [-69, -44.7, 39], kor: [-60.4, -48.3, 34], gok: [90.4, 4.2, 272], yayla: [60.7, -46, 321], ayaz: [-12.6, -37, 60], kuf: [-61.1, 13.4, 108], gunes: [-17.1, -1.2, 218], kanli: [-72.8, 12.6, 277], lanet: [10.5, 31.4, 254], kizil: [4.1, 42.9, 273], taht: [-6.8, 44.1, 90] };
export const SANDIK2 = { bozkir: [-3.6, -50, 90], gumus: [-85, 14, 90], buz: [-60.6, -33.4, 45], tac: [-60.6, 44, 140], harabe: [-83, 14, 90], batak: [-79.8, 77.3, 111], col: [83.3, 75.5, 243], kor: [80.9, 74.2, 249], gok: [-89.8, 12.9, 99], yayla: [-81, 72.1, 111], ayaz: [19.6, 51, 270], kuf: [-16.7, -75.1, 31], gunes: [73.1, 23.6, 294], kanli: [-53.1, 14.7, 176], lanet: [-78.8, 19.5, 275], kizil: [79.1, 2.6, 93], taht: [69.1, -44.3, 314] };
/** Bir sandığı koyar, çevresindeki süsleri kaldırır */
export const sandikKoy = (z, d, id, [x, y, yon]) => {
  z.objects.push({ id, name: "Eski Sandık", model: "chest", x: d.x + x, z: d.z + y, yaw: yon });
  z.props = z.props.filter((p) => Math.hypot(p.x - d.x - x, p.z - d.z - y) > (/grass|flower|fern|mushroom$|rubble|bones/.test(p.m) ? 1.2 : 3.6));
};
/** O seviyede kuşanılabilen takım: [silah, miğfer, zırh, bilezik, eldiven, çizme, kolye, küpe, pantolon, ikinci ekipman] */
export const takim = (sv) => {
  const s = [6, 10, 15, 19, 30, 40, 50, 60, 70, 80, 90], i = Math.max(0, s.findLastIndex((x) => sv >= x));
  const [m, z, y, k] = [["scout_helm", "ruin_plate", "ash_ring", "k04"], ["knight_helm", "knight_plate", "guardian_heart", "k09"], ["dragon_helm", "dragon_plate", "ancient_seal", "k14"], ["gok_migfer", "gok_zirh", "ancient_seal", "k19"]][i] ?? [`k${s[i]}_migfer`, `k${s[i]}_zirh`, `k${s[i]}_yuzuk`, `k${s[i]}`];
  return [`class_weapon_${3 + i}`, m, z, y, ...["eldiven", "cizme", "kolye", "kupe", "pantolon", "ikinci", "halka"].map((x) => `${k}_${x}`)];
};

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const kisi = oku("npcs"), asil = kisi.find((n) => n.id === "trainer_fire"), z = oku("zone"), mon = Object.fromEntries(oku("monsters").map((m) => [m.id, m]));
  for (const d of DIYARLAR) {
    const [ad, unvan, model, sozler] = KISILER[d.id], npc = "yol_" + d.id, K = kampi(d);
    kisi.push({ ...asil, id: npc, name: ad, title: unvan, model, lines: sozler, role: "quest", shop: undefined });
    z.npcs.push({ id: npc, x: d.x + 7.4, z: d.z + K.z - 4.9, yaw: 330 });
    /* Genişleyen kampın taşına sıçramış çalı, kaya ve moloz kalkar; görevlinin çevresi açık kalır */
    z.props = z.props.filter((p) => Math.hypot(p.x - d.x - 7.4, p.z - d.z - K.z + 4.9) > 1.8 && !(Math.hypot(p.x - d.x, p.z - d.z - K.z) < 14.4 && /^(rock|rubble|bones|ribs|skull|big_mushroom|mushroom|bush|fern|crystal|dead_tree|grass|flowers|stump|log|grave)/.test(p.m)));
    sandikKoy(z, d, "sandik_" + d.id, SANDIK[d.id]);
  }
  yaz("npcs", kisi);
  yaz("zone", z);

  /* Ödül: iki adım arasındaki seviyelerin istediği deneyimin beşte ikisi; gerisi av, yan iş ve günlük işlerden */
  const yeni = [];
  for (const k of ["ice", "shadow"]) {
    const l = BOLUMLER.flatMap((b) => (ANA[k][b] ?? []).map((g, i) => ({ id: anaId(k, b, i + ilkNo(b)), b, g })));
    let parca = 0;
    l.forEach(({ id, b, g: [ad, veren, alan, sv, tur, hedef, adet, etiket, yazi, son, sahne] }, i) => {
      const sonraki = l[i + 1]?.g[3] ?? sv + 1, m = mon[hedef], dunya = m?.boss && DIYARLAR.some((d) => d.dunya && d.dev[0] === hedef), iri = !!m?.boss || !!m?.title || tur === "zindan";
      let ara = 0;
      for (let s = sv; s < sonraki; s++) ara += xpTaban(s);
      const xp = Math.round(Math.max(xpTaban(sv) * ({ talk: 0.05, open: 0.08 }[tur] ?? (iri ? 0.2 : 0.12)), ara * 0.4));
      const T = takim(sv), items = [];
      if (iri) items.push({ item: T[0] + "~d", n: 1 }, { item: TOZ, n: sv > 22 ? 8 : 4 }, ...(tur === "zindan" ? [{ item: PARCA, n: 20 }, { item: "kalp_kristali", n: 6 }] : dunya ? [{ item: PARCA, n: { 45: 3, 65: 5, 100: 12 }[m.level] ?? 3 }] : m?.boss && b > 3 && b < 7 ? [{ item: PARCA, n: [3, 5, 12][b - 4] }] : []));
      else if (tur === "talk") items.push({ item: "health_potion", n: 5 }, { item: "mana_potion", n: 3 });
      else items.push({ item: T[[2, 8, 9, 1, 4, 5, 3, 6, 7, 10][parca++ % 10]] + "~n", n: 1 }, tur === "open" ? { item: b % 2 ? KITAP : YUMURTA, n: 1 } : { item: EFSUN, n: 1 });
      if (sahne) ANA_SAHNE[id] = sahne;
      const kapanis = son || [...sahne].reverse().find(([kim]) => kim === "o")[1].replaceAll("{ad}, ", "").replaceAll(", {ad}", "");
      yeni.push({
        id, faction: k, name: ad, giver: kimlik(k, veren), turnin: kimlik(k, alan), minLevel: sv, text: yazi, done: kapanis,
        objective: { type: tur, target: tur === "talk" ? kimlik(k, hedef) : hedef, count: adet, label: etiket },
        rewards: { xp, gold: Math.round((60 + sv * 22) * (iri ? 3 : tur === "talk" ? 0.5 : 1)), ...(/soldier|capture/.test(tur) || m?.boss ? { honor: 60 } : {}), items }, next: l[i + 1]?.id ?? "",
      });
    });
  }
  yaz("quests", [...yeni, ...oku("quests")]);
};
