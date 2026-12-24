// ELDORIA 2.0.0: ana senaryonun 2-6. bölümleri. İki krallığın iki zinciri; her bölgenin kampında bir kişi bekler, yol kıyısında bir sandık durur.
//   Yazılar senaryo_metin.js'te. Kimlik: krallık_b<bölüm><sıra>, örnek ice_b203. Birinci bölüm krallik.js'te (ice_s01-06).
import { TOZ, xpTaban } from "./yenilikler.js";
import { YUMURTA } from "./yasam.js";
import { DIYARLAR } from "./diyar.js";
import { ANA, KISILER } from "./senaryo_metin.js";
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi", PARCA = "efsane_parcasi";

export const HIKAYE_SIRA = DIYARLAR.map((d) => d.id);
export const anaId = (k, b, n) => `${k}_b${b}${String(n).padStart(2, "0")}`;
/** Bölümün bütün görevlerinin kimlikleri, sırayla */
export const bolumGorevleri = (k, b) => (b === 1 ? [1, 2, 3, 4, 5, 6].map((n) => `${k}_s0${n}`) : ANA[k][b].map((_, i) => anaId(k, b, i + 1)));
export const bolumIlerleme = (c, b) => { const l = bolumGorevleri(c.Faction.Id, b); let n = 0; while (n < l.length && c.Completed.Contains(l[n])) n++; return n; };
export const bolumBitti = (c, b) => bolumIlerleme(c, b) >= bolumGorevleri(c.Faction.Id, b).length;
/** Kaç bölüm bitti (0-6) */
export const bitenBolum = (c) => { let b = 0; while (b < 6 && bolumBitti(c, b + 1)) b++; return b; };
/** Zincirin tamamı: [kimlik, bölüm, sıra] */
export const ANA_ZINCIR = Object.fromEntries(["ice", "shadow"].map((k) => [k, [1, 2, 3, 4, 5, 6].flatMap((b) => bolumGorevleri(k, b))]));
/* Sahnesi olan görevler: teslimde konuşma penceresi yerine sahne oynar (senaryo.js) */
export const ANA_SAHNE = {};

/* Kısa adlar: hkm hükümdar, kom sınır komutanı, egt eğitmen; ötekiler zaten kimlik */
const KISA = { hkm: "hukumdar_", kom: "officer_", egt: "trainer_" };
const kimlik = (k, x) => (KISA[x] ? KISA[x] + k : x);
/* Yol kıyısındaki sandıklar: [x, z, yön]. İkincisi yan işler içindir (yan_gorev.js) */
export const SANDIK = { bozkir: [-29, 21, 120], batak: [29, 21, 240], col: [-29, 21, 60], kor: [29, 21, 300], gok: [-29, 21, 150], yayla: [17, 4, 210], kuf: [18, 4, 200], ayaz: [18, 3, 190], gunes: [18, 6, 210] };
export const SANDIK2 = { bozkir: [29, 21, 210], batak: [-29, 21, 60], col: [29, 21, 300], kor: [-29, 21, 60], gok: [29, 21, 210], yayla: [-17, 5, 150], kuf: [-18, 5, 160], ayaz: [-18, 4, 170], gunes: [-18, 6, 150] };
/** Bir sandığı koyar, çevresindeki süsleri kaldırır */
export const sandikKoy = (z, d, id, [x, y, yon]) => {
  z.objects.push({ id, name: "Eski Sandık", model: "chest", x: d.x + x, z: d.z + y, yaw: yon });
  z.props = z.props.filter((p) => Math.hypot(p.x - d.x - x, p.z - d.z - y) > (/grass|flower|fern|mushroom$|rubble|bones/.test(p.m) ? 1.2 : 3.6));
};
/** O seviyede kuşanılabilen takım: [silah, miğfer, zırh, bilezik, eldiven, çizme, kolye, küpe, pantolon, ikinci ekipman] */
export const takim = (sv) => {
  const s = [6, 10, 15, 19, 30, 40, 50, 60, 70, 80, 90], i = Math.max(0, s.findLastIndex((x) => sv >= x));
  const [m, z, y, k] = [["scout_helm", "ruin_plate", "ash_ring", "k04"], ["knight_helm", "knight_plate", "guardian_heart", "k09"], ["dragon_helm", "dragon_plate", "ancient_seal", "k14"], ["gok_migfer", "gok_zirh", "ancient_seal", "k19"]][i] ?? [`k${s[i]}_migfer`, `k${s[i]}_zirh`, `k${s[i]}_yuzuk`, `k${s[i]}`];
  return [`class_weapon_${3 + i}`, m, z, y, ...["eldiven", "cizme", "kolye", "kupe", "pantolon", "ikinci"].map((x) => `${k}_${x}`)];
};

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const kisi = oku("npcs"), asil = kisi.find((n) => n.id === "trainer_fire"), z = oku("zone"), mon = Object.fromEntries(oku("monsters").map((m) => [m.id, m]));
  for (const d of DIYARLAR) {
    const [ad, unvan, model, sozler] = KISILER[d.id], npc = "yol_" + d.id;
    kisi.push({ ...asil, id: npc, name: ad, title: unvan, model, lines: sozler, role: "quest", shop: undefined });
    z.npcs.push({ id: npc, x: d.x + 7.4, z: d.z - 60.9, yaw: 330 });
    /* Genişleyen kampın taşına sıçramış çalı, kaya ve moloz kalkar; görevlinin çevresi açık kalır */
    z.props = z.props.filter((p) => Math.hypot(p.x - d.x - 7.4, p.z - d.z + 60.9) > 1.8 && !(Math.hypot(p.x - d.x, p.z - d.z + 56) < 14.4 && /^(rock|rubble|bones|ribs|skull|big_mushroom|mushroom|bush|fern|crystal|dead_tree|grass|flowers|stump|log|grave)/.test(p.m)));
    sandikKoy(z, d, "sandik_" + d.id, SANDIK[d.id]);
  }
  yaz("npcs", kisi);
  yaz("zone", z);

  /* Ödül: iki adım arasındaki seviyelerin istediği deneyimin beşte ikisi; gerisi av, yan iş ve günlük işlerden */
  const yeni = [];
  for (const k of ["ice", "shadow"]) {
    const l = [2, 3, 4, 5, 6].flatMap((b) => ANA[k][b].map((g, i) => ({ id: anaId(k, b, i + 1), b, g })));
    let parca = 0;
    l.forEach(({ id, b, g: [ad, veren, alan, sv, tur, hedef, adet, etiket, yazi, son, sahne] }, i) => {
      const sonraki = l[i + 1]?.g[3] ?? sv + 1, m = mon[hedef], dunya = m?.boss && DIYARLAR.some((d) => d.dunya && d.dev[0] === hedef), iri = !!m?.boss || !!m?.title;
      let ara = 0;
      for (let s = sv; s < sonraki; s++) ara += xpTaban(s);
      const xp = Math.round(Math.max(xpTaban(sv) * ({ talk: 0.05, open: 0.08 }[tur] ?? (iri ? 0.2 : 0.12)), ara * 0.4));
      const T = takim(sv), items = [];
      if (iri) items.push({ item: T[0] + "~d", n: 1 }, { item: TOZ, n: sv > 22 ? 8 : 4 }, ...(dunya ? [{ item: PARCA, n: { 45: 3, 65: 5, 100: 12 }[m.level] ?? 3 }] : []));
      else if (tur === "talk") items.push({ item: "health_potion", n: 5 }, { item: "mana_potion", n: 3 });
      else items.push({ item: T[[2, 8, 9, 1, 4, 5, 3, 6, 7][parca++ % 9]] + "~n", n: 1 }, tur === "open" ? { item: b % 2 ? KITAP : YUMURTA, n: 1 } : { item: EFSUN, n: 1 });
      if (sahne) ANA_SAHNE[id] = sahne;
      const kapanis = son || [...sahne].reverse().find(([kim]) => kim === "o")[1].replaceAll("{ad}, ", "").replaceAll(", {ad}", "");
      yeni.push({
        id, faction: k, name: ad, giver: kimlik(k, veren), turnin: kimlik(k, alan), minLevel: sv, text: yazi, done: kapanis,
        objective: { type: tur, target: tur === "talk" ? kimlik(k, hedef) : hedef, count: adet, label: etiket },
        rewards: { xp, gold: Math.round((60 + sv * 22) * (iri ? 3 : tur === "talk" ? 0.5 : 1)), ...(/soldier|capture/.test(tur) || dunya ? { honor: 60 } : {}), items }, next: l[i + 1]?.id ?? "",
      });
    });
  }
  yaz("quests", [...yeni, ...oku("quests")]);
};
