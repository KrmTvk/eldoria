// ELDORIA 2.0.0: yan görevler. Her bölgede bekleyen kişi ana hikâyenin dışında da iş verir. Yazılar senaryo_metin.js'te.
// Türler: av (yaratık yen), bul (yenince her seferinde çıkmaz), ac (ikinci sandık), sec (adı olan seçkin yaratık)
import { yontem, TOZ, xpTaban } from "./yenilikler.js";
import { DIYARLAR, yerleri } from "./diyar.js";
import { HIKAYE_SIRA, SANDIK2, sandikKoy, takim } from "./gorev.js";
import { SECKIN, YAN } from "./senaryo_metin.js";
const { E } = window.eldoria;
const EFSUN = "efsun_tasi", KITAP = "beceri_kitabi";
const YENI_YAN = new Set(["kor", "batak", "yayla", "col", "gok"]); // 3.3.0: bu bölgelerin işleri baştan yazıldı, eski kayıttaki bitmiş işlerle karışmasın
export const yanNo = (f, id, n) => `${f}_${YENI_YAN.has(id) ? "y" : "x"}${HIKAYE_SIRA.indexOf(id)}${n}`;
const seckinNo = (id) => "sc_" + id;
/* "bul" görevlerinde yaratık her zaman aradığını taşımaz */
const SANS = new Map();
const BUL_SANS = 0.55;

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const oku = (ad) => JSON.parse(metin["Data/" + ad]), yaz = (ad, x) => (metin["Data/" + ad] = JSON.stringify(x));
  const mon = oku("monsters"), z = oku("zone"), yeni = [];
  for (const d of DIYARLAR) {
    const id = d.id, [ad, kok, sv] = SECKIN[id];
    /* Seçkin: kendi sürüsünün yanında tek başına gezer */
    const a = mon.find((m) => m.id === kok), [x, y] = yerleri(d)[d.canavar.findIndex((c) => c[0] === kok)], k = 1 + (sv - a.level) * 0.03;
    mon.push({ ...a, id: seckinNo(id), name: ad, title: "Seçkin", level: sv, scale: +((a.scale ?? 1) * 1.3).toFixed(2), hp: Math.round(a.hp * 4.6 * k), atk: Math.round(a.atk * 1.3 * k), xp: Math.round(a.xp * 6), gold: [a.gold[0] * 8, a.gold[1] * 9], respawn: 90, aggro: Math.min(7, a.aggro ?? 7), drops: [{ item: TOZ, chance: 0.6, min: 1, max: 2 }, { item: EFSUN, chance: 0.2, min: 1, max: 1 }, ...(a.drops ?? []).filter((o) => /_migfer|_zirh|_helm|_plate|class_weapon/.test(o.item)).map((o) => ({ ...o, chance: Math.min(0.2, o.chance * 7) }))] });
    z.spawns.push({ monster: seckinNo(id), x: d.x + x - 9, z: d.z + y - 5, r: 1.2, count: 1 });
    const l = YAN[id];
    if (l.some((g) => g[0] === "ac")) sandikKoy(z, d, "sandik2_" + id, SANDIK2[id]);
    for (const f of d.k ? [["ice", "shadow"][d.k - 1]] : ["ice", "shadow"])
      l.forEach(([tur, hedef, adet, sv, ad, yazi, son, etiket], i) => {
        const no = yanNo(f, id, i + 1), T = takim(sv), kim = "yol_" + id;
        const objective = { type: tur === "ac" ? "open" : "kill", target: tur === "sec" ? seckinNo(id) : tur === "ac" ? "sandik2_" + id : hedef, count: adet, label: etiket };
        if (tur === "bul") SANS.set(no, BUL_SANS);
        const items = { av: [{ item: T[4 + (i % 6)] + "~n", n: 1 }, { item: TOZ, n: sv > 22 ? 3 : 1 }], bul: [{ item: T[3] + "~n", n: 1 }], ac: [{ item: EFSUN, n: 2 }, { item: KITAP, n: 1 }], sec: [{ item: T[1] + "~d", n: 1 }, { item: EFSUN, n: 1 }] }[tur];
        yeni.push({ id: no, faction: f, name: ad, giver: kim, turnin: kim, minLevel: sv, text: yazi, done: son, objective, rewards: { xp: Math.round(xpTaban(sv) * { av: 0.13, bul: 0.15, ac: 0.08, sec: 0.18 }[tur]), gold: Math.round((70 + sv * 22) * (tur === "sec" ? 2 : 1)), items }, next: i < l.length - 1 ? yanNo(f, id, i + 2) : "" });
      });
  }
  yaz("monsters", mon);
  yaz("zone", z);
  yaz("quests", [...oku("quests"), ...yeni]);
};
/* Aradığı çıkmayan görev bu avı saymaz */
yontem(E.World, "QuestProgress", function (eski, p, tur, hedef) {
  if (tur !== "kill") return eski(p, tur, hedef);
  const tut = [];
  for (const [no, sans] of SANS) {
    const q = p.C.Quests.ContainsKey(no) && this.Data.Quest(no);
    if (q && q.Target === hedef && !this.rng.Chance(sans)) (q.$f = q.Faction), (q.Faction = 99), tut.push(q);
  }
  eski(p, tur, hedef);
  for (const q of tut) q.Faction = q.$f;
});
