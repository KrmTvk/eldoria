// ELDORIA 1.12.0: yapay zekâ dövüşçüler. Grup yoldaşları, kuşatma ve köprübaşı askerleri aynı akılla dövüşür.
//   m.$er = { o: kadro kaydı, s: sınıf ayarı, lider: oyuncu no ya da 0, ev: beklediği yer, gor: görüş uzaklığı, emir, sira }
import { sar, yontem, V, olay, olc } from "./yenilikler.js";
import { ADLAR, SINIF_SIRA, sinifNo, sancakNo, kadro, yzIsik } from "./oyuncular.js";
import { isikVer } from "./nostalji.js";
import { PALET } from "./diyar.js";
const { U, E, assets } = window.eldoria;
const W = E.World.prototype;
export const uz = (a, b) => Math.hypot(a.X - b.X, a.Z - b.Z);

/* Menzil, vuruş arası, kurulum, hız, can, savunma, vuruş katı ve sınıfına özgü yetenek */
export const ER = {
  warrior: { r: 2.2, ara: 1.35, kur: 0.3, hiz: 5.6, can: 1.5, sav: 1.35, vur: 1, on: true, yt: "whirlwind", tur: "nova", R: 3.6, guc: 0.9, rol: "Ön saf", yazi: "Düşmanı üstüne çeker" },
  zihin: { r: 2.6, ara: 1.5, kur: 0.36, hiz: 5.4, can: 1.35, sav: 1.25, vur: 1.05, on: true, yt: "yer_yaran", tur: "nova", R: 4, guc: 1, rol: "Ön saf", yazi: "Alanı ezer, düşmanı yavaşlatır" },
  ninja: { r: 2.1, ara: 0.95, kur: 0.2, hiz: 6.3, can: 0.95, sav: 0.9, vur: 0.85, yt: "venom_blade", tur: "vurus", guc: 2.1, rol: "Yakın dövüşçü", yazi: "Tek hedefe sert vurur" },
  shaman: { r: 8, ara: 1.6, kur: 0.4, hiz: 5.4, can: 1, sav: 0.95, vur: 0.8, ok: "simsek_oku", yt: "healing_wave", tur: "sifa", guc: 0.14, rol: "Şifacı", yazi: "Grubu iyileştirir" },
  mage: { r: 9, ara: 1.6, kur: 0.45, hiz: 5.4, can: 0.85, sav: 0.8, vur: 1.15, ok: "kara_alev", yt: "alev_cemberi", tur: "alan", R: 3.8, guc: 1.1, rol: "Kara büyücü", yazi: "Alanı ateşe verir" },
  archer: { r: 10, ara: 1.25, kur: 0.32, hiz: 5.7, can: 0.95, sav: 0.9, vur: 0.95, ok: "arrow", yt: "arrow_rain", tur: "alan", R: 3.8, guc: 0.95, rol: "Uzak dövüşçü", yazi: "Uzaktan durmadan vurur" },
  rune: { r: 2.4, ara: 1.2, kur: 0.28, hiz: 5.7, can: 1.2, sav: 1.05, vur: 1, on: true, yt: "ruh_emen", tur: "nova", R: 3.6, guc: 1, rol: "Büyülü kılıç", yazi: "Yakından vurur, savunma kırar" },
  ejder: { r: 8.5, ara: 1.45, kur: 0.4, hiz: 5.5, can: 1.05, sav: 1, vur: 0.95, ok: "ejder_alevi", yt: "ejder_pencesi", tur: "alan", R: 3.6, guc: 1, rol: "Ejder çağıran", yazi: "Alev üfler, pençe indirir" },
  raven: { r: 9.8, ara: 1.1, kur: 0.26, hiz: 5.8, can: 0.95, sav: 0.9, vur: 0.85, ok: "civata", yt: "kuzgun_yagmuru", tur: "alan", R: 3.8, guc: 0.95, rol: "Nişancı", yazi: "Hızlı atar, kritik vurur" },
};

/* ---------- Veri: 62 yapay zekâ oyuncunun her biri için bir dövüşçü ---------- */
const onceki = window.eldoria.hazirla;
window.eldoria.hazirla = (metin) => {
  onceki(metin);
  const s = SINIF_SIRA, l = JSON.parse(metin["Data/monsters"]);
  ADLAR.forEach(([ad, kadin], i) => {
    const c = s[sinifNo(i)], k = kadin && assets.models[c + "_k"] ? "_k" : "", a = ER[c];
    l.push({ id: "er_" + i, name: ad, model: c + k, level: 10, hp: 500, atk: 28, def: 9, xp: 0, gold: [0, 0], speed: a.hiz, aggro: 0, leash: 60, behavior: "pet", range: a.r, interval: a.ara, windup: a.kur, radius: 0.45, respawn: 1e9, scale: 1, boss: false, drops: [] });
    PALET.set("er_" + i, ["fire", "ice", "shadow"][sancakNo(i)]);
  });
  metin["Data/monsters"] = JSON.stringify(l);
};

/** Seviyeye göre ham değerler: 20'den sonra oyuncuyla aynı oranda büyür */
export const erGuc = (sv) => { const b = Math.min(20, sv), q = olc(sv); return { can: (180 + 52 * b) * q, vur: (7 + 1.55 * b) * q, sav: (4 + 0.9 * b) * (1 + Math.max(0, sv - 20) / 200) }; };

/* ---------- Kur ---------- */
/** o: kadro kaydı. taraf: sancak no (savaşta karşı taraf başka bir sayı olmalı). */
W.ErKoy = function (o, { yer, taraf, sv, lider = 0, can = 1, vur = 1, xp = 0, ev = null, gor = 14, sira = 0, yaw = 0, boy = 1, sinama = false, patron = false }) {
  const asil = this.Data.Monster("er_" + o.no), s = ER[o.sinif.Id], q = erGuc(sv);
  const d = Object.assign(Object.create(Object.getPrototypeOf(asil)), asil, {
    Level: sv, Hp: Math.round(q.can * s.can * can), Def: Math.round(q.sav * s.sav), Atk: Math.round(q.vur * s.vur * vur),
    Faction: taraf, Behavior: 4, Xp: xp, Boss: patron, Scale: boy, Drops: [], OnHit: "",
  });
  const m = this.AddMonster(d, Object.assign(new E.SpawnGroup(), { MonsterId: asil.Id, Center: yer, Radius: 0.1, Count: 1 }));
  this.PlaceMonster(m);
  m.Yaw = yaw;
  m.Sinama = sinama;
  m.$er = { o, s, lider, ev: ev ?? m.Pos.$c(), gor, sira, emir: 0 };
  m.$yt = this.Time + 2 + this.rng.Range(0, 4);
  if (lider) {
    m.Owner = lider;
    m.OwnerSide = taraf;
    m.ExpireAt = 1e12;
  }
  this.Emit(olay({ T: "smn", Src: m.Id, Dst: m.Id, X: m.Pos.X, Z: m.Pos.Z }));
  return m;
};

/* ---------- Kim kime vurur ---------- */
const ayakta = (m) => !m.Dead && !m.$yatar && m.State !== 5;
W.ErDusman = function (m, h) {
  if (!h || h === m || h.Side === m.Side) return false;
  if (h instanceof E.Player) return !m.$er.lider && !h.Dead && !h.Has(7) && this.Time >= h.SafeUntil;
  return ayakta(h) && !(h.Def.Atk <= 0 && !h.$hedef && !h.Sinama);
};
/** m'nin h'ye verdiği hasar. Lideri varsa lider vurmuş sayılır: deneyim ve ganimet ona gider. */
W.ErVur = function (m, h, guc) {
  if (!this.ErDusman(m, h)) return;
  const l = m.$er?.lider ? this.FindPlayer(m.$er.lider) : null;
  if (l) return this.Hit(l, h, 0.32 * m.$er.s.vur * guc, null, false);
  if (h instanceof E.Player) return this.DamagePlayer(h, m, guc * (m.$er?.oy ?? 1));
  this.ErYara(h, m, guc);
};
/* Oyuncudan darbe yiyen dövüşçü de yaralı sayılır, dövüşürken canı kendiliğinden dolmaz */
yontem(E.World, "DamageMonster", function (eski, p, m, n, i) {
  if (m.$er) m.$yara = this.Time;
  return eski(p, m, n, i);
});
/** Yapay zekâ dövüşçü ya da bir hedef, başka bir yaratıktan hasar alır. */
W.ErYara = function (h, m, guc) {
  if (!ayakta(h)) return;
  const n = Math.min(h.Hp, Math.max(1, Math.round((m.Def.Atk * guc * (m.$er && h.$er ? 1.7 * (m.$er.ic ?? 1) : 1) * this.rng.Range(0.9, 1.1) * 60) / (60 + h.Def.Def * 1.9))));
  h.Hp -= n;
  h.$yara = this.Time;
  this.Emit(olay({ T: "dmg", Src: m.Id, Dst: h.Id, N: n, Flag: 2, X: h.Pos.X, Z: h.Pos.Z }));
  if (h.Hp > 0) return;
  if (h.$er?.lider) {
    h.Hp = 1;
    h.$yatar = this.Time + 14;
    h.Target = 0;
    h.State = 1;
    h.Statuses.Clear();
    h.Play(7, h.$yatar);
    this.Emit(olay({ T: "grp", S: "dustu", N: h.$er.o.no, X: h.Pos.X, Z: h.Pos.Z, OnlyFor: h.$er.lider }));
  } else this.KillMonster(h);
};

/* Süresi biten dövüşçü (gruptan çıkan, savaşı biten) dünyadan ayrılır */
yontem(E.World, "StepWar", function (eski) {
  eski();
  this.monsters.RemoveAll((m) => {
    if (!m.$er || this.Time < m.ExpireAt) return false;
    this.monsterById.Remove(m.Id);
    return true;
  });
});
/* Uzaktaki yaratıklar uyur, dövüşçüler hep uyanıktır */
yontem(E.World, "WakeMonsters", function (eski) {
  eski();
  for (const m of this.monsters.a) if (m.$er) m.Awake = true;
});
/* ---------- Akıl ---------- */
yontem(E.World, "StepMonster", function (eski, m) {
  if (!m.$er) return eski(m);
  if (m.State === 6) return;
  this.StepStatuses(m);
  if (m.Dead) return;
  if (m.Has(0)) return void (m.Anim = 6);
  this.ErAdim(m);
});
W.ErHedef = function (m, l) {
  const e = m.$er;
  if (l) {
    if (e.emir === 2) return null;
    const ic = !!this.sinama, grup = l.Grup ?? [];
    const sana = this.NearestMonster(e.s.on || ic ? m.Pos : l.Pos, ic ? 17 : 13, (i) => this.ErDusman(m, i) && uz(i.Pos, l.Pos) < 19 && ((ic && i.Sinama && !i.$uyur) || i.Target === l.Id || grup.some((g) => g.m === i.Target && i.Target)));
    const onun = e.emir === 1 ? null : this.Target(l, l.Target);
    const vurusur = this.Time < l.CombatUntil || l.IntentTarget !== 0 || l.AutoHunt;
    return onun && vurusur && uz(onun.Pos, l.Pos) < 20 ? (e.s.on && sana && this.rng.Chance(0.5) ? sana : onun) : sana;
  }
  const av = e.av ? this.FindPlayer(e.av) : null; // ödül avcısı yalnız bir kişinin peşindedir
  if (av && this.ErDusman(m, av) && uz(av.Pos, m.Pos) < 70) return av;
  let en = null, u = e.gor;
  for (const p of this.players.Values) if (this.ErDusman(m, p) && uz(p.Pos, m.Pos) < u) (u = uz(p.Pos, m.Pos)), (en = p);
  for (const i of this.monsters.a) {
    if (i.Dead || !this.ErDusman(m, i)) continue;
    if (!i.$er && (m.$blg || (m.Sinama && !i.Sinama))) continue; // savaşan asker çevredeki yaban hayvanının peşine düşmez
    const k = uz(i.Pos, m.Pos) + (i.$hedef ? 3 : 0);
    if (k < u) (u = k), (en = i);
  }
  return en;
};
W.ErAdim = function (m) {
  const e = m.$er, s = e.s, t = this.Time;
  if (m.$yatar) {
    if (t < m.$yatar) return;
    m.$yatar = 0;
    m.Hp = Math.round(m.MaxHp * 0.6);
    m.Play(0, t);
  }
  const l = e.lider ? this.FindPlayer(e.lider) : null;
  if (e.lider && !l) return void (m.ExpireAt = 0);
  if (m.$alan && t >= m.$alan.t) {
    const a = m.$alan;
    m.$alan = null;
    this.Emit(olay({ T: "imp", Src: m.Id, S: a.S, X: a.p.X, Z: a.p.Z, R: s.R }));
    this.ErBicer(m, a.p, s.R, s.guc);
  }
  /* Vuruş anı */
  if (m.State === 2) {
    if (t < m.StateUntil) return;
    m.State = 1;
    const h = this.FindActor(m.Target);
    if (h && uz(h.Pos, m.Pos) < s.r + (h.Radius ?? 0.42) + 1.4) this.ErVur(m, h, 1);
    return;
  }
  if (t < m.AnimUntil && m.Anim === 3) return; // yetenek hareketi sürüyor
  if (this.Tick % 20 === m.Id % 20 && m.Hp < m.MaxHp && t > (m.$yara ?? 0) + 5) m.Hp = Math.min(m.MaxHp, m.Hp + Math.ceil(m.MaxHp * 0.06));
  if (l) {
    if (l.Dead) return void (m.Anim = 0);
    if (uz(m.Pos, l.Pos) > 26) {
      m.Pos = this.Zone.Resolve(E.Vec2.op_Addition(l.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(l.Yaw + 150 + e.sira * 30), 2.2)), 0.45);
      m.Target = 0;
    }
  }
  /* Bir halkaya yollandıysa önce oraya gider ve içinde bekler */
  if (e.git) {
    const g = e.git;
    if (g.bit && t >= g.bit) e.git = null;
    else if (uz(m.Pos, g) > g.R * 0.55) return void ((m.State = 1), this.WalkTo(m, V(g.X, g.Z), s.hiz * 1.2, 0.45, 0.4), (m.Anim = 1));
    else if (!s.ok) return void (t >= m.AnimUntil && (m.Anim = 0));
  }
  if (t >= (m.$sec ?? 0)) {
    m.$sec = t + 0.4 + this.rng.Range(0, 0.3);
    const h = this.ErHedef(m, l);
    m.Target = h ? h.Id : 0;
  }
  if (t >= m.$yt && this.ErYetenek(m, l)) return;
  const h = m.Target ? this.FindActor(m.Target) : null;
  const hiz = s.hiz * m.SlowFactor;
  if (h && this.ErDusman(m, h)) {
    const u = uz(h.Pos, m.Pos), erim = s.r + (h.Radius ?? 0.42);
    if (u > erim) {
      /* Yakın dövüşçüler hedefin çevresine yayılır */
      const a = ((m.Id * 137) % 360) + Math.floor(t / 7) * 40, k = s.ok ? 0 : Math.min(1, u / 5);
      const y = s.ok ? h.Pos : E.Vec2.op_Addition(h.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(a), erim * 0.75 * k));
      this.WalkTo(m, y, hiz, 0.45, s.ok ? erim * 0.88 : 0.3);
      m.Anim = 1;
      return;
    }
    if (s.ok && u < 3.6 && h.Target === m.Id && t < m.NextAttack) {
      this.WalkTo(m, E.Vec2.op_Addition(m.Pos, E.Vec2.op_Multiply(E.Vec2.op_Subtraction(m.Pos, h.Pos).Normalized, 3)), hiz * 0.8, 0.45, 0.2);
      m.Yaw = E.Vec2.op_Subtraction(h.Pos, m.Pos).Yaw;
      m.Anim = 1;
      return;
    }
    m.Yaw = E.Vec2.op_Subtraction(h.Pos, m.Pos).Yaw;
    if (t < m.NextAttack) {
      if (t >= m.AnimUntil) m.Anim = 0;
      return;
    }
    m.State = 2;
    m.StateUntil = t + s.kur + (s.ok ? u / 24 : 0);
    m.NextAttack = t + s.ara * this.rng.Range(0.92, 1.12);
    m.Play(2, t + s.kur + 0.32);
    if (s.ok) this.Emit(olay({ T: "prj", Src: m.Id, Dst: h.Id, X: m.Pos.X, Z: m.Pos.Z, X2: h.Pos.X, Z2: h.Pos.Z, Dur: s.kur + u / 24, S: s.ok }));
    return;
  }
  m.Target = 0;
  if (l) {
    /* Liderin iki yanında ve arkasında yürürler */
    const y = E.Vec2.op_Addition(l.Pos, E.Vec2.op_Multiply(E.Vec2.FromYaw(l.Yaw + [138, 222, 163, 197][e.sira % 4]), [2.3, 2.3, 3.4, 3.4][e.sira % 4])), u = uz(y, m.Pos);
    if (e.emir === 2 && u < 14) return void (t >= m.AnimUntil && (m.Anim = 0));
    if (u > (m.$yurur ? 0.5 : 1.7)) {
      m.$yurur = !this.WalkTo(m, y, Math.max(hiz, u > 5 ? l.Speed * 1.12 : l.Speed), 0.45, 0.4);
      m.Anim = 1;
      return;
    }
    m.$yurur = false;
    if (t >= m.AnimUntil) m.Anim = 0;
    return;
  }
  if (this.WalkTo(m, e.ev, hiz * (e.kos ?? 0.85), 0.45, 1.2)) t >= m.AnimUntil && (m.Anim = 0);
  else m.Anim = 1;
};
/** Bir yerdeki bütün düşmanlara vurur. */
W.ErBicer = function (m, p, R, guc) {
  let n = 0;
  if (!m.$er.lider) for (const q of this.players.Values) if (this.ErDusman(m, q) && uz(q.Pos, p) < R + 0.3) this.ErVur(m, q, guc * 0.8), n++;
  for (const i of this.monsters.a.slice(0, this.monsters.Count)) if (n < 6 && i.Awake && !i.Dead && this.ErDusman(m, i) && uz(i.Pos, p) < R + i.Def.Radius) this.ErVur(m, i, guc), n++;
  return n;
};
W.ErYetenek = function (m, l) {
  const s = m.$er.s, t = this.Time, h = m.Target ? this.FindActor(m.Target) : null;
  const bekle = (n) => ((m.$yt = t + n + this.rng.Range(0, 3)), true);
  const skl = (o) => this.Emit(olay({ T: "skl", Src: m.Id, S: s.yt, X: m.Pos.X, Z: m.Pos.Z, R: s.R ?? 0, ...o }));
  if (s.tur === "sifa") {
    const dost = [...(l && !l.Dead ? [l] : []), ...this.monsters.a.filter((i) => i.$er && ayakta(i) && i.Side === m.Side)].filter((i) => uz(i.Pos, m.Pos) < 13 && i.Hp < i.MaxHp * 0.7);
    if (!dost.length) return void (m.$yt = t + 0.6);
    m.Play(3, t + 0.6);
    skl({ R: 6 });
    for (const i of dost) {
      const n = Math.round(l ? i.MaxHp * s.guc : Math.min(i.MaxHp, m.MaxHp * 1.3) * s.guc * 0.45); // karşı tarafın şifacısı savaşı uzatmasın
      if (i instanceof E.Player) this.HealPlayer(i, n);
      else {
        i.Hp = Math.min(i.MaxHp, i.Hp + n);
        this.Emit(olay({ T: "heal", Src: m.Id, Dst: i.Id, N: n, X: i.Pos.X, Z: i.Pos.Z }));
      }
    }
    return bekle(l ? 7.5 : 10);
  }
  if (!h || !this.ErDusman(m, h)) return void (m.$yt = t + 0.5);
  const u = uz(h.Pos, m.Pos);
  if (s.tur === "nova") {
    if (u > s.R) return void (m.$yt = t + 0.3);
    m.Play(3, t + 0.6);
    skl({});
    this.ErBicer(m, m.Pos, s.R, s.guc);
    return bekle(8);
  }
  if (s.tur === "vurus") {
    if (u > s.r + (h.Radius ?? 0.42) + 0.6) return void (m.$yt = t + 0.3);
    m.Play(2, t + 0.45);
    skl({ Dst: h.Id, X2: h.Pos.X, Z2: h.Pos.Z });
    this.ErVur(m, h, s.guc);
    return bekle(7);
  }
  if (u > 12) return void (m.$yt = t + 0.4);
  m.Yaw = E.Vec2.op_Subtraction(h.Pos, m.Pos).Yaw;
  m.Play(3, t + 0.6);
  skl({ Dst: h.Id, X2: h.Pos.X, Z2: h.Pos.Z, Dur: 0.55 });
  m.$alan = { t: t + 0.55, p: h.Pos.$c(), S: s.yt };
  return bekle(9);
};

/* ---------- Yaratıklar yoldaşlara da saldırır ---------- */
yontem(E.World, "PickTarget", function (eski, m) {
  const h = eski(m);
  const grup = h?.Grup;
  if (!grup?.length || h.Has?.(7)) return h;
  if (this.Time > (m.$kimSon ?? 0)) {
    m.$kimSon = this.Time + 2.2 + this.rng.Range(0, 2);
    const l = grup.map((g) => this.FindMonster(g.m)).filter((k) => k && ayakta(k) && k.Target === m.Id && uz(k.Pos, m.Pos) < 9);
    const on = l.find((k) => k.$er.s.on), z = this.rng.Next();
    m.$kim = on && z < 0.6 ? on.Id : l.length && z < 0.78 ? l[this.rng.Int(0, l.length - 1)].Id : 0;
  }
  const k = m.$kim ? this.FindMonster(m.$kim) : null;
  if (!k || !ayakta(k) || uz(k.Pos, m.Pos) > 13) return h;
  m.Target = k.Id;
  return k;
});
/* Kırmızı alanlara yoldaşlar ve savaşın askerleri de yakalanır */
const cevre = (w, m, fn) => {
  for (const k of w.monsters.a.slice(0, w.monsters.Count)) if (k.$er && ayakta(k) && k !== m && k.Side !== m.Side && fn(k)) w.ErYara(k, m, 1);
};
yontem(E.World, "HitCircle", function (eski, m, yer, R, guc) {
  eski(m, yer, R, guc);
  cevre(this, m, (k) => uz(k.Pos, yer) < R + 0.25);
});
yontem(E.World, "Strike", function (eski, m) {
  const tur = m.Attack;
  eski(m);
  if (tur === 0) cevre(this, m, (k) => { const f = E.Vec2.op_Subtraction(k.Pos, m.Pos); return f.Length <= m.Def.Range + 0.95 && E.Vec2.Dot(f.Normalized, m.AimDir) > 0.35; });
  else if (tur === 5 || tur === 6) {
    const n = tur === 6 ? 16 : 12, g = tur === 6 ? 3.5 : 1.55;
    cevre(this, m, (k) => { const a = E.Vec2.op_Subtraction(k.Pos, m.Pos), o = E.Vec2.Dot(a, m.AimDir); return o > -0.5 && o < n && Math.abs(a.X * m.AimDir.Z - a.Z * m.AimDir.X) < g; });
  }
});
/* Lideri onlara vuramaz, onlar da lonca yoldaşını hedef almaz */
yontem(E.World, "Aggro", function (eski, m, kim, n, yay) {
  if (m.$er) return void m.Threat.set_Item(kim, (m.Threat.ContainsKey(kim) ? m.Threat.get_Item(kim) : 0) + n);
  eski(m, kim, n, yay);
});

/* ---------- Görünüm: silahının ışıltısı ---------- */
yontem(E.WorldRenderer, "Sync", function (eski, dt) {
  eski(dt);
  for (const g of this.Views.a) {
    if (g.Snap.Kind !== 1) continue;
    const d = this.session.Data.Monsters.a[g.Snap.Def];
    if (!d.Id.startsWith("er_")) continue;
    const v = this.Find(g.Snap.Id);
    if (v && v.$erNo !== d.Id) {
      v.$erNo = d.Id;
      isikVer(v, yzIsik(kadro(this.session.Data)[+d.Id.slice(3)]));
    }
  }
});
yontem(E.WorldRenderer, "Park", (eski, v) => {
  if (!U.$dead(v) && v.$erNo) {
    v.$erNo = undefined;
    isikVer(v, 0);
  }
  eski(v);
});
