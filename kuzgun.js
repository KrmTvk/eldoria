// ELDORIA 2.0.0: Kuzgun sınıfı (Drakonia). Karanlık enerjiyle güçlendirilmiş arbalet.
// Görüntüler kuzgun_efekt.js, duruşlar hareket.js, silah ve başlık biçimleri assets/takim/raven içindedir.
// İç kimlik "raven": "kuzgun" adı yoldaş kuşun modelindedir.
import { yontem, V, olay } from "./yenilikler.js";
const { E } = window.eldoria;
const uz = (a, b) => Math.hypot(a.X - b.X, a.Z - b.Z);

/* ---------- Veri ---------- */
const SINIF = {
  id: "raven",
  name: "Kuzgun",
  role: "Uzak saldırı, hızlı atış",
  desc: "Karanlık enerjiyle güçlendirilmiş özel bir arbalet kullanır. Hızlı atışları ve ölümcül isabetleriyle tanınır.",
  model: "raven",
  projectile: "civata",
  hp: 122,
  hpPerLevel: 19.5,
  mp: 72,
  mpPerLevel: 7.2,
  atk: 11.4,
  atkPerLevel: 2.3,
  def: 3.6,
  defPerLevel: 1,
  crit: 0.13,
  range: 10.5,
  interval: 1.02,
  speed: 5.7,
  hitDelay: 0.2,
  starter: "raven_1",
  skills: ["kara_ok", "cifte_atis", "kuzgun_yagmuru"],
  specs: [
    { id: "delici", name: "Zırh Delen", desc: "Saldırı +%8, kritik gücü +%25. Cıvatası zırh tanımaz.", skill: "delici_civata", atk: 0.08, critPower: 0.25 },
    { id: "nisanci", name: "Karanlık Göz", desc: "Kritik +%5, hız +%6, can +%8. Karanlık Nişan'la her vuruşu ölümcüldür.", skill: "karanlik_nisan", crit: 0.05, speed: 0.06, hp: 0.08 },
  ],
};
const yetenek = (o) => ({ cls: "raven", radius: 0, range: 0, status: "", statusDur: 0, statusVal: 0, icon: o.id, ...o });
const YETENEKLER = [
  yetenek({ id: "kara_ok", name: "Kara Ok", level: 1, mp: 10, cooldown: 5, range: 12, power: 2.0, type: "bolt", desc: "Karanlık enerjiyle dolu tek ve güçlü bir atış." }),
  yetenek({ id: "cifte_atis", name: "Çifte Atış", level: 3, mp: 13, cooldown: 7, range: 11.5, power: 1.25, type: "bolt", desc: "Göz açıp kapayıncaya kadar iki cıvata birden yollarsın." }),
  yetenek({ id: "kuzgun_yagmuru", name: "Kuzgun Yağmuru", level: 5, mp: 23, cooldown: 14, range: 11.5, radius: 3.8, power: 1.3, type: "aoe", status: "slow", statusDur: 2.5, statusVal: 0.35, desc: "Göğe yolladığın cıvatalar kuzgun olup hedefin çevresine iner ve yavaşlatır." }),
  yetenek({ id: "delici_civata", name: "Delici Cıvata", level: 10, mp: 26, cooldown: 12, range: 14, power: 2.6, type: "bolt", desc: "Savunmayı aşar: hedefin zırhı neredeyse hiç işe yaramaz. Yolundakileri de deler." }),
  yetenek({ id: "karanlik_nisan", name: "Karanlık Nişan", level: 10, mp: 22, cooldown: 24, power: 0, type: "buff", status: "warcry", statusDur: 9, statusVal: 0.06, desc: "Dokuz saniye boyunca kritik şansın %20, kritik hasarın %60 artar." }),
];
/* İlk altı kademenin silahları; gerisi nitelik.js'te */
const arbalet = (id, name, level, rarity, price, atk, crit, desc) => ({ id, name, type: "weapon", cls: "raven", level, rarity, price, icon: "raven_1", atk, ...(crit ? { crit } : {}), desc });
const ARBALETLER = [
  arbalet("raven_1", "Gece Arbaleti", 1, "common", 12, 3, 0, "Kundağı çizik, kirişi sağlam. Noxar'da her çırağın ilk silahı."),
  arbalet("raven_2", "Kemik Arbalet", 3, "rare", 70, 7, 0.02, "Kolları kemikten. Gerilince inler."),
  arbalet("raven_3", "Kara Tüy", 6, "epic", 210, 13, 0.04, "Kolunda kuzgun tüyleri var; rüzgârda kendiliğinden kabarır."),
  arbalet("raven_4", "Gümüş Gaga", 10, "epic", 620, 22, 0.06, "Ucundaki gümüş kuzgun, hedefini sahibinden önce görür."),
  arbalet("raven_5", "Gecenin Hükmü", 15, "legendary", 1700, 35, 0.09, "Mor bir fısıltıyla kurulur. Attığı cıvata ses çıkarmaz."),
];

const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const ekle = (ad, l) => (metin["Data/" + ad] = JSON.stringify([...JSON.parse(metin["Data/" + ad]), ...l]));
  ekle("classes", [SINIF]);
  ekle("skills", YETENEKLER);
  ekle("items", ARBALETLER);
};

/* ---------- Dünya ---------- */
const sonra = (w, sn, fn) => (w.$bk ??= []).push({ t: w.Time + sn, fn }); // beceri.js işletir
const sag = (w, p) => !p.Dead && w.FindPlayer(p.Id) === p;
const kopya = (s, o) => Object.assign(Object.create(Object.getPrototypeOf(s)), s, o);
/** Bir cıvata daha: bek saniye sonra çıkar, uçar, vurur */
const at = (w, p, s, h, guc, bek, tur = "cifte_atis") => {
  const d = uz(p.Pos, h.Pos) / 24;
  w.Emit(olay({ T: "prj", Src: p.Id, Dst: h.Id, X: p.Pos.X, Z: p.Pos.Z, X2: h.Pos.X, Z2: h.Pos.Z, R: bek, Dur: d, S: tur }));
  w.pending.Add(Object.assign(new E.PendingHit(), { At: w.Time + bek + d, PlayerId: p.Id, TargetId: h.Id, Skill: kopya(s, { Radius: 0 }), Power: guc, Center: h.Pos.$c() }));
};
const yakin = (w, p, yer, r) => {
  const l = [];
  for (const m of w.monsters.a) if (m.Awake && !m.Dead && uz(m.Pos, yer) <= r + m.Def.Radius && w.CanHit(p, m)) l.push(m);
  for (const q of w.players.Values) if (!q.Dead && uz(q.Pos, yer) <= r + 0.42 && w.CanHit(p, q)) l.push(q);
  return l.sort((a, b) => uz(a.Pos, yer) - uz(b.Pos, yer));
};
const YAP = {
  cifte_atis: (w, p, s, h) => at(w, p, s, h, s.Power, 0.4),
  kuzgun_yagmuru(w, p, s, h) {
    const y = h.Pos.$c();
    for (let i = 1; i < 3; i++) sonra(w, 0.12 + i * 0.32, () => sag(w, p) && w.pending.Add(Object.assign(new E.PendingHit(), { At: w.Time + 0.4, PlayerId: p.Id, Skill: kopya(s, { Status: "" }), Power: s.Power * 0.36, Center: y.$c() })));
  },
  delici_civata(w, p, s, h) {
    const a = p.Pos.$c(), b = h.Pos.$c(), u = uz(a, b) || 1, k = kopya(s, { Radius: 0 });
    sonra(w, 0.25 + u / 30, () => {
      if (!sag(w, p)) return;
      for (const m of yakin(w, p, a, u + 3)) {
        const t = ((m.Pos.X - a.X) * (b.X - a.X) + (m.Pos.Z - a.Z) * (b.Z - a.Z)) / (u * u);
        if (m !== h && t > 0 && t < 1 + 3 / u && Math.hypot(a.X + (b.X - a.X) * t - m.Pos.X, a.Z + (b.Z - a.Z) * t - m.Pos.Z) < 1.3) w.Hit(p, m, s.Power * 0.4, k, false);
      }
    });
  },
  karanlik_nisan: (w, p, s) => (p.$nisan = w.Time + s.StatusDur),
  /* Hızlı seri atış: sekiz cıvata; hedef düşerse en yakındakine döner */
  olumcul_firtina(w, p, s, h) {
    for (let i = 1; i < 8; i++) sonra(w, i * 0.19, () => {
      if (!sag(w, p) || p.Stunned) return;
      const t = !h.Dead && uz(h.Pos, p.Pos) < 15 ? h : w.NearestFoe(p, 11);
      if (!t) return;
      w.Face(p, t.Pos);
      p.Play(3, w.Time + 0.3);
      w.Emit(olay({ T: "bcr", S: "olumcul_firtina", Src: p.Id, N: i, X: p.Pos.X, Z: p.Pos.Z, X2: t.Pos.X, Z2: t.Pos.Z }));
      at(w, p, s, t, s.Power * (i === 7 ? 1.7 : 1), 0.06, i === 7 ? "kara_ok" : "cifte_atis");
    });
  },
  kara_kanat: (w, p, s) => (p.$ruzgar = w.Time + s.StatusDur), // Rüzgâr Adımı'yla aynı kural: koşu ve atış hızı (beceri.js)
  golge_oku(w, p, s, h) {
    const a = p.Pos.$c(), b = h.Pos.$c(), u = uz(a, b) || 1, k = kopya(s, { Radius: 0 });
    sonra(w, 0.3 + u / 38, () => {
      if (!sag(w, p)) return;
      for (const m of yakin(w, p, a, u - 1)) {
        const t = ((m.Pos.X - a.X) * (b.X - a.X) + (m.Pos.Z - a.Z) * (b.Z - a.Z)) / (u * u);
        if (m !== h && t > 0 && t < 1 && Math.hypot(a.X + (b.X - a.X) * t - m.Pos.X, a.Z + (b.Z - a.Z) * t - m.Pos.Z) < 1.5) w.Hit(p, m, s.Power * 0.4, k, false);
      }
    });
  },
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
/* Delici Cıvata zırhın beşte dördünü yok sayar; Karanlık Nişan kritiği büyütür */
yontem(E.World, "Hit", function (eski, p, h, n, s, pusu) {
  if (s?.Id === "delici_civata") {
    const z = h instanceof E.Monster ? h.Def.Def * 2.2 : h.Stats.Def * 1.6;
    n *= (60 + z) / (60 + z * 0.2);
  }
  if (!(p.$nisan > this.Time)) return eski(p, h, n, s, pusu);
  const st = p.Stats, a = st.Crit, b = st.CritPower;
  st.Crit = a + 0.2;
  st.CritPower = b + 0.6;
  try {
    eski(p, h, n, s, pusu);
  } finally {
    st.Crit = a;
    st.CritPower = b;
  }
});
void V;
