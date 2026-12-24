// ELDORIA 1.19.0: 20, 35, 50 ve 65. seviyede açılan yetenekler (sınıf başına dört). Dört yuvaya hangi yeteneğin geçeceğini oyuncu seçer.
import { yontem, sar, olay, V, Text, Btn, Box, Icon, KOMUT, EK_YET, yetYuva, tam, oyun } from "./yenilikler.js";
import { PENCERE } from "./yasam.js";
import { KITAP, kitapGerek, kitapSans, RUTBE } from "./gelisim.js";
import { diyar } from "./diyar.js";
import { FX } from "./efekt.js";
const { U, E } = window.eldoria;
const W = E.World.prototype;
const uz = (a, b) => Math.hypot(a.X - b.X, a.Z - b.Z);

/* ---------- Yetenekler ---------- */
export const YENI_SV = [20, 35, 50, 65];
/* id, ad, öz, bekleme, tür, güç, {öteki alanlar}, kendiliğinden geçeceği yuva, açıklama */
const L = {
  warrior: [
    ["yer_yaran", "Yer Yaran", 24, 13, "nova", 1.9, { radius: 5.2, status: "stun", statusDur: 1.2 }, 0, "Kılıcını yere saplarsın. Toprak yarılır, çevrendekiler sersemler; ardından gelen sarsıntı bir kez daha vurur."],
    ["sancak_andi", "Sancak Andı", 28, 30, "buff", 0, { status: "warcry", statusDur: 12, statusVal: 0.34, shield: 0.2 }, 2, "12 saniye boyunca daha sert vurur, daha zor yaralanırsın. Canının %15'i yerine gelir, üstüne kalkan iner."],
    ["kirk_hucum", "Kırk Hücum", 28, 14, "blink", 2.7, { range: 12, radius: 3.4, status: "stun", statusDur: 1 }, 1, "Kırk adımlık yolu tek nefeste aşıp düşmanın içine dalar, çarptıklarını sersemletirsin."],
    ["celik_firtina", "Çelik Fırtına", 42, 28, "nova", 1, { radius: 4.6, leech: 0.05 }, 0, "Kılıcınla iki saniye boyunca dönersin. Dönerken yürüyebilirsin; yanına gelen her dönüşte yaralanır."],
  ],
  ninja: [
    ["bicak_dansi", "Bıçak Dansı", 22, 11, "nova", 0.75, { radius: 3.9 }, 1, "Hançerlerin çevrende dört kez döner. Son dönüş en ağırıdır."],
    ["golge_ikizi", "Gölge İkizi", 30, 34, "summon", 0, { statusDur: 14, summon: "yt_ikiz" }, 2, "Gölgen yerden kalkar ve 14 saniye yanında dövüşür."],
    ["akrep_ignesi", "Akrep İğnesi", 26, 13, "bolt", 1.6, { range: 11, status: "poison", statusDur: 8, statusVal: 0.62 }, 1, "Uzağa saplanan zehirli iğne. Zehri sekiz saniye işler, hedef yavaşlar."],
    ["bin_kesik", "Bin Kesik", 40, 26, "blink", 0.95, { range: 10 }, 0, "Hedefin arkasına süzülür, göz açıp kapayana dek dokuz kez kesersin. O sırada sana vurmak çok zordur."],
  ],
  shaman: [
    ["yildirim_totemi", "Yıldırım Totemi", 30, 21, "nova", 0.7, { radius: 4 }, 2, "Yere diktiğin totem on saniye boyunca en yakın üç düşmana yıldırım salar."],
    ["tas_ata", "Taş Ata", 34, 36, "summon", 0, { statusDur: 26, summon: "yt_tasata", shield: 0.15 }, 0, "Dağın atası uyanır, 26 saniye yanında dövüşür. Üstüne taştan bir kalkan bırakır."],
    ["yasam_agaci", "Yaşam Ağacı", 40, 27, "regen", 4.4, { radius: 9, statusDur: 10, shield: 0.1 }, 1, "Bir ağaç filizlenir. Sen ve yanındakiler on saniye boyunca iyileşir."],
    ["gogun_ofkesi", "Göğün Öfkesi", 44, 26, "aoe", 1.5, { range: 11, radius: 3.4, status: "stun", statusDur: 0.8, delay: 0.35 }, 2, "Gök açılır; hedefin çevresine art arda sekiz yıldırım düşer."],
  ],
  mage: [
    ["simsek_zinciri", "Şimşek Zinciri", 20, 8, "strike", 2.2, { range: 10.5 }, 0, "Şimşek hedefe çarpar, sonra yakındaki dört düşmana daha atlar."],
    ["buz_hapsi", "Buz Hapsi", 30, 17, "aoe", 1.7, { range: 10.5, radius: 3.8, status: "stun", statusDur: 2.4, delay: 0.45 }, 1, "Hedefin çevresi bir anda donar. İçinde kalanlar kıpırdayamaz."],
    ["yildiz_yagmuru", "Yıldız Yağmuru", 40, 18, "aoe", 0.85, { range: 11, radius: 2.6, status: "burn", statusDur: 4, statusVal: 0.2, delay: 0.45 }, 2, "Gökten dokuz yıldız iner, düştükleri yeri yakar."],
    ["kara_delik", "Kara Delik", 52, 28, "aoe", 0.5, { range: 11, radius: 6, delay: 0.5 }, 1, "Düşmanları ortasına çeken bir karanlık açar. Sonra içine çöküp patlar."],
  ],
  archer: [
    ["catal_ok", "Çatal Ok", 18, 8, "bolt", 2, { range: 12.5 }, 0, "Tek çekişte beş ok. Her biri ayrı bir düşmana gider; düşman azsa hedefe saplanır."],
    ["ruzgar_adimi", "Rüzgâr Adımı", 26, 27, "buff", 0, { status: "evade", statusDur: 10, statusVal: 0.25 }, 1, "On saniye daha hızlı koşar, daha çabuk ok atar, daha zor vurulursun."],
    ["sahin_dalisi", "Şahin Dalışı", 34, 16, "aoe", 3.6, { range: 13, radius: 4.2, status: "stun", statusDur: 1.4, delay: 0.85 }, 2, "Çağırdığın şahin gökten dalar. İndiği yerdekiler yaralanır ve sersemler."],
    ["ejder_oku", "Ejder Oku", 48, 26, "bolt", 5.4, { range: 15, radius: 3.6, status: "burn", statusDur: 5, statusVal: 0.35 }, 0, "Ejder ateşi yüklü tek ok. Yolundakileri deler, vardığı yerde patlar."],
  ],
  yalaz: [
    ["magma_yumrugu", "Magma Yumruğu", 22, 10, "strike", 2.4, { range: 3.2, radius: 3.2, status: "burn", statusDur: 5, statusVal: 0.28 }, 0, "Yeri yumruklarsın, çatlaktan magma fışkırır. Yanındakiler yanar."],
    ["kor_zirhi", "Kor Zırhı", 30, 30, "buff", 0, { status: "warcry", statusDur: 10, statusVal: 0.16, shield: 0.26 }, 1, "On saniye boyunca üstünde kor yanar: darbeleri emer, sana yaklaşanı yakar."],
    ["volkan", "Volkan", 40, 18, "aoe", 1, { range: 9, radius: 4.6, status: "burn", statusDur: 4, statusVal: 0.22, delay: 0.6 }, 2, "Hedefin altında bir yanardağ ağzı açılır, üç saniye boyunca püskürür."],
    ["kor_devi", "Kor Devi", 50, 42, "summon", 0, { statusDur: 22, summon: "yt_kordevi" }, 1, "Yer yarılır, içinden kordan bir dev çıkar. 22 saniye senin için dövüşür."],
  ],
};
const HEPSI = {}, YUVASI = {};
for (const s in L) {
  EK_YET[s] = L[s].map((y) => y[0]);
  L[s].forEach((y, i) => { HEPSI[y[0]] = { sinif: s, no: i }; YUVASI[y[0]] = y[7]; });
}
/* Çağrılanlar: sahibinin gücüyle vurur, bekleme ve vuruş payı burada */
const PAY = { yt_ikiz: 0.75, yt_ikiz_k: 0.75, yt_tasata: 0.95, yt_kordevi: 1.55 };
const cagri = (id, name, model, o) => ({ id, name, model, level: 10, hp: 500, atk: 28, def: 9, xp: 0, gold: [0, 0], speed: 7.4, aggro: 6, leash: 22, behavior: "pet", range: 2.2, interval: 1.1, windup: 0.28, radius: 0.45, respawn: 18, scale: 0.96, boss: false, drops: [], ...o });
const CAGRI = [
  cagri("yt_ikiz", "Gölge İkizi", "ninja", { tint: [0.34, 0.24, 0.62] }),
  cagri("yt_ikiz_k", "Gölge İkizi", "ninja_k", { tint: [0.34, 0.24, 0.62] }),
  cagri("yt_tasata", "Taş Ata", "guardian", { scale: 0.62, range: 2.9, interval: 1.7, windup: 0.5, radius: 0.8, speed: 6.6, tint: [0.75, 1.2, 0.95] }),
  cagri("yt_kordevi", "Kor Devi", "guardian", { scale: 0.86, range: 3.4, interval: 1.6, windup: 0.5, radius: 1, speed: 6.6, tint: [2.1, 0.62, 0.22] }),
];
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const ekle = (ad, l) => (metin["Data/" + ad] = JSON.stringify([...JSON.parse(metin["Data/" + ad]), ...l]));
  ekle("skills", Object.keys(L).flatMap((s) => L[s].map(([id, name, mp, cooldown, type, power, o, , desc], i) => ({ id, cls: s, name, level: YENI_SV[i], mp, cooldown, range: 0, radius: 0, power, type, status: "", statusDur: 0, statusVal: 0, icon: id, desc, ...o }))));
  ekle("monsters", CAGRI);
};

/* ---------- Yuvalar ---------- */
/* 0-2 sınıf, 3 uzmanlık, 4 sancak gücü, 5-8 yeni yetenekler. Dışarıdan 100+sıra ile yuvaya bakmadan sorulur. */
yontem(E.Character, "SkillAt", function (eski, veri, i) {
  return eski(veri, i >= 100 ? i - 100 : i < 4 ? yetYuva(this)[i] : i);
});
sar(E.Character, "UnlockLevel", (eski, i, s) => (i === 4 ? 2 : s ? s.Level : eski(i, s)));
export const ogrendi = (c, veri, j) => (j === 3 && !c.Spec ? false : c.Level >= (c.SkillAt(veri, 100 + j)?.Level ?? 99));
sar(E.Character, "FromJson", (eski, veri, j) => {
  const c = eski(veri, j);
  try {
    const o = JSON.parse(j.$get$String("ek").ToString()), y = Array.isArray(o.yb) ? o.yb.map((x) => tam(x, 0, 8)) : null;
    if (c && y?.length === 4 && new Set(y).size === 4 && !y.includes(4)) (c.Ek.yb = y), o.yo === 1 && (c.Ek.yo = 1);
  } catch {}
  return c;
});
/* Oyuncu kendi eliyle dizmediyse açılan yetenek eskisinin yerine kendiliğinden geçer */
const yerlestir = (c) => {
  if (c.Ek.yb && !c.Ek.yo) return false;
  const l = [0, 1, 2, 3];
  EK_YET[c.Class.Id]?.forEach((id, k) => c.Level >= YENI_SV[k] && (l[YUVASI[id]] = 5 + k));
  if (yetYuva(c).join() === l.join()) return false;
  c.Ek.yb = l;
  c.Ek.yo = 1;
  return true;
};
yontem(E.World, "AddPlayer", function (eski, c) {
  /* Eski kayıt: seviyesi çoktan yetenler ilk girişte haber alır */
  const yeni = !c.Ek.yb && c.Level >= YENI_SV[0] && yerlestir(c), p = eski(c);
  if (yeni) p.$yetHaber = this.Time + 6;
  return p;
});
yontem(E.World, "GainXp", function (eski, p, n) {
  const once = p.C.Level;
  eski(p, n);
  if (p.C.Level === once) return;
  EK_YET[p.C.Class.Id]?.forEach((id, k) => {
    if (once >= YENI_SV[k] || p.C.Level < YENI_SV[k]) return;
    const yerinde = p.C.SkillAt(this.Data, YUVASI[id])?.Name, oldu = yerlestir(p.C), ad = this.Data.Skills.get_Item(id).Name;
    this.Toast(p, oldu ? `Yeni yetenek: ${ad}. ${yerinde} yerine geçti` : `Yeni yetenek: ${ad}. Menü, Beceriler'den yuvaya koy`, 1);
    p.Touch();
  });
});
/** N: yuva (0-3), Id: yetenek sırası (0-3, 5-8) */
KOMUT.yuv = function (p, k) {
  const c = p.C, i = tam(k.N, 0, 3), j = tam(k.Id, 0, 8), s = j === 4 ? null : c.SkillAt(this.Data, 100 + j);
  if (!s || !ogrendi(c, this.Data, j)) return this.Fail(p, "Bu yetenek henüz açılmadı.");
  if (this.Time < p.CombatUntil) return this.Fail(p, "Savaşta yetenek değiştirilmez.");
  const l = [...yetYuva(c)], o = l.indexOf(j), sg = (p.$yetSogu ??= new Map());
  if (o === i) return;
  l.forEach((x, n) => sg.set(x, p.SkillReady[n]));
  if (o >= 0) l[o] = l[i];
  l[i] = j;
  c.Ek.yb = l;
  delete c.Ek.yo;
  l.forEach((x, n) => (p.SkillReady[n] = Math.max(sg.get(x) ?? 0, o < 0 && n === i ? this.Time + 2 : 0)));
  E.World.ClearIntent(p);
  p.Touch();
};

/* ---------- Dünya: yeteneklerin yaptığı ---------- */
const kopya = (s, o) => Object.assign(Object.create(Object.getPrototypeOf(s)), s, o);
const sonra = (w, sn, fn) => (w.$bk ??= []).push({ t: w.Time + sn, fn });
yontem(E.World, "ResolvePending", function (eski) {
  const l = this.$bk;
  if (l?.length) for (let i = 0; i < l.length; i++) if (this.Time >= l[i].t) l.splice(i--, 1)[0].fn();
  eski();
});
const sag = (w, p) => !p.Dead && w.FindPlayer(p.Id) === p;
/** Alan vuruşu: görüntüsü "imp" olayıyla gelir */
const alan = (w, p, s, sn, guc, yer, r, o = {}) => sonra(w, sn, () => {
  if (!sag(w, p)) return;
  const c = typeof yer === "function" ? yer() : yer;
  w.pending.Add(Object.assign(new E.PendingHit(), { At: w.Time, PlayerId: p.Id, Skill: kopya(s, { Radius: r, Status: "", ...o }), Power: guc, Center: c.$c() }));
});
const dusmanlar = (w, p, yer, r) => {
  const l = [];
  for (const m of w.monsters.a) if (m.Awake && !m.Dead && uz(m.Pos, yer) <= r + m.Def.Radius && w.CanHit(p, m)) l.push(m);
  for (const q of w.players.Values) if (!q.Dead && uz(q.Pos, yer) <= r + 0.42 && w.CanHit(p, q)) l.push(q);
  return l.sort((a, b) => uz(a.Pos, yer) - uz(b.Pos, yer));
};
const goster = (w, p, s, n, a, b, o = {}) => w.Emit(olay({ T: "bcr", S: s.Id, Src: p.Id, N: n, X: a.X, Z: a.Z, X2: b?.X ?? a.X, Z2: b?.Z ?? a.Z, ...o }));
const YAP = {
  yer_yaran: (w, p, s) => { const y = p.Pos.$c(); alan(w, p, s, 0.95, s.Power * 0.45, y, s.Radius * 1.2, { Id: "yer_yaran2" }); },
  sancak_andi: (w, p) => w.HealPlayer(p, Math.trunc(p.MaxHp * 0.15)),
  celik_firtina: (w, p, s) => { for (let i = 1; i < 8; i++) alan(w, p, s, 0.25 + i * 0.27, s.Power, () => p.Pos, s.Radius), i % 3 === 0 && sonra(w, i * 0.27, () => sag(w, p) && (p.Play(3, w.Time + 0.5), goster(w, p, s, i, p.Pos))); },
  bicak_dansi: (w, p, s) => { for (let i = 1; i < 4; i++) alan(w, p, s, 0.25 + i * 0.2, s.Power * (i === 3 ? 1.7 : 1), () => p.Pos, s.Radius); },
  akrep_ignesi: (w, p, s, h) => sonra(w, 0.3 + uz(p.Pos, h.Pos) / 19, () => !h.Dead && sag(w, p) && w.AddStatus(h, 1, 4, 0.4, p.Id, false)),
  bin_kesik(w, p, s, h) {
    w.AddStatus(p, 4, 1.5, 0.75, p.Id, false);
    const k = kopya(s, { Radius: 0 });
    for (let i = 1; i < 9; i++) sonra(w, 0.12 + i * 0.13, () => {
      if (!sag(w, p)) return;
      const t = !h.Dead ? h : w.NearestFoe(p, 6);
      if (!t || uz(t.Pos, p.Pos) > 7) return;
      w.Face(p, t.Pos);
      if (i % 3 === 1) p.Play(2, w.Time + 0.4);
      goster(w, p, s, i, t.Pos);
      w.Hit(p, t, s.Power * (i === 8 ? 1.6 : 1), k, false);
    });
  },
  yildirim_totemi(w, p, s) {
    const y = w.Zone.Resolve(E.Vec2.op_Addition(p.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(p.Yaw), 1.7)), 0.5), k = kopya(s, { Radius: 0 });
    goster(w, p, s, 0, y, null, { Dur: 10 });
    for (let i = 0; i < 9; i++) sonra(w, 0.9 + i * 1.08, () => {
      if (!sag(w, p)) return;
      for (const m of dusmanlar(w, p, y, 8.5).slice(0, 3)) goster(w, p, s, 1, y, m.Pos), w.Hit(p, m, s.Power * 0.9, k, false);
    });
  },
  gogun_ofkesi(w, p, s, h) {
    const y = h.Pos.$c();
    for (let i = 0; i < 7; i++) alan(w, p, s, 0.6 + i * 0.23, s.Power * 0.66, () => { const l = dusmanlar(w, p, y, 5.4), a = w.rng.Range(0, 6.283), r = w.rng.Range(1, 4.6); return l.length ? l[i % l.length].Pos : V(y.X + Math.cos(a) * r, y.Z + Math.sin(a) * r); }, 2.6);
  },
  simsek_zinciri(w, p, s, h) {
    const vuran = new Set([h.Id]), k = kopya(s, { Radius: 0 });
    let son = h.Pos.$c();
    goster(w, p, s, 0, p.Pos, h.Pos);
    for (let i = 1; i < 5; i++) sonra(w, 0.25 + i * 0.1, () => {
      if (!sag(w, p)) return;
      const m = dusmanlar(w, p, son, 7.5).find((x) => !vuran.has(x.Id));
      if (!m) return;
      vuran.add(m.Id);
      goster(w, p, s, i, son, m.Pos);
      son = m.Pos.$c();
      w.Hit(p, m, s.Power * 0.82 ** i, k, false);
    });
  },
  yildiz_yagmuru(w, p, s, h) {
    const y = h.Pos.$c();
    goster(w, p, s, 1, y);
    for (let i = 0; i < 8; i++) {
      const t = 0.7 + i * 0.24;
      let q = y;
      sonra(w, t - 0.38, () => { const l = dusmanlar(w, p, y, 5), a = w.rng.Range(0, 6.283), r = w.rng.Range(0.6, 4.2); q = i % 2 && l.length ? l[(i >> 1) % l.length].Pos.$c() : V(y.X + Math.cos(a) * r, y.Z + Math.sin(a) * r); goster(w, p, s, 1, q); });
      alan(w, p, s, t, s.Power * 0.9, () => q, 2.6, { Status: "burn" });
    }
  },
  kara_delik(w, p, s, h) {
    const y = h.Pos.$c(), r = s.Radius;
    for (let i = 0; i < 24; i++) sonra(w, 0.5 + i * 0.1, () => {
      for (const m of dusmanlar(w, p, y, r + 1)) {
        if (!(m instanceof E.Monster) || m.Def.Boss || m.Def.Speed <= 0) continue;
        const u = uz(m.Pos, y);
        if (u > 0.9) m.Pos = w.Zone.Resolve(V(m.Pos.X + ((y.X - m.Pos.X) / u) * 0.34, m.Pos.Z + ((y.Z - m.Pos.Z) / u) * 0.34), m.Def.Radius);
      }
    });
    const k = kopya(s, { Radius: 0 });
    for (let i = 1; i < 5; i++) sonra(w, 0.5 + i * 0.5, () => { if (sag(w, p)) for (const m of dusmanlar(w, p, y, r)) w.Hit(p, m, s.Power, k, false); });
    alan(w, p, s, 2.95, s.Power * 6, y, r, { Id: "kara_delik2", Status: "stun", StatusDur: 0.8 });
  },
  catal_ok(w, p, s, h) {
    const l = dusmanlar(w, p, h.Pos, 8.5).filter((m) => m !== h && uz(m.Pos, p.Pos) < 14).slice(0, 4), k = kopya(s, { Radius: 0 });
    const at = (m, guc, bek) => {
      const d = uz(p.Pos, m.Pos) / 19;
      w.Emit(olay({ T: "prj", Src: p.Id, Dst: m.Id, X: p.Pos.X, Z: p.Pos.Z, X2: m.Pos.X, Z2: m.Pos.Z, R: 0.25 + bek, Dur: d, S: "piercing_arrow" }));
      w.pending.Add(Object.assign(new E.PendingHit(), { At: w.Time + 0.25 + bek + d, PlayerId: p.Id, TargetId: m.Id, Skill: k, Power: guc, Center: m.Pos.$c() }));
    };
    l.forEach((m, i) => at(m, s.Power * 0.8, 0.02 * i));
    for (let i = l.length; i < 4; i++) at(h, s.Power * 0.2, 0.05 + 0.05 * i);
  },
  ruzgar_adimi: (w, p, s) => (p.$ruzgar = w.Time + s.StatusDur),
  ejder_oku(w, p, s, h) {
    const a = p.Pos.$c(), b = h.Pos.$c(), u = uz(a, b) || 1, k = kopya(s, { Radius: 0 });
    sonra(w, 0.3 + u / 38, () => {
      if (!sag(w, p)) return;
      for (const m of dusmanlar(w, p, a, u - 1)) {
        const t = ((m.Pos.X - a.X) * (b.X - a.X) + (m.Pos.Z - a.Z) * (b.Z - a.Z)) / (u * u);
        if (m !== h && t > 0 && t < 1 && Math.hypot(a.X + (b.X - a.X) * t - m.Pos.X, a.Z + (b.Z - a.Z) * t - m.Pos.Z) < 1.5) w.Hit(p, m, s.Power * 0.4, k, false);
      }
    });
  },
  kor_zirhi(w, p, s) {
    const k = kopya(s, { Radius: 0, Status: "burn", StatusDur: 2, StatusVal: 0.12, Shield: 0 });
    for (let i = 1; i <= 10; i++) sonra(w, i, () => {
      if (!sag(w, p)) return;
      const l = dusmanlar(w, p, p.Pos, 3.7);
      goster(w, p, s, 1, p.Pos);
      for (const m of l) w.Hit(p, m, 0.36, k, false);
    });
  },
  volkan(w, p, s, h) {
    const y = h.Pos.$c();
    for (let i = 0; i < 6; i++) alan(w, p, s, 1 + i * 0.42, s.Power * 0.85, () => { const l = dusmanlar(w, p, y, 4.4), a = i * 2.4; return l.length && i % 2 ? l[(i >> 1) % l.length].Pos : V(y.X + Math.cos(a) * 1.9, y.Z + Math.sin(a) * 1.9); }, 3.2, { Id: "volkan2", Status: "burn" });
  },
  kor_devi: (w, p, s) => alan(w, p, s, 0.35, 2.6, p.Pos.$c(), 5),
};
yontem(E.World, "UseSkill", function (eski, p, i, h) {
  const s = p.C.SkillAt(this.Data, i), once = p.SkillReady[i];
  eski(p, i, h);
  if (s && !s.NeedsTarget && p.SkillReady[i] !== once) YAP[s.Id]?.(this, p, s);
});
yontem(E.World, "CastAt", function (eski, p, i, s, h) {
  const once = p.SkillReady[i];
  eski(p, i, s, h);
  if (p.SkillReady[i] !== once) YAP[s.Id]?.(this, p, s, h);
});
/* Çağırma: yeni çağrılan yalnız kendi eşini gönderir (Kurt Ruhu ile Taş Ata yan yana durabilir) */
yontem(E.World, "Summon", function (eski, p, s) {
  if (s.Summon === "yt_ikiz" && p.C.Ek.c) s = kopya(s, { Summon: "yt_ikiz_k" });
  const l = [];
  for (const m of this.monsters.a) if (m.Owner === p.Id && m.Def.Id !== s.Summon) l.push([m, m.ExpireAt]);
  eski(p, s);
  for (const [m, t] of l) m.ExpireAt = t;
});
yontem(E.World, "StepPet", function (eski, m) {
  this.$pay = PAY[m.Def.Id] ?? 0;
  try {
    eski(m);
  } finally {
    this.$pay = 0;
  }
});
yontem(E.World, "Hit", function (eski, p, h, n, s, x) {
  const pay = this.$pay;
  this.$pay = 0;
  eski(p, h, pay && !s ? pay : n, s, x);
});
/* Rüzgâr Adımı: koşu ve ok hızı */
{
  const hiz = Object.getOwnPropertyDescriptor(E.Player.prototype, "Speed").get;
  Object.defineProperty(E.Player.prototype, "Speed", { configurable: true, get() { return hiz.call(this) * (this.$ruzgar && !this.Binek && this.$ruzgar > (oyun()?.Session?.World?.Time ?? 0) ? 1.28 : 1); } });
}
yontem(E.World, "BasicAttack", function (eski, p, h) {
  eski(p, h);
  if (p.$ruzgar > this.Time) p.AttackReady = this.Time + (p.AttackReady - this.Time) * 0.7;
});

/* ---------- OTO: dört yuvanın dördünü de kullanır, güçlü olandan başlar ---------- */
W.AutoSkill = function (p, h) {
  if (p.Stunned || this.Time < p.AttackReady || this.Time < p.AutoSkillAt) return false;
  const c = p.C, u = uz(h.Pos, p.Pos) - h.Radius, dolu = h.Hp > h.MaxHp * 0.5, patron = !!h.Def?.Boss;
  const l = [];
  for (let i = 0; i < 4; i++) {
    const s = c.SkillAt(this.Data, i);
    if (s && c.Level >= E.Character.UnlockLevel(i, s) && this.Time >= p.SkillReady[i] && p.Mp >= s.Mp + p.MaxMp * 0.12) l.push([i, s]);
  }
  l.sort((a, b) => b[1].Level - a[1].Level || b[0] - a[0]);
  for (const [i, s] of l) {
    const can = p.Hp / p.MaxHp;
    if (s.Type === "heal" ? can > 0.6 : s.Type === "regen" ? can > 0.7 : s.Type === "summon" ? u > 8 || (!dolu && !patron) || this.monsters.a.some((m) => m.Owner === p.Id && m.Def.Id.startsWith(s.Summon) && m.ExpireAt > this.Time + 2) : s.Type === "buff" ? u > 6 || (!dolu && !patron) : s.Type === "nova" ? u > s.Radius * 0.7 : u > s.Range) continue;
    p.AutoSkillAt = this.Time + 2.2;
    this.UseSkill(p, i, h.Id);
    return true;
  }
  return false;
};

/* ---------- Ekran ---------- */
yontem(E.Hud, "Refresh", function (eski, s, ...a) {
  const k = yetYuva(s.Self).join();
  if (this.$yuvaK !== k) (this.$yuvaK = k), (this.skillKey = null); // simgeleri yeniden koy
  eski(s, ...a);
});
yontem(E.World, "StepPlayer", function (eski, p) {
  eski(p);
  if (p.$yetHaber && this.Time > p.$yetHaber) (p.$yetHaber = 0), this.Toast(p, "Yeni yeteneklerin yuvalarına yerleşti. Menü, Beceriler'den değiştirebilirsin", 1);
});
const S = { yuva: 0 };
PENCERE.beceri = function () {
  const s = this.s, c = s.Self, veri = s.Data, n = c.CountOf(KITAP), y = yetYuva(c);
  this.title.text = "Beceriler";
  this.note.text = n + " kitap";
  const ust = document.createElement("div");
  ust.className = "yt-yuva";
  y.forEach((j, i) => {
    const q = c.SkillAt(veri, 100 + j), b = document.createElement("button");
    b.type = "button";
    b.className = "yt-kutu" + (S.yuva === i ? " on" : "") + (q ? "" : " bos");
    b.append(Icon(q?.Icon ?? "lock", "yt-ikon").el, Object.assign(document.createElement("span"), { textContent: q?.Name ?? "Uzmanlık" }));
    b.addEventListener("click", () => ((S.yuva = i), this.Go("beceri")));
    ust.append(b);
  });
  this.body.el.append(ust);
  this.body.Add(Text("Önce yukarıdan yuvayı, sonra aşağıdan yeteneği seç. Beceri Kitabı okudukça yetenek güçlenir: her basamak %4 daha sert, %1,5 daha çabuk.", "text muted"));
  const satir = (j) => {
    const q = c.SkillAt(veri, 100 + j);
    if (!q) return void this.Satir("lock", "Uzmanlık yeteneği", "10. seviyede uzmanlığını seçince açılır", Text("", "text"));
    const r = c.Ek.bc?.[j] ?? 0, acik = j === 4 ? c.Level >= 2 : ogrendi(c, veri, j), g = kitapGerek(r), sans = Math.round(kitapSans(r, c.Ek.bs?.[j] ?? 0) * 100), yer = j === 4 ? -1 : y.indexOf(j);
    const kap = document.createElement("div");
    kap.className = "yt-satir" + (acik ? "" : " kapali");
    const ic = document.createElement("div");
    ic.className = "yt-ic";
    const ad = Object.assign(document.createElement("b"), { textContent: q.Name });
    if (r) ad.append(Object.assign(document.createElement("i"), { textContent: RUTBE(r) }));
    ic.append(ad, Object.assign(document.createElement("span"), { textContent: q.Desc }), Object.assign(document.createElement("small"), { textContent: acik ? `${q.Mp ? q.Mp + " öz · " : ""}${q.Cooldown.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} sn` : `${j === 4 ? 2 : q.Level}. seviyede açılır` }));
    kap.append(Icon(q.Icon, "yt-ikon").el, ic);
    if (acik) {
      const d = document.createElement("div");
      d.className = "yt-dugme";
      if (j !== 4) {
        const b = Btn(yer === S.yuva ? "Seçili" : yer >= 0 ? `${yer + 1}. yuvada` : "Koy", "btn small" + (yer < 0 ? " primary" : ""), () => { s.Request("yuv", j, S.yuva, ""); setTimeout(() => this.Kind === "beceri" && this.Go("beceri"), 120); });
        b.SetEnabled(yer !== S.yuva);
        d.append(b.el);
      }
      if (r < 10) {
        const b = Btn(`Oku (${g})`, "btn small" + (n >= g ? " primary" : ""), () => s.Request("kit", 0, j, ""));
        b.SetEnabled(n >= g);
        b.el.title = `Tutma şansı %${sans}`;
        d.append(b.el);
      }
      kap.append(d);
    }
    this.body.el.append(kap);
  };
  this.body.Add(Text("Sınıf yetenekleri", "section"));
  for (const j of [0, 1, 2, 3]) satir(j);
  this.body.Add(Text("Usta yetenekleri", "section"));
  for (const j of [5, 6, 7, 8]) satir(j);
  this.body.Add(Text("Sancak gücü", "section"));
  satir(4);
  this.foot.Add(Btn("Menü", "btn", () => this.Go("menu")));
};
/* Karakter penceresinden de açılır */
yontem(E.Panels, "CharacterPage", function (eski) {
  eski();
  const b = [...this.body.el.children].find((x) => x.classList.contains("section") && x.textContent === "Yetenekler");
  b?.after(Btn("Yetenekleri düzenle", "btn small yt-duzen", () => this.Go("beceri")).el);
});
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.yt-yuva{display:flex;gap:7px;margin:2px 0 10px}
.yt-kutu{flex:1 1 0;min-width:0;padding:7px 2px 6px;border:0;border-radius:2px;background:linear-gradient(#2c2125,#150f12);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #6b4b2caa;display:flex;flex-direction:column;align-items:center;gap:5px;color:#e9d9b6}
.yt-kutu.on{background:linear-gradient(#4a3413,#22150a);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #ffd977}
.yt-kutu span{font:13.5px/15px 'AlegreyaSans-Medium',sans-serif;text-align:center;overflow-wrap:anywhere;min-height:30px;display:flex;align-items:center}
.yt-kutu .yt-ikon{width:54px;height:54px}
.yt-ikon{flex:0 0 46px;width:46px;height:46px;border-radius:50%;background-position:center;background-size:contain;background-repeat:no-repeat;box-shadow:0 0 0 1px #000,0 0 0 2px #8a6a3a}
.yt-satir{display:flex;align-items:center;gap:10px;padding:8px 7px;margin:0 0 6px;border-radius:2px;background:linear-gradient(#2a2023,#171114);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 2px #5b422688}
.yt-satir.kapali{opacity:.55}
.yt-ic{flex:1 1 auto;min-width:0}
.yt-ic b{display:block;font:15.5px/18px 'AlegreyaSans-ExtraBold',sans-serif;color:#ffe6b8}
.yt-ic b i{margin-left:7px;font:12.5px/18px 'AlegreyaSans-ExtraBold',sans-serif;color:#9ad0ff;font-style:normal}
.yt-ic span{display:block;font:13px/15.5px 'AlegreyaSans-Medium',sans-serif;color:#cdbfa4;margin-top:1px}
.yt-ic small{display:block;font:13px/15px 'AlegreyaSans-Medium',sans-serif;color:#a99570;margin-top:2px}
.yt-dugme{flex:0 0 auto;display:flex;flex-direction:column;gap:5px;align-items:stretch}
.yt-dugme .btn{margin:0!important;min-width:74px}
.yt-duzen{align-self:flex-start;margin:0 0 7px!important}` }));
export { HEPSI as YETENEK_YENI, uz as uzaklik, diyar as yer };
