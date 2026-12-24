// ELDORIA 0.6.0: Kor Kulesi zindanı ve efendisi Azgar (modeli "yalaz").
// Modeller (yalaz, kule_*) assets/pack3.json içinde; simgeler assets/manifest.json içinde.
import { yontem, V, Text, Btn, Box, KOMUT, ETKINLIK, BOLUMLER, DUZLUK, TOZ, xpTaban } from "./yenilikler.js";
const { U, E } = window.eldoria;

/* ---------- Kulenin eşyaları ---------- */
const ESYALAR = [
  { id: "ember_crown", name: "Kor Tacı", type: "helm", level: 18, rarity: "ancient", price: 3000, icon: "helm", def: 21, hp: 150, atk: 5, crit: 0.03, desc: "Kor Kulesi'nin beşinci katında saklı." },
  { id: "ember_plate", name: "Kor Lordu Zırhı", type: "armor", level: 18, rarity: "ancient", price: 3600, icon: "armor", def: 37, hp: 260, atk: 6, desc: "Azgar'ın sırtından çıktı. Hâlâ ılık." },
];

/* ---------- Kor Kulesi verisi ---------- */
const KULE = { x: 82, z: -102, r: 12.4 };
const KULE_SEVIYE = 12;
DUZLUK.push(KULE);
globalThis.$doku?.cimsiz.push([KULE.x, KULE.z, 15.6]); // kule zemininde ot bitmesin
const KATLAR = [
  { ad: "Ağların Eşiği", patron: ["spider_queen"], yan: ["crystal_spider", "crystal_spider", "night_spider"] },
  { ad: "Taş Nöbeti", patron: ["ruin_guardian"], yan: ["stone_golem", "stone_golem"] },
  { ad: "Kemik Divanı", patron: ["bone_king"], yan: ["bone_archer", "bone_archer", "bone_knight"] },
  { ad: "Kara Taş Dehlizi", patron: ["obsidian_golem", "obsidian_golem"], yan: ["magma_golem", "magma_golem", "ember_goblin"], can: 2.6 },
  { ad: "Lordun Gölgesi", patron: ["ember_shade"], yan: ["ember_goblin", "ember_goblin", "ember_goblin"] },
  { ad: "İki Taç", patron: ["bone_king", "spider_queen"], yan: ["bone_archer"], can: 0.62 },
  { ad: "Uyanan Duvarlar", patron: ["ruin_guardian", "ruin_guardian"], yan: ["obsidian_golem"], can: 0.66 },
  { ad: "Kül Alayı", patron: ["ember_shade", "ember_shade"], yan: ["magma_golem", "magma_golem"], can: 0.7 },
  { ad: "Vorath'ın Yuvası", patron: ["ash_dragon"], yan: ["ember_goblin", "ember_goblin"] },
  { ad: "Azgar'ın Tahtı", patron: ["ember_lord"], yan: ["ember_shade"] },
];
/* Kule yedi kat değil, altı kez onar kattır: her turda bekçiler yeniden dirilir ve on iki seviye güçlenir */
export const TUR_SV = [12, 24, 36, 48, 60, 72];
const ROMA = ["I", "II", "III", "IV", "V", "VI"];
const rekor = (c, t) => (t ? (c.Ek.kt?.[t - 1] ?? 0) : (c.Ek.k ?? 0));
const turAcik = (c, t) => c.Level >= TUR_SV[t] && (t === 0 || rekor(c, t - 1) >= 10);
const turParca = (t, no) => (t ? `k${30 + (t - 1) * 10}_${["eldiven", "migfer", "cizme", "zirh"][no]}~d` : ["k14_eldiven~n", "ember_crown~d", "k14_cizme~n", "ember_plate~d"][no]);
const lord = (o) => ({ level: 18, def: 20, speed: 3.9, aggro: 12, leash: 26, behavior: "boss", range: 3.6, interval: 2.3, windup: 1.0, radius: 1.0, respawn: 600, model: "yalaz", onHit: "burn", boss: true, ...o });
const PATRONLAR = [
  lord({ id: "ember_shade", name: "Lordun Gölgesi", level: 15, hp: 3000, atk: 44, xp: 1150, gold: [90, 180], scale: 1.35, tint: [0.7, 0.62, 0.8], drops: [{ item: TOZ, chance: 1, min: 1, max: 1 }] }),
  lord({ id: "ember_lord", name: "Kor Lordu Azgar", hp: 6400, atk: 56, xp: 3800, gold: [300, 600], scale: 1.75, title: "Kulenin Efendisi", drops: [{ item: TOZ, chance: 1, min: 3, max: 5 }, { item: "ember_plate", chance: 0.1, min: 1, max: 1 }] }),
];

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const degis = (ad, fn) => (metin["Data/" + ad] = JSON.stringify(fn(JSON.parse(metin["Data/" + ad]))));
  degis("items", (l) => [...l, ...ESYALAR]);
  degis("monsters", (l) => [...l, ...PATRONLAR]);
  degis("zone", (z) => {
    const { x, z: y } = KULE;
    z.regions.unshift({ name: "Kor Kulesi", x, z: y, r: 18 });
    z.props = z.props.filter((p) => Math.hypot(p.x - x, p.z - y) > 19.5);
    const koy = (m, aci, uzak, r = 0, s = 1) => z.props.push({ m, x: +(x + Math.sin((aci * Math.PI) / 180) * uzak).toFixed(2), z: +(y + Math.cos((aci * Math.PI) / 180) * uzak).toFixed(2), r, s });
    koy("kule_zemin", 0, 0);
    for (let i = 0; i < 16; i++) koy("kule_duvar", i * 22.5, 15.4, i * 22.5 + 180);
    for (let i = 0; i < 8; i++) koy("kule_sutun", i * 45 + 22.5, 13.4);
    koy("kule_taht", 0, 12.6, 180);
    Object.assign(z.colliders, { kule_duvar: { t: "b", a: 3.1, b: 0.65 }, kule_sutun: { t: "c", a: 0.95, b: 0 }, kule_taht: { t: "b", a: 2.1, b: 1.5 } });
    z.solid.push("kule_duvar");
    return z;
  });
};

/* ---------- Kule kuralları ---------- */
KOMUT.kule = function (p, k) {
  if (p.C.Level < KULE_SEVIYE) return this.Fail(p, `Kor Kulesi ${KULE_SEVIYE}. seviyede açılır.`);
  const t = Math.min(5, Math.max(0, Math.trunc(+k.S) || 0));
  if (!turAcik(p.C, t)) return this.Fail(p, `Bu tur ${TUR_SV[t]}. seviyede açılır.`);
  const kat = Math.min(10, Math.max(1, Math.trunc(k.N) || 1), rekor(p.C, t) + 1);
  p.$kule = t;
  this.EtkinligeGir(p, "kule", kat - 1);
};
ETKINLIK.kule = {
  no: 1,
  alan: KULE,
  yazi: {
    dalga: (n) => Math.min(10, n) + ". kat",
    basla: (n) => [KATLAR[n - 1].ad, n + ". kat"],
    gecti: (n, ilk) => [n + ". kat temizlendi", n === 10 ? "Kor Lordu Azgar düştü" : ilk ? "İlk geçiş ödülün verildi" : "Merdivenler açılıyor"],
    son: (n, kazandi) => (kazandi ? ["Kor Kulesi düştü", "Artık közü sen tutuyorsun"] : ["Kule seni geri itti", n ? n + ". kata kadar çıktın" : "Bir dahaki sefere"]),
  },
  kur(burada, s) {
    const kat = KATLAR[s.dalga - 1];
    s.basamak ??= burada[0].$kule ?? 0; // kulenin kaçıncı turu (s.tur etkinliğin adıdır)
    const seviye = TUR_SV[s.basamak] - 1 + s.dalga;
    const kalabalik = 1 + 0.4 * (burada.length - 1);
    kat.patron.forEach((id, i) =>
      this.EtkinlikDusmani(this.Data.Monster(id), { seviye, can: 0.6 * (kat.can ?? 1) * kalabalik, hasar: 0.85, xp: 0.3, aci: kat.patron.length > 1 ? 35 - i * 70 : 0, uzak: 6 }),
    );
    kat.yan.forEach((id, i) => this.EtkinlikDusmani(this.Data.Monster(id), { seviye, can: 0.7 * kalabalik, hasar: 0.8, aci: 110 + i * 70, uzak: 8.5 }));
    return true;
  },
  gecti(burada, s) {
    const n = s.dalga;
    s.rekor = new Set();
    for (const p of burada) {
      const c = p.C;
      const t = s.basamak ?? 0, ilk = n > rekor(c, t);
      if (ilk) {
        if (t) (c.Ek.kt ??= [0, 0, 0, 0, 0])[t - 1] = n;
        else c.Ek.k = n;
        s.rekor.add(p.Id);
      }
      this.Dinlendir(p, 0.5, 0.7);
      const esya = ilk ? [[TOZ, 2 + t + Math.ceil(n / 2)]] : n >= 4 ? [[TOZ, 1 + Math.floor(t / 2)]] : [];
      const no = [3, 5, 7, 10].indexOf(n);
      if (ilk && no >= 0) esya.push([turParca(t, no), 1]);
      const L = c.Level;
      const xp = xpTaban(L) * (ilk ? 0.09 : 0.03);
      this.Odullendir(p, { altin: Math.round((ilk ? 120 * n : 25 * n) * (1 + t * 1.3)), xp: Math.round(xp), seref: ilk ? 10 * n : 0, esya });
      this.LoncaKazan?.(p, ilk ? 60 : 12);
    }
    return n < 10;
  },
  bitti(s, kazanildi) {
    if (!kazanildi) return;
    for (const id of s.kimler) {
      const p = this.FindPlayer(id);
      if (p && !p.Dead) this.EvineGonder(p);
    }
  },
};
sarEk();
/** Ek alanına kule rekorunu kat (k). */
function sarEk() {
  const eski = E.Character.FromJson;
  E.Character.FromJson = function (veri, j) {
    const c = eski.call(this, veri, j);
    if (c) {
      c.Ek.k = Math.min(10, Math.max(0, j.$get$String("ek").$get$String("k").Int(0)));
      const t = [0, 1, 2, 3, 4].map((i) => Math.min(10, Math.max(0, j.$get$String("ek").$get$String("kt").$get$Int32(i).Int(0))));
      if (t.some(Boolean)) c.Ek.kt = t;
    }
    return c;
  };
}

BOLUMLER.push(function (c, suren) {
  this.body.Add(Text("Kor Kulesi", "section"));
  this.body.Add(Text("On kat, on bekçi. Tepede Kor Lordu Azgar oturur. Onu yenince kule baştan, daha güçlü bekçilerle açılır. İlk geçişte 3, 5, 7 ve 10. katlar destansı parça verir.", "text"));
  if (c.Level < KULE_SEVIYE) return void this.body.Add(Text(KULE_SEVIYE + ". seviyede açılır.", "text gold"));
  let tur = this.$kuleTur ?? TUR_SV.reduce((a, _, t) => (turAcik(c, t) ? t : a), 0);
  if (!turAcik(c, tur)) tur = 0;
  const turlar = Box("katlar turlar", []);
  TUR_SV.forEach((sv, t) => {
    const b = Btn(`${ROMA[t]} · Sv ${sv}`, "kat tur" + (t === tur ? " siradaki" : rekor(c, t) >= 10 ? " gecti" : ""), () => ((this.$kuleTur = t), this.Rebuild()));
    b.SetEnabled(turAcik(c, t));
    turlar.Add(b);
  });
  this.body.Add(turlar);
  const en = rekor(c, tur);
  const sira = Box("katlar", []);
  KATLAR.forEach((k, i) => {
    const b = Btn(String(i + 1), "kat" + (i < en ? " gecti" : i === en ? " siradaki" : ""), () => {
      this.s.Request("kule", 0, i + 1, String(tur));
      this.Close();
    });
    b.SetEnabled(i <= en && !suren);
    sira.Add(b);
  });
  this.body.Add(sira);
  this.body.Add(Text(en >= 10 ? `${ROMA[tur]}. turu baştan sona geçtin. ${tur < 5 ? `Sıradaki tur ${TUR_SV[tur + 1]}. seviyede açılır.` : "Kulede senden yukarısı yok."}` : `Sıradaki: ${en + 1}. kat, ${KATLAR[en].ad}. Girmek için kata dokun.`, "text muted"));
});

/* ---------- Görünüm ---------- */
const KOR = () => new U.Color(1, 0.5, 0.16);
const sinifi = (r, id) => {
  const g = r.Views.a.find((x) => x.Snap.Id === id);
  if (!g) return "";
  return g.Snap.Kind === 0 ? r.session.Data.Classes.a[g.Snap.Def].Id : g.Snap.Kind === 1 ? r.session.Data.Monsters.a[g.Snap.Def].Model : "";
};
yontem(E.WorldRenderer, "Handle", function (eski, o) {
  if (o.T === "swg" && sinifi(this, o.Src) === "yalaz") {
    const v = this.Find(o.Src);
    if (v) this.fx.Slash(U.Vector3.op_Addition(U.Vector3.op_Addition(v.transform.position, new U.Vector3(0, 1.15, 0)), v.transform.forward), v.transform.eulerAngles.y, new U.Color(1, 0.46, 0.14, 0.95), 2.9);
    this.sound.Play("swing", 0.7, E.Vec2.Distance(V(o.X, o.Z), this.session.SelfPos), 0.8);
    return;
  }
  eski(o);
});
/* Azgar'ın elinden köz dökülür. */
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  for (const g of this.Views.a) {
    if (g.Snap.Kind > 1 || g.Snap.Anim === 7 || Math.random() > dt * 9) continue;
    const v = this.Find(g.Snap.Id);
    if (v?.name !== "yalaz") continue;
    const el = (v.$sagEl ??= v.gameObject.$o.getObjectByName("propR"))?.matrixWorld.elements;
    if (!el) continue;
    const k = v.scale * (0.2 + Math.random() * 0.9);
    this.fx.Rise(new U.Vector3(-(el[12] + el[4] * k), el[13] + el[5] * k, el[14] + el[6] * k), KOR(), 0.2 * v.scale, 0.8, 0.6);
  }
});

/* Kulede hava kararır, sis kora döner. */
yontem(E.Atmosphere, "Tick", function (eski, yer, zemin, fx, odak, dt) {
  eski(yer, zemin, fx, odak, dt);
  const d = Math.hypot(yer.X - KULE.x, yer.Z - KULE.z);
  const hedef = d < KULE.r + 5 ? 1 : 0;
  this.$kule = (this.$kule ?? 0) + (hedef - (this.$kule ?? 0)) * (1 - Math.exp(-2.2 * dt));
  const k = this.$kule;
  if (k < 0.01) return;
  const R = U.RenderSettings;
  const kar = (a, r, g, b) => U.Color.Lerp(a, new U.Color(r, g, b), k);
  R.fogColor = kar(R.fogColor, 0.2, 0.06, 0.05);
  R.fogStartDistance += (12 - R.fogStartDistance) * k;
  R.fogEndDistance += (75 - R.fogEndDistance) * k;
  R.ambientSkyColor = kar(R.ambientSkyColor, 0.78, 0.5, 0.5);
  R.ambientEquatorColor = kar(R.ambientEquatorColor, 0.8, 0.44, 0.34);
  R.ambientGroundColor = kar(R.ambientGroundColor, 0.95, 0.42, 0.2);
  if (this.sun) this.sun.color = kar(this.sun.color, 1, 0.62, 0.48);
  if (Math.random() < dt * 22) {
    const a = Math.random() * 6.283;
    const r = Math.sqrt(Math.random()) * 14;
    fx.Drift(new U.Vector3(KULE.x + Math.cos(a) * r, 0.1, KULE.z + Math.sin(a) * r), new U.Vector3(0, 0.8 + Math.random(), 0), new U.Color(1, 0.45, 0.14, 0.9), 0.07 + Math.random() * 0.08, 3, true);
  }
});
const not_ = E.Hud.RegionNote;
E.Hud.RegionNote = (veri, ad) => (ad === "Kor Kulesi" ? "On kat, on bekçi" : not_(veri, ad));
